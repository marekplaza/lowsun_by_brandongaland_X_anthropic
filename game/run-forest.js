// The highest run: a road through tall old conifers, bend after bend, that ends sixty metres before the first metre of the canyon road, on the same mountain and under the same sun.
// What a run may hold is told in run-coast.js. Everything here follows from ROAD, as in run-canyon.js: change a radius there and cars, events, camera, ground and trees move along. Only Nico's times have to be found again (test/nico.mjs)
import {ROADS} from './roads.js';
const D=Math.PI/180;
// ---------- the road, piece by piece. [length in m, grade]: straight. [radius in m, degrees round, + to the right, grade]: a bend
// the bends hang together without a straight between them. the first of a pair is wide enough to be ridden folded up, on a wide line and with some luck, but then the second, tighter one comes too fast and wants a slide. a second bend is short: who comes round it folded up is carried outward the farther the longer it lasts, and in long bends of 90 to 105 m most first rides ended (test/firsts.mjs). whoever gets up before the first is set up for the second. test/pairs.mjs rides every pair both ways
const ROAD=[
  [60,.18],                                      // 0  in between the first trunks
  [155,38,.155],[84,-46,.135],                   // 1  the first pair
  [120,36,.135],[84,-38,.12],[56,.18],          // 3  a second one that hangs on it, and a breath
  [155,34,.155],[80,-42,.135],[120,30,.145],     // 6  the third, and a bend that opens
  [140,.20],[300,14,.21],[60,.15],               // 9  the glade, into the sun
  [50,-114,.045],[70,56,.105],[48,.17],           // 12 down into the dark dip and out of it
  [155,34,.155],[82,-48,.125],[115,32,.14],      // 15 the fourth pair, and the way over
  [72,-45,.08],[130,-45,.10],[76,.17]];           // 18 the last bend, tight at first and then wider and wider, and the line, where the wood thins out
