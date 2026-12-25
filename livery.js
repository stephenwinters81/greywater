// Clothes in the colours of your own town: a cloak with the badge across the back, and a surcoat that goes on over whatever armour you wear.
// The weaver in your town makes both and sells them over the counter. The first set is a gift: it lies folded by the high seat of your
// meeting house until you pick it up. The colours are always your own, whoever holds the town, and they follow OF in colours.js.
// Livery(W, h). h: s() the save, seats(), give, count, room() free places in the pack, log, panel, close, wear(k) put something on, cloth() a sound, save
const Livery=(()=>{
const MINE=2,T=THREE,{Kit,bend,cyl,ball,shade,smooth}=Models,side=()=>Colours.OF[MINE],dim=(c,f)=>new T.Color(c).multiplyScalar(f).getHex();
// a finer drawing of the badge than the soldiers wear, because yours is seen from close by. x and y between -1 and 1, y upwards
const RES=200;let ink=null;const inkAt=(x,y)=>{if(!ink){const c=document.createElement('canvas');c.width=c.height=RES;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,RES,RES);Colours.emblem(g,MINE,RES/2,RES/2,RES*.47,'#fff','#000');const d=g.getImageData(0,0,RES,RES).data;ink=new Float32Array(RES*RES);for(let i=0;i<ink.length;i++)ink[i]=d[i*4]/255}
 const u=(x*.5+.5)*RES-.5,v=(.5-y*.5)*RES-.5,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,q=(i,j)=>i<0||j<0||i>=RES||j>=RES?0:ink[j*RES+i];return(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g};
// the badge on the back of the cloak, seen from behind. Where on the cloth, and how large
const AT=1.04,BIG=.19,crest=(x,y,c)=>{const k=inkAt(-x/BIG,(y-AT)/BIG);if(k>0)c.lerp(new T.Color(side().trim),smooth(.3,.7,k));if(y<.215)c.set(side().trim).multiplyScalar(.8)};
Object.assign(ITEMS,{
 towncloak:{n:'Cloak in your colours',d:'Your town’s own cloth, with the hearth fire across the back. It turns the rain.',slot:'cloak',warm:18,dry:.35,look:{cloak:dim(side().main,.84),hood:dim(side().dark,.6),crest}},
 surcoat:{n:'Surcoat in your colours',d:'Goes on over any armour, with your town’s hearth fire on the chest. It is cloth, so it stops nothing by itself.',slot:'over',warm:5}});
Object.assign(Workshops.SHOP.weaver.sells,{towncloak:32,surcoat:24});
Workshops.SHOP.weaver.info='A cottage with a loom beside it, and a patch of flax behind. The weaver makes cloth, and clothes in your town’s colours.';
{const p=(d,f)=>`<path d="${d}" fill="${f}"/>`,{main,trim,dark}=side().css,fire=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})">`+p('M0 5C-7 5-6-1-3-4c0 2 1 3 2 3C-2-5 0-6 1-9c2 3 1 5 2 7 1-1 1-2 1-3 4 4 3 10-4 10z',trim)+p('M-6 6l12 2.500M6 6l-12 2.500','none').replace('/>',` stroke="${trim}" stroke-width="1.600"/>`)+'</g>';
 Object.assign(Workshops.ICONS,{towncloak:p('M16 3q7 0 7 8l5 17H4l5-17q0-8 7-8z',main)+p('M16 3q7 0 7 8l-7 3-7-3q0-8 7-8z',dark)+p('M4.600 26h22.800l.6 2H4z',trim)+fire(16,20.500,.62),surcoat:p('M9 4l4-1q3 3 6 0l4 1 3 8-4 1v7l2 9H8l2-9v-7l-4-1z',main)+p('M10 19h12v2H10z',dark)+p('M8.400 27h15.200l.4 2H8z',dark)+fire(16,12.500,.55)})}
