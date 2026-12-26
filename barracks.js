// A barracks for the watch: a long shingled house raised in six stages, with straw targets and straw men outside, and a hall to walk into
// with a hearth, tables and bunks. The watch works in three turns, day, evening and night, and comes back here to eat, practise and sleep.
// Barracks stands in front of the stable (stable.js), which stands in front of the house (home.js). It answers to all the same calls, deals
// with barracks itself and hands everything else on. h.link(...) gives it the parts of the game that are made later.
{const G={top:0x4a5a7a,mail:0x76828e,cloak:0x2f3a5a,helm:0x86929c,leg:0x33303a},T={top:0x5a3f34,mail:0x7a8078,cloak:0x24505a,leg:0x33303a},arms={watch:1,held:'blade',off:'shield'};
FOLK.push(
 {id:'wystan',name:'Wystan Marl, watchman',...arms,s:1.02,look:{...G,stern:1,skin:0x7a5640,beard:0x1d1512,beardL:.1},jobs:[[-10.5,27.5,-.6,'stand'],[-3.4,9.6,2.6,'stand']],idle:['I count the lamps. It passes the time.','Somebody has moved my stool.']},
 {id:'ada',name:'Ada Flint, watchwoman',...arms,s:1,look:{...G,long:1,hair:0x3a2418,iris:0x5a6a8a,skin:0xc89a80},jobs:[[4.6,23.6,.9,'stand'],[-1.6,13.4,3,'stand'],[-9,18.6,-1.2,'stand']],idle:['I like the dark. You hear more.','Cold hands, warm soup. Nearly time.']},
 {id:'lorcan',name:'Lorcan Vane, watchman',town:1,...arms,s:1.04,look:{...T,helm:0x7a8a88,jaw:1.2,skin:0xb98a6c,beard:0x8a4a22,beardL:.14},jobs:[[30.6,434.6,1.2,'stand'],[24,424.4,-2,'stand']],idle:['Boots dry, road dry. A good day.','Is that a boat, or a log? Log.']},
 {id:'runa',name:'Runa Sallow, watchwoman',town:1,...arms,s:1.01,look:{...T,long:1,hair:0xd0c4a8,iris:0x5a8a8a,skin:0xd2aa94},jobs:[[37,425.6,.6,'stand'],[31,421.8,-2.8,'stand']],idle:['Owls, frogs, and me.','If you hear a splash, that is only the otters.']},
 {id:'piers',name:'Piers Holm, watchman',town:1,...arms,s:1.06,look:{...T,helm:0x7a8a88,nose:1.25,skin:0x8a6248},jobs:[[44,426.6,1.2,'stand'],[29.4,428.4,-1.4,'stand']],idle:['One more round, then supper.','I could walk this street asleep. I have done.']},
 {id:'osgar',name:'Osgar Teal, watchman',town:1,...arms,s:1.03,look:{...T,stern:1,skin:0xc09070,beard:0xa8a098,beardL:.12},jobs:[[27.4,421.4,-1.6,'stand'],[34.6,437.6,2.4,'stand']],idle:['Mind the wet planks after dark.','Quiet as a mill pond. Which it is, more or less.']},
 // who keeps each barracks. None of them is seen until there is a barracks to keep. place tells tavern.js that they are not free to go to the inn
 {id:'halvard',name:'Halvard Pell, headmaster of the barracks',keep:1,place:()=>null,s:1.07,look:{top:0x3a4666,sleeve:0x8a8474,guard:0x4a3526,leg:0x2e2a30,trim:0xc9a45c,stern:1,jaw:1.3,hair:0x9a948a,beard:0xa8a298,beardL:.2,skin:0xa87a5c},jobs:[[0,20,0,'stand']],idle:['Boots off the table.','Again. From the shoulder this time.','Who left a wet cloak on my chair?']},
 {id:'marta',name:'Marta Keel, headmistress of the barracks',town:1,keep:1,place:()=>null,s:1.04,look:{top:0x24505a,sleeve:0xa89a84,guard:0x54402e,leg:0x2f2c2a,trim:0xc9a45c,stern:1,hair:0xb8b0a4,long:1,iris:0x4a6a7a,skin:0x8a6046},jobs:[[33,428,0,'stand']],idle:['Straw does not hit back. Do not get used to it.','Bunks made, please. Properly made.','Soup is hot. Queue, do not crowd.']},
 {id:'edric',name:'Edric Thole, headmaster of the barracks',keep:1,own:1,place:()=>null,s:1.05,look:{top:0x4a5a7a,sleeve:0x9a8c74,guard:0x3f3026,leg:0x33303a,trim:0xc9a45c,jaw:1.15,hair:0x5a3a24,beard:0x5a3a24,beardL:.12,skin:0xc09674},jobs:[[0,20,0,'stand']],idle:['A roof, a fire and dry blankets. That is most of it.','Watch your feet, not the straw.']},
 {id:'wat',name:'Wat Sorley, recruit',...arms,keep:1,own:1,s:1,look:{...G,helm:0,hair:0xb08848,skin:0xd0a48c},jobs:[[0,20,0,'stand']],idle:['I hit it that time. Mostly.','Do they always wake you this early?']},
 {id:'brynn',name:'Brynn Tully, recruit',...arms,keep:1,own:1,s:.99,look:{...G,helm:0,long:1,hair:0x2a1c14,skin:0x7a5440,iris:0x4a3a2a},jobs:[[0,20,0,'stand']],idle:['The top bunk is mine.','Three arrows in the straw. Do not ask about the others.']});
Object.assign(BIO,{wystan:'Forties, methodical, counts things to pass the time. Of the Greywater watch.',ada:'Thirties, calm, sharp hearing, prefers the night turn. Of the Greywater watch.',lorcan:'Thirties, cheerful, careful of his boots. Of the Thornmere watch.',runa:'Twenties, quiet, fond of owls and otters. Of the Thornmere watch.',piers:'Forties, large, always thinking of supper. Of the Thornmere watch.',osgar:'Fifties, slow-spoken, knows every loose plank in Thornmere. Of the watch.',
halvard:'Sixties, gruff, fair, tidy. Runs the barracks in Greywater: the turns, the bunks, the kitchen and the practice yard. Was a watchman himself for thirty years.',marta:'Fifties, brisk, kind underneath. Runs the barracks in Thornmere, and teaches the bow.',edric:'Forties, easy-going, practical. Came to run the barracks that the stranger built, and trains its two recruits.',wat:'Nineteen, eager, clumsy. A recruit at the barracks the stranger built.',brynn:'Twenty, quick, competitive. A recruit at the barracks the stranger built.'});
Object.assign(CASTING,{wystan:['bm_daniel',1],ada:['bf_emma',.98],lorcan:['bm_fable',1.02],runa:['bf_isabella',.98],piers:['bm_george',.95],osgar:['bm_lewis',.92],halvard:['bm_george',.9],marta:['bf_emma',.92],edric:['bm_daniel',.97],wat:['bm_fable',1.08],brynn:['bf_alice',1.05]});
Object.assign(VOICES,{wystan:['buttery',.92,.75,1],ada:['glassy',.98,.95,3],lorcan:['rounded',1.04,.85,2],runa:['airy',1.06,1,4],piers:['buttery',.88,.7,5],osgar:['buttery',.84,.7,1],halvard:['buttery',.8,.65,2],marta:['glassy',.92,.9,0],edric:['rounded',.95,.75,1],wat:['rounded',1.15,.95,4],brynn:['airy',1.1,1.1,3]});
const any=(...l)=>()=>l[Math.random()*l.length|0];
Object.assign(HELLO,{wystan:any('Forty-one lamps. All lit.','Evening, or thereabouts.'),ada:any('I heard you coming a while ago.','All quiet on my side.'),lorcan:any('Dry road today. Enjoy it.','Hello there. Mind the puddle.'),runa:any('Shh. Listen. Frogs.','Out late, or up early?'),piers:any('Is it supper yet?','Afternoon. Straight on for the inn.'),osgar:any('Third plank is loose. You are welcome.','Slow night. The good kind.'),
halvard:any('Wipe your feet. Then come in.','If you are here to practise, the straw men are out the front.'),marta:any('Come in, sit down, do not wake the night turn.','You draw a bow? Show me some time.'),edric:any('Your roof is holding up well.','The recruits are coming along. Slowly, but along.'),wat:any('Hello! I mean, good day.','Did you see that last one?'),brynn:any('Fancy a contest? Straw only.','Wat talks in his sleep. I am writing it down.')});
const turns=['When do you sleep?','The watch goes in three turns: day, evening and night. Every few days we all move round, so nobody has the night for ever.'];
Object.assign(ASK,{wystan:[['What do you do all night?','Walk, stop, look, walk. It is better than it sounds.'],turns],ada:[['Do you like the night turn?','I do. There is nobody to give directions to.'],turns],lorcan:[['Any trouble?','A goat on a roof last week. Not my roof.'],turns],runa:[['Do you see much at night?','Lights on the lake when somebody is late home. We wait up for them.'],turns],piers:[['Is the food good?','Marta feeds us when there is a kitchen to do it in. It is good and there is not enough of it.'],turns],osgar:[['Been doing this long?','Longer than some of these planks.'],turns],
halvard:[['What is this place?','Where the watch sleeps, eats and learns not to hold a sword like a broom.',[['May I practise here?','The straw men and the targets are out the front. They do not mind who hits them.']]],['May I sleep here?','The spare bunk is for the watch. Join it, and it is yours.'],turns],
marta:[['What do you teach?','The bow. Stand side on, breathe out, let go. Everything else is talking.'],['May I sleep here?','If you are one of the watch. If not, the inn is dry.'],turns],
edric:[['How are they doing?','Wat hits hard and Brynn hits what she aims at. Between them I have one good guard.'],['May I sleep here?','You built it. Take the spare bunk whenever you like.']],wat:[['Why did you join?','Three meals a day, and I get to hit things. Straw things.']],brynn:[['Are you good with a bow?','Better than Wat. So is the target.']]})}

const Barracks=(W,Under,h)=>{ // h: all that Stable and Home need, and also pose, and link() for the parts made later
const home=Under(W,{...h,more:()=>offers()}),T=THREE,{scene,height,free}=W,{Kit,cyl,cone,ball,box,bend,shade,C,soft,masonry,cloth,glow,stoneG,lathe,at}=Models,R=Math.random,PI=Math.PI,{sin,cos}=Math,{clamp,smooth}=W,$=q=>document.querySelector(q),wrap=a=>Math.atan2(sin(a),cos(a)),mix=(a,b,k)=>a+(b-a)*k;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);let L={},t=0;
const TOWN=[{x:0,z:20,name:'Greywater',cloth:0x2f4a86,cap:0x59607e},{x:33,z:428,name:'Thornmere',cloth:0x1f6a70,cap:0x4f7370},,{x:350,z:292,name:'Saffra',cloth:0x23505c,cap:0x2f6f7c}];
// spots that have been tried and are known to fit, best first
const PLOTS=[[[10,58,3.142],[14,58,3.142],[8,60,3.142],[10,60,3.142],[6,62,3.142]],[[35,406,0],[39,406,0],[33,404,0],[35,404,0],[33,408,.785]],[],[[368,326,-2.36],[366,328,-2.36],[370,326,-2.36],[314,310,2.36],[336,254,.78]]];

// ---- the plan, in its own measure: x runs along the front and z comes out towards you. The house stands behind, the practice yard in front
const HA=5.3,HB=2.7,CZ=-2.4,DX=-1.3,F=CZ+HB,AREA=[-6.4,8.2,-5.8,5.9],AHEAD=9;
const BUTTS=[{x:7,z:2.3},{x:7,z:4.5}],MEN=[{x:-5.2,z:1.9},{x:-5.2,z:4.2}],LINE=.8;
const STAGES=[{n:'Footing',d:'A ring of stones to stand the walls on.',icon:'stone',need:{stone:14}},{n:'Frame',d:'Bent posts, and the ribs of a long roof.',icon:'log',need:{log:14}},{n:'Walls',d:'Boards all the way round, set in the stones.',icon:'stick',need:{log:10,stick:10,stone:4}},{n:'Roof',d:'Shingles from the eaves to the ridge.',icon:'roofing',need:{log:8,stick:12}},{n:'Hearth and bunks',d:'The chimney, a round door, windows, tables and six bunks.',icon:'house',need:{log:10,stick:4,stone:14}},{n:'Practice yard',d:'Two straw targets, two straw men and a rack for the swords.',icon:'arrow',need:{log:6,stick:10}}],LAST=STAGES.length;
const world=(o,x,z)=>{const c=cos(o.ry),s=sin(o.ry);return{x:o.x+x*c+z*s,z:o.z-x*s+z*c}},local=(o,X,Z)=>{const a=X-o.x,b=Z-o.z,c=cos(o.ry),s=sin(o.ry);return{x:a*c-b*s,z:a*s+b*c}};
// the outline of a house with rounded ends: how far out it is at each angle. in rooms the same shape is used, larger
const outline=(A,B,N)=>{const r=(a,o=0)=>{const c=cos(a),s=sin(a),q=1/Math.pow(Math.pow(Math.abs(c)/(A+o),N)+Math.pow(Math.abs(s)/(B+o),N),1/N);return[q*c,q*s]};const n=720,acc=[0];let p=r(0);for(let i=1;i<=n;i++){const q=r(i/n*2*PI);acc.push(acc[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q}const len=acc[n];
 // the angle at each fraction of the way round, so that boards come out the same width everywhere
 r.ang=u=>{u=((u%1)+1)%1*len;let a=0,b=n;while(b-a>1){const m=a+b>>1;acc[m]<=u?a=m:b=m}return(a+(u-acc[a])/(acc[b]-acc[a]||1))/n*2*PI};r.len=len;return r};
const edge=outline(HA,HB,3),within=(x,z,o=0)=>Math.pow(Math.abs(x)/(HA+o),3)+Math.pow(Math.abs(z-CZ)/(HB+o),3)<1;
// the floor lies at the highest ground under the house
const level=o=>{let y=-99;for(let x=-HA;x<=HA;x+=1.06)for(let z=CZ-HB;z<=F+.01;z+=.9){const p=world(o,x,z);y=Math.max(y,height(p.x,p.z))}return y+.04};
const tube=(p,r,n=14,s=8)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a))),n,r,s),wood=(a=1)=>shade(C.wood,a*(.92+R()*.2));
// four corners, always facing the way they are told
const quad=(a,b,c,d,n)=>{const u=b.clone().sub(a),v=c.clone().sub(a);if(u.cross(v).dot(n)<0)[b,d]=[d,b];const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([a,b,c,a,c,d].flatMap(v=>v.toArray()),3));q.computeVertexNormals();return q};
const RX=3.4,RY=5.3,EY=2.42;
// the roof: u goes round it, s from the ridge to the eaves. The ridge sags in the middle and lifts at both ends
const roof=(u,s,o=0)=>{const a=edge.ang(u),e=edge(a,.8),q=clamp(e[0]/4.3,-1,1),rx=RX*q,ry=RY+.55*q*q*q*q+.03*sin(u*19),k=Math.min(s,1),y=EY+.3*smooth(.55,1,Math.abs(e[0])/6.1)+(ry-EY)*Math.pow(1-k,1.75)-Math.max(0,s-1)*.5+.03*sin(u*41+s*4);return new T.Vector3(mix(rx,e[0],s),y+o,CZ+mix(0,e[1],s)*(1+o*.05))};
const upward=(u)=>{const a=edge.ang(u),e=edge(a);return new T.Vector3(e[0]*.3,1.6,e[1]*.6)};
const straw=()=>shade(0xc8a860,.65+R()*.5);

