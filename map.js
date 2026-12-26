// The large map: the whole land on one sheet, opened by selecting the small map or with M. It is a page of the pause menu, so the world waits while it is up.
// The land comes from the small map's own picture (h.land). This file adds the lie of the hills, the mountains, the roads, the names and what is yours.
const Atlas=(W,h)=>{ // h: land() {canvas, done, more()}, where() {x, z, face}, marks() [{x, z, name, c, k}], own() (your town, or the land for sale), place() (a line about where and when), ready()
const el=(t,o={},...kids)=>{const e=Object.assign(document.createElement(t),o);e.append(...kids);return e},{clamp,smooth}=W;
document.head.append(el('style',{textContent:`#map{cursor:pointer}#map:hover{border-color:var(--ember)}#map .grow{position:absolute;left:4px;bottom:4px;width:32px;height:32px;padding:6px;border-radius:50%;background:var(--iron);border:2px solid var(--rim);pointer-events:none}#map:hover .grow{border-color:var(--ember);color:var(--ember)}
#pause.chart{padding:0}#pause.chart .p{width:100%;height:100%;max-height:none;padding:0;border:0;box-shadow:none;background:#0d1114}#pause.chart h2,#pause.chart .at{position:absolute;z-index:1;left:22px;margin:0!important;pointer-events:none;text-shadow:0 1px 3px #000,0 0 10px #000}#pause.chart h2{top:16px}#pause.chart .at{top:52px;font-size:18px;color:var(--bone)}
#atlas{position:absolute;inset:0;overflow:hidden;touch-action:none;cursor:pointer}#atlas.held{cursor:grabbing}#atlas canvas{display:block;width:100%;height:100%}#sheet{position:absolute;z-index:1;right:16px;top:16px;display:flex;gap:6px}#sheet button{width:46px;height:46px;padding:11px;background:var(--iron);border:1px solid var(--rim)}#sheet button:hover{border-color:var(--ember);background:#4a4030}#sheet svg{display:block}
@media(max-width:760px){#map .grow{left:-4px;bottom:-4px}#pause.chart h2{left:14px;font-size:24px}#pause.chart .at{left:14px;top:46px;font-size:16px}}@media(max-height:520px){#pause.chart h2{top:10px}#pause.chart .at{top:38px}}`}));
const icon=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" aria-hidden="true"><path d="${d}"/></svg>`;
const small=document.getElementById('map');small.title='Open the map (M)';small.append(el('span',{className:'grow',innerHTML:icon('M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7')}));

// ---- the lie of the land, one dot to every two metres and some way out into the mountains. Worked out a little at a time after loading, so nothing waits for it
const PX=130,PZ=70,S=2,X0=W.X0-PX,Z0=W.Z0-PZ,NX=(W.NX+PX*2)/S,NZ=(W.NZ+PZ*2)/S,hill=el('canvas',{width:NX,height:NZ}),rock=el('canvas',{width:NX,height:NZ}),up=new Float32Array(NX*NZ),out=new Float32Array(NX*NZ);let row=0,full=null;
const ridge=(x,z)=>{let s=0,a=.55,w=1;x*=.017;z*=.017;for(let i=0;i<4;i++){let n=1-Math.abs(W.vn(x+9,z+40)*2-1);n*=n;s+=n*a*w;w=clamp(n*1.7,0,1);a*=.5;[x,z]=[x*1.6+z*1.2+3,z*1.6-x*1.2+7]}return s};
function survey(){for(let i=0,j=row;i<NX;i++){const x=X0+i*S,z=Z0+j*S,e=W.rim(x,z),c=j*NX+i;out[c]=e;up[c]=(e<16?W.height(x,z)*(1-smooth(0,16,e)):0)*1.5+9*smooth(0,16,e)+(e>-10?smooth(-10,46,e)*(12+58*ridge(x,z)):0)}row++}
const STONE=[[52,57,72],[96,100,122],[196,196,212]],SAND=[[84,58,42],[142,100,66],[190,148,100]];
function finish(){const a=hill.getContext('2d'),b=rock.getContext('2d'),A=a.createImageData(NX,NZ),B=b.createImageData(NX,NZ);
 for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const c=j*NX+i,l=c-(i>0),r=c+(i<NX-1),t=c-(j>0?NX:0),d=c+(j<NZ-1?NX:0),gx=(up[r]-up[l])/4,gz=(up[d]-up[t])/4,n=1/Math.sqrt(1+gx*gx+gz*gz),v=clamp(((gx+gz)*.6+.55)*n/.55,.25,1.9)-1,o=c*4; // lit from the north-west, as maps are
  A.data[o]=A.data[o+1]=A.data[o+2]=v>0?255:0;if(v>0){A.data[o]=255;A.data[o+1]=238;A.data[o+2]=205}A.data[o+3]=Math.min(150,Math.abs(v)*(v>0?95:185));
  const e=out[c],x=X0+i*S,p=smooth(140,205,x),k=clamp((up[c]-8)/50,0,1),q=k<.55?k/.55:(k-.55)/.45,m=k<.55?0:1;for(let g=0;g<3;g++){const s=STONE[m][g]+(STONE[m+1][g]-STONE[m][g])*q,w=SAND[m][g]+(SAND[m+1][g]-SAND[m][g])*q;B.data[o+g]=(s+(w-s)*p)*(.86-.4*smooth(0,95,e))}B.data[o+3]=255*smooth(-13,-6,e)}
 a.putImageData(A,0,0);b.putImageData(B,0,0)}
