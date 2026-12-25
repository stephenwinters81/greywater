// Crowns, for whoever rules a town. Nobody wears one until the house they rule from is finished: the lord's hall in Greywater, the king's hall in
// Thornmere, the castle in Saffra, and your own meeting house. Whoever loses the town, or the house, takes it off again.
// You wear yours for any town you hold that has its hall standing. It sits on the hair, or round the helm, turban or head cloth you have on.
// Load after clothes.js and rulers.js. In a look: crown (the metal), gem, and crownk (which of the four).
// Crown(W, h) gives crown. h: folk, seats, wear, log, later(job)
const Crown=(()=>{
const T=THREE,PI=Math.PI,{Kit,ball,bend}=Models,{M}=Sculpt,{sin,cos,abs,max}=Math,col=new T.Color(),tint=(c,f)=>col.set(c).multiplyScalar(f);
const KIND={
 // a leaf over every stone, and a small point between
 you:{metal:0xe0b04c,gem:0xa81e30,gem2:0x2a4a9a,n:8,lo:.034,tall:.05,small:.021},
 aldwin:{metal:0xc9a04a,gem:0x8a2a3a,n:6,lo:.028,tall:.032,small:.012},
 // plain tall spikes of pale metal
 torvald:{metal:0xc0c8cc,gem:0x2f6a9a,n:9,lo:.032,tall:.046,small:0,spike:1},
 // pointed arches, close together
 kaveh:{metal:0xdcb050,gem:0x2f9a8a,n:12,lo:.024,tall:.036,small:0,arch:1}};
// how wide it has to be, across and from front to back, how high it sits and how far it leans back, for what is underneath
const fit=o=>o.turban?[.1235,.139,.083,-.016,-.1]:o.casque?[.111,.1255,.082,-.012,-.08]:o.scarf?[.1145,.1295,.07,-.012,-.1]:o.helm?[.1045,.1325,.054,-.012,-.05]:o.style==='mop'?[.113,.125,.083,-.013,-.1]:[.1135,.128,.083,-.012,-.08];
// the metal: one band cut out along its upper edge, with a front, a back and a thickness
function band(K,rx,rz){const S=K.spike||K.arch?16:20,N=K.n*S,V=9,p=[],ix=[],top=a=>{const u=((a/(2*PI)*K.n)%1+1)%1,d=Math.min(u,1-u)*2;
  if(K.spike)return K.lo+K.tall*Math.pow(max(0,1-d/.8),1.25);
  if(K.arch)return K.lo+K.tall*(.25+.75*Math.pow(max(0,1-d),.62))*(d>.92?.5:1);
  const leaf=d<.5?K.tall*(d<.13?.72+.28*(1-d/.13):d<.34?.72-.12*(d-.13)/.21:.6*Math.pow((.5-d)/.16,.8)):0,mid=K.small*max(0,1-abs(d-1)/.34);return K.lo+max(leaf,mid)};
 for(let i=0;i<N;i++){const a=i/N*2*PI,h=top(a);for(let s=0;s<2;s++)for(let j=0;j<=V;j++){const v=j/V,y=h*v,f=1+.16*y/.08*.9+(s?-.028:0)-(v===1?(s?-.008:.008):0);p.push(sin(a)*rx*f,y,cos(a)*rz*f)}}
 const at=(i,s,j)=>(i%N)*(2*V+2)+s*(V+1)+j;for(let i=0;i<N;i++){for(let j=0;j<V;j++){ix.push(at(i,0,j),at(i+1,0,j),at(i,0,j+1),at(i+1,0,j),at(i+1,0,j+1),at(i,0,j+1));ix.push(at(i,1,j),at(i,1,j+1),at(i+1,1,j),at(i+1,1,j),at(i,1,j+1),at(i+1,1,j+1))}
  ix.push(at(i,0,V),at(i+1,0,V),at(i,1,V),at(i+1,0,V),at(i+1,1,V),at(i,1,V));ix.push(at(i,0,0),at(i,1,0),at(i+1,0,0),at(i+1,0,0),at(i,1,0),at(i+1,1,0))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return{g,top}}
// gives the metal and the stones as two kits, standing at the height of the brow
function shape(o){const K={...KIND[o.crownk]||KIND.you},[rx,rz,y,z,tip]=fit(o),k=new Kit(true),s=new Kit(true),c=o.crown,{g,top}=band(K,rx,rz),R=new T.Matrix4().makeRotationX(tip).setPosition(0,y,z),put=(q,a,h,out)=>{const f=1+.144*h/.08;return[sin(a)*(rx*f+out),h,cos(a)*(rz*f+out)]};
 k.add(g,(X,Y,Z)=>tint(c,(Math.hypot(X/rx,Z/rz)<1+.144*Y/.08-.012?.55:.92)+.1*sin(Y*260)*(Y<K.lo?1:0)),0,0,0,0,0,0,1,1,1,R);
 // a rounded rim below, and a finer one over the stones
 for(const[h,w]of[[.002,.0042],[K.lo-.003,.0026]]){const f=1+.144*h/.08;k.add(bend(new T.TorusGeometry(1,w,8,96),v=>{const a=Math.hypot(v.x,v.y),d=a-1;v.x=v.x/a*(rx*f+d);v.y=v.y/a*(rz*f+d)}),()=>tint(c,1.12),0,h,0,PI/2,0,0,1,1,1,R)}
 for(let i=0;i<K.n;i++){const a=i/K.n*2*PI,m=(i+.5)/K.n*2*PI,h=K.lo*.5,big=i?1:1.35;
  // the stone in its setting
  let q=put(0,a,h,.0015);k.add(ball(1,14,10),()=>tint(c,1.15),...q,0,a,0,.0092*big,.0092*big,.0035,R);s.add(ball(1,14,10),K.gem2&&i%2?K.gem2:K.gem,...put(0,a,h,.0032),0,a,0,.0066*big,.0068*big,.0046,R);
  // beads between, and one on every point
  if(!K.arch){q=put(0,m,h,.002);k.add(ball(.0038,10,8),()=>tint(c,1.2),...q,0,0,0,1,1,1,R)}
  const e=top(a);k.add(ball(K.spike?.0052:.0058,10,8),()=>tint(c,1.2),...put(0,a,e+.002,-.001),0,0,0,1,1,1,R);if(K.small)k.add(ball(.0036,10,8),()=>tint(c,1.2),...put(0,m,top(m)+.001,-.001),0,0,0,1,1,1,R)}
 return{k,s}}
Bodies.more.push((o,{sew,H})=>{if(!o.crown)return;const{k,s}=shape(o);sew(k,M.metal,1,H);sew(s,M.eye,1,H)});
const wearing=k=>({crown:KIND[k].metal,crownk:k});
// one lying about by itself, for whoever has taken it off
function loose(o){const g=new T.Group(),{k,s}=shape({...o,turban:0,casque:0,scarf:0,helm:0});g.add(k.mesh(Models.metal),s.mesh(Models.metal));for(const m of g.children)m.position.y=-.08;return g}

const make=(W,h)=>{const WHO={0:'aldwin',1:'torvald',3:'kaveh'},owner=t=>typeof Realm!=='undefined'?Realm.owner(t):t;let on=false,tick=0;
// the ones who rule for themselves. The new look is made in spare moments while they go on wearing the old one
function ruler(t){const f=h.folk().find(f=>f.id===WHO[t]);if(!f)return;const due=h.seats().up(t)&&owner(t)===t;if(!!f.look.crown===due)return;if(due)Object.assign(f.look,wearing(f.id));else{delete f.look.crown;delete f.look.crownk}
 const m=f.suit&&f.suit.root?f.suit:f.m;m.dye(f.look);h.later(ms=>m.dyeing(ms))}
const due=()=>[0,1,2,3].some(t=>owner(t)===2&&h.seats().up(t));
// quiet: a game is being opened, so nothing has happened that anybody should be told about
function check(quiet){for(const t in WHO)ruler(+t);const d=due();if(d===on)return;on=d;h.wear();if(!quiet)h.log(on?'Your hall stands, and your people have made you a crown. You are wearing it.':'You take off the crown. It belongs to whoever holds the hall.',on?'g':'b')}
return{check,update(dt){if((tick-=dt)<0){tick=.5;check()}},get on(){return on},get look(){return on?{...wearing('you'),hood:0}:null}}};
return Object.assign(make,{KIND,shape,loose,wearing})})();
