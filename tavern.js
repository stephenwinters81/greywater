// The inn at Greywater, from the inside: a taproom in the hollow of the old tree, and a bedroom to rent upstairs. Each has its own
// small scene, far off the edge of the map, like the room in indoors.js. The people in it are the people of the town. They walk
// to the door, come in, take a seat, drink, talk and play, and go home again, whether or not you are there to see it.
{const N=[
 {id:'dilly',name:'Dilly Crane, serving at the inn',serve:1,look:{top:0x8a5a4a,sleeve:0xd8ccb4,skirt:0x4a5a4a,apron:1,hair:0xa86a3a,long:1,skin:0xd0a58c,iris:0x5a7a6a},jobs:[[-6.9,20.7,.4,'chat',0]],idle:['Mind your elbows!','Who had the stew?','Another one? Coming over.','Two more for the dice table!']},
 {id:'harl',name:'Harl Quill, thatcher',s:1.03,look:{top:0x7a6438,sleeve:0xa8966c,leg:0x40382e,hair:0xb08848,beard:0xb08848,beardL:.12,skin:0xb98a68,jaw:1.2},jobs:[[-15.2,21,.8,'pick',0,'basket'],[-2.6,14.8,-.4,'chat']],idle:['Three sixes. I told you I felt lucky.','Roll them, do not hug them.','One more, and then I am going home.','Pay up, pay up.']},
 {id:'nan',name:'Nan Brook, weaver',look:{top:0x3f5f7a,sleeve:0xc0b8a8,skirt:0x5a3448,trim:0xd8b878,hair:0x9a948c,long:1,skin:0x8a5e44,iris:0x4a3424},jobs:[[9.6,28,-1.2,'hang',0],[2.2,20.6,1.2,'chat','basket','basket']],idle:['You looked at my cards.','I never bluff. That was a bluff.','Whose turn is it?']},
 {id:'gil',name:'Gil Tarrow, tinker',look:{top:0x5a4a5a,sleeve:0x7a7a6a,leg:0x33303a,hat:0x4a3a30,hair:0x2a1c14,stubble:1,nose:1.3,skin:0xa87858},jobs:[[3.6,21,-2.4,'chat',0],[-14.4,17.8,-1,'stand']],idle:['That die is not straight.','I am only here for the fire.','Double or nothing. Go on.','Sit down, we need another player.']},
 {id:'sorrel',name:'Sorrel Hay, stablehand',look:{top:0x6a7a4a,sleeve:0xb0a080,leg:0x4a3a2c,hair:0x7a3a1c,long:1,skin:0xd8ac90,iris:0x5a8a6a},jobs:[[1.2,12.6,1.6,'fork','hoe'],[-.6,19.6,.6,'chat']],idle:['I owe you two coins. Same two as yesterday.','Your move.','Careful, that stool has a short leg.','I was winning until you came in.']},
 {id:'perrin',name:'Perrin Lowe, mill hand',s:1.05,look:{top:0xb0a68c,sleeve:0xc8c0ac,leg:0x5a5040,hair:0x4a3a2a,apron:1,skin:0xc89a7c,jaw:1.15},jobs:[[1.4,7.6,-.4,'stand'],[6.2,22.4,-1,'chat']],idle:['Thirsty work, flour.','Do not tell the miller what I just lost.','Best seat in the house, this.','You said that last time.']}];
FOLK.push(...N.map(p=>({...p,regular:1})));
Object.assign(BIO,{dilly:'Twenties, quick, funny, carries six mugs at once. Serves at the inn for Maren. Knows what everybody drinks.',harl:'Forties, loud, cheerful, a thatcher who loses at dice and never minds.',nan:'Fifties, dry, sharp, a weaver. The best card player in Greywater, and lets nobody forget it.',gil:'Thirties, a tinker who mends pots and suspects every die of being crooked.',sorrel:'Twenties, easy-going, looks after horses. Plays the board game at the inn, and is patient about it.',perrin:'Thirties, large, gentle, dusty. Carries sacks at the mill and likes a quiet stool at the bar.'});
Object.assign(CASTING,{dilly:['bf_alice',1.03],harl:['bm_george',1.02],nan:['bf_emma',.97],gil:['bm_fable',1.03],sorrel:['bf_isabella',1.02],perrin:['bm_daniel',.96]});
Object.assign(VOICES,{dilly:['airy',1.12,1.1,3],harl:['rounded',1,.75,1],nan:['buttery',.95,1,0],gil:['rounded',1.05,.9,5],sorrel:['glassy',1,1.1,4],perrin:['buttery',.88,.7,2]});
const any=(...l)=>()=>l[Math.random()*l.length|0];
Object.assign(HELLO,{dilly:any('Sit anywhere. If it wobbles, sit somewhere else.','Maren does the drinks, I do the walking.'),harl:any('Do you play? You look like you play.','Shh, I am about to win.'),nan:any('If you are going to stand there, stand on that side.','Hello. Do not say what I am holding.'),gil:any('Got a pot that leaks? No? Then a coin to lose?','Pull up a chair.'),sorrel:any('Hello! It is their move. It has been their move for a while.','Is it still raining out there?'),perrin:any('Evening. Or is it?','Plenty of room at the bar.')});
Object.assign(ASK,{dilly:[['Is it always this busy?','Busiest after dark, and whenever it rains. Mornings are just me and the broom.'],['Where are the rooms?','Up the stairs behind the bar. Maren has the key, so ask her.']],
harl:[['How does the dice game work?','Three dice. Keep the ones you like and throw the rest once more. Three alike beats a pair, and a pair beats anything else. There is a free chair at the table.'],['Do you ever win?','Twice. I talk about it a lot.']],
nan:[['What are you playing?','Cards. You are not ready.'],['What do you weave?','Blankets, mostly. That is one of mine on the bed upstairs.']],
gil:[['Are the dice crooked?','All dice are crooked. These ones are only a bit crooked.']],sorrel:[['Who is winning?','Me, slowly.'],['Which horse is the best?','The one that comes when you whistle.']],perrin:[['Is mill work hard?','It is mostly lifting. Then it is lifting again.']]})}

// o: what is different about another tavern than the inn at Greywater: town, X and X2 (where its rooms are), DOOR, the size and layout, shell (its walls
// and bar), open() and what things are called. See estate.js
const Tavern=(W,h,o={})=>{ // h: life, npcs, find, pose, hero, hour, rain, snd, sfx, log, save, count, take, give, hold, stay, rests, panel, talking
const T=THREE,{Kit,bend,box,cyl,cone,ball,lathe,shade,smooth,at,glow,soft,masonry,cloth,C}=Models,PI=Math.PI,R=Math.random,room=W.room,sin=Math.sin,cos=Math.cos;
const mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*k):a+(b-a)*k,wrap=a=>Math.atan2(sin(a),cos(a));
// ---- where things are. The taproom is round, with its door at the front (+z), the hearth at the back and the bar on the left
const me={},X=o.X||1040,Z=1000,r=o.r||7.2,H=o.H||4.6,X2=o.X2||1080,r2=3.1,H2=2.35;
const DOOR=o.DOOR||{x:-7.5,z:15.95,face:.55};// the front step, outside
const TABLES=o.TABLES||{dice:[1.9,-.9,.8],cards:[3.75,2.75,.76],board:[-1.75,3.5,.62],drink:[4.95,-1.85,.66]};
const chairs=(t,l,q=.37)=>l.map(a=>{const[x,z,w]=TABLES[t];return{t,x:x+sin(a)*(w+q),z:z+cos(a)*(w+q),f:a+PI,up:0}});
// the order in which people fill them, so that nobody sits down to a game alone
const D=chairs('dice',[-1.3,1.75,3.3,.25]),K=chairs('cards',[-2.45,.75,2.3,-.85]),B=chairs('board',[-PI/2-.1,PI/2-.1]),Q=chairs('drink',[2.5,.55,-.9]),BAR=o.BAR||[-1.75,.95,-.4,-2.2+3.9].map((z,i)=>({t:'bar',x:-3.18,z:[-1.9,.35,-.75,1.45][i],f:-PI/2,up:.25})),FIRE=o.FIRE||[[-1.45,-4.25],[1.5,-4.3]].map(([x,z])=>({t:'fire',x,z,f:Math.atan2((o.hearth?o.hearth[0]:0)-x,(o.hearth?o.hearth[1]:-6.4)-z),up:0}));
const SEATS=[D[0],D[1],K[0],K[1],BAR[0],B[0],B[1],Q[0],Q[1],D[2],FIRE[0],K[2],BAR[1],BAR[3],FIRE[1]],mine=D[3];SEATS.forEach((s,i)=>s.i=i);D.forEach((s,i)=>s.n=i);K.forEach((s,i)=>s.n=i);B.forEach((s,i)=>s.n=i);const ALL=[...SEATS,mine,K[3],BAR[2],Q[2]];
const RECT=o.RECT||[[-4.0,-.4,.44,2.4],[-6.55,-.4,.62,2.4],[0,-6.55,1.55,.85],[4.3,-5.1,.85,.6],[5.9,-3.95,.45,.45]];
const climb=o.climb||[-2.8,-1.8],foot=o.foot||[-2.15,-5.05];// the stairs: the stretch of wall they climb, and where they start
const free=(x,z)=>{const a=x-X,b=z-Z,q=Math.hypot(a,b);if(q>r-.5)return false;if(RECT.some(([u,v,w,d])=>Math.abs(a-u)<w+.2&&Math.abs(b-v)<d+.2))return false;const t=Math.atan2(a,b);if(q>r-1.6&&t>climb[0]&&t<climb[1])return false;
 for(const k in TABLES){const[u,v,w]=TABLES[k];if(Math.hypot(a-u,b-v)<w+.2)return false}return!ALL.some(s=>Math.hypot(a-s.x,b-s.z)<.36)};