// everything that never changes, in one picture
const Q=2;function paint(){const L=h.land();while(!L.done())L.more();while(row<NZ)survey();finish();full=el('canvas',{width:NX*S*Q,height:NZ*S*Q});const g=full.getContext('2d');g.imageSmoothingQuality='high';g.fillStyle='#2a2f3a';g.fillRect(0,0,full.width,full.height);
 g.save();g.scale(Q,Q);g.translate(-X0,-Z0);g.drawImage(L.canvas,W.X0,W.Z0,W.NX,W.NZ);g.drawImage(rock,X0-S/2,Z0-S/2,NX*S,NZ*S);g.drawImage(hill,X0-S/2,Z0-S/2,NX*S,NZ*S);
 g.lineCap=g.lineJoin='round';for(const[w,c]of[[4.6,'#1d1710aa'],[2.7,'#d9bd8c']])for(const p of W.PATHS){g.lineWidth=w;g.strokeStyle=c;g.beginPath();p.forEach((q,i)=>{const n=p[i+1];i?n?g.quadraticCurveTo(q[0],q[1],(q[0]+n[0])/2,(q[1]+n[1])/2):g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])});g.stroke()}
 // the houses again, on top of the lanes, each with a dark edge
 for(const[x,z]of[[-9.5,12.5],[11.6,11.6],[-13,24.5],[13,26.5],[-4.4,33.2],[6,34.6],[-43.5,8],[22.5,14.6],[-24.6,8.6],...(W.homes||[])]){g.fillStyle='#1d1710';g.fillRect(x-3.1,z-2.7,6.2,5.4);g.fillStyle='#c9a27c';g.fillRect(x-2.3,z-1.9,4.6,3.8);g.fillStyle='#8a5f48';g.fillRect(x-2.3,z,4.6,1.9)}g.restore();
 // the sheet darkens to nothing at its edges
 for(const[x0,y0,x1,y1]of[[0,0,90*Q,0],[full.width,0,full.width-90*Q,0],[0,0,0,60*Q],[0,full.height,0,full.height-60*Q]]){const f=g.createLinearGradient(x0,y0,x1,y1);f.addColorStop(0,'#0d1114');f.addColorStop(1,'#0d111400');g.fillStyle=f;g.fillRect(0,0,full.width,full.height)}}
(function slow(){if(full)return;const t=performance.now();if(h.land().done())while(row<NZ&&performance.now()-t<3)survey();if(row<NZ)setTimeout(slow,70)})();

