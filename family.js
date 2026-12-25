// Who loves whom. Grown people who are free meet in the evenings, walk and talk, and after a few days get engaged. The wedding is the day after,
// at half past five, under an arch of flowers in the open air, and whoever is free walks over. A married couple shares a house and a double bed.
// When there is food enough a child comes along: a cradle is built first, then a bed, then the child runs about with the others, grows, and in
// the end is grown up, works, and may marry too. Nobody the player could hurt is ever a child: game.js leaves children out of every fight.
// The beds themselves are in nights.js, which asks fam(home) here what a house needs.
// Family(W, h). h: life, npcs, nights, towns, estate, seats (or null), food(t), find, pose, hero, hour, say2, say, log, banner, near (in the open air), talking,
//   raided, rain, snd, puff, busy, save
const Family=(()=>{
const T=THREE,PI=Math.PI,{sin,cos}=Math,{Kit,bend,ball,cyl,lathe,cone,shade,cloth,C}=Models,smooth=Models.smooth;
// ---- things to hold: a bunch of flowers, and a baby in a shawl
const BLOOM=[0xf2d6e0,0xe8a0b0,0xf4e6a0,0xffffff,0xc8b0e8,0xf0b070];
Models.HELD.posy=()=>{const k=new Kit(true);for(let i=0;i<11;i++){const a=i*2.4,q=.018*Math.sqrt(i);k.add(cyl(.003,.004,.2,4),0x5a7a48,sin(a)*q*.5,-.02,cos(a)*q*.5,cos(a)*q*4,0,-sin(a)*q*4);k.add(ball(.021,7,6),BLOOM[i%6],sin(a)*q*1.5,.1-q*.3,cos(a)*q*1.5)}k.add(cyl(.022,.018,.05,9),0xe8dcc0,0,-.03,0);return k};
Models.HELD.baby=(c=0xd8c8a8,skin=0xc89a7c)=>{const k=new Kit(true);k.add(bend(ball(1,18,14),v=>{const t=(v.x+1)/2;v.set(v.x*.2,v.y*(.085+.03*t)+.012*sin(v.x*9),v.z*(.085+.03*t))}),(x,y,z)=>new T.Color(c).multiplyScalar(.82+.16*Math.abs(sin(x*46+z*20))),.02,.05,.05);
 k.add(ball(.062,14,12),skin,.16,.085,.075).add(bend(ball(.078,14,12),v=>{if(v.z>.02)v.z=.02}),shade(c,1.12),.165,.088,.058);for(const e of[-1,1])k.add(ball(.007,6,5),0x3a2a24,.162+e*.02,.095,.135);k.add(ball(.009,6,5),shade(skin,.92),.162,.078,.137);return k};
// ---- what people do on the day, and while they are courting
const A=Motion.ACTS;
A.vow=(P,t,o)=>{const w=.008*sin(t*1.3+(o.seed||0));P.arm=[{at:[-.1,1.08+w,.4],wide:.5},{at:[.1,1.08+w,.4],wide:.5}];P.hd=[.06,0,.04*sin(t*.7)];P.sp=[.05,0,0]};
A.clap=(P,t,o)=>{const c=Math.abs(sin(t*6.2+(o.seed||0))),g=.03+.13*c;P.arm=[{at:[-g,1.2,.34],wide:.7},{at:[g,1.2,.34],wide:.7}];P.hip=[0,-.012-.012*c,0];P.hd=[-.04,.06*sin(t),0]};
A.cheer=(P,t,o)=>{const c=(t*1.7+(o.seed||0))%1,u=Math.max(0,sin(c*2*PI));P.arm=[[2.3+.35*u,.32,.35,.05],[2.4+.3*u,.3,.4,.05]];P.hip=[0,-.05+.06*u,0];P.f=[[-.13,.02*u,.02,.2*u,.15],[.13,.02*u,-.02,.2*u,.15]];P.hd=[-.16,0,0]};
A.reel2=(P,t,o)=>{const s=o.seed||0,b=Math.abs(sin(t*4.4+s)),l=sin(t*4.4+s);P.hip=[.05*l,-.045+.05*b,0];P.f=[[-.11,Math.max(0,l)*.11,.03,.4*Math.max(0,l),.12],[.11,Math.max(0,-l)*.11,-.01,.4*Math.max(0,-l),.12]];P.arm=[[.3,.95+.08*l,.5,.05],[.3,.95-.08*l,.5,.05]];P.sp=[0,.1*l,.05*l];P.hd=[-.05,0,.05*l]};
A.waltz=(P,t)=>{const l=sin(t*2.6),b=Math.abs(l);P.hip=[.045*l,-.03+.02*b,0];P.f=[[-.1,Math.max(0,l)*.05,.02,.2*Math.max(0,l),.1],[.1,Math.max(0,-l)*.05,-.01,.2*Math.max(0,-l),.1]];P.arm=[{at:[-.2,1.26,.36],wide:.8},{at:[.19,1.02,.32],wide:.7}];P.sp=[.03,0,.05*l];P.hd=[.05,.1,.06*l]};
A.propose=(P,t)=>{const w=.01*sin(t*1.4);P.hip=[0,-.4,-.02];P.f=[[-.12,0,.3,0,.1],[.12,.06,-.3,1.15,.12]];P.sp=[-.02,0,0];P.hd=[-.42,0,0];P.arm=[{at:[-.07,.94+w,.44],wide:.5},{at:[.07,.94+w,.44],wide:.5}];P.tool=null};

// ---- names and looks for the children
const GIRLS=['Ivy','Posy','Tansy','Bryony','Hazel','Maisie','Lark','Fern','Elsie','Juna','Poppy','Clover','Minna','Robin','Effie','Sable'],BOYS=['Alfie','Bram','Tam','Rowe','Finn','Otis','Jem','Barley','Ned','Toby','Col','Davin','Perry','Hugo','Milo','Arlo'].filter(n=>n!=='Bram');
const EASTG=['Amal','Rima','Salma','Noor','Lina','Yara','Hana','Dina'],EASTB=['Adil','Karim','Rafi','Samir','Zaki','Tarek','Imad','Fadi'];
const HUES=[0xa0503a,0x5a6aa0,0x5a7a4a,0x8a5a7a,0x3f7a7a,0xb08a3a,0x7a4a4a,0x4a6a8a],LEGS=[0x4a4438,0x3a3a42,0x5a4a3a,0x34485a];
const PLAYS=['You are it!','Watch me jump! Are you watching?','I can run faster than you.','I lost a tooth. Look!','When I am big I will have a horse.','No tagging by the fire!','I know a secret and I am not telling.','My bed is the best bed.'];
const TRADES=[['weaver','hang'],['cooper','hammer'],['gardener','hoe'],['potter','pick'],['tailor','hang'],['cobbler','hammer'],['beekeeper','pick'],['candlemaker','stand']],TOOL={hoe:['hoe','hoe','hoe'],hammer:['hammer','hammer','hammer'],pick:[0,'basket']};
// too old to start again, or with a family we have never met
const SETTLED=['aldous','colm','bashir','nan','hobb','mabel','hamish','edda','maren','bettany'],YOUNG=['linnet','sunniva'];
// how long things take, in game days, and how many children there is room for
const MEET=3,BABY=3,GROWN=16,EXPECT=1.6,BETWEEN=5,EACH=3,ELSEWHERE=4,WED=17.5;

return Object.assign((W,h)=>{
const R=Math.random,DAY=W.DAY,HOUR=DAY/24,any=l=>l[R()*l.length|0],gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),near=(q,d)=>gap(q,h.hero())<d,clamp=W.clamp;
const folk=id=>h.life().folk.find(f=>f.id===id),town=f=>f.town||0,first=f=>f.name.replace(/^Old /,'').split(/[ ,]/)[0],both=l=>`${first(folk(l.a))} and ${first(folk(l.b))}`,here=t=>h.towns.TOWN[t],own=t=>t===2,homeOf=f=>h.nights.homeOf(f.id);
const surname=f=>{const w=f.name.split(', ')[0].replace(/^Old /,'').split(' ');return w.length>1?w[w.length-1]:''};
const bin=m=>m.traverse(q=>{if(q.isMesh)q.geometry.dispose()});

// ---- the calendar. T counts days, midnight to midnight
let cal=0,last=0;const now=()=>cal+h.hour()/24;
let love=[],wed=[],kids=[],seq=0,ev=null,oldArch=null;
// love: {a, b, n: evenings together, met: the last day they met, due: when they marry, once engaged, told}
// wed: {a, b, day, exp: when a child is due, crib, cots: beds built, make: what is being built, last: the last birth}
// kids: {n, name, sur, g, t, born, p:[mother, father], up: 0 in arms, 1 about the town, 2 grown, look, tr}
const kidId=k=>'kid'+k.n,kidOf=id=>kids.find(k=>kidId(k)===id),marriage=id=>wed.find(c=>c.a===id||c.b===id),match=id=>love.find(c=>c.a===id||c.b===id),mate=id=>{const c=marriage(id);return c?folk(c.a===id?c.b:c.a):null};
const brood=c=>kids.filter(k=>k.p.includes(c.a)&&k.p.includes(c.b)),age=k=>now()-k.born;

// ---- who may court whom
const first0=new Map();for(const q of h.nights.homes)if(!q.inn&&!q.label)for(const id of q.who)first0.set(id,[...q.who]);
const parent=f=>!YOUNG.includes(f.id)&&(first0.get(f.id)||[]).some(id=>{const e=folk(id);return e&&e.child});
function sex(f){const n=/^new(\d+)$/.exec(f.id),k=kidOf(f.id);if(n)return h.towns.NEW[+n[1]][1];if(k)return k.g;const l=f.look||{};return l.skirt||l.long&&!l.beard?'f':'m'}
const steady=f=>f&&f.kind==='folk'&&!f.child&&!f.watch&&!f.magic&&!f.passing&&!f.keep&&!f.gone&&!f.ask&&!f.off_&&!f.serve&&!f.ruler&&!f.place&&!f.ride&&!f.pack&&!f.away&&!!homeOf(f);
const single=f=>steady(f)&&!marriage(f.id)&&!match(f.id)&&!SETTLED.includes(f.id)&&!parent(f);
function kin(a,b){if(surname(a)&&surname(a)===surname(b)||(first0.get(a.id)||[]).includes(b.id))return true;const p=kidOf(a.id),q=kidOf(b.id);return!!(p&&(p.p.includes(b.id)||q&&p.p.some(x=>q.p.includes(x)))||q&&q.p.includes(a.id))}
const idle=f=>f&&!f.guest&&!f.bed&&!f.away&&!f.pack&&!f.errand&&!f.busy&&!f.trip&&!f.toil&&!f.crew&&!f.hidden&&!f.lead&&!(f.down>0)&&!(f.fall>0)&&!(f.flee>0)&&!h.busy(f)&&h.talking()!==f;
const live=t=>!here(t).off&&(t!==2||h.estate().open()),close=t=>gap(h.hero(),here(t))<120,mid=t=>own(t)?h.estate().DOOR:here(t);
// somewhere everybody can walk from: a doorstep near the middle, because the middle itself may be a well or a pond
const from=t=>{const c=mid(t);if(own(t))return c;let best=c,bd=1e9;for(const q of h.nights.homes){const d=q.step?gap(q.step,c):1e9;if(d<bd&&W.free(q.step.x,q.step.z)){bd=d;best=q.step}}return best};
function pairUp(t){if(love.filter(l=>{const f=folk(l.a);return f&&town(f)===t}).length>=(own(t)?2:1))return;const l=h.life().folk.filter(f=>town(f)===t&&single(f)),m=l.filter(f=>sex(f)==='m').sort(()=>R()-.5);
 for(const a of l.filter(f=>sex(f)==='f').sort(()=>R()-.5)){const b=m.find(b=>!kin(a,b));if(b){love.push({a:a.id,b:b.id,n:0,met:Math.floor(now())-1});return true}}}

// ---- being looked after from here. task: where to go and what to do there
function claim(f,errand){f.busy=1;f.errand=errand;f.path=[];f.fam={};W.held(f.m.hand);if(!f.off)W.held(f.m.off)}
function release(f){if(!f)return;f.busy=f.errand=undefined;f.fam=f.date=f.fest=f.make=null;f.path=[];crown(f,false);W.held(f.m.hand);if(!f.off)W.held(f.m.off);if(f.gone||f.child||f.down>0)return;const j=f.jobs&&(f.jobs[f.ji||0]||f.jobs[0]);if(j){W.held(f.m.hand,j[5]||f.held||undefined);f.path=h.find(j[0],j[1],.05,f.x,f.z);f.wait=5}}
function show(f,dt,act,o){f.t+=dt;const see=near(f,80);f.m.root.visible=see;if(see)h.pose(f.m,f.x,f.z,f.face,dt,{t:f.t,act,...o})}
// 1 there, 0 on the way, -1 cannot get there
function walk(f,p,r,dt,v){const a=f.fam;if(!a.to||gap(a.to,p)>.6){a.to={x:p.x,z:p.z};a.n=0;a.s=0;f.path=h.find(p.x,p.z,r,f.x,f.z)}a.s+=dt;if(f.path.length){if(a.s>45){f.path=[];return-1}h.life().walk(f,dt,v);show(f,dt,'');return 0}if(gap(f,p)<r+.7)return 1;if(a.n++<3){f.path=h.find(p.x,p.z,r,f.x,f.z);if(f.path.length)return 0}return-1}
const turn=(f,p)=>{f.face=Math.atan2(p.x-f.x,p.z-f.z)};
const hear=f=>near(f,24)&&!h.talking()&&h.near();

// ---- an evening together: they meet, talk, stroll to somewhere quieter and talk again. On the last of them one goes down on one knee
const MEETING=[['You came!','I said I would.'],['I kept you half of this. It was a bigger half.','You ate the middle.'],['I walked past your door twice today.','I counted three times.'],['Shall we see how far the path goes?','It goes to the same place as yesterday. Yes.']];
const STROLL=[['Tell me something nobody knows.','I count the stairs. Every time.'],['You are quiet.','I am happy. It comes out quiet.'],['If you could live anywhere?','Here. A bit nearer to you.'],['I like your laugh. It frightens the hens.','Yours is worse.']];
const ASKED=['Will you marry me?','Yes. Get up, your knee is in a puddle. Yes!'];
function ground(t,away,min,max){const c=mid(t),s=from(t);for(let i=0;i<60;i++){const a=R()*2*PI,d=min+R()*(max-min),x=c.x+sin(a)*d,z=c.z+cos(a)*d;if([[0,0],[.6,0],[-.6,0],[1.1,0],[-1.1,0],[0,.6],[0,-.6]].every(([u,v])=>W.free(x+u,z+v))&&W.pathDist(x,z)>.8&&(!away||gap(away,{x,z})>7)){const e=h.find(x,z,.2,s.x,s.z).pop();if(e&&gap(e,{x,z})<1)return{x,z}}}return null}
function begin(l){const a=folk(l.a),b=folk(l.b),t=town(a),p=ground(t,null,4,13),q=p&&ground(t,p,6,17);if(!q)return false;const d={l,a,b,p,q,st:'to',t:0,ask:l.n>=MEET-1,talk:any(MEETING),more:any(STROLL)};for(const f of[a,b]){claim(f,'court');f.date=d}return true}
const seatOf=(d,f,p)=>({x:p.x+(f===d.a?-.45:.45),z:p.z});
function endDate(d,good){for(const f of[d.a,d.b])if(f.date===d)release(f);const l=d.l;l.met=Math.floor(now());if(good)l.n++;if(good&&d.ask)engage(l)}
function dating(f,dt,talk){const d=f.date,o=f===d.a?d.b:d.a;if(talk){show(f,dt,'chat',{look:h.hero()});return}
 if(o.date!==d||h.raided(town(f))||o.down>0||f.down>0||h.hour()>21.5)return endDate(d,false);
 const p=d.st==='to'||d.st==='talk'?d.p:d.q;if(d.st==='to'||d.st==='go'){const s=seatOf(d,f,p);if(walk(f,s,.1,dt,d.st==='go'?1.05:1.4)){f.there=d.st;if(d.st==='go'||gap(o,f)<9)turn(f,o);show(f,dt,'stand',{look:o})}
  if(f===d.a){d.t+=dt;if(f.there===d.st&&o.there===d.st||d.t>70){for(const e of[d.a,d.b]){e.there=null;if(d.t>70){const s=seatOf(d,e,p);if(!near(e,60)){e.x=s.x;e.z=s.z}e.path=[]}}d.st=d.st==='to'?'talk':'last';d.t=0;d.i=0}}return}
 turn(f,o);const lead=f===d.a,ask=d.st==='last'&&d.ask,k=ask&&!lead&&d.t>5;show(f,dt,k?'propose':ask&&d.t>5?'vow':'chat',{look:o});if(!lead)return;d.t+=dt;
 const L=ask?[[5.6,d.b,ASKED[0]],[9.4,d.a,ASKED[1]]]:d.st==='talk'?[[2,d.a,d.talk[0]],[6.4,d.b,d.talk[1]]]:[[2,d.b,d.more[0]],[6.4,d.a,d.more[1]]];if(d.i<L.length&&d.t>L[d.i][0]){const[,w,line]=L[d.i++];if(hear(w))h.say2(w,line)}
 if(d.t>(d.st==='talk'?16:ask?15:20)){if(d.st==='talk'){d.st='go';d.t=0}else endDate(d,true)}}
function engage(l){l.due=Math.floor(now())+1+WED/24;l.told=0;const t=town(folk(l.a));if(own(t))h.log(`${both(l)} are engaged. The wedding is tomorrow at half past five, ${venue()}.`,'g');else if(near(folk(l.a),40))h.log(`${both(l)} are engaged.`,'g');h.save()}
const venue=()=>{const s=seat(2);return s?`in front of ${s.name&&!/^the /.test(s.name)?'the '+s.name:s.name||'the meeting house'}`:'in front of the tavern'};
const seat=t=>{const s=h.seats&&h.seats();const q=s&&s.at?s.at(t):null;return q&&q.up?q:null};
function marry(l){love=love.filter(q=>q!==l);const a=folk(l.a),b=folk(l.b);if(!a||!b)return;wed.push({a:l.a,b:l.b,day:now(),exp:0,crib:0,cots:0,make:'',last:0});settle();h.save();return town(a)}

// ---- the wedding. ev: {l, t, a, b, s: the spot {x, z, ry}, st: set, come, vow, joy, dance, st0, t, guests, who: says the words, arch}
// a place in the open with room for everybody, near the meeting house or the tavern, or in the middle of town
const at=(s,x,z)=>({x:s.x+x*cos(s.ry)+z*sin(s.ry),z:s.z-x*sin(s.ry)+z*cos(s.ry)});
const ROWS=[];for(const[r,n,w]of[[3.5,5,1.7],[4.6,6,1.75],[5.6,5,1.2]])for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*w;ROWS.push([sin(a)*r,cos(a)*r-.2])}
function place(t){const q=seat(t),D=own(t)?h.estate().DOOR:null,c=q?q.spot:D?{x:D.x+sin(D.face)*7,z:D.z+cos(D.face)*7}:here(t),e=from(t);let best=null,bs=-1e9;
 for(let i=0;i<260;i++){const a=i*2.4,d=1.35*Math.sqrt(i),x=c.x+sin(a)*d,z=c.z+cos(a)*d;if(!W.free(x,z))continue;let n=0,slope=0;const y=W.ground(x,z);for(let j=0;j<16;j++){const b=j/16*2*PI;for(const r of[1.3,2.7]){const X=x+sin(b)*r,Z=z+cos(b)*r;n+=W.free(X,Z)?1:0;slope=Math.max(slope,Math.abs(W.ground(X,Z)-y))}}if(n<32||slope>.75)continue;
  for(let k=0;k<8;k++){const s={x,z,ry:k*PI/4},g=ROWS.filter(p=>{const o=at(s,...p);return W.free(o.x,o.z)}).length,v=g*2-d*.8-slope*4;if(v>bs){bs=v;best=s}}}
 if(!best)return null;const p=h.find(best.x,best.z,.5,e.x,e.z).pop();return p&&gap(p,best)<2?best:null}
function arch(){const k=new Kit(true),c=new Kit(true),pt=u=>new T.Vector3(cos(u)*1.12,Math.max(0,sin(u))*1.15+1.32,0);
 for(const e of[-1,1]){for(const z of[-.1,.1])k.add(bend(cyl(.03,.045,1.6,7,5),v=>{v.x+=.025*sin(v.y*4+z*20)}),shade(C.wood,1.5),e*1.12,.6,z);k.add(lathe([[.02,0],[.17,.02],[.2,.2],[.16,.22]],12),0x9a7450,e*1.12,-.02,0)}
 for(const z of[-.1,.1])k.add(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>pt(i/12*PI).setZ(z))),24,.026,6),shade(C.wood,1.5));
 for(let i=0;i<150;i++){const u=i/149,s=u*5.6,h_=(n,m)=>{const v=sin(n*127.1+m*311.7)*43758.5453;return v-Math.floor(v)},j=v=>(h_(i,v)-.5);let p;if(s<1.3)p=new T.Vector3(1.12,s,0);else if(s>4.3)p=new T.Vector3(-1.12,5.6-s,0);else p=pt((s-1.3)/3*PI);const x=p.x+j(1)*.2,y=p.y+j(2)*.16+.04,z=j(3)*.34;
  if(i%5<3)k.add(bend(ball(.075,7,5),v=>{v.y*=.35;v.z*=.6}),shade([0x55784e,0x6b8a52,0x4a6a48][i%3],.85+h_(i,4)*.4),x,y,z,j(5)*3,j(6)*6,j(7)*3);else{const q=BLOOM[(i*7)%6];for(let n=0;n<5;n++)k.add(ball(.03,6,5),q,x+sin(n*1.257)*.036,y+cos(n*1.257)*.036,z+Math.sign(z||1)*.05);k.add(ball(.022,6,5),0xf4d060,x,y,z+Math.sign(z||1)*.068)}}
 for(const e of[-1,1])for(const f of[-1,1])c.add(bend(new T.PlaneGeometry(.09,1.05,2,10),v=>{v.x+=.05*sin(v.y*5+f);v.z+=.05*sin(v.y*4+e)}),f>0?0xf0e4d0:0xd89aa8,e*1.02+f*.05,1.05,f*.16);
 const m=k.mesh(),r=c.mesh(cloth.clone());r.material.side=T.DoubleSide;m.add(r);return m}