const RECT2=[[-1.75,-.6,.6,1.12],[-1.72,1.05,.3,.3],[1.55,-1.9,.55,.4],[2.1,.9,.4,.5]],free2=(x,z)=>{const a=x-X2,b=z-Z;return Math.hypot(a,b)<r2-.45&&!RECT2.some(([u,v,w,d])=>Math.abs(a-u)<w+.2&&Math.abs(b-v)<d+.2)};
const E=(kind,name,x,z,y,o={})=>({kind,name,x,z,h:y,r:.9,...o});
const front=E('inn',o.name||'the inn',o.DOOR?0:-7.72,o.DOOR?0:15.4,1.6,{reach:2}),out=E('innout',o.where||'Greywater',X,Z+r-.45,1.5),stairs=E('stairs',o.town?'to your room':'to the rooms',X+foot[0],Z+foot[1],1.4,{reach:1.35}),down=E('landing','to the taproom',X2,Z+r2-.4,1.4);
let quilt=null,lid=null,lifted=0;const coffer=E('innchest','the chest',X2+1.95,Z+.9,.6);const bed=E('innbed','the bed',X2-1.2,Z-.5,.8,{lie:{x:X2-1.75,z:Z-.6,ry:0,y:.58,half:.5,get cover(){return quilt}}});
const SIT=ALL.map(s=>E(s===mine?'dicing':'seat',s===mine?'the dice game':s.t==='bar'?'at the bar':s.t==='fire'?'by the fire':'at the table',X+s.x,Z+s.z,.75+s.up,{reach:1.05,s:1,seat:s}));
const scene=new T.Scene(),scene2=new T.Scene();for(const s of[scene,scene2])s.background=new T.Color(0x0a0910);(W.rooms||=[]).push(scene,scene2);
let on='',t=0,self=null,since=0;

// ---- how people sit, drink and play. Everything is measured from the floor under them, [right, up, forward]
const A=Motion.ACTS,seated=(P,o,lean=.1)=>{const u=o.up||0;P.hip=[0,-.42+u,-.03];P.hr=[-.05,0,0];P.sp=[lean+.012*sin(o.tt*1.3+o.sd),.04*sin(o.tt*.31+o.sd),0];P.hd=[.08+.03*sin(o.tt*.6+o.sd),.22*sin(o.tt*.27+o.sd*2),0];P.f=[[-.13,u,.34,0,.14],[.13,u,.4,0,.2]];P.tool=null;P.cape=.03},hand=(P,i,q,o,w=.45)=>P.arm[i]={at:[q[0],q[1]+(o.up||0),q[2]],wide:w,curl:.2},REST=[[-.17,.82,.4],[.18,.82,.4]],pulse=(a,b,c,d,x)=>smooth(a,b,x)*(1-smooth(c,d,x));
const mug=(P,o,k)=>{const q=mix([.21,.86,.42],[.035,1.13,.21],k),a=[0,1-.45*k,-.75*k];P.arm[1]={at:[q[0],q[1]+(o.up||0),q[2]],dir:a,wide:.55};P.tool={a,e:[-1,0,0]};P.hd[0]+=-.3*k;P.sp[0]-=.08*k};
// a mug in one hand: a pull at it now and then, and a good deal of talk with the other
A.tipple=(P,x,o)=>{seated(P,o,.12);const c=(o.tt*.11+o.sd)%1,k=pulse(.62,.7,.82,.9,c);const g=pulse(.1,.18,.42,.55,c);hand(P,0,mix(REST[0],[-.26,1.02+.05*sin(o.tt*5),.36],g*.9),o);mug(P,o,k);P.hd[2]=.07*sin(o.tt*.8+o.sd)*(1-k)};
// three dice, shaken in the hand and thrown across the table. go: 0 to 1 through your own throw, or -1 while others have theirs
A.dicing=(P,x,o)=>{seated(P,o,.2);const g=o.go;hand(P,0,REST[0],o);if(g>=0&&g<1){const k=smooth(0,.12,g)*(1-smooth(.55,.62,g)),f=pulse(.55,.64,.75,1,g);hand(P,1,[mix(.2,.12,k)+.02*sin(o.tt*31)*k,.82+.24*k+.03*sin(o.tt*37)*k,mix(.4,.3,k)+.24*f],o);P.sp[0]+=.12*f;P.hd[0]+=.12}
 else{const up=o.cheer||0;hand(P,1,mix(REST[1],[.3,1.3+.05*sin(o.tt*9),.22],up),o);hand(P,0,mix(REST[0],[-.3,1.26+.05*sin(o.tt*9+1),.22],up),o);P.sp[0]-=.2*up;P.hd[0]+=.1*(1-up)}};
A.cards=(P,x,o)=>{seated(P,o,.1);const g=o.go;hand(P,0,[-.08,.98,.33],o,.5);P.hd=[.22,.05*sin(o.tt*.7+o.sd),0];if(g>=0&&g<1){const p=pulse(.05,.2,.25,.4,g),f=pulse(.4,.55,.65,.95,g);const q=mix(mix(REST[1],[.0,1.0,.36],p),[.06,.85,.62],f);hand(P,1,q,o);P.sp[0]+=.16*f}else{hand(P,1,REST[1],o);P.hd[1]+=.35*sin(o.tt*.4+o.sd)}};
A.pieces=(P,x,o)=>{seated(P,o,.22);const g=o.go;hand(P,0,[-.12,.86,.34],o);P.hd=[.3,.04*sin(o.tt*.5),0];if(g>=0&&g<1){const a=smooth(.1,.3,g),b=smooth(.45,.6,g),c=smooth(.8,1,g),lift=.08*sin(PI*Math.min(1,Math.max(0,(g-.3)/.35)));hand(P,1,mix(mix(mix(REST[1],[.12,.84,.5],a),[-.04,.84,.58],b),REST[1],c).map((v,i)=>i===1?v+lift:v),o);P.sp[0]+=.1*a*(1-c)}else{const q=smooth(-.2,.3,sin(o.tt*.33+o.sd));hand(P,1,mix(REST[1],[.05,1.03,.2],q),o)}};
A.gab=(P,x,o)=>{seated(P,o,.06);const a=smooth(-.3,.4,sin(o.tt*.9+o.sd)),b=smooth(0,.6,sin(o.tt*.63+o.sd*1.7));hand(P,0,mix(REST[0],[-.28,1.05+.05*sin(o.tt*3),.36],b),o);hand(P,1,mix(REST[1],[.3,1.06+.05*sin(o.tt*2.6),.36],a),o);P.hd=[.02+.04*sin(o.tt*2.3),0,.05*sin(o.tt*.5)]};
A.wipe=(P,x,o)=>{const w=x*2.6;P.sp=[.28,.12*sin(w*.25),0];P.hd=[.22,.15*sin(x*.3),0];P.arm=[{at:[-.28,1.05,.42],wide:.5},{at:[.12+.17*sin(w),1.06,.5+.07*cos(w)],wide:.6,curl:.1}];P.tool=null};
A.serve=(P,x,o)=>{const k=pulse(0,.8,1.6,2.4,x%3.4);P.sp=[.12+.26*k,0,0];P.hd=[.25,0,0];P.arm[0]={at:mix([-.2,1.05,.3],[-.12,.86,.58],k),wide:.5};P.arm[1]={at:[.27,1.1,.26],dir:[0,1,0],wide:.7};P.tool={a:[0,1,0],e:[0,0,1]}};
(Tavern.all||=[]).push(me);A.seat=(P,x,o)=>{const i=Tavern.all.find(i=>i.on)||me,q=i.self||{},t=i.now,s={up:q.up,tt:t,sd:1,go:q.go??-1,cheer:q.cheer};q.game?A.dicing(P,x,s):q.mug>0?A.tipple(P,x,s):q.seat&&q.seat.t==='fire'?A.sit(P,t,{}):A.gab(P,x,{...s,tt:t*.55})};

// ---- building. Nothing is made until you first go in
let made=false,lamps=[],fire=null,hemi=null,panes=[],dice=[],lamp2=null,day2=null,hemi2=null;const screens=[],screens2=[],hung=[];
const near=m=>new T.MeshPhongMaterial({vertexColors:true,map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale,shininess:4,specular:0x0c0c10,side:T.FrontSide,defines:{NOWX:1}});
const pol=(a,q,y=0)=>[sin(a)*q,y,cos(a)*q];
const inward=q=>{const ix=q.index.array,turn=()=>{for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}q.computeVertexNormals()};turn();const n=q.attributes.normal.array,p=q.attributes.position.array;let s=0;for(let i=0;i<n.length;i+=3)s+=n[i]*p[i]+n[i+2]*p[i+2];if(s>0)turn();return q};
// the inside of the tree: folds that run up the trunk, darker low down and between them
const bark=(k=1)=>(x,y,z)=>{const a=Math.atan2(x,z);return new T.Color(0x9a7058).multiplyScalar(k*(.5+.34*smooth(0,2,y)+.2*Math.abs(sin(a*11+y*.7))+.07*sin(a*37+y*3)))};
const hollow=(w,r,H,top)=>{const wob=v=>{const a=Math.atan2(v.x,v.z),q=1+.018*sin(a*11+v.y*.7)+.012*sin(a*5+v.y*1.3);v.x*=q;v.z*=q};w.add(inward(bend(lathe([[r+.12,-.05],[r+.02,.5],[r-.03,H*.5],[r-.12,H*.8],[r-.35,H]],72,{n:18}),wob)),bark());w.add(inward(bend(lathe([[r-.33,H-.02],[r*.78,H+top*.32],[r*.42,H+top*.7],[.1,H+top]],64,{n:14}),wob)),bark(.55))};
const boards=(w,r,n,c)=>{w.add(new T.CircleGeometry(r+.1,60).rotateX(-PI/2),0,0,-.03,0);for(let i=0;i<n;i++){const u=-r+(i+.5)*2*r/n,L=2*Math.sqrt(Math.max(0,(r+.05)**2-u*u));for(let o=-L/2;o<L/2-.05;){const e=Math.min(L/2-o,1.3+R()*1.9);w.add(box(2*r/n-.02,.05,e-.02),shade(c,.7+R()*.42),u,-.022+R()*.006,o+e/2);o+=e}}};
const oak=(c=0x7a5a40)=>(x,y,z)=>new T.Color(c).multiplyScalar(.82+.2*Math.abs(sin(x*13+sin(z*4)*.6)));
const chair=(k,x,z,f,s)=>{const M=at(x,0,z,f),c=shade(0x7a5438,.85+R()*.35),y=.43+s.up;k.add(new T.CylinderGeometry(.22,.2,.055,18),c,0,y,-.02,0,0,0,1,1,1,M);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.add(cyl(.02,.03,y,7),shade(C.wood,1.45),sin(a)*.17,y/2,cos(a)*.17-.02,.1*cos(a),0,-.1*sin(a),1,1,1,M)}
 if(s.up)k.add(new T.TorusGeometry(.19,.013,6,18),shade(C.wood,1.4),0,.24,-.02,PI/2,0,0,1,1,1,M);else{for(const e of[-1,1])k.add(cyl(.016,.022,.56,7),shade(C.wood,1.5),e*.15,y+.27,-.21,-.12,0,e*-.06,1,1,1,M);k.add(bend(box(.4,.15,.03,8,1,1),v=>{v.z-=.05-v.x*v.x*1.2}),c,0,y+.48,-.2,-.12,0,0,1,1,1,M).add(bend(box(.36,.06,.025,8,1,1),v=>{v.z-=.05-v.x*v.x*1.2}),c,0,y+.25,-.17,-.12,0,0,1,1,1,M)}};