// the fort in Saffra has the same six stages under other names
// whose flag it flies: the town's, or yours if you built it for yourself
const flies=o=>o.owner==='you'&&o.serves===false?2:o.town||0;
const ST=o=>o.town===3?STAGES.map((s,i)=>({...s,...Desert.FORT[i]})):STAGES;
function build(st,o,g=()=>0){if(o.town===3)return Desert.fort(st,o,g,flies(o));const town=TOWN[o.town||0],hung=[],k=new Kit(true),ms=new Kit(true),c=new Kit(true),lit=new Kit();k.uv=.5;ms.uv=.45;c.uv=.9;
 // the footing. Bigger stones below, and a flat one on top of each
 {const n=62;for(let i=0;i<n;i++){const a=edge.ang(i/n),[x,z]=edge(a,.08),y=g(x,CZ+z);if(st>4&&Math.abs(x-DX)<.8&&z>0)continue;for(let Y=y-.1,j=0;Y<.16&&j<5;Y+=.26,j++)ms.add(stoneG(.25+R()*.06),shade(C.stone,.8+R()*.4),x*(1+.01*j)+(R()-.5)*.05,Y+.04,CZ+z+(R()-.5)*.05,R()*3,R()*6)}
  if(st<3)for(let i=0;i<9;i++)ms.add(stoneG(.2+R()*.1),shade(C.stone,.8+R()*.4),-5.9+R()*.9,g(-5.6,1.3)+.1+(i>5?.2:0),1+R()*.8,R()*3,R()*6)}
 if(st>1){// bent posts, a beam round the top, and ribs that meet at the ridge
  const n=16;for(let i=0;i<n;i++){const a=edge.ang((i+.5)/n),[x,z]=edge(a),[X,Z]=edge(a,.2);if(Math.abs(x-DX)<.75&&z>0)continue;k.add(tube([[x,g(x,CZ+z)-.3,CZ+z],[mix(x,X,.6),.8,CZ+mix(z,Z,.6)],[X,1.7,CZ+Z],[mix(x,X,.7),2.62,CZ+mix(z,Z,.7)]],.105),wood(1.3))}
  const ring=[];for(let i=0;i<=40;i++){const[x,z]=edge(edge.ang(i/40),.14);ring.push([x,2.6+.03*sin(i*1.7)+.2*smooth(4.4,5.4,Math.abs(x)),CZ+z])}k.add(tube(ring,.09,110),wood(1.35));
  for(const x of[-RX+.1,0,RX-.1]){k.add(tube([[x,0,CZ],[x+.07,2.4,CZ+.05],[x,RY+.2,CZ]],.12),wood(1.2));k.add(tube([[x,2.62,CZ-HB],[x,2.72,CZ],[x,2.62,F]],.08),wood(1.25))}
  if(st<4){k.add(tube([-1,-.6,0,.6,1].map(q=>[RX*q,RY+.55*q**4-.06,CZ]),.09,28),wood(1.4));for(let i=0;i<26;i++)k.add(tube([0,.2,.5,.8,1].map(s=>roof(i/26,s,-.08).toArray()),.045,12,6),wood(1.4))}}
 if(st>2){// boards that swell out a little in the middle, like the side of a boat
  const n=Math.round(edge.len/.29);for(let i=0;i<n;i++){const u=(i+.5)/n,a=edge.ang(u),[x,z]=edge(a),p=edge(edge.ang(u-.004)),q=edge(edge.ang(u+.004)),ry=-Math.atan2(q[1]-p[1],q[0]-p[0]);if(st>4&&Math.abs(x-DX)<.62&&z>0)continue;const y0=g(x,CZ+z)-.05,y1=2.62+.2*smooth(4.4,5.4,Math.abs(x));
   k.add(bend(box(edge.len/n*1.02,y1-y0,.07,1,7,1),v=>{const w=clamp((v.y+(y0+y1)/2)/2.6,0,1);v.z-=.2*sin(w*PI*.8)+.012*sin(i*3.1+v.y*3);v.x+=sin(v.y*2+i)*.012}),shade(C.plank,1.05+R()*.6),x,(y0+y1)/2,CZ+z,0,ry,0)}
  // a rope of withies round the outside, twice
  for(const y of[.75,1.95]){const w=.2*sin(y/2.6*PI*.8)+.05;for(const e of[0,1]){const p=[];for(let i=0;i<=90;i++){const a=edge.ang(mix(.5,.5+1,i/90)),q=edge(a,w+.012*sin(i*1.9+e*PI));if(st>4&&Math.abs(q[0]-DX)<.95&&q[1]>0&&y<2.3){if(p.length>1)k.add(tube(p.splice(0),.028,p.length*2+60,6),wood(1.7));p.length=0;continue}p.push([q[0],y+.035*sin(i*1.9+e*PI),CZ+q[1]])}if(p.length>1)k.add(tube(p,.028,90,6),wood(1.7))}}}
 if(st>3){// a dark skin under the shingles, then shingles from the eaves up, no two alike
  const U=72,V=9,p=[],ix=[];for(let j=0;j<=V;j++)for(let i=0;i<=U;i++)p.push(...roof(i/U,j/V).toArray());for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+1,q=a+U+1,d=q+1;ix.push(a,b,q,b,d,q)}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();k.add(q,shade(town.cap,.45));
  const rows=13;for(let r=rows-1;r>=0;r--){const per=Math.round(40+26*r/rows);for(let i=0;i<per;i++){const w=1/per,u0=(i+(r&1)*.5)*w,u1=u0+w*.93,s0=r/rows,s1=(r+1.3+(R()-.5)*.2)/rows,A=roof(u0,s0,.03),B=roof(u1,s0,.03),D=roof(u1-w*.1,s1,.1),E=roof(u0+w*.1,s1,.1),n=upward((u0+u1)/2);k.add(quad(A,B,D,E,n),R()<.07?shade(C.moss,1.2):shade(town.cap,.68+R()*.55))}}
  const lip=[];for(let i=0;i<=80;i++)lip.push(roof(i/80,1.02,-.02).toArray());k.add(tube(lip,.05,160,6),wood(1.35));
  k.add(tube([-1.12,-1,-.6,0,.6,1,1.12].map(q=>[RX*q,RY+.55*q**4+.09+(Math.abs(q)>1?.28:0),CZ]),.12,34),wood(1.5));
  // the ends of the ridge curl up, with a gold ball on each
  for(const e of[-1,1])k.add(ball(.13,14,10),0xd9b468,RX*1.13*e,RY+1.32,CZ).add(cone(.05,.3,8),0xd9b468,RX*1.13*e,RY+1.52,CZ)}
 if(st>4){// the chimney, up through the back of the roof
  {const x=-3.7,z=CZ-1.35;ms.add(bend(lathe([[.75,0],[.7,1.5],[.52,2.8],[.42,4],[.38,5.7],[.5,5.85],[.48,6.05],[.3,6.05]],26,{n:26}),v=>{v.x+=sin(v.y*1.1)*.1;const w=1+.05*sin(v.y*13+Math.atan2(v.x,v.z)*3);v.x*=w;v.z*=w}),(X,Y,Z)=>new T.Color(C.stone).multiplyScalar(.75+.35*Math.abs(sin(Y*9+sin(Math.atan2(X,Z)*5)))),x,0,z);for(const e of[-.12,.14])k.add(cyl(.09,.12,.34,10),0x8a5240,x+.05+e,6.2,z+e*.5)}
  // the round door, in a ring of bent wood, with a step
  const z=CZ+edge(Math.atan2(HB,DX))[1]+.1,oz=F+.12;for(let i=0;i<6;i++){const x=(i-2.5)*.21,H=1.02*Math.sqrt(Math.max(.05,1-(x/.74)**2));k.add(box(.2,1.0+H,.07),shade(0x7a5238,.8+R()*.35),DX+x,(1.0+H)/2,oz)}
  k.add(bend(new T.TorusGeometry(.76,.115,10,34,PI*1.06),v=>{v.y*=1.38}),shade(C.wood,1.6),DX,1.0,oz+.03,0,0,-PI*.03);for(const e of[-1,1])k.add(tube([[DX+e*.77,1.02,oz+.03],[DX+e*.8,.4,oz+.06],[DX+e*.86,-.15,oz+.12]],.115,10),shade(C.wood,1.6));
  for(const y of[.5,1.4])k.add(bend(box(1.2,.09,.03,8,1,1),v=>{v.y+=v.x*v.x*.1}),0x33363d,DX,y,oz+.05);k.add(new T.TorusGeometry(.075,.015,7,18),0xb08d45,DX+.42,.98,oz+.07);for(let i=0;i<3;i++){const Z=F+.5+i*.42,y=g(DX,Z);ms.add(box(1.7-i*.2,.2+Math.max(0,-y)*(1-i*.4),.46,5,2,3),shade(C.stone,1+R()*.2),DX+(R()-.5)*.08,Math.max(y,-.02-i*.13)-.05,Z,0,(R()-.5)*.1)}
  // round windows, lit from inside, each with a sill and a pair of little shutters
  for(const x of[.75,2.75,-3.5]){const q=edge(Math.atan2(HB,x)),Z=CZ+edge(Math.atan2(HB*(1-Math.abs(x)*.01),x),.24)[1]+.03,M=at(x,1.52,Math.max(Z,F+.16));lit.add(new T.CircleGeometry(.34,22),C.glow,0,0,.02,0,0,0,1,1,1,M);k.add(new T.TorusGeometry(.37,.07,8,28),shade(C.wood,1.7),0,0,.03,0,0,0,1,1,1,M).add(box(.7,.035,.05),shade(C.wood,1.6),0,0,.05,0,0,0,1,1,1,M).add(box(.035,.7,.05),shade(C.wood,1.6),0,0,.05,0,0,0,1,1,1,M).add(box(.9,.07,.24),shade(C.plank,1.3),0,-.45,.1,0,0,0,1,1,1,M);for(const e of[-1,1])k.add(bend(box(.3,.74,.04,4,6,1),v=>{v.x-=e*.09*(1-(v.y*2.4)**2)}),shade(town.cloth,.85),e*.62,0,.05,0,e*-.25,0,1,1,1,M)}
  // the watch's colours, either side of the door, with a gold shield on each
  for(const e of[-1,1]){const x=DX+e*1.32,Z=F+.62;k.add(tube([[x,2.3,F+.1],[x,2.5,F+.4],[x,2.46,F+.8]],.03,8),0x2c2e34);k.add(cyl(.022,.022,.74,8),wood(1.8),x,2.42,Z,0,0,PI/2);const f=Colours.hang({town:flies(o),w:.66,h:1.6});f.position.set(x,2.41,Z);hung.push(f)}
  k.add(cyl(.008,.008,.3,4),0x2a2024,DX,2.42,F+.68).add(cone(.12,.11,10),0x5d5f6b,DX,2.3,F+.68);lit.add(lathe([[.03,0],[.09,.07],[.09,.17],[.03,.23]],10),C.glow,DX,2.02,F+.68);
  for(let i=0;i<3;i++)W.barrel&&i<2&&W.barrel(k,4.0+i*.75,g(4+i*.75,F+.5),F+.42-i*.35,.8-i*.1);W.logs(k,-4.6,g(-4.6,F+.2),F-.05,.5,5,.9)}
 if(st>5){// the yard. The targets and the straw men move when they are hit, so each is made on its own, below
  // a rack of practice swords by the wall, and a shield or two hung up
  {const x=1.75,z=F+.55,y=g(x,z);for(const e of[-1,1])k.add(tube([[x+e*.62,y-.1,z],[x+e*.6,y+.6,z+.02],[x+e*.64,y+1.1,z-.05]],.05,8),wood(1.5));for(const q of[.35,.92])k.add(tube([[x-.72,y+q,z+.04],[x,y+q-.02,z+.07],[x+.72,y+q,z+.04]],.035,8),wood(1.6));for(let i=0;i<5;i++){const X=x-.46+i*.23,s=(R()-.5)*.08;k.add(box(.05,.92,.022),shade(0xa07a4e,.85+R()*.4),X,y+.62,z+.13,-.12,0,s).add(cyl(.09,.09,.02,8),0x5a3c28,X,y+1.08,z+.075,PI/2+.1,0,0,1,1,.35).add(cyl(.018,.018,.18,7),0x4a3024,X+s,y+1.17,z+.06,-.12,0,s)}}
  for(const[x,col]of[[3.75,0x7a5238]]){const Z=F+.3;k.add(bend(new T.SphereGeometry(.36,26,8,0,2*PI,0,PI*.32),v=>{v.y=(v.y-.115)*.9}),(X,Y,Z)=>Math.abs(sin(Math.atan2(X,Z)*3))<.12?0xc9a45c:shade(col,1),x,1.32,Z-.06,PI/2,0,0,1.05).add(new T.TorusGeometry(.355,.022,7,30),0x8b949e,x,1.32,Z-.03).add(ball(.075,12,8),0xa8b0b6,x,1.32,Z+.04,0,0,0,1,1,.6)}
  // a long bench under the eaves
  {const x=3.7,z=F+1.5,y=g(x,z);k.add(bend(box(1.7,.08,.36,8,1,3),v=>{v.y+=.02*sin(v.x*3)}),shade(0x8a6244,1),x,y+.42,z);for(const e of[-1,1])k.add(bend(cyl(.09,.13,.46,10),v=>v),wood(1.4),x+e*.6,y+.18,z)}
  // the line the archers stand behind, a quiver stand, and a low bank of turf and bales behind the targets
  for(let i=0;i<9;i++){const z=1.7+i*.42;ms.add(stoneG(.11),shade(C.stone,1.25),LINE+.55+sin(i*2)*.03,g(LINE+.5,z)+.02,z,0,R()*6)}
  for(let i=0;i<4;i++){const z=1.55+i*1.22,y=g(7.75,z);for(let j=0;j<(i%2?1:2);j++)k.add(bend(box(.6,.46,1.12,4,4,8),v=>{const n=1+.05*sin(v.z*17+v.y*13)*cos(v.x*15);v.multiplyScalar(n)}),(x,y,z)=>new T.Color(0xb8984f).multiplyScalar(.68+.38*Math.abs(sin(x*37+z*23+y*31))),7.8,y+.2+j*.45,z,0,.05-j*.12,0)}
  {const x=LINE-.45,z=3.4,y=g(x,z);k.add(lathe([[.13,0],[.17,.2],[.15,.55],[.17,.6]],16),0x6a4a34,x,y,z);for(let i=0;i<9;i++){const a=i*2.4;k.add(cyl(.006,.006,.7,5),0x9a7d58,x+sin(a)*.08,y+.6,z+cos(a)*.08,.1*cos(a),0,-.1*sin(a));k.add(box(.004,.12,.04),i%3?0xd9d2c0:0x9c3a2c,x+sin(a)*.12,y+.9,z+cos(a)*.12,.1*cos(a),a,-.1*sin(a))}}
  for(let i=0;i<240;i++){const m=i%2?MEN[i%4>>1]:BUTTS[i%4>>1],a=R()*6.3,d=Math.sqrt(R())*1.1,x=m.x+sin(a)*d,z=m.z+cos(a)*d;k.add(cone(.01,.22+R()*.2,3),straw(),x,g(x,z)+.03,z,PI/2,R()*6.3)}}
 const m=k.mesh();m.add(ms.mesh(masonry));if(c.p.length)m.add(c.mesh(cloth));if(lit.p.length)m.add(lit.mesh(glow));if(st>5)hung.push(Colours.crest({town:flies(o),x:-2.35,y:1.32,z:F+.27}));for(const f of hung)m.add(f);return m}