function raise(e){const m=arch(),p=at(e.s,0,-.35);m.position.set(p.x,W.ground(p.x,p.z),p.z);m.rotation.y=e.s.ry;W.scene.add(m);e.arch=m;m.userData.at=p;const l=[];for(const x of[-1.12,1.12]){const q=at(e.s,x,-.35),c=W.cell(q.x,q.z);if(!W.block[c]){W.block[c]=1;l.push(c)}}m.userData.cells=l}
function strike(m){if(!m)return;W.scene.remove(m);bin(m);for(const c of m.userData.cells||[])W.block[c]=0}
// a ring of flowers for the hair
function crown(f,on){if(f.wreath){f.wreath.parent&&f.wreath.parent.remove(f.wreath);bin(f.wreath);f.wreath=null}if(!on)return;const k=new Kit(true);k.add(new T.TorusGeometry(.118,.012,6,26),0x5a7a48,0,0,0,PI/2);for(let i=0;i<13;i++){const a=i/13*2*PI;k.add(ball(i%3?.02:.027,7,6),BLOOM[(i*5)%6],sin(a)*.122,.008*(i%2),cos(a)*.122)}const m=k.mesh();m.position.set(0,.085,-.008);m.rotation.x=-.12;f.m.head.add(m);f.wreath=m}
// petals in the air
let petals=null;function shower(e){if(!petals){const g=new T.CircleGeometry(.035,5),m=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide});petals=new T.InstancedMesh(g,m,110);petals.frustumCulled=false;petals.castShadow=false;petals.p=Array.from({length:110},()=>({}));const c=new T.Color();for(let i=0;i<110;i++)petals.setColorAt(i,c.set(BLOOM[i%5]))}W.scene.add(petals);petals.on=0;for(const p of petals.p){const a=R()*2*PI,d=1.2*Math.sqrt(R());p.x=e.s.x+sin(a)*d;p.z=e.s.z+cos(a)*d;p.y=W.ground(p.x,p.z)+2.4+R()*2.6;p.g=W.ground(p.x,p.z)+.03;p.w=R()*6;p.v=.45+R()*.35}}
const mx=new T.Matrix4(),eu=new T.Euler(),qu=new T.Quaternion(),v3=new T.Vector3(),one=new T.Vector3(1,1,1);
function fall(dt){if(!petals||!petals.parent)return;petals.on+=dt;petals.p.forEach((p,i)=>{if(p.y>p.g){p.y=Math.max(p.g,p.y-p.v*dt);p.w+=dt*2.4;p.x+=sin(p.w)*.35*dt;p.z+=cos(p.w*.8)*.3*dt}const flat=p.y<=p.g;mx.compose(v3.set(p.x,p.y,p.z),qu.setFromEuler(eu.set(flat?PI/2:p.w,p.w*.7,flat?0:p.w*.5)),one);petals.setMatrixAt(i,mx)});petals.instanceMatrix.needsUpdate=true;if(petals.on>45)W.scene.remove(petals)}
const bell=()=>[523,659,784,1047,784,1047].forEach((f,i)=>Pause.after(()=>h.snd(f,.9,'sine',.07,f*.995),i*260));

