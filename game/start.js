// The start screen: which road to ride. A picture of the chosen road fills the window, and beside it the whole mountain road runs from its top down to the sea, with that road lit. While it loads, the lit part fills from its start to its finish.
import {ROADS,remember,best} from './roads.js';
import LINES,{WIDE} from './lines.js';
import {night} from './night.js';
const $=id=>document.getElementById(id),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),NS='http://www.w3.org/2000/svg';
const PTS=LINES.map(l=>{const n=l.line.split(' ').map(Number),P=[];for(let i=0;i<n.length;i+=2)P.push([n[i],n[i+1]]);return P});
// what comes after the files have arrived, and how far along it is
const LATE={'Setting the road':.84,'Preparing the picture':.9,'Warming up':.95},FILES=.8;
let at=0,mode='',pick=null,share=0,L=[],views=[];
const show=e=>e.hidden=false,hide=e=>e.hidden=true;

// ---------- the drawing, made for the size the window has: one line for the whole mountain, and on it a dash that lies where the chosen road is
const draw=()=>{const nav=$('s_map'),svg=nav.querySelector('svg'),box=nav.getBoundingClientRect(),H=nav.clientHeight,W=nav.clientWidth,k=Math.min(H/1000,W/WIDE),ox=(W-WIDE*k)/2,oy=(H-1000*k)/2,to=([x,y])=>[ox+x*k,oy+y*k],Q=PTS.map(P=>P.map(to));
  let run=0,was=null;L=Q.map((P,i)=>{const D=P.map(p=>{if(was)run+=Math.hypot(p[0]-was[0],p[1]-was[1]);was=p;return run}),{from,to}=LINES[i];return{a:D[from],b:D[to],P,from,to}});L.all=run;
  const all=Q.flat().map(p=>p.map(v=>v.toFixed(1)).join()).join(' ');for(const c of['edge','all','lit','done'])svg.querySelector('.'+c).setAttribute('points',all);
  // a bar across the road where each ride ends
  svg.querySelectorAll('.bar').forEach(e=>e.remove());for(const{P,to}of L){const[a,b,c]=[P[to-1],P[Math.min(to+1,P.length-1)],P[to]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[1]-a[1])/l*H*.013,y=(a[0]-b[0])/l*H*.013,e=document.createElementNS(NS,'line');e.setAttribute('class','bar');for(const[n,v]of[['x1',c[0]-x],['y1',c[1]-y],['x2',c[0]+x],['y2',c[1]+y]])e.setAttribute(n,v.toFixed(1));svg.append(e)}
  svg.querySelectorAll('.hit').forEach((e,i)=>e.setAttribute('points',Q[i].slice(L[i].from,L[i].to+1).map(p=>p.map(v=>v.toFixed(1)).join()).join(' ')));
  // each name stands beside its own road, as near its middle as it can without touching the line or another name
  const put=[],flat=Q.flat(),G=H*.03;nav.querySelectorAll('button').forEach((e,i)=>{const w=e.offsetWidth,h=e.offsetHeight,{P,from,to}=L[i],mid=(from+to)/2;let top=null;
    for(let j=from;j<=to;j+=2)for(const o of[-1,1])for(const g of[G,G*1.8,G*2.8]){const x=o>0?P[j][0]+g:P[j][0]-g-w,y=P[j][1]-h/2,free=x+box.left>12&&x+w+box.left<innerWidth-12&&!flat.some(p=>p[0]>x-G*.7&&p[0]<x+w+G*.7&&p[1]>y-G*.4&&p[1]<y+h+G*.4)&&!put.some(q=>x<q[0]+q[2]+8&&q[0]<x+w+8&&y<q[1]+q[3]+8&&q[1]<y+h+8);if(!free)continue;const cost=Math.abs(j-mid)/(to-from)+g/G*.12;if(!top||cost<top[0])top=[cost,x,y]}
    const[,x,y]=top||[0,clamp(P[mid|0][0]+G,12-box.left,innerWidth-12-box.left-w),P[mid|0][1]+G];put.push([x,y,w,h]);e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`});
  light()};
const dash=(e,a,b)=>{e.style.strokeDasharray=`${Math.max(0,b-a).toFixed(1)}px ${(L.all*2).toFixed(1)}px`;e.style.strokeDashoffset=`${(-a).toFixed(1)}px`};
const light=()=>{const svg=$('s_map').querySelector('svg'),{a,b}=L[at];dash(svg.querySelector('.lit'),a,b);dash(svg.querySelector('.done'),a,a+(b-a)*share)};

// the next picture comes up over the last one, and only once it is there
const look=v=>{const go=()=>{if(views[at]!==v||v.classList.contains('on'))return;views.forEach(o=>{o.classList.toggle('was',o.classList.contains('on'));o.classList.remove('on')});if(!views.some(o=>o.classList.contains('was')))v.style.transition='none';v.offsetWidth;v.classList.add('on');v.offsetWidth;v.style.transition=''};v.complete&&v.naturalWidth?go():v.addEventListener('load',go,{once:true})};
const set=i=>{at=i;const l=LINES[i],r=ROADS.find(r=>r.name===l.name),t=best(l.name);$('s_name').textContent=r.title;$('s_say').textContent=r.say;$('s_sums').replaceChildren(...[l.miles===1?'1 mile':`${l.miles} miles`,`${l.feet} ft down`,...(t?[`your best ${t.toFixed(1)} s`]:[])].map(x=>{const e=document.createElement('span');e.textContent=x;return e}));
  look(views[i]);$('s_map').querySelectorAll('button').forEach((e,j)=>{e.setAttribute('aria-checked',j===i);e.tabIndex=j===i?0:-1});if(L.length)light()};
// the time of day, for every road alike (night.js)
const HOURS=[['s_low',0],['s_dusk',.5],['s_dark',1]],which=()=>night.to<.1?0:night.to>.9?2:1;
const tint=()=>{const e=$('start');e.classList.toggle('dusk',which()===1);e.classList.toggle('night',which()===2);HOURS.forEach(([n],i)=>$(n).setAttribute('aria-checked',i===which()))},hour=x=>{night.choose(x);tint()};
const step=d=>{const i=clamp(at+d,0,LINES.length-1);if(i!==at)set(i)};
const ride=()=>{if(mode!=='pick')return;const name=LINES[at].name;remember(name);wait();start.picked=true;pick(name)};
const wait=()=>{mode='load';$('start').classList.add('load');hide($('s_go'));show($('s_load'));removeEventListener('keydown',keys)};
const KEYS={ArrowUp:-1,ArrowLeft:-1,KeyW:-1,KeyA:-1,ArrowDown:1,ArrowRight:1,KeyS:1,KeyD:1};
const keys=e=>{if(e.metaKey||e.ctrlKey||e.altKey||mode!=='pick')return;if(e.code==='Enter'&&e.target.closest?.('a'))return;const d=KEYS[e.code];if(e.code==='KeyL'&&!e.repeat){e.preventDefault();hour(HOURS[(which()+1)%3][1])}else if(d){e.preventDefault();step(d);if(document.activeElement?.closest?.('#s_map'))$('s_map').querySelectorAll('button')[at].focus()}else if((e.code==='Space'||e.code==='Enter')&&!e.repeat){e.preventDefault();ride()}};
// a gamepad: up and down choose, the lowest button rides
let held=true;const pads=()=>{if(mode!=='pick')return;let d=0,go=false;for(const p of navigator.getGamepads?.()||[])if(p){const y=p.axes[1]||0,x=p.axes[0]||0,b=n=>p.buttons[n]?.pressed;if(y<-.6||x<-.6||b(12)||b(14))d=-1;else if(y>.6||x>.6||b(13)||b(15))d=1;if(b(0))go=true}if(!held){if(go)ride();else if(d)step(d)}held=!!(d||go);requestAnimationFrame(pads)};

const open=name=>{start.on=true;at=Math.max(0,LINES.findIndex(l=>l.name===name));
  views=LINES.map((l,i)=>{const e=new Image();e.alt='';e.decoding='async';e.fetchPriority=i===at?'high':'low';e.src=`assets/start_${l.name}.webp`;$('s_view').append(e);return e});
  const nav=$('s_map'),svg=nav.querySelector('svg');LINES.forEach((l,i)=>{const h=document.createElementNS(NS,'polyline');h.setAttribute('class','hit');h.onclick=()=>{if(mode==='pick')set(i)};svg.append(h);const b=document.createElement('button');b.type='button';b.setAttribute('role','radio');b.textContent=ROADS.find(r=>r.name===l.name).title;b.onclick=()=>{if(mode==='pick')set(i)};nav.append(b)});
  hide($('msg'));show($('start'));set(at);tint();draw();addEventListener('resize',draw);start.seen=Promise.race([Promise.allSettled(views.map(v=>v.decode())),new Promise(f=>setTimeout(f,8000))])};

export const start={on:false,picked:false,seen:null,   // seen: the pictures of all roads are there, or have taken too long
  get road(){return LINES[at].name},   // the one that is lit
  // shows every road and answers with the name of the one that is to be ridden
  choose(name){open(name);mode='pick';addEventListener('keydown',keys);$('s_ride').onclick=ride;for(const[n,x]of HOURS)$(n).onclick=()=>hour(x);pads();return new Promise(f=>pick=f)},
  // the same picture without a choice, for an address that names the road
  only(name){open(name);wait()},
  fill(x){if(mode==='load'){share=Math.max(share,clamp(x,0,1)*FILES);light();$('s_load').setAttribute('aria-valuenow',Math.round(share*100))}},
  tell(t){if(!t)return this.close();if(LATE[t]){share=Math.max(share,LATE[t]);light()}},
  close(){if(!this.on)return;this.on=false;mode='';share=1;light();removeEventListener('resize',draw);const e=$('start');e.classList.add('gone');setTimeout(()=>e.remove(),900)}};