const LEAD=60,EASE=18,EASE0=16;                 // road before the first piece, and over how many metres a bend tightens and a grade changes
const COURSE=[[LEAD,0,.15]],AT=[];{let s=LEAD;for(const p of ROAD){const[a,b,c]=p,bend=p.length>2,len=Math.max(bend?EASE+2:EASE0+2,bend?Math.abs(b)*D*a:a),k=bend?Math.sign(b)/a:0,g=bend?c:b,e=bend?EASE:EASE0;COURSE.push([e,k,g],[len-e,k,g]);AT.push({from:s,to:s+len,len,bend,R:a,deg:bend?b:0});s+=len}}
const FINISH=Math.round(AT.at(-1).to);
// the run-out has the shape of the canyon's first metres, which it is
COURSE.push([20,0,.14],[40,0,.14],[60,0,.14],[16,0,.20],[26,0,.20]);
const on=(i,t=.5)=>Math.round(AT[i].from+AT[i].len*t),part=x=>Math.round(START+x*(FINISH-START)),START=74;   // a place on piece i, 0 at its beginning, 1 at its end. a place at this share of the whole ride
// ---------- the ground of the wood, in place of the coast's gravel, thatch and rock. its pictures come from art/litter.py: 3 needles with cones, twigs and bark, 1 moss and humus, 2 how the ground heaves (its colour: red, where needles have drifted together, green, moss, blue, dark humus. its relief: the slope, and as the third number the height, 0 to 1 for .36 m)
const HEAVE=`fn heave(uv:vec2f,ga:vec2f,gb:vec2f)->vec3f{return textureSampleGrad(tGN,sW,uv/8.,2,ga/8.,gb/8.).rgb;}
// the sun stands so low that a mound a hand high shades the ground for a metre: steps toward it, each farther than the last. lt: where it stands, along the picture, up: how steeply it falls on the ground
fn heaved(uv:vec2f,ga:vec2f,gb:vec2f,lt:vec2f,up:f32,h0:f32,j:f32)->f32{let q=max(length(lt),1e-4);let a=lt/q;let ri=max(up/q,.02);var s=1.;for(var i=0;i<5;i++){let t=.09*pow(2.,f32(i)+j);s=min(s,1.-smoothstep(-.003,.010+.045*t,(heave(uv+a*t,ga,gb).z-h0)*.36-ri*t));}return s;}
// under a closed roof of crowns the traced light runs out after a few bounces. a little of the sky still finds its way down to where it is darkest: trunks and ground there are dark, but not empty
fn least(l:vec3f,k:f32)->vec3f{return l+vec3f(.120,.128,.128)*k*exp(-lum3(l)/.036);}
`,EDGE=`  // needles have drifted over the rim in tongues, the last thin ones reach the white line and leave it to be seen
   let dr=(vn2(vec2f(q.x*.31,sd*3.+.5))-.5)*1.0+(vn2(vec2f(q.x*2.9,sd*5.+q.y*2.3))-.5)*.6;let ge=eg+dr*.55;if(ge>-1.5){let t3=gd(3,q.yx/1.7,gm.yx/1.7,gy.yx/1.7);let l3=lum3(t3);let wd=1.1*abs(ms.x)+e.y;let g=smoothstep(-.34-wd,.06+wd,ge+(l3-.09)*2.2);let k=max(g,smoothstep(.07,.17,l3)*smoothstep(-1.3,-.25,ge)*.6)*mix(.22,1.,smoothstep(-.85,-.40,eg));a*=1.-.24*smoothstep(-.50,-.15,ge)*(1.-g);a=mix(a,mix(vec3f(l3),t3,.74),k);o.k*=1.-.8*k;o.p*=1.-k;}}
`,GROUND=` // along a steep bank one looks past the mounds: seen so flat, light and shade on them draw out into strands. there the needles have slid smooth
 let bank=smoothstep(.95,.87,G.z);
 let n1=vn2(uv*.45+30.);let n2=vn2(uv*1.9+3.);let dc=distance(F.cam.xyz,P1);
 // the same picture tells it twice, at 8 m and turned round at 21, so that no patch comes back in the same company
 let hv=heave(uv,ga,gb);let k1=gd(2,uv/8.,ga/8.,gb/8.);let k2=gd(2,uv.yx/21.3+.37,ga.yx/21.3,gb.yx/21.3);let t3=gd(3,uv/1.7,ga/1.7,gb/1.7);let t1=gd(1,uv/2.4,ga/2.4,gb/2.4);
 let gv=1.-smoothstep(.0,.8,d+(n2-.5)*1.3);let mo=smoothstep(.34,.62,k1.g*.55+k2.g*.95+(lum3(t1)-lum3(t3))*1.6-.35*k1.r)*smoothstep(.5,2.4,d+(n1-.5)*2.);
 var alb=mix(t3*mix(vec3f(.62,.57,.54),vec3f(1.14,1.07,.99),sat(k1.r*.75+k2.r*.55-.12)),t1,mo)*mix(1.,.52,sat(k1.b*.7+k2.b*.5)*.85);var nn=mix(gn(3,uv/1.7,ga/1.7,gb/1.7),gn(1,uv/2.4,ga/2.4,gb/2.4),mo);
 // by the road grit has mixed with the needles
 if(gv>.02){let gu=uv/1.5+vec2f(0.,.52);let t5=gd(5,gu,ga/1.5,gb/1.5);let k=gv*smoothstep(.02,.16,lum3(t5)-lum3(t3)*.55+gv*.10);alb=mix(alb,t5*min(1.,.20/max(lum3(t5),.01))*vec3f(1.02,.86,.68),k*.8);nn=mix(nn,gn(5,gu,ga/1.5,gb/1.5),k*.8);}
 alb=mix(vec3f(lum3(alb)),alb,.84);nn+=vec3f((hv.xy*2.-1.)*1.25*(1.-.72*bank)*smoothstep(-.1,1.4,d),0.);
`,RELIEF=` let F3=frameOf(P1,G,ru);let sg_=select(-1.,1.,dot(cross(dpdx(P1),dpdy(P1)),G)>0.);let T=select(F3[0]*sg_,normalize(vec3f(1.,0.,0.)-G*G.x),mapped);let B=select(F3[1]*sg_,cross(G,normalize(vec3f(1.,0.,0.)-G*G.x)),mapped);N=normalize(N*max(nn.z,.2)+(T*nn.x+B*nn.y)*1.35+bn);
  var sh=shadowW(P1,G,noiseT(o.p.xy),8,o.l.w)*carS(P1)*looS(P1);if(sh>.004){sh*=mix(1.,mix(heaved(uv,ga,gb,vec2f(dot(L,T),dot(L,B)),dot(L,G),hv.z,noiseT(o.p.xy+43.)),.72,max(.8*bank,smoothstep(45.,120.,dc))),smoothstep(.0,1.2,d));}`,WOOD=` // the land under the trees beyond the strips along the road: needles, moss and humus as there
 let wd=select(sat(5.-o.a.z),0.,stk);let wx=dpdx(P.xy)*F.cF.w;let wy=dpdy(P.xy)*F.cF.w;if(wd>.004){let k1=gd(2,P.xy/8.,wx/8.,wy/8.);let k2=gd(2,P.yx/21.3+.37,wx.yx/21.3,wy.yx/21.3);let t3=gd(3,P.xy/1.7,wx/1.7,wy/1.7);let t1=gd(1,P.xy/2.4,wx/2.4,wy/2.4);
  let mo=smoothstep(.34,.62,k1.g*.55+k2.g*.95+(lum3(t1)-lum3(t3))*1.6-.35*k1.r);let g=mix(t3*mix(vec3f(.62,.57,.54),vec3f(1.14,1.07,.99),sat(k1.r*.75+k2.r*.55-.12)),t1,mo)*mix(1.,.52,sat(k1.b*.7+k2.b*.5)*.85);
  alb=mix(alb,mix(vec3f(lum3(g)),g,.84),wd);nn*=1.-wd;veg*=1.-wd;rock*=1.-wd;cr*=1.-wd;cutb*=1.-wd;}
`;
const RIGHT=[1.95,1.08,2.6],BEHIND=[-.70,1.08,2.95],HIGH=[1.2,1.45,2.9];
export default{name:'forest',title:'Low Sun',dir:'assets-forest/',own:ROADS.find(r=>r.name==='forest').own,sheets:7,ROAD:AT,LOD:[[/^fir/,[30,85]],[/^shrubFern/,[17,48]],[/^shrubTwig/,[11,30]],[/^shrub(Log|Stump)/,[13,42]]],REACH:[[/^shrubFern/,115],[/^shrubTwig/,80],[/^shrub(Log|Stump)/,200]],TRUNKS:{shrubStumpA:[.34,.36],shrubStumpB:[.34,.28],firA:[.45,30],firB:[.45,30],firC:[.45,30],firD:[.86,50],firE:[.86,50],firF:[.86,50]},LYING:{shrubLogA:[-1.5,1.5,.12,.2],shrubLogB:[-1.6,2,.24,.5]},
START:[START,20,-.3],ENTRY:'tuck',GUIDED:on(1,.5),OPENING:{up:1.04,back:3.0,level:.6,room:.45},
BENDS:[{at:on(12,0)-20,end:on(12,1)-10,v:22}],TIPS:[START+20,on(2,0)-30],
CARS:[
  {at:on(2,.93),dir:-1,v:13.5,col:[.34,.045,.028]},
  {at:on(5,.35),dir:-1,v:14,col:[.55,.50,.42]},
  {at:on(7,.93),dir:-1,v:14,col:[.030,.08,.13]},
  {at:on(19,.7),dir:-1,v:14,col:[.42,.42,.40]}],
// in bends to the left and in the glade. never in or right after a bend to the right: whoever is too fast there drifts into the lane that comes up. nor in the tight first part of the last bend, where whoever is quick cuts across that lane
MEET:[on(2,.93),on(5,.45),on(7,.93),on(9,.7),on(10,.5),on(19,.3),on(19,.75)],PAIRS:[],FLOCKS:[],
// a dead tree stands by the road and comes down across half of it (web/rocks.js). at: the middle of where it lies, foot: how far from the middle line it stands, tip: how far across it reaches, slant: metres that its tip lies farther down the road than its foot, r: how thick it is at the foot and at the tip
EVENTS:{rocks:[{at:on(9,.86),tree:{foot:-15,tip:.35,slant:2.5,r:[.46,.24]},v:33},{at:on(9,.55),tree:{foot:13,tip:-.35,slant:3,r:[.42,.22]},v:30},{at:on(19,.68),tree:{foot:-14,tip:.3,slant:2,r:[.44,.24]},v:25}],
  works:[{at:on(9,.2),len:42,u:.75},{at:on(19,.12),len:42,u:.72}],slow:[{at:on(9,.55),v:8},{at:on(14,.7),v:8}],queue:[{at:on(9,.75),len:42}]},
FLY:[[0,RIGHT],[on(1,.6),RIGHT],[on(2,.3),BEHIND],[on(8,.8),BEHIND],[on(9,.4),RIGHT],[on(11),RIGHT],[on(12,.4),HIGH],[on(13,.6),HIGH],[on(15,.2),BEHIND],[on(17),BEHIND],[on(18,.8),RIGHT]],
MIDDLE:[1240,-930],PLACES:[on(1),on(2),on(4),on(5),on(8),on(9,.3),on(10),on(12),on(13),on(15),on(16),on(17),on(18),on(19),on(20)],STOP:FINISH+37,PAR:76,EVEN:true,LEE:false,SHADE:true,GLOOM:.12,
NICO:{FIRST:65,FASTEST:56.8,SLOWEST:76,NEAR:[60,70],TIGHT:[56.8,62],DEMO:63,NERVE:{fear:[.85,-.2],brake:[10.5,8,7],up:1.07},OWN:[part(.7),part(.95)],RISE:[part(.0),part(.19)],TIRE:[part(.54),part(.91)],MOST:95},
// the shaders of the coast, with what is different up here: the ground is brown with needles on both sides of the road, a trunk beside the road keeps the sun it stands in, the camera may open wider in the dip, and what is green is fir: every tree a little bluer or yellower, no broad leaves drawn into it close by, no boughs left out
shaders(name,s){const swap=(a,b)=>{if(!s.includes(a))throw new Error('forest: not in the shaders: '+a);s=s.replace(a,()=>b)};if(name==='post'){swap('.75,3.6)','.75,5.2)');
  // the rays of the sun's star belong to its bare disc: behind a trunk, with only glare left round it, there are none
  swap('(st*(.15+.58*half_)','(st*smoothstep(.02,.16,o.core)*(.15+.58*half_)');swap('Ew*o.core*(6.','Ew*o.core*smoothstep(0.,.3,o.core)*(6.');return s}
  const between=(a,b,c)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw new Error('forest: not in the shaders: '+a);s=s.slice(0,i)+c+s.slice(j)};
  // between trunks and boughs the light in the air changes many times along one line of sight: more steps along it, and each dot takes the mean of sixteen neighbours, or the beams are full of blots
  if(name==='dust'){swap('const n=14;\n for(var i=0;i<n;i++){let t=(f32(i)+j)','const n=26;\n for(var i=0;i<n;i++){let t=(f32(i)+j)');swap('for(var i=0;i<4;i++){let k=vec2i(i&1,i>>1);let t=textureLoad(vol,clamp(b+k,vec2i(0),mx),0);let a=mix(1.-f,f,vec2f(k));let e=(a.x*a.y+.01)','for(var i=0;i<16;i++){let k=vec2i(i&3,i>>2)-1;let t=textureLoad(vol,clamp(b+k,vec2i(0),mx),0);let a=max(vec2f(0.),1.-abs(vec2f(k)-f)*.5);let e=(a.x*a.y+.002)');return s}
  if(name!=='world')return s;
  between(' let n1=fb2(uv*vec2f(.55,.85)+30.)',' // the outer slope below the road',GROUND);swap('(n2-.5)*2.2)*step(o.a.y,0.)','(n2-.5)*2.2)*0.');between(' let T=select(normalize(vec3f(-N.y,N.x,0.)+vec3f(1e-4))','let un=under(P1,G);let sr=',RELIEF);swap('let oc=(.55+.45*nn.z)*mix','let oc=(.55+.45*nn.z)*(.62+.9*hv.z)*mix');swap('fn frameOf(',HEAVE+'fn frameOf(');swap(' N=normalize(N-cd.yzw*(2.3*veg',WOOD+' N=normalize(N-cd.yzw*(2.3*veg');swap('calm(o.l.rgb,mix(.88,.34,smoothstep(1100.,5200.,d)))','calm(least(o.l.rgb,.75*wd),mix(.88,.34,smoothstep(1100.,5200.,d)))');swap('vec3f(1.12,.96,.70),nr*select(1.,0.,stk))','vec3f(1.12,.96,.70),nr*(1.-wd)*select(1.,0.,stk))');between('  if(eg>-.6){let ga=gm.yx/1.5;',' o.a=a;return o;}',EDGE);swap('a=mix(a,vec3f(.262,.232,.190)*mix(vec3f(1.),det,.6),du)','a=mix(a,vec3f(.165,.132,.100)*mix(vec3f(1.),det,.6),du)');
  swap('let li=lift(o.l.rgb,P1);','let li=least(lift(o.l.rgb,P1),.75);');
  // no broken stone in the bark of the tree that comes down
  swap('if(lo){let q=uv*2.7','if(lo&&ly<4){let q=uv*2.7');
  // a thing on a slope leans with it: its x runs up or down the slope. the leaning of the firs is far smaller
  swap('let k=max(q.z,0.);return turn(i,q+','let k=max(q.z,0.);let le=i.i1.w-.50196;if(abs(le)>.02){return turn(i,vec3f(q.xy,q.z+q.x*le*2.))+i.i0.xyz;}return turn(i,q+');
  // small patches of sun lie on the road all along the ride, and their soft edges go by close to the camera. within 26 m it is looked up at 21 places for every dot of the picture, farther off at 2 to 4: with fewer a patch falls into dots
  // how wide an edge is, is asked at 6 places, and a dot that finds nothing in the way looks as widely as one that does, or the bright rim of a soft edge falls into dots
  swap('for(var i=0;i<4;i++){let p=(R*PD[i*3])*.28;','for(var i=0;i<6;i++){let p=(R*PD[i*2])*.28;');swap('select(.10,clamp(b.x/max(b.y,1.)*1.8,.05,.30),b.y>.5)','select(.28,clamp(b.x/max(b.y,1.)*1.8,.05,.30),b.y>.5)');
  swap('let n=select(1,2,ml>foot*.6);\n for(var i=0;i<n;i++){let Sp=o.w+M*((f32(i)+j)/f32(n)-.5);let j2=fract(j+f32(i)*.618);var s=1.;s=shadowF(Sp,N0,j2,2,o.l.w,hF);','let ns_=distance(o.w,F.cam.xyz)<26.;let n=select(select(1,2,ml>foot*.6),3,ns_);let nt=select(2,7,ns_);\n for(var i=0;i<n;i++){let Sp=o.w+M*((f32(i)+j)/f32(n)-.5);let j2=fract(j+f32(i)*.381);var s=1.;s=shadowF(Sp,N0,j2,nt,o.l.w,hF);');
  swap('mix(alb,vec3f(lum3(alb)),.55*by)','alb');swap('(1.-.86*by)','1.');swap('fn leafy(','fn leafy(c:vec3f,uv:vec2f,b:f32,lf:f32)->vec3f{let a=c*mix(vec3f(.60,.84,1.14),vec3f(.80,.92,.98),fract(b*5.3))*(.64+.34*fract(b*13.7))*mix(.84,1.16,vn2(uv*34.+b*61.));return mix(c,mix(vec3f(lum3(a)),a,.70),lf);}\nfn leafyDry(');swap('j:f32)->bool{return ','j:f32)->bool{return false&&');swap('fn air(P:vec3f)->bool{return ','fn air(P:vec3f)->bool{return false&&');
  // from 25 m on a bough is a few dots wide, and its picture, shrunk to that, has the smooth round outline of a broad leaf. sprig() frays it: sprays of needles a hand wide, and gaps between them. it hangs on the picture and moves with the bough. the pictures of whole crowns have a tenth of the dots a metre, ferns (right of .94) keep their own outline
  swap('fn leafy(',`fn sprig(uv:vec2f,g:f32,mip:f32)->vec2f{let far=g>40.;let p=uv*select(12.4,128.,far)/select(.115,.27,far);return vec2f(vn2(p)*.62+vn2(p*2.17+7.)*.38,select(smoothstep(1.2,2.6,mip),smoothstep(0.,.8,mip),far)*step(uv.x,.94));}
fn leafy(`);
  // the far trunk grows as dark as its crown on the way up into it (gone in build/firs.mjs)
  swap('let ao=clamp(o.a.w*1.5,.30,1.);let am=alb*mix(o.l.rgb,env(N,0)','let ao=clamp(o.a.w*1.5,mix(.05,.30,smoothstep(.10,.18,o.a.w)),1.);let am=alb*mix(o.l.rgb,env(N,0)');
  swap('let G=normalize(cross(dpdx(o.w),dpdy(o.w)));if(inTheWay(o.w,o.p.xy)){discard;}if(o.a.z>19.5){return;}','let G=normalize(cross(dpdx(o.w),dpdy(o.w)));let gm_=length(dpdx(o.w))/max(length(dpdx(uv)),1e-7);if(inTheWay(o.w,o.p.xy)){discard;}if(o.a.z>19.5){return;}');
  swap('if(min(t.a*(1.+.22*mip),1.)*smoothstep(.14,.42,abs(dot(G,V)))<','let sg=sprig(uv,gm_,mip);if((min(t.a*(1.+.22*mip),1.)-select(.80,1.45*(1.12-t.a),gm_>40.)*sg.y*(1.-sg.x))*smoothstep(.14,.42,abs(dot(G,V)))<');
  swap('var G=normalize(cross(dpdx(o.w),dpdy(o.w)));G*=select(-1.,1.,dot(G,V)>0.);let M=frameOf(o.w,G,uv);var fo:FO;let b=o.sd.x;','var G=normalize(cross(dpdx(o.w),dpdy(o.w)));G*=select(-1.,1.,dot(G,V)>0.);let M=frameOf(o.w,G,uv);let gm_=length(dpdx(o.w))/max(length(dpdx(uv)),1e-7);var fo:FO;let b=o.sd.x;');
  swap('let alb=leafy(t.rgb,uv,b,lf)*.92*own;','let sg=sprig(uv,gm_,mip);let alb=leafy(t.rgb,uv,b,lf)*.92*own*mix(1.,.36+1.28*sg.x,sg.y);');
  // old needles are dark, also where the sun falls on them, and let hardly any light through: only where a crown is thin, along its edge, does the sun behind it glow
  swap('let tr=alb*vec3f(.88,1.08,.50)*lf;let ao=clamp(q.z*1.35','let tr=alb*vec3f(.92,1.02,.62)*lf;let ao=clamp(q.z*1.35');swap('sat(-nl*.8+.25)*mix(.55,1.05,thin)+tr*mix(.20,1.25,thin)*','sat(-nl*.8+.25)*mix(.10,.80,thin*thin)+tr*mix(.03,1.0,thin*thin)*');swap('smoothstep(-.35,.25,nl)*1.34+tr','smoothstep(-.35,.25,nl)*1.05+tr');swap('mix(vec3f(1.),vec3f(3.30,2.95,1.95),dk)','mix(vec3f(1.),vec3f(1.9,1.85,1.6),dk)');
  // the foot of a trunk stands so close above the ground that the shadow maps miss the hill behind it: there the traced light of the ground has a say
  swap('let sh=shadowW(o.w,G2,noiseT(o.p.xy),6,o.sd.y)*shadowR(o.w,G2,o.p.xy).x;','let sh=shadowW(o.w,G2,noiseT(o.p.xy),6,o.sd.y)*shadowR(o.w,G2,o.p.xy).x*mix(smoothstep(0.,.05,o.l.w),1.,smoothstep(.5,1.1,o.a.y));');
  // a crown is lit by the sky above the wood, more so near its top, and not by the dim ground at its foot. a.w of its leaves says how much. too far off for the shadow map its top stands in the sun
  swap('4,o.sd.y)*shadowR(o.w,vec3f(0.,0.,1.),o.p.xy).x;let nl=dot(N,L);\n let dk=max(dim(o.l.rgb)','4,max(o.sd.y,smoothstep(.35,.85,up)))*shadowR(o.w,vec3f(0.,0.,1.),o.p.xy).x;let nl=dot(N,L);let ol=mix(o.l.rgb,max(o.l.rgb,env(vec3f(0.,0.,1.),0)),up);\n let dk=max(dim(ol)');
  swap(' let thin=smoothstep(.30,.92,1.-abs(dot(normalize(o.n),V)));',' let up=select(0.,o.a.w,o.a.z>15.5);let nm=normalize(o.n).xy;let vh=normalize(V.xy+vec2f(1e-5));let thin=smoothstep(.45,.92,abs(nm.x*vh.y-nm.y*vh.x));');
  swap('mix(o.l.rgb,env(normalize(S+vec3f(0.,0.,.35)),0)*clamp(lum3(o.l.rgb)/up0(),.42,1.3),.6)','least(mix(ol,env(normalize(S+vec3f(0.,0.,.35)),0)*clamp(lum3(ol)/up0(),.42,1.3),.6),.8)');
  swap('.35,1.3),.6)*ao*(.6+.4*n.z);','.60,1.3),.6)*ao*(1.0+.7*n.z);');swap('let am=alb*mix(o.l.rgb,env(N,0)*clamp(lum3(o.l.rgb)/up0(),.60,1.3),.6)','let am=alb*least(mix(o.l.rgb,env(N,0)*clamp(lum3(o.l.rgb)/up0(),.60,1.3),.6),.36)');return s},