function gather(l){const a=folk(l.a),b=folk(l.b),t=town(a),s=place(t);if(!s)return false;if(oldArch){strike(oldArch);oldArch=null}ev={l,t,a,b,s,st:'set',c:0,guests:[],who:null,arch:null,asked:new Set(),i:0};return true}
const slotOf=f=>{const e=ev,g=f.fest;return g.role==='a'?at(e.s,-.42,0):g.role==='b'?at(e.s,.42,0):g.role==='who'?at(e.s,0,-1.05):g.role==='set'?at(e.s,0,.35):g.slot};
function join(f,role,slot){if(f.guest)return;claim(f,'wedding');f.fest={role,slot,st:'to'}}
const NOTE=l=>both(l);
function invite(e){for(const f of h.life().folk){if(e.asked.has(f.id)||town(f)!==e.t||f.watch||f.ask||f.off_||f.serve||f.keep||f.magic||f.place||f.ride)continue;if(f===e.a||f===e.b)continue;
  if(f.guest&&f.guest.of&&f.guest.of.send&&R()<.5){f.guest.of.send(f);continue}if(!idle(f))continue;e.asked.add(f.id);if(R()>.85||e.guests.length>=ROWS.length)continue;
  const s=e.free||=ROWS.map(p=>at(e.s,...p)).filter(p=>W.free(p.x,p.z));let best=null;for(const p of s)if(!best||(f.child?gap(p,e.s)-gap(best,e.s):0)<0)best=p;if(!best)break;s.splice(s.indexOf(best),1);join(f,'guest',best);e.guests.push(f)}
 if(!e.who){const r=h.seats&&seat(e.t)&&seat(e.t).ruler,old=['aldous','oda','colm','bashir'],p=r&&idle(r)?r:e.guests.filter(f=>!f.child&&!f.kid).sort((a,b)=>old.includes(b.id)-old.includes(a.id))[0];if(p){e.who=p;if(e.guests.includes(p)){e.free.push(p.fest.slot);e.guests.splice(e.guests.indexOf(p),1);p.fest={role:'who',st:'to'}}else join(p,'who')}}}