function pegs(g=()=>0){const k=new Kit(true),p=[];for(let i=0;i<12;i++){const[x,z]=edge(edge.ang(i/12));p.push([x,g(x,CZ+z)+.48,CZ+z])}p.forEach((a,i)=>{k.add(cyl(.03,.045,.75,6),0x8a6a4c,a[0],a[1]-.22,a[2]);const b=p[(i+1)%12];k.add(new T.TubeGeometry(new T.LineCurve3(new T.Vector3(...a),new T.Vector3(...b)),2,.012,5),0xe6dcc4)});return k.mesh()}
// a target: coils of straw rope on three legs, painted in rings. It faces its own +z
const FACE={y:1.18,r:.62,z:.13,tilt:.1};
function butt(){const k=new Kit(true);k.uv=.8;for(let i=0;i<8;i++){const r=.05+i*.076;k.add(new T.TorusGeometry(r,.05,7,14+i*5),(x,y,z)=>new T.Color(i===0?0xd9b040:i<3?0xa83a30:i<5?0xe0d4b4:i<7?0x3a5a86:0xc8a860).multiplyScalar(.72+.36*Math.abs(sin(Math.atan2(y,x)*(6+i*5)))),0,FACE.y,.06,-FACE.tilt)}
 k.add(cyl(.62,.62,.12,30),0xa88a4c,0,FACE.y,0,PI/2-FACE.tilt);for(const e of[-1,1])k.add(tube([[e*.5,-.2,.16],[e*.3,.9,-.02],[e*.08,1.95,-.16]],.045,10),wood(1.6));k.add(tube([[0,-.2,-.75],[0,.9,-.42],[0,1.9,-.17]],.045,10),wood(1.6)).add(tube([[-.42,.52,.1],[0,.5,.12],[.42,.52,.1]],.035,6),wood(1.6));const g=new T.Group();g.add(k.mesh());return g}
// a straw man: a stuffed sack on a post, arms out along a bent bough, an old helm and a battered shield. It faces its own +z
function man(i,col){const k=new Kit(true),q=new T.Group();k.uv=.8;const sack=(x,y,z)=>new T.Color(0xb89a64).multiplyScalar(.62+.4*Math.abs(sin(x*31+y*7)*sin(y*37+z*11)));
 k.add(cyl(.07,.1,1.5,10),wood(1.5),0,.45,0).add(bend(ball(1,26,20),v=>{const y=v.y;v.x*=.25*(1+.16*y);v.z*=.18*(1+.1*y);v.y=y*.42;v.x+=.012*sin(y*21);v.z+=.01*sin(v.x*40)}),sack,0,1.24,0).add(bend(ball(1,20,16),v=>v.set(v.x*.135,v.y*.165,v.z*.14)),sack,.01,1.78,.01,0,0,i?.12:-.1);
 k.add(tube([[-.72,1.5,.02],[-.3,1.47,0],[0,1.44,-.01],[.3,1.48,0],[.74,1.45,.03]],.042,16),wood(1.6));for(const e of[-1,1]){k.add(bend(cyl(.075,.1,.46,12,1),v=>v),sack,e*.42,1.48,.01,0,0,PI/2*e);for(let j=0;j<16;j++)k.add(cone(.009,.24,3),straw(),e*(.68+R()*.06),1.47+(R()-.5)*.09,(R()-.5)*.09,(R()-.5)*.9,0,-e*(PI/2)+(R()-.5)*.6)}
 for(const y of[1.02,1.4,1.62])k.add(new T.TorusGeometry(y>1.5?.1:.225,.017,6,24),0x6a5238,0,y,0,PI/2,0,0,1,y>1.5?1:.76,1);for(let j=0;j<44;j++){const a=R()*6.3;k.add(cone(.011,.34,3),straw(),sin(a)*.15,.78+R()*.08,cos(a)*.11,PI+cos(a)*.4,0,sin(a)*.4)}
 // a face somebody has drawn on, and scars where it has been hit
 for(const e of[-1,1])k.add(ball(.017,8,6),0x2a1c14,e*.05,1.81,.138,0,0,0,1,1.3,.5);k.add(new T.TorusGeometry(.045,.008,5,12,PI),0x2a1c14,0,1.74,.142,-.15,0,i?0:PI);for(let j=0;j<5;j++)k.add(box(.2+R()*.14,.012,.02),0x5a4226,(R()-.5)*.1,1.08+j*.09,.172,0,0,(R()-.5)*1.4);
 if(i)k.add(bend(new T.SphereGeometry(.175,22,12,0,2*PI,0,PI*.52),v=>{v.y*=1.05}),0x6e767c,.01,1.82,.005,0,0,.1).add(new T.TorusGeometry(.176,.014,6,26),0x565c62,.01,1.82,.005,PI/2,.1,0);else k.add(bend(new T.ConeGeometry(.19,.32,20,8),v=>{const w=(v.y+.16)/.32;v.x+=w*w*.1}),shade(col,.9),0,2.02,0,0,0,-.1).add(new T.TorusGeometry(.19,.03,7,24),shade(col,.7),0,1.88,0,PI/2);
 k.add(bend(new T.SphereGeometry(.3,24,7,0,2*PI,0,PI*.3),v=>{v.y=(v.y-.17)*.8}),(X,Y,Z)=>X*Z>0?shade(col,1.05):0xb8a888,.6,1.28,.1,PI/2,0,0).add(new T.TorusGeometry(.245,.018,6,26),0x7a828a,.6,1.28,.13);
 const g=new T.Group();g.add(k.mesh());return g}

// ---- standing one on the ground. There can be one in each town, and one of your own
const sites=[],bin=m=>m.traverse(q=>{if(q.isMesh)q.geometry.dispose()}),near=p=>p.x>176?3:dist(p,TOWN[0])<dist(p,TOWN[1])?0:1;
const okM=new T.MeshBasicMaterial({color:0x8fd0ff,transparent:true,opacity:.42,depthWrite:false}),noM=new T.MeshBasicMaterial({color:0xff6a5a,transparent:true,opacity:.42,depthWrite:false});
const ground=(o,y)=>(x,z)=>{const p=world(o,x,z);return height(p.x,p.z)-y};
function mesh(o,st){const y=level(o),g=ground(o,y),m=st?build(st,o,g):pegs(g);m.position.set(o.x,y,o.z);m.rotation.y=o.ry;return m}
function clear(o){if(!o.m)return;scene.remove(o.m);for(const f of o.fades)W.fades.splice(W.fades.indexOf(f),1);for(const p of o.puffs){const i=W.puffs.indexOf(p);if(i>=0)W.puffs.splice(i,1);scene.remove(p[0]);p[0].material.dispose()}bin(o.m);for(const k of o.cells)W.block[k]=0;o.cells=[];o.due=[];o.m=null}
// close the squares under the house, the targets and the straw men
function shut(o){const here=o.st>1?L.hero?L.hero():h.hero():null;o.cells=[];o.due=[];if(o.st<2)return;for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++){const X=Math.floor(o.x+i)+.5,Z=Math.floor(o.z+j)+.5,p=local(o,X,Z);if(!within(p.x,p.z,.34)&&!(o.st>=LAST&&[...BUTTS,...MEN].some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.56)))continue;const k=W.cell(X,Z);if(W.block[k])continue;if(W.cell(here.x,here.z)===k){o.due.push(k);continue}W.block[k]=1;o.cells.push(k)}}
function stand(o,st){clear(o);o.st=st;if(st>=LAST)o.got={};o.m=mesh(o,st);o.y=o.m.position.y;o.fades=[];o.puffs=[];scene.add(o.m);shut(o);
 if(st>1)for(const x of[-3,0,3]){const p=world(o,x,CZ);W.fader(o.m,p.x,p.z,3);o.fades.push(W.fades[W.fades.length-1])}
 const d=world(o,DX,F+.75),f=world(o,DX,F+1.5);let out=f;for(let r=0;r<3&&!free(out.x,out.z);r+=.25)out=world(o,DX,F+1.5+r);o.door={x:out.x,z:out.z,face:o.ry};o.men=[];o.butts=[];o.list=[];
 if(st<LAST)o.list.push({kind:'plot',name:o.owner==='you'?'your barracks site':`the barracks site`,x:d.x,z:d.z,h:1.2,r:1,reach:2.6,site:o});else{o.list.push({kind:'barracks',name:'the barracks',x:d.x,z:d.z,h:1.4,r:1,reach:2.2,site:o});
  const col=Colours.OF[flies(o)].main;MEN.forEach((q,i)=>{const p=world(o,q.x,q.z),m=man(i,col),y=height(p.x,p.z);m.position.set(q.x,y-o.y,q.z);m.rotation.y=PI/2;o.m.add(m);const e={kind:'dummy',name:'the straw man',x:p.x,z:p.z,h:1.3,r:.8,reach:1.95,m,hit:0,dir:0,site:o};o.men.push(e);o.list.push(e)});
  BUTTS.forEach(q=>{const p=world(o,q.x,q.z),m=butt(),y=height(p.x,p.z);m.position.set(q.x,y-o.y,q.z);m.rotation.y=-PI/2;o.m.add(m);const e={kind:'butt',name:'the target',x:p.x,z:p.z,h:1.2,r:.8,reach:1.9,m,hit:0,y,face:o.ry-PI/2,stuck:[],site:o};o.butts.push(e);o.list.push(e)})}
 // smoke from the chimney
 if(st>4&&W.halo){const p=world(o,-3.65,CZ-1.35);for(let i=0;i<4;i++){const y=o.y+6.4,m=W.halo(p.x,y,p.z,1,0x9a90b8,.2);m.material.blending=T.NormalBlending;const q=[m,p.x,y,p.z,i/4];W.puffs.push(q);o.puffs.push(q)}}
 return o}
function remove(o){clear(o);for(const[a,j,was]of o.mown){a.instanceMatrix.array.set(was,j);a.instanceMatrix.needsUpdate=true}const i=sites.indexOf(o);if(i>=0)sites.splice(i,1);fresh=true}
// the plants under the floor are shrunk away, and come back if it is taken down
function mow(o){for(const q of W.tiles.values()){if(Math.hypot(q.x-o.x,q.z-o.z)>50)continue;for(const{o:a}of q.extra){if(o.done.has(a))continue;o.done.add(a);const v=a.instanceMatrix.array;let any=0;for(let i=0;i<a.count;i++){const j=i*16,p=local(o,v[j+12],v[j+14]);if(!within(p.x,p.z,.1)&&!(Math.hypot(p.x-DX,(p.z-F-.8)*.8)<.8))continue;o.mown.push([a,j,v.slice(j,j+12)]);v.fill(0,j,j+12);any=1}if(any)a.instanceMatrix.needsUpdate=true}}}

// ---- the same few calls for you and for a builder's crew
// '' if it can stand there, or the reason why not
function fits(x,z,ry,owner){const o={x,z,ry};if(owner==='you'&&h.taken(x,z,7))return'It is too close to another building.';let lo=99,hi=-99;if(sites.some(q=>dist(q,o)<17))return'There is a barracks here already.';const b=home.house,s=home.stable,own=[home.tent,home.roll,home.fire].filter(Boolean),door=b&&{x:b.x+sin(b.ry)*3.6,z:b.z+cos(b.ry)*3.6};
 if(b&&Math.hypot(b.x-x,b.z-z)<9||s&&Math.hypot(s.x-x,s.z-z)<9)return'It is too close to your house.';
 for(let a=AREA[0];a<=AREA[1]+.01;a+=.73)for(let c=AREA[2];c<=AREA[3]+.01;c+=.73){const p=world(o,a,c);if(W.rim(p.x,p.z)>-13)return'It is too close to the cliffs.';if(W.paved(p.x,p.z)>.2||W.pathDist(p.x,p.z)<.8)return'People need to use that path.';if(W.POOLS.some(q=>W.shore(q,p.x,p.z)<.5)||W.stream(p.x,p.z)<4)return'The ground is too wet here.';if(door&&dist(p,door)<1.4)return'That would block your own front door.';if(!free(p.x,p.z)||own.some(q=>dist(q,p)<1.2))return'Something is in the way.';const y=height(p.x,p.z);if(within(a,c,.3)){lo=Math.min(lo,y);hi=Math.max(hi,y)}}
 return hi-lo>1.3?'The ground is too steep here.':''}
// a good spot for a town, or null when it has a barracks already or there is no room left
function plot(town){if(sites.some(o=>o.town===town))return null;for(const[x,z,ry]of PLOTS[town]||[])if(!fits(x,z,ry))return{x,z,ry};return null}
function found(p,{owner='town',town}={}){const o={x:p.x,z:p.z,ry:wrap(p.ry),owner,town:town??near(p),st:0,got:{},cells:[],due:[],fades:[],puffs:[],mown:[],done:new WeakSet(),mowAt:0};
 // your own serves the nearest town if it is close by and has none. Otherwise it has people of its own
 o.serves=owner==='you'?dist(p,TOWN[o.town])<70&&!sites.some(q=>q.town===o.town&&q.serves):true;
 o.lacks=()=>o.st>=LAST?[]:Object.entries(STAGES[o.st].need).map(([k,n])=>[k,n-(o.got[k]||0)]).filter(q=>q[1]>0);
 o.put=(k,n)=>{const q=(o.lacks().find(l=>l[0]===k)||[0,0])[1],m=clamp(Math.floor(n),0,q);if(m)o.got[k]=(o.got[k]||0)+m;return m};o.ready=()=>o.st<LAST&&!o.lacks().length;o.redo=()=>{o.stale=0;stand(o,o.st)};o.raise=late=>{if(!o.ready())return false;o.got={};if(late&&o.st+1<LAST){o.st++;o.stale=1;return true}o.stale=0;stand(o,o.st+1);if(o.st>=LAST){fresh=false;dressed(o)}return true};
 // somewhere clear to stand and hammer, a different side for each n
 o.stand=(n=0)=>{const l=[[-3.4,F+1,PI],[1.4,F+1,PI],[-HA-1.1,CZ,PI/2],[HA+1.1,CZ,-PI/2],[3.4,F+1,PI],[DX,F+1.1,PI]];for(let i=0;i<l.length;i++){const[x,z,f]=l[(o.st+n+i)%l.length],p=world(o,x,z);if(free(p.x,p.z))return{...p,face:wrap(o.ry+f)}}return{...o.door,face:wrap(o.ry+PI)}};
 sites.push(o);stand(o,0);return o}
