// Who holds each town. The one record of it: everything that depends on it (flags, soldiers' colours, who lives in the big house, pay) reads it here and listens for changes.
// It knows nothing about drawing, fighting or people. Towns are numbered as everywhere else: 0 Greywater, 1 Thornmere, 2 the player's own, 3 Saffra.
// A holder is a number as well, the town whose banner flies. 2 is the player, even before they have founded a town.
const Realm=(()=>{
const YOU=2,NAMES=['Greywater','Thornmere','Your town','Saffra'],TOWNS=[0,1,2,3],whole=v=>Number.isInteger(v)&&v>=0&&v<4;
let own=[0,1,2,3],war=null;const ears=[],warEars=[],forts=[];
const tell=(l,e)=>{for(const f of l)try{f(e)}catch(x){console.error(x)}};
return{YOU,TOWNS,NAMES,
 owner:t=>own[t]??t,
 yours:t=>own[t]===YOU,
 free:t=>own[t]===t,// still under its own ruler
 held:o=>TOWNS.filter(t=>own[t]===o),
 // f({t, now, was, how}). how: 'raid', or 'load' when a saved game opens, which is told for every town so that all can be repainted
 on(f){ears.push(f)},
 take(t,o,how='raid'){if(!whole(t)||!whole(o)||own[t]===o)return false;const was=own[t];own[t]=o;tell(ears,{t,now:o,was,how});return true},
 // filled in by warfare.js. exiled(t): you have been turned out of that town, and its guards will not let you back in. scared(f): somebody running for home from a raid. rows(): what the meeting house offers, for a panel. council(): the same as a panel of its own
 scared:()=>false,exiled:()=>false,rows:()=>[],council(){},
 // walls and soldiers. d: {level: 0 to 3, gates(): [{x, z, hp, max}], breach(gate)}. See NOTES.md
 defend(t,d){forts[t]=d||null},defenceOf:t=>forts[t]||null,
 // a raid under way: {t: the town attacked, by: the holder attacking, stage: 'march', 'fight' or 'over'}, or null. f(war) on every change
 get war(){return war},onWar(f){warEars.push(f)},setWar(w){war=w;tell(warEars,w)},
 save:()=>own.slice(),
 load(d){war=null;own=TOWNS.map(t=>Array.isArray(d)&&whole(d[t])?d[t]:t);for(const t of TOWNS)tell(ears,{t,now:own[t],was:own[t],how:'load'});tell(warEars,null)}}})();