const WORDS=[
 [0,'who',e=>`Friends, thank you for coming. ${first(e.a)} and ${first(e.b)} have something to say to each other.`],[5.5,'a',e=>any(['I choose you today, and every ordinary day after it.','I will keep the fire in when you are late home.'])],
 [10.5,'b',e=>any(['Whatever I have is half yours. The better half.','I will walk beside you, whatever the weather.'])],[15.5,'who',e=>`Then it is done. ${first(e.a)} and ${first(e.b)} are married!`]];
function stage(st){ev.st=st;ev.c=0}
function dayOver(e,put){const t=e.t;for(const f of h.life().folk)if(f.fest)release(f);if(e.arch){if(put){strike(e.arch)}else oldArch=e.arch}ev=null;if(put){e.l.due=Math.floor(now())+1+WED/24;e.l.told=0;if(own(t)||close(t))h.log(`The wedding of ${both(e.l)} is put off until tomorrow, because of ${put}.`,'r');h.save()}}
function wedding(dt){const e=ev;e.c+=dt;fall(dt);if(e.st!=='joy'&&e.st!=='dance'){if(h.raided(e.t))return dayOver(e,'the raid');if(h.rain(e.t))return dayOver(e,'the weather');if(e.a.gone||e.b.gone){dayOver(e);return}}
 if(e.st==='set'){// somebody carries the poles and the flowers over and puts the arch up
  if(!e.maker){const f=h.life().folk.filter(f=>town(f)===e.t&&f!==e.a&&f!==e.b&&steady(f)&&idle(f)).sort((a,b)=>gap(a,e.s)-gap(b,e.s))[0];if(f){e.maker=f;join(f,'set');e.asked.add(f.id);W.held(f.m.hand,'timber',true)}else if(e.c>40){raise(e);stage('come')}}
  else if(e.maker.up_||e.c>90){raise(e);const f=e.maker;f.up_=0;const s=e.free||=ROWS.map(p=>at(e.s,...p)).filter(p=>W.free(p.x,p.z));if(f.fest&&s.length){f.fest={role:'guest',slot:s.shift(),st:'to'};f.fam={};W.held(f.m.hand);e.guests.push(f)}else release(f);stage('come')}return}
 if(e.st==='come'){for(const[f,r]of[[e.a,'a'],[e.b,'b']])if(!f.fest&&(idle(f)||f.guest)){if(f.guest)f.guest.of.send(f);else{join(f,r);crown(f,r==='a')}}
  if((e.k=(e.k||0)-dt)<0){e.k=1;invite(e)}const set=f=>f&&f.fest&&f.fest.st==='in',on=h.hour()>=WED;
  if(on&&set(e.a)&&set(e.b)&&(set(e.who)||e.c>100)&&(e.guests.filter(set).length>=e.guests.length*.7||e.c>100)){stage('vow');for(const f of[e.a,e.b])W.held(f.m.hand);h.save()}
  else if(h.hour()>19.6){// one of them cannot be there at all today
   if(e.a.fest&&e.b.fest)stage('vow');else dayOver(e,'other business')}return}
 if(e.st==='vow'){const w=WORDS[e.i];if(w&&e.c>w[0]){e.i++;const f=w[1]==='who'?e.who:e[w[1]];if(f&&near(f,30)&&!h.talking())h.say2(f,w[2](e))}
  if(e.c>19){const n=both(e.l);if(own(e.t)||near(e.s,45))h.banner(n,'are married',4);if(own(e.t))h.log(`${n} are married${near(e.s,45)?'':`. The dancing has started in ${here(2).name}`}.`,'g');if(near(e.s,60)){bell();shower(e)}marry(e.l);stage('joy')}return}
 if(e.st==='joy'&&e.c>9){stage('dance');const l=[...e.guests,e.who].filter(f=>f&&f.fest);l.forEach((f,i)=>{f.fest.ring=i<9?i/Math.min(9,l.length)*2*PI:null})}
 if(e.st==='dance'&&(e.c>70||h.hour()>20.6)){dayOver(e)}}