// ---- names. The order says which goes first where there is not room for all
const cap=n=>n[0].toUpperCase()+n.slice(1),TOWNS=[{name:'Greywater',x:0,z:20},{name:'Thornmere',x:34,z:430},{name:'Saffra',x:350,z:292}];
const PLACES=[{name:'The lake',x:-26,z:458,water:1},{name:'The great river',x:W.X0+W.NX-172,z:180,water:1},{name:'The windmill',x:W.MILL.x,z:W.MILL.z},{name:'The quarry',x:W.QUARRY.x,z:W.QUARRY.z},{name:'The pasture',x:W.PASTURE.x,z:W.PASTURE.z},{name:'The pass',x:178,z:292,plain:1}];
if(typeof Sands!=='undefined')PLACES[1].x=Sands.nile(180);
const names=()=>{const o=h.own();return[...TOWNS.map((t,i)=>({...t,town:1,side:i>1?i+1:i})),{name:o.town?o.name:cap(o.name.replace(/^the /i,'the ')),x:o.x,z:o.z,town:o.town?1:0,mine:1,side:2},...PLACES,...Wilds.LANDMARKS.map(l=>({name:cap(l.name),x:l.x,z:l.z}))]};

// ---- the view of it: the middle, and dots to the metre
let cv=null,g=null,k=1,mx=0,mz=0,least=1,wide=0,high=0;const MOST=6,X1=X0+NX*S,Z1=Z0+NZ*S;
const FIT={x0:W.X0+15,x1:W.X0+W.NX-15,z0:W.Z0+15,z1:W.Z0+W.NZ-25};
function hold(){const fx=wide/2/k,fz=high/2/k,{x0:A,x1:B,z0:C,z1:D}=FIT;mx=fx*2>=B-A?(A+B)/2:clamp(mx,A+fx,B-fx);mz=fz*2>=D-C-1?(C+D)/2:clamp(mz,C+fz,D-fz)}
function size(first){const b=cv.parentNode.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!b.width)return;wide=b.width;high=b.height;cv.width=wide*d;cv.height=high*d;g.setTransform(d,0,0,d,0,0);const was=k/least;least=Math.min(wide/(FIT.x1-FIT.x0),high/(FIT.z1-FIT.z0));
 // on a phone held upright the whole land would be too small to read, so it opens nearer, on you
 k=first?Math.max(least,.85):clamp(was*least,least,MOST);if(first){const p=h.where();mx=p.x;mz=p.z}hold();draw()}
