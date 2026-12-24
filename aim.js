// Aiming the bow by hand. The arrow goes where the sight is: hold it on the head for a kill, anywhere else only wounds.
// Zones: where an animal's head, neck, body and legs are at this moment, read from its bones, so a grazing head is down in the grass.
// Aim: the view over the shoulder, the sight that follows the mouse, and how much it sways. game.js owns the bow, hunt.js owns the arrow.
const Zones=(()=>{
const T=THREE,V=()=>new T.Vector3(),A=V(),B=V(),P=V(),Q=V(),ON=V(),AT=V(),ray=new T.Ray();
// each part is a rounded rod: [part, bone, from, bone, to, thickness]. Places are [up, forward] on an animal standing square
const SIZE={deer:{muzzle:[1.42,1.0],head:.12,neck:.095,body:.19,chest:[.92,.36],rump:[.95,-.45],leg:.045},pig:{muzzle:[.42,.95],head:.135,neck:.15,body:.21,chest:[.6,.24],rump:[.57,-.38],leg:.05},dog:{muzzle:[1.06,.9],head:.115,neck:.12,body:.16,chest:[.86,.28],rump:[.88,-.42],leg:.045}};
const rods=new Map();function plan(m){const s=m.shape;if(!rods.has(s)){const z=SIZE[s.gait];if(!z)return null;const[n0,n1]=s.neck,o=(a,b)=>[a[0]-b[0],a[1]-b[1]];rods.set(s,[['head',m=>m.head,[0,0],m=>m.head,o(z.muzzle,n1),z.head],['body',m=>m.neck[0],[0,0],m=>m.neck[1],o(n1,n0).map(v=>v*.36),z.neck],['body',m=>m.b,z.chest,m=>m.loin,o(z.rump,s.loin),z.body],...[0,1,2,3].map(i=>['body',m=>m.legs[i][1],[0,0],m=>m.legs[i][3],[0,0],z.leg])])}return rods.get(s)}
const isBeast=e=>e.m&&e.m.beast&&e.m.shape&&plan(e.m);
// runs f(part, from, to, thickness) for each part. extra: a little kindness for a long shot
function each(e,extra,f){const m=e.m,k=m.root.scale.x||1;m.root.updateMatrixWorld(true);for(const[part,ba,a,bb,b,r]of plan(m)){A.set(0,a[0],a[1]).applyMatrix4(ba(m).matrixWorld);B.set(0,b[0],b[1]).applyMatrix4(bb(m).matrixWorld);f(part,A,B,r*k+extra)}}
const off=(p,a,b)=>{Q.subVectors(b,a);const l=Q.lengthSq(),t=l?Math.max(0,Math.min(1,P.subVectors(p,a).dot(Q)/l)):0;return P.copy(a).addScaledVector(Q,t).distanceTo(p)};
// what an arrow going from one place to another runs into first: {part, x, y, z}, or null
const step=V();function along(e,x0,y0,z0,x1,y1,z1,extra=0){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0,z1-z0)/.06));let best=null,bi=n+1;each(e,extra,(part,a,b,r)=>{for(let i=0;i<=n&&i<bi;i++){const t=i/n;step.set(x0+(x1-x0)*t,y0+(y1-y0)*t,z0+(z1-z0)*t);if(off(step,a,b)<r){bi=i;best={part,x:step.x,y:step.y,z:step.z}}}});return best}
// the same for a line of sight: {part, t: how far off}
function sight(e,from,dir,extra=0){ray.origin.copy(from);ray.direction.copy(dir);let best=null;each(e,extra,(part,a,b,r)=>{const d=ray.distanceSqToSegment(a,b,ON,AT);if(d<r*r){const t=ON.distanceTo(from)-Math.sqrt(r*r-d);if(!best||t<best.t)best={part,t}}});return best}
return{isBeast,along,sight}})();