const cup=(k,x,y,z,M)=>{k.add(lathe([[.045,0],[.05,.03],[.047,.11],[.04,.115],[.038,.02]],12),shade(0x8a6a48,.8+R()*.5),x,y,z,0,0,0,1,1,1,M).add(new T.TorusGeometry(.03,.007,5,10,PI),0x5a4634,x+.048,y+.055,z,0,0,-PI/2,1,1,1,M)};
const candle=(k,g,x,y,z,M)=>{k.add(cyl(.03,.036,.13,10),0xe8dcc0,x,y+.065,z,0,0,0,1,1,1,M);g.add(lathe([[.004,0],[.018,.025],[.012,.05],[.002,.085]],7),0xffd98a,x,y+.14,z,0,0,0,1,1,1,M)};
const table=(k,x,z,w)=>{k.add(new T.CylinderGeometry(w,w-.03,.07,32),oak(),x,.735,z).add(new T.TorusGeometry(w-.01,.03,6,36),shade(0x5a4030,1.1),x,.735,z,PI/2);k.add(bend(new T.CylinderGeometry(.09,.13,.7,12,6),v=>{const a=v.y*5;v.x+=sin(a)*.02}),shade(C.wood,1.4),x,.35,z);for(let i=0;i<3;i++){const a=i*2.1+.4;k.add(bend(new T.CylinderGeometry(.03,.05,.5,8,4),v=>v),shade(C.wood,1.4),x+sin(a)*.2,.1,z+cos(a)*.2,PI/2-.25,a,0)}};
// a shelf of the red fungus that grows on the tree, lit from below
const shelf=(k,g,a,y,q,r)=>{const[x,,z]=pol(a,r-q*.35);k.add(lathe([[.02,q*.42],[q*.55,q*.34],[q,.02],[q*.96,-.07],[q*.2,.05]],24),(X,Y,Z)=>new T.Color(0xa8455a).lerp(new T.Color(0xf0c8b0),sin(X*9)*sin(Z*9)>.55?.7:0),x,y,z);g.add(new T.CircleGeometry(q*.8,20).rotateX(PI/2),0xffb060,x,y-.012,z)};
const lantern=(k,g,x,y,z,l)=>{k.add(cyl(.008,.008,l,4),0x2a2024,x,y+.3+l/2,z).add(cone(.13,.12,10),0x5d5f6b,x,y+.32,z);g.add(lathe([[.03,0],[.12,.09],[.12,.2],[.03,.28]],10),C.glow,x,y,z)};
const doorway=(k,a,q,y,s=1)=>{const M=at(...pol(a,q,y),a+PI,s);for(let i=0;i<5;i++)k.add(box(.225,2.0,.07),shade(0x7a5238,.82+R()*.3),-.46+i*.23,1,0,0,0,0,1,1,1,M);for(const e of[.45,1.55])k.add(box(1.1,.09,.04),0x33363d,0,e,.05,0,0,0,1,1,1,M);k.add(new T.TorusGeometry(.07,.014,6,16),0x9a8045,.38,1,.07,0,0,0,1,1,1,M);k.add(bend(new T.TorusGeometry(.74,.11,9,30,PI*1.12),v=>{v.y*=1.5}),shade(C.wood,1.35),0,1.05,.02,0,0,-PI*.06,1,1,1,M)};
const windowed=(k,c,scene,ox,a,r,y,hue)=>{const M=at(...pol(a,r-.1,y),a+PI),win=new Kit();k.add(new T.TorusGeometry(.42,.07,8,28),shade(C.wood,1.45),0,0,0,0,0,0,1,1,1,M).add(box(.84,.045,.05),shade(C.wood,1.45),0,0,0,0,0,0,1,1,1,M).add(box(.045,.84,.05),shade(C.wood,1.45),0,0,0,0,0,0,1,1,1,M).add(box(1.0,.07,.26),shade(C.plank,1.2),0,-.5,.1,0,0,0,1,1,1,M);win.add(new T.CircleGeometry(.41,26),0xffffff,0,0,-.02,0,0,0,1,1,1,M);for(const e of[-1,1])c.add(bend(new T.PlaneGeometry(.34,1.05,10,8),v=>{v.z+=.035*sin(v.x*38);v.x+=e*.05*(.5-v.y)}),hue,e*.55,.02,.07,0,0,0,1,1,1,M);const p=win.mesh(new T.MeshBasicMaterial({color:0x8090c0}));p.castShadow=p.receiveShadow=false;p.position.set(ox,0,Z);scene.add(p);panes.push(p)};
const put=(scene,ox,q,m)=>{const o=q.mesh(m);o.position.set(ox,0,Z);scene.add(o);if(m===glow)o.castShadow=false;return o};

