// What each skill lets you do as it improves: three knacks apiece, learned at levels 3, 6 and 10.
// knack('Fishing',3) in game.js says whether you have one; the code that does the work asks for it where it matters.
const KNACKS={
Combat:[[3,'Quick wrist','You swing a sword one eighth faster.'],[6,'Wide cut','A swing that lands also catches a second enemy beside the first.'],[10,'Finishing blow','A blow that leaves an enemy nearly beaten drops them there and then.']],
Vitality:[[3,'Long wind','You can sprint a quarter longer.'],[6,'Hard to hurt','You pick up injuries half as often.'],[10,'Second wind','Once a day, a blow that would have felled you leaves you standing, with a third of your health.']],
Woodcutting:[[3,'Eye for the grain','The mark is easier to hit with the axe.'],[6,'Clean lengths','Every other length you cut gives one more log.'],[10,'Easy swing','Felling and chopping no longer tire you.']],
Mining:[[3,'Silver seams','You can mine silver.'],[6,'Rich strikes','One strike in three brings out twice as much.'],[10,'Light touch','A rock lasts twice as long before it is worked out.']],
Fishing:[[3,'Knows the water','Fish bite a third sooner.'],[6,'Two at a time','One catch in four is a pair.'],[10,'Sure hands','Nothing slips the hook.']],
Cooking:[[3,'Watchful eye','You never burn food.'],[6,'Hearty meals','What you eat fills you a quarter more.'],[10,'A proper feast','The extra stamina from a good meal lasts twice as long.']],
Smithing:[[3,'Reads the heat','The bright part of the heat is wider at the anvil.'],[6,'Nothing wasted','One bar in four comes out of the forge with a second beside it.'],[10,'Lasting edge','Your swords stay sharp twice as long.']],
Crafting:[[3,'Straight shafts','You make eight arrows at a time, not six.'],[6,'Thrifty cuts','One time in four, work at the bench leaves you some of the material.'],[10,'Strong straps','You can carry 12 more weight.']],
Survival:[[3,'Banked fire','Your camp fires burn half as long again.'],[6,'Sleeps anywhere','You rest much better in a camp.'],[10,'Weatherproof','Cold creeps in half as fast.']],
Hunting:[[3,'Quiet feet','Deer and boar hear you from a fifth less far away.'],[6,'Clean skinning','Each animal gives one more of what it carries.'],[10,'Steady hand','Your aim sways half as much.']]};
const Skills=h=>{ // h: levels, xp, need, SK, log
let open='';
const css=document.createElement('style');css.textContent='.sk{width:100%;padding:3px 0;margin-bottom:5px;background:none;border:0;text-align:left;font-size:inherit;align-items:baseline;cursor:pointer}.sk small{grid-column:1/3;font-size:15px;color:#b9c0ba;line-height:1.25;margin-top:3px}.kn{margin:0 0 12px;padding:0;list-style:none}.kn li{margin:0 0 6px;padding-left:12px;border-left:3px solid var(--ember);line-height:1.25}.kn li.no{border-color:#454f50;color:#aeb5b0}.kn b{font-weight:700}';document.head.append(css);
const next=k=>KNACKS[k].find(q=>q[0]>h.lvl(k));
function page(){return h.SK.map(k=>{const l=h.lvl(k),q=next(k),a=h.need(l),z=h.need(l+1);return`<button class="sk" data-sk="${k}" aria-expanded="${open===k}"><span>${k}</span><b>${l}</b><u><i style="width:${(h.xp(k)-a)/(z-a)*100}%"></i></u><small>${q?`Level ${q[0]}: ${q[1].toLowerCase()}`:'You have learned all of it'}</small></button>${open===k?`<ul class="kn">${KNACKS[k].map(([n,t,d])=>`<li class="${l>=n?'':'no'}"><b>${t}</b>${l>=n?'':` (level ${n})`}. ${d}</li>`).join('')}</ul>`:''}`}).join('')}
return{page,pick(k){open=open===k?'':k},
 // called when a level is gained
 learned(k,from,to){for(const[n,t,d]of KNACKS[k]||[])if(n>from&&n<=to)h.log(`You have learned "${t}". ${d}`,'g')}}};