function zoom(f,x=wide/2,y=high/2){const wx=mx+(x-wide/2)/k,wz=mz+(y-high/2)/k;k=clamp(k*f,least,MOST);mx=wx-(x-wide/2)/k;mz=wz-(y-high/2)/k;hold();draw()}
// from the buttons and keys: nearer to you, if you are on the part that shows
function step(f){const p=h.where(),[x,y]=at(p.x,p.z);x>0&&y>0&&x<wide&&y<high?zoom(f,x,y):zoom(f)}
const flagOf=t=>Colours.picture(Colours.holder(t),108);
const at=(x,z)=>[wide/2+(x-mx)*k,high/2+(z-mz)*k];
function draw(){if(!cv)return;g.fillStyle='#0d1114';g.fillRect(0,0,wide,high);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(full,...at(X0,Z0),NX*S*k,NZ*S*k);
 const used=[],ends=[wide-184,74];used.push([wide-175,0,wide,70],[0,0,Math.min(330,wide*.6),80]);
 const hits=b=>b[0]<4||b[1]<4||b[2]>wide-4||b[3]>high-4||used.some(u=>b[0]<u[2]&&b[2]>u[0]&&b[1]<u[3]&&b[3]>u[1]);
 // a name goes wherever there is room round its mark. A must finds a place even if it covers something
 const label=(t,x,y,o)=>{g.font=o.font;const w=g.measureText(t).width+6,H=o.h,r=o.r+3;for(const[a,b]of o.on?[[0,0]]:[[0,-r-H/2],[0,r+H/2],[r+w/2,0],[-r-w/2,0],[r+w/2,-r],[-r-w/2,r]]){const c=[x+a-w/2,y+b-H/2,x+a+w/2,y+b+H/2];if(hits(c))continue;return write(t,c,o)}if(!o.must||y-r-o.h<4||x-w/2<330&&y-r-o.h<80)return false;return write(t,[x-w/2,y-r-H,x+w/2,y-r],o)};
 const write=(t,c,o)=>{const x=(c[0]+c[2])/2,y=(c[1]+c[3])/2;used.push(c);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=4;g.strokeStyle='#0c1012d0';g.strokeText(t,x,y);g.fillStyle=o.c;g.fillText(t,x,y);return true};
 const seen=(x,y)=>x>-20&&y>-20&&x<wide+20&&y<high+20,ring=(x,y,r,c,e='#14181a')=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill();g.lineWidth=2;g.strokeStyle=e;g.stroke()};
 const p=h.where(),me=at(p.x,p.z),all=names().map(n=>({...n,p:at(n.x,n.z)})).filter(n=>seen(...n.p)),mine=h.marks().map(n=>({...n,p:at(n.x,n.z)})).filter(n=>seen(...n.p));used.push([me[0]-13,me[1]-13,me[0]+13,me[1]+13]);
 for(const n of all)if(!n.town&&!n.water&&!n.plain){const[x,y]=n.p;g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle=n.mine?'#ffd36a':'#efe3c6';g.strokeStyle='#14181a';g.lineWidth=2;g.beginPath();g.rect(-3.6,-3.6,7.2,7.2);g.stroke();g.fill();g.restore();used.push([x-6,y-6,x+6,y+6])}
 // a town, from far off, is three gables. Close to, its own houses show
 for(const n of all)if(n.town&&k<2.6){const[x,y]=n.p;for(const[a,b,s]of[[-7,1,1],[7,1,1],[0,-3,1.25]]){g.beginPath();g.moveTo(x+a-5*s,y+b+6);g.lineTo(x+a-5*s,y+b);g.lineTo(x+a,y+b-6*s);g.lineTo(x+a+5*s,y+b);g.lineTo(x+a+5*s,y+b+6);g.closePath();g.lineWidth=3;g.strokeStyle='#14181a';g.stroke();g.fillStyle=n.mine?'#ffd36a':'#f3dcb2';g.fill()}g.drawImage(flagOf(n.side),x+1,y-31,27,18);g.strokeStyle='#e9e1cf';g.lineWidth=2;g.beginPath();g.moveTo(x,y-32);g.lineTo(x,y-9);g.stroke();used.push([x-2,y-33,x+28,y-10]);used.push([x-14,y-12,x+14,y+8])}
 for(const n of mine){ring(...n.p,n.k==='camp'?6:5.5,n.c);if(n.k!=='wizard'){g.beginPath();g.arc(...n.p,2,0,7);g.fillStyle='#14181a';g.fill()}used.push([n.p[0]-7,n.p[1]-7,n.p[0]+7,n.p[1]+7])}
 const big='400 20px Metamorphous,Georgia,serif',mid='700 17px Alegreya,Georgia,serif',it='italic 500 16px Alegreya,Georgia,serif';
 for(const n of all)if(n.town)label(n.name,...n.p,{font:big,must:1,h:24,r:k<2.6?12:22*k*.5,c:n.mine?'#ffd98a':'#fff0d2'});
 for(const n of mine)if(n.name&&n.k!=='wizard')label(n.name,...n.p,{font:mid,h:19,r:6,c:n.c});
 for(const n of all)if(!n.town)label(n.name,...n.p,n.water?{font:it,h:18,r:0,on:1,c:'#b9dcec'}:n.plain?{font:it,h:18,r:4,c:'#e6d3b4'}:n.mine?{font:mid,h:19,r:6,c:'#ffd98a'}:{font:'500 16px Alegreya,Georgia,serif',h:18,r:5,c:'#e9e1cf'});
 for(const n of mine)if(n.name&&n.k==='wizard')label(n.name,...n.p,{font:mid,h:19,r:6,c:n.c});
 // you
 g.save();g.translate(...me);g.rotate(Math.PI-p.face);g.beginPath();g.moveTo(0,-13);g.lineTo(9,10);g.lineTo(0,5);g.lineTo(-9,10);g.closePath();g.lineWidth=5;g.strokeStyle='#14181a';g.lineJoin='round';g.stroke();g.fillStyle='#fff';g.fill();g.restore();
 // north
 const nx=wide-38,ny=high-44;g.beginPath();g.moveTo(nx,ny-22);g.lineTo(nx+8,ny+4);g.lineTo(nx,ny-2);g.lineTo(nx-8,ny+4);g.closePath();g.fillStyle='#e9e1cf';g.lineWidth=3;g.strokeStyle='#14181a';g.stroke();g.fill();g.font='400 16px Metamorphous,Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeText('N',nx,ny+17);g.fillText('N',nx,ny+17)}