const yours=()=>sites.find(o=>o.owner==='you'),whole=o=>o.st>=LAST;

// ---- choosing the spot, as for a house: blue where it can stand and red where it cannot
let ghost=null;
function choose(){h.close();if(W.room.on)return h.log('Not in here. Go outside first.');home.drop();drop();const g=build(LAST,{town:near(h.hero())});g.traverse(o=>{if(o.isMesh)o.castShadow=false});scene.add(g);ghost={kind:'barracks',g,turn:0,why:null};$('#place').hidden=false;$('#place p').textContent='A barracks';aim(h.hero())}
function aim(p){const q=ghost,a=p.face;q.x=p.x+sin(a)*AHEAD;q.z=p.z+cos(a)*AHEAD;q.ry=a+PI+q.turn;const why=fits(q.x,q.z,q.ry,'you');q.g.position.set(q.x,level(q)+.02,q.z);q.g.rotation.y=q.ry;if(why!==q.why){q.why=why;q.g.traverse(o=>{if(o.isMesh)o.material=why?noM:okM});$('#place span').textContent=why||'Good ground.';$('#place').classList.toggle('bad',!!why);$('#place .yes').disabled=!!why}}
function drop(){if(!ghost)return;scene.remove(ghost.g);bin(ghost.g);ghost=null;$('#place').hidden=true}
function settle(){const q=ghost;if(!q||q.why)return;drop();h.sfx.bench();const o=found(q,{owner:'you'});h.log(`You peg out the barracks. ${o.serves?`The ${TOWN[o.town].name} watch will use it when it is done.`:'It is a good way from town, so it will have a headmaster and recruits of its own.'} The footing comes first, and that is all stone.`,'b');h.save()}

// ---- raising it, with the same hammer as the house: strike as the ring meets the nail
let nails=null;const PACE=1.05,knock=k=>{h.sfx.hiss('bandpass',1500+R()*300,1.1,.22*k,.035);h.sfx.tone(230+R()*30,.24*k,.09,{to:150});h.sfx.tone(590+R()*60,.09*k,.05)};
function takeUp(o){const next=mesh(o,o.st+1);next.traverse(q=>{if(q.isMesh)q.material=okM,q.castShadow=false});next.scale.setScalar(1.004);scene.add(next);nails={o,next,at:0,done:0,sw:0,need:9,run:0};$('#nail').hidden=false;$('#nail p').textContent='Strike with E as the ring meets the nail';h.close();h.act({k:'build',e:o.list[0],t:0,c:.2})}
function putDown(){if(!nails)return;scene.remove(nails.next);bin(nails.next);nails=null;$('#nail').hidden=true}
function blow(){const n=nails;if(!n||n.sw>0)return;const off=Math.abs(n.at-.8);n.q=off<.055?1:off<.13?.7:.3;n.sw=.0001}
function pound(a,dt){const n=nails;if(!n)return h.stop();a.t+=dt;n.at=(n.at+dt/PACE)%1;if(n.sw>0){const was=n.sw;n.sw+=dt/.42;a.c=.3+.62*Math.min(1,n.sw);if(was<.64&&n.sw>=.64){knock(.7+.5*n.q);n.done+=n.q;n.run=n.q===1?n.run+1:0;$('#nail p').textContent=n.q===1?n.run>2?`Clean! ${n.run} in a row.`:'Clean. Right on the head.':n.q>.5?'Good enough.':'Bent it. Wait for the ring.';h.dust(a.e,n.q)}if(n.sw>=1)n.sw=0}else a.c+=(.3-a.c)*Math.min(1,dt*10);
 const r=n.sw>0?0:Math.max(0,.8-n.at)/.8,ring=$('#nail circle.ring');ring.setAttribute('r',15+44*r);ring.style.opacity=n.at>.93||n.sw>0?0:1;$('#nail i').style.width=Math.min(1,n.done/n.need)*100+'%';if(n.done>=n.need&&n.sw===0){const o=n.o;h.stop();if(!o.raise())return;h.xp('Crafting',16+o.st*8);h.sfx.thud();done(o);h.save()}}
function done(o){const st=o.st;h.log(st>=LAST?`The barracks is finished. ${o.serves?`The ${TOWN[o.town].name} watch will`:'A headmaster and two recruits'} ${o.serves?'come here to rest':'have moved in'}. Go in by the ${o.town===3?'gate':'round door'}.`:`${ST(o)[st-1].n} finished. Next: ${ST(o)[st].n.toLowerCase()}.`,'b');if(st>=LAST)h.banner('A barracks','Beds for the watch, and straw to practise on',4)}

// ---- the panels
function deliver(o){let any=0;for(const[k,n]of o.lacks()){const q=o.put(k,Math.min(n,h.count(k)));if(q){h.take(k,q);any+=q}}if(any){h.sfx.bench();if(o.owner!=='you')h.log('The town is grateful for the help.','g');h.save()}else h.log('You are not carrying anything this stage needs.');site(o)}
function site(o){const st=o.st,q=ST(o)[st],l=o.lacks(),mine=o.owner==='you',carry=l.some(([k])=>h.count(k)>0);h.panel(mine?'Your barracks':`${TOWN[o.town].name} barracks`,`Stage ${st+1} of ${LAST}: ${q.n.toLowerCase()}. ${q.d}${mine?'':' The builders put it up, but you may bring them what they need.'}`,[...ST(o).map((g,i)=>({icon:g.icon,name:g.n,info:i<st?'Finished':i===st?'What is stacked here so far':'Later',cost:i<st?'':Object.entries(g.need).map(([k,n])=>{const c=o.got[k]||0;return i===st?`<em class="${c>=n?'ok':'no'}">${c}/${n} ${h.name(k)}</em>`:`<em>${n} ${h.name(k)}</em>`}).join(' '),off:i!==st||(l.length?!carry:!mine),label:i<st?'Done':i>st?'Later':l.length?'Put in':mine?'Build':'Ready',go:()=>l.length?deliver(o):takeUp(o)})),...(mine?[raze(o)]:[])])}
const raze=o=>({icon:'stick',name:'Take it down',info:'Clear the ground. You get back what is stacked here and half of what is built.',cost:'',label:'Clear it',go:()=>h.panel('Take down the barracks?','Whoever sleeps here will have to find another bed.',[{icon:'stick',name:'Yes, take it down',info:'You can mark out another whenever you like',cost:'',label:'Take down',go:()=>{const back={...o.got};for(let i=0;i<o.st;i++)for(const k in STAGES[i].need)back[k]=(back[k]||0)+(STAGES[i].need[k]>>1);remove(o);h.wreck.leave(o,back,'the barracks');h.close();h.save()}},{icon:'key',name:'No, leave it standing',info:'',cost:'',label:'Keep it',go:()=>h.close()}])});
function offers(){const o=yours(),sum={};for(const s of STAGES)for(const k in s.need)sum[k]=(sum[k]||0)+s.need[k];return[{icon:'house',name:'A barracks for the watch',info:o?whole(o)?'Standing, and lived in.':`Stage ${o.st+1} of ${LAST}. Go to the site to work on it.`:'Beds, a hearth and a practice yard, in six stages. Needs a wide, fairly level piece of ground.',cost:o?'':`About ${sum.log} timber, ${sum.stick} kindling and ${sum.stone} stones, brought a load at a time`,off:!!o,label:o?'Built':'Mark out',go:choose},...(o&&whole(o)?[{...raze(o),name:'Take down your barracks'}]:[]),...(h.more?h.more():[])]}

