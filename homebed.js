// Which bed is home. A house of your own, your room over your own tavern and the bed in your meeting house can each be it, and you choose.
// Home is where the map says it is, where a horse takes you when you ask for home, and where you are carried if you fall nearer to it than to a town.
// Homebed(W, h). h: s (the saved game), house, estate, seats (null until there are halls), door (free ground in front of your house), panel, close, log, save
const Homebed=(W,h)=>{
const Y=()=>h.estate(),mine=()=>typeof Realm==='undefined'||Realm.owner(2)===2,town=()=>String(Y().E.name).replace(/[<>&"]/g,'');
// every bed that could be it, the likeliest first. Your tavern and your hall are no use for that while somebody else holds the town
function beds(){const l=[],o=h.house(),e=Y(),q=mine()&&e.open()&&h.seats()&&h.seats().at(2);
 if(e.open()&&mine()){const D=e.DOOR;l.push({id:'room',name:`your room at the tavern in ${town()}`,info:'Up the stairs at the back of the taproom.',x:D.x,z:D.z,face:D.face,town:1})}
 if(q&&q.up&&q.door)l.push({id:'moot',name:`the meeting house in ${town()}`,info:'The bed behind the screen.',x:q.door.x,z:q.door.z,face:q.door.face??q.ry,town:1});
 if(o&&o.st>=5){const d=h.door();l.push({id:'house',name:'your own house',info:'The one you raised yourself.',x:d.x,z:d.z,face:o.ry})}
 return l}
const now=()=>{const l=beds();return l.find(b=>b.id===h.s().homebed)||l[0]||null},is=id=>{const b=now();return!!b&&b.id===id};
function set(id){const b=beds().find(b=>b.id===id);if(!b)return false;h.s().homebed=id;h.save();h.log(`Home is now ${b.name}.`,'g');return true}
// a row for the panel of the bed itself. again: opens that panel once more
const row=(id,again)=>!beds().some(b=>b.id===id)?[]:[{icon:'house',name:is(id)?'This is your home':'Make this your home',info:is(id)?'The map and your horse know the way here.':`Home is ${now().name} at the moment.`,cost:'',off:is(id),label:is(id)?'Home':'Choose',go:()=>{set(id);again?again():h.close()}}];
// and one for the Camp tab, from where any of them can be chosen
const offer=()=>{const b=now();return b?[{icon:'bed',name:'Your home',info:`${b.name[0].toUpperCase()+b.name.slice(1)}.`,cost:'',off:beds().length<2,label:beds().length<2?'Home':'Change',go:pick}]:[]};
function pick(){h.panel('Where is home?','The map marks it, a horse will take you there, and if you fall nearby you are carried back to it. You can sleep in any bed of yours, whichever you choose.',[...beds().map(b=>({icon:b.id==='house'?'house':'bed',name:b.name[0].toUpperCase()+b.name.slice(1),info:b.info,cost:'',off:is(b.id),label:is(b.id)?'Home':'Choose',go:()=>{set(b.id);pick()}})),{icon:'key',name:'That is all',info:'',cost:'',label:'Close',go:()=>h.close()}])}
// if you fall nearer to home than to the fire at p, home is where you wake. Not while somebody is fighting for your town
function rescue(at,p){const b=now(),far=q=>Math.hypot(q.x-at.x,q.z-at.z);if(!b||typeof Realm!=='undefined'&&(Realm.war||b.town&&Realm.exiled(2)))return null;return far(b)<far(p)&&W.free(b.x,b.z)?b:null}
// somebody who had a house first and then a town is told once that home has moved, and how to change it
let slow=1;function update(dt){if((slow-=dt)>0)return;slow=2;if(h.s().homebed)return;const l=beds();if(l.length<2)return;h.s().homebed=l[0].id;h.log(`Home is now ${l[0].name}. To choose another bed, open the Camp tab.`,'b')}
return{beds,now,is,set,row,offer,pick,rescue,update,
 // for the list of rides and the map
 place:()=>{const b=now();return b&&{name:'Your home',note:b.name,x:b.x+Math.sin(b.face)*1.2,z:b.z+Math.cos(b.face)*1.2,r:b.id==='house'?4:2.5}}}};
