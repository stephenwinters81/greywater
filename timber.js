// Felling and timber. One press is enough: the woodcutter swings, trims and chops until the whole tree is cut up, or you walk away.
// First the tree has to come down. Then its branches are cut away one at a time, and the bare trunk is chopped into lengths.
const Timber=(W,h)=>{
const T=THREE,{Kit,bend,soft,clamp,smooth}=Models,scene=W.scene,R=Math.random,PI=Math.PI,$=q=>document.querySelector(q);
// need: good blows to fell one of ordinary size. cut: blows for each length. yield: logs in each. limbs: how the crown divides
const WOOD={Pine:{need:9,cut:2,yield:1,limbs:5,len:.85,crush:.42,c:0x44362d,leaf:0x4d6a55},Oak:{need:13,cut:4,yield:2,limbs:5,len:.8,crush:.62,c:0x4a3a2e,leaf:0x7d8a4e},'Gnarled tree':{need:8,cut:3,yield:1,limbs:3,len:.8,crush:.8,c:0x4a3d44,leaf:0x5a4a50},Birch:{need:7,cut:2,yield:1,limbs:4,len:.95,crush:.7,c:0xc9c2bd,leaf:0xb99a45},'Date palm':{need:8,cut:2,yield:1,limbs:4,len:.95,crush:.6,c:0x6a4c34,leaf:0x4f7a3c},'Thorn tree':{need:9,cut:3,yield:1,limbs:4,len:.7,crush:.6,c:0x5a4434,leaf:0x66743a}};
const PACE=1.12,down=[],loose=[];let on=null;
// the tree that has just been felled, and where you stood. If you are still there when it settles, you go on to its trunk
let after=null;

// ---- taking a tree's shape apart: the trunk is made again as separate lengths, the rest falls into a few big branches
const parts=new Map();
function divide(g,from,which,n){const src=g.attributes,out=Array.from({length:n},()=>({position:[],normal:[],color:[],uv:[],y:0,k:0}));const p=src.position.array,step=9;
 for(let i=from*3;i<p.length;i+=step){const x=(p[i]+p[i+3]+p[i+6])/3,y=(p[i+1]+p[i+4]+p[i+7])/3,z=(p[i+2]+p[i+5]+p[i+8])/3,o=out[which(x,y,z,(i-from*3)/(p.length-from*3))];o.y+=y;o.k++;const v=i/3;for(let j=0;j<3;j++){for(const a of['position','normal','color'])for(let c=0;c<3;c++)o[a].push(src[a].array[(v+j)*3+c]);o.uv.push(src.uv.array[(v+j)*2],src.uv.array[(v+j)*2+1])}}
 return out.map(o=>{const g=new T.BufferGeometry();for(const[a,s]of[['position',3],['normal',3],['color',3],['uv',2]])g.setAttribute(a,new T.Float32BufferAttribute(o[a],s));g.computeBoundingSphere();return{g,y:o.k?o.y/o.k:0,k:o.k}})}
function limbsOf(name,geo){if(parts.has(geo))return parts.get(geo);const n=WOOD[name].limbs,wd=geo.wood,part=(x,z,k)=>Math.min(k-1,Math.floor((Math.atan2(x,z)+PI)/(2*PI)*k)),top=wd.top;
 const which=name==='Gnarled tree'?(x,y,z,u)=>Math.min(2,Math.floor(u*3)):name==='Pine'?(x,y,z)=>{const t=(y-1)/(top-1);return t<.38?part(x,z,2):t<.7?2+part(x,z,2):4}:(x,y,z)=>part(x,z,n);
 const a=divide(geo,wd.first,which,n),b=geo.leaves?divide(geo.leaves,0,which,n):null,l=a.map((q,i)=>({g:q.g,leaf:b&&b[i].g,mat:geo.leafMat,
  // where along the trunk to stand for it. An oak's boughs all spring from the top, so they are shared out
  y:name==='Oak'?wd.h*(.5+.42*i/(n-1)):name==='Gnarled tree'?wd.h*(.62+.12*i):clamp(q.y,.9,wd.h-.35),mid:new T.Vector3().copy(q.g.boundingSphere.center)}));parts.set(geo,l);return l}
// one length of trunk, following the same bend and taper as the tree it came from, with pale ends
function length(wd,c,y0,y1){const k=new Kit(true),at=y=>{const t=clamp((y+.12)/wd.h,0,1);return{r:wd.r0+(wd.r1-wd.r0)*t,x:Math.sin(t*2.6)*wd.lean,t}},H=y1-y0,col=new T.Color();k.uv=.8;
 k.add(bend(new T.CylinderGeometry(1,1,H,14,4,true),v=>{const q=at(v.y+(y0+y1)/2),a=Math.atan2(v.x,v.z),w=q.r*(1+.1*Math.sin(a*6+q.t*2));v.x=v.x*w+q.x;v.z*=w}),(x,y)=>col.set(c).multiplyScalar(.7+.35*Math.abs(Math.sin(Math.atan2(x,.15)*9+y*3))),0,(y0+y1)/2,0);
 for(const[y,d]of[[y0,1],[y1,-1]]){const q=at(y);k.add(new T.CircleGeometry(q.r*1.02,18),(x,z)=>{const r=Math.hypot(x,z)/q.r;return col.set(r>.9?0x5a3f2c:Math.sin(r*21)>.3?0xe2bd86:0xcfa26a)},q.x,y,0,d*PI/2,0,0)}return k.geo()}

// ---- a felled tree, lying where it came down
const spec=t=>({geo:t.geo||Wilds.kinds[t.k].g,s:t.full||t.s||t.m.scale.x,ry:t.ry??t.m.rotation.y});
function lay(t,dx,dz,o={}){const{geo,s,ry}=spec(t),w=WOOD[t.name],wd=geo.wood,g=new T.Group(),m=new T.Group(),bot=.5,end=wd.h-.12,n=clamp(Math.round((end-bot)*s/w.len),2,6);
 const bx=t.x+dx*.55,bz=t.z+dz*.55,L=(end-bot)*s,by=W.ground(bx,bz)+wd.r0*s*.8,ty=W.ground(bx+dx*L,bz+dz*L)+wd.r1*s*.9;
 m.scale.setScalar(s);m.rotation.y=ry;m.position.y=-bot*s;g.add(m);g.position.set(bx,by,bz);scene.add(g);
 const e={kind:'trunk',tree:t,name:'fallen '+(t.name==='Gnarled tree'?'tree':t.name.toLowerCase()),h:.35,r:.8,g,m,dx,dz,bx,bz,L,s,w,wd,bot,end,n,lean:PI/2-Math.atan2(ty-by,L),t:o.done?9:0,limbs:[],cuts:[],done:0,
  // it can be worked anywhere along its length, so it is wherever is nearest to you
  get x(){return this.spot(this.near()).x},get z(){return this.spot(this.near()).z},near(){const p=h.hero();return clamp((p.x-bx)*dx+(p.z-bz)*dz,.1,this.long())},long(){return Math.max(.3,this.cuts.length/this.n*L)},spot(d){return{x:bx+dx*d,z:bz+dz*d,y:by+(ty-by)*d/L}}};
 for(let i=0;i<n;i++){if(o.left!==undefined&&i>=o.left)break;const q=new T.Mesh(length(wd,w.c,bot+(end-bot)*i/n,bot+(end-bot)*(i+1)/n),soft);q.castShadow=q.receiveShadow=true;m.add(q);e.cuts.push(q)}
 limbsOf(t.name,geo).forEach((l,i)=>{if(o.limbs&&!o.limbs.includes(i))return;const q=new T.Mesh(l.g,soft);q.castShadow=true;if(l.leaf)q.add(new T.Mesh(l.leaf,l.mat));m.add(q);e.limbs.push({i,m:q,d:(l.y-bot)*s,mid:l.mid,done:0})});
 rest(e);down.push(e);while(down.length>14)clear(down[0]);return e}
const ax=new T.Vector3();function rest(e){const k=Math.min(1,e.t/.45),a=1.47+(e.lean-1.47)*smooth(0,1,k)+Math.sin(e.t*17)*.03*Math.exp(-e.t*5);e.g.quaternion.setFromAxisAngle(ax.set(e.dz,0,-e.dx),a);
 // the crown is crushed by the fall, which also lets you see what you are doing
 const c=1-(1-e.w.crush)*smooth(0,1,k);for(const l of e.limbs)l.m.scale.set(c,1,c)}
function clear(e){scene.remove(e.g);for(const q of e.cuts)q.geometry.dispose();const i=down.indexOf(e);if(i>=0)down.splice(i,1);if(on&&on.e===e)h.stop()}

// ---- swinging
const text=t=>$('#nail p').textContent=t;
function begin(e){const k=e.kind==='tree'?'tree':'trunk';if(on)end();if(k==='trunk'&&!e.cuts.length)return h.stop();on={e,k,at:0,sw:0,run:0,c:.2,stuck:0,go:null,said:9};$('#nail').hidden=false;$('#nail').classList.add('axe');
 h.act({k,e,t:0,c:.2});after=null;$('#nail button').hidden=true;text(k==='tree'?e.done?'Your cut is still there':'Cutting it down':e.limbs.length?'Cutting the branches away':'Chopping the trunk into lengths')}
function end(){if(!on)return;on=null;$('#nail').hidden=true;$('#nail button').hidden=false;$('#nail').classList.remove('axe')}
// most blows bite deep, and more of them do as you get better at it
function blow(){const n=on;if(!n||n.sw>0||n.go)return;n.q=R()<.78+h.lvl('Woodcutting')*.02?1:.6;if(h.tired())n.q*=.5;n.sw=.0001;n.hit=0;h.sfx.whoosh()}
// where the axe should fall next on a trunk
function next(e){if(e.limbs.length){const d=e.near();return e.limbs.reduce((a,b)=>Math.abs(a.d-d)<=Math.abs(b.d-d)?a:b)}return{cut:1,d:e.cuts.length>1?(e.cuts.length-1)/e.n*e.L:e.L/e.n*.5}}
function stand(e,d){const p=h.hero(),q=e.spot(d),side=Math.sign((p.x-q.x)*-e.dz+(p.z-q.z)*e.dx)||1;for(const s of[side,-side]){const x=q.x-e.dz*s*1.03,z=q.z+e.dx*s*1.03;if(W.free(x,z))return{x,z}}return null}
function work(a,dt){const n=on;if(!n||n.e!==a.e)return h.stop();const{e}=n,oak=n.k==='trunk';
 if(oak){if(e.t<.5){n.at=0;return}if(!n.aim||n.aim.gone){n.aim=next(e);n.go=stand(e,n.aim.d);n.slow=0;n.at=0}
  const q=e.spot(n.aim.d);if(n.go){n.slow+=dt;a.k='';a.go=1;if(h.walk(n.go,dt)||n.slow>2.2){n.go=null;a.go=0;a.k='trunk'}else{ring();return}}h.face(q.x,q.z)}
 const was=n.at;n.at=(n.at+dt/PACE)%1;n.said+=dt;if(was<.8&&n.at>=.8)blow();
 if(n.sw>0){const was=n.sw;n.sw+=dt/.62;const u=n.sw;n.c=u<.42?.2+.44*u/.42:.64+.42*(u-.42)/.58;if(was<.42&&u>=.42)land(n);if(on!==n)return;if(n.sw>=1){n.sw=0;n.c=.2}}else n.c+=(.2-n.c)*Math.min(1,dt*9);
 a.c=n.c;a.t=n.c*1.05;ring()}
function ring(){const n=on;if(!n)return;const r=n.sw>0||n.go?0:Math.max(0,.8-n.at)/.8,c=$('#nail circle.ring');c.setAttribute('r',15+44*r);c.style.opacity=n.at>.95||n.sw>0||n.go?0:1;$('#nail i').style.width=clamp(share(n)*100,0,100)+'%'}
const needs=e=>WOOD[e.name].need*(e.full||e.m.scale.x)/1.1;
function share(n){const e=n.e;return n.k==='tree'?(e.done||0)/needs(e):e.limbs.length?1-e.limbs.length/e.w.limbs:e.done/e.w.cut}
const word=(q,run)=>h.tired()?'Your arms are heavy. Rest a moment.':q===1?run>2?`Deep and clean. ${run} in a row.`:'A clean bite.':q>.5?'It bites.':q>.2?'A shallow cut.':'The axe skids off the bark.';
function land(n){const e=n.e,q=n.q*(1+.05*(h.lvl('Woodcutting')-1))*(1+.12*(h.fine?h.fine('axe'):0));n.run=n.q===1?n.run+1:0;const gain=q+(n.run>2?.35:0);if(h.lvl('Woodcutting')<10)h.effort(n.k==='tree'?.035:.02);
 if(n.k==='tree'){const was=(e.done||0)/needs(e);e.done=(e.done||0)+gain;const now=e.done/needs(e);e.max=needs(e);e.hits=e.done-1;h.chop(e);text(word(n.q,n.run));if(was<.75&&now>=.75&&now<1){h.sfx.creak();text('It is starting to give.')}
  if(now>=1){end();e.done=0;h.fell(e);h.stop();{const p=h.hero();after={tree:e,x:p.x,z:p.z,t:0}}h.xp('Woodcutting',Math.round(needs(e)*1.6));h.log('The tree groans, and goes over.')}return}
 const p=e.spot(n.aim.d),leaf=n.aim.cut?0:e.w.leaf;h.chips(p.x,p.y+e.wd.r1*e.s,p.z,leaf,n.q);h.sfx.chop(.3);n.aim.done=(n.aim.done||0)+gain;text(word(n.q,n.run));
 if(!n.aim.cut){if(n.aim.done<.95)return;const l=n.aim;l.gone=1;e.limbs.splice(e.limbs.indexOf(l),1);h.sfx.crack();shed(l.m,e,l.mid);h.give('stick',1+(R()*2|0));h.xp('Woodcutting',4);if(!e.limbs.length){text('The trunk is bare. Now chop it into lengths.');e.done=0;h.save()}return}
 e.done=n.aim.done;if(e.done<e.w.cut)return;const more=h.lvl('Woodcutting')>=6&&e.cuts.length%2===0?1:0;if(!h.give('log',e.w.yield+more)){e.done=n.aim.done=e.w.cut-.5;return h.stop()}
 h.sfx.crack();h.sfx.knock();n.aim.gone=1;e.done=0;const last=e.cuts.length===2;shed(e.cuts.pop(),e);if(last){shed(e.cuts.pop(),e);h.give('log',e.w.yield)}h.xp('Woodcutting',12);if(!e.cuts.length){h.log('That is the whole tree, cut and stacked.','g');h.stop();clear(e)}else text('One length off. Move along.');h.save()}
// a cut piece drops, rolls a little way and is gathered up
function shed(m,e,mid){scene.attach(m);const g=m.geometry.boundingSphere,c=(mid||g.center).clone().applyMatrix4(m.matrixWorld),pivot=new T.Group();pivot.position.copy(c);scene.add(pivot);pivot.attach(m);const p=h.hero(),l=Math.hypot(c.x-p.x,c.z-p.z)||1,side=(R()-.5)*.6;loose.push({p:pivot,t:0,limb:!!mid,vx:(c.x-p.x)/l*(mid?1.7:.6)+side,vz:(c.z-p.z)/l*(mid?1.7:.6)-side,vy:mid?1.8:1,w:(R()-.5)*(mid?2.4:1.2),low:mid?.35:g.radius*e.s*.45,ax:new T.Vector3(e.dx,0,e.dz),own:mid?null:m.geometry})}
function update(dt){if(after){after.t+=dt;const p=h.hero(),e=down.find(d=>d.tree===after.tree);if(after.t>12||h.busy()||Math.hypot(p.x-after.x,p.z-after.z)>.6)after=null;else if(e&&e.t>.9){after=null;h.go(e)}}
 for(const e of down)if(e.t<2){e.t+=dt;rest(e)}
 for(let i=loose.length;i--;){const o=loose[i],p=o.p.position;o.t+=dt;const f=W.ground(p.x,p.z)+o.low;o.vy-=9.8*dt;p.y+=o.vy*dt;if(p.y<f){p.y=f;o.vy=Math.max(0,-o.vy*.25);o.vx*=.8;o.vz*=.8;o.w*=.8}p.x+=o.vx*dt;p.z+=o.vz*dt;o.p.rotateOnWorldAxis(o.ax,o.w*dt);const end=o.limb?2.6:1.5,k=clamp((end-o.t)/.45,0,1);o.p.scale.setScalar(Math.max(.001,k));if(o.t>end){scene.remove(o.p);if(o.own)o.own.dispose();loose.splice(i,1)}}}
const verb=e=>e.limbs.length?'Trim the':'Chop up the';
const at=t=>[Math.round(t.x*10),Math.round(t.z*10)];
return{begin,end,work,update,lay,verb,clear,down,get on(){return on},WOOD,needs,
 fallen:e=>down.find(d=>d.tree===e),
 regrown(t){t.done=0;const e=down.find(d=>d.tree===t);if(e)clear(e)},
 save:()=>down.map(e=>[...at(e.tree),+e.dx.toFixed(3),+e.dz.toFixed(3),e.limbs.map(l=>l.i),e.cuts.length]),
 load(l){while(down.length)clear(down[0]);for(const[x,z,dx,dz,limbs,left]of Array.isArray(l)?l:[]){const t=[...W.trees,...Wilds.wood].find(t=>{const p=at(t);return p[0]===x&&p[1]===z});if(t&&t.gone&&left>0)lay(t,dx,dz,{done:1,limbs,left})}}}};