function build(){made=true;const k=new Kit(true),st=new Kit(true),w=new Kit(true),g=new Kit(),c=new Kit(true);k.uv=.6;st.uv=.5;w.uv=.5;c.uv=.9;const side=(a,f,m)=>{const q=new Kit(true),l=new Kit();q.uv=.6;f(q,l);screens.push([a,put(scene,X,q,m)]);if(l.p.length)screens.push([a,put(scene,X,l,glow)])};
 const stairs=()=>{
 // the stairs, round the wall and over the kegs to a small door
 side(-2.3,(q,l)=>{const n=15,a0=-2.74,a1=-1.92,A=i=>a0+(a1-a0)*i/(n-1),y=i=>.21*(i+1);for(let i=0;i<n;i++){const a=A(i);q.add(box(.42,.08,1.25),shade(C.plank,.95+R()*.3),...pol(a,r-.78,y(i)-.04),0,a,0);q.add(box(.4,.17,.05),shade(C.wood,1.25),...pol(a,r-1.35,y(i)-.13),0,a,0);if(!(i%2))q.add(cyl(.022,.028,.9,7),shade(C.wood,1.5),...pol(a,r-1.36,y(i)+.42))}const p=[...Array(8)].map((_,i)=>new T.Vector3(...pol(A(i*2),r-1.36,y(i*2)+.88)));q.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),24,.04,7),shade(C.wood,1.6));
  for(const i of[3,7,11]){const a=A(i);q.add(cyl(.07,.09,y(i),8),shade(C.wood,1.2),...pol(a,r-1.3,y(i)/2-.05))}const[x,,z]=pol(-2.63,r-1.5);q.add(cyl(.06,.07,1.25,9),shade(C.wood,1.6),x,.62,z).add(ball(.1,12,8),shade(C.wood,1.8),x,1.28,z)});
 side(-1.76,(q,l)=>{q.add(new T.CylinderGeometry(.95,.85,.12,20),shade(C.plank,1.1),...pol(-1.76,r-.75,3.13));doorway(q,-1.72,r-.14,3.16,.86);l.add(lathe([[.03,0],[.1,.08],[.1,.17],[.03,.24]],10),C.glow,...pol(-1.52,r-.35,4.3))});
 };
 const z0=-r+.72,pit=o.pit||[0,.15,z0+.32,z0+.95];if(o.shell)o.shell({k,st,w,g,c,side,r,H,X,Z,R,PI,Kit,bend,box,cyl,cone,ball,lathe,shade,smooth,at,C,pol,inward,boards,oak,cup,candle,lantern,doorway,windowed,shelf,scene,cloth,stairs});else{
 boards(w,r,34,0x6b4e38);hollow(w,r,H,3.6);
 // roots that come down the walls and run out over the floor, and boughs across the ceiling
 for(const a of[.62,-.62,1.25,1.95,2.62,-1.02])side(a,q=>{const p=[[H+.4,r-.55],[H*.7,r-.2],[1.4,r-.12],[.35,r-.25],[.05,r-.75]].map(([y,l],i)=>new T.Vector3(...pol(a+sin(i*1.7+a)*.05,l,y)));q.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),22,.15,9),bark(1.25))});
 k.add(new T.TorusGeometry(r-.45,.13,8,72),shade(C.wood,1.25),0,H,0,PI/2);for(let i=0;i<7;i++){const a=i/7*2*PI+.2,p=[[r-.4,H],[r*.7,H+1.1],[r*.38,H+2.3],[.15,H+3.3]].map(([q,y])=>new T.Vector3(...pol(a+y*.03,q,y)));k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),14,.1,7),shade(C.wood,1.05))}
 // the hearth, with a bench-high ledge and a pot of something over the fire
 for(const e of[-1,1])for(let j=0;j<6;j++)st.add(bend(box(.52,.28,.9,3,2,3),v=>{v.x+=sin(v.y*9+j)*.014;v.z+=sin(v.x*11+j)*.014}),shade(C.stone,.85+R()*.4),e*(1.12+(j&1?.04:0)),.14+j*.28,z0,0,(R()-.5)*.06);
 for(let i=0;i<9;i++){const a=(i-4)*.18;st.add(box(.36,.4,.94),shade(C.stone,.85+R()*.4),sin(a)*2.15,1.72+cos(a)*2-2+.02,z0,0,0,-a)}st.add(bend(box(2.8,3.4,.86,8,12,3),v=>{const q=v.y/3.4+.5;v.x*=1-.45*q;v.z=v.z*(1-.3*q)-.1*q;v.x+=sin(v.y*7)*.02}),(x,y,z)=>new T.Color(C.stone).multiplyScalar(.75+.3*Math.abs(sin(y*8+sin(x*5)))),0,3.75,z0-.08);
 st.add(box(1.8,1.75,.08),0x15110f,0,.86,z0-.34).add(box(3.1,.15,1.5),shade(C.stone,.95),0,.03,z0+.4);for(let i=0;i<11;i++)st.add(bend(ball(.15,9,7),v=>{v.y*=.7}),shade(C.dstone,.9+R()*.4),(i-5)*.25,.16,z0+.95+sin(i*2)*.03);
 k.add(box(3.0,.14,.46),shade(C.wood,1.5),0,2.12,z0+.5);for(const x of[-1.15,.2,1.2])candle(k,g,x,2.19,z0+.5);for(let i=0;i<4;i++)cup(k,-.75+i*.16,2.19,z0+.5);k.add(lathe([[.1,0],[.16,.1],[.1,.26],[.07,.3]],16),0x5f7a80,.62,2.19,z0+.48);
 k.add(cyl(.018,.018,1.7,6),0x22242a,0,1.5,z0+.2,0,0,PI/2).add(cyl(.01,.01,.42,5),0x22242a,0,1.28,z0+.2).add(lathe([[.03,0],[.24,.06],[.3,.22],[.24,.37],[.26,.4]],20),0x2a2c33,0,.68,z0+.2);for(const[x,a]of[[-.2,.5],[.2,-.45],[0,.05]])k.add(cyl(.08,.09,.95,9),0x3a2a22,x,.22,z0+.28,PI/2,a,0);W.logs(k,2.15,0,z0+.35,.35,4,.62);
 // the bar: a long slab of the tree's own wood, a rail for the feet, and mugs waiting
 {const x=-4,z=-.4;k.add(bend(box(.88,.11,4.75,4,1,20),v=>{v.x+=.05*sin(v.z*1.9)+(v.x>0?.03*sin(v.z*5):0)}),oak(0x8a6244),x,.95,z);for(let i=0;i<13;i++)k.add(box(.06,.88,.33),shade(0x6a4a34,.85+R()*.3),x+.28,.46,z-2.13+i*.355);for(const e of[-1,1])k.add(box(.66,.88,.07),shade(0x6a4a34,1),x,.46,z+e*2.27);k.add(cyl(.022,.022,4.5,8),0xa88a4a,x+.52,.22,z,PI/2);for(let i=0;i<4;i++)k.add(cyl(.016,.016,.24,6),0xa88a4a,x+.42,.22,z-1.9+i*1.27,0,0,PI/2);
  [[-.1,-2],[.12,-1.6],[.15,-.55],[-.05,1.2],[.1,1.62],[-.18,1.35],[-.2,-.9]].forEach(([a,b])=>cup(k,x+a,1.005,z+b));k.add(lathe([[.1,0],[.13,.1],[.11,.24],[.06,.32],[.07,.36]],16),0x7a8f8a,x-.12,1.005,z+.3).add(bend(ball(.16,14,10),v=>{v.y*=.6}),0xb98548,x+.05,1.08,z+.75).add(box(.4,.03,.3),shade(C.plank,1.2),x+.05,1.02,z+.75);candle(k,g,x+.1,1.005,z-1.05);candle(k,g,x-.05,1.005,z+2.05)}
 // behind it, kegs on their sides, and shelves up the wall
 side(-PI/2,(q,l)=>{const x=-6.52;for(let i=0;i<4;i++){const z=-2.2+i*1.02;q.add(bend(new T.CylinderGeometry(.42,.42,.86,20,8),v=>{const s=1.16-.75*v.y*v.y;v.x*=s;v.z*=s}),(X,Y,Z)=>new T.Color(0x7a5236).multiplyScalar(.8+.25*Math.abs(sin(Math.atan2(X,Z)*9))),x,.66,z,0,0,PI/2);for(const e of[-.3,-.02,.28])q.add(new T.TorusGeometry(.475-.05*Math.abs(e)*3,.018,6,26),0x3a3d44,x+e,.66,z,0,PI/2);q.add(cyl(.02,.02,.14,8),0xb08d45,x+.5,.45,z,0,0,PI/2).add(cyl(.012,.016,.09,6),0xb08d45,x+.54,.5,z)}q.add(box(.9,.14,4.3),shade(C.wood,1.3),x,.14,-.66);
  for(const y of[1.42,1.94]){q.add(box(.36,.05,4.2),shade(C.plank,1.25),x-.12,y,-.6);for(let i=0;i<13;i++){const z=-2.45+i*.31,h=[0x6a9a72,0xa85a4a,0xc89a4a,0x5a7a9a,0x8a5a8a][(i*3+(y>1.5?1:0))%5];if(y>1.5?i%4===3:i%5===2)cup(q,x-.1,y+.03,z);else q.add(lathe([[.05,0],[.06,.1],[.055,.17],[.02,.23],[.022,.29]],12),shade(h,.8+R()*.3),x-.1,y+.03,z)}}});
 stairs();
 }
 // tables and chairs
 for(const n in TABLES)table(k,...TABLES[n]);for(const s of ALL)chair(k,s.x,s.z,s.f,s);
 {const[x,z,w]=TABLES.dice;candle(k,g,x-.1,.77,z-.05);cup(k,x-.55,.77,z+.25);cup(k,x+.5,.77,z-.3);cup(k,x-.05,.77,z-.62);for(let i=0;i<9;i++)k.add(cyl(.024,.024,.008,10),0xd9a948,x+.18+sin(i*2.4)*.05*(i%3),.775+.008*(i/3|0),z-.18+cos(i*2.4)*.05*(i%3));
  const face=new Kit();for(let i=0;i<3;i++){const d=new Kit();d.add(box(.055,.055,.055),0xf0e6cc);for(const[u,v]of[[0,0],[.014,.014],[-.014,-.014]])d.add(cyl(.0055,.0055,.002,7),0x2a1a18,u,.0282,v).add(cyl(.0055,.0055,.002,7),0x2a1a18,u,v,.0282,PI/2).add(cyl(.0055,.0055,.002,7),0x2a1a18,.0282,u,v,0,0,PI/2);const m=d.mesh();scene.add(m);dice.push({m,x:0,z:0,a:R()*6,t:1})}dice.forEach((d,i)=>d.m.position.set(X+x+.1*i,.8,Z+z+.2))}
 {const[x,z]=TABLES.cards;candle(k,g,x+.05,.77,z-.05);cup(k,x+.45,.77,z+.28);cup(k,x-.5,.77,z-.1);for(let i=0;i<9;i++)k.add(box(.062,.003,.09),[0xe8dcc0,0xe0d0b0,0x8a3f4a][i%3],x+.14+sin(i*2.1)*.13,.773+i*.002,z+.2+cos(i*3.1)*.1,0,i*1.3)}
 {const[x,z]=TABLES.board;for(let i=0;i<6;i++)for(let j=0;j<6;j++)k.add(box(.075,.02,.075),(i+j)%2?0x3a2a24:0xc9a878,x-.19+i*.076,.782,z-.19+j*.076);for(let i=0;i<9;i++){k.add(cone(.022,.06,10),0x7a2f38,x-.19+(i%2)*.076,.82,z-.19+(i*2%6)*.076+(i>5?.076:0)).add(cone(.022,.06,10),0xe8dcc0,x+.19-(i%2)*.076,.82,z+.19-(i*2%6)*.076-(i>5?.076:0))}cup(k,x+.1,.77,z-.44);cup(k,x-.15,.77,z+.44)}
 {const[x,z]=TABLES.drink;candle(k,g,x,.77,z);k.add(lathe([[.05,0],[.14,.04],[.17,.09]],18),0xa8785a,x-.3,.77,z+.2).add(lathe([[.05,0],[.14,.04],[.17,.09]],18),0x8a7a5a,x+.3,.77,z-.2).add(bend(ball(.13,14,10),v=>{v.y*=.6}),0xb98548,x+.15,.83,z+.3).add(lathe([[.08,0],[.11,.1],[.09,.22],[.05,.28],[.06,.31]],16),0x7a4a3c,x-.12,.77,z-.25)}
 if(!o.shell){
 // barrels, sacks and a rack of coats in the corners
 W.barrel(k,4.05,0,-5.2,.95);W.barrel(k,4.75,0,-4.95,.85);W.barrel(k,4.35,.92,-5.1,.6);W.crate(k,5.9,0,-3.95,.62,.4,0x9a7a4a);k.add(bend(ball(.34,14,10),v=>{v.y*=.8}),0xa89468,5.85,.88,-3.95);
 side(.45,(q)=>{const M=at(...pol(.45,r-.22),.45+PI);q.add(box(1.5,.1,.07),shade(C.plank,1.2),0,1.75,0,0,0,0,1,1,1,M);[0x4a5a6a,0x6a3f3a,0x5a5a3a].forEach((col,i)=>{q.add(cyl(.014,.014,.12,6),0x9a8045,-.5+i*.5,1.75,.08,PI/2,0,0,1,1,1,M).add(bend(lathe([[.05,0],[.17,-.12],[.2,-.6],[.24,-.95]],18,{folds:.12}),v=>{v.z*=.5}),col,-.5+i*.5,1.72,.13,0,.2*i,0,1,1,1,M)})});
 }
 side(0,q=>doorway(q,0,r-.12,0,1.12));const WIN=o.windows||[1.6,-.8,.95];for(const a of WIN)side(a,(q,l)=>windowed(q,q,scene,X,a,r,1.95,o.drape||0x7a4450));panes.forEach((p,i)=>screens.push([WIN[i],p]));
 if(!o.shell)for(const[a,y,q]of[[2.3,2.6,.72],[2.15,1.75,.45],[1.25,2.9,.6],[-1.05,3.0,.66],[.45,3.1,.6],[-.45,2.7,.5]])side(a,(k,g)=>shelf(k,g,a,y,q,r));
 for(const[x,y,z,l]of o.lights||[[1.9,3.2,-.9,1.8],[-.3,3.5,.9,2],[3.6,3.2,2.6,1.6],[-3.9,2.7,-1.5,2.2],[-3.9,2.7,.8,2.2]]){const q=new Kit(true),o=new Kit();lantern(q,o,x,y,z,l);hung.push({x:X+x,y,z:Z+z,l:[put(scene,X,q),put(scene,X,o,glow)]})}
 // rugs by the fire and the door
 for(const[x,z,q,f]of o.rugs||[[0,-3.9,1.15,.72],[0,5.5,.95,.7]])for(const[u,col]of[[1,0x5a3038],[.93,0xc09a5a],[.84,0x3f5468],[.6,0xb98548],[.5,0x7a3f48]])c.add(new T.CircleGeometry(q*u,44).rotateX(-PI/2),col,x,.012+(1-u)*.012,z,0,0,0,1,1,f);
 put(scene,X,k);put(scene,X,st,near(masonry));put(scene,X,c,cloth);put(scene,X,g,glow);put(scene,X,w,near(soft)).castShadow=false;
 {const f=Fire.make({roof:1,wide:1.6});f.position.set(X+pit[0],pit[1],Z+pit[2]);scene.add(f)}
 fire=new T.SpotLight(0xff9448,2.2,19,1.3,.8,1);fire.position.set(X+pit[0],1.3,Z+pit[3]);fire.target.position.set(X+(o.throws||0),.7,Z+1);fire.castShadow=true;fire.shadow.mapSize.set(1024,1024);fire.shadow.bias=-.002;fire.shadow.radius=3;fire.shadow.camera.near=.3;scene.add(fire,fire.target);
 for(const[x,y,z,i,d,col]of o.lamps||[[1.6,2.3,.3,.95,9.5,0xffb868],[-4.3,2.2,-.3,.85,7,0xffb060],[4.3,2.2,1.6,.55,6.5,0xffa860],[0,2.4,4.6,.35,6,0xffa860]]){const l=new T.PointLight(col,i,d,1.4);l.position.set(X+x,y,Z+z);l.userData.i=i;scene.add(l);lamps.push(l)}
 hemi=new T.HemisphereLight(0xb08a78,0x4a3038,.55);scene.add(hemi);W.fires.push({x:X+pit[0],z:Z+pit[2]});upstairs()}

