// Who goes indoors when it rains, or when the sand is blowing in Saffra. nights.js does the walking home and the room; this only says who and when.
// The watch, whoever has something to sell, building crews, farmers and bakers at work, the carter, and anybody the player has business with stay out.
// Shelter(W, h). h: busy(f), needed(id)
const Shelter=(W,h)=>{
const hash=s=>{let k=11;for(const c of s)k=(k*37+c.charCodeAt(0))%991;return k/991};
// two skies: the valley's rain, and the sand over the desert. on: bad enough to go in. t: seconds since that changed
const sky=[{on:false,t:99,now:()=>(W.wx||{}).rain||0},{on:false,t:99,now:()=>Desert.storm.now}],over=q=>sky[q.step.x>176?1:0];
const read=s=>s.now()>(s.on?.15:.35);
function update(dt){for(const s of sky){const v=read(s);s.t+=dt;if(v!==s.on){s.on=v;s.t=0}}}
// everybody has been where they ought to be for a while: after loading and after a sleep
function settle(){for(const s of sky){s.on=read(s);s.t=99}}
// a stall or a forge does not shut for rain. Those who only buy a thing or two can do it at home
const sells=f=>{const t=typeof TRADE!=='undefined'&&TRADE[f.id];return!!t&&(f.kind==='npc'||Object.keys(t.sell||{}).length>0)};
const stays=f=>!!(f.ride||f.errand||f.trip||f.toil||sells(f)||h.busy(f)&&!f.ruler||h.needed(f.id));
// these would sooner sit it out in the taproom, so the inn gets time to take them in before they go home
const LEAN=40,leans=(f,q)=>!f.child&&!f.kind.startsWith('n')&&(!!q.inn||(f.town||0)===0&&hash(f.id)<.45);
// not all at once: some look up at the first drop, some finish the row. f: who. q: their home
function wants(f,q){if(Realm.scared(f))return!f.busy;const s=over(q),d=hash(f.id+'.')*(f.child?3:12);if(!s.on)return!!(f.bed&&f.bed.wet)&&s.t<d;if(stays(f))return false;return s.t>=d+(!f.bed&&leans(f,q)?LEAN:0)}
return{update,settle,needed:h.needed,wants,stays,leans,sky}};