const Aim=(W,h)=>{ // h: cam, canvas, el, keys, hero(), marks(), skill(), pace(), yaw(), face(yaw), live(), armed(), pull(), release(), drop()
const T=THREE,PI=Math.PI,{clamp,ground,free}=W,V=()=>new T.Vector3(),eye=new T.PerspectiveCamera(36,1,.15,760),dir=V(),o=V(),pt=V(),fwd=V(),q0=new T.Quaternion(),c0=V(),near=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const DRAW=.95,SPEED=44,DROP=6;let FOV=36,BACK=2.5,SIDE=.62;
// through your own eyes there is no shoulder to look over
const place=()=>{const f=!!h.first();FOV=f?48:36;BACK=f?0:2.5;SIDE=f?0:.62};
// Y, E: which way the view points and how far up. mx, my: the sight on the screen, -1 to 1. k: how far the view has come in to the shoulder
let Y=0,E=0,mx=0,my=0,k=0,linger=0,clock=0,t1=null,was=null,low=0;const mouse={x:0,y:0,on:false};let finger=null,touch=false;
addEventListener('pointermove',e=>{if(finger!==null&&e.pointerId!==finger)return;if(h.live()&&h.first()&&h.first().locked){if(Math.abs(e.movementX)>250||Math.abs(e.movementY)>250)return;Y-=e.movementX*.0016;E=clamp(E-e.movementY*.0015,-.6,.7);return}if(h.live()){const g=e.pointerType==='touch'?3.4:2;mx=clamp(mx+(e.clientX-mouse.x)/innerWidth*g,-1,1);my=clamp(my-(e.clientY-mouse.y)/innerHeight*g,-1,1)}mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=e.target===h.canvas});
addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';if(finger!==null)return;mouse.x=e.clientX;mouse.y=e.clientY;mouse.on=e.target===h.canvas},true);
// on a touch screen: hold this button, slide the finger to aim, and lift it to shoot
const pad=document.createElement('button');pad.id='drawbow';pad.hidden=true;pad.textContent='Hold to draw';document.body.append(pad);pad.addEventListener('pointerdown',e=>{e.preventDefault();finger=e.pointerId;pad.setPointerCapture(finger);h.pull()});pad.addEventListener('contextmenu',e=>e.preventDefault());
for(const n of['pointerup','pointercancel'])pad.addEventListener(n,e=>{if(e.pointerId!==finger)return;finger=null;n==='pointerup'?h.release():h.drop()});
// the view while aiming: close behind the right shoulder, looking along Y and E
function stand(){const p=h.hero(),f=h.first(),y=f?f.eye.y:ground(p.x,p.z)+1.72-.3*low,c=Math.cos(E);fwd.set(-Math.sin(Y)*c,Math.sin(E),-Math.cos(Y)*c);eye.position.set((f?f.eye.x:p.x)+Math.cos(Y)*SIDE,y,(f?f.eye.z:p.z)-Math.sin(Y)*SIDE).addScaledVector(fwd,-BACK);eye.position.y=Math.max(eye.position.y,ground(eye.position.x,eye.position.z)+.35);eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix();eye.lookAt(pt.copy(eye.position).add(fwd));eye.updateMatrixWorld()}
const through=(c,x,y,out)=>out.set(x,y,.5).unproject(c).sub(c.position).normalize();
// the first thing along a line of sight, from past the hero's shoulder outwards
function first(from,d,start,extra){let far=75,hit=null;for(let t=start;t<75;t+=.3){const x=from.x+d.x*t,y=from.y+d.y*t,z=from.z+d.z*t,g=ground(x,z);if(y<g){far=t;break}if(y<g+3&&!free(x,z)&&!W.jumpable(x,z)){far=t;break}}
 const p=h.hero();for(const e of h.marks()){const l=Math.hypot(e.x-p.x,e.z-p.z);if(l>72)continue;pt.set(e.x-from.x,ground(e.x,e.z)+.9-from.y,e.z-from.z);const t=pt.dot(d);if(t<.5||pt.addScaledVector(d,-t).length()>2.2)continue;let s;
  if(Zones.isBeast(e))s=Zones.sight(e,from,d,.001*l+extra*l);else{const w=t*Math.hypot(d.x,d.z),b=Math.hypot(from.x+d.x*t-e.x,from.z+d.z*t-e.z),y=from.y+d.y*t-ground(e.x,e.z);s=b<.42+extra*l&&y>0&&y<1.9&&w>0?{part:'body',t}:null}
  if(s&&s.t<far){far=s.t;hit={e,part:s.part}}}
 return{t:far,x:from.x+d.x*far,y:from.y+d.y*far,z:from.z+d.z*far,e:hit&&hit.e,part:hit&&hit.part}}
// turn the view until the sight at mx, my lies on a place in the world
function settle(p){for(let i=0;i<7;i++){stand();through(eye,mx,my,dir);o.set(p.x,p.y,p.z).sub(eye.position).normalize();Y+=near(Math.atan2(o.x,o.z),Math.atan2(dir.x,dir.z));E=clamp(E+Math.asin(clamp(o.y,-1,1))-Math.asin(clamp(dir.y,-1,1)),-.6,.7)}stand()}
// drawing starts: whatever the mouse is on stays under the sight as the view comes in
function begin(a){place();a.t=0;t1=null;const ready=k>.6&&linger>0;linger=0;low=h.hero().low?1:0;h.canvas.style.cursor='none';if(ready)return hold(a,0);const p=h.hero(),f=h.yaw()+PI;Y=h.yaw();E=h.first()?clamp(h.first().tilt,-.6,.7):0;let to=null;if(h.first()&&(h.first().locked||!mouse.on)){mx=my=0;stand();return hold(a,0)}const x=mouse.x/innerWidth*2-1,y=1-mouse.y/innerHeight*2;
 if(mouse.on&&Math.abs(x)<.8&&Math.abs(y)<.8){h.cam.updateMatrixWorld();through(h.cam,x,y,dir);const s=first(o.copy(h.cam.position),dir.clone(),1,.012),d=Math.hypot(s.x-p.x,s.z-p.z);if(d>5&&Math.abs(near(Math.atan2(s.x-p.x,s.z-p.z),f))<1.1){to=s;mx=clamp(x,-.5,.5);my=clamp(y,-.5,.5)}}
 if(!to){mx=my=0;const X=p.x+Math.sin(f)*20,Z=p.z+Math.cos(f)*20;to={x:X,y:Math.max(ground(X,Z)+.9,ground(p.x,p.z)-4),z:Z}}settle(to);hold(a,0)}
// how far the sight wanders, in radians, and how far astray an arrow may go on top of that
function sway(a){const u=Math.min(1,a.t/DRAW),tired=clamp((a.t-4.5)/4,0,1),mv=Math.min(1,h.pace()/1.5);return(.0032+.011*(1-u)+.009*mv+.016*tired)*(h.shake?h.shake():1)*(h.hero().low?.65:1)*(1-.05*Math.min(12,h.skill()-1))}
const stray=a=>{const u=Math.min(1,a.t/DRAW);return .045*(1-u)+.008*Math.min(1,h.pace()/1.5)};
// one moment of aiming. Fills in a.a and a.el, which way the bow points, and a.at, the place it is meant for
function hold(a,dt){clock+=dt;const K=h.keys;low+=((h.hero().low?1:0)-low)*(1-Math.exp(-dt*7));
 // the arrow keys move the view a little at a time; the mouse near an edge of the screen turns it
 Y+=((K.has('ArrowLeft')||K.has('KeyQ')?1:0)-(K.has('ArrowRight')?1:0))*dt*.55;E+=((K.has('ArrowUp')?1:0)-(K.has('ArrowDown')?1:0))*dt*.35;
 const push=(v,m)=>Math.sign(v)*clamp((Math.abs(v)-m)/(1-m),0,1),pin=(v,n)=>v<n*.012?-1:v>n*.988?1:0;let px=push(mx,.6),py=push(my,.62);if(mouse.on&&!(h.first()&&h.first().locked)){px=px||pin(mouse.x,innerWidth)*.8;py=py||-pin(mouse.y,innerHeight)*.8}Y-=px*1.5*dt;E=clamp(E+py*.8*dt,-.6,.7);
 stand();const w=sway(a),c=clock;through(eye,mx,my,dir);const yaw=Math.atan2(dir.x,dir.z)+w*(.7*Math.sin(c*1.9)+.45*Math.sin(c*3.7+1)),el=Math.asin(clamp(dir.y,-1,1))+w*(.7*Math.sin(c*2.3+2)+.4*Math.sin(c*4.3));dir.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),Math.cos(yaw)*Math.cos(el));
 const s=first(o.copy(eye.position),dir,BACK+.6,0),p=h.hero();a.at=s;a.e=s.e;a.part=s.part;const dx=s.x-p.x,dz=s.z-p.z,d=Math.hypot(dx,dz);if(d>.8)a.a=Math.atan2(dx,dz);const y=ground(p.x,p.z)+(p.low?1.16:1.42);a.from={x:p.x+Math.sin(a.a)*.55,y,z:p.z+Math.cos(a.a)*.55};
 // held up just enough for the drop of a full draw, so a full draw lands on the sight and a hasty one falls short
 const l=Math.max(.5,Math.hypot(s.x-a.from.x,s.z-a.from.z));let up=Math.atan2(s.y-y,l);for(let i=0;i<3;i++){const t=l/(SPEED*Math.cos(up));up=Math.atan2(s.y-y+.5*DROP*t*t,l)}a.el=clamp(up,-.9,.9)}