// ---- the room to rent: small, crooked and warm, with one bed, one window and one low beam
function upstairs(){const k=new Kit(true),w=new Kit(true),g=new Kit(),c=new Kit(true);k.uv=.6;w.uv=.5;c.uv=.9;const n0=panes.length,side=(a,f,m)=>{const q=new Kit(true),l=new Kit();q.uv=.6;f(q,l);screens2.push([a,put(scene2,X2,q,m)]);if(l.p.length)screens2.push([a,put(scene2,X2,l,glow)])};
 boards(w,r2,16,0x745440);hollow(w,r2,H2,1.5);
 {const p=[-1,-.4,.3,1].map((u,i)=>new T.Vector3(u*(r2-.1),2.12+.1*sin(i*2),-.95+.12*sin(i*3)));k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),16,.11,9),shade(C.wood,1.3))}for(const a of[.75,-.75,2.0,-2.35])side(a,q=>{const p=[[H2+.2,r2-.3],[1.4,r2-.1],[.3,r2-.12],[.03,r2-.4]].map(([y,l],i)=>new T.Vector3(...pol(a+sin(i*2+a)*.06,l,y)));q.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),16,.09,8),bark(1.25))});
 const x=-1.75,z=-.6;for(const[a,b]of[[-.52,-1.05],[.52,-1.05],[-.52,1.05],[.52,1.05]])k.add(bend(cyl(.05,.065,b<0?1.3:.74,9),v=>{v.x+=.02*sin(v.y*7)}),shade(C.wood,1.45),x+a,b<0?.64:.37,z+b).add(ball(.07,10,8),shade(C.wood,1.8),x+a,b<0?1.33:.78,z+b);
 k.add(bend(box(1.02,.62,.07,10,4,1),v=>{if(v.y>0)v.y+=.12*(1-(v.x*2)**2)}),shade(C.plank,1.15),x,.82,z-1.05).add(box(1.02,.24,.07),shade(C.plank,1.1),x,.42,z+1.05);for(const e of[-1,1])k.add(box(.07,.2,2.05),shade(C.plank,1.1),x+e*.52,.34,z);c.add(bend(box(.98,.24,2,8,3,14),v=>{v.y+=.02*sin(v.x*7)*sin(v.z*5)}),0xd8cdb0,x,.46,z);c.add(bend(ball(1,20,14),v=>v.set(v.x*.36,v.y*.1+.03*(1-v.x*v.x)*(1-v.z*v.z),v.z*.2)),0xefe8d6,x,.66,z-.74);
 {const q=new Kit(true);q.add(bend(new T.PlaneGeometry(1.42,1.42,30,24).rotateX(-PI/2),v=>{const u=Math.max(0,Math.abs(v.x)-.5);v.y=-u*1.5+.025*sin(v.x*9+v.z*4)+.02*sin(v.z*11);if(u)v.x=Math.sign(v.x)*(.5+u*.22)+sin(v.z*12)*.02*u*4}),(X,Y,Z)=>{const j=Math.floor((Z+.8)*7);return new T.Color([0x3f5a72,0x8a4a58,0x3f5a72,0xc9a868][(j+8)%4]).multiplyScalar(.82+.22*Math.abs(sin(X*60)*sin(Z*60)))},x,.62,z+.24);quilt=q.mesh(cloth);quilt.castShadow=false;quilt.userData.c=[x,0,z];quilt.position.set(X2,0,Z);scene2.add(quilt)}
 // by the bed: a stool with a candle. Under the window: a washstand. By the wall: a trunk
 k.add(new T.CylinderGeometry(.24,.22,.06,18),oak(),-1.72,.5,1.05);for(let i=0;i<3;i++){const b=i*2.1;k.add(cyl(.024,.032,.5,7),shade(C.wood,1.5),-1.72+sin(b)*.13,.25,1.05+cos(b)*.13,.16*cos(b),0,-.16*sin(b))}candle(k,g,-1.76,.53,1.02);cup(k,-1.62,.53,1.16);
 {const M=at(1.55,0,-1.95,-.62);k.add(box(1.05,.06,.5),oak(0x8a6244),0,.78,0,0,0,0,1,1,1,M);for(const a of[-.45,.45])for(const b of[-.18,.18])k.add(cyl(.025,.035,.78,7),shade(C.wood,1.5),a,.39,b,0,0,0,1,1,1,M);k.add(box(.95,.04,.42),shade(C.plank,1),0,.25,0,0,0,0,1,1,1,M);k.add(lathe([[.06,0],[.2,.05],[.24,.13],[.23,.135],[.18,.06]],22),0xcfd4d0,-.14,.81,.02,0,0,0,1,1,1,M).add(new T.CircleGeometry(.2,20).rotateX(-PI/2),0x5f9ac0,-.14,.9,.02,0,0,0,1,1,1,M).add(lathe([[.06,0],[.1,.08],[.08,.2],[.05,.25],[.065,.29]],16),0xcfd4d0,.32,.81,.02,0,0,0,1,1,1,M);c.add(bend(box(.3,.07,.22,6,2,4),v=>v),0xd8cdb0,-.2,.3,0,0,0,0,1,1,1,M).add(bend(box(.28,.06,.2,6,2,4),v=>v),0x8a4a58,-.18,.37,0,0,0,0,1,1,1,M)}
 {const M=at(2.12,0,.9,-PI/2-.1);k.add(box(.9,.4,.5),oak(0x6a4a30),0,.22,0,0,0,0,1,1,1,M).add(box(.76,.01,.38),0x1a1410,0,.423,0,0,0,0,1,1,1,M);for(const e of[-.3,.3])k.add(box(.06,.42,.53),0x3a3d44,e,.22,0,0,0,0,1,1,1,M);
  // the lid is a piece of its own, hinged along the back
  const l=new Kit(true);l.uv=.6;l.add(bend(new T.CylinderGeometry(.25,.25,.9,16,1,false,0,PI).rotateZ(PI/2),v=>{v.y*=.6}),oak(0x74502f),0,0,.25);for(const e of[-.3,.3])l.add(new T.TorusGeometry(.254,.02,6,16,PI).rotateY(PI/2),0x3a3d44,e,0,.25,0,0,0,1,.62,1);l.add(box(.1,.13,.04),0xb08d45,0,-.03,.52);
  lid=l.mesh();lid.position.set(0,.425,-.25);const hinge=new T.Group();hinge.position.set(X2+2.12,0,Z+.9);hinge.rotation.y=-PI/2-.1;hinge.add(lid);scene2.add(hinge)}
 for(const[u,col]of[[1,0x3a2c38],[.9,0x8a7044],[.8,0x6a3642],[.5,0x2f4658],[.38,0x8a7044]])c.add(new T.CircleGeometry(.95*u,40).rotateX(-PI/2),col,.25,.012+(1-u)*.012,.35);
 side(PI-.45,q=>windowed(q,q,scene2,X2,PI-.45,r2,1.5,0x3f5a72));side(PI/2-.1,q=>windowed(q,q,scene2,X2,PI/2-.1,r2,1.5,0x3f5a72));panes.slice(n0).forEach((p,i)=>screens2.push([[PI-.45,PI/2-.1][i],p]));side(0,q=>doorway(q,0,r2-.1,0,.98));
 side(-.55,q=>{const M=at(...pol(-.55,r2-.16),-.55+PI);q.add(box(.8,.09,.06),shade(C.plank,1.2),0,1.6,0,0,0,0,1,1,1,M).add(bend(lathe([[.05,0],[.17,-.12],[.2,-.6],[.24,-.95]],18,{folds:.12}),v=>{v.z*=.5}),0x5a5a3a,-.2,1.58,.12,0,.2,0,1,1,1,M)});
 for(const[a,y,q]of[[-2.75,1.75,.42],[2.05,1.8,.36],[-1.2,1.95,.3]])side(a,(k,g)=>shelf(k,g,a,y,q,r2));lantern(k,g,.6,1.75,.1,1.2);
 put(scene2,X2,k);put(scene2,X2,c,cloth);put(scene2,X2,g,glow);put(scene2,X2,w,near(soft)).castShadow=false;
 lamp2=new T.SpotLight(0xffb060,1,9,1.45,.9,.8);lamp2.position.set(X2+1.1,2.6,Z+1.1);lamp2.target.position.set(X2-.5,0,Z-.3);lamp2.castShadow=true;lamp2.shadow.mapSize.set(1024,1024);lamp2.shadow.bias=-.002;lamp2.shadow.radius=3;lamp2.shadow.camera.near=.2;const p=new T.PointLight(0xffa850,.6,5,1.5);p.position.set(X2-1.7,1.0,Z+.95);const p2=new T.PointLight(0xffb868,.6,7,1.4);p2.position.set(X2+.6,1.6,Z);day2=new T.DirectionalLight(0xbfd0ff,.3);day2.position.set(X2+3,4,Z-5);day2.target.position.set(X2,0,Z);hemi2=new T.HemisphereLight(0xb08a78,0x4a3038,.6);scene2.add(lamp2,lamp2.target,p,p2,day2,day2.target,hemi2)}