function guest(f,dt,talk){const e=ev,g=f.fest;if(!e){release(f);return}if(f.down>0)return;if(talk){show(f,dt,'chat',{look:h.hero()});return}
 if(e.st==='dance'&&g.role!=='set'){const turn_=e.c*.42;if(g.role==='a'||g.role==='b'){const a=e.c*.7+(g.role==='a'?0:PI);f.x=e.s.x+sin(a)*.36;f.z=e.s.z+.6*0+cos(a)*.36;f.face=a+PI;show(f,dt,'waltz');return}
  if(g.ring!==null&&g.ring!==undefined){const a=g.ring+turn_,p={x:e.s.x+sin(a)*2.6,z:e.s.z+cos(a)*2.6},d=gap(f,p);if(d>.25){const s=Math.min(1,dt*2.4/d);const X=f.x+(p.x-f.x)*s,Z=f.z+(p.z-f.z)*s;if(d>.9){f.face=Math.atan2(p.x-f.x,p.z-f.z);f.x=X;f.z=Z;show(f,dt,'');return}f.x=X;f.z=Z}else{f.x=p.x;f.z=p.z}f.face=a+PI;show(f,dt,'reel2',{turn:8});return}
  show(f,dt,'clap',{look:e.a});f.face=Math.atan2(e.s.x-f.x,e.s.z-f.z);return}
 if(g.st==='to'){const s=slotOf(f),w=walk(f,s,.12,dt,f.child?2.2:1.45);if(!w)return;if(w<0){if(!near(f,60)||g.tries>2){f.x=s.x;f.z=s.z}else{g.tries=(g.tries||0)+1;f.fam={};show(f,dt,'stand');return}}g.st='in';g.t=0;if(g.role==='a')W.held(f.m.hand,'posy');if(g.role==='set')W.held(f.m.hand,'hammer')}
 g.t=(g.t||0)+dt;if(g.role==='set'){f.face=e.s.ry+PI;show(f,dt,'hammer');if(near(f,30)&&((f.t*1.05)%1)<dt*1.05)h.snd(620+R()*80,.05,'triangle',.04,420);if(g.t>9)f.up_=1;return}
 if(g.role==='a'||g.role==='b'){const o=g.role==='a'?e.b:e.a,with_=o.fest&&o.fest.st==='in';f.face=with_?Math.atan2(o.x-f.x,o.z-f.z):e.s.ry;show(f,dt,e.st==='vow'?'vow':e.st==='joy'?'waltz':with_?'chat':'stand',{look:with_?o:null});return}
 f.face=g.role==='who'?e.s.ry:Math.atan2(e.s.x-f.x,e.s.z-f.z);const n=f.id.length+(f.home_||0);show(f,dt,e.st==='joy'?n%3?'cheer':'clap':g.role==='who'&&e.st==='vow'?'chat':'stand',{look:e.st==='come'&&near(f,4.5)?h.hero():e.a})}

// ---- a house of their own. Whoever has a place already takes the other in; otherwise an empty house, or two people change places
const HOUSE=q=>q&&!q.inn&&!q.label,grown=q=>q.who.filter(id=>{const f=h.nights.person(id);return!f||!f.child});
const shares=c=>{const a=folk(c.a),b=folk(c.b),q=a&&homeOf(a);return b&&HOUSE(q)&&q===homeOf(b)?q:null},alone=c=>{const q=shares(c);return q&&grown(q).every(id=>id===c.a||id===c.b||kidOf(id))?q:null};
function order(q){const w=id=>{const c=marriage(id),k=kidOf(id);return k&&k.p.some(p=>q.who.includes(p))?2:c?0:1};q.who.sort((x,y)=>w(x)-w(y));h.nights.label(q)}
function seek(c){const a=folk(c.a),b=folk(c.b),t=town(a),mine=id=>id===c.a||id===c.b||kidOf(id)&&kidOf(id).p.includes(c.a);if(town(b)!==t)return null;for(const f of[a,b]){const q=homeOf(f);if(HOUSE(q)&&grown(q).every(mine))return q}
 const done=h.towns.S[t].list.filter(b=>b.kind==='house'&&b.st>=h.towns.last(b)),e=done.find(b=>!b.home||!b.home.who.length);if(e)return h.towns.homeAt(e);
 for(const[f,o]of[[a,b],[b,a]]){const q=homeOf(f),r=homeOf(o);if(!HOUSE(q)||!HOUSE(r)||q===r)continue;const x=grown(q).filter(id=>!mine(id));if(x.length===1&&!marriage(x[0])&&!first0.has(x[0])){const p=h.nights.person(x[0]);if(p&&!(p.bed&&p.bed.st==='to')){h.nights.move(x[0],r);return q}}}return null}
const bedded=f=>f.bed&&f.bed.st!=='in';
function settle(){for(const c of wed){const a=folk(c.a),b=folk(c.b);if(!a||!b||a.off_||b.off_||a.pack||b.pack||a.away||b.away||bedded(a)||bedded(b))continue;let q=alone(c);if(!q&&!(h.nights.on&&(h.nights.on===homeOf(a)||h.nights.on===homeOf(b)))&&(q=seek(c))){for(const f of[a,b])if(homeOf(f)!==q)h.nights.move(f.id,q);c.told=0;if(near(q,60)||own(town(a)))h.log(`${first(a)} and ${first(b)} have moved into a house together.`,'g');order(q)}
  else if(!q&&!c.told&&own(town(a))){c.told=1;h.log(`${first(a)} and ${first(b)} would like a house of their own.`,'b')}
  const p=homeOf(a);if(!p)continue;for(const k of brood(c)){const f=k.up===1&&folk(kidId(k));if(f&&homeOf(f)!==p&&!bedded(f)){h.nights.move(f.id,p);order(p)}if(f)f.town=town(a);k.t=k.up<2?town(a):k.t}}}

// ---- children. First the cradle, then the child, then a bed
const young=t=>kids.filter(k=>k.t===t&&k.up<2).length+wed.filter(c=>c.exp&&folk(c.a)&&town(folk(c.a))===t).length,most=t=>own(t)?Math.round(h.estate().MOST*3/8):ELSEWHERE;
function hope(c){const a=folk(c.a),b=folk(c.b),n=brood(c).length;if(!a||!b||c.exp||!alone(c)||now()-c.day<1||n>=EACH||n&&now()-c.last<BETWEEN)return;const t=town(a);if(young(t)>=most(t)||h.food(t)<1||R()>.5)return;c.exp=now()+EXPECT;if(!c.crib)c.make='crib';if(own(t))h.log(`${first(a)} and ${first(b)} are expecting a child.`,'g');else if(near(a,30))h.log(`${first(a)} and ${first(b)} are expecting a child.`)}
const shawl=k=>[HUES[(k.n*3)%8],k.look.skin];
function birth(c){const a=folk(c.a),b=folk(c.b),t=town(a),g=R()<.5?'f':'m',l=t===3?g==='f'?EASTG:EASTB:g==='f'?GIRLS:BOYS,used=new Set([...h.life().folk,...h.npcs()].map(first).concat(kids.map(k=>k.name))),free=l.filter(n=>!used.has(n)),A_=a.look,B=b.look,n=seq++,name=free.length?any(free):any(l)+' the younger',mix=(p,q)=>new T.Color(p||0xc89a7c).lerp(new T.Color(q||0xc89a7c),.3+R()*.4).getHex();
 const hair=x=>{const c=x.hair??0x4a3020,r=c>>16&255,b_=c&255;return r-b_<26&&r>110?0x6a4a30:c};// grey hair is not handed down
 const look={jaw:.86,top:HUES[(n*5+2)%8],trim:0xe0c890,hair:hair(R()<.5?A_:B),skin:mix(A_.skin,B.skin),...(g==='f'?{skirt:LEGS[n%4],long:1}:{leg:LEGS[n%4]}),...(R()<.5&&A_.iris||B.iris?{iris:A_.iris||B.iris}:{})};
 const k={n,name,sur:surname(b)||surname(a),g,t,born:now(),p:[c.a,c.b],up:0,look,tr:''};kids.push(k);c.exp=0;c.last=now();if(own(t)){h.banner(name,`born to ${first(a)} and ${first(b)}`,4);h.log(`${first(a)} and ${first(b)} have a baby ${g==='f'?'girl':'boy'}, ${name}.`,'g')}else if(close(t))h.log(`${first(a)} and ${first(b)} have a baby ${g==='f'?'girl':'boy'}, ${name}.`);h.save();return k}
