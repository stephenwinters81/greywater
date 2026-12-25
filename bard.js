// The bards in the taverns, played live by the browser: no sound files, and every tune is original. Each town has its own players:
// inn: lute, whistle and hand drum at Greywater. keel: bowed lyre, plucked lyre, big drum and men humming at Thornmere.
// tea: oud, reed flute and goblet drum at Saffra. hall: fiddle, lute and hand drum in your own town.
// Bard(ac): play(place, upstairs) says where you are ('' for nowhere) and is true when that changed; tick() keeps the notes coming; level(v, s) sets how loud.
const Bard=(()=>{
const D=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],R=Math.random,hz=n=>440*2**((n-69)/12);
// a note name, with ~ for a quarter tone flat, as in the desert scales
const m=n=>{const[,a,q,o]=/^([A-G][#b]?)(~?)(\d)$/.exec(n);return D.indexOf(a)+12*(+o+1)-(q?.5:0)};
// a tune is written as "note beats", bars parted by |, with - for a rest
const tune=s=>{let b=0;return s.split(/[,|]/).map(x=>{const[n,l]=x.trim().split(' '),e={b,n:n==='-'?0:m(n),l:+l};b+=+l;return e}).filter(e=>e.n)};
// one chord a bar, or two with a space between: root, and m for minor
const chords=s=>s.split('|').map(b=>b.trim().split(' ').map(c=>{const r=D.indexOf(c.replace('m','')),t=c.endsWith('m')?3:4,low=r+(r<4?48:36);return{r:low,up:[7,12,12+t,19].map(i=>low+i)}}));
const T=(name,bpm,per,a,ca,b,cb)=>({name,B:60/bpm,per,A:tune(a),B_:tune(b),ca:chords(ca),cb:chords(cb),bars:8});
const TUNES={
inn:[T('Three Sixes',318,6,
 'A4 1,D5 1,E5 1,F5 2,E5 1|D5 2,C5 1,A4 2,G4 1|A4 1,D5 1,E5 1,F5 1,G5 1,F5 1|E5 2,C5 1,C5 2,E5 1|D5 1,E5 1,F5 1,G5 2,E5 1|F5 1,E5 1,D5 1,C5 2,A4 1|B4 1,C5 1,D5 1,E5 1,D5 1,C5 1|D5 3,D5 2,- 1','Dm|Dm Am|Dm|C|Dm C|Dm F|G Am|Dm',
 'A5 2,G5 1,F5 1,E5 1,D5 1|E5 2,G5 1,C5 2,E5 1|F5 1,G5 1,F5 1,E5 1,D5 1,C5 1|D5 2,E5 1,A4 3|A5 2,B5 1,A5 1,G5 1,F5 1|G5 2,E5 1,C5 1,D5 1,E5 1|F5 1,E5 1,D5 1,B4 1,C5 1,E5 1|D5 3,D5 3','Dm|C|F C|Dm Am|Dm F|C|Dm Am|Dm'),
 T('Under the Old Tree',126,3,
 'B4 1,D5 2|E5 1,D5 1,B4 1|A4 2,G4 1|A4 3|B4 1,D5 2|G5 2,E5 1|D5 1,B4 1,A4 1|G4 3','G|Em|D|D|G|C|D|G',
 'G5 2,F#5 1|E5 2,D5 1|E5 1,F#5 1,G5 1|D5 3|C5 1,E5 2|B4 1,D5 2|A4 1,B4 1,A4 1|G4 3','Em|C|Em|G|Am|G|D|G')],
keel:[T('The Long Oar',88,4,
 'D4 1.5,E4 .5,F4 1,E4 1|D4 1,C4 1,D4 2|F4 1.5,G4 .5,A4 1,G4 1|F4 1,E4 1,D4 2|A4 1.5,Bb4 .5,A4 1,G4 1|F4 1,G4 1,A4 2|G4 1,F4 1,E4 1,C4 1|D4 4','Dm|C Dm|Dm|Dm|Dm|F|C|Dm',
 'D5 1.5,C5 .5,A4 2|C5 1,A4 1,G4 2|A4 1.5,G4 .5,F4 1,G4 1|A4 4|D5 1.5,C5 .5,A4 1,G4 1|F4 1,G4 1,E4 2|F4 .5,E4 .5,D4 1,C4 1,E4 1|D4 4','Dm|C|F|Dm|Dm|C|C|Dm'),
 T('Salt and Tar',108,4,
 'A4 .5,D5 .5,D5 .5,E5 .5,F5 1,E5 1|D5 .5,C5 .5,A4 1,C5 1,D5 1|A4 .5,D5 .5,D5 .5,E5 .5,F5 1,G5 1|E5 1,C5 1,D5 2|F5 .5,E5 .5,D5 1,C5 1,A4 1|G4 1,A4 .5,C5 .5,D5 2|F5 .5,E5 .5,D5 .5,C5 .5,A4 1,C5 1|D5 4','Dm|Dm|Dm|C|Dm|C|F|Dm',
 'D4 2,A4 2|G4 1,F4 1,E4 2|F4 1,G4 1,A4 1,C5 1|A4 4|D5 1,C5 1,A4 1,G4 1|F4 1,A4 1,G4 2|F4 1,E4 1,C4 1,E4 1|D4 4','Dm|C|F|Am|Dm|C|C|Dm')],
tea:[T('The Blue Dome',100,4,
 'D4 .5,Eb4 .5,F#4 1,G4 .5,F#4 .5,Eb4 1|D4 .5,Eb4 .5,F#4 .5,G4 .5,A4 2|Bb4 .5,A4 .5,G4 1,A4 .5,G4 .5,F#4 1|G4 .5,F#4 .5,Eb4 .5,F#4 .5,D4 2|A4 1,Bb4 .5,A4 .5,G4 1,F#4 1|G4 .5,A4 .5,Bb4 .5,C5 .5,A4 2|G4 .5,F#4 .5,Eb4 .5,F#4 .5,G4 .5,F#4 .5,Eb4 .5,C4 .5|D4 4','D|D|Gm|D|D|Gm|Cm|D',
 'D5 1.5,C5 .5,Bb4 .5,C5 .5,A4 1|Bb4 .5,A4 .5,G4 .5,A4 .5,F#4 2|G4 1,A4 .5,Bb4 .5,C5 1,Bb4 .5,A4 .5|D5 3,- 1|Eb5 .5,D5 .5,C5 .5,D5 .5,Bb4 1,A4 1|C5 .5,Bb4 .5,A4 .5,G4 .5,A4 2|G4 .5,F#4 .5,Eb4 1,F#4 .5,Eb4 .5,D4 1|D4 4','D|Gm D|Gm|D|Gm|D|Cm D|D'),
 T('Water Before Noon',80,4,
 'A4 2,G4 .5,F4 .5,G4 1|F4 1,E~4 .5,F4 .5,D4 2|F4 1,G4 1,A4 1,Bb4 .5,A4 .5|G4 4|A4 1.5,Bb4 .5,C5 1,Bb4 .5,A4 .5|G4 1,A4 .5,G4 .5,F4 2|G4 .5,F4 .5,E~4 1,F4 .5,E~4 .5,C4 1|D4 4','Dm|Dm|Dm|Gm|Dm|Dm|C|Dm',
 'D5 2,C5 1,Bb4 .5,A4 .5|C5 1,Bb4 .5,A4 .5,G4 2|A4 1,Bb4 .5,C5 .5,D5 2|C5 .5,Bb4 .5,A4 3|D5 1,E~5 .5,D5 .5,C5 1,Bb4 1|A4 .5,Bb4 .5,A4 .5,G4 .5,F4 2|E~4 .5,F4 .5,G4 1,F4 .5,E~4 .5,C4 1|D4 4','Dm|Gm|Dm|Dm|Gm|Dm|C|Dm')],
hall:[T('House on the Meadow',132,3,
 'F#4 1,A4 2|B4 1,A4 1,F#4 1|G4 1,B4 2|A4 3|D5 2,C#5 1|B4 2,A4 1|G4 1,F#4 1,E4 1|D4 3','D|D|G|D|D|G|A|D',
 'A4 1,D5 1,E5 1|F#5 2,E5 1|D5 1,B4 2|A4 3|G4 1,B4 1,D5 1|C#5 1,A4 2|B4 1,C#5 1,E5 1|D5 3','D|D|G|D|G|A|A|D'),
 T('First Nail, Last Nail',112,4,
 'G4 .5,A4 .5,B4 .5,D5 .5,E5 .5,D5 .5,B4 1|A4 .5,B4 .5,A4 .5,G4 .5,E4 1,D4 1|G4 .5,A4 .5,B4 .5,D5 .5,G5 1,F#5 .5,E5 .5|D5 1,B4 1,A4 2|C5 .5,B4 .5,A4 .5,C5 .5,B4 .5,A4 .5,G4 1|E5 .5,D5 .5,B4 .5,G4 .5,A4 2|G4 .5,A4 .5,B4 .5,D5 .5,E5 .5,D5 .5,B4 .5,A4 .5|G4 2,G4 2','G|Em|G|G D|Am G|Em D|G|G',
 'G5 1,F#5 .5,E5 .5,D5 1,B4 1|C5 .5,D5 .5,E5 .5,C5 .5,D5 2|G5 1,F#5 .5,E5 .5,D5 .5,E5 .5,D5 .5,B4 .5|A4 1,B4 .5,C5 .5,A4 2|E5 1,C5 1,D5 1,B4 1|C5 .5,B4 .5,A4 .5,G4 .5,F#4 1,A4 1|G4 .5,A4 .5,B4 .5,D5 .5,E5 .5,D5 .5,B4 .5,A4 .5|G4 2,G4 2','G|C G|G|D|C G|Am D|G|G')]};
// who plays when. p: the strings carry the tune, w: the wind or the bow does, d: drum, h: humming, s: strings keep time underneath
const FORM=[['A','ps'],['A','wsd'],['B','wsd'],['B','pwsdh'],['A','wsdh'],['A','ps'],['B','psd'],['B','pwsdh'],['A','pwsdh']];
// how each band sounds. str: [ring in seconds, how fast the brightness goes, softness of the pluck, where it is plucked, cents between paired strings]
const BANDS={
 inn:{str:[2.1,.26,.42,.17,3],body:[[190,4],[420,3],[2600,3]],p:.5,s:.3,w:.085,d:.42,wind:'whistle',up:12,drum:{6:[[0,'dum',1],[2,'tik',.35],[3,'dum',.6],[5,'tik',.45]],3:[[0,'dum',.7],[1,'tik',.25],[2,'tik',.35]]},hand:{6:[[0,-1],[2,1],[3,-2],[5,2]],3:[[0,-1],[1,1],[1.5,2],[2,3],[2.5,2]]}},
 keel:{str:[3.4,.16,.55,.28,2],body:[[150,5],[330,4],[1500,2]],p:.5,s:.3,w:.13,d:.7,hum:.085,wind:'bow',drone:.05,up:0,drum:{4:[[0,'boom',1],[1.5,'boom',.45],[2,'boom',.8],[3,'tik',.4],[3.5,'tik',.3]]},hand:{4:[[0,-1],[.5,1],[1,2],[1.5,1],[2,3],[2.5,1],[3,2],[3.5,1]]}},
 tea:{str:[1.5,.34,.3,.12,5],body:[[120,6],[260,4],[900,3]],p:.62,s:.32,w:.12,d:.5,wind:'reed',up:0,trem:1,drum:{100:[[0,'doum',1],[.5,'tek',.7],[1.5,'tek',.75],[2,'doum',.9],[3,'tek',.7],[.25,'ka',.2],[1,'ka',.25],[2.5,'ka',.28],[3.5,'ka',.35],[3.75,'ka',.2]],80:[[0,'doum',1],[1.5,'tek',.6],[2,'ka',.2],[2.5,'doum',.55],[3,'tek',.65],[3.5,'ka',.3]]},hand:{4:[[0,-1],[1.5,-1],[2,-1],[3,0]]}},
 hall:{str:[2.4,.24,.4,.2,3],body:[[180,4],[400,3],[2300,3]],p:.46,s:.3,w:.12,d:.36,wind:'fiddle',up:0,drum:{3:[[0,'dum',.8],[1,'tik',.3],[2,'tik',.35]],4:[[0,'dum',.9],[1,'tik',.35],[1.5,'tik',.2],[2,'dum',.6],[3,'tik',.4],[3.5,'tik',.25]]},hand:{3:[[0,-1],[1,9],[2,9]],4:[[0,-1],[1,9],[2,-2],[3,9]]}}};
return function(ac){
 const sr=ac.sampleRate,G=(v=1)=>{const g=ac.createGain();g.gain.value=v;return g},F=(t,f,q=.7,g=0)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.gain.value=g;return b},P=v=>{const p=ac.createStereoPanner();p.pan.value=v;return p},chain=(...a)=>a.reduce((x,y)=>(x.connect(y),y));
 const buf=(l,f)=>{const n=sr*l|0,b=ac.createBuffer(1,n,sr);f(b.getChannelData(0),n);return b};
 // everything goes through one wall: open when you are in the room, thick when you are upstairs
 const out=G(0),wall=F('lowpass',14000,.3),near=G(1),comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;comp.attack.value=.01;comp.release.value=.25;chain(wall,near,comp,out,ac.destination);
 // a low wooden room full of people: short, and duller as it fades
 const room=ac.createConvolver();{const n=sr*1.1|0,b=ac.createBuffer(2,n,sr);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0;for(let i=0;i<n;i++){const t=i/sr;l+=((R()*2-1)-l)*(.12+.5*Math.exp(-t*7));d[i]=l*Math.exp(-t*5.2)*Math.min(1,t/.008)}}room.buffer=b}chain(room,G(.5),wall);
 const hiss=buf(2,(d,n)=>{for(let i=0;i<n;i++)d[i]=R()*2-1});

 // ---- plucked strings: a burst of noise going round and round a string, losing its brightness as it goes. Worked out once for each note and kept
 const kept=new Map();
 function string(k,n){const key=k+n;if(kept.has(key))return kept.get(key);const[ring,dull,soft,where,cents]=BANDS[k].str,f0=hz(n),len=Math.min(3.2,ring*1.25);
  const b=buf(len,(out,N)=>{for(const c of[-cents/2,cents/2]){const f=f0*2**(c/1200),per=sr/f,b=dull,L=Math.floor(per-b-.1),fr=per-b-L,C=(1-fr)/(1+fr),loss=10**(-3/(f*ring*(220/f)**.45)),y=new Float32Array(N+1);
    const e=new Float32Array(L);let l=0,mean=0;for(let i=0;i<L;i++){l+=((R()*2-1)-l)*(1-soft);e[i]=l;mean+=l/L}const hit=Math.max(1,Math.round(L*where));let ax=0,ay=0;
    for(let i=0;i<N;i++){let x=0;if(i<L)x=e[i]-mean-(i>=hit?e[i-hit]-mean:0);else if(i<L+hit)x=-(e[i-hit]-mean);const a=i>=L?y[i-L]:0,z=i>L?y[i-L-1]:0,v=loss*((1-b)*a+b*z),w=C*v+ax-C*ay;ax=v;ay=w;y[i]=x+w}
    const late=c>0?sr*.004|0:0;for(let i=late;i<N;i++)out[i]+=y[i-late]}
   let top=0;for(let i=0;i<N;i++)top=Math.max(top,Math.abs(out[i]));for(let i=0;i<N;i++)out[i]*=.8/top*Math.min(1,(N-i)/(sr*.15))});kept.set(key,b);return b}
 // ---- drums
 const skin=(l,f,drop,fall,over,noise,nf)=>buf(l,(d,n)=>{let a=0,q=0;for(let i=0;i<n;i++){const t=i/sr;a+=2*Math.PI*(f+drop*Math.exp(-t*28))/sr;const w=R()*2-1;q+=(w-q)*nf;d[i]=(Math.sin(a)*Math.exp(-t*fall)+over*Math.sin(a*1.59)*Math.exp(-t*fall*1.9)+over*.6*Math.sin(a*2.14)*Math.exp(-t*fall*2.6)+noise*q*Math.exp(-t*60))*Math.min(1,t/.0015)*Math.min(1,(n-i)/400)*.6}});
 const slap=(l,f,fall,ring)=>buf(l,(d,n)=>{let h=0,p=0;for(let i=0;i<n;i++){const t=i/sr,w=R()*2-1;h=.82*(h+w-p);p=w;d[i]=(h*.4*Math.exp(-t*fall)+ring*(Math.sin(6.283*f*t)+.7*Math.sin(6.283*f*1.52*t)+.4*Math.sin(6.283*f*2.31*t))*Math.exp(-t*fall*.6))*Math.min(1,t/.0008)}});
 const DRUM={dum:()=>skin(.6,92,50,9,.3,.5,.3),tik:()=>slap(.16,330,60,.16),boom:()=>skin(1.1,58,46,5,.34,.7,.12),doum:()=>skin(.55,104,60,9.5,.22,.4,.3),tek:()=>slap(.22,520,38,.3),ka:()=>slap(.14,610,62,.2)},drum=k=>{if(!kept.has(k))kept.set(k,DRUM[k]());return kept.get(k)};
 const shot=(b,to,t,v)=>{const s=ac.createBufferSource(),g=G(v);s.buffer=b;s.connect(g).connect(to);s.start(t);return s};

 // ---- everything that sings: whistle, reed flute, fiddle, bowed lyre, voices. A few plain waves, bent into one another, with breath or rosin on top
 const wave=l=>ac.createPeriodicWave(new Float32Array(l.length+1),Float32Array.from([0,...l]));
 const SING={whistle:{w:[1,.32,.12,.05,.02],air:.05,a:.022,r:.05,vib:14,vf:5.6,after:.22,slide:.012,top:6500,grace:2},
  reed:{w:[1,.55,.5,.16,.14,.05,.03],air:.17,a:.06,r:.1,vib:24,vf:5.1,after:.25,slide:.055,top:3200,grace:1},
  fiddle:{w:[1,.72,.6,.5,.38,.34,.22,.2,.14,.12,.08,.07,.05,.04],air:.035,a:.045,r:.07,vib:15,vf:5.7,after:.2,slide:.02,top:5200,two:4,peaks:[[460,5],[1150,4],[2900,5]]},
  bow:{w:[1,.9,.75,.7,.5,.52,.4,.36,.3,.26,.22,.2,.17,.15,.12,.1,.08,.06],air:.1,a:.07,r:.1,vib:7,vf:4.6,after:.4,slide:.03,top:3000,two:9,peaks:[[300,6],[780,5],[1700,3]]},
  hum:{w:[1,.8,.62,.48,.38,.3,.24,.19,.15,.12,.1,.08],air:.02,a:.16,r:.22,vib:16,vf:4.9,after:.3,slide:.06,top:1500,two:13,peaks:[[420,9],[760,8],[2300,-8]]}};
 const waves={};
 // t: when, n: note, l: seconds held, v: loudness, was: the note before, if it runs on from that
 function sing(k,to,t,n,l,v,was){const o=SING[k],f=hz(n),end=t+l,g=G(0),top=F('lowpass',Math.min(9000,o.top+f*1.5),.5),stop=end+o.r*6,w=waves[k]=waves[k]||wave(o.w);
  g.gain.setValueAtTime(0,t);g.gain.setTargetAtTime(v,t,o.a);g.gain.setTargetAtTime(v*.82,t+o.a*4,.3);g.gain.setTargetAtTime(0,end,o.r);
  const vib=ac.createOscillator(),vg=G(0);vib.frequency.value=o.vf*(.95+R()*.1);if(l>o.after+.1)vg.gain.setTargetAtTime(o.vib,t+o.after,.18);vib.connect(vg);vib.start(t);vib.stop(stop);
  for(const c of o.two?[-o.two/2,o.two/2]:[0]){const s=ac.createOscillator(),q=G(o.two?.6:1);s.setPeriodicWave(w);s.detune.value=c+(R()-.5)*4;vg.connect(s.detune);
   if(was&&was!==n){s.frequency.setValueAtTime(hz(was),t);s.frequency.setTargetAtTime(f,t,o.slide)}else if(o.grace&&l>.3&&R()<.6){s.frequency.setValueAtTime(hz(n+o.grace),t);s.frequency.setValueAtTime(f,t+.055)}else{s.frequency.setValueAtTime(f*.985,t);s.frequency.setTargetAtTime(f,t,o.slide)}s.connect(q).connect(top);s.start(t);s.stop(stop)}
  if(o.air){const s=ac.createBufferSource(),b=F('bandpass',Math.min(7000,f*2.2),1.1);s.buffer=hiss;s.loop=true;chain(s,b,G(o.air*3),top);s.start(t,R());s.stop(stop)}
  let e=top;for(const[a,d]of o.peaks||[])e=chain(e,F('peaking',a,1.3,d));chain(e,g,to)}

 // ---- one band playing. It gets its own desk, so that leaving can fade it out without touching the next one
 function band(k,which){const o=BANDS[k],desk=G(1),wet=G(1),X={};desk.connect(wall);desk.connect(wet).connect(room);
  const at=(p,v)=>{const g=G(v);chain(g,P(p),desk);return g};let str=G(1),first=str;for(const[f,g]of o.body)str=chain(str,F('peaking',f,1.1,g));chain(str,F('highpass',60),P(-.22),desk);X.str=first;X.sing=at(.28,1);X.drum=at(.06,o.d);X.hum=at(-.05,1);
  return{k,o,desk,X,i:0,which,t:0,want:need(k,TUNES[k][which])}}
 // every plucked note a tune asks for, so they can be made a few at a time before it starts
 function need(k,u){const o=BANDS[k],l=new Set();for(const e of[...u.A,...u.B_])l.add(e.n+(k==='inn'?0:0));for(const c of[...u.ca,...u.cb].flat())for(const n of[c.r,c.r+7,...c.up])l.add(n);return[...l].filter(n=>!kept.has(k+n))}
 const beats=(o,u)=>o.drum[Math.round(60/u.B)]||o.drum[u.per];
 function bar(c){const{k,o,X}=c,u=TUNES[k][c.which],[part,who]=FORM[c.i>>3],i=c.i&7,B=u.B,L=u.per*B,t=c.t,a=i*u.per,notes=part==='A'?u.A:u.B_,ch=(part==='A'?u.ca:u.cb)[i],has=q=>who.includes(q),late=()=>R()*.012,chord=b=>ch[b>=u.per/2&&ch[1]?1:0],full=c.i>=56;
  // the strings pick the chords: below 0 is the low string, 9 is all of them brushed
  if(has('s')||has('p'))for(const[b,q]of o.hand[u.per]){const h=chord(b),w=t+b*B+late(),v=o.s*(b?.7+R()*.2:1)*(has('w')?1.1:.8);if(q===9)h.up.slice(0,3).forEach((n,j)=>shot(string(k,n),X.str,w+j*.014,v*.6));else shot(string(k,q===-2?h.r+7:q<=0?h.r:h.up[q-1]),X.str,w,v)}
  notes.forEach((e,j)=>{if(e.b<a||e.b>=a+u.per)return;const w=t+(e.b-a)*B,l=e.l*B,loud=(e.b-a)%(u.per===6?3:2)?.82:1,v0=notes[j-1],on=v0&&v0.b+v0.l>=e.b-.01;
   if(has('p')){const v=o.p*loud*(has('w')?.7:1)*(.92+R()*.12);if(o.trem&&e.l>=2){const s=B/4,n=Math.round(e.l*4*.8);for(let q=0;q<n;q++)shot(string(k,e.n),X.str,w+q*s+late()*.5,v*(q?.3+.25*Math.sin(q/n*Math.PI)+(q&1?0:.08):1))}else{shot(string(k,e.n),X.str,w+late()*.6,v);if(o.trem&&e.l>=1&&R()<.35)shot(string(k,e.n),X.str,w+l*.5,v*.55)}}
   if(has('w'))sing(o.wind,X.sing,w+.004+late()*.6,e.n+(o.wind==='whistle'?o.up:0),l*(notes[j+1]&&e.l<2?.96:.88),o.w*loud*(has('p')?.9:1),on&&(o.wind==='bow'||R()<.45)?v0.n:0)});
  if(has('d'))for(const[b,q,v]of beats(o,u)){if(q==='ka'&&R()<.2)continue;shot(drum(q),X.drum,t+b*B+late()*.6,v*(.88+R()*.2))}
  // the long note under a northern tune, and the men who join in
  if(o.drone&&!(c.i&1))for(const n of[38,45])sing('bow',X.hum,t+(c.i?0:.05),n,L*2*.99,o.drone*(n===38?1.1:.8));
  if(o.hum&&has('h')){const h=ch[0];for(const n of[h.r,h.r+7,h.r+12])sing('hum',X.hum,t+late(),n,L*.93,o.hum*(n===h.r?1:.7)*(full?1.1:1))}
  c.t+=L;c.i++;
  // the end of a tune: one last chord, a breath, and the other one
  if(c.i>=FORM.length*8){const h=(part==='A'?u.ca:u.cb)[7][0];[h.r,h.r+7,...h.up.slice(1,3)].forEach((n,j)=>shot(string(k,n),X.str,c.t+j*.03,o.p*.7));if(has('d'))shot(drum(beats(o,u)[0][1]),X.drum,c.t,.7);c.t+=4.5;c.i=0;c.which=1-c.which;c.want=need(k,TUNES[k][c.which])}}
 let cur=null,up=null;const next={};
 const api={get on(){return cur?cur.k:''},get tune(){return cur?TUNES[cur.k][cur.which].name:''},places:Object.keys(TUNES),
  play(k,upstairs=false){const n=ac.currentTime;if(up!==!!upstairs){up=!!upstairs;wall.frequency.setTargetAtTime(up?420:14000,n,.12);near.gain.setTargetAtTime(up?.6:1,n,.12)}
   if((cur?cur.k:'')===k)return false;if(cur){const d=cur.desk;d.gain.setValueAtTime(1,n);d.gain.linearRampToValueAtTime(0,n+.7);setTimeout(()=>d.disconnect(),5000);next[cur.k]=1-cur.which}
   cur=TUNES[k]?band(k,next[k]||0):null;return true},
  // called every frame. The strings are made first, for a few thousandths of a second at a time, and then the tune begins
  tick(ahead=1.2,ms=5){if(!cur)return;const n=ac.currentTime;if(cur.want.length){const s=performance.now();while(cur.want.length&&performance.now()-s<ms)string(cur.k,cur.want.pop());if(cur.want.length&&!cur.t)return}
   if(cur.t<n-.05||!cur.t)cur.t=n+.12;while(cur.t<n+ahead)bar(cur)},
  level(v,s=.4){const g=out.gain,n=ac.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(v,n+s)},
  sums:()=>Object.fromEntries(Object.entries(TUNES).map(([k,l])=>[k,l.map(u=>[u.A,u.B_].map(t=>t[t.length-1].b+t[t.length-1].l===u.per*8||[t[t.length-1].b+t[t.length-1].l,u.per*8]).concat(u.ca.length,u.cb.length))]))};
 return api}})();
