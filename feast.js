// A feast for a visiting ruler, held in a hall of yours. You ask them face to face or by letter, order the table from the innkeeper of the town,
// and in the afternoon of the day they ride over with a few of their men. Your people carry the food to the hall, the players tune up, and
// everybody sits down. You raise your cup, they eat and drink, the guest answers, the floor is cleared for a dance, and they ride home by night.
// How it went changes what that ruler thinks of you (pacts.js). The journey is in retinue.js, the chairs are in rulers.js and longhalls.js,
// the music is in bard.js, and the recordings of people at table are in merry.js.
// Feast(W, h) gives fete. h: see game.js
const Feast=(()=>{
const{sin,cos,PI,abs,max,min}=Math,smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k,pulse=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
const YOU=2,LORD={0:'Lord Aldwin',1:'King Torvald',3:'Shah Kaveh'},KEEPER=['maren','greta','tamsin','zahra'],HOME=['inn','keel','hall','tea'];
// ---- the numbers. cost: coins from your own pack. food: how much of the town's food goes on the table. good: what the guest makes of it
const MENU={
 plain:{name:'a plain table',cost:40,food:8,good:0,men:2,say:'Stew, bread and cheese, and ale to go with it.'},
 good:{name:'a good table',cost:100,food:14,good:10,men:3,say:'A haunch off the spit, pies, bread and cheese, and the better ale.'},
 grand:{name:'a grand table',cost:220,food:22,good:18,men:4,say:'A whole boar, fowl, pies, honey cakes, and wine from somewhere warm.'}};
const RIDE=15.7,CARRY=15.9,GATHER=17,LATE=20.6,WAIT=75,EAT=95,DANCE=75,DISHES=8;// hours of the day, then seconds
const TOAST={word:{by:0,say:'To a word given, and a word kept.',row:'Promises'},arms:{by:1,say:'To strong arms, and to good company beside them.',row:'Strength'},trade:{by:3,say:'To full barns, full purses, and open roads.',row:'Trade'}};
const DRINK={0:['I will drink to that. A kept word is rarer than a good harvest.','Your health. That was kindly said.'],1:['Ha! Now that is worth standing up for!','A quiet sort of toast. The ale is good, so I forgive it.'],3:['You speak like a merchant. I mean it warmly.','Gracefully said. May your table never be short.']};
const ANSWER={0:'To the house, and to whoever carried the wood for that fire. Thank you.',1:'To the cook! And to anybody still standing at the end of this!',3:'To our host. I came for the talk, and I stayed for the food.'};
const THIN={0:'To the house. It cannot have been easy, finding this much.',1:'To the host! And to breakfast, which I am looking forward to.',3:'To our host. The company was a feast by itself.'};
const BYE={0:['I have not sat this long at a table in years. Thank you.','Thank you for having us. It is a long road, so we will start on it.'],1:['Good food, good noise. You will come to us next!','Well. We have eaten worse, and we have ridden further for it.'],3:['I shall be telling people about this evening. Peace on your house.','You are kind to have asked us. Peace on your house.']};
const SAY={gather:['Is that all for us?','Budge up, there is room for one more.','I came for the food. I am being honest.','Look at that table.'],eat:['Pass the bread, would you?','Who made this? It is good.','Leave some for the rest of us!','Mind your sleeve, it is in the gravy.','I could eat that twice.'],men:['We never eat like this at home.','Long road. Worth it.','Your health, friend.','Do you people do this every week?'],dance:['Again! Play it again!','Watch your feet!','I am too full for this.','Come on, up you get!']};
const FOODS=['cooked','chop','roast','roastmutton','roastgoat','roastchicken','bread','flatbread','honey','dates','fig','melon'];

// ---- how people eat, drink, play and clap. Measured from the floor under them, [right, up, forward], like the others in tavern.js
const A=Motion.ACTS,seated=(P,o,lean=.1)=>{P.hip=[0,-.42,-.03];P.hr=[-.05,0,0];P.sp=[lean+.012*sin(o.tt*1.3+o.sd),.04*sin(o.tt*.31+o.sd),0];P.hd=[.08+.03*sin(o.tt*.6+o.sd),.22*sin(o.tt*.27+o.sd*2),0];P.f=[[-.13,0,.34,0,.14],[.13,0,.4,0,.2]];P.tool=null;P.cape=.03},hand=(P,i,q,w=.45)=>P.arm[i]={at:q,wide:w,curl:.2},REST=[[-.17,.84,.4],[.18,.84,.4]];
const cup=(P,at,tip=0)=>{const a=[0,1-.45*tip,-.75*tip];P.arm[1]={at,dir:a,wide:.55};P.tool={a,e:[-1,0,0]}};
// from the plate to the mouth and back, with something to say between bites
A.eatup=(P,x,o)=>{seated(P,o,.17);const c=(o.tt*.2)%1,k=max(pulse(.06,.16,.24,.33,c),pulse(.4,.5,.58,.67,c)),t=pulse(.72,.8,.9,.98,c),q=mix(mix([.13,.9,.46],[.045,1.14,.22],k),[.3,1.04,.36],t),a=mix([-.3,.55,.6],[-.75,.5,-.1],k);P.arm[1]={at:q,dir:a,wide:.6};P.tool={a,e:[0,0,1]};hand(P,0,mix([-.16,.85,.44],[-.05,1.1,.25],pulse(.27,.33,.36,.42,c)));P.sp[0]+=.07*(1-t)-.03*k;P.hd[0]=mix(.24,.05,max(k,t))+.03*sin(o.tt*9)*k;P.hd[1]*=.4+t};
// a cup in the air, a cheer, a pull at it, and down again. o.tt: seconds since it began
const lift=t=>[pulse(.1,.8,2.3,2.8,t),pulse(2.7,3.1,4.2,4.7,t)];
A.raise=(P,x,o)=>{const[u,d]=lift(o.at||0);seated(P,o,.1-.1*u);cup(P,mix(mix([.2,.88,.42],[.27,1.44,.36],u),[.035,1.13,.21],d),d);hand(P,0,REST[0]);P.hd=[-.12*u-.3*d+.05,.1*sin(o.sd*5),0];P.sp[0]-=.08*d};
A.skoal=(P,x,o)=>{const t=o.at??x,[u,d]=lift(t);P.arm[0]=[.05,.1,.3,.12];cup(P,mix(mix([.2,1.12,.32],[.29,1.86,.3],u),[.035,1.54,.2],d),d);P.hd=[-.14*u-.26*d,0,0];P.sp=[-.05*u-.05*d,0,0]};
A.clapsit=(P,x,o)=>{seated(P,o,.05);const c=abs(sin(o.tt*4.4+o.sd*.2)),g=.03+.12*c;P.arm=[{at:[-g,1.02,.36],wide:.6},{at:[g,1.02,.36],wide:.6}];P.hd=[.0,.12*sin(o.tt*.7+o.sd),.05*sin(o.tt*4.4)];P.hip[1]-=.01*c};
// the hero, at the table: there is only one of them, so the time is their own
A.feasting=(P,t,o)=>A.eatup(P,t,{...o,tt:t+.4,sd:0});
// the players. Each stands with an instrument that hangs from the body, and the free hand keeps the time
const sway=(P,x)=>{P.hip=[.02*sin(x*2.2),-.02,0];P.sp=[.04,.05*sin(x*1.1),.02*sin(x*2.2)];P.tool=null};
A.lute2=(P,x)=>{sway(P,x);const f=Math.floor(x*4.4)%4;P.hd=[.22+.05*sin(x*4.4),-.2+.1*sin(x*.4),0];P.arm=[{at:[-.44+.04*f,1.24+.02*f,.27],wide:.5,curl:.3},{at:[.1,1.08+.05*sin(x*8.8),.3],wide:.8,curl:.25}]};
A.fiddle2=(P,x)=>{sway(P,x);const b=sin(x*4.4)*.8+sin(x*8.8)*.2;P.hd=[.12,-.42,-.18];P.arm[0]={at:[-.4,1.36,.42],wide:.4,curl:.5};const a=[-.86,.06,.5];P.arm[1]={at:[.1+.15*b,1.38,.47-.09*b],dir:a,wide:.75};P.tool={a,e:[0,1,0]}};
A.pipe2=(P,x)=>{sway(P,x);P.hd=[.06+.04*sin(x*2.2),.06*sin(x*.6),.03*sin(x*2.2)];const f=.008*sin(x*13);P.arm=[{at:[-.045,1.4+f,.29],wide:.75,curl:.5},{at:[.045,1.3-f,.36],wide:.75,curl:.5}]};
A.drum2=(P,x)=>{sway(P,x);const a=abs(sin(x*4.4)),b=abs(sin(x*4.4+.9));P.hd=[.14+.05*sin(x*4.4),.12*sin(x*.5),0];P.arm=[{at:[-.17,1.03+.09*b,.33],wide:.7,curl:.1},{at:[.17,1.03+.12*a,.33],wide:.7,curl:.1}]};
const TOOLS={fiddle:{act:'fiddle2',hold:'bow_'},lute:{act:'lute2'},pipe:{act:'pipe2'},drum:{act:'drum2'},oud:{act:'lute2'}},BAND=[['lute','drum','pipe'],['fiddle','drum','lute'],['fiddle','drum','lute'],['oud','drum','pipe']];

// ---- things that are only seen at a feast
const{Kit,bend,box,cyl,cone,ball,lathe,shade,HELD}=Models,T=THREE,tube=(p,r,n=12,s=7)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,s);
HELD.joint=()=>new Kit(true).add(cyl(.009,.012,.17,8),0xe8dcc0,0,.03,0).add(ball(.016,8,6),0xe8dcc0,0,-.055,0).add(bend(ball(1,12,10),v=>v.set(v.x*.042,v.y*.065,v.z*.036)),(x,y)=>new T.Color(0x8a4a24).multiplyScalar(.8+.35*abs(sin(y*7))),0,.14,0);
HELD.bow_=()=>new Kit().add(cyl(.005,.006,.6,6),0x5a3420,0,.26,.018).add(box(.004,.56,.004),0xe8e0c8,0,.26,0).add(box(.014,.04,.026),0x2a1a14,0,-.01,.008);
function instrument(k,t){if(k==='oud'&&typeof Teahouse!=='undefined'){const g=Teahouse.oud();g.position.set(.03,1.12,.22);g.rotation.set(-.15,.1,-1.25);return g}
 const q=new Kit(true).bare(),g=new T.Group();
 if(k==='lute'){q.add(bend(ball(1,24,16),v=>{const u=v.y;v.set(v.x*.145*(1-.38*max(0,u)),v.y*.2,v.z<0?v.z*.12:v.z*.004)}),(x,y,z)=>new T.Color(z>-.001?0xd8ae70:0x8a5630)).add(new T.CircleGeometry(.036,18),0x20120c,0,.03,.007).add(box(.034,.34,.02),0x4a2c1c,0,.34,-.004).add(box(.05,.12,.018),0x3a2016,0,.54,-.04,-.9).add(box(.08,.012,.012),0x3a2016,0,-.11,.01);for(let i=-1;i<=1;i++)q.add(box(.0025,.6,.0025),0xf0e8d0,i*.01,.19,.016);g.add(q.mesh());g.position.set(.04,1.1,.2);g.rotation.set(-.12,.08,-1.3)}
 else if(k==='fiddle'){q.add(bend(ball(1,24,12),v=>{const u=v.y;v.set(v.x*.085*(1-.34*Math.exp(-((u-.05)**2)/.05))*(1-.12*u),v.y*.17,v.z*.022)}),(x,y,z)=>new T.Color(z>0?0xb06a34:0x7a4020)).add(box(.022,.2,.014),0x2a1a14,0,.25,.016).add(ball(.02,10,8),0x5a3018,0,.37,.01).add(box(.05,.02,.02),0xd8b080,0,-.02,.03);for(let i=-1;i<=1;i++)q.add(box(.002,.36,.002),0xf0e8d0,i*.006,.12,.034);g.add(q.mesh());g.position.set(-.17,1.43,.21);g.rotation.set(1.25,-.0,.62,'ZXY')}
 else if(k==='pipe'){const l=t===3?.5:.38;q.add(cyl(.011,.013,l,10),t===3?0xc8a058:0x6a4226,0,0,0);for(let i=0;i<5;i++)q.add(ball(.005,6,5),0x1a100c,0,.06-i*.045,.011);g.add(q.mesh());g.position.set(0,1.4,.29);g.rotation.x=-.72}
 else{const r=t===3?.12:.19,h=t===3?.34:.24;q.add(t===3?lathe([[.09,-h],[.07,-h*.75],[.055,-h*.5],[.09,-.09],[r,-.03],[r,0]],24):cyl(r,r*.94,h,24),t===3?0x2f6a7c:0x7a4a2c,0,t===3?0:-h/2,0).add(cyl(r*.985,r*.985,.012,24),0xe8dcc0,0,.004,0).add(new T.TorusGeometry(r,.009,6,24),0x3a2418,0,0,0,PI/2);if(t!==3)for(let i=0;i<8;i++){const a=i*PI/4;q.add(cyl(.004,.004,h,4),0xd8c8a0,sin(a)*r,-h/2,cos(a)*r)}g.add(q.mesh());g.position.set(0,1.02,.34);g.rotation.x=.12}
 return g}
const crust=(x,y,z)=>new T.Color(0xc88a44).multiplyScalar(.8+.3*abs(sin(x*31)*sin(z*27))),meat=(x,y,z)=>new T.Color(0x8a4826).multiplyScalar(.75+.45*abs(sin(x*17+z*9)*sin(y*21+2)));
const plate=(k,w=.3,d=.2)=>{k.add(bend(lathe([[.02,0],[.8,0],[1,.05],[.97,.055],[.78,.014],[.02,.014]],28),v=>{v.x*=d;v.z*=w}),0x9a7a54,0,0,0);for(let i=0;i<14;i++){const a=i*.45;k.add(bend(ball(1,8,6),v=>v.set(v.x*.045,v.y*.018,v.z*.03)),[0x5a7a3a,0x6f8f44,0x4a6a34][i%3],sin(a)*d*.8,.025,cos(a)*w*.8,0,a)}};
const DISH={
 boar(k){plate(k,.44,.24);k.add(bend(ball(1,26,18),v=>{const z=v.z;v.set(v.x*.135*(1+.1*z),v.y*.115*(1+.12*z),z*.27)}),meat,0,.13,-.03).add(bend(ball(1,18,14),v=>v.set(v.x*.085,v.y*.08,v.z*.12)),meat,0,.15,.26).add(cyl(.036,.045,.07,12),0x7a4024,0,.135,.375,PI/2).add(ball(.036,12,10),0xb03a2a,0,.115,.425);for(const e of[-1,1]){k.add(cone(.03,.07,7),0x7a4024,e*.055,.225,.22,.35,0,-e*.4).add(tube([[e*.03,.12,.38],[e*.055,.13,.4],[e*.058,.165,.4]],.007,6,5),0xf0e8d0).add(tube([[e*.1,.09,.14],[e*.15,.05,.2],[e*.12,.045,.28]],.028,8),meat).add(tube([[e*.1,.09,-.2],[e*.16,.05,-.16],[e*.13,.045,-.06]],.034,8),meat);for(let i=0;i<3;i++)k.add(ball(.032,10,8),[0xb0483a,0xc89a40,0xb0483a][i],e*.185,.045,-.2+i*.17)}},
 haunch(k){plate(k,.34,.2);k.add(bend(ball(1,24,16),v=>{const u=v.z;v.set(v.x*.12*(1-.35*max(0,u)),v.y*.1*(1-.35*max(0,u)),u*.2)}),meat,0,.11,-.05).add(cyl(.016,.02,.2,9),0xe8dcc0,0,.12,.2,PI/2).add(ball(.026,9,7),0xe8dcc0,0,.12,.3);for(let i=0;i<6;i++)k.add(ball(.027,9,7),i%2?0xd0a860:0xc87a34,sin(i*1.1+.4)*.15,.04,cos(i*1.1+.4)*.24-.03)},
 fowl(k){plate(k,.24,.17);k.add(bend(ball(1,20,14),v=>v.set(v.x*.095,v.y*.085,v.z*.13)),(x,y,z)=>new T.Color(0xb87434).multiplyScalar(.8+.3*abs(sin(x*20+z*14))),0,.1,0);for(const e of[-1,1])k.add(bend(ball(1,12,9),v=>v.set(v.x*.035,v.y*.04,v.z*.07)),0xa8642c,e*.075,.1,.08).add(cyl(.008,.01,.08,7),0xe8dcc0,e*.07,.13,.17,1.1)},
 pie(k){k.add(lathe([[.02,0],[.13,0],[.165,.06],[.16,.07],[.02,.07]],26),0x8a6a4a,0,0,0).add(bend(ball(1,26,10),v=>v.set(v.x*.155,max(0,v.y)*.05,v.z*.155)),crust,0,.065,0);for(let i=0;i<20;i++){const a=i*PI/10;k.add(ball(.02,7,5),0xb87a3a,sin(a)*.155,.072,cos(a)*.155)}for(let i=0;i<4;i++)k.add(box(.012,.006,.06),0x5a3218,sin(i*PI/2)*.055,.112,cos(i*PI/2)*.055,0,i*PI/2)},
 stew(k){k.add(lathe([[.03,0],[.13,.01],[.17,.08],[.16,.14],[.172,.15],[.155,.15],[.14,.13]],26),0x3a3230,0,0,0).add(cyl(.152,.152,.01,24),(x,y,z)=>new T.Color(0x8a5a2c).multiplyScalar(.8+.4*abs(sin(x*40)*sin(z*37))),0,.125,0);for(let i=0;i<9;i++)k.add(ball(.02,7,6),[0xc87a34,0xd8b878,0x7a4024][i%3],sin(i*2.4)*.025*(i*.55),.132,cos(i*2.4)*.025*(i*.55));k.add(cyl(.008,.01,.22,7),0x7a5a3a,.12,.2,0,0,0,-.7)},
 cheese(k){k.add(new T.CylinderGeometry(.12,.12,.08,28,1,false,.5,5.2),(x,y)=>new T.Color(abs(y)>.036?0xe8c468:0xd8a848),0,.045,0).add(box(.12,.075,.004),0xf0d890,.058*cos(.5)+.0,.045,.0,0,0,0).add(cyl(.16,.16,.012,24),0x8a6a48,0,.004,0)},
 loaves(k){for(const[x,z,r]of[[-.05,-.1,.3],[.06,.03,-.2],[-.04,.15,.5]])k.add(bend(ball(1,16,10),v=>v.set(v.x*.065,v.y*.05,v.z*.11)),crust,x,.045,z,0,r);k.add(bend(ball(1,16,10),v=>v.set(v.x*.06,v.y*.045,v.z*.1)),crust,.01,.115,.02,0,1.2)},
 cakes(k){k.add(lathe([[.02,0],[.06,.005],[.03,.03],[.03,.08],[.15,.1],[.16,.115],[.02,.11]],24),0xc09a50,0,0,0);for(let j=0;j<3;j++)for(let i=0;i<9-j*3;i++){const a=i/(9-j*3)*2*PI+j*.4,r=.11-j*.04;k.add(bend(ball(1,9,7),v=>v.set(v.x*.032,v.y*.022,v.z*.032)),i%3?0xe0a840:0xf0c868,sin(a)*r,.13+j*.034,cos(a)*r)}},
 jug(k){k.add(lathe([[.05,0],[.09,.06],[.085,.15],[.04,.23],[.05,.28],[.042,.28],[.034,.23]],18),0x7a3040,0,0,0).add(tube([[.045,.25,0],[.12,.22,0],[.085,.1,0]],.011,10),0x7a3040)},
 own(k){plate(k,.17,.13);for(let i=0;i<3;i++)k.add(bend(ball(1,14,9),v=>v.set(v.x*.035,v.y*.028,v.z*.075)),0xb0703a,-.05+i*.05,.04,0,0,.3-i*.2)}};
// what stands where along a table: [how far along it, dish]. The bowls, jugs and candles that are always there keep their places
const LAY={none:[[[-2.05,'loaves']],[[1.95,'loaves']]],plain:[[[-2.05,'loaves'],[0,'cheese'],[1.95,'stew']],[[-2.05,'stew'],[0,'cheese'],[1.95,'loaves']]],good:[[[-2.05,'pie'],[0,'cheese'],[1.92,'haunch']],[[-2.02,'haunch'],[0,'fowl'],[1.95,'pie']]],grand:[[[-2.05,'fowl'],[0,'cakes'],[1.95,'boar']],[[-2.0,'boar'],[0,'cakes'],[1.98,'haunch']]]};

return(W,h)=>{
const R=Math.random,any=l=>l[R()*l.length|0],coins=c=>`${c.toLocaleString('en-AU')} coin${c===1?'':'s'}`,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const seats=()=>h.seats(),folk=()=>h.life().folk,person=id=>folk().find(f=>f.id===id),trip=()=>h.party().trip,X=1280,Z=1000;
// q: the feast that is planned or going on. {o: the guest, t: the town, days: 0 today or 1 tomorrow, st, s: seconds in this stage, menu, paid, pot: coins not yet spent, dishes: your own, fed: how much of the food came, toast, here: seconds you sat with them, late: put off once}
let q=null,last={},tick=0,hourWas=null,rearm=[],clock=0,owed=0;
const STAGES=['wait','road','gather','toast','eat','reply','dance','end'],nth=()=>q?STAGES.indexOf(q.st):-1,on=()=>nth()>=2,at=t=>!!q&&q.t===t&&on(),lord=()=>q&&seats().ruler(q.o),mine=()=>q?folk().filter(f=>f.guest&&f.guest.fete):[],came=()=>{const p=trip();return!!p&&p.fete&&p.o===q.o&&p.st==='stay'},men=()=>came()?trip().party.slice(1):[];
const inside=()=>seats().town===q.t,where=t=>t===YOU?`in ${h.estate().E.name}`:`in ${Realm.NAMES[t]}`,when=()=>q.days?'tomorrow evening':'this evening';

// ---- the invitation. A feast needs a hall of yours: your own town first, or another that you hold
const place=()=>[2,0,1,3].find(t=>Realm.yours(t)&&seats().up(t)&&(t!==YOU||h.estate().open()));
const busy=()=>!!q;
function plan(o){const t=place();if(t===undefined||q)return;q={o,t,days:h.hour()<10?0:1,st:'wait',s:0,menu:'',pot:0,dishes:0,fed:0,here:0,late:0};
 h.log(`${LORD[o]} is coming to your feast ${where(t)} ${when()}. Order the table from ${first(person(KEEPER[t])||{name:'the innkeeper'})} at the inn before mid-afternoon.`,'g');h.save();h.ui()}
const NO={again:['We ate at your table only the other day. Give me time to get hungry.','So soon? Ask me again in a few days.'],view:['I would not enjoy it, and nor would you.','Eat with you? Not as things stand between us.'],word:['I have heard what your promises are worth. I will not bring my men under your roof on one.'],busy:['I cannot leave the town just now. Another time.','Not now. I cannot spare the men for the road.']};
const kind={
 label:(o,ctx)=>o===YOU||q||place()===undefined||Realm.owner(o)!==o||(p=>p&&p.o===o)(trip())?null:'Come and feast in my hall.',
 body:()=>`There is to be a feast in my hall, with music, and more food than we can finish. Bring some of your men, and leave your quarrels at the door.`,
 about:'an invitation to a feast',
 judge(l,face){const o=l.to,v=Pacts.view(o,YOU),w=Pacts.word(o,YOU)-60,sore=Pacts.sore(o,YOU);if(Pacts.war&&Pacts.war(o,YOU))return{yes:false,why:'view'};if(last[o]>0)return{yes:false,why:'again'};if(!h.party().can(o)&&!(trip()&&trip().o!==o))return{yes:false,why:'busy'};const s=24+v*.6+w*.4-(sore?30:0)+(face?8:0)+R()*10-5;return{yes:s>0,why:w*.4<v*.6?'word':'view'}},
 yes:['A feast? I will not say no to that. I shall bring a few of my men, and they are hungry ones.','Gladly. It has been a long while since somebody else did the cooking.'],no:NO,
 settled(l,r){if(r.yes)plan(l.to)}};
h.envoys().kind('feast',kind);

// ---- the table, ordered from whoever keeps the inn of that town. What you pay is held there until the food and the drink are fetched
function offers(id){if(owed>0&&KEEPER.includes(id)&&!q)return[['There were coins left over from the feast.',()=>{h.give('coins',owed);const n=owed;owed=0;h.save();h.say(`${coins(n)}. I counted them twice.`,[['Thank you.',0]])}]];
 if(!q||KEEPER[q.t]!==id||!['wait','road'].includes(q.st)||q.st==='road'&&q.carried)return[];return[[q.menu?'About the feast.':`I need a table laid for ${LORD[q.o]}.`,order]]}
function order(){const back=['Let me think about it.',0],l=Object.entries(MENU).filter(([k])=>!q.menu||MENU[k].cost>MENU[q.menu].cost).map(([k,m])=>{const c=m.cost-(q.menu?MENU[q.menu].cost:0);return[`${m.name.replace(/^a /,'A ').replace(/^./,x=>x.toUpperCase())}. ${coins(c)}${q.menu?' more':''}.`,()=>{if(h.count('coins')<c)return h.say(`That is ${coins(c)}, and you are short.`,[['Something smaller, then.',order],back]);h.take('coins',c);q.pot+=c;q.menu=k;h.save();h.ui();h.say(`${m.say} I will have it carried over to the hall in the afternoon.`,[['Good. Thank you.',0]])}]});
 h.say(q.menu?`It is to be ${MENU[q.menu].name} ${when()}. ${l.length?'We could still do better than that.':'There is nothing finer to be had.'}`:`For ${when()}? What sort of table is it to be? You can bring dishes of your own to the hall as well.`,[...l,...(q.menu?[]:[]),['Call it off.',()=>h.say(`Are you sure? ${LORD[q.o]} will not be pleased.`,[['Yes. Send word that there is no feast.',()=>{const o=q.o;Pacts.feel(o,YOU,-6,'badfeast');stop('off');h.say('A pity. I will see to it that they hear.',[['Goodbye.',0]])}],['No, let it stand.',order]])],back])}
// money leaves the pot only for somebody who has earned it
function spend(n,to){n=min(q.pot,Math.round(n));if(n<=0)return;q.pot-=n;if(to)h.econ().give(to,n);else if(q.t===YOU)h.estate().earn(n,'market');else h.econ().credit(q.t,n)}
const share=k=>q.menu?MENU[q.menu].cost*k:0;
// food out of the stores of that town, as much of it as there is
function fetchFood(){const want=q.menu?MENU[q.menu].food:0;if(!want||q.fed)return;let got=0;if(q.t===YOU){const s=h.estate().E.stock;for(const k of['veg','bread','veg','bread']){const n=min(Math.floor(s[k]),Math.ceil((want-got)/(k==='veg'?2:1)));if(n>0){s[k]-=n;got+=n}}h.estate().show&&h.estate().show()}else{const s=h.econ().n.t[q.t].s;got=min(want,max(0,Math.floor((s.food||0)-6)));s.food-=got}
 q.fed=max(.15,min(1,got/want));spend(share(.5))}
function fetchDrink(){if(q.drink)return;q.drink=1;const n=min(q.pot,Math.round(share(.3)));q.pot-=n;if(n>0)q.t===YOU?h.estate().earn(n,'drink'):h.econ().spent(KEEPER[q.t],n)}

// ---- carrying it over: one to the market for the food, one to the inn for the barrel, and both to the hall
const inn=t=>{const n=h.towns.innOf(t),k=person(KEEPER[t]);return t===YOU?h.estate().DOOR:n&&n.step||k},market=t=>{const b=t===YOU&&h.estate().built('market')[0];if(!b)return inn(t);const p=h.towns.at(b,0,1.6);return W.free(p.x,p.z)?p:open(p)};
const open=p=>{for(let r=.4;r<6;r+=.4)for(let i=0;i<10;i++){const x=p.x+sin(i*.63)*r,z=p.z+cos(i*.63)*r;if(W.free(x,z))return{x,z}}return p};
const fit=f=>seats().can(f,q.t);
function carriers(){q.carried=1;q.laid=0;const l=folk().filter(fit).sort((a,b)=>(a.id==='bram')-(b.id==='bram')||R()-.5).slice(0,2);if(!q.menu){q.laid=2;return}if(!l.length){fetchFood();fetchDrink();q.laid=2;return}
 if(l.length<2){fetchDrink();q.laid=1}l.forEach((f,i)=>{f.errand={feast:1};f.fe={i,leg:0,s:0};f.path=[];f.way=null;W.held(f.m.hand)})}
function carry(f,dt,talk){const e=f.fe,p=h.hero();if(!e||!q||!['road','gather'].includes(q.st)&&q.st!=='wait'||f.enemy){f.errand=null;f.fe=null;W.held(f.m.hand);return false}
 const s=seats().at(q.t),to=e.leg?s&&s.door:e.i?inn(q.t):market(q.t),d=to?dist(f,to):0,far=dist(f,p);f.hidden=false;f.t+=dt;e.s+=dt;f.m.root.visible=far<80;let act='';
 if(!talk){if(d>1.4&&e.s<150){if(!f.path.length)f.path=h.find(to.x,to.z,.8,f.x,f.z);if(!f.path.length||far>95){const k=min(1,2*dt/d);f.x+=(to.x-f.x)*k;f.z+=(to.z-f.z)*k;f.face=Math.atan2(to.x-f.x,to.z-f.z)}else h.life().walk(f,dt,1.7);e.w=0}
  else if(!e.leg){act='pick';f.path=[];if((e.w=(e.w||0)+dt)>2.4){e.i?fetchDrink():fetchFood();e.leg=1;e.s=0;W.held(f.m.hand,e.i?'bucket':'basket')}}
  else{q.laid++;f.errand=null;f.fe=null;f.path=[];W.held(f.m.hand,f.held||undefined);if(on())sit1(f,true);else{f.wait=2;const j=f.jobs&&f.jobs[f.ji||0];if(j)f.path=h.find(j[0],j[1],.05,f.x,f.z)}return true}}
 if(far<80)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':act,look:far<4.5?p:null});return true}

// ---- who comes. The guest sits by the high seat, and the chair across from it is kept for you; the guest's men sit among your people
const SEAT=()=>seats().SEATS,GUEST=11,KEPT=10,MEN=[9,8,3,5],OURS=[4,7,2,6,1,0],PLAY=[{x:2.55,z:-4.75},{x:3.45,z:-4.35},{x:1.75,z:-4.95}],POSTS=[[{x:-1.05,z:-2.3},{x:-1.05,z:.9},{x:-3.75,z:2.5}],[{x:1.05,z:.9},{x:1.05,z:-2.0},{x:1.3,z:3.0}]];
const chair=(t,i)=>q&&q.t===t&&trip()&&trip().fete?i?SEAT()[MEN[i-1]]:SEAT()[GUEST]:null;
const stand=(p,f,o={})=>({x:p.x,z:p.z,f,stand:1,...o});
function sit1(f,now){const l=mine(),n=l.length,plays=l.filter(g=>g.guest.fete==='play').length,serves=l.filter(g=>g.guest.fete==='serve').length,used=folk().filter(g=>g.guest&&g.guest.t===q.t).map(g=>g.guest.seat);let s,role;
 if(plays<1||plays<2&&n>=3||plays<3&&n>=7){role='play';const i=[0,1,2].find(i=>!l.some(g=>g.guest.no===i));s=stand(PLAY[i],Math.atan2(-PLAY[i].x*.8,2.6-PLAY[i].z),{no:i})}
 else if(serves<1&&n>=1||serves<2&&n>=5){role='serve';const i=l.some(g=>g.guest.fete==='serve'&&!g.guest.no)?1:0;s=stand(POSTS[i][0],i?PI/2:-PI/2,{no:i})}
 else{const i=OURS.find(i=>!used.includes(SEAT()[i])&&i!==KEPT);if(i===undefined)return false;role='sit';s=SEAT()[i]}
 seats().invite(f,q.t,s,now);Object.assign(f.guest,{fete:role,call:1,no:s.no});return true}
function fill(now){const cap=11;let l=folk().filter(fit).filter(f=>!KEEPER.includes(f.id)&&!f.staff).sort(()=>R()-.5);for(const f of l){if(mine().length>=cap||!sit1(f,now))break;if(!now)break}}
// from a chair to somewhere else in the room, on foot
function send(f,s){const g=f.guest,o=g.seat;if(inside()&&f.sat&&!o.stand){f.x=X+o.x-sin(o.f)*.5;f.z=Z+o.z-cos(o.f)*.5}g.seat=s;g.n=0;f.sat=!inside();f.path=[]}
const ringed=()=>q?[...mine(),...(came()?trip().party:[])].filter(f=>f.guest&&f.guest.seat.ring!==undefined):[];
let ringN=1,turn=0;const RING={x:0,z:3.45,r:1.12},slot=k=>{const a=k/ringN*2*PI+turn;return{x:RING.x+sin(a)*RING.r,z:RING.z+cos(a)*RING.r,f:a+PI}};
function floorUp(){const l=[lord(),men()[0],men()[2],...mine().filter(f=>f.guest.fete==='sit').sort((a,b)=>(a.guest.seat.side==='in'?0:1)-(b.guest.seat.side==='in'?0:1)).slice(0,3)].filter(f=>f&&f.guest&&f.guest.st==='in');ringN=l.length+1;turn=0;l.forEach((f,i)=>{const p=slot(i+1);send(f,{x:p.x,z:p.z,f:p.f,stand:1,ring:i+1})})}

// ---- how each of them looks while it goes on. rulers.js asks for everybody who has reached their place in the hall you are in. True: done here
let raised=-99,cheered=-99;
function hold(f,x){if((f.m.tool?f.m.tool.userData.name:'')!==(x||''))W.held(f.m.hand,x||undefined)}
function sit(f,s,dt,talk){if(!q||!at(f.guest.t))return false;const g=f.guest,p=h.hero2(),guest=trip()&&trip().fete&&trip().party.includes(f);if(!g.fete&&!guest)return false;f.sd??=R()*6;const mt=f.t+f.sd*1.9;let o={t:mt,tt:mt,sd:f.sd,up:0,go:-1,near:true,turn:9},act='gab',tool='',since=clock-raised;const drinks=since>=0&&since<5.2;f.x=X+s.x;f.z=Z+s.z;f.face=s.f;
 if(talk)o.look=p;
 if(g.fete==='play'){const k=BAND[q.st==='dance'?q.o:q.t][g.no],I=TOOLS[k];if(f.fi!==k+q.t){f.fi&&f.fim&&f.m.root.remove(f.fim);f.fi=k+q.t;f.fim=instrument(k,q.t);f.m.root.add(f.fim)}f.fim.visible=!talk;hold(f,I.hold);h.pose(f.m,f.x,f.z,f.face,dt,{...o,act:talk?'chat':music()?I.act:'stand'});return true}
 if(g.fete==='serve'){hold(f,'tray');f.srv=(f.srv||0)+dt;const l=POSTS[g.no];h.pose(f.m,f.x,f.z,f.face,dt,{...o,act:talk?'chat':'serve'});if(!talk&&f.srv>6.8){f.srv=0;g.leg=((g.leg||0)+1)%l.length;const n=l[g.leg];send(f,stand(n,n.x<-3||n.z>2.8?PI:n.x<0?-PI/2:PI/2,{no:g.no}))}return true}
 if(s.ring!==undefined){const a=slot(s.ring);f.x=X+a.x;f.z=Z+a.z;f.face=a.f;hold(f,'');h.pose(f.m,f.x,f.z,f.face,dt,{act:talk?'chat':q.st==='dance'?'reel2':'clap',t:clock,seed:s.ring*PI,near:true,turn:12,look:talk?p:null});return true}
 if(drinks){act='raise';tool='mug';o.at=since-(f.sd%1)*.35}
 else if(talk)act='gab';
 else if(q.st==='eat'||q.st==='reply'){const c=(f.t*.05+f.sd)%1;act=c<.56?'eatup':c<.8?'tipple':'gab';tool=act==='eatup'?f.sd%2<1.2?'joint':'':act==='tipple'?'mug':''}
 else if(q.st==='dance'){act=(f.t*.06+f.sd)%1<.62?'clapsit':'tipple';tool=act==='tipple'?'mug':''}
 else{act=(f.t*.05+f.sd)%1<.6?'tipple':'gab';tool=act==='tipple'?'mug':''}
 hold(f,tool);h.pose(f.m,f.x,f.z,f.face,dt,{...o,act});return true}
function unplay(f){if(f.fim){f.m.root.remove(f.fim);f.fim=null;f.fi=''}}

// ---- what is on the tables. Made when the hall is first seen with it, and eaten up as the evening goes on
let spread=null;function clear(){if(spread){spread.scene.remove(spread.g);spread=null}}
function table(){const key=q&&q.laid>=1&&(q.st!=='wait')?[q.t,q.menu,q.dishes,q.laid>1].join():'';if(!key||!inside()){if(!key)clear();return}if(spread&&spread.key===key)return portions();clear();
 const g=new T.Group(),l=[],y=.795,put=(name,x,z,ry=0,eaten=9)=>{const k=new Kit(true);k.uv=.5;DISH[name](k);const m=k.mesh();m.position.set(x,y,z);m.rotation.y=ry;m.eaten=eaten;g.add(m);l.push(m)};
 const lay=LAY[q.menu||'none'],e2=[-2.54,2.54];lay.forEach((d,i)=>d.forEach(([z,n],j)=>put(n,e2[i],-.3+z,n==='boar'||n==='haunch'?(i?0:PI):0,n==='loaves'||n==='cakes'||n==='pie'?.7+.12*j:9)));
 for(let i=0;i<q.dishes;i++)put('own',e2[i%2]+(i%4<2?.16:-.16),-.3+[-1.15,.95,1.3,-.68][i>>1],0,.55+i*.05);
 if(q.menu==='grand')for(const x of e2)put('jug',x+.2,-.3-1.1);
 // a helping on every plate
 for(const x of e2)for(const z of[-1.65,0,1.65])for(const f of[-1,1]){const k=new Kit(true),c=q.menu==='plain'?[0xb87a3a,0xc87a34]:q.menu?[0x8a4826,0x6f8f44]:[0xc88a44,0xc88a44];k.add(bend(ball(1,12,8),v=>v.set(v.x*.05,v.y*.024,v.z*.035)),c[0],.015,.022,-.03).add(bend(ball(1,10,7),v=>v.set(v.x*.032,v.y*.02,v.z*.03)),c[1],-.03,.02,.035).add(ball(.018,8,6),0xd8b878,.035,.022,.035);const m=k.mesh();m.position.set(x+f*.29,y+.004,-.3+z);m.rotation.y=f+z;m.plate=(z+f*.7+3)*.13%1;g.add(m);l.push(m)}
 if(q.laid>1&&q.menu){const k=new Kit(true),wd=0x8a5a36;k.add(lathe([[.02,-.34],[.2,-.34],[.25,-.1],[.25,.1],[.2,.34],[.02,.34]],22),(a,b,c)=>new T.Color(wd).multiplyScalar(.75+.4*abs(sin(Math.atan2(a,c)*8))),0,.52,0,PI/2,0,0);for(const z of[-.25,-.12,.12,.25])k.add(new T.TorusGeometry(abs(z)>.2?.228:.25,.013,6,26),0x4a4c54,0,.52,z);for(const z of[-.22,.22])for(const e of[-1,1])k.add(cyl(.03,.035,.44,7),0x6a4630,e*.16,.2,z,0,0,e*.35);k.add(cyl(.016,.016,.1,8),0xb88a40,0,.42,.38,PI/2).add(cyl(.01,.01,.07,6),0xb88a40,0,.47,.39);const m=k.mesh();m.position.set(-3.72,0,3.3);m.rotation.y=PI/2;g.add(m)}
 g.position.set(X,0,Z);const scene=seats().scene;scene.add(g);g.updateMatrixWorld(true);spread={key,g,l,scene};portions()}
function portions(){const k=q.st==='eat'?q.s/EAT:nth()>4?1:nth()<4?-1:0;for(const m of spread.l){if(m.plate!==undefined)m.visible=k<0?false:k<1?(k*3+m.plate)%1<.75||k<.1:m.plate>.6;else if(m.eaten<9){m.visible=k<m.eaten+.25;m.scale.setScalar(k>m.eaten?.6:1)}else m.scale.y=k>0?1-.42*k:1}}

// ---- sound: the room full of voices, cups, and a cheer. The tunes themselves come from bard.js
const clips={};let murmur=null;
function clip(k,i=0){if(typeof MERRY!=='object'||!MERRY[k])return null;const c=h.ear();if(!c)return null;const id=k+i;if(clips.c!==c){for(const x in clips)delete clips[x];clips.c=c;murmur=null}if(!(id in clips)){clips[id]=null;c.decodeAudioData(Uint8Array.from(atob(MERRY[k][i]),x=>x.charCodeAt(0)).buffer).then(b=>clips[id]=b).catch(()=>{})}return clips[id]}
function noise(k,v){const b=clip(k,R()*2|0),c=h.ear(),n=near();if(!b||!n)return;const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();s.buffer=b;s.playbackRate.value=.96+R()*.08;f.type='lowpass';f.frequency.value=n===1?12000:700;g.gain.value=v*(n===1?1:.4);s.connect(f);f.connect(g);g.connect(c.fx||c.destination);s.start()}
// 1 in the hall, .5 by the door, 0 further away
function near(){if(!q)return 0;if(inside())return 1;const p=h.hero(),s=!p.away&&seats().at(q.t);return s&&s.door&&dist(p,s.door)<24?.5:0}
const music=()=>on()&&(q.st!=='end'||q.s<8)&&mine().some(f=>f.guest.fete==='play'&&f.guest.st==='in');
function hum(dt){const c=h.ear(),n=on()?mine().filter(f=>f.guest.st==='in').length+(came()?1+men().length:0):0,k=n<3?0:near()*min(1,n/11)*(q.st==='gather'?.7:1);if(!murmur){if(!k||!clip('chatter'))return;const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=clip('chatter');s.loop=true;f.type='lowpass';f.frequency.value=9000;g.gain.value=0;s.connect(f);f.connect(g);g.connect(c.fx||c.destination);s.start(0,R()*15);murmur={c,s,f,g,at:-1}}
 const v=c?.34*k*(near()===1?1:.8):0;if(murmur.at!==v){murmur.at=v;const t=murmur.c.currentTime;murmur.g.gain.setTargetAtTime(v,t,.6);murmur.f.frequency.setTargetAtTime(near()===1?9000:520,t,.2)}
 if(!q&&!v){const m=murmur;murmur=null;try{m.s.stop(m.c.currentTime+4)}catch{}}}
// cups and plates are made by roomsounds.js where the game has it, and more simply where it has not
function clink(){const r=h.rooms();if(r)r.play('clink',X+(R()-.5)*4,Z-3+R()*4,{vol:1,must:true});else h.snd(1900+R()*900,.1,'triangle',.03,1500)}
let clinkT=2,laughT=9,chatT=5;function bustle(dt){if(!inside()||!on())return;if((clinkT-=dt)<0){clinkT=.6+R()*2;if(!h.rooms())R()<.6?clink():h.snd(150+R()*50,.1,'sine',.035,80)}
 if(nth()>3&&(laughT-=dt)<0){laughT=13+R()*16;noise('laugh',.3)}
 if((chatT-=dt)<0){chatT=5+R()*6;const own=mine().filter(f=>f.sat&&f.guest.fete==='sit'),their=men().filter(f=>f.sat),l=R()<.3&&their.length?their:own,f=any(l);if(f&&f!==h.talking()&&clock-raised>5)h.say2(f,any(l===their&&q.st!=='dance'?SAY.men:SAY[q.st==='dance'?'dance':nth()>3?'eat':'gather']))}}
function cheers(){raised=clock;if(R()<2)setTimer(.9,()=>{noise('cheer',.5);for(let i=0;i<5;i++)setTimer(i*.1,()=>inside()&&clink())})}
const timers=[];const setTimer=(s,f)=>timers.push([clock+s,f]);

// ---- what you can do in the hall while it goes on
const E=(name,verb,x,z,y,reach,go)=>({kind:'feast',name,verb,x:X+x,z:Z+z,h:y,reach,go});
const ready=()=>q.st==='gather'&&came()&&lord()&&lord().guest&&lord().guest.st==='in';
function things(t){if(!q||q.t!==t)return[];const l=[];if(nth()<3&&FOODS.some(k=>h.count(k))&&q.dishes<DISHES&&!q.off)l.push(E('food for the feast','Lay out',-1.75,-2.75,.9,1.6,lay));
 if(ready())l.push(E('your guests','Raise your cup to',0,-4.75,1.2,1.9,toasts));if(q.st==='eat')for(const z of[-1.1,1.1])for(const e of[-1,1])l.push(E('the feast','Eat at',e*1.72,z,.8,1.3,()=>dine()));if(q.st==='dance')l.push(E('the dance','Join',0,2.1,1,1.7,join));return l}
function lay(){const l=FOODS.filter(k=>h.count(k));h.panel('Food for the feast',`What you bring yourself goes on the table with the rest. There is room for ${DISHES-q.dishes} more.`,[...l.map(k=>({icon:k,name:h.name(k),info:`You have ${h.count(k)}`,cost:'',label:'Lay out',off:q.dishes>=DISHES,go:()=>{if(!q||q.dishes>=DISHES)return h.close();h.take(k,1);q.dishes++;q.laid=max(1,q.laid||0);h.save();h.ui();q.dishes<DISHES&&FOODS.some(k=>h.count(k))?lay():h.close()}})),{icon:'key',name:'That will do',info:'',cost:'',label:'Close',go:()=>h.close()}])}
function toasts(){if(!ready())return;h.panel('Raise your cup',`Everybody is looking at you. ${LORD[q.o]} has a cup ready. What do you drink to?`,Object.entries(TOAST).map(([k,o])=>({icon:'key',name:o.row,info:`“${o.say}”`,cost:'',label:'Say it',go:()=>{h.close();if(ready())toast(k)}})))}
function toast(k){q.toast=k;seats().rise();h.put(X,Z-5.1,0);h.act({k:'skoal',own:'fete',t:0,e:{x:X,z:Z}},'mug');step('toast');cheers();h.say2(h.hero2(),k?TOAST[k].say:'Your health!')}
function dine(){let s=seats().self;if(!s||s.throne){const l=seats().spare(q.t);s=l.includes(SEAT()[KEPT])?SEAT()[KEPT]:l[0];if(!s)return h.log('Every chair is taken.');seats().use({kind:'courtseat',seat:s})}h.act({k:'feasting',own:'fete',sits:1,t:0,e:{x:X+s.x,z:Z+s.z}},'joint')}
function join(){seats().rise();h.act({k:'reel2',own:'fete',ring:1,t:0,e:{x:X,z:Z+RING.z}},'')}
function work(a,dt){a.t+=dt;if(a.k==='skoal'){if(a.t>5)h.stop();return}if(!at(seats().town))return h.stop();
 if(a.k==='feasting'){if(a.t>=6&&!a.ate){a.ate=1;h.eat('roast')}if(a.t>12){const s=seats().self;s?h.sit(s):h.stop()}return}
 if(a.ring){if(q.st!=='dance')return h.stop();const p=slot(0),x=X+p.x,z=Z+p.z,c=h.hero2(),d=Math.hypot(x-c.x,z-c.z),k=min(1,dt*3/max(.01,d));h.put(c.x+(x-c.x)*k,c.z+(z-c.z)*k,p.f)}}

// ---- the evening, one stage after another
function step(st){q.st=st;q.s=0;h.save()}
const tell=(a,c)=>{if(inside()||near())h.log(a,c)};
function set_out(){const m=q.menu?MENU[q.menu].men:2,p=h.party();if(!p.set(q.o,YOU,q.t,null,m))return false;const k=trip();k.fete=1;k.met=1;step('road');return true}
function noon(hr){// the day itself, before anybody sits down
 if(q.days)return;if(hr>=7.5&&hr<GATHER&&!q.told){q.told=1;h.banner('A feast this evening',`${LORD[q.o]} is coming to ${seats().NAME[q.t]}`,4);if(!q.menu)h.log(`Nothing has been ordered for the feast yet. Speak to ${first(person(KEEPER[q.t])||{name:'the innkeeper'})} at the inn.`,'r')}
 if(q.st==='wait'&&hr>=RIDE&&hr<17.6)set_out();
 if(q.st==='wait'&&hr>=17.6)return put_off();
 if(q.st==='road'&&!q.carried&&hr>=CARRY)carriers();
 if(q.st==='road'&&hr>=GATHER){step('gather');h.log(`People are on their way to ${seats().NAME[q.t]} for the feast.`,'b')}}
function put_off(){if(q.late)return stop('never');q.late=1;q.days=1;q.told=0;h.log(`${LORD[q.o]} could not get away today. The feast is put off until tomorrow evening.`,'r');h.save()}
function evening(dt,hr){q.s+=dt;const f=lord(),n=nth();if(inside()&&n>=3)q.here+=dt;
 // the guest was sent home, or turned back on the road
 if(n<7&&!(trip()&&trip().fete)&&n>2)return stop('gone');if(q.st==='gather'&&!(trip()&&trip().fete))return stop('never');
 if(q.st==='gather'){if(!q.carried)carriers();if(ready()){if(!q.set&&q.s>8&&(q.s>45||mine().filter(f=>f.guest.st==='in').length>=6)){q.set=1;q.s=0;h.chime();if(inside())h.say2(f,'What a sight. And what a smell.');h.log(inside()?'Everybody is waiting for you. Walk to the high seat and raise your cup.':`${LORD[q.o]} has sat down in ${seats().NAME[q.t]}, and everybody is waiting for you.`,'b')}
   if(q.set&&q.s>(inside()?WAIT:WAIT*2)){q.toast='';tell(`${LORD[q.o]} gets up first, since nobody else has.`);step('toast');cheers();inside()&&h.say2(f,'Well, then. To the food, before it is cold!')}}
  else if(hr>LATE||hr<5)return stop('never');return}
 if(q.st==='toast'){if(q.toast&&!q.said&&q.s>3.4){q.said=1;const right=TOAST[q.toast].by===q.o;h.say2(f,DRINK[q.o][right?0:1])}if(q.s>7){step('eat');tell(inside()?'The food goes round. Sit down and eat with them.':'The food goes round.','b')}return}
 if(q.st==='eat'){if(q.s>EAT){step('reply');cheers();if(inside())h.say2(f,(good()>=6?ANSWER:THIN)[q.o])}return}
 if(q.st==='reply'){if(q.s>7){step('dance');floorUp();tell(`Somebody calls for a tune from ${Realm.NAMES[q.o]}, and the floor is cleared.${inside()?' Join them if you like.':''}`,'b')}return}
 if(q.st==='dance'){if(!ringed().length||ringed().every(f=>f.sat))turn+=dt*.42;if(q.s>DANCE){step('end');noise('cheer',.45);const v=verdict();if(inside()&&f)h.say2(f,BYE[q.o][v>=12?0:1]);result(v)}return}
 if(q.st==='end'&&q.s>4&&!q.out){q.out=1;if(trip()&&trip().fete)trip().done=1;pay();const l=mine();l.forEach((f,i)=>setTimer(i*.9,()=>{if(f.guest&&f.guest.fete){unplay(f);seats().dismiss(f)}}))}
 if(q.st==='end'&&q.s>16)close()}
// ---- how it went
const good=()=>(q.menu?MENU[q.menu].good*(q.fed||0)-(q.fed<.6?6:0):-15)+min(10,q.dishes*1.4);
function verdict(){const n=mine().length;return Math.round(W.clamp(good()+(q.toast?TOAST[q.toast].by===q.o?6:2:0)+(n>=6?3:n>=3?1:-3)+(mine().some(f=>f.guest.fete==='play')?3:-2)+(q.here>40?3:-14),-20,32))}
function result(v){const o=q.o,n=LORD[o];Pacts.feel(o,YOU,v,v<0?'badfeast':'feast');if(v>0)Pacts.trust&&Pacts.trust(o,YOU,Math.min(5,Math.round(v/6)));if(v>=0&&Pacts.note)Pacts.note('feast',YOU,o);last[o]=4*W.DAY;q.over=v;
 h.banner(v>=20?'A feast to remember':v>=8?'A good feast':v>=0?'The feast is over':'A poor feast',v>=20?`${n} thinks a great deal more of you`:v>=8?`${n} thinks better of you`:v>=0?`${n} was glad to be asked`:`${n} thinks less of you for it`,4.5);
 h.log(v>=20?`${n} rides home singing. They will talk about your table for a long time.`:v>=8?`${n} rides home well fed and well pleased.`:v>=0?`${n} rides home, neither hungry nor much impressed.`:q.here<=40?`${n} ate without you. A guest notices an empty chair.`:`${n} rides home hungry, and will say so.`,v>=8?'g':v>=0?'b':'r')}
function pay(){const l=mine().filter(f=>f.guest.fete==='play'),n=min(q.pot,Math.round(share(.2)));l.forEach((f,i)=>spend(Math.floor(n/l.length)+(i<n%l.length?1:0),f))}
function rest(){if(q.pot>=1){owed+=q.pot;h.log(`${coins(Math.round(q.pot))} of the feast money ${q.pot===1?'was':'were'} not spent. The innkeeper has ${q.pot===1?'it':'them'} for you.`)}q.pot=0}
function close(){rest();for(const f of mine()){unplay(f);if(f.guest)seats().dismiss(f)}q=null;clear();h.save();h.ui()}
// over before its time. off: you called it off. never: they did not come. gone: they were sent home. raid: the hall is no place to be. lost: the hall is not yours any more
function stop(why){const n=LORD[q.o],k=trip();if(k&&k.fete)k.done=1;if(why==='never'){h.log(`${n} never reached you. Your people ate what there was, and went home.`,'r')}else if(why==='gone'&&nth()>2&&nth()<7)result(Math.min(4,verdict()));else if(why==='raid'){h.log('The feast breaks up. Everybody is on their feet.','r');last[q.o]=W.DAY}
 for(const f of folk())if(f.fe){f.fe=null;f.errand=null;W.held(f.m.hand,f.held||undefined)}close()}

function moment(dt,hr){if(hourWas!==null&&hr<hourWas-12&&q&&q.days)q.days--;hourWas=hr;for(const o in last)if((last[o]-=dt)<=0)delete last[o];if(!q)return;
 if(!Realm.yours(q.t)||!seats().up(q.t))return stop('lost');const w=Realm.war;if(on()&&(h.raided(q.t)||w&&w.t===q.t))return stop('raid');nth()<2?noon(hr):evening(dt,hr)}
function update(dt){clock+=dt;for(const x of[...timers])if(x[0]<=clock){timers.splice(timers.indexOf(x),1);x[1]()}
 if(q&&trip()&&trip().fete)for(const f of trip().party)if(!rearm.includes(f))rearm.push(f);
 // the guests are finished in fine detail while they are still on the road, a little at a time, so that nobody walks in half made
 if(q&&trip()&&trip().fete&&trip().st!=='back'){const f=[...trip().party,...mine()].find(f=>f.m.finish&&!f.m.ready());if(f)f.m.finish(3)}
 if(!q&&hourWas===null&&!Object.keys(last).length){hourWas=h.hour()}moment(dt,h.hour());hum(dt);
 if((tick-=dt)<0){tick=.8;for(const f of[...rearm])if(!f.guest){rearm.splice(rearm.indexOf(f),1);if(!f.gone){W.held(f.m.hand,f.held||undefined);f.off&&W.held(f.m.off,f.off)}}for(const f of folk())if(f.fim&&!(f.guest&&f.guest.fete))unplay(f);if(q&&(q.st==='gather'||q.st==='eat')&&!h.talking())fill()}
 if(q){bustle(dt);table()}else if(spread)clear()}
// hours slept away. Whoever sleeps through their own feast has left a guest at the table alone
function pass(t){let hr=h.hour()-t/W.DAY*24;hourWas=(hr%24+24)%24;const w=q;for(let k=t;k>0;k-=10){const d=min(10,k);hr+=d/W.DAY*24;const now=(hr%24+24)%24;
  if(q&&on()&&q.st!=='end'){q.s+=d;if(!q.carried||q.laid<2){fetchFood();fetchDrink();q.carried=1;q.laid=2;for(const f of folk())if(f.fe){f.fe=null;f.errand=null;W.held(f.m.hand,f.held||undefined)}}if(now>21.4||now<5){const n=q.o;if(trip()&&trip().fete){pay();result(verdict());trip().done=1;close()}else stop('never')}hourWas=now;continue}moment(d,now)}
 if(q&&on())settle()}
// everybody in their places at once: after a sleep and after loading
function settle(){for(const f of mine())seats().dismiss(f,true);for(const f of folk())if(f.guest&&f.guest.t===q.t&&!f.guest.call&&!f.guest.seat.office&&!f.guest.seat.throne)seats().dismiss(f,true);fill(true);if(q.st==='dance'||q.st==='toast')q.st=q.st==='toast'?'eat':'reply',q.s=0}
const pot=()=>(q?q.pot:0)+owed;let linked=0;
function link(){const r=h.rooms();if(r&&r.meals)Object.assign(r.meals,{eatup:{every:5,at:.2,of:['spoon','bite']},feasting:{every:5,at:.12,of:['spoon','bite']}});if(linked||!h.econ().pot)return;linked=1;h.econ().pot('feast',pot)}link();
return{offers,things,visit:(f,dt,talk)=>f.errand&&f.errand.feast?carry(f,dt,talk):false,sit,chair,work,update,pass,plan,busy,
 // true while the hall is kept for the feast, so that the usual evening guests stay away
 keeps:t=>!!q&&q.t===t&&!q.days&&(on()||h.hour()>=CARRY),
 tune:()=>q&&near()&&music()?HOME[q.st==='dance'?q.o:q.t]:'',muffled:()=>!!q&&near()===.5,
 arrived(k){if(!k.fete||!q)return false;h.banner(LORD[k.o],`has come to your feast with ${k.party.length-1} companions`,4);h.chime();return true},
 leaving:k=>!!k.fete,left(k){if(!k.fete&&!(q&&q.o===k.o))return false;h.log(`${LORD[k.o]} has set out for your feast with ${k.party.length-1} companions.`,'b');return true},
 marks(){const s=q&&!q.days&&seats().at(q.t);return s&&s.door?[{x:s.door.x,z:s.door.z,name:'The feast',c:'#ffc766'}]:[]},
 get now(){return q},get spread(){return spread},get raised(){return clock-raised},get owed(){return owed},verdict,step,kind,MENU,near,
 save(){const o={last:Object.fromEntries(Object.entries(last).map(([k,v])=>[k,Math.round(v)]))};if(owed)o.owed=owed;if(q&&q.st!=='end'){const{o:g,t,days,st,s,menu,pot,dishes,fed,drink,here,late,told,toast,laid,carried}=q;o.q={o:g,t,days,st,s:Math.round(s),menu,pot,dishes,fed,drink,here:Math.round(here),late,told,toast,laid,carried:laid>=2||st!=='road'?carried:0}}else if(q)o.owed=(owed+q.pot)||undefined;return o},
 load(d){for(const f of folk()){unplay(f);if(f.fe||f.errand&&f.errand.feast){f.fe=null;f.errand=null}}clear();q=null;last={};owed=0;rearm=[];timers.length=0;raised=-99;hourWas=null;link();if(!d||typeof d!=='object')return;if(d.owed>0)owed=Math.min(1e4,+d.owed);for(const k in d.last||{})if(LORD[k]&&d.last[k]>0)last[k]=Math.min(4*W.DAY,+d.last[k]);
  const e=d.q;if(!e||!LORD[e.o]||![0,1,2,3].includes(e.t)||!STAGES.includes(e.st)||e.menu&&!MENU[e.menu])return;const n=(v,b)=>W.clamp(+v||0,0,b);q={o:e.o,t:e.t,days:n(e.days,1),st:e.st,s:n(e.s,600),menu:e.menu||'',pot:n(e.pot,1e4),dishes:n(e.dishes,DISHES)|0,fed:n(e.fed,1),drink:e.drink?1:0,here:n(e.here,900),late:e.late?1:0,told:e.told?1:0,toast:TOAST[e.toast]?e.toast:'',laid:n(e.laid,2)|0,carried:e.carried?1:0};
  if(!Realm.yours(q.t)){owed+=q.pot;q=null;return}const k=trip();if(k&&k.o===q.o)k.fete=1;else if(q.st==='road')q.st='wait';if(on()&&k&&k.fete){if(q.carried&&q.laid<2){fetchFood();fetchDrink();q.laid=2}settle()}}}}})();
