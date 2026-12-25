// Seeing through your own eyes. The usual view stands behind the hero; this one sits where the hero's eyes are, on the same body, so
// your hands, tools, sword and boots are the real ones and every movement is the one other people see.
// game.js owns yaw, which way you look; this file owns tilt, how far up or down.
const First=(W,h)=>{ // h: cam, canvas, hero, yaw(v), say(text), ready(), changed()
const T=THREE,{clamp,smooth}=W,V=()=>new T.Vector3(),cam=h.cam,head=V(),rel=V(),eye=V(),dir=V(),to=V(),q0=new T.Quaternion(),q1=new T.Quaternion(),m=new T.Matrix4(),UP=new T.Vector3(0,1,0);
const LOW=-1.35,HIGH=1.3,wide=()=>innerWidth<innerHeight?78:66;
let on=false,k=0,tilt=-.06,fresh=true,locked=false,refused=false,again=false,told=false,ours=false,had=0,quiet=0;
// the head itself is out of the way while you look out of it. A stand-in that cannot be seen still throws its shadow
const ghost=new T.Mesh(new T.SphereGeometry(.13,12,10),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));ghost.castShadow=true;ghost.scale.set(.85,1.2,1);ghost.visible=false;
const size=h.hero.head.scale.clone();
// changing clothes makes the hero anew, so the stand-in moves over to whoever the hero is now
function mask(off){if(ghost.parent!==h.hero.spine)h.hero.spine.add(ghost);else if(ghost.visible===off)return;ghost.visible=off;ghost.position.copy(h.hero.head.position);if(off)h.hero.head.scale.setScalar(.0005);else h.hero.head.scale.copy(size)}
// ---- holding the mouse, so that moving it turns your head. Not every window allows it: then you drag instead
const free=()=>{again=false;if(document.pointerLockElement){ours=true;document.exitPointerLock()}};
function hold(asked){if(refused||!h.canvas.requestPointerLock)return false;try{const p=h.canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{if(asked)refused=true})}catch{refused=true}return true}
document.addEventListener('pointerlockerror',()=>{if(!again&&performance.now()>quiet)refused=true});
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===h.canvas;if(was&&!locked){had=performance.now();if(!ours&&h.lost)h.lost()}if(!locked)ours=false;if(locked&&!told){told=true;h.say('Move the mouse to look around. Press Esc to pause and get the pointer back, and V for the view from behind.')}});
// now and then a browser reports one enormous jump as it takes hold of the mouse, which is not a movement at all
function turn(dx,dy,s=1){if(Math.abs(dx)>250||Math.abs(dy)>250)return;h.yaw(-dx*.0026*s);tilt=clamp(tilt-dy*.0024*s,LOW,HIGH)}
// where the eyes are: at the hero's head, wherever the body has taken it, with the jolt of each step mostly taken out
function find(dt){const r=h.hero.root;r.updateMatrixWorld(true);head.setFromMatrixPosition(h.hero.head.matrixWorld).sub(r.position);if(fresh||rel.distanceTo(head)>1.2){rel.copy(head);fresh=false}else{const a=1-Math.exp(-dt*9);rel.lerp(head,a)}
 const y=h.yaw(),c=Math.cos(tilt);dir.set(-Math.sin(y)*c,Math.sin(tilt),-Math.cos(y)*c);eye.copy(r.position).add(rel);eye.x-=Math.sin(y)*.1;eye.z-=Math.cos(y)*.1;eye.y+=.03;return eye}
// after the usual view is worked out: move into the head, or back out of it
function camera(dt,shake){k=on?Math.min(1,k+dt/.4):Math.max(0,k-dt/.4);mask(k>.6);const near=k===1?.06:.15;if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}if(!k){fresh=true;return}
 find(dt);const s=smooth(0,1,k);m.lookAt(eye,to.copy(eye).add(dir),UP);q1.setFromRotationMatrix(m);q0.copy(cam.quaternion);cam.quaternion.slerpQuaternions(q0,q1,s);cam.position.lerp(eye,s);if(shake>0&&k===1)cam.rotateZ(Math.sin(performance.now()/16)*.008*shake)}
const dot=document.createElement('i');dot.id='dot';dot.hidden=true;document.body.append(dot);
return{camera,turn,find,
 set(v){on=!!v;if(on)tilt=-.06;else free();h.changed()},reset(){k=0;fresh=true;mask(false);if(cam.near!==.15){cam.near=.15;cam.updateProjectionMatrix()}},
 // the wanted height of the view, eased towards unless you are looking about yourself
 lean(t,a){tilt+=(clamp(t,LOW,HIGH)-tilt)*a},
 // the pointer is needed for a panel; afterwards the mouse goes back to looking
 watch(play,busy,plain){const d=!(on&&play&&!busy&&plain);if(dot.hidden!==d)dot.hidden=d;if(locked&&(!play||busy)){free();again=true}else if(again&&play&&!busy&&!locked){hold(false);again=false}},
 // for the pause menu: let go of the mouse, and later take it back. Browsers refuse that for a second or so after Esc
 free,retake(){setTimeout(()=>{if(on&&!locked){quiet=performance.now()+1000;again=true}},Math.max(0,had+1400-performance.now()))},
 // a press of the mouse on the picture. True if it was only to take hold of the mouse
 grab(e){return on&&!locked&&e.pointerType==='mouse'&&e.button===0&&hold(true)},
 get on(){return on},get full(){return k===1},get tilt(){return tilt},set tilt(v){tilt=clamp(v,LOW,HIGH)},get eye(){return eye},get locked(){return locked},get fov(){return on||k>.5?wide():0}}};
