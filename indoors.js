// The inside of your own house. It is a room with its own small scene and its own light, standing far off the edge of the map, so that
// walking, looking and using things work in it just as they do outside, and none of the country has to be drawn while you are in it.
// World asks World.room about the floor and what stands in the way; the painter draws World.room.scene while World.room.on.
const Indoors=(W,h={})=>{
const T=THREE,{Kit,bend,box,cyl,cone,ball,lathe,shade,smooth,clamp,at,glow,soft,masonry,cloth,C}=Models,PI=Math.PI,R=Math.random,X=h.X||1000,Z=1000,r=4.4,H=2.7;
const scene=new T.Scene(),room=W.room;scene.background=new T.Color(0x0a0910);if(h.X)(W.rooms||=[]).push(scene);else room.scene=scene;let cot=[],quilt=null,made=false,on=false,open=0,lid=null,flames=[],lamp=null,fire=null,day=null,panes=null,hemi=null;
// seen from the back a wall is not there, so you can look in on the room from outside it
const near=m=>{const q=new T.MeshPhongMaterial({vertexColors:true,map:m.map,bumpMap:m.bumpMap,bumpScale:m.bumpScale,shininess:4,specular:0x0c0c10,side:T.FrontSide,defines:{NOWX:1}});return q};
const pol=(a,q,y=0)=>[Math.sin(a)*q,y,Math.cos(a)*q];
// what stands in the room: [x, z, half width, half depth, turn]
const THINGS=[[-2.75,-1.0,.62,1.12,0],[-2.72,.75,.5,.36,0],[0,-3.75,1.25,.75,0],[2.35,-.9,.72,.72,0],[3.35,1.35,.45,.8,0],[1.75,-3.35,.45,.4,0]];
const free=(x,z)=>{const a=x-X,b=z-Z;if(Math.hypot(a,b)>r-.55)return false;return!THINGS.some(([u,v,w,d])=>Math.abs(a-u)<w+.22&&Math.abs(b-v)<d+.22)};
if(!h.X)Object.assign(room,{free,X,Z});
const E=(kind,name,x,z,y,o={})=>({kind,name,x:X+x,z:Z+z,h:y,r:.9,...o});
const bed=E('bed','your bed',-2.3,-.9,.8,{lie:{x:X-2.75,z:Z-1.0,ry:0,y:.58,half:.5,get cover(){return quilt}}}),chest=E('chest','the chest',-2.55,.8,.7),hearth=E('hearth','the hearth',0,-3.1,1.1),door=E('way','your house',0,4.0,1.5),paint=E('paint','roof paint',3.1,1.35,1.1);
const list=[bed,chest,hearth,door,paint];

// whatever stands against the wall on your side of the room is taken away while it would hide the rest
const sides=[],screens=[];
function build(){made=true;const k=new Kit(true),st=new Kit(true),g=new Kit(),w=new Kit(true),c=new Kit(true),dk=new Kit(true),dc=new Kit(true),sk=new Kit(true);const k0=k,c0=c,bk=new Kit(true),bc=new Kit(true);bk.uv=.6;bc.uv=.9;dk.uv=sk.uv=k.uv=.6;st.uv=.5;w.uv=.5;c.uv=.9;
 // floorboards, a wall that leans in as it rises, and a tall roof above it, all facing inwards
 w.add(new T.CircleGeometry(r+.1,56).rotateX(-PI/2),0x000000,0,-.02,0);
 for(let i=0;i<22;i++){const u=-r+(i+.5)*(2*r/22),L=2*Math.sqrt(Math.max(0,(r+.05)**2-u*u));for(let s=0,o=-L/2;s<3&&o<L/2-.05;s++){const l=Math.min(L/2-o,L*(.28+R()*.3)+(s===2?9:0));const e=Math.min(l,L/2-o);k.add(box(2*r/22-.018,.05,e-.018),shade(0x6b4e38,.72+R()*.42),u,-.02+R()*.006,o+e/2);o+=e}}
 const inward=g=>{const q=g.index?g:g,ix=q.index.array;for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}q.computeVertexNormals();const n=q.attributes.normal.array,p=q.attributes.position.array;let s=0;for(let i=0;i<n.length;i+=3)s+=n[i]*p[i]+n[i+2]*p[i+2];if(s>0){for(let i=0;i<ix.length;i+=3){const a=ix[i];ix[i]=ix[i+1];ix[i+1]=a}q.computeVertexNormals()}return q};
 const wob=v=>{const a=Math.atan2(v.x,v.z),q=1+.012*Math.sin(a*7+v.y*2)+.008*Math.sin(a*17+v.y*5);v.x*=q;v.z*=q};
 w.add(inward(bend(lathe([[r+.06,-.05],[r+.02,.6],[r-.02,1.5],[r-.16,H]],64,{n:14}),wob)),(x,y,z)=>new T.Color(0xb59a7c).multiplyScalar((.62+.4*smooth(0,1.3,y))*(.94+.09*Math.sin(Math.atan2(x,z)*23+y*7))));
 w.add(inward(lathe([[r-.1,H-.02],[r*.72,H+1.0],[r*.4,H+2.0],[.1,H+3.0]],56,{n:16})),(x,y,z)=>new T.Color(0x5b4334).multiplyScalar(.5+.3*(Math.floor(y*5.5)&1?1:.82)+.12*Math.sin(Math.atan2(x,z)*40)));
 // stones along the foot of the wall
 for(let i=0;i<46;i++){const a=i/46*2*PI+R()*.05;if(Math.abs(Math.sin(a/2))<.12||Math.abs(a-PI)<.36)continue;const[x,,z]=pol(a,r-.03);st.add(bend(ball(1,10,8),v=>v.set(v.x*.3,v.y*(.2+R()*.0),v.z*.12)),shade(C.stone,.75+R()*.4),x,.16+.05*Math.sin(i*2.3),z,0,a,0)}
 // posts, a ring beam and rafters
 const post=(a,f=1.15)=>{const p=[0,.35,.7,1].map(t=>new T.Vector3(...pol(a+Math.sin(t*3+a)*.02,r-.07-.13*t*t,t*(H+.05))));const q=new Kit(true);q.uv=.6;q.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),10,.085,8),shade(C.wood,f));sides.push([a,q])};for(const a of[.55,-.55,1.35,-1.35,2.1,-2.1,2.72,-2.72])post(a);
 k.add(new T.TorusGeometry(r-.2,.09,8,64),shade(C.wood,1.25),0,H,0,PI/2);
 for(let i=0;i<10;i++){const a=i/10*2*PI+.3,p=[[r-.18,H],[r*.72-.08,H+.93],[r*.4-.06,H+1.9],[.12,H+2.85]].map(([q,y])=>new T.Vector3(...pol(a,q,y)));k.add(new T.TubeGeometry(new T.CatmullRomCurve3(p),12,.06,7),shade(C.wood,1.1))}
 // the hearth: a wide stone mouth, a chimney breast that narrows, and an iron pot over the fire
 const z0=-r+.5;for(const e of[-1,1])for(let j=0;j<6;j++)st.add(bend(box(.46,.26,.74,3,2,3),v=>{v.x+=Math.sin(v.y*9+j)*.012;v.z+=Math.sin(v.x*11+j)*.012}),shade(C.stone,.85+R()*.4),e*(.92+(j&1?.03:0)),.13+j*.26,z0+.05,0,(R()-.5)*.06);
 for(let i=0;i<7;i++){const a=(i-3)*.2;st.add(bend(box(.36,.36,.78,2,2,2),v=>v),shade(C.stone,.85+R()*.4),Math.sin(a)*2.05,1.64+Math.cos(a)*1.9-1.86,z0+.05,0,0,-a)}
 st.add(bend(box(2.3,2.6,.72,8,10,3),v=>{const t=v.y/2.6+.5;v.x*=1-.42*t;v.z=v.z*(1-.25*t)-.14*t;v.x+=Math.sin(v.y*7)*.015;v.z+=Math.sin(v.x*9+v.y*5)*.02}),(x,y,z)=>new T.Color(C.stone).multiplyScalar(.75+.3*Math.abs(Math.sin(y*8+Math.sin(x*5)))),0,3.1,z0-.05);
 st.add(box(1.4,1.62,.08),0x15110f,0,.8,z0-.28).add(box(2.6,.14,1.35),shade(C.stone,.95),0,.03,z0+.45);for(let i=0;i<9;i++)st.add(bend(ball(.14,9,7),v=>{v.y*=.7}),shade(C.dstone,.9+R()*.4),(i-4)*.24,.15,z0+.86+Math.sin(i*2)*.03);
 k.add(box(2.55,.13,.42),shade(C.wood,1.5),0,1.98,z0+.42);// the mantel, and what is on it
 k.add(lathe([[.07,0],[.09,.12],[.05,.2],[.06,.24]],12),0x8a4a3c,-.95,2.05,z0+.45).add(lathe([[.1,0],[.12,.08],[.13,.1]],14),0x6d8a8c,-.62,2.05,z0+.46).add(box(.2,.26,.05),0x7a3f48,.62,2.18,z0+.42,-.1,.1).add(box(.17,.22,.05),0x4c6650,.8,2.16,z0+.42,-.1,-.1);
 for(const x of[.98,-.3]){k.add(cyl(.035,.04,.17,10),0xe8dcc0,x,2.13,z0+.46);g.add(lathe([[.004,0],[.018,.025],[.012,.05],[.002,.085]],7),0xffd98a,x,2.23,z0+.46)}
 k.add(cyl(.016,.016,1.3,6),0x22242a,0,1.42,z0+.22,0,0,PI/2).add(cyl(.01,.01,.42,5),0x22242a,0,1.2,z0+.22).add(lathe([[.03,0],[.2,.05],[.25,.18],[.2,.31],[.22,.34]],18),0x2a2c33,0,.68,z0+.22).add(new T.TorusGeometry(.2,.012,5,16,PI),0x22242a,0,1.0,z0+.22);
 for(const[x,a]of[[-.18,.5],[.16,-.45],[0,.05]])k.add(cyl(.07,.08,.75,9),shade(0x3a2a22,1),x,.2,z0+.3,PI/2,a,0);W.logs(k,1.75,0,-r+1.0,.25,3,.62);
 // the bed: a box of oak, straw, linen, and a quilt in patches that hangs over the side
 {const x=-2.75,z=-1.0,k=h.X?bk:k0,c=h.X?bc:c0;for(const[a,b]of[[-.52,-1.05],[.52,-1.05],[-.52,1.05],[.52,1.05]])k.add(cyl(.055,.065,b<0?1.15:.72,9),shade(C.wood,1.4),x+a,b<0?.57:.36,z+b).add(ball(.075,10,8),shade(C.wood,1.7),x+a,b<0?1.18:.75,z+b);
  k.add(box(1.02,.5,.07),shade(C.plank,1.15),x,.78,z-1.05).add(box(1.02,.24,.07),shade(C.plank,1.1),x,.42,z+1.05);for(const e of[-1,1])k.add(box(.07,.2,2.05),shade(C.plank,1.1),x+e*.52,.34,z);
  c.add(bend(box(.98,.24,2.0,8,3,14),v=>{v.y+=.02*Math.sin(v.x*7)*Math.sin(v.z*5)}),0xcfc4a8,x,.46,z);c.add(bend(ball(1,20,14),v=>v.set(v.x*.36,v.y*.1+.03*(1-v.x*v.x)*(1-v.z*v.z),v.z*.2)),0xe9e2d0,x,.66,z-.74);
  // the quilt is cloth of its own, so that it can be turned back and pulled up
  const k2=new Kit(true);k2.add(bend(new T.PlaneGeometry(1.42,1.42,30,24).rotateX(-PI/2),v=>{const q=Math.max(0,Math.abs(v.x)-.5);v.y=-q*1.5+.025*Math.sin(v.x*9+v.z*4)+.02*Math.sin(v.z*11);if(q)v.x=Math.sign(v.x)*(.5+q*.22)+Math.sin(v.z*12)*.02*q*4}),(X,Y,Z)=>{const i=Math.floor((X+.8)*4.6),j=Math.floor((Z+.8)*4.6);return new T.Color([0x8a3f4a,0xc08a4a,0x46607a,0x6a7a52,0x7a5078][((i*2+j*3)%5+5)%5]).multiplyScalar(.85+.2*Math.abs(Math.sin(X*60)*Math.sin(Z*60)))},x,.62,z+.24);quilt=k2.mesh(cloth);quilt.castShadow=false;quilt.userData.c=[x,0,z];quilt.position.set(X,0,Z);scene.add(quilt)}
 // a window over the bed and one over the table: a round frame, four panes and a sill with a pot
 const win=new Kit();for(const a of[-1.72,1.55]){const M=at(...pol(a,r-.12,1.75),a+PI);k.add(new T.TorusGeometry(.42,.07,8,28),shade(C.wood,1.45),0,0,0,0,0,0,1,1,1,M).add(box(.84,.045,.05),shade(C.wood,1.45),0,0,0,0,0,0,1,1,1,M).add(box(.045,.84,.05),shade(C.wood,1.45),0,0,0,0,0,0,1,1,1,M).add(box(1.0,.07,.26),shade(C.plank,1.2),0,-.5,.1,0,0,0,1,1,1,M);win.add(new T.CircleGeometry(.41,26),0xffffff,0,0,-.02,0,0,0,1,1,1,M);const[x,,z]=pol(a,r-.24);W.pot(k,x,1.28,z,.62,a>0?0xf0c060:0xb79af0);
  for(const e of[-1,1])c.add(bend(new T.PlaneGeometry(.36,1.05,10,8),v=>{v.z+=.035*Math.sin(v.x*38);v.x+=e*.05*(.5-v.y)}),0x7a4450,e*.55,.02,.07,0,0,0,1,1,1,M)}
 // table and stools, with supper half finished
 {const x=2.35,z=-.9;k.add(new T.CylinderGeometry(.66,.64,.07,30),(X,Y,Z)=>new T.Color(0x7a5a40).multiplyScalar(.82+.2*Math.abs(Math.sin(X*13))),x,.76,z);for(let i=0;i<4;i++){const a=i*PI/2+.6;k.add(cyl(.035,.05,.76,8),shade(C.wood,1.5),x+Math.sin(a)*.42,.37,z+Math.cos(a)*.42,.12*Math.cos(a),0,-.12*Math.sin(a))}
  k.add(lathe([[.05,0],[.14,.04],[.17,.09]],18),0xa8785a,x-.2,.8,z+.14).add(bend(ball(.13,14,10),v=>{v.y*=.6}),0xb98548,x+.22,.87,z-.12).add(lathe([[.05,0],[.06,.12],[.055,.14]],12),0x8a939a,x-.05,.8,z-.28).add(cyl(.04,.045,.13,10),0xe8dcc0,x+.12,.86,z+.26);g.add(lathe([[.004,0],[.018,.025],[.012,.05],[.002,.085]],7),0xffd98a,x+.12,.935,z+.26);
  for(const[a,q]of[[2.6,.98],[-1.0,.98]]){const u=x+Math.sin(a)*q,v=z+Math.cos(a)*q;k.add(new T.CylinderGeometry(.21,.2,.06,18),shade(0x7a5a40,1.05),u,.45,v);for(let i=0;i<3;i++){const b=i*2.1;k.add(cyl(.022,.03,.45,7),shade(C.wood,1.5),u+Math.sin(b)*.12,.22,v+Math.cos(b)*.12,.16*Math.cos(b),0,-.16*Math.sin(b))}}}
 // shelves by the door, with jars, bowls and the pots of roof paint
 {const x=3.45,z=1.35,a=-PI/2+.38,M=at(x,0,z,a);for(const y of[.5,1.02,1.54])sk.add(box(1.4,.05,.32),shade(C.plank,1.25),0,y,0,0,0,0,1,1,1,M);for(const e of[-1,1])sk.add(box(.06,1.7,.32),shade(C.wood,1.4),e*.7,.85,0,0,0,0,1,1,1,M);
  [0x6e3f63,0x3f6470,0x8a4a52,0x3d6e6a,0x7a5236].forEach((q,i)=>{sk.add(lathe([[.08,0],[.09,.1],[.085,.15]],14),0x8a7d70,-.5+i*.25,1.05,0,0,0,0,1,1,1,M).add(new T.CircleGeometry(.08,14).rotateX(-PI/2),shade(q,1.35),-.5+i*.25,1.185,0,0,0,0,1,1,1,M)});
  for(let i=0;i<6;i++)sk.add(lathe([[.06,0],[.085,.07],[.08,.16],[.05,.2],[.055,.23]],12),shade([0x7d8f8a,0x9a6a4a,0x5f6d52][i%3],.9+R()*.3),-.55+i*.22,1.565,0,0,0,0,1,1,1,M);for(let i=0;i<3;i++)sk.add(lathe([[.07,0],[.16,.06],[.18,.12]],16),shade(0x9a7450,.8+i*.15),-.4+i*.42,.53,0,0,0,0,1,1,1,M)}
 // a woven rug, herbs hung up to dry, a coat by the door, the door itself
 c.add(bend(new T.CircleGeometry(1.45,60,0),v=>v).rotateX(-PI/2),0x5a3038,0,.012,.35);for(const[q,col]of[[1.36,0x8a4048],[1.2,0xc09a5a],[1.08,0x3f5468],[.8,0xb98548],[.68,0x7a3f48],[.35,0xc9b088]])c.add(new T.RingGeometry(Math.max(.01,q-.12),q,56).rotateX(-PI/2),col,0,.016+(1.4-q)*.004,.35);
 for(let i=0;i<6;i++){const a=2.35+i*.13,[x,,z]=pol(a,r-.55);k.add(cyl(.006,.006,.3,4),0x8a7a5a,x,H-.18,z);for(let j=0;j<7;j++)k.add(bend(cone(.028,.3,5),v=>v),[0x66804e,0x7f8a4a,0x8a6a90][i%3],x+Math.sin(j)*.04,H-.42,z+Math.cos(j)*.04,PI+.15*Math.sin(j),0,.15*Math.cos(j))}
 {const M=at(0,0,r-.12,PI);for(let i=0;i<5;i++)dk.add(box(.225,2.0,.07),shade(0x7a5238,.82+R()*.3),-.46+i*.23,1.0,0,0,0,0,1,1,1,M);for(const y of[.45,1.55])dk.add(box(1.1,.09,.04),0x33363d,0,y,.05,0,0,0,1,1,1,M);dk.add(new T.TorusGeometry(.07,.014,6,16),0x9a8045,.38,1.0,.07,0,0,0,1,1,1,M);for(const e of[-1,1])dk.add(box(.12,2.2,.16),shade(C.wood,1.4),e*.66,1.08,.02,0,0,0,1,1,1,M);dk.add(box(1.5,.15,.18),shade(C.wood,1.4),0,2.2,.02,0,0,0,1,1,1,M);
  dc.add(bend(lathe([[.05,0],[.17,-.12],[.2,-.6],[.24,-.95]],18,{folds:.12}),v=>{v.z*=.5}),0x4a5a4a,-1.2,1.75,.12,0,.2,0,1,1,1,M)}
 // the chest, with a lid that lifts
 const oak=(X,Y,Z)=>new T.Color(0x74502f).multiplyScalar(.8+.2*Math.abs(Math.sin(Y*30+X*3))),u=-2.72,v=.78;k.add(box(.94,.42,.6),oak,u,.23,v);for(const e of[-.36,.36])k.add(box(.07,.44,.63),0x3a3d44,u+e,.23,v);k.add(box(.72,.02,.42),0x1a1410,u,.445,v);
 const l=new Kit(true);l.add(bend(new T.CylinderGeometry(.3,.3,.94,18,1,false,0,PI).rotateZ(PI/2),v=>{v.y*=.62}),oak,0,0,.3);for(const e of[-.36,.36])l.add(new T.TorusGeometry(.305,.022,6,16,PI).rotateY(PI/2),0x3a3d44,e,0,.3,0,0,0,1,.63,1);l.add(box(.1,.13,.04),0xb08d45,0,-.03,.61);lid=l.mesh();lid.position.set(u,.45,v-.3);
 // it opens towards the room
 const hinge=new T.Group();hinge.position.set(u,0,v);hinge.rotation.y=0;lid.position.set(0,.45,-.3);hinge.add(lid);
 const add=(q,m)=>{const o=q.mesh(m);o.position.set(X,0,Z);scene.add(o);return o};add(k);if(h.X)cot=[add(bk),add(bc,cloth)];add(st,near(masonry));for(const[a,q,m]of[...sides,[0,dk],[0,dc,cloth],[1.2,sk]])screens.push([a,add(q,m)]);const wall=add(w,near(soft));wall.castShadow=false;add(c,cloth);const gl=add(g,glow);gl.castShadow=false;panes=add(win,new T.MeshBasicMaterial({color:0x8090c0}));panes.castShadow=panes.receiveShadow=false;hinge.position.x+=X;hinge.position.z+=Z;scene.add(hinge);
 {const g=Fire.make({roof:1,wide:1.5});g.position.set(X,.13,Z+z0+.33);g.scale.setScalar(.84);scene.add(g);flames.push(g)}
 // light: the fire does most of it, then the candles, then whatever comes in at the windows
 fire=new T.SpotLight(0xff9448,2.3,14,1.35,.7,1.1);fire.position.set(X,1.05,Z+z0+.55);fire.target.position.set(X,.75,Z+2.5);fire.castShadow=true;fire.shadow.mapSize.set(1024,1024);fire.shadow.bias=-.002;fire.shadow.radius=3;fire.shadow.camera.near=.3;scene.add(fire,fire.target);
 lamp=new T.PointLight(0xffb868,.75,7.5,1.4);lamp.position.set(X+2.3,1.45,Z-.5);day=new T.DirectionalLight(0xbfd0ff,.3);day.position.set(X-6,5,Z+2);day.target.position.set(X,0,Z);hemi=new T.HemisphereLight(0xb08a78,0x4a3038,.62);scene.add(lamp,day,day.target,hemi);
 const up=new T.PointLight(0xff8a40,.55,6,1.6);up.position.set(X,2.5,Z-1.6);scene.add(up);W.fires.push({x:X,z:Z-3.4})}