// ---- the people. A guest is on the way (to), inside (in) or leaving (out)
const life=()=>h.life(),towns=()=>life().folk.filter(f=>!f.child&&!f.watch&&(f.town||0)===(o.town||0)&&!f.away&&!f.ride&&!f.place&&!f.busy&&!f.bed&&(f.guest||!h.busy(f))),guests=()=>life().folk.filter(f=>f.guest&&f.guest.of===me),watched=()=>on==='tap';
const inSeat=s=>guests().find(f=>f.guest.seat===s),pace=v=>v||1.35;
function want(){if(o.want)return Math.min(SEATS.length-1,o.want());const q=h.hour(),n=q<1.6?2:q<5.5?0:q<8?3:q<11?6:q<14?10:q<17?8:q<21?13:q<22.5?9:q<23.5?5:3;return Math.min(SEATS.length-1,n+(n>4&&h.rain()?2:0))}
const spare=()=>SEATS.find(s=>!inSeat(s)&&!(self&&self.seat===s));
const behind=s=>({x:X+s.x-sin(s.f)*.55,z:Z+s.z-cos(s.f)*.55});
// a way across the room to a chair, ending in it
function toSeat(f){const s=f.guest.seat,b=behind(s);f.path=[...h.find(b.x,b.z,.2,f.x,f.z),{x:X+s.x,z:Z+s.z}]}
function indoors(f){const s=f.guest.seat;f.guest.st='in';scene.add(f.m.root);f.path=[];f.m.hand&&W.held(f.m.hand);f.m.off&&f.off&&W.held(f.m.off);
 if(watched()){f.x=X+(R()-.5)*.4;f.z=Z+r-.75;f.face=PI;if(s)toSeat(f);h.sfx.door&&quietDoor()}else{f.x=X+(s?s.x:-1);f.z=Z+(s?s.z:1.2);f.face=s?s.f:0}}
function outdoors(f){W.scene.add(f.m.root);f.x=DOOR.x;f.z=DOOR.z;f.face=DOOR.face;f.guest=null;f.hidden=false;f.at=undefined;const j=f.jobs[f.ji]||f.jobs[0];W.held(f.m.hand,j[5]||f.held||undefined);f.wait=6+R()*8;f.path=h.find(j[0],j[1],.05,f.x,f.z)}
function invite(f,now){const s=f.serve?null:spare();if(!s&&!f.serve)return false;f.guest={of:me,st:'to',seat:s,stay:60+R()*150,t:0,step:0};if(now)indoors(f);else f.path=h.find(DOOR.x,DOOR.z,.3,f.x,f.z);return true}
function quietDoor(){h.snd(120,.3,'sine',.05,62);h.snd(230,.09,'sawtooth',.012,190)}
// called for each of the townsfolk in turn, by life.js. True: this one is being looked after here
function visit(f,dt,talk){const g=f.guest;if(!g||g.of!==me)return false;g.t+=dt;const p=h.hero();
 if(g.st==='to'){const far=Math.hypot(f.x-p.x,f.z-p.z);f.m.root.visible=far<80;const mv=!talk&&life().walk(f,dt,1.7);if(!f.path.length&&!talk){if(Math.hypot(f.x-DOOR.x,f.z-DOOR.z)<1.3||g.step++>3||far>80){if(far<11)quietDoor();indoors(f);return true}f.path=h.find(DOOR.x,DOOR.z,.3,f.x,f.z)}f.t+=dt;if(far<80)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'',look:far<4.5?p:null});return true}
 f.hidden=!watched();if(f.hidden){f.path=[];const s=g.seat;if(g.st==='out'){outdoors(f);return true}if(s){f.x=X+s.x;f.z=Z+s.z}return true}
 f.m.root.visible=true;f.t+=dt;const s=g.seat;if(f.serve)return waits(f,g,dt,talk,p),true;
 let mv=false;if(!talk||!f.sat){if(f.path.length){mv=life().walk(f,dt,1.3);f.sat=false}else if(g.st==='out'){outdoors(f);return true}else if(Math.hypot(f.x-X-s.x,f.z-Z-s.z)>.2)toSeat(f);else f.sat=true}
 if(!f.sat||mv){h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':''});return true}
 f.x=X+s.x;f.z=Z+s.z;f.face=s.f;const o={t:f.t,tt:f.t,sd:f.sd??=R()*6,up:s.up,go:-1,near:true,turn:9};let act='tipple';const mates=guests().filter(q=>q.sat&&q.guest.seat&&q.guest.seat.t===s.t).length+(self&&self.seat&&self.seat.t===s.t?1:0);
 if(talk){act='gab';o.look=p}else if(s.t==='fire')act='sit';else if(s.t==='dice'&&mates>1){act='dicing';o.go=turnOf('dice',s.n);o.cheer=table1.cheer===s.n?pulse(0,.4,1.6,2.4,t-table1.at):0}else if(s.t==='cards'&&mates>1){act='cards';o.go=turnOf('cards',s.n)}else if(s.t==='board'&&mates>1){act='pieces';o.go=turnOf('board',s.n)}
 const tool=act==='tipple'?'mug':act==='cards'?'':'',fan=act==='cards';if((f.m.tool?f.m.tool.userData.name:'')!==tool)W.held(f.m.hand,tool||undefined);if((f.m.off.children.length>0)!==fan)W.held(f.m.off,fan?'cards':undefined);
 h.pose(f.m,f.x,f.z,f.face,dt,{act,...o});return true}
// Dilly goes from table to table
const ROUND=o.ROUND||[[-3.35,2.75,-2.3],[-.55,2.35,-.8],[.5,.35,2.2],[3.25,.75,2.6],[2.35,4.1,2.2],[-.6,.3,1.9],[.1,-3.6,3.1]];
function waits(f,g,dt,talk,p){if(f.serve==='bar'){if(f.m.tool)W.held(f.m.hand);if(!talk&&f.path.length)life().walk(f,dt,1.3);else if(Math.hypot(f.x-POST.x,f.z-POST.z)>.3&&!talk)f.path=h.find(POST.x,POST.z,.1,f.x,f.z);else f.face=POST.ry;const on=!f.path.length;h.pose(f.m,f.x,f.z,f.face,dt,{act:talk?'chat':on?'wipe':'',t:f.t,look:talk?p:null});return}
 if((f.m.tool?f.m.tool.userData.name:'')!=='tray')W.held(f.m.hand,'tray');if(!talk){if(f.path.length){if(life().walk(f,dt,1.25)){h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t});g.at=f.t;return}}else if(f.t-(g.at||0)>4.6){g.i=((g.i||0)+1)%ROUND.length;g.at=f.t;const q=ROUND[g.i];f.path=h.find(X+q[0],Z+q[1],.1,f.x,f.z)}else if(g.i!==undefined)f.face=ROUND[g.i][2]}
 h.pose(f.m,f.x,f.z,f.face,dt,{act:talk?'chat':f.path.length?'':'serve',t:talk?f.t:Math.max(0,f.t-(g.at||0)),look:talk?p:null})}

// whose turn it is at each table, and how far through it they are. Only people who are sitting there take one
const game={dice:{n:0,t:0,len:3.2,gap:.9},cards:{n:0,t:0,len:2.6,gap:.8},board:{n:0,t:0,len:2.4,gap:3.4}},table1={cheer:-1,at:-9};
const seats=k=>guests().filter(f=>f.sat&&f.guest.seat&&f.guest.seat.t===k).map(f=>f.guest.seat.n).sort();
const turnOf=(k,n)=>self&&self.game&&k==='dice'?self.other===n?self.og:-1:game[k].n===n?Math.min(1,game[k].t/game[k].len):-1;
const loud=(x,z)=>{const p=h.hero();return Math.max(0,1-Math.hypot(p.x-X-x,p.z-Z-z)/9)};
const clack=(n,v)=>{if(v>0)for(let i=0;i<n;i++)setTimeout(()=>h.snd(1500+R()*900,.03,'triangle',v*(.5+R()*.5),900),i*(38+R()*35))};
function throwDice(n,vals){const[x,z]=TABLES.dice,s=D[n],fx=X+s.x,fz=Z+s.z;dice.forEach((d,i)=>{d.t=0;d.fx=fx+sin(s.f)*.62;d.fz=fz+cos(s.f)*.62;d.x=X+x+.05+(R()-.5)*.36;d.z=Z+z+.12+(i-1)*.12+(R()-.5)*.05;d.a=R()*6});clack(7,.055*loud(x,z))}
function play(dt){for(const k in game){const q=game[k],l=seats(k),was=q.t;if(self&&self.game&&k==='dice')continue;if(l.length<2)continue;q.t+=dt;if(k==='dice'&&was<q.len*.58&&q.t>=q.len*.58)throwDice(q.n);if(k==='dice'&&q.t<q.len*.55&&R()<dt*9)clack(1,.03*loud(...TABLES.dice));if(k==='board'&&was<q.len*.62&&q.t>=q.len*.62)h.snd(620,.05,'triangle',.035*loud(...TABLES.board),420);
  if(q.t>q.len+q.gap){if(k==='dice'&&R()<.3){table1.cheer=q.n;table1.at=t}q.t=0;q.n=l[(l.indexOf(q.n)+1)%l.length]}}
 for(const d of dice)if(d.t<1){d.t=Math.min(1,d.t+dt*1.9);const e=1-(1-d.t)**2,b=Math.abs(sin(d.t*PI*2.5))*(1-d.t)*.16;d.m.position.set(mix(d.fx,d.x,e),.799+b,mix(d.fz,d.z,e));d.m.rotation.set((1-d.t)*9,d.a+(1-d.t)*5,(1-d.t)*7);if(d.t===1)d.m.rotation.set(0,d.a,0)}}
