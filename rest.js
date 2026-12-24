// Going to bed and getting up again. You step to the side of the bed, sit, lift your legs in as you turn, lie back and pull the cover up; in the morning it all happens the other way round.
// Rest(W, pose).begin(bed, hero) gives one sleep. bed: {x, z, ry: the way the feet point, y: how high the mattress is, half: half its width}. cover: a quilt of its own, or one is made.
const Rest=(W,pose)=>{const{T,Kit,bend,cloth,shade}=Models,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=W.smooth,mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):a+(b-a)*k;
// how long each part takes, in seconds
const IN={walk:1,sit:.95,swing:1.15,lie:1.15,cover:1},OUT={wake:.9,up:1.1,swing:1.05,stand:1};
const down=IN.walk+IN.sit+IN.swing+IN.lie+IN.cover;
// five moments, with H the height of the mattress. Everything is measured from under the hips: hip height, hips [pitch, turn, roll], back, gaze, feet [right, up, forward, toe, out], hands, and how far out of the bed (1 at the edge) and turned from it
const KEYS=H=>[
 {y:.94,hr:[0,0,0],sp:[.02,0,0],hd:[.1,0,0],f:[[-.1,0,.02,0,.16],[.11,0,-.03,0,.2]],h:[[-.24,.76,.04],[.24,.76,.04]],out:0,turn:1},
 {y:H+.11,hr:[-.06,0,0],sp:[.3,0,0],hd:[.24,0,0],f:[[-.12,0,.44,0,.14],[.12,0,.47,0,.14]],h:[[-.3,H+.07,-.04],[.3,H+.07,-.04]],out:1,turn:1},
 {y:H+.12,hr:[-.3,.12,.05],sp:[.1,-.1,0],hd:[.12,-.1,0],f:[[-.1,H+.16,.5,-.5,.08],[.12,H+.08,.56,-.45,.08]],h:[[-.3,H+.06,-.3],[.3,H+.06,-.3]],out:.72,turn:.55},
 {y:H+.12,hr:[-.38,0,0],sp:[.36,0,0],hd:[.2,0,0],f:[[-.09,H-.05,.72,-1.15,.12],[.1,H-.05,.74,-1.15,.12]],h:[[-.27,H+.06,-.3],[.27,H+.06,-.3]],out:0,turn:0},
 {y:H+.12,hr:[-1.5,0,0],sp:[.12,0,0],hd:[-1.32,.18,0],f:[[-.1,H-.04,.83,-1.15,.2],[.11,H-.04,.84,-1.15,.2]],h:[[-.12,H+.27,-.3],[.14,H+.25,-.24]],out:0,turn:0}];
// q: 0 standing to 4 lying down
const at=(K,q)=>{const i=Math.min(3,Math.floor(q)),k=q-i,a=K[i],b=K[i+1],o={};for(const n in a)o[n]=mix(a[n],b[n],k);return o};
Motion.ACTS.abed=(P,t,a)=>{const k=a.abed,s=Math.sin;P.hip=[0,k.y-.95,0];P.hr=[...k.hr];P.sp=[...k.sp];P.hd=[...k.hd];P.f=k.f.map(f=>[...f]);
 // leaning forward to sit or stand, and pushing off the bed
 const q=k.q,over=q<1?s(PI*q)*.5:0;P.sp[0]+=over;P.hr[0]+=over*.45;P.hd[0]+=over*.35;
 // the second leg follows the first
 if(q>1&&q<3){const u=(q-1)/2;P.f[1][1]-=.16*s(PI*u)*(1-u);P.f[0][1]+=.1*s(PI*u)}
 const br=s(t*1.25)*.012*smooth(3.4,4,q);P.arm=k.h.map((h,i)=>({at:[h[0],h[1]+br,h[2]],wide:q>3.4?.9:.5,curl:.35}));
 // one hand brings the cover up
 if(k.pull>0){const w=s(PI*Math.min(1,k.pull));P.arm[1].at=[.12,k.y+.2+.1*w,mix(.42,-.3,smooth(0,.9,k.pull))];P.sp[0]+=.3*w*(1-k.pull);P.hd[0]+=.45*w}
 P.tool=null;P.cape=.02};
// ---- the cover. flat: every point as it lies on a made bed
const quilt=(col,w=1.0,l=1.35)=>{const k=new Kit(true);k.add(new T.PlaneGeometry(w,l,26,24).rotateX(-PI/2),(x,y,z)=>new T.Color(col).multiplyScalar(.82+.2*Math.abs(Math.sin(x*40)*Math.sin(z*40))+(Math.abs(z)>l/2-.09?.25:0)),0,0,0);const m=k.mesh(cloth);m.castShadow=false;m.material=m.material.clone();m.material.side=T.DoubleSide;return m};
// back: how much of it is folded down towards the feet, 0 to 1. full: 1 with somebody under it
function drape(m,back,full,half,top){const g=m.geometry,p=g.attributes.position;if(!m.userData.flat)m.userData.flat=p.array.slice();const F=m.userData.flat,c=m.userData.c||[0,0,0];let lo=1e9,hi=-1e9;for(let i=2;i<F.length;i+=3){lo=Math.min(lo,F[i]);hi=Math.max(hi,F[i])}
 const line=mix(lo,hi-.2,back);for(let i=0;i<F.length;i+=3){const x=F[i]-c[0],z=F[i+2];let y=F[i+1],Z=z,X=x;
  // folded cloth lies on top of the rest in loose waves
  if(z<line){const d=line-z;Z=line+.03+d*.22+.02*Math.sin(d*17);y+=.035+.05*Math.sin(Math.min(1,d*3)*PI/2)+.028*Math.sin(d*21+x*4)}
  const zz=Z-c[2],ax=Math.abs(x),leg=smooth(.0,.7,zz),b=Math.exp(-Math.pow(ax/mix(.31,.25,leg),4))*mix(.31,.2,leg)*(1+.05*Math.sin(zz*9+x*7))+.13*Math.exp(-Math.pow((zz-.22)/.24,2))*Math.exp(-Math.pow(ax/.34,4))+.09*Math.exp(-Math.pow((zz-.84)/.12,2))*Math.exp(-Math.pow(ax/.22,4));
  y+=full*b*smooth(1.02,.94,zz);p.array[i]=X+c[0];p.array[i+1]=y;p.array[i+2]=Z}
 p.needsUpdate=true;g.computeVertexNormals()}
