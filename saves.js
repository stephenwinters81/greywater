// Saved games. The game you are playing saves itself all the time, and you can keep up to twelve more under names of their own.
// They live in this browser, and in your own private part of the page's database too, so they are there on your other devices.
// h: state(), start(d), playing(), panel(title, text, rows), close(), log(a, b), where(d), menu()
const Saves=h=>{
const KEY='last-beacon-save',AT='last-beacon-at',LIST='last-beacon-saves',DEV='last-beacon-device',MOST=12,$=q=>document.querySelector(q);
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),clean=t=>String(t??'').replace(/[<>&"\u0000-\u001f]/g,'').replace(/\s+/g,' ').trim().slice(0,32);
let blocked=false;const read=(k,or)=>{try{const v=localStorage.getItem(k);return v===null?or:JSON.parse(v)}catch{return or}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));blocked=false;return true}catch{blocked=true;return false}};
let dev=read(DEV,'');if(!dev){dev=id();put(DEV,dev)}
// auto: the game that saves itself. list: the kept ones, newest first. A deleted one leaves a small note, so it is deleted everywhere
let told=0,auto=read(KEY,null),autoAt=+read(AT,0)||(auto?1:0),list=[];const good=e=>e&&typeof e==='object'&&typeof e.id==='string'&&(e.gone||e.data&&typeof e.data==='object');
{const l=read(LIST,[]);if(Array.isArray(l))list=l.filter(good)}
const kept=()=>list.filter(e=>!e.gone).sort((a,b)=>b.at-a.at),keepList=()=>put(LIST,list);

// ---- the account's copy
let col=null,sky=window.claude&&window.claude.use?'wait':'off',busy=false,timer=0,sent=0;const queue=new Map();
const wire=e=>e.gone?{id:e.id,gone:1,at:e.at}:{id:e.id,name:e.name,at:e.at,left:e.left?1:0,data:JSON.stringify(e.data)};
function send(k,make){queue.set(k,make);pump()}
async function pump(){if(busy||!col||!queue.size)return;busy=true;const[k,make]=queue.entries().next().value;queue.delete(k);
 try{await col.doc(k).set(make());sky='on'}catch(e){const c=e&&e.code;if(c==='unavailable'||c==='resource_exhausted'){if(!queue.has(k))queue.set(k,make);setTimeout(()=>{busy=false;pump()},15000+Math.random()*10000);return}
  // this viewer may not write here, or the store is gone: the browser's copy carries on alone
  col=null;sky='off';queue.clear()}busy=false;pump()}
const sendAuto=()=>{if(!col||!auto)return;const wait=30000-(Date.now()-sent);clearTimeout(timer);if(wait>0){timer=setTimeout(sendAuto,wait);return}sent=Date.now();send('auto',()=>({id:'auto',at:autoAt,dev,data:JSON.stringify(auto)}))};
const same=(a,b)=>!!a&&!!b&&!!a.gid&&a.gid===b.gid;
async function reach(){if(sky==='off')return;try{const[db,user]=await Promise.all([window.claude.use('db'),window.claude.use('user')]),me=db&&user&&await user.id();if(!me)throw 0;const c=db.collection('data/users/'+me),got=await c.get();let mine=null;const there=new Map();
  for(const d of got.docs){const v=d.data();if(!v||typeof v.at!=='number')continue;try{const e={id:d.id,name:clean(v.name),at:v.at,left:v.left?1:0,data:v.gone?undefined:JSON.parse(v.data)};if(v.gone)e.gone=1;if(!good(e))continue;if(d.id==='auto')mine={...e,dev:v.dev};else there.set(d.id,e)}catch{}}
  for(const[k,e]of there){const i=list.findIndex(q=>q.id===k);if(i<0)list.push(e);else if(e.at>list[i].at)list[i]=e}
  col=c;sky='on';for(const e of list){const t=there.get(e.id);if(!t||t.at<e.at)send(e.id,()=>wire(e))}
  // the last game played on another device
  if(mine&&mine.dev!==dev&&mine.at>autoAt){if(h.playing()){if(mine.at>told){told=mine.at;stash(mine.data,mine.at,'From your other device');h.log('A newer game from your other device is in your saved games.','b')}}
   else{if(auto&&!same(auto,mine.data))stash(auto,autoAt,'From this device');auto=mine.data;autoAt=mine.at;put(KEY,auto);put(AT,autoAt)}}
  else if(auto)sendAuto();keepList()}catch{col=null;sky='off'}
 if(!h.playing())h.menu();else if(open)show()}