let clink=3;function sounds(dt){if((clink-=dt)<0){clink=1.6+R()*4.5;const l=guests().filter(f=>f.sat);if(!l.length)return;const f=l[R()*l.length|0],v=loud(f.x-X,f.z-Z);R()<.6?h.snd(1700+R()*700,.09,'triangle',.028*v,1500):h.snd(150+R()*50,.12,'sine',.05*v,80)}}

// ---- who ought to be here. One comes or goes at a time
let next=2;function tend(dt){if(o.open&&!o.open())return;const l=towns();for(const d of l)if(d.serve&&!d.guest)invite(d,true);if((next-=dt)>0)return;next=3+R()*5;const g=l.filter(f=>f.guest&&!f.serve&&f.guest.st!=='out'),n=want(),busy=h.talking();
 const ask=()=>{const c=l.filter(f=>!f.guest&&!f.serve&&!h.due(f)&&f!==busy&&!(f.wait>200)&&!(f.home>t)&&!(f.down>0)&&!(f.flee>0)).sort((a,b)=>(b.regular||0)-(a.regular||0)||R()-.5)[0];if(c)invite(c)},go=()=>{const c=g.filter(f=>f.guest.st==='in'&&f!==busy&&f.sat!==false).sort((a,b)=>b.guest.t-b.guest.stay-a.guest.t+a.guest.stay)[0];if(c)leaves(c)};
 const tired=g.find(f=>f.guest.st==='in'&&f!==busy&&(h.due(f)||h.busy(f)));if(tired)leaves(tired);else if(g.length<n)ask();else if(g.length>n)go();else if(R()<.25&&g.some(f=>f.guest.t>f.guest.stay))go()}
function leaves(f){const s=f.guest.seat;f.home=t+70;f.sat=false;f.guest.st='out';W.held(f.m.hand);W.held(f.m.off);if(watched()){const b=behind(s);f.path=[b,...h.find(X,Z+r-.75,.2,b.x,b.z)]}}
// everybody in their places at once: at the start, after loading and after a sleep
function empty(){for(const f of guests()){if(f.guest.st!=='to')outdoors(f);f.guest=null}}
function settle(){empty();if(o.open&&!o.open())return;const l=towns().filter(f=>!f.serve&&!h.due(f)).sort((a,b)=>(b.regular||0)-(a.regular||0)||R()-.5),n=want();for(const f of l.slice(0,n))invite(f,true);for(const f of guests()){f.sat=!!f.guest.seat;f.guest.t=R()*60}for(const d of towns())if(d.serve)invite(d,true);
 const m=maren();if(m&&!m.away0)m.away0={x:m.x,z:m.z,ry:m.ry};if(m)stand(m,atBar())}

// ---- Maren sweeps the step by day and keeps the bar in the evening. If you go in while she is out, she comes in after you
const maren=()=>o.town?null:h.npcs().find(n=>n.id==='maren'),POST=o.POST?{x:X+o.POST[0],z:Z+o.POST[1],ry:o.POST[2]}:{x:X-5.15,z:Z-.45,ry:PI/2},atBar=()=>{const q=h.hour();return !!on||q<7||q>=17||h.rain()};
let came=0;function stand(m,inn){m.path=null;m.going=0;const p=inn?POST:m.away0;m.inn=!!inn;(inn?scene:W.scene).add(m.m.root);m.x=p.x;m.z=p.z;m.ry=m.face=p.ry;m.work=inn?'wipe':'sweep';W.held(m.m.hand,inn?undefined:'broom')}
function keeper(dt){const m=maren(),p=h.hero();if(!m||!m.away0||m.down>0||m.fall>0||m.sore>0)return;const should=atBar();
 if(m.path){if(h.talking()===m)return;m.met=0;if(life().walk(m,dt,1.7)||m.path.length){m.ry=m.face;m.work='';return}m.path=null;if(m.going==='in'){m.going=0;m.inn=true;scene.add(m.m.root);W.held(m.m.hand);if(watched()){quietDoor();m.x=X;m.z=Z+r-.75;m.path=h.find(POST.x,POST.z,.1,m.x,m.z);m.going='bar'}else stand(m,true)}else stand(m,m.going!=='out');return}
 if(m.inn===should||h.talking()===m)return;const far=Math.hypot(p.x-DOOR.x,p.z-DOOR.z);
 if(should){if(on==='tap'){if((came+=dt)>1.6){came=0;m.inn=true;scene.add(m.m.root);W.held(m.m.hand);quietDoor();m.x=X;m.z=Z+r-.75;m.path=h.find(POST.x,POST.z,.1,m.x,m.z);m.going='bar'}}else if(far>60||on)stand(m,true);else{W.held(m.m.hand);m.path=h.find(DOOR.x,DOOR.z,.3,m.x,m.z);m.going='in'}}
 else if(far>9||far>60){if(far>60)return stand(m,false);m.inn=false;W.scene.add(m.m.root);m.x=DOOR.x;m.z=DOOR.z;W.held(m.m.hand,'broom');m.path=[{x:m.away0.x,z:m.away0.z}];m.going='out'}}

// ---- you
const LIST={tap:()=>[out,stairs,...SIT.filter(e=>!inSeat(e.seat)&&!(self&&self.seat===e.seat)&&(e.kind!=='dicing'||seats('dice').length>1))],room:()=>[down,bed,coffer]};
function enter(hero,to,from){if(!made)build();const was=on;on=to;since=0;came=0;const s=to==='tap'?scene:scene2;Object.assign(room,{on:true,scene:s,free:to==='tap'?free:free2,X:to==='tap'?X:X2,Z});s.add(hero.root);s.updateMatrixWorld(true);self=null;
 if(to==='tap'&&!was)for(const f of guests())if(f.guest.st==='in'&&f.guest.seat)f.sat=true;return to==='room'?{x:X2,z:Z+r2-1.0,face:PI}:from==='room'?{x:X+foot[0]+.4,z:Z+foot[1]+.5,face:.6}:{x:X,z:Z+r-1.5,face:PI}}
function leave(hero){on='';room.on=false;self=null;shut();W.scene.add(hero.root)}
function sit(e){self={seat:e.seat,up:e.seat.up,go:-1,mug:mugs?40:0};if(mugs){mugs--;}return{x:X+e.seat.x,z:Z+e.seat.z,face:e.seat.f}}
let mugs=0;const seen={};
// getting up: back to a clear bit of floor behind the chair
function rise(){if(!self)return null;const s=self.seat;self=null;for(let d=.5;d<1.6;d+=.15)for(const a of[PI,PI-.6,PI+.6,PI-1.2,PI+1.2,PI/2,-PI/2]){const x=X+s.x+sin(s.f+a)*d,z=Z+s.z+cos(s.f+a)*d;if(free(x,z))return{x,z}}return{x:X,z:Z+1}}