// what the surcoat changes in how you look, whatever is under it
// coats, scales and round plates from the desert are as thick as the surcoat itself, so under it only their sleeves are kept
const over=e=>{if(e.over!=='surcoat')return{};const l=e.body&&ITEMS[e.body].look||{},gold=dim(side().main,.86),o={tabard:MINE,under:gold};if(l.sash)o.sash=0;if(l.mirror)o.mirror=0;if(l.scales){o.scales=0;o.mail=l.scales}if(l.coat){o.coat=0;o.sleeve=l.coat}if(l.robe)o.belt=gold;return o};

const SET=['towncloak','surcoat'],make=(W,h)=>{
let pile=null,told=false;const waiting=()=>!h.s().livery;
// a low stool with the two of them folded on it, the surcoat on top with its badge up
function stool(){const k=new Kit(true),c=new Kit(true),{main,trim,dark}=side(),fold=(w,d,t,y,col,n)=>c.add(bend(new T.BoxGeometry(w,t,d,36,3,30),v=>{const X=v.x/w*2,Z=v.z/d*2,r=1-.07*X*X*Z*Z;v.x*=r;v.z*=r;v.y*=1-.4*Math.max(Math.abs(X),Math.abs(Z))**6}),(x,Y,z)=>{const q=n&&Y>0?inkAt(x/.115,-z/.115):0,o=new T.Color(col).multiplyScalar(.72+.28*Math.abs(Math.sin((Y/t+.5)*Math.PI*2.5)));return o.lerp(new T.Color(trim),smooth(.3,.7,q))},0,y+t/2,0,0,n*.06);
 k.add(new T.CylinderGeometry(.27,.25,.055,30),shade(0x8a6242,1.05),0,.42,0);for(let i=0;i<3;i++){const a=i*2.094+.5;k.add(cyl(.024,.032,.43,9),shade(0x8a6242,.85),Math.sin(a)*.17,.2,Math.cos(a)*.17,Math.cos(a)*-.14,0,Math.sin(a)*.14)}
 fold(.4,.34,.085,.448,main,0);fold(.36,.31,.012,.531,dark,0);fold(.35,.3,.06,.541,main,1);const g=k.mesh();g.add(c.mesh(Models.cloth));g.traverse(m=>{m.castShadow=m.receiveShadow=true});return g}
const S=h.seats(),PLACE={x:S.ROOM.x+1.2,z:S.ROOM.z-5.35};
function put(){if(pile&&pile.parent)pile.parent.remove(pile);if(S.on&&S.town===MINE&&waiting()){pile||=stool();pile.position.set(PLACE.x,0,PLACE.z);pile.rotation.y=-.35;W.room.scene.add(pile)}}
function take(on){const need=SET.filter(k=>!h.count(k));if(h.room()<need.length){h.log(`You need ${need.length} free places in your pack.`,'r');return}
 h.s().livery=1;for(const k of SET)h.give(k,1);if(on)for(const k of SET)h.wear(k);h.close();put();h.cloth();h.log(on?'You wear your town’s colours.':'Select them in your pack to put them on.','g');h.save()}
const gift={kind:'gift',name:'the folded clothes',verb:'Look at',x:PLACE.x,z:PLACE.z,h:.6,r:.8,go(){h.panel('In your town’s colours','The town had these made for you: a cloak with the hearth fire on the back, and a surcoat to go over your armour. A gift. The weaver’s cottage makes more.',[
 {icon:'towncloak',name:'Put them on now',info:'Over what you have on. A cloak you are wearing goes in your pack.',cost:'',label:'Wear',go:()=>take(true)},{icon:'surcoat',name:'Take them with you',info:'Put them on from your pack whenever you like.',cost:'',label:'Take',go:()=>take(false)},{icon:'key',name:'Leave them there',info:'',cost:'',label:'Close',go:()=>h.close()}])}};
S.things.push(t=>t===MINE&&waiting()&&S.up(MINE)?[gift]:[]);
let was=null,had=null;W.hooks.push(()=>{const now=S.on?S.town:null,w=waiting();if(now===was&&w===had&&!(now===MINE&&w&&pile.parent!==W.room.scene))return;was=now;had=w;put();if(now===MINE&&w&&!told){told=true;h.log('Something is folded on the stool beside your high seat.','b')}});
return{gift,put,get pile(){return pile}}};
return Object.assign(make,{over,SET})})();
