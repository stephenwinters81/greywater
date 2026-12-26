// Going to bed and getting up again. You step to the side of the bed, sit, lift your legs in as you turn, lie back and pull the cover up; in the morning it all happens the other way round.
// Rest(W, pose).begin(bed, hero) gives one sleep. bed: {x, z, ry: the way the feet point, y: how high the mattress is, half: half its width}. cover: a quilt of its own, or one is made.
const Rest=(W,pose)=>{const{T,Kit,bend,cloth,shade}=Models,PI=Math.PI,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=W.smooth,mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):a+(b-a)*k;
// how long each part takes, in seconds. bed: from standing at the side of it to lying down, and rise: the same way back
const IN={walk:1,bed:4.3,cover:1},OUT={wake:.9,rise:3.7};
const down=IN.walk+IN.bed+IN.cover;
// Eleven moments on the way in. Places are kept in the bed's own space, [out from the middle towards your side, up, towards the foot end], so a foot
// or a hand that is put down stays exactly where it is while the body moves over it. The leg nearer the foot of the bed goes first, bent at the knee.
// t, hips [out, up, along], turn (1 faces out into the room, 0 along the bed), hips [pitch, turn, roll], back, gaze,
// then for the leg that goes first and the one that follows: the foot, how far the toes point down, and how far the knee points up. Then the hand behind and the hand in front
const E=.32,KEYS=(H,h)=>{const F=h+E+.02,up=y=>H+y;return[
 {t:0,  p:[h+E,.94,-.1],r:1,hr:[0,0,0],sp:[.02,0,0],hd:[.1,0,0],                 A:[F-.03,0,.01,0,0],B:[F+.02,0,-.2,0,0],        a:[h+E+.04,.76,-.34],b:[h+E+.04,.76,.14]},
 {t:.42,p:[h+.2,mix(up(.11),.94,.62),-.1],r:1,hr:[.34,0,0],sp:[.4,.1,0],hd:[.45,0,0],A:[F-.03,0,.01,0,.2],B:[F+.02,0,-.2,0,.2],  a:[h+.02,mix(up(.1),.76,.35),-.44],b:[h+.3,mix(up(.2),.8,.5),.12]},
 {t:.9, p:[h-.12,up(.11),-.1],r:1,hr:[.02,0,0],sp:[.3,0,0],hd:[.25,0,0],         A:[F-.03,0,.01,0,.5],B:[F+.02,0,-.2,0,.5],      a:[h-.1,up(.04),-.45],b:[h-.08,up(.04),.24]},
 {t:1.25,p:[h-.16,up(.11),-.1],r:.96,hr:[-.08,-.05,.03],sp:[.16,-.08,0],hd:[.2,-.2,0],A:[F-.05,.03,.03,.3,.7],B:[F+.02,0,-.2,0,.5],a:[h-.16,up(.03),-.5],b:[h-.1,up(.04),.22]},
 {t:1.65,p:[h-.2,up(.115),-.1],r:.72,hr:[-.26,-.08,.06],sp:[.14,-.1,-.03],hd:[.24,-.1,0],A:[h-.02,up(.2),.36,.25,1.2],B:[F-.02,.05,-.12,.45,.7],a:[h-.26,up(.03),-.5],b:[h-.02,up(.27),.2]},
 {t:2.05,p:[h*.45,up(.115),-.1],r:.42,hr:[-.3,-.05,.04],sp:[.2,-.06,-.02],hd:[.26,0,0],A:[.02,up(.0),.52,-.1,1.4],B:[h+.06,up(.1),.2,.35,1.1],a:[h*.35,up(.03),-.5],b:[.12,up(.34),.3]},
 {t:2.45,p:[.07,up(.115),-.1],r:.12,hr:[-.28,0,0],sp:[.3,0,0],hd:[.26,0,0],      A:[-.09,up(-.03),.56,-.35,1.5],B:[.17,up(.1),.44,.05,1.4], a:[.24,up(.03),-.42],b:[-.18,up(.2),.2]},
 {t:2.8,p:[0,up(.115),-.1],r:0,hr:[-.34,0,0],sp:[.36,0,0],hd:[.24,0,0],          A:[-.1,up(-.03),.58,-.45,1.5],B:[.11,up(-.03),.5,-.3,1.5], a:[.27,up(.03),-.44],b:[-.27,up(.03),-.4]},
 {t:3.4,p:[0,up(.115),-.1],r:0,hr:[-.86,0,0],sp:[.3,0,0],hd:[-.12,0,0],          A:[-.1,up(-.04),.68,-.95,1.4],B:[.11,up(-.03),.54,-.45,1.5],a:[.31,up(.05),-.36],b:[-.31,up(.05),-.36]},
 {t:3.95,p:[0,up(.12),-.1],r:0,hr:[-1.42,0,0],sp:[.1,0,0],hd:[-1.1,.1,0],        A:[-.1,up(-.04),.75,-1.15,1.2],B:[.11,up(-.04),.68,-1,1.4], a:[.27,up(.08),-.26],b:[-.24,up(.16),-.2]},
 {t:4.3,p:[0,up(.12),-.1],r:0,hr:[-1.5,0,0],sp:[.12,0,0],hd:[-1.32,.18,0],       A:[-.11,up(-.04),.79,-1.15,1],B:[.1,up(-.04),.775,-1.15,1], a:[.12,up(.27),-.4],b:[-.14,up(.25),-.34]}]};
