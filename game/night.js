// The hour: the same roads from the low sun of the evening to the dark an hour later, lit by a lamp on each rider's helmet. Chosen on the start screen, turned with + and - while riding, or given in the address: ?night=0 to 1.
// Nothing on disk changes. The land keeps the light that was traced for it, which is dimmed here as the evening goes on. The sun really goes down and its shadows with it, and lamps are worked out dot by dot: the riders' own and those of the cars.
// At 0 every number in here drops out, and the picture is the one without this file.
import {add,mul,nrm,dot,clamp,mix,sst} from './world.js';
import {xf} from './motion.js';
const KEY='low-sun-night',Q=new URLSearchParams(location.search+'&'+location.hash.slice(1)),num=v=>v===null||v===''||!isFinite(+v)?0:clamp(+v,0,1);
const kept=()=>{try{return num(localStorage.getItem(KEY))}catch(e){return 0}};
// ---------- the hour. to: where it is going, k: where it is, 0 the low sun, 1 the dark
const SET=.36,GONE=.45,STEP=.04;   // SET: the sun touches the horizon, GONE: the last of its light is off the land, STEP: how far one press turns it
export const night={to:Q.has('night')?num(Q.get('night')):kept(),k:0,
  choose(x){this.to=clamp(x,0,1);try{localStorage.setItem(KEY,this.to.toFixed(2))}catch(e){}},
  // once a picture. how: the sun of the road at its first hour, kept untouched
  pass(dt){const d=this.to-this.k;this.k=Math.abs(d)<.0015?this.to:this.k+d*(1-Math.exp(-dt*5))},
  get sunlit(){return 1-sst(SET*.62,GONE,this.k)},   // how much of its light still arrives
  sun(first,out){if(!this.k)return out.splice(0,3,...first);const e=Math.asin(first[2])*(1-this.k/SET),c=Math.cos(e)/Math.hypot(first[0],first[1]);out.splice(0,3,first[0]*c,first[1]*c,Math.sin(e))},
  colour(E){const t=Math.min(1,this.k/GONE),u=this.sunlit;return[E[0]*u*mix(1,.80,t),E[1]*u*mix(1,.50,t),E[2]*u*mix(1,.26,t)].map(x=>Math.max(x,1e-5))}};
night.k=night.to;
// + is lighter, - is darker, held down they go on turning
{const PLUS=/^(\+|=)$/,MINUS=/^(-|_|\u2212)$/;let e=null,off=0;
  const show=()=>{if(!e){e=document.createElement('div');e.id='hour';e.className='hud';e.innerHTML='<span>Sunset</span><i><b></b></i><span>After dark</span>';document.body.append(e)}e.lastChild.previousSibling.firstChild.style.width=`${Math.round(night.to*100)}%`;e.classList.add('on');clearTimeout(off);off=setTimeout(()=>e.classList.remove('on'),1400)};
  addEventListener('keydown',ev=>{if(ev.metaKey||ev.ctrlKey||ev.altKey)return;const d=PLUS.test(ev.key)?-1:MINUS.test(ev.key)?1:0,s=document.getElementById('start');if(!d||s&&!s.hidden&&!s.classList.contains('gone'))return;ev.preventDefault();night.choose(Math.round((night.to+d*STEP)*100)/100);show()})}

// ---------- where the lamp sits: on the brow of the helmet, in metres of the body at rest, which looks along -y
const BROW=[0,-.150,1.712],AHEAD=[0,-1.150,1.712],DIP=.050,POWER=1;   // DIP: how far below straight ahead it points, POWER: 0 is off
const held=[null,null];
// how the head stands in the rider's own frame, taken whenever his bones are set
export const hold=(other,head)=>{const a=xf(head,BROW),b=xf(head,AHEAD);held[+other]=[a,[b[0]-a[0],b[1]-a[1],b[2]-a[2]]]};
// eight numbers for the shaders: where a lamp is, whether it burns, where it points. it looks where he looks, but half of it keeps to the way he rides, or every nod would swing the beam
export const beam=(v,other)=>{const h=held[+other];if(!v||!h)return[0,0,0,0,0,1,0,0];const m=v.r.m,turn=(a,w)=>[0,1,2].map(i=>m[i]*a[0]+m[4+i]*a[1]+m[8+i]*a[2]+m[12+i]*w),P=turn(h[0],1),L=nrm(turn(h[1],0));
  const d=v.fall||dot(L,v.r.f)<0?L:nrm(add(add(mul(L,.5),mul(v.r.f,.5)),mul(v.r.up,-DIP)));return[...P,POWER*lamp(),...d,0]};