const size=k=>.42+.38*clamp((age(k)-BABY)/(GROWN-BABY),0,1);
function words(k){const id=kidId(k),g=k.g==='f',names=k.p.map(p=>folk(p)).filter(Boolean).map(first);BIO[id]=k.up<2?`A child who was born here. ${names.length?`The child of ${names.join(' and ')}. `:''}Cheerful, curious, and always in the middle of a game.`:`Grew up here${names.length?`, the ${g?'daughter':'son'} of ${names.join(' and ')}`:''}, and works as a ${k.tr||'neighbour'}. Knows everybody.`;
 CASTING[id]=k.up<2?['bf_lily',1.1+k.n%5*.02]:[g?'bf_isabella':'bm_fable',1+k.n%5*.01];VOICES[id]=k.up<2?['airy',1.18,1.65,k.n%6]:[g?'airy':'rounded',1,.9,k.n%6];HELLO[id]=k.up<2?()=>any([`I am ${k.name}. I live here.`,names.length?`${names[0]} says I have to be home before dark.`:'Do you want to play?','Can you do this? Watch. No, watch!']):()=>any(['Hello. I was born here, so ask me anything.','I used to be this tall. You remember.'])}
// the children play together. In your town they need a place to do it, which the others have already
function playground(t){const L=h.life(),g=L.games.find(g=>g.t_===t);if(!own(t))return g;const D=h.estate().DOOR,q=g||(L.games.push({l:[],kids:[],t:2,n:0,t_:2}),L.games[L.games.length-1]);if(q.x!==D.x||q.z!==D.z||q.l.length<3){q.x=D.x;q.z=D.z;q.l=[];for(let i=0;i<40&&q.l.length<7;i++){const p=ground(2,null,3,14);if(p&&q.l.every(o=>gap({x:o[0],z:o[1]},p)>4))q.l.push([p.x,p.z])}if(!q.l.length)q.l=[[D.x+sin(D.face)*3,D.z+cos(D.face)*3]];while(q.l.length<3)q.l.push(q.l[0]);q.at=[D.x+sin(D.face)*1.5,D.z+cos(D.face)*1.5]}return q}
function appear(k){const a=folk(k.p[0])||folk(k.p[1]);if(!a)return null;const q=homeOf(a),s=q&&HOUSE(q)?q.step:own(k.t)?h.estate().DOOR:{x:a.x,z:a.z};if(k.up<2){k.up=1;words(k);const f=h.life().join({id:kidId(k),name:k.name,s:size(k),child:1,town:k.t,look:k.look,jobs:[[s.x,s.z,0,'stand']],idle:[0,1,2].map(i=>PLAYS[(k.n*3+i*k.n+i)%8])},{x:s.x,z:s.z});f.path=[];f.v=2.8+k.n%3*.15;f.kid=1;f.h=1.1*f.s;const g=playground(k.t);if(g)g.kids.push(f);if(q)h.nights.move(f.id,q),order(q);return f}
 return grownUp(k,s)}
function jobsFor(k,s){const l=[],[tr,act]=TRADES.find(q=>q[0]===k.tr0)||TRADES[k.n%8],c=mid(k.t),put=(x,z,f,...a)=>{for(let d=0;d<4;d+=.5)for(const e of[0,1.6,3.1,-1.6]){const X=x+sin(e)*d,Z=z+cos(e)*d;if(W.free(X,Z)&&W.pathDist(X,Z)>.4){l.push([X,Z,f,...a]);return}}},n=k.n*2.4+1;put(s.x+sin(n)*2.6,s.z+cos(n)*2.6,n,act,...(TOOL[act]||[]));put(c.x+sin(n)*6.4,c.z+cos(n)*6.4,n+PI,k.n%2?'chat':'stand',0,'basket');if(!l.length)l.push([s.x,s.z,0,'stand']);return l}
function grownUp(k,s){k.up=2;k.tr0||=TRADES[k.n%8][0];k.tr||=k.tr0;words(k);const l={...k.look,jaw:k.g==='f'?.96:1.1};if(k.g==='m'&&k.n%3===0)l.stubble=1;const jobs=jobsFor(k,s),f=h.life().join({id:kidId(k),name:`${k.name}${k.sur?' '+k.sur:''}, ${k.tr}`,s:.96+k.n%5*.02,town:k.t,later:1,look:l,jobs,idle:['I was born here, you know.','That tree used to be shorter. So did I.','My mother still tells me to wear a scarf.']},{x:s.x,z:s.z});f.kid=1;f.adult=1;
 if(own(k.t)){const E=h.estate().E;if(!E.who.some(w=>w[0]===f.id))E.who.push([f.id,k.job||'',0]);f.name0=f.name;if(k.job)f.name=`${f.name.split(', ')[0]}, ${k.job==='trader'?'market trader':k.job}`}return f}
const adultsBorn=t=>kids.filter(k=>k.up===2&&k.t===t&&folk(kidId(k))).length,space=t=>own(t)?h.estate().live().length<h.estate().MOST:h.towns.S[t].new.length+(h.towns.S[t].left||0)+adultsBorn(t)<h.towns.limit(t);
function ageing(k){const c=wed.find(c=>k.p.includes(c.a)&&k.p.includes(c.b)),y=age(k);if(k.up===0){const i=c?brood(c).filter(q=>q!==k&&q.up).length+1:1;if(c&&y>BABY-1.2&&c.cots<i&&!c.make&&!c.job)c.make='cot';if(y>=BABY&&(!c||c.cots>=i)){const h_=h.hour();if(h_>7&&h_<17){const f=appear(k);if(f&&own(k.t))h.log(`${k.name} is old enough to run about with the others.`,'g');h.save()}}return}
 const f=folk(kidId(k));if(!f||k.up!==1)return;const s=size(k);if(Math.abs(s-f.s)>.004){f.s=s;f.h=1.1*s;f.m.root.scale.setScalar(s*1.04)}
 if(y>=GROWN&&!f.busy&&!f.off_&&!f.pack&&!f.away&&space(k.t)&&(!near(f,45)||f.bed&&f.bed.st==='in'&&h.nights.on!==homeOf(f))&&h.talking()!==f){const q=homeOf(f),p=q?q.step:{x:f.x,z:f.z},bed=f.bed;h.life().leave(f);const g=grownUp(k,p);if(own(k.t))h.estate().ready();if(q)order(q);if(bed&&bed.st==='in'){g.bed={...bed};g.hidden=true;g.m.root.visible=false;g.path=[]}if(own(k.t)){h.banner(k.name,'has grown up',3.4);h.log(`${k.name} has grown up, and can work now.`,'g')}else if(close(k.t))h.log(`${k.name} has grown up.`);h.save()}}

// ---- building the cradle or the bed: out for wood, home again, and a while with the hammer by the door
const MADE={crib:'a cradle',cot:'a child’s bed'};
function made(c){const f=folk(c.b)||folk(c.a),w=c.make;if(w==='crib')c.crib=1;else c.cots++;c.make='';c.job=null;if(f&&(own(town(f))||near(f,40)))h.log(`${first(f)} has built ${c.cots===3&&w==='cot'?'a bigger bed, for two of the children to share':MADE[w]}.`,'b');h.save()}
function fetch(c){const q=alone(c);if(!q)return;for(const id of[c.b,c.a]){const f=folk(id);if(!f||!idle(f))continue;let best=null,bd=1e9;for(const t of[...W.trees,...Wilds.wood]){if(t.gone||t.dug)continue;const d=gap(t,q.step);if(d<bd&&d>4){bd=d;best=t}}if(!best||bd>60)return made(c);claim(f,'carpentry');f.make={c,q,t:best,st:'out',s:0,n:0};c.job=f.id;W.held(f.m.hand,'axe');return}}
function making(f,dt,talk){const m=f.make,c=m.c;if(talk){show(f,dt,'chat',{look:h.hero()});return}m.n+=dt;if(!c.make||h.raided(town(f))||m.n>260){release(f);c.job=null;if(m.n>260&&c.make)made(c);return}
 if(m.st==='out'){if(walk(f,m.t,1.3,dt,1.45)){m.st='cut';m.s=0}return}if(m.st==='cut'){turn(f,m.t);m.s+=dt;show(f,dt,m.s<9?'chop':'pick');if(m.s>13){m.st='home';W.held(f.m.hand,'timber')}return}
 const s=m.q.step;if(m.st==='home'){if(walk(f,s,1.5,dt,1.3)){m.st='nail';m.s=0;W.held(f.m.hand,'hammer');f.face=m.q.ry+PI}return}m.s+=dt;show(f,dt,'hammer');if(near(f,30)&&((f.t*1.05)%1)<dt*1.05)h.snd(560+R()*80,.05,'triangle',.05,400);if(m.s>16){release(f);made(c)}}