// between the moments everything runs on smoothly: it only comes to rest where it turns back, so nothing overshoots or stops for no reason
const flat=k=>[...k.p,k.r,...k.hr,...k.sp,...k.hd,...k.A,...k.B,...k.a,...k.b];
const course=(H,h)=>{const K=KEYS(H,h),t=K.map(k=>k.t),V=K.map(flat),n=K.length,M=V.map((v,i)=>v.map((_,c)=>{if(!i||i===n-1)return 0;const a=(V[i][c]-V[i-1][c])/(t[i]-t[i-1]),b=(V[i+1][c]-V[i][c])/(t[i+1]-t[i]);return a*b<=0?0:2*a*b/(a+b)}));
 return x=>{x=clamp(x,0,t[n-1]);let i=0;while(i<n-2&&x>t[i+1])i++;const d=t[i+1]-t[i],u=(x-t[i])/d,u2=u*u,u3=u2*u;return V[i].map((v,c)=>(2*u3-3*u2+1)*v+(u3-2*u2+u)*d*M[i][c]+(3*u2-2*u3)*V[i+1][c]+(u3-u2)*d*M[i+1][c])}};
// one moment turned into places as the body has them, for a bed got into from its own left (g 1) or right (-1)
function shape(v,g){const[a,y,l,r]=v,f=r*PI/2,s=Math.sin(f),c=Math.cos(f),S=1.04,put=(i)=>{const da=(v[i]-a)/S,dl=(v[i+2]-l)/S;return[-(da*c-dl*s),v[i+1]/S,da*s+dl*c]},foot=i=>[...put(i),v[i+3],.12,0,v[i+4]],R=foot(13),L=foot(18),hL=put(23),hR=put(26),m=g>0?1:-1,q=i=>[v[i],v[i+1]*m,v[i+2]*m],o=p=>[p[0]*m,...p.slice(1)];
 return{y,hr:q(4),sp:q(7),hd:q(10),f:m>0?[L,R]:[o(R),o(L)],h:m>0?[hL,hR]:[o(hR),o(hL)],a,l,turn:r}}
Motion.ACTS.abed=(P,t,a)=>{const k=a.abed,s=Math.sin;P.hip=[0,k.y-.95,0];P.hr=[...k.hr];P.sp=[...k.sp];P.hd=[...k.hd];P.f=k.f.map(f=>[...f]);
 const q=k.q,br=s(t*1.25)*.012*smooth(3.4,4,q);P.arm=k.h.map((h,i)=>({at:[h[0],h[1]+br,h[2]],wide:mix(.55,.9,smooth(3,3.6,q)),curl:.35}));
 // one hand brings the cover up
 if(k.pull>0){const w=s(PI*Math.min(1,k.pull));P.arm[1].at=[.12,k.y+.2+.1*w,mix(.42,-.3,smooth(0,.9,k.pull))];P.sp[0]+=.3*w*(1-k.pull);P.hd[0]+=.45*w}
 P.tool=null;P.cape=.02};