function look(cam,all){if(!on)return;const x=cam.x-X,z=cam.z-Z,q=Math.hypot(x,z),a=Math.atan2(x,z);for(const[b,m]of screens)m.visible=all||q<r*.8||Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)))>.75}
let t=0;function update(dt,light){if(!on)return;t+=dt;Fire.tick(t,null,null,true);
 const f=Fire.flicker(t);fire.intensity=2.3*f;fire.position.x=X+.03*Math.sin(t*6);lamp.intensity=.75*(1+.04*Math.sin(t*13));day.intensity=.12+.5*light;hemi.intensity=.5+.32*light;
 panes.material.color.set(0x1c2550).lerp(new T.Color(0xf4d9c0),light);lid.rotation.x+=((open?-1.25:0)-lid.rotation.x)*Math.min(1,dt*7)}
return{X,Z,scene,get quilt(){return quilt},get cot(){return cot},list,bed,door,update,look,get on(){return on},set open(v){open=v},get made(){return made},build(){if(!made)build()},
 // the hero belongs to one scene or the other
 enter(hero){if(!made)build();on=true;Object.assign(room,{on,scene,free,X,Z});scene.add(hero.root);return{x:X,z:Z+3.1,face:PI}},leave(hero){on=room.on=false;open=0;W.scene.add(hero.root)}}};