// ---- a baby in arms: whichever parent has a hand free
const QUIET=new Set(['chat','stand','']);
function carrying(){for(const c of wed){const k=kids.find(k=>k.up===0&&k.p.includes(c.a)&&k.p.includes(c.b)),a=folk(c.a),b=folk(c.b);let to=null;if(k)for(const f of[a,b]){if(!f||to||f.off||f.bed||f.guest||f.crew||f.toil||f.make||f.trip||f.hidden||f.fest&&(f.fest.role==='set'||ev&&ev.st==='dance'))continue;const j=(f.jobs||[])[f.ji||0]||[];if(!f.path.length&&!QUIET.has(j[3]||'')||f.m.tool&&f.m.tool.userData.name!=='basket')continue;to=f}
 for(const f of[a,b]){if(!f)continue;const has=f.m.off.children[0]&&f.m.off.children[0].userData.name==='baby';if(f===to&&!has){W.held(f.m.off,'baby',...shawl(k))}else if(f!==to&&has)W.held(f.m.off)}}}

// ---- every frame
let slow=0,dayDone=-1;
const wrap=()=>{const q=h.hour();if(q<last-12)cal++;last=q};
function prune(){love=love.filter(l=>{const a=folk(l.a),b=folk(l.b),ok=steady(a)&&steady(b)&&town(a)===town(b)||a&&b&&(a.fest||a.date||b.fest||b.date)||a&&b&&town(a)===town(b)&&!a.off_&&!b.off_&&!a.gone&&!b.gone;if(!ok&&ev&&ev.l===l)dayOver(ev);return ok});wed=wed.filter(c=>folk(c.a)&&folk(c.b)&&!folk(c.a).off_&&!folk(c.b).off_)}
// how a day goes. Called every second or so, and in steps while the player sleeps
function hourly(q,seen){const d=Math.floor(now());prune();
 if(dayDone!==d&&q>=9){dayDone=d;for(let t=0;t<4;t++)if(live(t)&&R()<.7)pairUp(t);for(const c of wed)hope(c)}
 for(const l of[...love]){const a=folk(l.a),b=folk(l.b),t=town(a);
  if(l.due){if(own(t)&&!l.told&&q>=8&&q<17&&now()>=l.due-10/24){l.told=1;const n=both(l);if(seen){h.banner('A wedding today',n,5);h.log(`${n} are getting married today at half past five, ${venue()}. Everybody is invited.`,'g')}}
   if(!ev&&seen&&close(t)&&q>=16.9&&q<18.4&&now()>=l.due-.03&&!h.raided(t)){if(h.rain(t)){if(q>=WED){l.due=d+1+WED/24;l.told=0;h.log(`The wedding of ${both(l)} is put off until tomorrow, because of the weather.`,'r')}}else if(gather(l)){if(own(t))h.log(`People are gathering ${venue()} for the wedding of ${both(l)}.`,'g')}else l.due-=.1}
   // nobody there to see it: it happens all the same
   if((!ev||ev.l!==l)&&now()>l.due+(close(t)&&seen?.05:.03)){const n=both(l);if(own(t)){h.banner(n,'are married',4);h.log(`${n} were married in ${here(2).name}${seen?'':' while you slept'}.`,'g')}marry(l)}continue}
  if(l.met>=d||q<17.4||q>=24)continue;if(!seen||!close(t)){if(q>19){l.met=d;l.n++;if(l.n>=MEET)engage(l)}continue}
  if(q>20.3){l.met=d;continue}if(!h.rain(t)&&!h.raided(t)&&!(ev&&ev.t===t)&&idle(a)&&idle(b))begin(l)}
 for(const c of wed){if(c.job&&!(folk(c.job)&&folk(c.job).make))c.job=null;if(c.make&&!c.job&&!ev){const f=folk(c.b);if(!seen||!close(town(f)))made(c);else if(q>7&&q<20)fetch(c)}if(c.exp&&now()>=c.exp&&c.crib&&!c.make&&(q>6.5&&q<22))birth(c)}
 for(const k of[...kids])ageing(k)}
function update(dt){wrap();if(ev)wedding(dt);else fall(dt);if((slow-=dt)>0)return;slow=1;hourly(h.hour(),true);carrying();if(!ev&&(h.hour()<17||h.hour()>21))settle();if(oldArch&&!near(oldArch.userData.at,70)){strike(oldArch);oldArch=null}}
// called for each person in turn by life.js. True: they are being looked after here
function visit(f,dt,talk){if(f.fest){if(town(f)!==(ev?ev.t:-1)){release(f);return false}guest(f,dt,talk);return true}if(f.date){dating(f,dt,talk);return true}if(f.make){making(f,dt,talk);return true}return false}
function halt(){for(const f of h.life().folk){if(f.fest||f.date||f.make)release(f);crown(f,false)}if(ev&&ev.arch)strike(ev.arch);ev=null;strike(oldArch);oldArch=null;if(petals)W.scene.remove(petals);for(const c of wed)c.job=null}
// time that goes by while you sleep
function pass(sec){const to=now(),from=cal+last/24;halt();const n=Math.round(from+sec/DAY-h.hour()/24),real=h.hour;let q=from+1/24;cal=Math.floor(from);const keep=h.hour;for(;q<n+real()/24;q+=1/24){cal=Math.floor(q);h.hour=()=>(q-Math.floor(q))*24;hourly(h.hour(),false)}h.hour=keep;cal=n;last=h.hour();hourly(last,false);settle()}

// ---- what they say about it
function offers(id){const f=folk(id);if(!f)return[];const bye=[['I will leave you to it.',0]],l=match(id),c=marriage(id),k=kidOf(id),o=[];
 if(ev&&f.fest){if(id===ev.l.a||id===ev.l.b)return[['Congratulations!',()=>h.say(any(['Thank you! Stay for the dancing.','Thank you. I have not stopped smiling. My face hurts.']),bye)]];return[['Lovely day for it.',()=>h.say(any([`I have known ${first(ev.a)} since the day we met. That is not long, but still.`,'I always cry. Ignore me.','Stay for the dancing. Somebody always falls over.']),bye)]]}
 if(l){const p=folk(l.a===id?l.b:l.a);o.push(l.due?['I hear you are engaged.',()=>h.say(`To ${first(p)}, yes! Half past five${now()>l.due-.75?' today':' tomorrow'}. Come, if you can.`,bye)]:['Is there somebody special?',()=>h.say(l.n?`${first(p)}. We go walking in the evenings. Do not make a fuss about it.`:`Well. There is ${first(p)}. I am working up to saying hello properly.`,bye)])}
 if(c){const p=mate(id),b=brood(c).filter(k=>k.up<2),y=b[b.length-1];if(p)o.push([y?`How is ${y.name}?`:c.exp?'I hear there is a child on the way.':'How is married life?',()=>h.say(y?y.up?any([`Growing. ${y.name} was in that shirt last week, and now look.`,`Up a tree, last I saw. Ask ${first(p)}.`]):any([`Asleep. Say nothing. Do not even breathe.`,`Loud. Healthy and loud. ${first(p)} says that is a good sign.`]):c.exp?`There is. ${first(p)} has already changed the name four times.`:shares(c)?any([`${first(p)} snores. I would not change a thing.`,'We have one good pan between us, and it is enough.']):`Happy. We would be happier with a house of our own.`,bye)])}
 return o}
