// Swift: small things that keep the game smooth without changing how anything looks. It is loaded first, straight after three.js.
// tight(): one copy of each corner of a shape. still things: nothing is worked out again for a thing that has not moved.
// left(): how much spare time there is in this frame for work that can be done a little at a time.
const Swift=(()=>{
const T=THREE;
// ---- shapes. A shape made of loose triangles holds every corner about three times over, and each copy takes room in memory
// and is worked out again by the graphics card. This keeps one of each. The picture is the same to the last dot.
// copies: how many each one stood for, because the coarser far shapes (thin, in sculpt.js) are made round the middle of them all
function*tightly(g){
 const names=Object.keys(g.attributes),at=names.map(k=>g.attributes[k]);if(!at.length||at.some(a=>!a.array||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute)||Object.keys(g.morphAttributes||{}).length)return g;
 const n=at[0].count;if(n<60||at.some(a=>a.count!==n))return g;
 const views=at.map(a=>{const q=a.array;return q.BYTES_PER_ELEMENT===4?new Int32Array(q.buffer,q.byteOffset,q.length):q}),sizes=at.map(a=>a.itemSize),A=at.length;
 let cap=64;while(cap<n*2)cap*=2;const table=new Int32Array(cap).fill(-1),mask=cap-1,to=new Uint32Array(n),first=new Uint32Array(n),copies=new Uint16Array(n);let kept=0;
 for(let i=0;i<n;i++){if(i%2500===2499)yield;let h=0;for(let a=0;a<A;a++){const v=views[a],s=sizes[a];for(let q=i*s,e=q+s;q<e;q++){h=Math.imul(h^v[q],0x9E3779B1);h^=h>>>15}}h&=mask;
  for(;;){const c=table[h];if(c<0){table[h]=kept;first[kept]=i;copies[kept]=1;to[i]=kept++;break}const j=first[c];let same=true;for(let a=0;a<A&&same;a++){const v=views[a],s=sizes[a];for(let q=0;q<s;q++)if(v[i*s+q]!==v[j*s+q]){same=false;break}}if(same){to[i]=c;copies[c]++;break}h=(h+1)&mask}}
 if(kept>n*.85)return g;yield;
 at.forEach((a,x)=>{const s=sizes[x],o=a.array,b=new o.constructor(kept*s);for(let i=0;i<kept;i++)for(let q=0,j=first[i]*s;q<s;q++)b[i*s+q]=o[j+q];g.setAttribute(names[x],new T.BufferAttribute(b,s,a.normalized))});
 const ix=g.index&&g.index.array,m=ix?ix.length:n,out=kept>65535?new Uint32Array(m):new Uint16Array(m);for(let i=0;i<m;i++)out[i]=to[ix?ix[i]:i];g.setIndex(new T.BufferAttribute(out,1));g.copies=copies.slice(0,kept);return g}
// all of it now. (tightly does it in pieces, for work that is spread over frames)
const tight=g=>{for(const _ of tightly(g));return g};

// ---- places. three.js works out where every single thing is in every single frame. Most of the world never moves, so it is
// asked first whether anything has changed. A thing moved to another parent counts as changed
const P=T.Object3D.prototype,made=P.updateMatrix;
P.updateMatrix=function(){const p=this.position,q=this.quaternion,s=this.scale;let w=this._was;
 if(w!==undefined){if(this._in===this.parent&&w[0]===p.x&&w[1]===p.y&&w[2]===p.z&&w[3]===q._x&&w[4]===q._y&&w[5]===q._z&&w[6]===q._w&&w[7]===s.x&&w[8]===s.y&&w[9]===s.z)return}
 else w=this._was=new Float64Array(10);
 this._in=this.parent;w[0]=p.x;w[1]=p.y;w[2]=p.z;w[3]=q._x;w[4]=q._y;w[5]=q._z;w[6]=q._w;w[7]=s.x;w[8]=s.y;w[9]=s.z;made.call(this)};

// what nobody can see is left where it is until it is seen again. It keeps a mark that says it has to be placed then. Asking for one
// thing by name (updateMatrixWorld on it, getWorldPosition, updateWorldMatrix) still places it at once
P.updateMatrixWorld=function(force){if(this.matrixAutoUpdate)this.updateMatrix();
 if(this.matrixWorldNeedsUpdate||force){if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);this.matrixWorldNeedsUpdate=false;force=true}
 const l=this.children,scene=this.isScene;for(let i=0,n=l.length;i<n;i++){const o=l[i];if(o.visible||!scene)o.updateMatrixWorld(force);else if(force)o.matrixWorldNeedsUpdate=true}};

// ---- time. begin() at the start of a frame, drawn() after the picture. left(most): milliseconds for work that can wait, more when
// the frame has been easy and less when it has been heavy, so that the two never land together
let t0=0,draw=0;const GOAL=9.5,LEAST=.8;
const begin=()=>{t0=performance.now()},drawn=ms=>{draw+=(ms-draw)*.15},left=most=>Math.max(Math.min(LEAST,most),Math.min(most,GOAL-draw-(performance.now()-t0)));
// ---- people who turn up during play (raiders, soldiers, newcomers, you in other clothes) are modelled over a few frames, not all in one.
// live: set once the game has loaded. later(f): f(ms) does some of it and answers true when done. due(ms): get on with it
const queue=[];
return{tight,tightly,begin,drawn,left,live:false,later:f=>queue.push(f),due(ms){if(!queue.length)return false;if(queue[0](ms))queue.shift();return true}}})();
