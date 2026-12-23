// Things that lie or move on the road and aren't part of the land: stones that came down, traffic cones. Their shapes, where each one is in this picture and in the last, and the balls and cones that shade the ground (rockS and rockAO in shaders.js).
const {min,max,hypot,cos,sin,PI,abs}=Math;
export const SHADES=12,FLOATS=20;
const turn=(q,v)=>{const[w,x,y,z]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
// a traffic cone 0.72 m tall: a square rubber foot and a tapered body with rounded top. 10 floats a corner as in props.bin: place, normal, (height 0..1, angle 0..1, 0, part)
export function cone(){const V=[],I=[],N=20,put=(p,n,a)=>{V.push(...p,...n,...a);return V.length/10-1},ring=(r,z,nz,part)=>{const at=V.length/10;for(let i=0;i<=N;i++){const a=i/N*2*PI,l=hypot(1,nz);put([r*cos(a),r*sin(a),z],[cos(a)/l,sin(a)/l,nz/l],[z/.72,i/N,0,part])}return at},band=(a,b)=>{for(let i=0;i<N;i++)I.push(a+i,a+i+1,b+i,a+i+1,b+i+1,b+i)};
  const rows=[[.150,.030,.2],[.138,.05,.2],[.034,.70,.2],[.030,.714,.9],[.019,.72,3]].map(([r,z,n])=>ring(r,z,n,1));for(let i=0;i<rows.length-1;i++)band(rows[i],rows[i+1]);const inn=ring(.013,.70,-.2,1);band(rows[rows.length-1],inn);
  // the foot: a slab with its corners cut and its rim rounded off
  const b=.195,c=.045,O=[[b-c,-b],[b,-b+c],[b,b-c],[b-c,b],[-b+c,b],[-b,b-c],[-b,-b+c],[-b+c,-b]],loop=(k,z,nz)=>{const at=V.length/10;for(const[x,y]of O){const l=hypot(x,y),m=hypot(1,nz);put([x*k,y*k,z],[x/l/m,y/l/m,nz/m],[z/.72,0,0,2])}return at},ribs=[loop(1,0,0),loop(1,.020,.2),loop(.965,.030,2)];
  for(let j=0;j<2;j++)for(let i=0;i<8;i++){const k=(i+1)%8,a=ribs[j],d=ribs[j+1];I.push(a+i,a+k,d+i,a+k,d+k,d+i)}const top=loop(.965,.030,99),mid=put([0,0,.030],[0,0,1],[.04,0,0,2]);for(let i=0;i<8;i++)I.push(mid,top+i,top+(i+1)%8);
  return{v:new Float32Array(V),i:new Uint32Array(I)}}
// a dead tree, whole: its foot at 0, a metre of it in the ground, TALL metres up z, as thick as the falling ones in run-forest.js. crooked, with the broken stubs of its boughs, its top splintered where it once snapped. the last value is the bark's place among the pictures of the scans
export const TALL=15;
export function dead(){const V=[],I=[],h=x=>{const v=sin(x*127.1+3.7)*43758.5453;return v-Math.floor(v)},n1=x=>{const i=Math.floor(x),f=x-i;return h(i)+(h(i+1)-h(i))*f*f*(3-2*f)},band=(a,b,N)=>{for(let i=0;i<N;i++)I.push(a+i,a+i+1,b+i,a+i+1,b+i+1,b+i)};
  const mid=z=>[.10*sin(z*.41+1)+.05*sin(z*1.13),.09*sin(z*.33+2.2)+.04*sin(z*1.37+1)],thick=(z,a)=>(.45-.215*z/TALL)*(1+.10*(n1(z*.7+cos(a)*1.3+sin(a)*2.1+40)-.5)+.09*(n1(cos(a)*2.4+9)+n1(sin(a)*2.4+z*.12+20)-1)+.55*Math.exp(-max(z,0)*2.2)*(.6+.8*n1(a*1.27+70)));
  const N=18,R=34,at=j=>(TALL+1)*(j/(R-1))**.92-1,foot=V.length/10;for(let j=0;j<R;j++)for(let i=0;i<=N;i++){const a=i/N*2*PI,z0=at(j),z=j===R-1?z0-.75*h(i%N+5)*h(i%N+5):z0,[mx,my]=mid(z),r=thick(z,(i%N)/N*2*PI)*(j===R-1?.80:1);V.push(mx+r*cos(a),my+r*sin(a),z,cos(a),sin(a),.05,2*i/N,z*.62,0,15)}
  for(let j=0;j<R-1;j++)band(foot+j*(N+1),foot+(j+1)*(N+1),N);
  // the break: down into the hollow heart
  {const e=foot+(R-1)*(N+1),m=mid(TALL-.7),c=V.length/10;for(let i=0;i<=N;i++){const o=(e+i)*10,a=i/N*2*PI;V.push(V[o],V[o+1],V[o+2],-cos(a)*.5,-sin(a)*.5,.7,i/N*.5,.1,0,15)}V.push(...m,TALL-.9,0,0,1,.25,.4,0,15);for(let i=0;i<N;i++)I.push(c+i,c+i+1,c+N+1)}
  for(let k=0;k<17;k++){const z=3.2+(TALL-4.4)*(k+.6*h(k+.5))/17,a=k*2.399+h(k)*.8,L=.22+.75*h(k+9)**2,r=.030+.030*h(k+20),up=.35+.5*h(k+30),c=cos(a),s=sin(a),[mx,my]=mid(z),b=thick(z,a)-.05,M=5,rows=[];for(let j=0;j<3;j++){const t=j/2,l=b+L*t,zz=z+up*L*t+.10*L*t*t,q=r*(1-.55*t),f=V.length/10;for(let i=0;i<=M;i++){const w=i/M*2*PI,x=cos(w),y=sin(w);V.push(mx+c*l-s*x*q-c*y*q*up,my+s*l+c*x*q-s*y*q*up,zz+y*q,-s*x-c*y*up,c*x-s*y*up,y,.3*i/M,z+l*.8,0,15)}rows.push(f)}band(rows[0],rows[1],M);band(rows[1],rows[2],M);I.push(rows[2],rows[2]+1,rows[2]+2,rows[2],rows[2]+2,rows[2]+3,rows[2],rows[2]+3,rows[2]+4)}
  return{v:new Float32Array(V),i:new Uint32Array(I)}}
// a shape turned about its own middle: where that is, how far its surface is from it on average, and some of its corners, to set it down on the ground
export function shape(v){const lo=[9,9,9],hi=[-9,-9,-9],n=v.length/10;for(let i=0;i<n;i++)for(let j=0;j<3;j++){lo[j]=min(lo[j],v[i*10+j]);hi[j]=max(hi[j],v[i*10+j])}const c=lo.map((x,j)=>(x+hi[j])/2);let r=0;const pts=[];const st=max(1,n/160|0);for(let i=0;i<n;i++){const p=[0,1,2].map(j=>v[i*10+j]-c[j]);r+=hypot(...p);if(i%st===0)pts.push(p)}return{c,r:r/n,pts}}
// how far the lowest corner is below the middle, turned like that
export const under=(s,q,k)=>{let m=0;for(const p of s.pts)m=min(m,turn(q,p)[2]);return-m*k};
export class Loose{
  constructor(kinds,buf,use){this.kinds=kinds;this.out=new Float32Array(FLOATS*48);this.buf=buf(this.out,use);this.last=new WeakMap();this.seen=0}
  // list: [{k:kind, P, q, r or scale, o: whose it is, lie: ground height if at rest, c: tint, bare: only its shade and weight, something else is drawn for it}]. fresh: the picture before this one was of something else
  pack(list,fresh){this.seen++;const K=this.kinds;for(const k of K)k.n=0;for(const x of list)if(x.bare)x.at=x.P;list=list.filter(x=>!x.bare).slice(0,48).sort((a,b)=>a.k-b.k);let o=0;for(const x of list){const k=K[x.k],s=x.scale||x.r/k.s.r,A=this.out;let P=x.P;
      if(x.lie!==undefined&&k.sit){const t=x.o,want=x.lie-.012+under(k.s,x.q,s);t.sit=fresh||t.sit===undefined?(fresh?1:.0):min(1,t.sit+.12);P=[P[0],P[1],P[2]+(want-P[2])*t.sit]}x.at=P;
      let b=this.last.get(x.o);if(!b||fresh||b.n!==this.seen-1)b={P,q:x.q};if(!k.n)k.at=o/FLOATS;k.n++;
      A.set(P,o);A[o+3]=s;A.set(x.q,o+4);A.set(b.P,o+8);A.set(b.q,o+12);A.set(k.s.c,o+16);A[o+19]=x.c??.5;o+=FLOATS;this.last.set(x.o,{P,q:x.q,n:this.seen})}
    this.n=o/FLOATS;return this.out.subarray(0,o)}
  // what the ground needs to know: a ball round all of them, then each one. w: its radius, or for a standing cone minus its height
  shades(list,cam,F,at){F.fill(0,at,at+4+SHADES*4);if(!list.length)return;const d=x=>hypot(x.at[0]-cam[0],x.at[1]-cam[1]);const l=list.filter(x=>x.r>.09||x.up).sort((a,b)=>d(a)-d(b)).slice(0,SHADES);if(!l.length)return;const m=[0,1,2].map(j=>l.reduce((s,x)=>s+x.at[j],0)/l.length);let r=0;for(const x of l)r=max(r,hypot(...x.at.map((v,j)=>v-m[j]))+(x.up?.8:x.r*1.3));
    F.set([...m,r],at);l.forEach((x,i)=>F.set(x.up?[x.at[0],x.at[1],x.at[2],-1]:[...x.at,x.r],at+4+i*4))}
}
