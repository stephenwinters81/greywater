// Horses to ride. There are none until a town has built its stable; they stand there for sale. The one you last rode comes when you whistle.
// The game moves the rider; this file keeps the horses, their paces, and where a rider sits.
const Riding=(W,h)=>{ // h: beast, find, hero, log, spot (where the view is not looking), whistle
const T=THREE,R=Math.random,PI=Math.PI,{Kit,cyl,box,bend,shade,C}=Models,{clamp,smooth}=W,near0=a=>Math.atan2(Math.sin(a),Math.cos(a));
const TROT=7.8,GALLOP=14.2;
// ---- a hitching rail, a trough and some hay, in each town
const RAILS=[{x:6.6,z:38.6,ry:PI/2},{x:12,z:418.6,ry:.5},{x:321.2,z:296.4,ry:PI/2}];
function rail(r){const k=new Kit(true),w=new Kit();for(const a of[-2.1,0,2.1])k.add(bend(cyl(.075,.1,1.3,10),v=>{v.x+=Math.sin(v.y*2+a)*.02}),C.wood,a,.55,0);k.add(bend(cyl(.05,.055,4.7,9,14),v=>{v.x+=Math.sin(v.y*1.7)*.02}),shade(C.wood,1.15),0,1.08,0,0,0,PI/2);
 k.add(box(1.5,.12,.5),C.plank,3.6,.1,0);for(const e of[-1,1])k.add(box(1.5,.42,.06),shade(C.plank,.9),3.6,.3,e*.25).add(box(.06,.42,.5),shade(C.plank,.9),3.6+e*.73,.3,0);w.add(box(1.38,.02,.44),0x4a6a86,3.6,.42,0);
 for(let i=0;i<90;i++){const a=R()*6.3,q=R()*.42;k.add(cyl(.008,.008,.35+R()*.25,3),shade(0xc8a860,.7+R()*.5),-3.3+Math.cos(a)*q,.08+(.42-q)*R()*.8,Math.sin(a)*q,PI/2+(R()-.5)*.7,R()*6.3)}
 const m=W.put(k,r.x,r.z,0,r.ry);m.add(w.mesh(Models.glass||Models.soft));const c=Math.cos(r.ry),s=Math.sin(r.ry);for(const a of[-2.1,0,2.1,3.2,4])W.solid(r.x+c*a,r.z-s*a,a>3?.4:.15)}
RAILS.forEach(rail);
const COATS=[['Bracken',{c:0x7d4a28,mane:0x23150f},0x6a2f34],['Thistle',{c:0x9a9690,mane:0xd8d2c8,sock:0x5a5654},0x34506a],['Sloe',{c:0x2e2624,mane:0x14100f,sock:0x9a9088,blaze:1},0x5a6a3a],['Juniper',{c:0x5e3220,mane:0x5e3220,sock:0xc9bfb0,blaze:1},0x3f5f6a,1],['Barley',{c:0xb08a58,mane:0xe0d2b0,sock:0xd8ccb8},0x6a4a2a,1],
 // the camels of Saffra. New ones go at the end, because a save goes by the order
 ['Honey',{c:0xb98f5c,camel:1,trim:0xc9a45c},0x8a3434,3],['Pepper',{c:0x5a4030,camel:1,dark:0x2a1c14,trim:0xc8b08a},0x2f5a6a,3],['Duchess',{c:0xcfc0a4,camel:1,trim:0xc09a50},0x5f3a5a,3]];
const FIRST=500,PRICE=1000,price=()=>list.some(o=>o.own)?PRICE:FIRST,list=COATS.map(([name,o,blanket,town=0],i)=>{const r=RAILS[town===3?2:0],m=o.camel?Models.camel({...o,saddle:blanket}):Models.horse({...o,harness:0,saddle:blanket});W.scene.add(m.root);m.root.visible=false;const a=-1.6+i%3*1.6,x=r.x+Math.cos(r.ry)*a+Math.sin(r.ry)*1.75,z=r.z-Math.sin(r.ry)*a+Math.cos(r.ry)*1.75;return{kind:'horse',camel:o.camel,name,town,own:false,saddle:1,bags:[],hidden:true,home:null,h:1.5,r:1.15,m,x,z,face:r.ry+PI,tied:true,v:0,path:[],t:R()*9,re:0,graze:0}});
let on=null,mine=null;const seat=new T.Vector3(),out={x:0,y:0,z:0,face:0,pace:0,pitch:0};
// where the rider is this frame. Call after the horse's place has been set
function carry(dt,x,z,face,air,hooves){const o=on,m=o.m;o.x=x;o.z=z;o.face=face;const y=W.ground(x,z)+(air?air.h:0),n=h.beast(m,x,z,face,dt,0,{y,turn:16,near:!air,leap:air?clamp(air.vy/6,-1,1):undefined});m.root.visible=true;if(!air)for(let i=0;i<n;i++)hooves.push({x,z,stone:W.paved(x,z)>.4||W.onBridge(x,z)||W.ground(x,z)>W.height(x,z)+.1});
 m.root.updateMatrixWorld(true);seat.set(0,m.seat||1.735,m.seat?-.11:-.06).applyMatrix4(m.b.matrixWorld);out.x=seat.x;out.y=seat.y-.88;out.z=seat.z;out.face=m.root.rotation.y;out.pace=smooth(8.5,13,o.v);out.pitch=m.b.rotation.x;return out}
function up(o){on=mine=o;o.tied=false;o.path=[];o.v=0;o.graze=0;o.coming=0}
// get down on whichever side has room
function down(){const o=on;on=null;o.v=0;for(const[a,d]of[[PI/2,1.05],[-PI/2,1.05],[PI*.75,1.2],[-PI*.75,1.2],[PI,1.6],[0,1.9]]){const x=o.x+Math.sin(o.face+a)*d,z=o.z+Math.cos(o.face+a)*d;if(W.free(x,z))return{x,z}}return{x:o.x,z:o.z}}
function whistle(){if(on)return;const p=h.hero();if(!mine)return h.log(list.some(o=>!o.hidden)?'You whistle, but you have nothing to ride. The keeper at a stable will sell you something.':'You whistle, but you have no horse. A town has to build a stable before anybody sells them.');h.whistle();
 if(Math.hypot(mine.x-p.x,mine.z-p.z)<2.6)return h.log(`${mine.name} is right here.`);mine.tied=false;mine.coming=60;mine.re=0;mine.path=[];
 // too far to have heard: they turn up from somewhere out of sight, as good horses do
 if(Math.hypot(mine.x-p.x,mine.z-p.z)>60){const q=h.spot(34)||h.spot(20);if(q){mine.x=q.x;mine.z=q.z;mine.v=0;mine.m.st=null}}h.log(`You whistle for ${mine.name}.`)}
function update(dt){const p=h.hero();for(const o of list){if(o===on||o.hidden)continue;const d=Math.hypot(o.x-p.x,o.z-p.z);let go=0;o.t+=dt;
 if(o.coming>0){o.coming-=dt;o.re-=dt;if(d<2.3){o.coming=0;o.path=[]}else{if(o.re<=0||!o.path.length){o.path=h.find(p.x,p.z,1.7,o.x,o.z);o.re=1.1;if(!o.path.length)o.coming=Math.min(o.coming,.5)}const w=o.path[0];if(w){const q=Math.hypot(w.x-o.x,w.z-o.z),a=Math.atan2(w.x-o.x,w.z-o.z),e=near0(a-o.face);o.face+=clamp(e,-4*dt,4*dt);go=(d>9?9.5:d>4.5?5:2.4)*(Math.abs(e)>1?.25:1);o.v+=clamp(go-o.v,-12*dt,6*dt);const l=Math.min(o.v*dt,q);o.x+=(w.x-o.x)/(q||1)*l;o.z+=(w.z-o.z)/(q||1)*l;if(q<.4)o.path.shift()}}}else o.v=0;
 const show=d<110;o.m.root.visible=show;if(!show)continue;
 // left alone, a horse crops the grass and lifts its head to see who is coming
 const wx=W.wx||{rain:0,snow:0},wet=!go&&Math.max(wx.rain,wx.snow)>.35,eat=!wet&&!o.tied&&!go&&d>3&&Math.sin(o.t*.23+o.face)>-.35;o.graze+=((eat?1:0)-o.graze)*Math.min(1,dt*1.6);h.beast(o.m,o.x,o.z,o.face,dt,0,{turn:7,down:o.graze>.5?1:wet?.32:0,wag:Math.max(0,Math.sin(o.t*.7))**8*Math.sin(o.t*15)*.4})}}
// a stable has been built: places is where the horses for sale stand, [x, z, facing]. null takes them away again
const place=o=>{if(o.home){[o.x,o.z,o.face]=o.home;o.m.root.rotation.y=o.face}o.hidden=!o.home;o.tied=true;o.v=0;o.coming=0;o.path=[];o.m.st=null;if(o.hidden)o.m.root.visible=false};
function stock(town,places){let n=0;for(const o of list)if(o.town===town){o.home=places&&places[n++]||null;if(!o.own&&o!==on)place(o)}}
// three saddles. The plain one comes with the horse. The others carry things for you, and the best also lets a horse gallop longer
const SADDLES=[null,{n:'Plain saddle',d:'Good for riding, and nothing else.',room:0,wind:1,price:0},{n:'Pack saddle',d:'Two saddlebags, with room for six kinds of thing.',room:6,wind:1,price:250},{n:'Long-road saddle',d:'Deep saddlebags for twelve kinds of thing, and so well balanced that you can gallop much further.',room:12,wind:1.6,price:600}];
function fit(o){if(o.kit){o.kit.parent&&o.kit.parent.remove(o.kit);o.kit.geometry.dispose();o.kit=null}if(o.saddle<2)return;const k=new Kit(true),big=o.saddle>2,lea=big?0x3f2a22:0x6a4028,brass=0xc9a04a,s=big?1.2:1;k.uv=.6;
 for(const e of[-1,1]){const x=e*(.375+.02*s),y=1.13,z=-.5;k.add(bend(new T.SphereGeometry(1,20,16),v=>{const q=(a,n)=>Math.sign(a)*Math.pow(Math.abs(a),n);v.set(q(v.x,.8)*.085*s,q(v.y,.55)*.17*s,q(v.z,.55)*.16*s);v.x+=e*.02*Math.cos(v.y*9)}),(X,Y,Z)=>new T.Color(lea).multiplyScalar(.85+.2*Math.abs(Math.sin(X*40+Y*31))),x,y,z);
  k.add(bend(box(.022,.17*s,.3*s,1,5,6),v=>{v.x+=e*(.075+.03*Math.cos(v.y*12))}),shade(lea,1.25),x,y+.085*s,z);for(const q of[-.08,.08]){k.add(box(.012,.2*s,.028),shade(lea,.7),x+e*.1*s,y+.03,z+q*s).add(box(.012,.035,.04),brass,x+e*.108*s,y-.03,z+q*s)}
  k.add(bend(box(.024,.42,.1,1,8,1),v=>{const t=v.y+.21;v.x-=e*t*t*1.35}),shade(lea,.9),x-e*.01,y+.33,z)}
 if(big){k.add(bend(cyl(.085,.085,.72,18,10),v=>{v.x*=1+.03*Math.sin(v.y*30)}),(X,Y,Z)=>new T.Color(Math.floor((Y+1)*11)&1?0x4a5a6a:0x3c4a58),0,1.69,-.5,0,0,PI/2);for(const e of[-1,1])k.add(new T.TorusGeometry(.09,.012,6,18),shade(lea,.8),e*.2,1.69,-.5,0,PI/2)}
 o.kit=k.mesh();if(o.camel)o.kit.position.set(0,.4,-.06);o.m.b.add(o.kit)}
function buy(o){o.saddle=1;o.bags=[];fit(o);o.own=true;mine=o;o.hidden=false}
function sell(o){if(o===on)return;o.own=false;o.saddle=1;o.bags=[];fit(o);if(mine===o)mine=list.find(q=>q.own)||null;place(o)}
const load=l=>{on=null;mine=null;list.forEach((o,i)=>{const q=Array.isArray(l)&&Array.isArray(l[i])?l[i]:null;o.own=!!(q&&q[5]);o.saddle=o.own?clamp(q[6]|0,1,3):1;o.bags=o.own&&Array.isArray(q[7])?q[7].filter(b=>Array.isArray(b)&&ITEMS[b[0]]&&b[1]>0):[];fit(o);if(!o.own)return place(o);const ok=W.free(q[0]/10,q[1]/10);if(ok)[o.x,o.z,o.face]=[q[0]/10,q[1]/10,q[2]/100];else if(o.home)[o.x,o.z,o.face]=o.home;o.hidden=false;o.tied=!!q[3];o.v=0;o.coming=0;o.path=[];o.m.st=null;o.m.root.rotation.y=o.face;if(q[4]||!mine)mine=o})},save=()=>list.map(o=>[Math.round(o.x*10),Math.round(o.z*10),Math.round(o.face*100),o.tied?1:0,o===mine?1:0,o.own?1:0,o.saddle,o.bags]);
return{get PRICE(){return price()},SADDLES,fit,wind:()=>on?SADDLES[on.saddle].wind:1,stock,buy,sell,unhire(){if(mine&&mine!==on){mine.coming=0;mine.path=[]}if(!on)mine=null},list,carry,up,down,whistle,update,load,save,TROT,GALLOP,RAILS,get on(){return on},get mine(){return mine}}};
