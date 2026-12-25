// Getting changed for bed. Before you lie down the cloak, hat and armour come off and are folded on the floor beside the bed, then the boots;
// you sleep in a long linen undershirt, full-length leggings and wool socks. In the morning it all goes back on, in the opposite order.
// Only the look changes. What you have equipped is never touched, so warmth, armour and saved games go on as if nothing had happened,
// and when it is over the hero is the very same figure as before.
(()=>{
const T=THREE,PI=Math.PI,{Clay,M,ell,limb,smooth}=Sculpt,{once,weigh,torso,skirt,pull,more,legs,boots}=Bodies,col=new T.Color(),tint=(c,f)=>col.set(c).multiplyScalar(f),sin=Math.sin;
const LINEN=0xa89c84,WOOL=0x4a505a,SOCK=0x5e4238;
// the undershirt: loose, long in the sleeve, down to the knee, with a short lacing at the throat
const shirt=()=>once('undershirt',()=>{const c=torso(new Clay(),.01,1,.02).add(skirt(1.04,.5,.163,.246,.84,8,.02),.07);for(const e of[-1,1]){const w=Bodies.along(e,.575);c.cut((x,y,z)=>Math.hypot(x-w[0],y-w[1],z)-.045,.01)}
 c.cut(limb([0,1.53,.02],[0,1.63,.04],.054,.078),.012).cut(limb([0,1.42,.17],[0,1.53,.1],.004,.014),.008).press((x,y,z)=>{const a=Math.atan2(x,z);return y<1.1?.0045*sin(a*13+sin(y*7)*1.6)*smooth(1.12,.8,y):.0032*sin(a*10+y*19+sin(y*33))});return weigh(c.skin([-.74,.44,-.45],[.74,1.56,.45],.0175),pull)});
const socks=()=>once('socks',()=>{const c=new Clay();for(const e of[-1,1]){const x=e*.095;c.add(limb([x,.24,-.013],[x,.09,-.018],.0555,.046),0).add(limb([x,.235,-.013],[x,.25,-.013],.058,.058),.008).add(limb([x,.066,-.03],[x,.05,.085],.043,.036),.035).add(ell(x,.042,.115,.04,.03,.046),.028)}
 c.cut((x,y)=>y-.008,.006).keep((x,y)=>Math.max(.006-y,y-.262),.004).press((x,y)=>y>.215?.0016*sin(y*300):.0016*sin(y*120)*smooth(.07,.12,y));return weigh(c.skin([-.2,-.01,-.13],[.2,.28,.2],.0125),x=>[[x<0?7:9,1]])});
more.push((o,{h})=>{if(!o.night)return;
 h.add(legs,M.cloth,(x,y,z)=>tint(WOOL,(.76+.24*smooth(.2,.8,y))*(1+.05*sin(Math.atan2(x,z)*24))),Bodies.legPull);
 o.night==='boots'?h.add(boots,M.leather,(x,y)=>tint(o.boot||0x4a3324,y>.335?1.3:y<.034?.5:.95),()=>[[0,1]]):h.add(socks(),M.cloth,(x,y)=>tint(SOCK,y>.215?1.12:.9),()=>[[0,1]]);
 h.add(shirt(),M.cloth,(x,y,z)=>tint(LINEN,(.8+.2*smooth(.5,1.1,y))*(y<.525?1.07:1)),pull)},
(o,{sew})=>{if(!o.night)return;const k=new Models.Kit(true),c=0x9a8c70;for(const e of[-1,1])k.add(new T.TubeGeometry(new T.CatmullRomCurve3([[0,1.452,.108],[e*.014,1.42,.127],[e*.012,1.375,.14],[e*.02,1.345,.146]].map(p=>new T.Vector3(...p))),12,.0022,6),c);sew(k,M.cloth,pull)});

// ---- the movements. k: which garment, u: how far through, g: 1 with the pile on the right hand side, -1 on the left
const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
// places on the way, [when, [right, up, forward]]
const way=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;return mix(K[i][1],K[i+1][1],smooth(K[i][0],K[i+1][0],u))},bump=(a,b,c,d,u)=>smooth(a,b,u)*(1-smooth(c,d,u));
const REST=[.24,.82,.1],DROP=[.44,.62,.16];
Motion.ACTS.change=(P,t,a)=>{const{k,u,g}=a.robe,s=g>0?1:0,hands=(near,far)=>{const q=(p,m)=>({at:[p[0]*m,p[1],p[2]],wide:.75,curl:.35});P.arm[s]=q(near,g);P.arm[1-s]=q(far,-g)},stoop=smooth(.66,.88,u)*(1-smooth(.93,1,u));
 P.tool=null;
 if(k==='hat')hands(way([[0,REST],[.3,[.12,1.63,.04]],[.42,[.125,1.67,.04]],[.6,[.15,1.8,.14]],[.88,DROP],[1,REST]],u),way([[0,REST],[.3,[.12,1.63,.04]],[.42,[.125,1.67,.04]],[.6,[.1,1.72,.16]],[.85,REST],[1,REST]],u));
 if(k==='cloak')hands(way([[0,REST],[.26,[.03,1.43,.17]],[.4,[.05,1.44,.18]],[.62,[.42,1.4,.16]],[.88,DROP],[1,REST]],u),way([[0,REST],[.26,[.03,1.42,.17]],[.4,[.05,1.42,.18]],[.62,[-.12,1.3,.24]],[.85,REST],[1,REST]],u));
 // arms crossed at the hem, then up and over the head
 if(k==='top'){hands(way([[0,REST],[.2,[-.07,.8,.2]],[.27,[-.07,.8,.2]],[.5,[.07,1.62,.2]],[.6,[.1,1.86,.08]],[.7,[.2,1.4,.3]],[.88,DROP],[1,REST]],u),way([[0,REST],[.2,[-.05,.84,.17]],[.27,[-.05,.84,.17]],[.5,[.07,1.62,.2]],[.6,[.1,1.86,.08]],[.7,[.02,1.36,.32]],[.88,REST],[1,REST]],u));P.sp[0]+=.2*bump(.05,.22,.3,.48,u)-.1*bump(.48,.58,.62,.72,u);P.hd[0]+=.35*bump(.05,.2,.4,.52,u)-.1*bump(.5,.6,.62,.72,u)}
 else P.hd[0]+=(k==='hat'?-.02:.22)*bump(.08,.24,.36,.55,u);
 // down to the pile
 P.sp[0]+=.34*stoop;P.hr[0]+=.16*stoop;P.sp[2]-=.16*stoop*g;P.hip[1]-=.07*stoop;P.hd[0]+=.4*stoop;P.hd[1]-=.5*smooth(.55,.8,u)*(1-smooth(.92,1,u))*g;P.cape=.03};
// sitting on the edge of the bed, leaning down to pull the boots off
Motion.ACTS.boots=(P,t,a)=>{Motion.ACTS.abed(P,t,a);const r=a.robe,u=r.u,g=r.g,b=bump(.02,.3,.5,.68,u),d=smooth(.55,.74,u)*(1-smooth(.84,1,u)),s=g>0?1:0;
 P.hr[0]+=.22*b+.1*d;P.sp[0]+=.62*b+.3*d;P.hd[0]+=.75*b+.45*d;P.sp[2]-=.2*d*g;P.hd[1]-=.4*d*g;
 // the feet come up a little, towards the hands
 for(let i=0;i<2;i++){const f=P.f[i],w=bump(.24+.08*i,.36+.06*i,.44+.06*i,.58+.05*i,u);f[1]+=.13*w;f[2]+=.05*w;f[3]+=.25*w;const h=P.arm[i],m=i?1:-1;h.at=mix(h.at,[f[0]+m*.05,f[1]+.3-.16*w,f[2]+.05],b);h.wide=.7;if(i===s)h.at=mix(h.at,[.46*g,.42,.3],d)}};

// ---- what lies on the floor meanwhile
const slab=(w,h,d,c,x=0,y=0,z=0,ry=0)=>({w,h,d,c,x,y,z,ry});
function folded(list,mt=Models.cloth){const k=new Models.Kit(true);for(const s of list){const g=new T.BoxGeometry(1,1,1,18,6,18);k.add(Models.bend(g,v=>{const X=v.x*2,Y=v.y*2,Z=v.z*2,r=1-.1*(X*X*Z*Z),q=1-.14*Y*Y;v.set(X*.5*r*q,v.y*(1-.35*Math.pow(Math.max(Math.abs(X),Math.abs(Z)),6))+.05*sin(X*5+Z*3)*(Y>0?1:0),Z*.5*r*q)}),(x,y,z)=>{col.set(s.c);return col.multiplyScalar(.72+.28*Math.abs(sin((y+.5)*PI*2.5))+.05*sin(x*60)*sin(z*60))},s.x,s.y+s.h/2,s.z,0,s.ry,0,s.w,s.h,s.d)}return k.mesh(mt)}

// the same cloth on its way there: gathered up in the hands and hanging down in folds, w wide and l long
const hanging=(w,l,c,seed)=>{const g=new T.Group(),h=new Sculpt.Hide(),s=once('hanging'+[w,l],()=>new Clay().add((x,y,z)=>{const t=Math.max(0,Math.min(1,-y/l)),a=Math.atan2(x,z*2.2),W=w*(.62+.5*Math.pow(t,.6))+.012*sin(a*3+y*9),D=.05+.022*t+.013*sin(x*46+sin(y*8)*1.3+y*6);return Math.max((Math.hypot(x/W,z/D)-1)*D*.75,y-.03-.02*sin(x*26),-l-y+.035*sin(x*17+1))},0).skin([-.32,-l-.06,-.16],[.32,.08,.16],.014));
 h.add(s,M.cloth,(x,y,z)=>tint(c,.78+.22*smooth(-l,0,y)));g.add(h.mesh());return g};

// h: hero (get and set), look(parts) what a person wearing those is made from, eq(), wear(), scene things
window.Nightwear=(W,h)=>{
const HAT=.8,CLOAK=1,TOP=1.5,BOOTS=1.4,made=new Map();
// figures in between, each made once and kept. The two for the night are the same whatever you wear by day
function figure(kind){const e=h.eq(),key=kind==='bare'?'bare/'+[e.body,e.over]:kind==='cloak'?'cloak/'+[e.body,e.cloak,e.over]:kind;let m=made.get(key);if(!m){for(const k of[...made.keys()])if(k.startsWith(kind+'/')){made.delete(k)}
  const o=kind==='boots'||kind==='socks'?{...h.look({}),cloak:0,hood:0,night:kind}:kind==='bare'?{...h.look({body:e.body,over:e.over}),cloak:0,hood:0}:{...h.look({body:e.body,cloak:e.cloak,over:e.over}),hood:0};made.set(key,m=W.person({...o,later:true}))}return m}
const ready=(m,ms)=>m.base(ms)&&m.finish(ms);
let on=null;
// what comes off, in order. at: when in the movement it lets go of the body
function begin(r){const e=h.eq(),hero=h.hero,look=h.look(e),L=[];if(e.head||look.crown)L.push({k:'hat',len:HAT,at:.5,to:'cloak'});L.push({k:'cloak',len:CLOAK,at:.46,to:'bare'},{k:'top',len:TOP,at:.42,to:'boots'},{k:'boots',len:BOOTS,at:.4,to:'socks'});
 on={r,L,i:0,t:0,held:false,full:hero,side:r.g,pile:new T.Group(),things:{},loose:null};
 // the pile stands beside the bed, towards the foot of it
 const b=r.b,c=Math.cos(b.ry),n=Math.sin(b.ry),out=r.g*((b.half||.4)+.34),l=.62,x=b.x+c*out+n*l,z=b.z-n*out+c*l,P=on.pile;P.position.set(x,W.ground(x,z),z);P.rotation.y=b.ry;hero.root.parent.add(P);
 // the sword and shield you had in your hands are laid down first, just as they were
 const hold=(from,f)=>{const g=new T.Group();while(from.children.length)g.add(from.children[0]);if(g.children.length){for(const q of g.children){q.position.set(0,0,0);q.quaternion.identity()}f(g);P.add(g)}return g.children.length};
 const plain=hero.off.children[0]&&!hero.off.children[0].userData.shield;on.base=0;if(plain)W.held(hero.off);
 if(hold(hero.off,g=>{g.rotation.z=-PI/2;g.position.y=.03;g.scale.setScalar(1.04)}))on.base=.115;
 if(hero.hand.children.length&&!['sword','blade'].includes(hero.hand.children[0].userData.name))W.held(hero.hand);
 hold(hero.hand,g=>{g.rotation.set(-PI/2,0,0);g.rotation.order='YXZ';g.rotation.y=.05;g.position.set(r.g*.33,.02,.18);g.scale.setScalar(1.04)});
 // folded clothes, in their own colours
 const metal=look.plate||look.mail||look.scales,y0=on.base,body=metal||look.guard||look.coat||look.top,add=(k,m,y,fly)=>{const o=new T.Group();o.add(m);if(fly)o.add(fly);o.userData.fly=fly;o.userData.flat=m;o.position.y=y;o.visible=false;P.add(o);on.things[k]=o};
 add('cloak',folded([slab(.36,.075,.3,look.cloak)]),y0,hanging(.17,.52,look.cloak));
 add('top',(()=>{const g=new T.Group();g.add(folded([slab(.32,.045,.27,look.coat||look.top)]));g.add(folded([slab(.31,.06,.26,body,.004,.04,0,.05)],metal?Models.metal:look.guard?Models.soft:Models.cloth));return g})(),y0+.07,hanging(.25,.5,body));
 if(e.head){const c=look.helm||look.casque||look.turban||look.scarf||look.hat||0x8a8a8a,k=new Models.Kit(true);k.add(new T.SphereGeometry(1,30,14,0,PI*2,0,PI/2),(x,y)=>tint(c,y<.16?.72:.95),0,0,0,0,0,0,.1,.125,.118);const g=new T.Group();g.add(k.mesh(look.helm&&c!==0x6a4730||look.casque?Models.metal:Models.cloth));if(look.crown){const c=Crown.loose(look);c.position.set(.2,0,.02);g.add(c)}add('hat',g,.005);g.parent.position.z=.36}
 else if(look.crown){add('hat',Crown.loose(look),.005);on.things.hat.position.z=.36}
 {const k=new Sculpt.Hide();k.add(boots,M.leather,(x,y)=>tint(look.boot||0x4a3324,y>.335?1.3:y<.034?.5:.95));const m=k.mesh(),g=new T.Group();m.scale.setScalar(1.04);m.rotation.y=r.g*PI/2;g.add(m);add('boots',g,0);g.parent.position.set(r.g*.1,0,-.3)}P.updateMatrixWorld(true)}
function swap(m){const w=h.hero;if(m===w)return;m.root.position.copy(w.root.position);m.root.rotation.copy(w.root.rotation);m.root.visible=w.root.visible;m.mo=w.mo;w.mo=null;const p=w.root.parent;if(p){p.remove(w.root);p.add(m.root)}m.detail(true,true);h.hero=m}
// what the body looks like with the first n things off
const stage=n=>n?figure(on.L[n-1].to):on.full;
const from=new T.Vector3(),to=new T.Vector3();
// one garment: the figure changes, and the thing goes between the hand and the pile. u runs backwards in the morning
function show(i,u){const g=on.L[i],m=on.things[g.k],off=u>g.at;swap(stage(off?i+1:i));if(!m)return;m.visible=u>=(g.k==='top'?g.at-.13:g.at);on.loose=u<.9&&m.visible?{m,u,g}:null}
// after the hands have moved
function follow(){const l=on.loose;if(!l)return;const{m,u,g}=l,H=h.hero,s=on.side>0;m.userData.home||=m.position.clone();const a=(s?H.wR:H.wL).getWorldPosition(from),b=(s?H.wL:H.wR).getWorldPosition(to),both=1-smooth(.6,.74,u);if(m.userData.fly){const d=u<.85;m.userData.fly.visible=d;m.userData.flat.visible=!d;m.userData.fly.rotation.y=on.side*PI/2*(1-smooth(.74,.85,u)*.5)}
 on.pile.worldToLocal(a);on.pile.worldToLocal(b);a.lerp(b,both*.5);a.y-=g.k==='boots'?.38:.09;
 m.position.copy(a).lerp(m.userData.home,smooth(.78,.9,u));m.scale.setScalar(g.k==='top'?.55+.45*smooth(g.at-.13,g.at+.03,u):1)}
const settle=m=>{if(m.userData.fly){m.userData.fly.visible=false;m.userData.flat.visible=true}if(m.userData.home)m.position.copy(m.userData.home);m.scale.setScalar(1)};
// moves the hero for this moment. Gives back false while the rest of going to bed has to wait
function pose(dt){const r=on.r,seat=r.up?.9+3.7*(1-1.02/4.3):2.02,stand=r.up?.9+3.7+.02:.98,G=on.L,up=r.up;
 // which garment is due: the boots while sitting down, the others while standing
 const g=up?G[on.i-1]:G[on.i],due=g&&r.t>=(g.k==='boots'?seat:stand);
 if(!due){on.loose=null;on.held=false;h.nap.pose(h.hero,r,dt);warm(4);return}
 if(!on.t)h.sound('cloth');on.held=true;on.t+=dt;const i=up?on.i-1:on.i,u=Math.min(1,on.t/(g.len*(up?.8:1))),v=up?1-u:u,A={k:g.k,u:v,g:on.side};show(i,v);
 if(g.k==='boots'){const t=r.t;on.now=A;h.nap.pose(h.hero,r,dt);on.now=null;r.t=t}else h.pose(h.hero,r.edge.x,r.edge.z,r.face,dt,{act:'change',robe:A,near:true,turn:12});
 follow();if(u>=1){const m=on.things[g.k];if(m)settle(m);if(up&&m)m.visible=false;on.t=0;on.i+=up?-1:1;on.loose=null}}
// the next figure is got ready a little at a time, so that no frame has to make a whole one
function warm(ms){const l=on?on.L.map(g=>g.to):['boots','socks'];for(const k of l)if(!ready(figure(k),ms))return false;return true}
return{begin,pose,warm,get on(){return!!on},get held(){return!!on&&on.held},get robe(){return on&&on.now},get things(){return on&&on.things},get count(){return on?on.i:0},
 // everything back as it was, at once
 end(){if(!on)return;swap(on.full);if(on.pile.parent)on.pile.parent.remove(on.pile);on.pile.traverse(m=>{if(m.isMesh&&!m.userData.keep&&m.geometry)m.geometry.dispose()});on=null;h.wear()}}}})();