// for the free conversation: what this person knows about their own family
function about(id){const l=match(id),c=marriage(id),k=kidOf(id),o=[];if(c&&mate(id)){o.push(`Married to ${first(mate(id))}.`);const b=brood(c);if(b.length)o.push(`Their children: ${b.map(k=>`${k.name} (${k.up===0?'a baby':k.up===1?'a child':'grown up'})`).join(', ')}.`);if(c.exp)o.push('They are expecting a child.')}else if(l){const p=folk(l.a===id?l.b:l.a);if(p)o.push(l.due?`Engaged to ${first(p)}.`:`Fond of ${first(p)}, and seeing them in the evenings.`)}return o.join(' ')}
function page(){const row=t=>{const L=love.filter(l=>folk(l.a)&&town(folk(l.a))===t),m=wed.filter(c=>folk(c.a)&&town(folk(c.a))===t),k=kids.filter(k=>k.t===t&&k.up<2),e=L.filter(l=>l.due),s=L.filter(l=>!l.due&&l.n>0),p=[];if(e.length)p.push(`${e.map(l=>`${both(l)} are engaged`).join(', and ')}`);if(own(t)&&s.length)p.push(`${s.map(both).join(', and ')} go walking together`);if(m.length)p.push(own(t)?`${m.map(both).join(', ')} ${m.length>1?'':'are '}married`:`${m.length} married ${m.length>1?'couples':'couple'}`);for(const c of m)if(own(t)&&c.exp)p.push(`${both(c)} are expecting a child`);if(k.length)p.push(own(t)?`children: ${k.map(k=>k.up?k.name:`${k.name} (a baby)`).join(', ')} (${k.length} of ${most(t)})`:`${k.length} ${k.length>1?'children':'child'} born`);return p.length?`<p><b>${here(t).name}</b>: ${p.join('. ').replace(/(^|\. )([a-z])/g,(m,a,b)=>a+b.toUpperCase())}.</p>`:''},b=[2,0,1,3].filter(live).map(row).join('');return b?`<div class="town"><h3>Families</h3>${b}</div>`:''}

// ---- moving house, and going away for good. A family goes together
const with_=f=>{const c=marriage(f.id);if(!c)return[f];return[f,mate(f.id),...brood(c).filter(k=>k.up===1).map(k=>folk(kidId(k)))].filter(Boolean)};
// may newcomers.js think of sending them away? Somebody on their own may always go. A family only if all of them could go to the same place:
// people from the old towns walk back there and newcomers leave for good, so a couple with one from the old towns stays
const loose=f=>(l=>l.length===1||l.every(e=>e.child||/^new\d+$/.test(e.id)||e.adult))(with_(f))&&!f.fest&&!f.date&&!f.make;
function forget(id){for(const l of love)if(l.a===id||l.b===id)l.gone=1;love=love.filter(l=>!l.gone);const c=marriage(id);if(c){wed=wed.filter(q=>q!==c);for(const k of brood(c))if(k.up<2)k.gone=1}kids=kids.filter(k=>!k.gone&&!(k.up===2&&kidId(k)===id))}

// ---- saving
const r3=v=>Math.round(v*1e3)/1e3;
function save(){return{c:cal,q:seq,l:love.map(l=>[l.a,l.b,l.n,l.met,l.due?r3(l.due):0,l.told?1:0]),w:wed.map(c=>[c.a,c.b,r3(c.day),r3(c.exp),c.crib,c.cots,c.make,r3(c.last)]),k:kids.map(k=>{const f=folk(kidId(k)),q=f&&homeOf(f),e=own(k.t)&&k.up===2&&h.estate().E.who.find(w=>w[0]===kidId(k));return[k.n,k.name,k.sur,k.g,k.t,r3(k.born),k.p,k.up,k.look,e?e[1]:'',k.tr0||'',q?[r3(q.x),r3(q.z)]:0]})}}
// after towns.js and newcomers.js, when everybody else is there and in their homes
function clear(){halt();for(const f of[...h.life().folk])if(f.kid){h.life().leave(f);h.nights.drop(f.id)}for(const f of h.life().folk)if(f.m.off.children[0]&&f.m.off.children[0].userData.name==='baby')W.held(f.m.off)}
function load(d){clear();love=[];wed=[];kids=[];seq=0;cal=0;last=h.hour();dayDone=-1;slow=1;if(!d||typeof d!=='object')return;const L=v=>Array.isArray(v)?v:[],num=v=>Number.isFinite(+v)?+v:0,str=v=>typeof v==='string'?v.replace(/[<>&"]/g,'').slice(0,40):'';cal=num(d.c)|0;seq=num(d.q)|0;
 for(const a of L(d.k)){if(!Array.isArray(a)||!Array.isArray(a[6])||!a[8]||typeof a[8]!=='object')continue;const k={n:a[0]|0,name:str(a[1])||'Robin',sur:str(a[2]),g:a[3]==='f'?'f':'m',t:[0,1,2,3].includes(a[4])?a[4]:0,born:num(a[5]),p:a[6].map(str).slice(0,2),up:clamp(a[7]|0,0,2),look:a[8],job:str(a[9]),tr0:str(a[10]),tr:''};if(k.t===2&&here(2).off)continue;kids.push(k);seq=Math.max(seq,k.n+1);k.at=a[11]}
 // the oldest first, because they may be parents themselves by now
 for(const k of[...kids].sort((a,b)=>a.n-b.n)){if(!k.up)continue;const q=Array.isArray(k.at)&&h.nights.homes.find(q=>Math.hypot(q.x-k.at[0],q.z-k.at[1])<.1);if(k.up===2){const f=grownUp(k,q?q.step:mid(k.t));const e=q||own(k.t)&&h.estate().E.home||h.towns.innOf(k.t);if(e)h.nights.move(f.id,e);f.path=[];f.x=f.jobs[0][0];f.z=f.jobs[0][1]}else{const f=appear(k);if(!f)k.gone=1;else if(q&&homeOf(f)!==q){h.nights.move(f.id,q)}}}kids=kids.filter(k=>!k.gone);
 for(const a of L(d.l))if(Array.isArray(a)&&folk(a[0])&&folk(a[1]))love.push({a:a[0],b:a[1],n:num(a[2]),met:num(a[3]),due:num(a[4]),told:a[5]});for(const a of L(d.w))if(Array.isArray(a)&&folk(a[0])&&folk(a[1]))wed.push({a:a[0],b:a[1],day:num(a[2]),exp:num(a[3]),crib:a[4]?1:0,cots:clamp(a[5]|0,0,EACH),make:MADE[a[6]]?a[6]:'',last:num(a[7])});
 for(const q of h.nights.homes)if(q.who.some(id=>kidOf(id)||marriage(id)))order(q)}

// ---- for the rooms in nights.js. Null for a house with no family of this kind in it
function fam(q){const c=wed.find(c=>shares(c)===q);if(!c)return null;const l=brood(c);return{pair:[c.a,c.b],kids:l.filter(k=>k.up&&q.who.includes(kidId(k))).map(kidId),crib:!!c.crib&&(!!c.exp||l.some(k=>!k.up)),baby:l.find(k=>!k.up)||null,cots:c.cots}}
// a band plays for the dancing, if you are near enough to hear it
const tune=()=>ev&&ev.st==='dance'&&near(ev.s,26)&&h.near()?['inn','keel','hall','tea'][ev.t]:'';
return{update,visit,pass,offers,about,page,save,load,fam,mate,with:with_,loose,forget,tune,settle,single,sex,kin,begin,engage,gather,marry,birth,hope,place,arch,adults:adultsBorn,kidId,shares,alone,now,
 get love(){return love},get wed(){return wed},get kids(){return kids},get ev(){return ev},set cal(v){cal=v},get cal(){return cal}}},{BABY,GROWN,MEET,WED})})();