// ---- the cover. flat: every point as it lies on a made bed
const quilt=(col,w=1.0,l=1.35)=>{const k=new Kit(true);k.add(new T.PlaneGeometry(w,l,26,24).rotateX(-PI/2),(x,y,z)=>new T.Color(col).multiplyScalar(.82+.2*Math.abs(Math.sin(x*40)*Math.sin(z*40))+(Math.abs(z)>l/2-.09?.25:0)),0,0,0);const m=k.mesh(cloth);m.castShadow=false;m.material=m.material.clone();m.material.side=T.DoubleSide;return m};
// back: how much of it is folded down towards the feet, 0 to 1. full: 1 with somebody under it
function drape(m,back,full,half,top){if(!m.userData.flat&&m.geometry.index){const g=m.geometry;m.geometry=g.toNonIndexed();g.dispose()}const g=m.geometry,p=g.attributes.position;if(!m.userData.flat)m.userData.flat=p.array.slice();const F=m.userData.flat,c=m.userData.c||[0,0,0];let lo=1e9,hi=-1e9;for(let i=2;i<F.length;i+=3){lo=Math.min(lo,F[i]);hi=Math.max(hi,F[i])}
 const line=mix(lo,hi-.2,back);for(let i=0;i<F.length;i+=3){const x=F[i]-c[0],z=F[i+2];let y=F[i+1],Z=z,X=x;
  // folded cloth lies on top of the rest in loose waves
  if(z<line){const d=line-z;Z=line+.03+d*.22+.02*Math.sin(d*17);y+=.035+.05*Math.sin(Math.min(1,d*3)*PI/2)+.028*Math.sin(d*21+x*4)}
  // it is pulled down over the feet as well
  if(full&&z>=line)Z+=full*Math.max(0,1.05-hi+c[2])*smooth(.1,hi-c[2],Z-c[2]);
  const zz=Z-c[2],ax=Math.abs(x),leg=smooth(.0,.7,zz),b=Math.exp(-Math.pow(ax/mix(.31,.25,leg),4))*mix(.31,.2,leg)*(1+.05*Math.sin(zz*9+x*7))+.13*Math.exp(-Math.pow((zz-.22)/.24,2))*Math.exp(-Math.pow(ax/.34,4))+.09*Math.exp(-Math.pow((zz-.84)/.12,2))*Math.exp(-Math.pow(ax/.22,4));
  y+=full*b*smooth(1.06,.98,zz);p.array[i]=X+c[0];p.array[i+1]=y;p.array[i+2]=Z}
 p.needsUpdate=true;g.computeVertexNormals()}
function begin(b,p){const half=b.half||.4,c=Math.cos(b.ry),n=Math.sin(b.ry),H=b.y,path=course(H,half),y0=W.ground(b.x,b.z),world=(a,l)=>({x:b.x+c*a+n*l,z:b.z-n*a+c*l}),rel=(p.x-b.x)*c-(p.z-b.z)*n;
 let g=rel<0?-1:1;const side=q=>world(q*(half+E),-.1);if(!W.free(side(g).x,side(g).z)&&W.free(side(-g).x,side(-g).z))g=-g;
 let m=b.cover,own=!m;if(own){m=quilt(b.col||0x7d7048,Math.min(1.05,half*2+.2));const o=world(0,.22);m.position.set(o.x,y0+H+.02,o.z);m.rotation.y=b.ry;m.userData.c=[0,0,-.22];W.scene.add(m)}
 const o={b,H,g,m,own,path,q:0,back:own?1:m.userData.back||0,full:0,t:0,from:{...p},edge:side(g),face:b.ry+g*PI/2,home:null,up:false,out:0};
 o.end=()=>{if(own){W.scene.remove(m);m.geometry.dispose();m.material.dispose()}else m.userData.back=o.back};drape(m,o.back,0,half,H);return o}
// where in it all you are. t runs from the start until you lie still; then wake(o) starts the way back
function pose2(hero,o,dt){o.t+=dt;const s=(a,b)=>smooth(a,b,o.t);let x,pull=0,walk=1;const T=IN.bed;
 if(!o.up){walk=s(0,IN.walk*.8);const t=IN.walk;x=o.t-t;o.back=o.own?1:Math.max(o.back,s(t+.55,t+1.5));pull=clamp((x-T+.15)/IN.cover,0,1);if(pull>0){o.back=1-smooth(.1,.85,pull);o.full=smooth(.1,.8,pull)}}
 else{const t=OUT.wake;o.back=s(t-.35,t+.5);o.full=1-s(t-.1,t+.6);x=T*(1-clamp((o.t-t)/OUT.rise,0,1))}
 o.q=clamp(x/T,0,1)*4;drape(o.m,o.back,o.full,o.b.half||.4,o.H);
 if(x<=0&&!o.up){const x=mix(o.from.x,o.edge.x,walk),z=mix(o.from.z,o.edge.z,walk),far=Math.hypot(o.edge.x-o.from.x,o.edge.z-o.from.z)>.35&&walk<.6;return pose(hero,x,z,far?Math.atan2(o.edge.x-o.from.x,o.edge.z-o.from.z):o.face,dt,{near:true,turn:far?12:9})}
 const k=shape(o.path(x),o.g);k.q=o.q;k.pull=pull<1?pull:0;const b=o.b,c=Math.cos(b.ry),n=Math.sin(b.ry),a=o.g*k.a;
 pose(hero,b.x+c*a+n*k.l,b.z-n*a+c*k.l,b.ry+o.g*k.turn*PI/2,dt,{act:'abed',abed:k,near:true,turn:400,y:W.ground(b.x,b.z)})}
const done=o=>o.up?o.t>OUT.wake+OUT.rise+.15:o.t>down;
return{begin,pose:pose2,done,lying(H){const k=shape(course(H,.5)(IN.bed),1);k.q=4;k.pull=0;return k},cover:(m,full,half,H)=>{if(m.userData.lies===full)return;m.userData.lies=full;drape(m,0,full,half,H)},wake(o){o.up=true;o.t=0},down,get up(){return OUT.wake+OUT.rise+.15}}};