// ---- keeping and fetching
// true if there is anything in a game worth keeping
const begun=d=>!!d&&(Object.values(d.xp||{}).some(n=>n>0)||(d.bag||[]).length!==1||d.bag[0][1]!==4);
function add(e){list=list.filter(q=>q.id!==e.id);list.push(e);const l=kept();for(let i=l.length-1,n=l.length;i>=0&&n>MOST;i--)if(l[i].left&&l[i]!==e){drop(l[i].id);n--}keepList();send(e.id,()=>wire(e))}
function drop(k){const e={id:k,gone:1,at:Date.now()};list=list.filter(q=>q.id!==k);list.push(e);keepList();send(k,()=>wire(e))}
// a game about to be put aside is kept by itself, one for each game
function stash(d,at,name='Where you left off'){if(!begun(d))return;const was=list.find(q=>q.left&&!q.gone&&same(q.data,d)&&q.name===name);add({id:was?was.id:id(),name,at:Math.max(at,was?was.at+1:0),left:1,data:JSON.parse(JSON.stringify(d))})}
function auto_(d){auto=d;autoAt=Date.now();put(KEY,d);put(AT,autoAt);sendAuto()}
function keep(name,over){const d=JSON.parse(JSON.stringify(h.state()));if(!over&&kept().filter(e=>!e.left).length>=MOST)return false;add({id:over||id(),name:clean(name)||h.where(d),at:Date.now(),left:0,data:d});return true}
function fetch(k){const e=list.find(q=>q.id===k);if(!e||e.gone)return;aside();h.start(JSON.parse(JSON.stringify(e.data)));h.log(`Loaded: ${e.name}.`,'g')}
// what you were playing goes to one side before another game begins
function aside(){const d=h.playing()?JSON.parse(JSON.stringify(h.state())):auto;if(d)stash(d,h.playing()?Date.now():autoAt)}

// ---- the list itself, used in the game and on the first screen
const when=t=>t<1e6?'':new Date(t).toLocaleString('en-AU',{weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}),coins=d=>((d.bag||[]).find(b=>b[0]==='coins')||[0,0])[1];
const about=(d,t)=>[when(t),h.where(d),`${(+coins(d)||0).toLocaleString('en-AU')} coins`].filter(Boolean).join(', ');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e},btn=(x,go,label)=>{const b=el('button','',x);b.type='button';b.onclick=go;if(label)b.setAttribute('aria-label',label);return b};
let open=false;
function rows(again){const play=h.playing(),out=[];
 if(play){const f=el('form','keep'),i=el('input');i.id='savename';i.maxLength=32;i.autocomplete='off';i.placeholder='Name this save';i.setAttribute('aria-label','Name for this save');i.onkeydown=e=>e.stopPropagation();f.append(i,el('button','','Save game'));f.onsubmit=e=>{e.preventDefault();const ok=keep(i.value);again(ok?blocked&&sky!=='on'?'This browser will not keep saves, and your account cannot be reached.':'Saved.':`You have ${MOST} saves. Delete one, or save over one.`)};out.push(f)}
 for(const e of kept()){const r=el('div','save'),t=el('div');t.append(el('b','',e.name),el('span','',about(e.data,e.at)));r.append(t);const load=btn('Load',()=>fetch(e.id),`Load ${e.name}`);r.append(load);
  if(play){const o=btn('Save over',()=>{if(o.dataset.sure){keep(e.left?'':e.name,e.id);again('Saved.')}else{o.dataset.sure=1;o.textContent='Replace it?'}},`Save over ${e.name}`);r.append(o)}
  const d=btn('Delete',()=>{if(d.dataset.sure){drop(e.id);again('Deleted.')}else{d.dataset.sure=1;d.textContent='Delete it?'}},`Delete ${e.name}`);r.append(d);out.push(r)}
 if(!kept().length)out.push(el('p','none',play?'Nothing kept yet. Give this moment a name and save it.':'No saved games yet.'));return out}
const note=()=>sky==='on'?'Your game also saves by itself as you play. All of this is in your account, so it follows you to your other devices.':sky==='wait'?'Your game also saves by itself as you play. Looking for saves in your account.':blocked?'This browser is not letting the game save. Try it in another browser.':'Your game also saves by itself as you play. These saves are in this browser only.';
function show(say=''){h.panel('Saved games',(say?say+' ':'')+note(),[]);open=true;$('#rows').replaceChildren(...rows(show))}
function first(box,back,say=''){const p=el('p','',(say?say+' ':'')+note()),l=el('div','saves');p.style.cssText='font-size:17px;flex:1 1 100%;margin:0';l.append(...rows(s=>first(box,back,s)));const b=el('button','big','Back');b.onclick=back;box.replaceChildren(p,l,b)}
const css=el('style');css.textContent='.save{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:9px 0;border-bottom:1px solid #333c3e}.save>div{flex:1 1 190px}.save b{display:block}.save span{color:var(--dim);font-size:16px}.save button,.keep button{background:#333c3b;border:1px solid var(--rim);padding:7px 12px;min-height:40px}.save button:hover,.keep button:hover{background:#4a4030;border-color:var(--ember)}.save button[data-sure]{background:#7a2f2a;border-color:#c8503c}.keep{display:flex;gap:6px;margin:0 0 8px}.keep input{flex:1;min-width:0;background:#0d1112;color:inherit;border:1px solid var(--rim);padding:9px 12px;font:inherit;font-size:17px;user-select:text;-webkit-user-select:text}.keep input:focus{outline:2px solid var(--ember)}.none{margin:10px 0}#start .saves{max-height:38vh;overflow-y:auto;touch-action:pan-y;flex:1 1 100%;background:#12161899;padding:0 12px;margin:0 0 12px}';document.head.append(css);
setTimeout(reach,0);
return{get auto(){return auto},get at(){return autoAt},kept,save:auto_,keep,fetch,drop,aside,stash,show,first,about,reach,shut(){open=false},id,get sky(){return sky},get sending(){return queue.size||busy}}};
