// The score, played live by the browser: no sound files. The tune is original.
// The sound: one small early 80s mono synth recorded over itself in loops, as a player would do alone at night,
// then the tape slowed down. The synth is close and buzzing; a big room rings quietly behind it. Notes slide into one another and waver as they are held.
const Music=(()=>{
const D=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'],m=n=>{const[,a,o]=/^([A-G][#b]?)(\d)$/.exec(n);return D.indexOf(a)+12*(+o+1)},hz=n=>440*2**((n-69)/12);
// a tune is written as "note beats", with - for a rest
const tune=s=>{let b=0;return s.split(',').map(x=>{const[n,l]=x.trim().split(' '),e={b,n:n==='-'?0:m(n),l:+l};b+=+l;return e}).filter(e=>e.n)};
const BPM=76,BAR=4,B=60/BPM;
// each chord: bass | the four notes the loop climbs | the three held voices
const chords=s=>s.split('/').map(c=>{const[b,l,p]=c.trim().split('|').map(x=>x.trim().split(' ').map(m));return{b:b[0],l,p}});
const PARTS={
 a:chords(`D2|D3 A3 E4 F4|F3 A3 E4 / C2|D3 A3 C4 F4|F3 A3 D4 / Bb1|D3 F3 A3 D4|F3 A3 D4 / G1|D3 G3 A3 Bb3|D3 Bb3 F4 / F2|C3 A3 D4 F4|F3 A3 D4 / C2|C3 G3 D4 E4|E3 G3 D4 / Bb1|D3 F3 A3 C4|D3 A3 C4 / A1|E3 A3 B3 E4|E3 A3 C#4`),
 b:chords(`G1|D3 Bb3 D4 A4|F3 Bb3 D4 / A1|E3 G3 C4 E4|E3 G3 C4 / Bb1|F3 A3 D4 F4|F3 A3 D4 / C2|E3 G3 C4 G4|E3 G3 D4 / F2|F3 C4 G4 A4|F3 A3 C4 / E2|E3 A3 C4 G4|E3 A3 C4 / Bb1|D3 F3 C4 D4|D3 F3 C4 / A1|E3 A3 D4 E4|E3 A3 C#4`)};
const TUNES={
 a:tune('E5 2.5,D5 .5,A4 1,C5 3,A4 .5,C5 .5,D5 1.5,C5 .5,A4 2,Bb4 1,A4 1,F4 2,A4 2,D5 1,E5 1,G5 3,E5 1,F5 1.5,D5 .5,A4 2,D5 2,C#5 2'),
 b:tune('Bb4 1,D5 1,A5 2,G5 1,E5 1,C5 2,F5 2,E5 .5,D5 1.5,E5 1,G5 1,C5 2,A5 3,G5 1,E5 2,C5 1,D5 1,C5 1,F4 1,A4 2,E5 2,C#5 1,A4 1'),
 low:tune('- 4,A4 3,F4 1,D4 4,- 2,G4 1,A4 1,F4 4,- 2,E4 2,D4 3,C4 1,E4 4')};
// the order things come round in: [chords, tune, is the second voice singing too]
const FORM=[['a',''],['a','a'],['b','b'],['a','a',1],['a','low'],['b','b',1],['a','low'],['b','']];
// how the same music sits in each place. Loops never stop, so walking from town to forest is one piece of music
const MOODS={village:{bass:1,loop:1,high:.8,held:1,lead:1,open:1,room:1},dawn:{bass:.9,loop:1.1,high:1.1,held:.9,lead:1,open:1.4,room:.95},wilds:{bass:.85,loop:.6,high:.35,held:1.25,lead:.72,open:.72,room:1.3}};
const STEP=[0,1,2,3,2,1,3,2];
return function(ac){
 const G=(v=1)=>{const g=ac.createGain();g.gain.value=v;return g},F=(t,f,q=.5)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b},lfo=(f,d,to,type='sine')=>{const o=ac.createOscillator(),g=G(d);o.type=type;o.frequency.value=f;o.connect(g).connect(to);o.start();return g};
 const chain=(...a)=>a.reduce((x,y)=>(x.connect(y),y));
 const out=G(.0001),comp=ac.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.attack.value=.02;comp.release.value=.4;chain(out,comp,ac.destination);
 // slowed tape: soft edges, no top end, a long lazy drift in pitch, a breath of hiss
 const warm=ac.createWaveShaper(),cv=new Float32Array(2049);for(let i=0;i<2049;i++){const x=i/1024-1;cv[i]=Math.tanh(x*1.7)/1.7}warm.curve=cv;const tape=ac.createDelay(.2);tape.delayTime.value=.04;lfo(.23,.003,tape.delayTime);lfo(.61,.0008,tape.delayTime);lfo(4.7,.00005,tape.delayTime);
 const mix=G(1.12),top=F('lowpass',7200,.4),air=F('highshelf',2200);air.gain.value=0;chain(mix,warm,F('highpass',34),air,top,tape);const dry=G(1.05);chain(tape,dry,out);
 // the room: seven seconds, getting darker as it fades, different in each ear
 const room=ac.createConvolver(),wet=G(.34);{const n=ac.sampleRate*7|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);let l=0,q=0;for(let i=0;i<n;i++){const t=i/ac.sampleRate,a=.42*Math.exp(-t*.9)+.035;l+=((Math.random()*2-1)-l)*a;q+=(l-q)*(a+.25);d[i]=q*Math.exp(-t*1.15)*Math.min(1,t/.09)*(1-i/n)}}room.buffer=b}
 const pre=ac.createDelay(.2);pre.delayTime.value=.055;chain(tape,pre,room,wet,out);
 // an echo a beat and a half behind, that feeds itself and the room
 const send=G(1),echo=ac.createDelay(3),back=G(.3),ef=F('lowpass',1500),ep=ac.createStereoPanner?ac.createStereoPanner():G();echo.delayTime.value=B*1.5;lfo(.31,.003,echo.delayTime);chain(send,echo,ef,back,echo);chain(ef,ep,mix);if(ep.pan)lfo(.11,.6,ep.pan);
 {const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;chain(s,F('bandpass',2400,.4),G(.0035),out);s.start()}
 // ---- the synth. One voice only, as on the real thing: a saw squared off into a pulse whose width drifts, into a steep dark filter
 const edge=ac.createWaveShaper(),ec=new Float32Array(4096);for(let i=0;i<4096;i++)ec[i]=Math.tanh((i/2047.5-1)*2*22);
 function synth(o){const s=ac.createOscillator(),w=ac.createWaveShaper(),half=G(.5),width=ac.createConstantSource(),saw=G(o.saw||0),sub=ac.createOscillator(),sg=G(o.sub||0),f1=F('lowpass',400,o.q||1),f2=F('lowpass',400,.6),amp=G(0),lvl=G(o.v),vib=ac.createOscillator(),vg=G(0),pan=ac.createStereoPanner?ac.createStereoPanner():G();
  s.type='sawtooth';sub.type='square';w.curve=ec;w.oversample='4x';width.offset.value=o.w??.12;lfo(o.pwm||.37,o.pd??.14,width.offset);chain(s,half,w);width.connect(w);const body=G(o.pulse??.5);chain(w,body,f1);chain(s,saw,f1);chain(sub,sg,f1);chain(f1,f2,amp,lvl,pan,mix);if(pan.pan)pan.pan.value=o.pan||0;if(o.echo){const e=G(o.echo);chain(lvl,e,send)}
  vib.frequency.value=o.vf||4.3;chain(vib,vg);vg.connect(s.detune);vg.connect(sub.detune);s.detune.value=sub.detune.value=o.det||0;for(const x of[s,sub,vib,width])x.start();let prev=0;
  // t: when, n: note, l: seconds held, k: loudness
  return{lvl,note(t,n,l,k=1,open=1){const f=hz(n),g=o.glide||.001,join=o.legato&&prev>t-.06;for(const[x,mu]of[[s,1],[sub,.5]])x.frequency.setTargetAtTime(f*mu,t,g);const c=Math.min(9000,(o.f+f*(o.track||1))*open),pk=c*(1+(o.env||0)*(join?.45:1));for(const x of[f1,f2]){x.frequency.setTargetAtTime(pk,t,o.a*.7+.004);x.frequency.setTargetAtTime(c,t+o.a*2+.03,o.d||.4)}
   amp.gain.setTargetAtTime(k,t,join?.08:o.a);if(o.pluck)amp.gain.setTargetAtTime(0,t+o.a*3+.02,o.pluck);else amp.gain.setTargetAtTime(0,t+l,o.r);if(o.vib){vg.gain.setTargetAtTime(o.vib*.12,t,.05);vg.gain.setTargetAtTime(o.vib,t+Math.min(.45,l*.4),.35)}prev=t+l}}}
 const V={
  bass:synth({v:.13,sub:.42,pulse:.35,f:90,track:2.2,env:.5,a:.05,r:.5,glide:.05,q:.8,w:.05,legato:1}),
  loop:synth({v:.21,saw:.2,f:320,track:2.3,env:2.2,a:.008,d:.2,pluck:.34,glide:.018,q:3.4,echo:.16,pan:-.28,pwm:.21,pd:.22,det:-4}),
  high:synth({v:.06,f:300,track:1.3,env:1.6,a:.01,d:.2,pluck:.42,glide:.02,q:2.4,echo:.4,pan:.42,pwm:.4,det:5}),
  lead:synth({v:.36,saw:.36,pulse:.5,sub:.16,f:900,track:2.6,env:.9,a:.05,d:.7,r:.32,glide:.052,q:2.1,vib:17,vf:4.2,echo:.24,legato:1,w:.22,pwm:.29,pd:.2}),
  second:synth({v:.15,saw:.26,f:520,track:2.1,env:.4,a:.12,d:.7,r:.5,glide:.08,q:1.4,vib:13,vf:3.8,echo:.22,legato:1,pan:.3,det:7}),
  held:[-.55,.1,.55].map((p,i)=>synth({v:.085,saw:.26,f:330,track:1.6,env:.35,a:.7,d:1.6,r:1.1,glide:.16,q:1.2,vib:5,vf:.9+i*.17,legato:1,pan:p,pwm:.13+i*.05,pd:.26,det:(i-1)*7}))};
 let cur=null;const api={mood:'',moods:Object.keys(MOODS)};
 function bar(c){const o=MOODS[api.mood],[part,song,two]=FORM[(c.i>>3)%FORM.length],i=c.i&7,k=PARTS[part][i],t=c.t,L=BAR*B,open=o.open*(.86+.2*Math.sin(c.i*.39));
  V.bass.note(t,k.b,L*.98,o.bass,o.open);k.p.forEach((n,j)=>V.held[j].note(t+j*.03,n,L*1.01,o.held,open));
  if(c.i>1)for(let j=0;j<8;j++){const n=k.l[STEP[j]];V.loop.note(t+j*B/2+Math.random()*.011,n+(j===6&&i%2?12:0),B*.4,o.loop*(j%4===0?1:.68+Math.random()*.14),open)}
  if(c.i>5&&o.high)for(const[b,q]of[[.5,3],[2,2],[3.5,1]])V.high.note(t+b*B,k.l[q]+12,B*.5,o.high*(.8+Math.random()*.25),open);
  const T=TUNES[song]||[],at=i*BAR;T.forEach((e,j)=>{if(e.b<at||e.b>=at+BAR)return;const w=t+(e.b-at)*B+.012;V.lead.note(w,e.n,e.l*B*(T[j+1]?1.02:.9),o.lead*(song==='low'?1.1:1),open);if(two){const p=k.p.slice().reverse().find(x=>x+12<e.n-2&&x+12>e.n-10)??k.p[1];V.second.note(w+.05,p+12,e.l*B,o.lead,open)}});
  c.t+=L;c.i++}
 Object.assign(api,{
  // walking somewhere else changes who plays and how loudly, never the beat
  play(k){if(api.mood===k||!MOODS[k])return;api.mood=k;const n=ac.currentTime;wet.gain.setTargetAtTime(MOODS[k].room*.34,n,1.5);top.frequency.setTargetAtTime(7200*(.6+.4*MOODS[k].open),n,1.5);if(!cur)cur={i:0,t:n+.15};api.tick()},
  tick(ahead=1.2){if(!cur)return;if(cur.t<ac.currentTime-.05)cur.t=ac.currentTime+.05;while(cur.t<ac.currentTime+ahead)bar(cur)},
  level(v,s=.4){const g=out.gain,n=ac.currentTime;g.cancelScheduledValues(n);g.setValueAtTime(g.value,n);g.linearRampToValueAtTime(Math.max(.0001,v),n+s)},
  sums:()=>Object.fromEntries(Object.entries(TUNES).map(([k,t])=>[k,Math.max(...t.map(e=>e.b+e.l))]))});return api}})();