// what a fallen tree is called when somebody is past it
say(what,q,{pop,mine},pts){if(what!=='clear'||q!=='rocks')return false;if(mine)pop(`+${pts}`,'Past the tree');return true},
make({RHW,clamp,mix,sst,noise,fbm}){
const TOP=0,PARK=[FINISH+21,-(RHW+1.72)],JOINT={at:FINISH+60,x:735.2019694478769,y:-533.1612403829765,z:352.3524999999985,h:-2.0779678669713486};   // the canyon's metre 0. build/lay-forest.mjs stops if it lies elsewhere
// how the ground lies beside the road, as [metre, to the right, to the left]: how much it rises for every metre away from the road, less than 0 where it falls. to the right, where the sun stands, it falls away, so that light comes in below the crowns. the dip has rising ground on both sides
const LIES=[[0,-.20,.26],[on(1,0),-.24,.30],[on(8,.5),-.22,.28],[on(9,.4),-.12,.09],[on(11,.2),-.11,.11],[on(12,.05),.20,.10],[on(12,.4),.52,.20],[on(13,.5),.40,.34],[on(14,1),-.10,.36],[on(15,.6),-.27,.32],[on(17,.5),-.34,.34],[on(19,.3),-.46,.42],[FINISH-20,-.56,.50],[FINISH+40,-.62,.56]];
const lies=(s,o)=>{let i=0;while(i<LIES.length-2&&LIES[i+1][0]<s)i++;const a=LIES[i],b=LIES[i+1],j=o>0?1:2;return mix(a[j],b[j],sst(a[0],b[0],s))},cut=s=>sst(FINISH-30,FINISH+40,s);   // cut: the bank on the left with which the canyon begins
const hillAt=s=>clamp(1.6*Math.max(lies(s,1),lies(s,-1)),0,1),ledgeAt=s=>0;
function profile(s,u){const w=RHW+.35;if(u>=-w&&u<=w)return -.02-.05*sst(RHW-.05,w,Math.abs(u));
  const o=Math.sign(u),d=Math.abs(u)-w,m=lies(s,o),n=fbm(s*.05+31*o,d*.07,5),r=fbm(s*.33+7*o,d*.4,4),c=Math.max(0,d-1.1),soft=c-1.6*(1-Math.exp(-c/1.6));
  // a shoulder, a shallow ditch where the ground rises, then the slope, which sets in gently. far down on the side of the sun it falls faster, so that the crowns of the trees down there stay below the light
  return -.05-.16*Math.exp(-(((d-.8)/.45)**2))*sst(-.05,.25,m)-.04*d*sst(0,1.2,d)*sst(.1,-.1,m)+m*soft-(m<0?.30*Math.max(0,d-52)*sst(52,75,d):0)+(o<0?cut(s)*2.4*sst(1,3.9,d):0)+r*.35*sst(1,4,d)+n*1.5*sst(3,14,d)}
this.shape={lies};   // for the builders
return{COURSE,TOP,FINISH,PARK,JOINT,hillAt,ledgeAt,profile}}};
