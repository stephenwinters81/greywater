// The land of your own town: the meadow it starts on, and the fields next to it that can be bought once the tavern stands.
// Each field makes room for more houses, one more farm and more people, and lets the market keep more in store.
// Land(W, h): h is what estate.js gets, and also E, open, near, coins, bin, bought. estate.js asks it what is yours; nothing about the fields is kept anywhere else
const Land=(()=>{
const HOME={x:78,z:254,r:30},PRICE=1000;
// at: the sign, just past the edge of the meadow. more: what a field adds. Rows are only ever added at the end
const FIELDS=[
 {id:'east',name:'The east field',x:112,z:250,r:26,at:[111.5,252],where:'east of the meadow, toward the cliffs'},
 {id:'west',name:'The west field',x:36,z:254,r:24,at:[41.2,250.5],where:'on the far side of the south road'}];
const BASE={people:16,houses:7,farms:2,veg:24,bread:16},MORE={people:12,houses:5,farms:1,veg:16,bread:10};
// kept clear when Oda picks a place by herself, so that something big can still go there. You may build on it if you like
const KEPT={x:38,z:260,r:8.5};
const inside=(l,x,z,r=0)=>Math.hypot(x-l.x,z-l.z)<=l.r-r*.55;
const make=(W,h)=>{
const{height,clamp}=W,{Kit,bend,box,cyl,shade,C,stoneG}=Models,sin=Math.sin,cos=Math.cos;
let own=[],stakes=null;const signs=new Map();
const lands=()=>[HOME,...own.map(id=>FIELDS.find(f=>f.id===id))],beyond=(x,z,r)=>!lands().some(l=>inside(l,x,z,r)),left=()=>FIELDS.filter(f=>!own.includes(f.id)),most=k=>BASE[k]+MORE[k]*own.length;
const kept=(x,z,r)=>Math.hypot(x-KEPT.x,z-KEPT.z)<KEPT.r+r+1;

// ---- a sign on every field that is still for sale, and stakes along the edge of those that are yours
function sign(f){const k=new Kit(true);k.add(bend(cyl(.06,.09,2.3,8,6),v=>{v.x+=.04*sin(v.y*3)}),C.wood,0,.95,0).add(bend(box(1.15,.6,.06,8,3,1),v=>{v.y+=.03*sin(v.x*3)}),shade(C.plank,1.25),0,1.6,.07);for(const[y,w]of[[1.75,.8],[1.62,.62],[1.48,.72]])k.add(box(w,.03,.01),0x2a1a14,0,y,.108);k.add(stoneG(.2),shade(C.stone,1),.2,0,.1).add(stoneG(.16,2),shade(C.stone,1.1),-.18,0,-.06);
 const m=k.mesh(),[x,z]=f.at;m.position.set(x,height(x,z),z);m.rotation.y=Math.atan2(HOME.x-x,HOME.z-z);W.scene.add(m);const c=W.cell(x,z),was=W.block[c];W.block[c]=1;return{f,m,c,was,e:{kind:'claim',field:f,name:`the sign for ${f.name.toLowerCase()}`,x,z,h:1.3,r:.9,reach:2.2}}}
function edge(){const k=new Kit(true);let n=0;for(const l of lands())for(let i=0,c=Math.round(l.r*.9);i<c;i++){const a=i/c*Math.PI*2,x=l.x+sin(a)*l.r,z=l.z+cos(a)*l.r;if(lands().some(o=>o!==l&&inside(o,x,z))||!W.free(x,z)||W.pathDist(x,z)<2||W.stream(x,z)<5||W.rim(x,z)>-9)continue;const y=height(x,z);n++;k.add(bend(cyl(.045,.075,1.15,7,3),v=>{v.x+=.03*sin(v.y*4+i)}),shade(C.wood,1.35),x,y+.42,z,0,i).add(cyl(.068,.072,.16,9),0xd8ccb0,x,y+.84,z)}return n?k.mesh():null}
function draw(){for(const s of signs.values()){W.scene.remove(s.m);h.bin(s.m);W.block[s.c]=s.was}signs.clear();if(stakes){W.scene.remove(stakes);h.bin(stakes);stakes=null}
 if(own.length){stakes=edge();if(stakes)W.scene.add(stakes)}if(h.open())for(const f of left())signs.set(f.id,sign(f))}

// ---- buying
const what=()=>`Room for ${MORE.houses} more houses, another farm and ${MORE.people} more people. Trees that stand in the way have to be felled, and their stumps dug out.`;
function row(f,back){const n=h.count('coins');return{icon:'coins',name:f.name,info:`Land for sale ${f.where}. ${what()}`,cost:`<em class="${n>=PRICE?'ok':'no'}">${n.toLocaleString('en-AU')}/${h.coins(PRICE)}</em>`,off:n<PRICE,label:'Buy',go:()=>buy(f.id)&&back&&back()}}
function buy(id){const f=FIELDS.find(f=>f.id===id);if(!f||own.includes(id)||!h.open()||h.count('coins')<PRICE)return false;h.take('coins',PRICE);own.push(id);h.bought();draw();if(out.moved)out.moved();h.save();h.banner(f.name,`now belongs to ${h.E().name}`,4);h.log(`${f.name} is yours. The stakes show where your land ends.`,'g');return true}
function read(f){h.panel(f.name,`More land for ${h.E().name}, ${f.where}.`,[row(f,()=>h.close()),{icon:'key',name:'Walk on',info:'',cost:'',label:'Close',go:()=>h.close()}])}
// the edge of it all as one line of n points, gap metres further out, going round the middle of the meadow
function outline(n=120,gap=0){return Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2,s=sin(a),c=cos(a);let d=0;for(const l of lands()){const x=l.x-HOME.x,z=l.z-HOME.z,b=x*s+z*c,q=(l.r+gap)**2-(x*x+z*z-b*b);if(q>=0)d=Math.max(d,b+Math.sqrt(q))}return[HOME.x+s*d,HOME.z+c*d]})}
const out={outline,beyond,kept,lands,most,left,rows:back=>h.open()?left().map(f=>row(f,back)):[],read,buy,draw,near:()=>[...signs.values()].map(s=>s.e),
 save:()=>[...own],load(l){own=(Array.isArray(l)?l:[]).filter((id,i,a)=>FIELDS.some(f=>f.id===id)&&a.indexOf(id)===i)},
 // the furthest your land reaches from the middle of the meadow
 reach:()=>Math.max(...lands().map(l=>Math.hypot(l.x-HOME.x,l.z-HOME.z)+l.r)),get own(){return own}};
return out};
// for others: camps keep off all of it, bought or not. on: is this spot on the land in a saved game?
return Object.assign(make,{HOME,FIELDS,PRICE,KEPT,far:(x,z,d)=>FIELDS.every(f=>Math.hypot(f.x-x,f.z-z)>f.r+d),on:(e,x,z)=>[{...HOME,r:34},...FIELDS.filter(f=>e&&Array.isArray(e.land)&&e.land.includes(f.id))].some(l=>inside(l,x,z))})})();