const lamp=()=>sst(.18,.55,night.k);   // the lamps come on while there still is some light

// ---------- the shaders. every change names the words it takes the place of, and says so if they are gone
const LIGHT=/*wgsl*/`
// what is left of the evening, as a share of the light that was traced for the low sun
const NIGHT=vec3f(.150,.195,.300);
fn hour()->f32{return F.free[1].w;}fn sunlit()->f32{return F.free[3].w;}fn on_()->f32{return smoothstep(.18,.55,F.free[1].w);}
fn nt()->vec3f{return pow(NIGHT,vec3f(hour()));}
// the sky an hour after sunset: a last glow where the sun went down, deep blue overhead
fn dusk(d:vec3f)->vec3f{let el=asin(clamp(d.z,0.,1.));let az=sat(dot(d.xy,F.sun.xy)/max(length(d.xy)*length(F.sun.xy),1e-4)*.5+.5);let a3=az*az*az;
 return mix(vec3f(.036,.052,.088),vec3f(.0055,.0100,.0250),smoothstep(0.,.85,el))+vec3f(.300,.105,.030)*a3*a3*exp(-el*13.)+vec3f(.062,.046,.058)*a3*exp(-el*5.);}
// one lamp: a narrow bright core for the distance inside a wide soft flood for what is near. x: how much light arrives here
fn beamAt(p:vec3f,q:vec3f,to:vec3f,core:f32)->f32{let v=p-q;let d2=dot(v,v);let c=dot(v,to)/sqrt(max(d2,1e-4));return (2100.*exp(-(1.-c)*core)+190.*pow(smoothstep(-.35,1.,c),2.1))/(d2+30.)*smoothstep(170.,80.,sqrt(d2))*smoothstep(.02,.20,d2);}
// the cars and the other rider stand in the light and throw a shade behind them. me: which car, or the riders (3), must not shade itself
fn hidden(p:vec3f,q:vec3f,me:i32)->f32{var s=1.;for(var i=0;i<3;i++){if(i==me||F.carA[i].z<-9e3){continue;}let a=carP(i,p-F.carA[i].xyz);let b=carP(i,q-F.carA[i].xyz)-a;let r=1./(b+vec3f(1e-5));let c=vec3f(0.,0.,.80)-a;let h=vec3f(.86,2.25,.62);let t1=(c-h)*r;let t2=(c+h)*r;let lo=min(t1,t2);let hi=max(t1,t2);if(max(max(lo.x,lo.y),max(lo.z,.0))<min(min(hi.x,hi.y),min(hi.z,1.))){return 0.;}}
 if(me!=3&&F.mate[0].w>0.&&F.mate[0].z!=0.){let a=F.mate[0].xyz+vec3f(0.,0.,.62);let b=q-p;let t=clamp(dot(a-p,b)/max(dot(b,b),1e-4),0.,1.);let w=(p+b*t-a)*vec3f(1.,1.,.42);if(t<.985){s*=smoothstep(.20,.36,length(w));}}return s;}
fn shine(P:vec3f,N:vec3f,V:vec3f,alb:vec3f,r:f32,q:vec3f,to:vec3f,core:f32,me:i32,back:f32)->vec3f{let e=beamAt(P,q,to,core);if(e<.002){return vec3f(0.);}let L=normalize(q-P);let nl=dot(N,L);let l=pow(sat(nl),.75)+back*sat(.25-nl*.6);if(l<=0.){return vec3f(0.);}
 return (alb/PI*l+sunSpec(N,V,L,max(r,.22),vec3f(.04)))*e*hidden(P,q,me);}
// all lamps together. throws: how much of it a thing sends straight back to where it came from, as signs and cones do. me: 0 to 2 a car, 3 a rider, 4 the rest
fn lamps(P:vec3f,N:vec3f,V:vec3f,alb:vec3f,r:f32,throws:f32,back:f32,me:i32)->vec3f{var c=vec3f(0.);let on=on_();if(on<=0.){return c;}
 for(var i=0;i<2;i++){let q=F.free[i*2];if(q.w<=0.){continue;}let to=F.free[i*2+1].xyz;c+=shine(P,N,V,alb,r,q.xyz,to,190.,me,back)*vec3f(1.,.965,.90)*q.w;if(throws>0.){c+=alb*throws*beamAt(P,q.xyz,to,190.)*pow(sat(dot(V,normalize(q.xyz-P))),30.);}}
 for(var i=0;i<3;i++){let a=F.carA[i];if(a.z<-9e3||i==me){continue;}let f=vec2f(sin(a.w),cos(a.w));c+=shine(P,N,V,alb,r,a.xyz+vec3f(f*2.35,.72),normalize(vec3f(f,-.05)),60.,me,back)*vec3f(1.,.86,.64)*.8*on;}
 return c/nt();}
`;
const HELMET=/*wgsl*/`
  // the head lamp: a strap round the shell, a lamp on the brow, at the back the box for its battery with a small red light
  if(hour()>.02){let sz=z-1.704-.10*(y+.12)*step(y,0.)-.012*step(0.,y);if(abs(sz)<.0095){m.alb=vec3f(.020)+.010*step(.5,fract(sz*420.));m.coat=0.;m.rough=.85;hgt+=.0018*smoothstep(.0095,.0075,abs(sz));}
   let q=vec2f(r.x,z-1.710);let l=length(q);if(y<-.05){if(l<.031){m.alb=vec3f(.018);m.coat=.3;m.rough=.4;hgt+=.004*smoothstep(.031,.027,l);}if(l<.023){m.alb=vec3f(.7);m.coat=0.;own_=on_()*vec3f(1.,.965,.90)*(5.+55.*exp(-l*l*9000.));}}
   else if(y>.04){let b=rbox(vec2f(r.x,sz),vec2f(.030,.017),.006);if(b<0.){m.alb=vec3f(.022);m.coat=.2;m.rough=.5;hgt+=.004*smoothstep(0.,-.004,b);}let k=length(vec2f(r.x,sz));if(k<.0075){own_=on_()*vec3f(2.6,.09,.04)*(1.+3.*exp(-k*k*60000.));}}}
`;
export const dark=(label,s)=>{
  const swap=(a,b,all)=>{if(!s.includes(a))throw new Error('night: not in the shaders: '+a);s=all?s.split(a).join(b):s.replace(a,()=>b)};
  // the n-th fog of one function: its light is added before the air takes its share
  const lit=(fn,args,n=0,was='fog(c,o.w)')=>{const f=s.indexOf('fn '+fn+'(');let i=f;for(let k=0;k<=n&&i>=0;k++)i=s.indexOf(was,i+1);if(f<0||i<0)throw new Error('night: no light at the end of '+fn);s=s.slice(0,i)+was.replace('(c,',`(c+${args},`)+s.slice(i+was.length)};
  if(label==='rider'||label==='world'||label==='dust'){
    // the soft sky below the horizon stays the traced one, dimmed with everything else. above it stands the evening's
    swap('fn sky(d:vec3f)->vec3f{','fn sky(d:vec3f)->vec3f{let day=skyDay(d);let k=hour()*smoothstep(-.03,.0,d.z);if(k<=0.){return day;}return pow(max(day,vec3f(1e-5)),vec3f(1.-k))*pow(dusk(d)/NIGHT,vec3f(k));}\nfn skyDay(d:vec3f)->vec3f{');
    swap('fn fog(c:vec3f,P:vec3f)->vec3f{','fn fog(c:vec3f,P:vec3f)->vec3f{return fogDay(c,P)*nt();}\nfn fogDay(c:vec3f,P:vec3f)->vec3f{');
    // as the sun goes everything passes into the shade
    swap('fn shadowF(P:vec3f,N:vec3f,j:f32,n:i32,far:f32,h:vec3f)->f32{','fn shadowF(P:vec3f,N:vec3f,j:f32,n:i32,far:f32,h:vec3f)->f32{let u=sunlit();if(u<=0.){return 0.;}return u*shadowF_(P,N,j,n,far,h);}\nfn shadowF_(P:vec3f,N:vec3f,j:f32,n:i32,far:f32,h:vec3f)->f32{');
    swap('fn shadowW(P:vec3f,N:vec3f,j:f32,n:i32,far:f32)->f32{','fn shadowW(P:vec3f,N:vec3f,j:f32,n:i32,far:f32)->f32{if(sunlit()<=0.){return 0.;}');
    s=s.replace('fn sunSpec(',()=>LIGHT+'fn sunSpec(')}
  if(label==='rider'){
    swap('var<private> hgt:f32=0.;','var<private> own_:vec3f=vec3f(0.);var<private> hgt:f32=0.;');
    swap('  let dirt=fb2(vec2f(y*38.+x3(r)*21.,z*34.));',HELMET+'  let dirt=fb2(vec2f(y*38.+x3(r)*21.,z*34.));');
    lit('fs','lamps(o.w,N,V,m.alb,m.rough,0.,.10*f32(o.id<2u),3)*m.occ+m.alb*m.occ*vec3f(.030,.033,.040)*(.45+.55*sat(N.z*.5+.5))*on_()/nt()+own_/nt()')}
  if(label==='world'){
    lit('fsCone','lamps(o.w,N,V,alb,rg,.10+.9*band,.1,4)');lit('prop','lamps(o.w,N,V,alb,rg,0.,select(0.,.5,plant),4)*op');lit('fsCliff','lamps(o.w,N,V,alb,.8,0.,0.,4)');
    lit('fsRoad','lamps(o.w,N0,V,m.a,.62,.035+.5*m.p,0.,4)*clamp(1.+2.2*rl,.35,2.)*mix(1.,ao,.7)');lit('fsTerr','lamps(P1,N,V,alb,.9,0.,.1,4)',0,'fog(c,P1)');
    lit('fsMisc','lamps(o.w,N,V,m.alb,m.rough,select(0.,1.6,glow>1.5),.15,4)');lit('fsLeaf','lamps(o.w,N,V,alb,.7,0.,.8,4)*mix(.4,1.,ao)');
    lit('fsTree','lamps(o.w,N,V,alb,.8,0.,.1,4)*1.6');lit('fsTree','lamps(o.w,N,V,alb,.6,0.,.7,4)*(.3+.7*ao)',1);lit('fsCar','lamps(o.w,N,V,alb,max(rg,.3),0.,0.,ci)*occ');
    swap('fo.c=vec4f(mix(c,fog(c,o.w),mix(.50,.86,smoothstep(5000.,16000.,d))),1.)','fo.c=vec4f(mix(c*nt(),fog(c,o.w),mix(.50,.86,smoothstep(5000.,16000.,d)))*mix(1.,.45,hour()),1.)');
    swap('mix(c,mix(fg,lum3(fg)','mix(c*nt(),mix(fg,lum3(fg)');
    // the cars drive with their lights on
    swap('pow(sat(-D0.y),5.)*E.g*.15;','pow(sat(-D0.y),5.)*E.g*.15+vec3f(1.,.84,.60)*(5.5*hot+.42*halo+.05)*pow(sat(-D0.y),3.)*9.*on_()/nt();');swap('(vec3f(1.,.040,.012)*(.012*bowl+stp*','(vec3f(1.,.040,.012)*((.012+.073*on_())*bowl+.10*on_()*exp(-l2/.0013)+stp*');swap('*(1.-am)*(1.-wh)*E.g*rb','*(1.-am)*(1.-wh)*(vec3f(E.g)+9.*on_()/nt())*rb');
    // the sky: no disc, and stars where it is dark enough for them
    swap('.rgb-.5)*3.);let a=acos','.rgb-.5)*3.*(1.-.9*hour()*smoothstep(.86,.98,cs)));let a=acos');
    swap('c+=F.sunE.rgb*disc*900.;','c+=F.sunE.rgb*disc*900.;if(hour()>.5){let a_=abs(d);let m_=max(a_.x,max(a_.y,a_.z));let g=d/m_*150.;let k=floor(g);let h=fract(sin(vec3f(dot(k,vec3f(127.1,311.7,74.7)),dot(k,vec3f(269.5,183.3,246.1)),dot(k,vec3f(113.5,271.9,124.6))))*43758.5453);let w=normalize((k+.25+.5*h)*m_/150.)-d;let b=step(.93,h.z)*pow(h.x,5.)*smoothstep(.06,.45,d.z);c+=vec3f(.85,.92,1.)*b*1.1*exp(-dot(w,w)*1.1e6)*smoothstep(.5,1.,hour())/nt();}c*=nt();');
    // in the tunnel the lamps in its crown are as bright as ever
    if(s.includes('fn fsTun(')){swap('+glow;let c=','+glow*mix(vec3f(1.),.8/nt(),hour())+alb*vec3f(1.,.67,.36)*.16*hour()/nt()*step(f32(kind),.5)*(.35+.65*exp(-sq(abs(fract(uv.x/12.+.5)-.5)*12./3.4)));let c=');lit('fsTun','lamps(P,N,V,alb,.8,0.,0.,4)',0,'fog(c,P)')}}
  if(label==='dust'){
    // the beam in the haze, seen where it is thickest: near the lamp and along its middle
    swap('let P=F.cam.xyz+dir*d;let q=F.sunW*vec4f(P,1.);var v=1.;','let P=F.cam.xyz+dir*d;if(hour()>.18){for(var k_=0;k_<2;k_++){let q_=F.free[k_*2];if(q_.w>0.){hz_+=beamAt(P,q_.xyz,F.free[k_*2+1].xyz,190.)*2.*t*q_.w;}}for(var k_=0;k_<3;k_++){let a_=F.carA[k_];if(a_.z>-9e3){let f_=vec2f(sin(a_.w),cos(a_.w));hz_+=.8*on_()*beamAt(P,a_.xyz+vec3f(f_*2.35,.72),normalize(vec3f(f_,-.05)),60.)*2.*t;}}}let q=F.sunW*vec4f(P,1.);var v=1.;');
    swap('var s=0.;let j=noiseT(o.p.xy);','var hz_=0.;var s=0.;let j=noiseT(o.p.xy);');swap('*ph*gl*F.siz.w*s*tm/f32(n),z);','*ph*gl*F.siz.w*s*tm/f32(n)+vec3f(1.,.95,.86)*hz_*tm/f32(n)*.00006,z);');
    swap(' return o;}\n@fragment fn fsP(',' if(hour()>0.){o.l=vec4f(o.l.rgb*nt()+vec3f(.80,.77,.73)*.03*(beamAt(p.xyz,F.free[0].xyz,F.free[1].xyz,190.)*F.free[0].w+beamAt(p.xyz,F.free[2].xyz,F.free[3].xyz,190.)*F.free[2].w),o.l.w);}\n return o;}\n@fragment fn fsP(')}
  if(label==='post'){
    // the eye opens a little and then stays: a dark road must not turn into day
    const m='let q=-1.30-l/w;return ',a=s.indexOf(m),b=s.indexOf(';}',a);if(a<0||b<0)throw new Error('night: no meter');s=s.slice(0,a)+'let q=-1.30-l/w;let day='+s.slice(a+m.length,b)+';let k=smoothstep(0.,.6,F.free[1].w);return exp2(mix(log2(day),log2(clamp(exp2((q-1.30)*.22),.80,1.45)),k));}'+s.slice(b+2);
    swap('let w=sunOpen();let hz_=max(w,.42*sunNear());','var w=0.;var hz_=0.;if(F.free[3].w>0.){w=sunOpen()*F.free[3].w;hz_=max(w,.42*sunNear()*F.free[3].w);}')}
  return s};
