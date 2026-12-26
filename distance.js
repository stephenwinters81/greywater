// Distance: what lets a big country run smoothly. Things are drawn as finely as they can be seen, and no finer; small things
// far off are not drawn at all; and the slow work of modelling a person or an animal is done ahead of time, a piece at a time.
const Distance=(W,cam)=>{
const T=THREE,{Fade,tris}=Sculpt,all=[],known=new WeakSet(),c=new T.Vector3();let at=0,since=9,spare=0;
// how the coarser versions are chosen: [metres away, size of the cubes], for bodies and for buildings and the like
const BODY=[[7.5,.0115],[19,.026],[40,.065]],STILL=[[22,.045],[45,.11],[85,.28]];
// a broken corner in a shape would stop it ever being skipped when it is out of view
function mend(g){const a=g.attributes.position.array;let n=0;for(let i=0;i<a.length;i++)if(a[i]!==a[i]){a[i]=i>2?a[i-3]:0;n++}if(n)g.attributes.position.needsUpdate=true;return n}
function add(m){if(known.has(m))return;known.add(m);if(m.isInstancedMesh||!m.geometry.attributes.position||m.material.transparent||m.userData.land)return;const g=m.geometry;if(!g.boundingSphere){mend(g);g.computeBoundingSphere()}else if(g.boundingSphere.radius!==g.boundingSphere.radius&&mend(g))g.computeBoundingSphere();m.updateWorldMatrix(true,false);const s=m.matrixWorld.getMaxScaleOnAxis(),r=g.boundingSphere.radius*s;if(!(r<42)||!(s>0))return;
 const n=tris(g),steps=(m.isSkinnedMesh?BODY:STILL).map(([d,q])=>[d,q/s]);all.push({m,r,f:n>(m.isSkinnedMesh?3000:900)?new Fade(m,steps):null,far:r>9?230:r>3?165:r>.8?125:70})}
const scan=()=>{const live=new Set();for(const s of[W.scene,...(W.rooms||[])])s.traverse(o=>{if(o.isMesh){live.add(o);add(o)}});for(let i=all.length-1;i>=0;i--)if(!live.has(all[i].m)){known.delete(all[i].m);all.splice(i,1)}};
function look(e){const m=e.m;m.updateWorldMatrix(true,false);c.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);const d=Math.max(0,c.distanceTo(cam.position)-(m.isSkinnedMesh?0:e.r)),on=d<e.far;if(on!==(m.layers.mask!==0))m.layers.mask=on?1:0;if(!on||!e.f)return;
 // the copy its shadow is drawn from, made when there is a moment to spare
 if(m.castShadow&&d<34&&!e.f.lo[SH(m)]&&spare>0){spare--;e.f.make(SH(m))}
 // a version not made yet waits its turn, so that no frame has to make several
 const w=e.f.steps.findIndex(s=>d<s[0]),i=(w<0?e.f.steps.length:w)-1;if(i>=0&&!e.f.lo[i]){if(spare<=0)return;spare--}e.f.at(d)}
// a shadow has no detail finer than about three centimetres, so it is drawn from a copy no finer than that, and the thing itself from its own
const SH=m=>m.isSkinnedMesh?1:0,lent=[];
W.lean.coarse=()=>{lent.length=0;for(const e of all){const m=e.m;if(!e.f||!m.castShadow||m.layers.mask===0)continue;const i=SH(m),g=e.f.lo[i];if(!g||m.geometry===g||e.f.now>=i||m.geometry!==e.f.hi&&!e.f.lo.includes(m.geometry))continue;lent.push(m,m.geometry);m.geometry=g}return lent.length?()=>{for(let i=0;i<lent.length;i+=2)lent[i].geometry=lent[i+1]}:null};
const seen=new T.Vector3(1e9,0,0);
function update(dt){const jump=seen.distanceTo(cam.position)>9;seen.copy(cam.position);if((since+=dt)>1.5||jump){since=0;scan()}
 // after a leap to somewhere else everything is looked at again in one go
 if(jump){for(const e of all){spare=0;look(e)}return}spare=1;const n=Math.ceil(all.length/6);for(let i=0;i<n&&all.length;i++){at=(at+1)%all.length;look(all[at])}}
// ---- work done ahead of time, a few milliseconds in each frame, so that nobody has to be modelled in the moment you walk up to them.
// people(): everyone there is, as {m, x, z}. jobs: other shapes that will be wanted, each done when it answers true
const jobs=[];
function prepare(people,p,ms,reach){if(Swift.due(ms))return true;let best=null,bd=reach;const now=performance.now();for(const e of people){if(e.m.ready())continue;const d=Math.hypot(e.x-p.x,e.z-p.z)-(now-e.m.asked()<400?1000:0);if(d<bd){bd=d;best=e}}
 if(best&&(bd<25||!jobs.length)){best.m.finish(ms);return true}if(jobs.length){if(jobs[0](ms))jobs.shift();return true}return false}
return{update,scan,prepare,all,jobs,settle(){scan();for(const e of all){spare=9;look(e)}}}};