function begin(b,p){const half=b.half||.4,c=Math.cos(b.ry),n=Math.sin(b.ry),H=b.y,K=KEYS(H),y0=W.ground(b.x,b.z),world=(a,l)=>({x:b.x+c*a+n*l,z:b.z-n*a+c*l}),rel=(p.x-b.x)*c-(p.z-b.z)*n;
 let g=rel<0?-1:1;const side=q=>world(q*(half+.32),-.1);if(!W.free(side(g).x,side(g).z)&&W.free(side(-g).x,side(-g).z))g=-g;
 let m=b.cover,own=!m;if(own){m=quilt(b.col||0x7d7048,Math.min(1.05,half*2+.2));const o=world(0,.22);m.position.set(o.x,y0+H+.02,o.z);m.rotation.y=b.ry;m.userData.c=[0,0,-.22];W.scene.add(m)}
 const o={b,H,g,m,own,q:0,back:own?1:m.userData.back||0,full:0,t:0,from:{...p},edge:side(g),face:b.ry+g*PI/2,home:null,up:false,out:0};
 o.end=()=>{if(own){W.scene.remove(m);m.geometry.dispose();m.material.dispose()}else m.userData.back=o.back};drape(m,o.back,0,half,H);return o}
// where in it all you are. t runs from the start until you lie still; then wake(o) starts the way back
function pose2(hero,o,dt){o.t+=dt;const s=(a,b)=>smooth(a,b,o.t);let q,pull=0,walk=1;
 if(!o.up){let t=IN.walk;walk=s(0,t*.8);q=s(t,t+IN.sit);t+=IN.sit;o.back=o.own?1:Math.max(o.back,s(t-.6,t+.35));q+=s(t,t+IN.swing*.62)+s(t+IN.swing*.42,t+IN.swing);t+=IN.swing;q+=s(t,t+IN.lie);t+=IN.lie;pull=clamp((o.t-t+.15)/IN.cover,0,1);if(pull>0){o.back=1-smooth(.1,.85,pull);o.full=smooth(.1,.8,pull)}}
 else{let t=OUT.wake;o.back=s(t-.35,t+.5);o.full=1-s(t-.1,t+.6);q=4-s(t,t+OUT.up);t+=OUT.up;q-=s(t,t+OUT.swing*.62)+s(t+OUT.swing*.42,t+OUT.swing);t+=OUT.swing+.12;q-=s(t,t+OUT.stand)}
 o.q=q;drape(o.m,o.back,o.full,o.b.half||.4,o.H);
 if(q<=0&&!o.up){const x=mix(o.from.x,o.edge.x,walk),z=mix(o.from.z,o.edge.z,walk),far=Math.hypot(o.edge.x-o.from.x,o.edge.z-o.from.z)>.35&&walk<.6;return pose(hero,x,z,far?Math.atan2(o.edge.x-o.from.x,o.edge.z-o.from.z):o.face,dt,{near:true,turn:far?12:9})}
 const k=at(KEYS(o.H),q);k.q=q;k.pull=pull<1?pull:0;const b=o.b,half=b.half||.4,out=q<1?mix(half+.32,half-.14,q):k.out*(half-.14),c=Math.cos(b.ry),n=Math.sin(b.ry),a=o.g*out;
 // mirrored for the other side of the bed: the leg nearer the bed always goes first
 if(o.g>0&&q>1&&q<3){for(const l of['f','h']){const w=k[l].map(v=>[...v]);k[l]=[w[1],w[0]].map(v=>[-v[0],...v.slice(1)])}k.hr[1]*=-1;k.sp[1]*=-1;k.hd[1]*=-1}
 pose(hero,b.x+c*a-n*.1,b.z-n*a-c*.1,b.ry+o.g*k.turn*PI/2,dt,{act:'abed',abed:k,near:true,turn:q<1?14:60,y:W.ground(b.x,b.z)})}
const done=o=>o.up?o.t>OUT.wake+OUT.up+OUT.swing+OUT.stand+.15:o.t>down;
return{begin,pose:pose2,done,lying(H){const k=at(KEYS(H),4);k.q=4;k.pull=0;return k},cover:(m,full,half,H)=>{if(m.userData.lies===full)return;m.userData.lies=full;drape(m,0,full,half,H)},wake(o){o.up=true;o.t=0},down,get up(){return OUT.wake+OUT.up+OUT.swing+OUT.stand+.15}}};