// ---- the dice game. Three dice each; keep what you like and throw the rest once more. Three alike beat a pair, a pair beats the rest
const box2=document.createElement('div');box2.id='dice';box2.className='p';box2.hidden=true;document.body.append(box2);
const css=document.createElement('style');css.textContent=`body.dicing #log{display:none}#dice{position:fixed;left:12px;bottom:12px;width:min(380px,calc(100vw - 24px));padding:14px 18px;z-index:6;text-align:center}#dice[hidden]{display:none}#dice h2{margin:0 0 4px;font-size:21px;color:#ffc58c}#dice p{margin:4px 0 10px;min-height:1.4em}#dice .who{display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:center;text-align:left;margin:4px 0}#dice .set{display:flex;gap:6px}#dice .die{width:34px;height:34px;padding:0;border-radius:7px;border:2px solid #0000;background:#efe5cc;display:block}#dice .die svg{width:100%;height:100%;display:block}#dice .die.off{background:#5a5048;opacity:.55}#dice .mine .die{width:50px;height:50px}#dice button.die{cursor:pointer}#dice button.die[aria-pressed=true]{border-color:#ffc766;box-shadow:0 0 0 2px #ffc76655}#dice .best{color:#ffc766}#dice .acts{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px}#dice .acts button{min-height:44px}`;document.head.append(css);
const PIP={1:[[16,16]],2:[[9,9],[23,23]],3:[[9,9],[16,16],[23,23]],4:[[9,9],[23,9],[9,23],[23,23]],5:[[9,9],[23,9],[16,16],[9,23],[23,23]],6:[[9,8],[23,8],[9,16],[23,16],[9,24],[23,24]]},pips=n=>`<svg viewBox="0 0 32 32" aria-hidden="true">${(PIP[n]||[]).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.200" fill="#3a1f1c"/>`).join('')}</svg>`;
const roll=()=>1+(R()*6|0),score=l=>{const a=[...l].sort((p,q)=>q-p);if(a[0]===a[2])return 3e4+a[0];const p=a[0]===a[1]?a[0]:a[1]===a[2]?a[1]:0;return p?1e4+p*100+(a[0]===p?a[2]:a[0]):a[0]*100+a[1]*10+a[2]},WORDS=['','ones','twos','threes','fours','fives','sixes'],called=l=>{const v=score(l);return v>=3e4?`three ${WORDS[v-3e4]}`:v>=1e4?`a pair of ${WORDS[Math.floor((v-1e4)/100)]}`:`${Math.max(...l)} high`};
// how the others play: keep a pair or three alike, or else any five or six
const again=l=>{if(score(l)>=3e4)return l;const p=l.find((v,i)=>l.indexOf(v)!==i);return l.map(v=>(p?v===p:v>=5)?v:roll())};
let G0=null;const name=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],coins=n=>`${n} coin${n===1?'':'s'}`;
function draw(text,acts){const g=G0;if(!g)return;box2.hidden=false;box2.replaceChildren();const H=document.createElement('h2');H.textContent=g.stake?`Dice, for ${coins(g.stake)} each`:'Dice';const p=document.createElement('p');p.setAttribute('role','status');p.textContent=text;box2.append(H,p);
 if(g.stake){for(const q of[...g.others,g.me]){const d=document.createElement('div');d.className='who'+(q===g.me?' mine':'');const n=document.createElement('span');n.textContent=(q===g.me?'You':q.name)+(q.done?`: ${called(q.l)}`:'');if(q.best)n.className='best';const s=document.createElement('div');s.className='set';for(let i=0;i<3;i++){const pick=q===g.me&&g.step==='keep',b=document.createElement(pick?'button':'span');b.className='die'+(q.l?'':' off');if(q.l){b.innerHTML=pips(q.l[i]);b.setAttribute('aria-label',`${q.l[i]}${pick?', keep':''}`)}if(pick){b.setAttribute('aria-pressed',!!g.hold[i]);b.onclick=()=>{g.hold[i]=!g.hold[i];keep()}}s.append(b)}d.append(n,s);box2.append(d)}}
 const a=document.createElement('div');a.className='acts';for(const[l,f,off]of acts){const b=document.createElement('button');b.className='big';b.textContent=l;b.disabled=!!off;b.onclick=f;a.append(b)}box2.append(a)}
function dicing(e){sit(e);self.game=1;self.other=-1;G0={};h.hold(true);document.body.classList.add('dicing');stakes('Three dice. Keep the ones you like and throw the rest once more. Three alike beat a pair, and a pair beats anything else.');return{x:X+e.seat.x,z:Z+e.seat.z,face:e.seat.f}}
function stakes(text){const c=h.count('coins');G0.stake=0;self.other=-1;draw(text+` You have ${coins(c)}.`,[...[1,3,8].map(n=>[`Play for ${n}`,()=>begin(n),c<n]),['Leave the table',()=>h.close()]])}
const wait=(s,f)=>{const g=G0;Pause.after(()=>{if(G0===g&&g)f()},s*1000)};
const HEAVE=1.15;function shake(who,f){const s=self;if(who<0){s.go=0;s.run=HEAVE}else{s.other=who;s.og=0;s.run2=HEAVE}wait(HEAVE*.62,()=>throwDice(who<0?mine.n:who));wait(HEAVE,f)}
function begin(n){const g=G0;h.take('coins',n);h.save();g.stake=n;g.step='';g.hold=[0,0,0];const l=guests().filter(f=>f.sat&&f.guest.seat&&f.guest.seat.t==='dice').slice(0,3);g.others=l.map(f=>({f,name:name(f),n:f.guest.seat.n,l:null}));g.me={l:null};g.pot=n*(l.length+1);draw('You shake the dice.',[]);
 shake(-1,()=>{g.me.l=[roll(),roll(),roll()];g.step='keep';const l=g.me.l,p=l.find((v,i)=>l.indexOf(v)!==i);g.hold=l.map(v=>p?v===p:v>=5);keep()})}
function keep(){const n=G0.hold.filter(Boolean).length;draw(n===3?'You are keeping all three.':'Pick the dice you want to keep. The gold ones stay.',[[n===3?'Stay with these':`Throw ${3-n===3?'all three':3-n===2?'the other two':'the other one'}`,()=>{const g=G0;g.step='';if(n===3)return others(0);draw('You throw again.',[]);shake(-1,()=>{g.me.l=g.me.l.map((v,i)=>g.hold[i]?v:roll());g.me.done=1;others(0)})}]])}
function others(i){const g=G0;g.me.done=1;const o=g.others[i];if(!o)return finish();draw(`${o.name} throws.`,[]);shake(o.n,()=>{o.l=again([roll(),roll(),roll()]);o.done=1;self.other=-1;draw(`${o.name} has ${called(o.l)}.`,[]);wait(1,()=>others(i+1))})}
function finish(){const g=G0,all=[g.me,...g.others],top=Math.max(...all.map(q=>score(q.l))),w=all.filter(q=>score(q.l)===top);w.forEach(q=>q.best=1);let text;if(w.includes(g.me)){const won=Math.floor(g.pot/w.length);h.give('coins',won);self.cheerT=t;self.cheers=1;text=w.length>1?`Level! You share the pot and take ${coins(won)}.`:`You win ${coins(won)}!`}else{table1.cheer=w[0].n;table1.at=t;text=`${w.map(q=>q.name).join(' and ')} ${w.length>1?'win':'wins'} with ${called(w[0].l)}.`}
 h.save();const c=h.count('coins');draw(text,[[`Play again for ${g.stake}`,()=>{G0={};begin(g.stake)},c<g.stake],['Change the stake',()=>{G0={};stakes('What will it be?')}],['Leave the table',()=>h.close()]])}
function shut(){if(!G0&&box2.hidden)return;const g=G0;G0=null;box2.hidden=true;document.body.classList.remove('dicing');if(self)self.game=0;if(g&&g.stake&&g.me&&!g.others.every(o=>o.done))h.log('You leave your stake on the table.')}

const verb=e=>({inn:'Go into',innout:'Go out to',stairs:'Go up',landing:'Go down',innbed:'Sleep in',innchest:'Open',seat:'Sit',dicing:'Join'})[e.kind];
function use(e){switch(e.kind){case'inn':h.go('tap');return true;case'innout':h.go('');return true;case'landing':h.go('tap','room');return true;
 case'stairs':if(o.town||h.stay()>0)h.go('room');else h.log('The rooms are upstairs. Ask Maren for a bed first.');return true;
 case'innchest':h.sfx.door();lifted=1;h.stores();return true;
 case'innbed':h.panel('The bed','Clean linen, a striped blanket, and the noise of the taproom coming up through the floor.',h.rests());return true;
 case'seat':h.sit(sit(e));if(!seen.sit){seen.sit=1;h.log('Move to get up again.')}return true;case'dicing':h.sit(dicing(e));return true}return false}
function update(dt,light){t+=dt;tend(dt);keeper(dt);if(!on)return;since+=dt;Fire.tick(t,null,null,true);
 if(self){const s=self;if(s.mug>0)s.mug-=dt;if(s.run){s.go=Math.min(1,s.go+dt/s.run);if(s.go>=1){s.go=-1;s.run=0}}if(s.run2){s.og=Math.min(1,s.og+dt/s.run2);if(s.og>=1){s.og=-1;s.run2=0}}s.cheer=s.cheers?pulse(0,.35,1.5,2.3,t-s.cheerT):0}
 panes.forEach(p=>p.material.color.set(0x1c2550).lerp(new T.Color(0xf4d9c0),light));if(on==='tap'){play(dt);sounds(dt);const f=Fire.flicker(t);fire.intensity=2.2*f;fire.position.x=X+(o.pit?o.pit[0]:0)+.03*sin(t*6);lamps.forEach((l,i)=>l.intensity=l.userData.i*(1+.04*sin(t*(11+i)+i)));hemi.intensity=.46+.26*light}
 else{lid.rotation.x+=((lifted?-1.2:0)-lid.rotation.x)*Math.min(1,dt*7);lamp2.intensity=1*(1+.03*sin(t*11));day2.intensity=.08+.5*light;hemi2.intensity=.46+.36*light}}
function look(cam,all){if(!on)return;const tap=on==='tap',x=cam.x-(tap?X:X2),z=cam.z-Z,q=Math.hypot(x,z),a=Math.atan2(x,z);for(const[b,m]of tap?screens:screens2)m.visible=all||q<(tap?r:r2)*.8||Math.abs(wrap(a-b))>.8;
 // nor does a lantern hang in front of your eyes
 if(tap)for(const o of hung){const v=Math.hypot(o.x-cam.x,o.z-cam.z)>1.5||cam.y<o.y-.5;o.l.forEach(m=>m.visible=v)}}
front.of=me;if(o.DOOR)Object.defineProperties(front,{x:{get:()=>DOOR.x-sin(DOOR.face)*.55},z:{get:()=>DOOR.z-cos(DOOR.face)*.55}});
return Object.defineProperties(me,Object.getOwnPropertyDescriptors({visit,update,look,enter,leave,rise,shut,use,verb,settle,empty,front,out,send(f){if(f.guest.st==='in')leaves(f)},bed,DOOR,free,seats:ALL,X,Z,want,get inside(){return guests().filter(f=>f.guest.st!=='to')},get list(){return on?LIST[on]():[]},get on(){return on},set open(v){lifted=v},get self(){return self},get dice(){return G0},drink(){mugs++},build(){if(!made)build()},
 // as far as the rest of the country is concerned, somebody in here is at the front door
 seen:e=>e&&e.x>900&&!on&&(e.guest&&e.guest.of===me||e.inn&&!o.town)?{kind:'job',name:e.name,x:DOOR.x,z:DOOR.z,h:1.4}:e,get now(){return t}}))};
// several taverns as one, for the rest of the game: whichever you are in, or the one a door belongs to
Tavern.many=(...l)=>{const at=()=>l.find(i=>i.on)||l[0],of=e=>l.find(i=>i.on)||e.of||l[0];return Object.defineProperties({},Object.getOwnPropertyDescriptors({
 visit:(...a)=>l.some(i=>i.visit(...a)),update(...a){for(const i of l)i.update(...a)},look:(c,all)=>at().look(c,all),enter:(hero,to,from,w)=>(w||at()).enter(hero,to,from),leave:m=>at().leave(m),rise:()=>at().rise(),shut(){for(const i of l)i.shut()},
 verb:l[0].verb,use:e=>of(e).use(e),settle(){for(const i of l)i.settle()},empty(){for(const i of l)i.empty()},drink:()=>at().drink(),build:()=>l[0].build(),seen:e=>l.reduce((e,i)=>i.seen(e),e),want:()=>at().want(),get X(){return at().X},get Z(){return at().Z},free:(x,z)=>at().free(x,z),get seats(){return at().seats},
 get fronts(){return l.map(i=>i.front)},get front(){return l[0].front},get bed(){return at().bed},get DOOR(){return at().DOOR},get inside(){return at().inside},get list(){return at().list},get on(){return at().on},set open(v){for(const i of l)i.open=v},get self(){return at().self},get dice(){return at().dice}}))};