// ---- inside. One hall, far off the edge of the map, used for whichever barracks you walk into
const X=1120,Z=1000,RA=7.4,RB=4.4,TOP=2.7,PEAK=4.7,hall=outline(RA,RB,4),BED=2.02;
const BUNKS=[-3.1,-.75,1.6].flatMap((x,i)=>[{x,z:-3.35,h:.56,i,up:0},{x,z:-3.35,h:1.72,i,up:1}]),SPARE=BUNKS[4],LOW=[BUNKS[0],BUNKS[2]],HIGH=[BUNKS[1],BUNKS[3],BUNKS[5]],HEAD={x:6.2,z:-2.3,h:.62,ry:0,head:1,up:0};
const LONG={x:-3.3,z:1.25,w:1.25,d:.5},ROUND={x:2.35,z:1.7,r:.66},DESK={x:5.35,z:1.1,w:.42,d:.85};
const SEATS=[[LONG.x-.65,LONG.z+.86,PI,'long',0],[LONG.x+.65,LONG.z-.86,0,'long',1],[LONG.x+.65,LONG.z+.86,PI,'long',2],[LONG.x-.65,LONG.z-.86,0,'long',3],[-5.15,-1.0,-PI/2-.25,'fire',0],[-5.15,.55,-PI/2+.25,'fire',1],...[-1.9,.2,2.3].map((a,i)=>[ROUND.x+sin(a)*1.03,ROUND.z+cos(a)*1.03,wrap(a+PI),'dice',i])].map(([x,z,f,t,n])=>({x,z,f,t,n})),CHAIR={x:6.1,z:1.1,f:-PI/2,t:'desk',n:0};
const RECTS=[...[0,1,2].map(i=>[BUNKS[i*2].x,-3.35,1.1,.5]),[HEAD.x,HEAD.z,.55,1.1],[LONG.x,LONG.z,LONG.w,LONG.d],[DESK.x,DESK.z,DESK.w,DESK.d],[-6.75,-.2,.6,1.35],[4.55,-3.05,.12,1.25],[-5.55,-3.45,.75,.35],[3.7,-3.95,.55,.25],[5.0,3.5,.8,.4]];
const inFree=(x,z)=>{const a=x-X,b=z-Z;if(Math.pow(Math.abs(a)/(RA-.4),4)+Math.pow(Math.abs(b)/(RB-.4),4)>1)return false;if(RECTS.some(([u,v,w,d])=>Math.abs(a-u)<w+.2&&Math.abs(b-v)<d+.2)||Math.hypot(a-ROUND.x,b-ROUND.z)<ROUND.r+.2)return false;return![...SEATS,CHAIR].some(s=>Math.hypot(a-s.x,b-s.z)<.34)};
const room=new T.Scene();room.background=new T.Color(0x0a0910);(W.rooms||=[]).push(room);let made=false,on=null,self=null,fire,hemi,day,lamps=[],panes=[],screens=[],quilts=new Map();
const E=(kind,name,x,z,y,o={})=>({kind,name,x:X+x,z:Z+z,h:y,r:.9,...o}),out=E('bout','the yard',0,RB-.3,1.5),hearth=E('fire','the hearth',-6.1,-.2,1.1,{reach:1.5}),roster=E('roster','the roster',3.7,-3.6,1.5,{reach:1.5}),bunk=E('bunk','the spare bunk',SPARE.x,SPARE.z+.45,.8,{reach:1.4,lie:{x:X+SPARE.x,z:Z+SPARE.z,ry:PI/2,y:SPARE.h,half:.42,get cover(){return quilts.get(SPARE)}}}),SIT=SEATS.map(s=>E('stool',s.t==='fire'?'by the fire':'at the table',s.x,s.z,.75,{reach:1.05,s:1,seat:s}));
const inner=m=>new T.MeshPhongMaterial({vertexColors:true,map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale,shininess:4,specular:0x0c0c10,side:T.FrontSide,defines:{NOWX:1}}),put=(q,m)=>{const o=q.mesh(m);o.position.set(X,0,Z);room.add(o);if(m===glow)o.castShadow=false;return o};
const oak=(c=0x7a5a40)=>(x,y,z)=>new T.Color(c).multiplyScalar(.82+.2*Math.abs(sin(x*13+sin(z*4)*.6)));
const quiltMesh=(w,l,col)=>{const k=new Kit(true);k.add(new T.PlaneGeometry(w,l,18,20).rotateX(-PI/2),(x,y,z)=>new T.Color(col).multiplyScalar(.8+.22*Math.abs(sin(x*40)*sin(z*40))+(Math.abs(z)>l/2-.09?.25:0)));const m=k.mesh(cloth);m.castShadow=false;m.material=m.material.clone();m.material.side=T.DoubleSide;return m};
function furnish(){made=true;const k=new Kit(true),st=new Kit(true),w=new Kit(true),g=new Kit(),c=new Kit(true);k.uv=.6;st.uv=.5;w.uv=.5;c.uv=.9;
 // each side of the room can be put away when it stands between you and the view
 const side=(nx,nz,d,f,m)=>{const q=new Kit(true),l=new Kit(),s=new Kit(true);q.uv=.6;s.uv=.9;f(q,l,s);const ms=[put(q,m)];if(l.p.length)ms.push(put(l,glow));if(s.p.length)ms.push(put(s,cloth));screens.push([nx,nz,d,ms])};
 // floor boards, cut to the shape of the walls
 {const n=30;for(let i=0;i<n;i++){const z=-RB+(i+.5)*2*RB/n,len=RA*Math.pow(Math.max(0,1-Math.pow(Math.abs(z)/(RB+.05),4)),.25);for(let o=-len;o<len-.05;){const e=Math.min(len-o,1.4+R()*2.2);w.add(box(e-.02,.05,2*RB/n-.02),shade(0x6b4e38,.7+R()*.42),o+e/2,-.022+R()*.006,z);o+=e}}}
 // walls and roof in one skin, seen only from the inside
 {const U=120,ys=[-.05,.35,.9,1.5,2.1,TOP,3.1,3.6,4.1,4.5,PEAK],p=[],ix=[];for(const y of ys)for(let i=0;i<=U;i++){const a=i/U*2*PI;const v=clamp((y-TOP)/(PEAK-TOP),0,1),e=hall(a,.12+.12*sin(clamp(y/TOP,0,1)*PI));const q=Math.pow(v,1.15);p.push(mix(e[0],clamp(e[0],-4.6,4.6),q),y+(v>.9?.12*(e[0]/7)**2:0),mix(e[1],0,q))}for(let j=0;j<ys.length-1;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i,b=a+1,q=a+U+1,d=q+1;ix.push(a,b,q,b,d,q)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();const nn=q.attributes.normal.array;let s=0;for(let i=0;i<nn.length;i+=3)s+=nn[i]*p[i]+nn[i+2]*p[i+2];if(s>0){for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];q.setIndex(ix);q.computeVertexNormals()}
  w.add(q,(x,y,z)=>{const a=Math.abs(z)>RB-.5||y>TOP?x:z,n=Math.floor(a*3.4),r=Math.abs(sin(n*12.9))*.4,line=Math.abs(a*3.4-n-.5)>.43?.55:1;return new T.Color(y>TOP?0x5f4838:0x8a6a50).multiplyScalar((.62+r)*line*(.7+.3*smooth(0,1.2,y)))})}
 // ribs, like the inside of a boat turned over
 for(const x of[-4.7,-2,.45,2.95,5.2])for(const e of[-1,1]){const zz=e*hall(Math.atan2(RB,x))[1]*1.0,Zw=e*RB*.985;side(0,e,RB-.3,q=>{q.add(tube([[x,-.05,Zw*.93],[x+.03,.9,Zw*.985],[x,1.9,Zw*.98],[x-.02,TOP+.1,Zw*.9],[x,3.7,Zw*.5],[x,PEAK-.1,0]],.095,30),shade(C.wood,1.45))})}
 k.add(tube([[-5,PEAK+.02,0],[-2,PEAK-.08,0],[2,PEAK-.08,0],[5,PEAK+.02,0]],.12,24),shade(C.wood,1.3));for(const x of[-2,2.95])side(0,1,3.4,q=>q.add(tube([[x,2.86,-RB*.9],[x+.05,2.95,0],[x,2.86,RB*.9]],.09,20),shade(C.wood,1.35)));
 // the hearth, at the left-hand end: a wide arch of stones, a hood, a pot, and a mantel with mugs
 {const M=at(-RA+.72,0,-.2,PI/2),S=(...a)=>st.add(...a,M),K=(...a)=>k.add(...a,M),z0=0;for(const e of[-1,1])for(let j=0;j<6;j++)S(bend(box(.5,.27,.86,3,2,3),v=>{v.x+=sin(v.y*9+j)*.014;v.z+=sin(v.x*11+j)*.014}),shade(C.stone,.85+R()*.4),e*(1.05+(j&1?.04:0)),.14+j*.27,0,0,(R()-.5)*.06,0,1,1,1);
  for(let i=0;i<9;i++){const a=(i-4)*.17;S(box(.35,.38,.9),shade(C.stone,.85+R()*.4),sin(a)*2.05,1.62+cos(a)*1.9-1.9,0,0,0,-a,1,1,1)}S(bend(box(2.6,2.9,.8,8,12,3),v=>{const q=v.y/2.9+.5;v.x*=1-.5*q;v.z=v.z*(1-.3*q)-.12*q;v.x+=sin(v.y*7)*.02}),(x,y,z)=>new T.Color(C.stone).multiplyScalar(.75+.3*Math.abs(sin(y*8+sin(x*5)))),0,3.25,-.1,0,0,0,1,1,1);
  S(box(1.7,1.65,.08),0x15110f,0,.8,-.36,0,0,0,1,1,1);S(box(2.9,.14,1.5),shade(C.stone,.95),0,.03,.36,0,0,0,1,1,1);for(let i=0;i<11;i++)S(bend(ball(.14,9,7),v=>{v.y*=.7}),shade(C.dstone,.9+R()*.4),(i-5)*.24,.15,.92+sin(i*2)*.03,0,0,0,1,1,1);
  K(box(2.8,.13,.44),shade(C.wood,1.6),0,2.0,.48,0,0,0,1,1,1);for(let i=0;i<5;i++)K(lathe([[.045,0],[.05,.03],[.047,.11],[.04,.115],[.038,.02]],12),shade(0x8a6a48,.8+R()*.5),-.5+i*.17,2.07,.5,0,0,0,1,1,1);
  K(cyl(.018,.018,1.6,6),0x22242a,0,1.42,.18,0,0,PI/2,1,1,1);K(cyl(.01,.01,.36,5),0x22242a,0,1.24,.18,0,0,0,1,1,1);K(lathe([[.03,0],[.26,.06],[.33,.24],[.27,.42],[.29,.45]],20),0x2a2c33,0,.62,.18,0,0,0,1,1,1);for(const[x,a]of[[-.2,.5],[.2,-.45],[0,.05]])K(cyl(.08,.09,.95,9),0x3a2a22,x,.2,.26,PI/2,a,0,1,1,1);for(const x of[-1.15,1.15]){K(cyl(.03,.036,.13,10),0xe8dcc0,x,2.13,.5,0,0,0,1,1,1);g.add(lathe([[.004,0],[.018,.025],[.012,.05],[.002,.085]],7),0xffd98a,x,2.2,.5,0,0,0,1,1,1,M)}
  W.logs(k,-6.55,0,-2.0,.35,4,.62)}
 // six bunks in three frames along the back wall. Rounded posts, a rail to keep you in, a ladder, a blanket of the watch's colours
 for(let i=0;i<3;i++){const x=BUNKS[i*2].x,z=-3.35;side(0,-1,RB-.6,(k,l,c)=>{for(const a of[-1.1,1.1])for(const b of[-.46,.46])k.add(bend(cyl(.05,.065,2.35,10,1),v=>{v.x+=.02*sin(v.y*3+a);}),shade(C.wood,1.6),x+a,1.17,z+b).add(ball(.075,12,9),shade(C.wood,1.9),x+a,2.37,z+b);
  for(const y of[.36,1.52]){for(const b of[-.46,.46])k.add(box(2.16,.17,.06),shade(0x7a5a40,1.05),x,y,z+b);for(const a of[-1.08,1.08])k.add(bend(box(.06,.5,.86,1,4,6),v=>{if(v.y>0)v.y+=.1*(1-(v.z/.43)**2)}),shade(0x7a5a40,1.15),x+a,y+.2,z);c.add(bend(box(2.06,.18,.84,14,3,7),v=>{v.y+=.015*sin(v.x*7)*sin(v.z*5)}),0xcfc4a6,x,y+.1,z);c.add(bend(ball(1,18,12),v=>v.set(v.x*.2,v.y*.1+.03*(1-v.x*v.x)*(1-v.z*v.z),v.z*.34)),0xe9e2d0,x-.82,y+.23,z)}
  k.add(tube([[x-.35,1.92,z+.47],[x+.3,1.9,z+.48],[x+.66,1.92,z+.47]],.032,10),shade(C.wood,1.8));for(const a of[-.35,.66])k.add(cyl(.028,.028,.34,7),shade(C.wood,1.7),x+a,1.76,z+.47);
  // the ladder
  for(const a of[.76,1.02])k.add(tube([[x+a,0,z+.72],[x+a,1.0,z+.62],[x+a,2.05,z+.5]],.03,8),shade(C.wood,1.8));for(let j=0;j<5;j++)k.add(cyl(.022,.022,.28,7),shade(C.wood,1.9),x+.89,.3+j*.34,z+.7-j*.035,0,0,PI/2);
  // boots and a small chest underneath
  k.add(box(.62,.26,.4),oak(0x6a4a30),x-.45,.13,z+.12).add(box(.66,.06,.44),oak(0x7a5636),x-.45,.28,z+.12);for(const e of[0,.13])k.add(bend(ball(.09,10,8),v=>{v.z*=1.5;v.y*=.8}),0x3a281c,x+.38+e,.07,z+.6).add(cyl(.05,.055,.2,10),0x3a281c,x+.38+e,.17,z+.55)})}
 for(const b of[...BUNKS,HEAD]){const m=quiltMesh(b.head?1.06:.92,1.46,b.head?0x7a3f48:0x44608c);const f=b.ry??PI/2;m.position.set(X+b.x+sin(f)*.27,b.h+.055,Z+b.z+cos(f)*.27);m.rotation.y=f;m.userData.c=[0,0,-.27];room.add(m);quilts.set(b,m);(b.head?null:screens.find(s=>s[1]===-1&&s[2]===RB-.6&&s[3].x===b.i))}
 // the headmaster's corner: a proper bed behind a woven screen, a desk with a ledger, and the roster on the wall
 {const{x,z}=HEAD;for(const[a,b]of[[-.52,-1.05],[.52,-1.05],[-.52,1.05],[.52,1.05]])k.add(bend(cyl(.05,.065,b<0?1.3:.76,9),v=>{v.x+=.02*sin(v.y*7)}),shade(C.wood,1.6),x+a,b<0?.64:.38,z+b).add(ball(.07,10,8),shade(C.wood,1.9),x+a,b<0?1.33:.8,z+b);k.add(bend(box(1.02,.62,.07,10,4,1),v=>{if(v.y>0)v.y+=.12*(1-(v.x*2)**2)}),shade(C.plank,1.25),x,.84,z-1.05).add(box(1.02,.24,.07),shade(C.plank,1.2),x,.44,z+1.05);for(const e of[-1,1])k.add(box(.07,.2,2.05),shade(C.plank,1.2),x+e*.52,.36,z);c.add(bend(box(.98,.24,2,8,3,14),v=>{v.y+=.02*sin(v.x*7)*sin(v.z*5)}),0xd8cdb0,x,.48,z).add(bend(ball(1,20,14),v=>v.set(v.x*.36,v.y*.1+.03*(1-v.x*v.x)*(1-v.z*v.z),v.z*.2)),0xefe8d6,x,.68,z-.74)}
 side(.2,-1,2.1,q=>{const x=4.55;for(const z of[-4.2,-3.05,-1.85])q.add(cyl(.04,.055,1.75,9),shade(C.wood,1.7),x,.87,z).add(ball(.06,10,8),shade(C.wood,2),x,1.77,z);for(let i=0;i<13;i++)q.add(tube([[x+.03*(i&1?1:-1),.22+i*.115,-4.2],[x-.03*(i&1?1:-1),.22+i*.115,-3.05],[x+.03*(i&1?1:-1),.22+i*.115,-1.85]],.03,14,6),shade(0x8a6a44,.8+R()*.4))});
 {const{x,z}=DESK;k.add(bend(box(.84,.07,1.7,4,1,12),v=>{v.x+=.03*sin(v.z*4)}),oak(0x8a6244),x,.75,z);for(const a of[-.32,.32])for(const b of[-.72,.72])k.add(cyl(.035,.045,.74,8),shade(C.wood,1.5),x+a,.37,z+b);k.add(box(.34,.05,.5),0x5a2f2c,x+.05,.81,z).add(bend(box(.3,.02,.46,6,1,2),v=>{v.y+=.012*sin(v.z*14)}),0xe8dcc0,x+.05,.84,z).add(cone(.03,.05,10),0x22242a,x-.2,.81,z+.42).add(tube([[x-.2,.82,z+.42],[x-.14,.95,z+.45],[x-.04,1.06,z+.44]],.006,6,5),0xe8e4d8);k.add(cyl(.03,.036,.16,10),0xe8dcc0,x-.18,.86,z-.55);g.add(lathe([[.004,0],[.018,.025],[.012,.05],[.002,.085]],7),0xffd98a,x-.18,.95,z-.55)}
 {const x=3.7,z=-4.0;side(0,-1,RB-.7,(q,l,s)=>{for(const e of[-1,1])q.add(cyl(.04,.05,1.9,8),shade(C.wood,1.6),x+e*.5,.95,z);q.add(bend(box(1.06,.95,.05,8,6,1),v=>{v.y+=.03*(1-(v.x*2)**2)}),oak(0x7a5636),x,1.4,z+.03);for(let i=0;i<8;i++)s.add(bend(box(.2,.15,.006,4,3,1),v=>{v.z+=.02*v.y}),shade(0xe8dcc0,.8+R()*.25),x-.33+i%4*.22,1.62-(i>3?.32:0)+(R()-.5)*.03,z+.075,0,0,(R()-.5)*.12);for(let i=0;i<8;i++)q.add(ball(.014,7,5),0xb0432f,x-.33+i%4*.22,1.69-(i>3?.32:0),z+.085)})}
 // tables, benches, chairs, mugs and candles
 const chair=(x,z,f)=>{const M=at(x,0,z,f),c=shade(0x7a5438,.85+R()*.35);k.add(new T.CylinderGeometry(.22,.2,.055,18),c,0,.43,-.02,0,0,0,1,1,1,M);for(let i=0;i<4;i++){const a=i*PI/2+PI/4;k.add(cyl(.02,.03,.43,7),shade(C.wood,1.5),sin(a)*.17,.215,cos(a)*.17-.02,.1*cos(a),0,-.1*sin(a),1,1,1,M)}for(const e of[-1,1])k.add(cyl(.016,.022,.56,7),shade(C.wood,1.6),e*.15,.7,-.21,-.12,0,e*-.06,1,1,1,M);k.add(bend(box(.4,.15,.03,8,1,1),v=>{v.z-=.05-v.x*v.x*1.2}),c,0,.91,-.2,-.12,0,0,1,1,1,M).add(bend(box(.36,.06,.025,8,1,1),v=>{v.z-=.05-v.x*v.x*1.2}),c,0,.68,-.17,-.12,0,0,1,1,1,M)};for(const s of[...SEATS,CHAIR])chair(s.x,s.z,s.f);
 const cup=(x,y,z)=>k.add(lathe([[.045,0],[.05,.03],[.047,.11],[.04,.115],[.038,.02]],12),shade(0x8a6a48,.8+R()*.5),x,y,z),candle=(x,y,z)=>{k.add(cyl(.03,.036,.13,10),0xe8dcc0,x,y+.065,z);g.add(lathe([[.004,0],[.018,.025],[.012,.05],[.002,.085]],7),0xffd98a,x,y+.14,z)};
 {const{x,z}=LONG;k.add(bend(box(2.55,.08,1.0,16,1,5),v=>{const q=1-.12*Math.pow(Math.abs(v.x)/1.27,3);v.z*=q;v.z+=.02*sin(v.x*4)}),oak(0x86603f),x,.74,z);for(const e of[-1,1])k.add(tube([[x+e*.95,0,z-.32],[x+e*.9,.38,z],[x+e*.95,.72,z+.28]],.055,8),shade(C.wood,1.5)).add(tube([[x+e*.95,0,z+.32],[x+e*.9,.38,z],[x+e*.95,.72,z-.28]],.055,8),shade(C.wood,1.5));candle(x-.05,.78,z);cup(x-.75,.78,z-.2);cup(x+.4,.78,z+.22);k.add(lathe([[.05,0],[.16,.05],[.2,.12],[.19,.125],[.13,.05]],20),0x8a5a42,x+.3,.78,z-.1).add(lathe([[.1,0],[.13,.1],[.11,.24],[.06,.32],[.07,.36]],16),0x5f7a80,x-.4,.78,z+.2).add(bend(ball(.15,14,10),v=>{v.y*=.6}),0xb98548,x+.85,.85,z+.05)}
 {const{x,z,r}=ROUND;k.add(new T.CylinderGeometry(r,r-.03,.07,32),oak(),x,.735,z).add(new T.TorusGeometry(r-.01,.03,6,36),shade(0x5a4030,1.1),x,.735,z,PI/2).add(cyl(.09,.13,.7,12),shade(C.wood,1.4),x,.35,z);for(let i=0;i<3;i++)k.add(cyl(.03,.05,.5,8),shade(C.wood,1.4),x+sin(i*2.1+.4)*.2,.1,z+cos(i*2.1+.4)*.2,PI/2-.25,i*2.1+.4,0);candle(x+.05,.77,z-.05);cup(x-.4,.77,z+.1);cup(x+.3,.77,z+.35);for(let i=0;i<3;i++)k.add(box(.05,.05,.05),0xf0e6cc,x-.12+i*.09,.795,z+.18-(i&1)*.08,0,i)}
 // swords and shields along the left of the back wall, cloaks by the door
 side(0,-1,RB-.7,(q,l,s)=>{const x=-5.55,z=-3.55;for(const e of[-1,1])q.add(cyl(.04,.05,1.15,8),shade(C.wood,1.7),x+e*.62,.57,z);for(const y of[.32,.95])q.add(cyl(.03,.03,1.4,8),shade(C.wood,1.8),x,y,z+.04,0,0,PI/2);for(let i=0;i<5;i++){const a=x-.44+i*.22;q.add(box(.045,.86,.014),0xa9b3ba,a,.6,z+.14,-.12).add(box(.17,.03,.04),0x9a8045,a,1.04,z+.09).add(cyl(.016,.016,.16,7),0x4a3024,a,1.13,z+.08).add(ball(.024,9,7),0x9a8045,a,1.22,z+.07)}
  for(const[a,y,col]of[[x-.35,1.85,0x44608c],[x+.4,1.95,0x7a5238]])q.add(bend(new T.SphereGeometry(.34,26,8,0,2*PI,0,PI*.32),v=>{v.y=(v.y-.11)*.9}),(X,Y,Z)=>Math.abs(sin(Math.atan2(X,Z)*3))<.12?0xc9a45c:shade(col,1),a,y,-4.12+.0,PI/2,0,0,1.05).add(new T.TorusGeometry(.32,.02,7,30),0x8b949e,a,y,-4.08).add(ball(.07,12,8),0xa8b0b6,a,y,-4.0)});
 side(0,1,RB-.5,(q,l,s)=>{const M=at(0,0,RB-.08,PI);for(let i=0;i<6;i++){const x=(i-2.5)*.21,H=1.0*Math.sqrt(Math.max(.05,1-(x/.74)**2));q.add(box(.2,1.0+H,.07),shade(0x7a5238,.8+R()*.35),x,(1+H)/2,0,0,0,0,1,1,1,M)}q.add(bend(new T.TorusGeometry(.76,.11,10,34,PI*1.1),v=>{v.y*=1.36}),shade(C.wood,1.6),0,1,.03,0,0,-PI*.05,1,1,1,M);
  q.add(box(1.7,.1,.07),shade(C.plank,1.2),-2.3,1.8,.1,0,0,0,1,1,1,M);[0x2f3a5a,0x24505a,0x4a4038].forEach((col,i)=>s.add(bend(lathe([[.05,0],[.17,-.12],[.2,-.6],[.24,-1.05]],18,{folds:.12}),v=>{v.z*=.5}),col,-2.85+i*.55,1.76,.2,0,.2*i,0,1,1,1,M));W.barrel(q,5.0,0,3.5,.85);W.crate(q,4.35,0,3.55,.5,.3,0x9a7a4a)});
 // the banner of whoever holds the town, over the bunks
 for(const x of[-1.92,.42]){const m=Colours.hang({get side(){return Colours.holder(on?flies(on):0)},w:.55,h:1.25});m.position.set(X+x,3.175,Z-3.86);room.add(m)}
 // round windows
 const glass=(x,e)=>side(0,e,RB-.5,(q,l,s)=>{const M=at(x,1.75,e*(RB-.1),e>0?PI:0);q.add(new T.TorusGeometry(.4,.07,8,28),shade(C.wood,1.6),0,0,0,0,0,0,1,1,1,M).add(box(.8,.04,.05),shade(C.wood,1.6),0,0,0,0,0,0,1,1,1,M).add(box(.04,.8,.05),shade(C.wood,1.6),0,0,0,0,0,0,1,1,1,M);const p=new Kit();p.add(new T.CircleGeometry(.39,26),0xffffff,0,0,-.02,0,0,0,1,1,1,M);const m=p.mesh(new T.MeshBasicMaterial({color:0x8090c0}));m.castShadow=m.receiveShadow=false;m.position.set(X,0,Z);room.add(m);panes.push(m)});
 glass(2.9,1);glass(-4.2,1);glass(5.9,-1);
 // lanterns, and rugs
 for(const[x,y,z]of[[-3.3,2.75,.4],[2.35,2.75,.9]]){const q=new Kit(true),l=new Kit();q.add(cyl(.008,.008,1.6,4),0x2a2024,x,y+1.1,z).add(cone(.13,.12,10),0x5d5f6b,x,y+.32,z);l.add(lathe([[.03,0],[.12,.09],[.12,.2],[.03,.28]],10),C.glow,x,y,z);const a=[put(q),put(l,glow)];a.lamp={x:X+x,y,z:Z+z};screens.push([0,0,0,a])}
 for(const[x,z,q,f]of[[-5.2,-.2,1.05,1.25],[0,2.9,.9,.75],[6.1,-.7,.75,.6]])for(const[u,col]of[[1,0x33415c],[.93,0xc09a5a],[.84,0x5a3038],[.6,0xb98548],[.5,0x33415c]])c.add(new T.CircleGeometry(q*u,44).rotateX(-PI/2),col,x,.012+(1-u)*.012,z,0,0,0,1,1,f);
 put(k);put(st,inner(masonry));put(c,cloth);put(g,glow);put(w,inner(soft)).castShadow=false;
 {const f=Fire.make({roof:1,wide:1.5});f.position.set(X-RA+1.02,.13,Z-.2);room.add(f)}
 fire=new T.SpotLight(0xff9448,2.1,19,1.3,.8,1);fire.position.set(X-RA+1.7,1.35,Z-.2);fire.target.position.set(X+1,.5,Z-.2);fire.castShadow=true;fire.shadow.mapSize.set(1024,1024);fire.shadow.bias=-.002;fire.shadow.radius=3;fire.shadow.camera.near=.3;room.add(fire,fire.target);
 for(const[x,y,z,i,d]of[[-3.3,2.4,.9,.95,8],[2.35,2.4,1.4,.95,8],[5.4,1.8,.2,.7,6.5],[-.7,2.2,-1.9,.6,6.5]]){const l=new T.PointLight(0xffb868,i,d,1.4);l.position.set(X+x,y,Z+z);l.userData.i=i;room.add(l);lamps.push(l)}
 hemi=new T.HemisphereLight(0xb08a78,0x4a3038,.55);day=new T.DirectionalLight(0xbfd0ff,.2);day.position.set(X+3,6,Z+5);day.target.position.set(X,0,Z);room.add(hemi,day,day.target);W.fires.push({x:X-6.5,z:Z-.2})}