function done(shot){h.canvas.style.cursor='default';linger=shot?.95:0}
// after the usual view is worked out: bring it in to the shoulder, or let it back out. The view stays a moment to watch the arrow
function camera(dt,a){const cam=h.cam,base=h.fov();if(was&&!a&&!linger)done(false);was=a;if(!a&&linger>0)linger=h.pace()>2.2?0:Math.max(0,linger-dt);const on=a||linger>0;k=on?Math.min(1,k+dt/.3):Math.max(0,k-dt/.4);if(!k){if(cam.fov!==base){cam.fov=base;cam.updateProjectionMatrix()}return}
 if(k===1&&on)h.face(Y,E);if(on)stand();const s=k*k*(3-2*k);c0.copy(cam.position);q0.copy(cam.quaternion);cam.position.lerpVectors(c0,eye.position,s);cam.quaternion.slerpQuaternions(q0,eye.quaternion,s);cam.fov=base+(FOV-base)*s;cam.updateProjectionMatrix()}
// the sight itself: a ring that closes as the bow is drawn, and a dot where the arrow will go
function paint(a){const show=touch&&h.armed();if(pad.hidden===show)pad.hidden=!show;const b=h.el;b.hidden=!a||!a.at;if(b.hidden)return;pt.set(a.at.x,a.at.y,a.at.z).project(h.cam);b.style.left=(pt.x+1)/2*innerWidth+'px';b.style.top=(1-pt.y)/2*innerHeight+'px';const u=Math.min(1,a.t/DRAW),r=(sway(a)*1.1+stray(a))/(FOV*PI/360)*innerHeight/2;b.querySelector('.o').setAttribute('r',clamp(r,9,48).toFixed(1));b.classList.toggle('full',u>=1&&a.t<4.5);b.classList.toggle('on',!!a.e);b.classList.toggle('head',a.part==='head');
 const p=h.hero(),t=a.e?`${a.e.name}, ${Math.round(Math.hypot(a.e.x-p.x,a.e.z-p.z))} m`:'';if(t1!==t)b.lastChild.textContent=t1=t}
return{begin,hold,done,camera,paint,stray,DRAW,SPEED,DROP,get k(){return k},
 // for tests: put the sight on a place at once
 put(a,p){mx=my=0;settle(p);hold(a,0)}}};
