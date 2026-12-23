// The roads, all of them open from the first visit. name: its run file (run-<name>.js). title, say: how the start screen calls it and what it is like to ride
// own: the files that lie in the road's own folder although a file of that name is in assets/ too, or that are its world
// The order is the one a new player should take them in: the first is the one the start screen opens on
export const ROADS=[{name:'coast',title:'Coast',say:'Fast, open bends above the sea'},{name:'canyon',title:'Canyon',say:'Three hairpins, then a gorge'},{name:'forest',title:'Forest',say:'Linked bends between old trees',own:/^(world|probes|t[an]_6\.|p[dn]_([012456]|1[578])\.|(withered_grass|dry_ground_rocks|cliff_side)_)/}];
// what the browser keeps of a road (told in play.js): every road its own
export const keyOf=n=>'low-sun-best-2'+(n==='coast'?'':'-'+n);
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},PICK='low-sun-road';
export const best=n=>read(keyOf(n))?.t;
// the road the start screen opens on: the one the address asks for (#pick=, for browsers that keep nothing), else the one ridden last
export const chosen=pick=>[pick,read(PICK)].find(n=>ROADS.some(r=>r.name===n))||ROADS[0].name;
export const remember=n=>{try{localStorage.setItem(PICK,JSON.stringify(n))}catch(e){}};
// back to the start screen, with road n picked
export const back=n=>{remember(n);const h=new URLSearchParams(location.hash.slice(1));h.delete('run');h.set('pick',n);location.hash=h.toString();location.reload()};