// ---- how they move in here and in the yard
const A=Motion.ACTS;
// up or down the ladder, hand over hand
A.rungs=(P,x)=>{const w=x*5.2,a=sin(w),b=-a;P.hip=[0,-.03,.02];P.sp=[.1,0,.04*a];P.hd=[-.25,0,0];P.f=[[-.1,.12+.14*a,.2,0,.05],[.1,.12+.14*b,.2,0,.05]];P.arm=[{at:[-.12,1.45+.16*b,.34],wide:.6,curl:.4},{at:[.12,1.45+.16*a,.34],wide:.6,curl:.4}];P.tool=null;P.cape=.02};
// a blade across the knees and a stone along it
A.hone=(P,x,o)=>{const w=sin(x*2.4);P.hip=[0,-.42,-.03];P.hr=[-.05,0,0];P.sp=[.3,0,0];P.hd=[.32,.05*sin(x*.4),0];P.f=[[-.17,0,.36,0,.2],[.17,0,.4,0,.24]];P.arm=[{at:[-.02+.17*w,.76,.42],wide:.6,curl:.3},{at:[.24,.72,.3],dir:[-1,.08,.12],wide:.6}];P.tool={a:[-1,.08,.12],e:[0,.2,1]};P.cape=.02};
// writing in the ledger, and looking up now and then
A.ledger=(P,x,o)=>{const u=smooth(.4,.7,sin(x*.27)),w=sin(x*7)*(1-u);P.hip=[0,-.42,-.03];P.hr=[-.05,0,0];P.sp=[.26-.14*u,0,0];P.hd=[.36*(1-u),.3*u*sin(x*.6),0];P.f=[[-.13,0,.34,0,.14],[.13,0,.4,0,.2]];P.arm=[{at:[-.18,.84,.42],wide:.5,curl:.2},{at:[.1+.03*w+.05*sin(x*.5),.86,.46],wide:.5,curl:.5}];P.tool=null;P.cape=.02};
// a bow for whoever is on the line. It is set in the left hand each moment, and the string follows the right
const shaft=()=>{const k=new Kit(true);k.add(cyl(.0065,.0065,.74,6),0x9a7d58,0,0,0,PI/2).add(cone(.014,.06,5),0x7f8a90,0,0,.395,PI/2);for(let i=0;i<3;i++){const a=i*2.094;k.add(box(.004,.034,.12),i?0xd9d2c0:0x9c3a2c,sin(a)*.02,cos(a)*.02,-.3,0,0,-a)}return k.mesh()};
const TIP=[new T.Vector3(0,.68,-.09),new T.Vector3(0,-.68,-.09)],UP=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3(),eu=new T.Euler();
function bowOf(){const g=new T.Group(),k=new Kit(true);for(const e of[-1,1])k.add(bend(cyl(.0085,.017,.66,8,16),v=>{const t=(v.y*e+.33)/.66;v.z+=.11*t*t*(1-.675*t*t)-.2*t*t*t}),0x6a4428,0,e*.375,0);k.add(cyl(.021,.021,.15,10),0x3a2418);const arms=k.mesh(),m=new T.MeshBasicMaterial({color:0xd8cfba}),str=[0,1].map(()=>new T.Mesh(new T.CylinderGeometry(.0028,.0028,1,4),m)),nock=shaft();g.add(arms,...str,nock);g.visible=false;scene.add(g);
 return{g,hide(){g.visible=false},show(q,u,on,a,el){q.root.updateMatrixWorld(true);g.visible=q.root.visible;g.position.copy(q.off.getWorldPosition(va));const n=on?.1:.03;g.position.x+=sin(a)*n;g.position.z+=cos(a)*n;g.rotation.order='YXZ';g.rotation.set(on?-el:.9,a,0);const dr=.09+.5*u;arms.scale.set(1,1-.07*u,1+.95*u);for(let i=0;i<2;i++){const p=vb.copy(TIP[i]);p.y*=1-.07*u;p.z*=1+.95*u;const s=str[i],l=Math.hypot(p.y,p.z+dr);s.scale.y=l;s.position.set(0,p.y/2,(p.z-dr)/2);s.quaternion.setFromUnitVectors(UP,vb.set(0,p.y/l,(p.z+dr)/l))}nock.visible=!!on;nock.position.set(-.012,.012,-dr+.37)}}}
const flying=[];
// an arrow stuck in the straw. at: where it went in, across and up the face
function stick(e,u,v,m=shaft()){m.rotation.set(-FACE.tilt+(R()-.5)*.08,PI+(R()-.5)*.08,0);m.position.set(u,v,FACE.z+.27);e.m.add(m);e.stuck.push(m);e.hit=1;if(e.stuck.length>6){const o=e.stuck.shift();e.m.remove(o);o.geometry.dispose()}}
function shoot(e,from){const m=shaft(),d=Math.sqrt(R())*.5,a=R()*6.3,u=sin(a)*d,v=FACE.y+cos(a)*d;scene.add(m);const to=va.set(u,v,FACE.z).applyMatrix4(e.m.matrixWorld).clone();m.position.copy(from);m.lookAt(to);flying.push({m,from:from.clone(),to,t:0,n:from.distanceTo(to)/34,e,u,v});L.shot&&L.shot('loose',from.x,from.z)}
function fly(dt){for(let i=flying.length;i--;){const f=flying[i];f.t+=dt/f.n;if(f.t<1){f.m.position.lerpVectors(f.from,f.to,f.t);f.m.position.y+=.12*sin(PI*f.t);continue}flying.splice(i,1);scene.remove(f.m);L.shot&&L.shot('thunk',f.to.x,f.to.z);if(f.e.m.parent)stick(f.e,f.u,f.v,f.m)}}

// ---- the three turns. Two guards take each: day, evening and night. Every third day they all move round. Hild and Ivo keep hours of their own
const TURN={merrin:0,wystan:0,joss:1,dunstan:1,freya:2,ada:2,signy:0,lorcan:0,tor:1,piers:1,runa:2,osgar:2,jamal:0,sabra:0,amina:1,halim:2},LEAD=Captains;
// [on duty from, to, asleep from, to, in the yard from, to]
const HOURS=[[6,14,21.5,5,15,17.5],[14,22,23,8,9.5,12],[22,6,7,14,16,18.5]],LEADS=[19,3,4,11,14.5,17],KEEP=[0,0,22,5.5,9.5,11.5],RECRUIT=[[6,18,21.5,5.5,18.5,20],[18,6,7,14,15,17.5]];// two of them, so one has the day and the other the night
const BILLET=[{x:-7.5,z:15.95,face:.55,name:'the inn'},{x:39.4,z:419.6,face:-.6,name:'the inn'},,{x:360.6,z:271.4,face:-.55,name:'the tea house'}];// where they sleep until there is a barracks
let days=0,was=-1;const between=(q,a,b)=>a===b?false:a<b?q>=a&&q<b:q>=a||q<b;
const group=(f,q)=>{const d=Math.floor((q<6?days-1:days)/3);return(((TURN[f.id]??f.turn??0)-d)%3+3)%3},hoursOf=f=>f.keep&&!f.levy?f.watch?RECRUIT[f.id==='wat'?0:1]:KEEP:f.id in LEAD?LEADS:f.id in TURN||f.levy?HOURS[group(f,L.hour())]:null;
// what somebody ought to be doing now: duty, yard, hall or sleep
function plan(f,q=L.hour()){const l=hoursOf(f);if(!l)return'duty';if(between(q,l[0],l[1]))return'duty';if(between(q,l[2],l[3]))return'sleep';const wet=((W.wx||{}).rain||0)>.35;if(!wet&&(between(q,l[4]-Drill.extra(f),l[5])||f.keep&&!f.watch&&between(q,15,17)))return'yard';return'hall'}
const siteOf=f=>f.keep?f.own?sites.find(o=>whole(o)&&!o.serves):sites.find(o=>whole(o)&&o.serves&&o.town===(f.town||0)):sites.find(o=>whole(o)&&o.serves&&o.town===(f.town||0));
const mine=()=>L.life().folk.filter(f=>f.keep||f.watch);