// ---- the page. A plain press anywhere on the sheet puts it away; a drag moves it, and the wheel, a pinch or + and - bring it nearer
function build(body){if(!full)paint();cv=el('canvas');g=cv.getContext('2d');cv.setAttribute('role','img');cv.setAttribute('aria-label',`Map of the land. You are here: ${h.place()}`);
 const box=el('div',{id:'atlas'},cv),btn=(d,t,f)=>{const b=el('button',{innerHTML:icon(d),title:t,onclick:f});b.setAttribute('aria-label',t);return b},bye=btn('M6 6l12 12M18 6L6 18','Close the map (M)',()=>Pause.close());
 body.append(box,el('div',{id:'sheet'},btn('M5 12h14M12 5v14','Nearer (+)',()=>step(1.5)),btn('M5 12h14','Further (-)',()=>step(1/1.5)),bye));
 const on=new Map();let moved=0,gap=0;const pair=()=>{const[a,b]=[...on.values()];return[Math.hypot(a.x-b.x,a.y-b.y),(a.x+b.x)/2,(a.y+b.y)/2]};
 box.onpointerdown=e=>{if(!on.size)moved=0;on.set(e.pointerId,{x:e.clientX,y:e.clientY});box.setPointerCapture(e.pointerId);if(on.size===2){moved=99;gap=pair()[0]}};
 box.onpointermove=e=>{const o=on.get(e.pointerId);if(!o)return;const dx=e.clientX-o.x,dy=e.clientY-o.y;o.x=e.clientX;o.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(moved<6)return;box.classList.add('held');mx-=dx/k/on.size;mz-=dy/k/on.size;if(on.size===2){const[d,x,y]=pair();if(gap>0)return zoom(d/gap,x,y),gap=d}hold();draw()};
 box.onpointerup=box.onpointercancel=e=>{if(!on.delete(e.pointerId))return;if(!on.size){box.classList.remove('held');if(e.type==='pointerup'&&e.button===0&&moved<6)box.onclick=()=>Pause.close();else box.onclick=null}};
 box.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-120,120)*.0022),e.clientX,e.clientY)},{passive:false});
 size(true);if(document.fonts&&document.fonts.load)Promise.all(['400 20px Metamorphous','500 16px Alegreya','700 17px Alegreya'].map(f=>document.fonts.load(f))).then(draw,()=>{});return null}
addEventListener('resize',()=>{if(cv&&cv.isConnected)size()});
Pause.page('map',{head:'Map',cls:'chart',at:()=>h.place(),build,key(e){
 if(e.code==='KeyM'){if(!e.repeat)Pause.close();return true}if(e.key==='+'||e.key==='='){step(1.3);return true}if(e.key==='-'){step(1/1.3);return true}
 const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]}[e.code];if(d){mx+=d[0]*70/k;mz+=d[1]*70/k;hold();draw();return true}}});
const open=()=>{if(h.ready())Pause.open('map')};small.onclick=open;
return{open,sheet(){if(!full)paint();return{full,x:X0,z:Z0,w:NX*S,h:NZ*S}},get view(){return{k,mx,mz,least,done:!!full,row}}}};