// ---- where each of them is. f.rs: '' out and about, 'to' on the way in, 'in' inside, 'yard' at practice
let fresh=true;const alarm=(p,f)=>{const r=L.raids(),c=f.own?p:TOWN[f.town||0];return!!(r&&r.raid&&r.raid.seen&&!r.raid.lair&&r.gang.some(b=>!b.dead&&!b.gone&&(dist(b,p)<60||dist(b,c)<75)))};
const say=(f,s)=>L.say&&L.say(f,s);
function wear(f,easy){const m=easy?f.easy:f.suit;if(!m||!m.root||f.m===m)return;const p=f.m.root.parent;f.m.root.visible=false;if(p)p.remove(f.m.root);f.m=m;m.mo=null;(p||scene).add(m.root);m.root.traverse(o=>{if(o.isMesh)o.layers.mask=1})}
const hold=(f,x,...a)=>{if((f.m.tool?f.m.tool.userData.name:'')!==(x||'')){f.m.hand&&W.held(f.m.hand,x||undefined,...a)}},guard=(f,yes)=>{const n=yes&&f.off?1:0;if((f.m.off.children.length>0?1:0)!==n)W.held(f.m.off,n?f.off:undefined)};
// the blanket is smoothed flat again behind them
const smoothed=b=>{const m=quilts.get(b),v=m&&m.userData.flat;if(!v)return;m.geometry.attributes.position.array.set(v);m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals();m.userData.back=0};
const unbed=f=>{if(f.o){f.o.end();f.o=null;smoothed(f.cot)}f.cot=null;f.up=null};
function goIn(f,o){f.rs='in';f.site=o||null;f.path=[];unbed(f);f.seat=null;f.sat=false;f.bunk=!f.keep;if(on&&on===o){room.add(f.m.root);wear(f,true);f.x=X;f.z=Z+RB-1;f.face=PI;hold(f);guard(f,0);f.hidden=false}else{f.hidden=true;f.m.root.visible=false;const d=o?o.door:BILLET[f.town||0];f.x=d.x;f.z=d.z}}
function goOut(f){const o=f.site,d=o?o.door:BILLET[f.town||0];unbed(f);wear(f,false);f.m.root.rotation.set(0,d.face,0);f.m.mo=null;scene.add(f.m.root);f.x=d.x+(R()-.5)*.3;f.z=d.z+(R()-.5)*.3;f.face=d.face;f.rs='';f.hidden=false;f.bunk=false;f.seat=null;f.sat=false;f.path=[];f.site=null;hold(f,f.held);guard(f,1)}
function leaveYard(f){f.bow&&f.bow.hide();f.slot=null;f.rs='';hold(f,f.held);guard(f,1)}
const back=f=>{const j=f.jobs[f.ji]||f.jobs[0];f.path=L.find(j[0],j[1],.05,f.x,f.z)};
// ---- on patrol. Whoever is on duty walks the round of their town, all day and all night, with a short stop to look about at each place
const CIRCUIT={0:[[.9,2.1],[1.4,8.6],[12.6,18.6],[19.6,21.4],[30,25],[15.4,20.2],[8.6,20.6],[3.2,22.8],[-.7,28.2],[-1.6,31.6],[-10.5,27.5],[-14.4,26],[-18.5,16.6],[-28,14.4],[-15.5,16.2],[-9,18.6],[-2.2,18],[-3.4,9.6]],
 1:[[23.2,415],[31.2,420.8],[37.8,426.4],[44,426.6],[48.8,428.8],[36.4,436],[34.6,448.3],[28,443],[30.6,434.6],[29.4,428.4],[24,424.4]],
 3:[[320.6,289.2],[333,291],[345.6,289],[347.6,277.6],[353.6,288],[362.6,295],[369.4,290.8],[366.8,300.8],[353.4,311.4],[343.6,323.4],[334.4,308],[338.6,299]]};
const facing=l=>{const n=l.length,cx=l.reduce((a,p)=>a+p[0],0)/n,cz=l.reduce((a,p)=>a+p[1],0)/n;return l.map(([x,z])=>[x,z,Math.atan2(x-cx,z-cz),'stand'])};
for(const t in CIRCUIT)CIRCUIT[t]=facing(CIRCUIT[t]);
// the barracks you built yourself: round your town if it is near, and round the barracks if it is not. Looked over again now and then, as buildings go up
const rounds=new Map();function yourRound(o){const q=rounds.get(o);if(q&&t-q.t<60&&t>=q.t)return q.l;const e=L.yours&&L.yours(),c=e&&dist(e,o)<90?e:o,from=o.door,l=[];
 for(let i=0;i<8;i++){const a=i*PI/4;for(let r=c===e?20:15;r>8;r-=1.5){const x=c.x+sin(a)*r,z=c.z+cos(a)*r;if(!W.free(x,z))continue;const w=L.find(x,z,.1,from.x,from.z),k=w[w.length-1];if(k&&Math.hypot(k.x-x,k.z-z)<1){l.push([x,z]);break}}}
 const out=l.length>2?facing(l):null;rounds.set(o,{t,l:out});return out}
const walking=f=>mine().filter(g=>g!==f&&g.jobs===f.jobs&&!g.hidden&&!g.rs&&!g.busy&&!g.lead&&!(g.down>0));
// the next place on the round. If another guard is there, or on the way there, go on to the one after, or turn back
function onward(f){const l=f.jobs,n=l.length,w=walking(f),clear=i=>!w.some(g=>g.ji===i||Math.hypot(g.x-l[i][0],g.z-l[i][1])<5),at=k=>((f.ji+k*f.way1)%n+n)%n;if(clear(at(1)))return at(1);if(clear(at(-1))){f.way1*=-1;return at(1)}return clear(at(2))?at(2):at(1)}
// coming on duty: start where the others are not
function begin(f){const l=f.jobs,w=walking(f);if(!w.length)return l.reduce((m,p,i)=>Math.hypot(p[0]-f.x,p[1]-f.z)<Math.hypot(l[m][0]-f.x,l[m][1]-f.z)?i:m,0);const room=p=>Math.min(...w.map(g=>Math.hypot(l[g.ji][0]-p[0],l[g.ji][1]-p[1])));return l.reduce((m,p,i)=>room(p)>room(l[m])?i:m,0)}
function patrol(f,o){const l=f.keep?yourRound(o):CIRCUIT[f.town||0];if(!l)return false;if(f.jobs!==l){f.jobs=l;f.way1=f.m&&mine().indexOf(f)%2?-1:1;f.beat=()=>onward(f);f.ji=begin(f);if(!f.rs&&!f.busy&&!f.lead)back(f)}return true}
// called for each person in turn, by life.js. True: this one is being looked after here
function visit(f,dt,talk){if(!f.keep&&!f.watch)return false;const o=siteOf(f),p=L.hero(),playing=p.playing;f.suit||=f.m;
 if(f.keep&&!o){f.hidden=true;f.m.root.visible=false;if(f.rs){unbed(f);f.rs=''}return true}
 // somebody has raised the alarm, or wants them on the march: up, and out of the door
 const post=o||TOWN[f.town||0];if(f.busy||f.lead||f.leave||alarm(post,f)&&f.watch){if(f.rs==='in'){goOut(f);if(!f.lead&&!f.leave)back(f)}else if(f.rs)leaveYard(f);if(f.busy||f.lead||f.leave)return false}
 let want=alarm(post,f)&&f.watch?'duty':plan(f);if(!o&&want!=='sleep')want=want==='yard'&&!f.keep?'drill':'duty';if(f.rs==='yard'&&(want==='yard'||want==='drill')&&f.site!==(o||null))leaveYard(f);if(f.keep){f.hidden=f.rs==='in'&&on!==o;if(f.watch&&want==='duty')want=patrol(f,o)?'duty':'post';else if(want==='duty')want='hall'}else if(want==='duty')patrol(f,o);
 // a barracks has gone up, or come down, while they slept somewhere else
 if(f.rs==='in'&&f.site!==(o||null)){if(o)goIn(f,o);else goOut(f)}
 const far=dist(f,p)>80,jump=fresh||f.rs!=='in'&&far;
 if(f.rs==='in'&&(want==='duty'||want==='yard'||want==='post'||want==='drill')){if(on&&on===f.site&&!jump){if(!inside(f,dt,talk,'door',p))return true}else goOut(f);if(f.rs!=='in'&&want==='duty'){if(f.beat)f.ji=begin(f);back(f)}}
 if(want==='duty'){if(f.rs){leaveYard(f);if(f.beat)f.ji=begin(f);back(f)}return false}
 if(want==='hall'||want==='sleep'){if(f.rs!=='in'){if(f.rs==='yard')leaveYard(f);if(f.duty&&playing&&f.duty(f,dt,talk))return true;const d=o?o.door:BILLET[f.town||0];if(jump){goIn(f,o);return true}
   if(f.rs!=='to'){f.rs='to';f.tries=0;f.path=L.find(d.x,d.z,.3,f.x,f.z)}f.m.root.visible=true;if(!talk)L.life().walk(f,dt,1.6);f.t+=dt;if(!f.path.length&&!talk){if(dist(f,d)<1.4||f.tries++>3){goIn(f,o);return true}f.path=L.find(d.x,d.z,.3,f.x,f.z)}L.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':'',look:dist(f,p)<4.5?p:null});return true}
  if(on&&on===f.site){inside(f,dt,talk,want,p);return true}f.hidden=true;f.m.root.visible=false;return true}
 // out in the yard, or standing at the door
 if(f.duty&&playing&&f.duty(f,dt,talk))return true;if(want==='drill')return Drill.open(f,dt,talk,p,jump,TOWN[f.town||0],{free:W.free,find:L.find,walk:L.life().walk,pose:L.pose,shot:L.shot,hold,guard});return want==='post'?atPost(f,o,dt,talk,p,jump):practise(f,o,dt,talk,p,jump)}
function atPost(f,o,dt,talk,p,jump){if(f.rs)leaveYard(f);const s=world(o,DX+(f.id==='wat'?-1.5:1.5),F+1.9),d=dist(f,s);f.hidden=false;if(jump&&d>1){f.x=s.x;f.z=s.z;f.path=[]}else if(d>.5&&!f.path.length)f.path=L.find(s.x,s.z,.1,f.x,f.z);return show(f,dt,talk,p,'stand',o.ry)}
function show(f,dt,talk,p,act,face){const far=dist(f,p)>80;f.m.root.visible=!far;f.t+=dt;let mv=false;if(!talk&&f.path.length)mv=L.life().walk(f,dt,1.4);const still=!mv&&!f.path.length;if(still&&!talk)f.face=face;if(!far)L.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act:talk?'chat':still?act:'',look:dist(f,p)<4.5?p:null});return true}
// two at the straw men and two on the line, changing over now and then. The headmaster walks about behind them
function practise(f,o,dt,talk,p,jump){const l=mine().filter(q=>q.rs==='yard'&&q.site===o);if(f.rs!=='yard'){f.rs='yard';f.site=o;f.base=[2,0,3,1].find(i=>!l.some(q=>!q.keep0&&q.base===i))??4;f.keep0=f.keep&&!f.watch;f.slot=null;f.path=[]}f.hidden=false;
 const n=f.keep0?10+Math.floor(t/14)%3:f.base>3?20:(f.base+Math.floor(t/55))%4,[x,z,a]=n>=20?[2.6,F+2.3,0]:n>=10?[[-1.9,2.7,-1.4],[-.6,4.6,1.9],[-2.6,4.6,-2]][n-10]:n<2?[MEN[n].x+1.12,MEN[n].z,-PI/2]:[LINE,BUTTS[n-2].z,PI/2],s=world(o,x,z),d=dist(f,s);
 if(f.slot!==n){f.slot=n;f.bow&&f.bow.hide();f.k=0;f.path=jump||d<.4?[]:L.find(s.x,s.z,.05,f.x,f.z);if(jump){f.x=s.x;f.z=s.z}else f.near=0}
 if(f.path.length||talk||n>=10){if(n<2)hold(f,'blade',0xa07a4e,0x5a3c28);else hold(f);guard(f,n<2);return show(f,dt,talk,p,f.keep0?'stand':'stand',o.ry+a)}
 // the last half pace is a slide, so that every blow lands where it should
 if(d>.03){const q=Math.min(d,dt*1.2);f.x+=(s.x-f.x)/d*q;f.z+=(s.z-f.z)/d*q}
 const far=dist(f,p);f.m.root.visible=far<80;f.t+=dt;if(far>80)return true;f.face+=wrap(o.ry+a-f.face)*Math.min(1,dt*8);
 if(n<2){hold(f,'blade',0xa07a4e,0x5a3c28);guard(f,1);const LEN=.85;f.k+=dt;const c=f.k,e=o.men[n];if(c<0||c>LEN){if(c>LEN){f.n=f.n?0:1;f.did=0;f.k=R()<.3?-.12:-.6-R()*1.1}L.pose(f.m,f.x,f.z,f.face,dt,{act:'ready',t:f.t,shield:!!f.off});return true}
  if(!f.did&&c>LEN*.62){f.did=1;e.hit=1;e.dir=f.n?1:-1;if(far<24){L.shot('thunk',e.x,e.z);L.puff(e.x,height(e.x,e.z)+1.3,e.z,.1)}}L.pose(f.m,f.x,f.z,f.face,dt,{act:'slash',t:c/LEN,n:f.n,shield:!!f.off});return true}
 hold(f);guard(f,0);f.bow||=bowOf();const e=o.butts[n-2],P=4.4;f.k=(f.k||0)+dt/P;if(f.k>=1){f.k=0;f.shot=0}const c=f.k,u=smooth(.2,.5,c)*(c<.68?1:0),nocked=c>.14&&c<.68,el=.02;
 L.pose(f.m,f.x,f.z,f.face,dt,c>.12&&c<.76?{act:'bow',t:c<.68?u:.25,el,t2:f.t}:{act:'stand',t:f.t});f.bow.show(f.m,u,nocked,f.face,el);if(!f.shot&&c>=.68){f.shot=1;if(far<60)shoot(e,f.bow.g.position)}return true}

// ---- in the hall. to: door, hall or sleep. Gives back true once they have gone out of the door
let nap=null;const taken=(k,s,f)=>mine().some(q=>q!==f&&q.rs==='in'&&q.site===on&&q[k]===s)||k==='seat'&&self===s;
const behind=s=>{for(const[a,d]of[[PI,.55],[PI+.6,.6],[PI-.6,.6],[PI/2,.6],[-PI/2,.6],[PI,.8]]){const x=X+s.x+sin(s.f+a)*d,z=Z+s.z+cos(s.f+a)*d;if(inFree(x,z))return{x,z}}return{x:X,z:Z+2}};
// beside the bed, or at the foot of the ladder
const foot=b=>b.head?{x:X+b.x-.95,z:Z+b.z+.2}:b.up?{x:X+b.x+.89,z:Z+b.z+1.12}:{x:X+b.x-.1,z:Z+b.z+.95};
const lie=b=>({x:X+b.x,z:Z+b.z,ry:b.ry??PI/2,y:b.h,half:b.head?.5:.42,cover:quilts.get(b)});
const pickBed=f=>f.keep&&!f.watch?HEAD:[...LOW,...HIGH].find(b=>!taken('cot',b,f)&&!(self&&self.cot===b))||BUNKS[5];
const pickSeat=f=>f.keep&&!f.watch?CHAIR:[0,1,6,2,7,4,3,8,5].map(i=>SEATS[i]).find(s=>!taken('seat',s,f))||SEATS[5];
function asleep(f){const b=f.cot;f.o=nap.begin(lie(b),foot(b));f.o.t=nap.down+1;f.up=null}
function inside(f,dt,talk,to,p){f.t+=dt;f.m.root.visible=true;f.hidden=to==='sleep'&&!!f.o;const pose=(act,x={})=>L.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,near:true,...x});
 // in bed, or getting out of it
 if(f.o){if(to!=='sleep'&&!f.o.up)nap.wake(f.o);const up=f.cot.up;if(up&&f.o.up){f.o.end();f.o=null;smoothed(f.cot);f.up={y:f.cot.h-.35,d:-1}}else{nap.pose(f.m,f.o,dt);if(f.o.up&&nap.done(f.o)){const e=f.o.edge;f.x=e.x;f.z=e.z;f.face=f.o.face;f.o.end();f.o=null;smoothed(f.cot);f.cot=null;f.m.mo=null}return false}}
 // on the ladder
 if(f.up){const u=f.up,b=f.cot,q=foot(b);u.y=clamp(u.y+u.d*dt*.8,0,b.h-.35);f.x=q.x;f.z=q.z-.3*u.y/1.4;f.face=PI;if(u.d>0&&u.y>=b.h-.36){asleep(f);return false}if(u.d<0&&u.y<=0){f.up=null;f.cot=null;f.z=q.z;return false}pose('rungs',{t:u.y*1.6,y:u.y,turn:20});return false}
 const s=f.seat;
 if(to==='hall'&&s&&f.sat){f.x=X+s.x;f.z=Z+s.z;f.face=s.f;const o={tt:f.t,sd:f.sd??=R()*6,go:-1,turn:9};let act='tipple';const mates=mine().filter(q=>q.rs==='in'&&q.sat&&q.seat&&q.seat.t===s.t);if(talk){act='gab';o.look=p}else if(s.t==='desk')act='ledger';else if(s.t==='fire')act=s.n?'sit':'hone';else if(s.t==='dice'&&mates.length>1){act='dicing';const k=t%8.4,w=mates.sort((a,b)=>a.seat.n-b.seat.n)[Math.floor(t/8.4)%mates.length];o.go=w===f&&k<3.2?k/3.2:-1}
  if(act==='tipple'&&L.sups&&L.sups(f,s))act='sup';hold(f,act==='sup'?'spoon':act==='tipple'?'mug':act==='hone'?'blade':'');pose(act,o);return false}
 if(f.sat){f.sat=false;const b=behind(s);f.x=b.x;f.z=b.z;f.path=[];f.seat=null;hold(f)}
 if(talk){pose('chat',{look:p});return false}
 if(to!=='hall')f.seat=null;if(to==='hall'&&!f.seat){f.seat=pickSeat(f);f.path=[]}if(to==='sleep'&&!f.cot){f.cot=pickBed(f);f.path=[]}if(to!=='sleep')f.cot=null;
 const g=to==='hall'?behind(f.seat):to==='sleep'?foot(f.cot):{x:X,z:Z+RB-.95};
 if(f.path.length){L.life().walk(f,dt,1.25);pose('');return false}
 if(Math.hypot(f.x-g.x,f.z-g.z)>.45&&(f.tries=(f.tries||0)+1)<4){f.path=[...L.find(g.x,g.z,.1,f.x,f.z)];if(f.path.length)return false}f.tries=0;
 if(to==='door'){goOut(f);return true}if(to==='hall'){f.sat=true;return false}
 if(f.cot.up){f.up={y:0,d:1};return false}f.o=nap.begin(lie(f.cot),{x:f.x,z:f.z});return false}
// put everybody where they ought to be, as you walk in
function gather(){for(const f of mine())if(f.rs==='in'&&f.site===on){room.add(f.m.root);wear(f,true);f.m.root.rotation.set(0,0,0);f.m.mo=null;hold(f);guard(f,0);unbed(f);f.path=[];f.sat=false;f.seat=null;f.hidden=false;f.tries=0}
 for(const f of mine())if(f.rs==='in'&&f.site===on){const w=plan(f);if(w==='sleep'){f.cot=pickBed(f);asleep(f);f.x=X+f.cot.x;f.z=Z+f.cot.z}else{f.seat=pickSeat(f);f.sat=true;f.x=X+f.seat.x;f.z=Z+f.seat.z;f.face=f.seat.f}}}
function scatter(o){for(const f of mine())if(f.rs==='in'&&f.site===o){unbed(f);wear(f,false);f.m.root.rotation.set(0,0,0);f.m.mo=null;scene.add(f.m.root);f.m.root.visible=false;f.hidden=true;f.x=o.door.x;f.z=o.door.z;f.path=[];f.sat=false;f.seat=null;f.cot=null}}
// lighter clothes to sit and sleep in, sewn a little at a time while nobody is waiting for them
function dressed(o){if(!L.later)return;if(!made)L.later(()=>{if(!made)furnish();return true});for(const f of mine())if(f.watch&&!f.easy&&siteOf(f)===o){f.easy='x';let m=null;L.later(ms=>{m||=W.person({hair:0x4a3020,...f.look,top:[0x5f7488,0x74805a,0x8a7f9a,0x9a8a5c,0x55707a,0x8a5f5a][mine().indexOf(f)%6],helm:0,mail:0,cloak:0,fur:0,sleeve:0xb8ac94,s:f.s||1,later:1});if(!m.base(ms))return false;m.root.visible=false;f.easy=m;return true})}}

// ---- you
const LIST=()=>[out,hearth,roster,bunk,...SIT.filter(e=>e.seat!==self&&!taken('seat',e.seat))];
function enter(hero,o){if(!made)furnish();on=o;self=null;Object.assign(W.room,{on:true,scene:room,free:inFree,X,Z});room.add(hero.root);gather();room.updateMatrixWorld(true);return{x:X,z:Z+RB-1.25,face:PI}}
function leave(hero){const o=on;on=null;self=null;W.room.on=false;scene.add(hero.root);scatter(o);return o.door}
function rise(){if(!self)return null;const s=self;self=null;return behind(s)}
const allowed=()=>on&&(on.owner==='you'||L.rank().n.at>2);
function use(e){if(e.site&&e.kind==='plot'){site(e.site);return true}
 switch(e.kind){case'barracks':L.go(e.site);return true;case'bout':L.go(null);return true;
 case'dummy':L.swing(Math.atan2(e.x-h.hero().x,e.z-h.hero().z));return true;case'butt':h.log('Stand back behind the row of stones, take up your bow and shoot. X changes from sword to bow.');return true;
 case'stool':self=e.seat;L.sit({x:X+e.seat.x,z:Z+e.seat.z,face:e.seat.f});return true;
 case'bunk':if(!allowed()){h.log('The bunks are for the watch. Join it, and the spare one is yours.');return true}h.panel('The spare bunk','Clean straw, a thick blanket, and somebody snoring overhead.',home.rests(.95,'You wake to boots on the floor and somebody stirring the porridge.'));return true;
 case'roster':{const o=on,WORDS={duty:'On duty',post:'On duty',yard:'In the practice yard',hall:'Resting in the hall',sleep:'Asleep'},T2=['Day turn','Evening turn','Night turn'];h.panel('The roster',o.serves?'Three turns: day, evening and night. They all move round every three days.':'A headmaster and two recruits.',mine().filter(f=>siteOf(f)===o).map(f=>({icon:'key',name:f.name.split(',')[0],info:((f.watch?Drill.progress(f)+'. ':'')+(f.keep?f.watch?'':'Runs the barracks':f.id in LEAD?'Leads the evening round':T2[group(f,L.hour())])).trim(),cost:'',off:true,label:f.keep&&!f.watch&&plan(f)==='duty'?'In charge':WORDS[plan(f)]})));return true}}
 return home.use(e)}
const VERB={barracks:'Go into',bout:'Go out to',dummy:'Practise on',butt:'Look at',stool:'Sit',bunk:'Sleep in',roster:'Read'},verb=e=>VERB[e.kind];
// what you learn from straw. It only teaches so much in a day
let taught=0;const lesson=(k,n)=>{if(taught>=60){if(!lesson.told){lesson.told=1;h.log('You have learned all that straw can teach you today.')}return}taught+=n;h.xp(k,n)};
function drill(){const c=L.cut(),p=h.hero();if(c&&!c.straw&&c.t>=c.d*.6){c.straw=1;for(const o of sites)for(const e of o.men)if(dist(e,p)<2.3&&Math.abs(wrap(Math.atan2(e.x-p.x,e.z-p.z)-p.face))<.9){e.hit=1.2;e.dir=c.n?1:-1;L.shot('thunk',e.x,e.z);L.puff(e.x,height(e.x,e.z)+1.3,e.z,.16);lesson('Combat',2)}}
 // your own arrows. The straw stands in a closed square, so an arrow stops at its edge: move it on to where it really hits, or let it fly past
 for(const a of L.arrows())if(a.stuck&&!a.straw){for(const o of sites)for(const e of o.butts){if(Math.hypot(a.x-e.x,a.z-e.z)>1.35)continue;const nx=sin(e.face),nz=cos(e.face),v=a.vx*nx+a.vz*nz;if(v>-1)continue;const k=((e.x+nx*FACE.z-a.x)*nx+(e.z+nz*FACE.z-a.z)*nz)/v,x=a.x+a.vx*k,y=a.y+a.vy*k,z=a.z+a.vz*k,u=Math.hypot((x-e.x)*nz-(z-e.z)*nx,y-e.y-FACE.y);a.straw=1;
  if(u<FACE.r){const s=Math.hypot(a.vx,a.vy,a.vz);a.x=x-a.vx/s*.24;a.y=y-a.vy/s*.24;a.z=z-a.vz/s*.24;a.m.position.set(a.x,a.y,a.z);e.hit=1;h.log(u<.1?'Dead centre!':u<.26?'In the red.':u<.42?'In the white.':'Only just on the straw.',u<.26?'g':undefined);lesson('Hunting',u<.1?6:u<.26?4:2)}
  else{a.stuck=false;a.t=.1;a.x+=a.vx/Math.hypot(a.vx,a.vz)*1.7;a.z+=a.vz/Math.hypot(a.vx,a.vz)*1.7;a.y=Math.max(a.y,W.ground(a.x,a.z)+.1)}}}}
function key(e,down){if(nails&&down){if(['KeyE','Space','KeyR'].includes(e.code)){if(!e.repeat)blow();return true}if(e.key==='Escape'){h.stop();return true}return false}
 if(ghost&&down){if(e.code==='KeyE'||e.code==='Enter'){if(!e.repeat)ghost.why?h.log(ghost.why):settle();return true}if(e.code==='KeyQ'){ghost.turn+=PI/8;return true}if(e.key==='Escape'){drop();return true}return false}return home.key(e,down)}
function update(dt,T0){home.update(dt,T0);t+=dt;if(ghost)aim(h.hero());const q=L.hour();if(was>=0&&q<was-12){days++;taught=0;lesson.told=0}was=q;fly(dt);drill();const p=h.hero();
 for(const o of sites){if(o.due.length){const here=W.cell(p.x,p.z);o.due=o.due.filter(k=>{if(k===here)return true;if(!W.block[k]){W.block[k]=1;o.cells.push(k)}return false})}if(o.st>0&&(o.mowAt-=dt)<0){o.mowAt=.5;mow(o)}
  for(const e of[...o.men,...o.butts])if(e.hit>0){e.hit=Math.max(0,e.hit-dt*1.5);const w=e.hit*e.hit;if(e.kind==='dummy'){e.m.rotation.z=sin(e.hit*17)*.09*w*e.dir;e.m.rotation.x=-sin(e.hit*13)*.06*w}else e.m.rotation.x=sin(e.hit*24)*.015*w}}fresh=false}
// every frame while you are in there
function live(dt,light){if(!on)return;Fire.tick(t,null,null,true);const f=Fire.flicker(t);fire.intensity=2.1*f;lamps.forEach((l,i)=>l.intensity=l.userData.i*(1+.04*sin(t*(11+i)+i)));hemi.intensity=.5+.26*light;day.intensity=.05+.35*light;panes.forEach(p=>p.material.color.set(0x1c2550).lerp(new T.Color(0xf4d9c0),light))}
function look(cam,all){if(!on)return;const x=cam.x-X,z=cam.z-Z;for(const[a,b,d,ms]of screens){const v=ms.lamp?Math.hypot(ms.lamp.x-cam.x,ms.lamp.z-cam.z)>1.6||cam.y<ms.lamp.y-.5:all||x*a+z*b<d;for(const m of ms)m.visible=v}for(const[b,m]of quilts)m.visible=all||b.head||z>-(RB-.6)}
const r2=v=>Math.round(v*100)/100;
function load(d){drop();putDown();while(sites.length)remove(sites[0]);home.load(d);const b=d&&d.barracks;days=b&&b.d>0?b.d|0:0;was=-1;taught=0;if(b&&Array.isArray(b.l))for(const a of b.l)if(Array.isArray(a)&&a.slice(0,4).every(Number.isFinite)&&!sites.some(o=>o.owner==='you'&&a[5]==='you')){const o=found({x:a[0],z:a[1],ry:a[2]},{owner:a[5]==='you'?'you':'town',town:townIn(a[6])});o.serves=!!a[7];o.got=a[4]&&typeof a[4]==='object'?{...a[4]}:{};if(a[3]>0)stand(o,clamp(a[3]|0,0,LAST))}resettle();for(const o of sites)if(whole(o))dressed(o)}
// after loading or a long sleep, everybody starts from where they should be by now
function resettle(){if(!L.life)return;fresh=true;if(on)for(const f of mine()){if(siteOf(f)!==on)continue;const w=plan(f),inn=w==='hall'||w==='sleep'||f.keep&&!f.watch&&w==='duty';if(inn){f.rs='in';f.site=on;f.bunk=!f.keep}else if(f.rs==='in')goOut(f)}if(on)gather()}
const parts={use,verb:e=>e.kind==='plot'&&e.site?e.site.owner==='you'?'Work on':'Look over':home.verb(e),key,update,load,near:()=>sites.length?[...home.near(),...sites.flatMap(o=>o.list)]:home.near(),choose(k){drop();k==='barracks'?choose():home.choose(k)},drop(){drop();home.drop()},settle(){ghost?settle():home.settle()},turn(){ghost?ghost.turn+=PI/8:home.turn()},blow(){nails?blow():home.blow()},
 work(a,dt){a.e&&a.e.site?pound(a,dt):home.work(a,dt)},rest(a){a.e&&a.e.site?putDown():home.rest(a)},save:()=>({...home.save(),barracks:{d:days,l:sites.map(o=>[r2(o.x),r2(o.z),Math.round(o.ry*1e4)/1e4,o.st,o.got,o.owner,o.town,o.serves?1:0])}}),
 barracks:{drillHours:f=>{const l=hoursOf(f);return l?l[5]-l[4]+Drill.extra(f):0},STAGES,PLOTS,AREA,fits,plot,found,remove,sites,visit,verb,use,enter,leave,rise,live,look,plan,hoursOf,siteOf,world,resettle,mine,out:f=>{if(f.rs==='in')goOut(f);else if(f.rs)leaveYard(f)},link:l=>{L=l;nap=Rest(W,(m,x,z,f,dt,a)=>{if(a.abed){const k=smooth(3.4,4,a.abed.q),b=a.abed;b.h=b.h.map((q,i)=>[mix(q[0],i?.05:-.09,k),q[1]-(.13-.03*i)*k,q[2]+.13*k])}l.pose(m,x,z,f,dt,a)})},get on(){return on},get list(){return on?LIST():[]},get bed(){return bunk},get days(){return days},set days(v){days=v},door:()=>on&&on.door,furnish(){if(!made)furnish()},
  // for anybody looking for one of them on the map: somebody inside is at the front door
  seen:e=>e&&e.rs==='in'&&!on?{kind:'job',name:e.name,x:e.x,z:e.z,h:1.4}:e,
  say(e){const o=e&&siteOf(e);return o&&(e.watch||e.keep)?` The barracks is where the watch sleeps, eats and practises${e.keep&&!e.watch?', and you run it':''}. It has a hearth, six bunks, two straw targets and two straw men.${e.watch?` Your rank is ${Drill.word(e)}, out of recruit, soldier and experienced soldier. Guards rise by training in the yard every day and by coming through fights.`:''}`:''}}};
return Object.defineProperties(Object.assign(Object.create(home),parts),{ghost:{get:()=>ghost||home.ghost},nails:{get:()=>nails||home.nails}})};
