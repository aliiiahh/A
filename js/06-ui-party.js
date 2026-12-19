"use strict";
/* ===== UI + PARTY (room presence; host is authoritative) ===== */
const N={used:new Set(),cats:[],room:null,host:false,code:"",key:"",tm:0,deck:[],gl:null,adv:0,plan:null};
function show(n){Eng.stop();if(n!==4&&curV3){curV3.dispose();curV3=null;stageTok++}clearTimeout(N.tm);document.querySelectorAll(".scr:not(.tab)").forEach(s=>s.classList.toggle("on",s.id==="s"+n));window.scrollTo(0,0)}
function fill(el,arr,f){el.textContent="";arr.forEach((x,i)=>{const d=document.createElement("div");f(d,x,i);el.appendChild(d)})}
function stub(){let p={},hs=[];return{presence(x){p=Object.assign({},p);for(const k in x){if(x[k]===null)delete p[k];else p[k]=x[k]}hs.forEach(h=>h());return Promise.resolve()},peers:()=>[{peer:"me",isMe:true,kind:"viewer",presence:p}],onPeers(h){hs.push(h);return()=>{}}}}
const peers=()=>N.room.peers().filter(p=>p.kind==="viewer"&&p.presence&&p.presence.n&&!p.presence.tv);
const me=()=>N.room.peers().find(p=>p.isMe);
const subs=(g,ps)=>ps.filter(p=>p.presence.s&&p.presence.s.r===g.r);
const itemsOf=s=>(s.i||[]).map(i=>getItem(i)).filter(Boolean);
const PC={};function planFor(g,p){const s=p.presence.s,k=g.r+"|"+p.peer+"|"+(s.t||"")+"|"+(s.i||[]).join()+"|"+(s.p?1:0);if(PC[k])return PC[k];
 let v=s.p&&AI.validate(dec(s.p));if(v&&AI.OUT.includes(s.p.o))v.outcome=s.p.o;return PC[k]=v||AI.validate(AI.gen(D.sc[matSc(g)],itemsOf(s),String(s.t||"")))}
function setG(x){N.gl=Object.assign({},N.gl||{},x);Promise.resolve(N.room.presence({g:N.gl})).catch(e=>err("presence: "+e)).then(()=>sync())}
function qr(el,text){try{const q=qrcode(0,"M");q.addData(text);q.make();const n=q.getModuleCount(),z=8,c=el.getContext("2d");el.width=el.height=(n+8)*z;c.fillStyle="#fff";c.fillRect(0,0,el.width,el.height);c.fillStyle="#000";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))c.fillRect((k+4)*z,(r+4)*z,z,z)}catch(e){el.style.display="none"}}
/* the round's 3D scene (packed by the host into g.z once the AI director answered, or the verified bank scene) */
function curZ(){const g=N.lastG;return g&&g.zr===g.r&&g.z?SSPEC.unpack(g.z):null}
function intro(){show(2);const sc=D.sc[G.sc],tok=++stageTok;if(curV3){curV3.dispose();curV3=null}
 V3.load().then(ok=>{if(tok!==stageTok)return;const S=V3.stub(),z=curZ(),v=ok?V3.make(S,{summary:"",props:[],timeline:[]},sc,{intro:1,spec:z}):null;N.zOn=z?N.lastG.z:"";let t=0;
  if(!v){const sk={f:0};Eng.start($("#c1"),dt=>{t+=dt},c=>introDraw(c,t,sc,sk));return}
  curV3=v;const sk={f:0};Eng.start($("#c1"),dt=>{t+=dt;S.t=t;S.mood=t>1.1?"panic":"idle"},c=>{v.draw(c);introOverlay(c,t,sc,sk)})})}
function introOverlay(c,t,sc,sk){
 if(t>1.1){if(!sk.f){sk.f=1;Snd.snap()}const s=Math.min(1,(t-1.1)*6);c.save();c.translate(655,150);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=6;burst(c,0,0,90,t*.4,9);c.fill();c.stroke();txt(c,sc.c,0,0,32,"#d3162b","#fff",126,2);c.restore()}
 const m=lay(c,sc.t,700,2,32,18),ph=Math.max(56,m.Ls.length*m.z*1.3+24);panel(c,400,16+ph/2,732,ph,"rgba(5,5,10,.78)","#1de9ff","#1de9ff");txt(c,sc.t,400,16+ph/2,32,"#fff",null,700,2)}
function toCase(){N.sub=0;{const b=$("#srcb");b.className="srcb local";b.textContent="مشهد محلي"}Snd.pop();G.cont=D.sc[G.sc].k;Case.fresh();$("#plan").value="";gate();$("#insp").textContent=(MD[D.sc[G.sc].mode]||MD.two).hint;show(3);startTimer()}
function startTimer(){clearInterval(N.tk);N.late=0;N.nonce=Math.random().toString(36).slice(2,6);const sc=D.sc[G.sc];if(sc.mode!=="timed")return;let left=TIMED;const b=$("#mbd");
 const tick=()=>{if(!$("#s3").classList.contains("on")||N.sub){clearInterval(N.tk);return}b.textContent="⏱ باقي "+left+" ثانية";b.classList.toggle("hot",left<=8);if(left<=8&&left>0)Snd.pop();
  if(left--<=0){clearInterval(N.tk);N.late=1;if(!G.sel.length){const a=G.lay[Math.random()*G.lay.length|0];if(a)Case.pick(a.it)}if(!planOk())$("#plan").value="ما لحقت أفكّر!";submitPlan(false)}};N.tk=setInterval(tick,1000);tick()}
let stageTok=0;
function stage(){const tok=++stageTok,sc=D.sc[G.sc],S=Stage(N.plan,sc);if(curV3){curV3.dispose();curV3=null}
 const run=v=>{if(tok!==stageTok)return;if(v){curV3=v;Eng.start($("#c2"),dt=>S.update(dt),c=>v.draw(c))}else Eng.start($("#c2"),dt=>S.update(dt),c=>S.draw(c))};
 // real 3D (Three.js voxel scene). If WebGL is unavailable the 2D pixel stage is used so the round is never lost.
 Promise.resolve().then(()=>V3.load()).then(ok=>ok?V3.make(S,N.plan,sc,{spec:curZ()}):null).catch(e=>{console.warn("3D stage failed:",e&&e.message);return null}).then(run)}

const QB=()=>(/^https?:/.test(location.origin)?location.origin+location.pathname.replace(/index\.html$/,""):location.href.split("#")[0])+"#";
const mergeP=(m,x)=>{m.presence=Object.assign({},m.presence);for(const k in x){if(x[k]===null)delete m.presence[k];else m.presence[k]=x[k]}};
const ICE=()=>{let x=[];try{x=JSON.parse(ls("fz_turn")||"[]")}catch(e){}
 return[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302","stun:stun2.l.google.com:19302","stun:global.stun.twilio.com:3478","stun:stun.cloudflare.com:3478"]},{urls:["turn:openrelay.metered.ca:80","turn:openrelay.metered.ca:443","turn:openrelay.metered.ca:443?transport=tcp"],username:"openrelayproject",credential:"openrelayproject"}].concat(Array.isArray(x)?x:[])};
const LINK={t:""};
function peerRoom(code,host){return new Promise((res,rej)=>{const Pc=window.Peer;if(!Pc)return rej(new Error("مكتبة الاتصال ما تحمّلت، تأكد من الإنترنت"));
 const pid="faz3ah-"+code,opt={debug:0,config:{iceServers:ICE(),iceCandidatePoolSize:4}},hs=[],fire=()=>hs.forEach(h=>{try{h()}catch(e){}});
 const kh=[],lh=[],banned=new Set();let me=host?"host":"",list=host?[{peer:"host",kind:"viewer",presence:{}}]:[],conns={},conn=null,done=0,peer=null,closed=0,myP={},att=null;
 const ok=()=>{if(!done){done=1;res(R)}},bad=e=>{if(!done){done=1;rej(e)}else err("مشكلة اتصال: "+((e&&e.type)||e))};
 const bc=()=>{const m={t:"all",list:list.map(x=>({peer:x.peer,kind:"viewer",presence:x.presence}))};Object.values(conns).forEach(c=>c.open&&c.send(m));fire()};
 const R={kick(id){if(!host||id===me||!list.some(x=>x.peer===id))return false;banned.add(id);const c=conns[id];delete conns[id];list=list.filter(x=>x.peer!==id);
   if(c){try{if(c.open)c.send({t:"kick"})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},300)}bc();return true},
  onKick(h){kh.push(h)},onLost(h){lh.push(h)},
  leave(){closed=1;try{conn&&conn.close()}catch(e){}try{Object.values(conns).forEach(c=>c.close())}catch(e){}try{peer&&peer.destroy()}catch(e){}},
  peers:()=>list.map(x=>Object.assign({},x,{isMe:x.peer===me})),onPeers(h){hs.push(h);return()=>{}},
  presence(x){const m=list.find(y=>y.peer===me);if(m)mergeP(m,x);
   if(host)bc();else{const t={presence:myP};mergeP(t,x);myP=t.presence;fire();if(conn&&conn.open)conn.send({t:"p",patch:x})}return Promise.resolve()}};
 const keep=()=>{let n=0;const rc=()=>{if(closed||!peer||peer.destroyed)return;if(!peer.disconnected){if(LINK.t==="نعيد الاتصال بالخادم…")LINK.t="";fire();return}LINK.t="نعيد الاتصال بالخادم…";fire();try{peer.reconnect()}catch(e){}setTimeout(rc,Math.min(8000,1500*++n))};setTimeout(rc,600)};
 const lock=async()=>{try{if(navigator.wakeLock)await navigator.wakeLock.request("screen")}catch(e){}};
 document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(peer&&peer.disconnected&&!peer.destroyed)keep();if(host)lock()});
 setTimeout(()=>{if(!done&&!me)bad(new Error("ما قدرنا نوصل لخادم الاتصال، تأكد من النت"))},15000);
 if(host){peer=new Pc(pid,opt);
  peer.on("open",()=>{lock();ok()});peer.on("disconnected",keep);
  peer.on("error",e=>{if(!done)return bad(e);if(!["network","server-error","socket-error","socket-closed"].includes(e.type))err("مشكلة اتصال: "+e.type)});
  peer.on("connection",c=>{if(banned.has(c.peer)){c.on("open",()=>{try{c.send({t:"kick"})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},200)});return}const old=conns[c.peer];conns[c.peer]=c;if(!list.find(x=>x.peer===c.peer))list.push({peer:c.peer,kind:"viewer",presence:{}});if(old&&old!==c)try{old.close()}catch(e){}
   c.on("data",d=>{if(d&&d.t==="p"){const m=list.find(x=>x.peer===c.peer);if(m){mergeP(m,d.patch);bc()}}});
   c.on("open",bc);c.on("close",()=>{if(conns[c.peer]!==c)return;delete conns[c.peer];list=list.filter(x=>x.peer!==c.peer);bc()})})}
 else{const MAX=4;
  const attempt=(n,first)=>{if(closed)return;const M=first?MAX:8;
   if(n>M){if(first)bad(new Error("ما لقينا الحفلة بعد "+MAX+" محاولات. تأكد أن المضيف فاتح الصفحة والكود صحيح."));else{LINK.t="انقطع الاتصال";fire();err("انقطع الاتصال بالمضيف");lh.forEach(h=>{try{h()}catch(e){}})}return}
   if(n>1){LINK.t=(first?"محاولة الاتصال ":"إعادة الاتصال ")+n+"/"+M;if(first)$("#msg").textContent=LINK.t+"…";fire()}
   const c=peer.connect(pid,{reliable:true}),a=att={up:0,done:0};conn=c;
   const fail=()=>{if(a.done)return;a.done=1;clearTimeout(a.to);try{c.close()}catch(e){}setTimeout(()=>attempt(n+1,first),n<3?1500:3000)};a.fail=fail;a.to=setTimeout(fail,first?12000:8000);
   c.on("open",()=>{if(a.done)return;a.done=a.up=1;clearTimeout(a.to);LINK.t="";if(first)$("#msg").textContent="";if(Object.keys(myP).length)c.send({t:"p",patch:myP});ok();fire()});
   c.on("data",d=>{if(d&&d.t==="kick"){closed=1;try{c.close()}catch(e){}try{peer.destroy()}catch(e){}kh.forEach(h=>{try{h()}catch(e){}});return}if(d&&d.t==="all"){const mine=list.find(x=>x.peer===me);list=d.list;if(mine&&!list.find(x=>x.peer===me))list.push(mine);fire()}});
   c.on("close",()=>{if(closed||conn!==c)return;if(a.up){LINK.t="انقطع الاتصال بالمضيف… نعيد المحاولة";fire();setTimeout(()=>attempt(1,false),1000)}else fail()});
   c.on("error",()=>{if(!a.up)fail()})};
  peer=new Pc(undefined,opt);peer.on("disconnected",keep);
  peer.on("error",e=>{if(e.type==="peer-unavailable"&&att&&!att.done&&!att.up){att.fail();return}if(!done&&["browser-incompatible","invalid-id","ssl-unavailable"].includes(e.type))return bad(e);if(["network","server-error","socket-error","socket-closed"].includes(e.type)){LINK.t="مشكلة في الشبكة…";fire();return}if(done)err("مشكلة اتصال: "+e.type)});
  peer.on("open",id=>{me=id;list=[{peer:me,kind:"viewer",presence:{}}];attempt(1,true)})}
})}
async function openRoom(role,code){return peerRoom(code,role==="host")}
// Group code: 6 chars A-Z/2-9 (no 0/O/1/I). Also the PeerJS room suffix and the #hash of the invite link.
const GC={A:"ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
 gen(){const a=new Uint8Array(6);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);return Array.from(a,v=>GC.A[v%32]).join("")},
 norm(t){return String(t||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6)},
 valid(c){return /^[A-HJ-NP-Z2-9]{6}$/.test(c)},
 // accepts a bare code, a pasted invite link (#CODE or /join/CODE) or a whole WhatsApp message
 parse(t){t=String(t||"");try{t=decodeURIComponent(t)}catch(e){}const m=t.match(/(?:#|\/join\/|[:：]\s*)([A-Za-z0-9]{6})(?![A-Za-z0-9])/)||t.match(/\b([A-Za-z0-9]{6})\b/);return GC.norm(m?m[1]:t)}};
const newCode=()=>GC.gen();
const API_BASE=new URL(API).origin;
const inviteLink=c=>API_BASE+"/join/"+c;   // invite preview page (og:image is the barcode); redirects to the game
async function enter(role,code){
 if(N.ent)return;N.ent=1;$("#retry").style.display="none";$("#msg").textContent="";
 const nm=Prof.clean($("#nm").value)||Prof.d.n||"لاعب";N.tv=role==="tv";N.host=role==="host"||role==="solo";document.body.classList.toggle("tv",N.tv);if(N.tv)role="join";
 if(role==="solo")N.room=stub();
 else{let tries=role==="host"?3:1;for(;;){try{N.code=code;N.room=await openRoom(role,code);break}catch(e){if(--tries>0){code=newCode();continue}
  const em={"peer-unavailable":"الحفلة غير موجودة أو المضيف أغلق الصفحة","network":"ما قدرنا نوصل لخادم الاتصال","unavailable-id":"الكود مستخدم، جرّب مرة ثانية"};
  $("#msg").textContent=(e&&(em[e.type]||e.message))||"ما قدرنا نفتح الحفلة";$("#retry").style.display="";$("#retry").onclick=()=>enter(role,code);N.ent=0;return}}}
 document.body.classList.toggle("host",N.host);N.ent=0;
 N.room.onPeers(sync);if(!N.poll)N.poll=setInterval(sync,700);
 if(N.room.onKick){N.room.onKick(()=>leaveToMenu("طردك المضيف من الروم. "+SARC.kick[Math.floor(Math.random()*SARC.kick.length)]));N.room.onLost(()=>leaveToMenu("انقطع المضيف، الحفلة خلصت"))}
 if(role!=="solo")try{sessionStorage.setItem("fz_sess",JSON.stringify({c:code,r:role}))}catch(e){}
 N.room.presence(N.tv?{n:"شاشة الديوانية",tv:1}:Object.assign({n:nm,av:Prof.d.a,fc:Prof.d.c,bg:Prof.d.b,ac:Prof.d.h,nc:Prof.d.k},N.host?{host:1}:{}));
 if(role==="solo"){N.gl={r:0,t:{}};startRound()}
 else if(role==="host"){try{location.hash=code}catch(e){}N.cfg={win:24,modes:Object.keys(MD),places:PLACES_ALL.map((_,i)=>i)};setG({ph:"lobby",r:0,t:{},win:24})}
 else{$("#pm").textContent="ننتظر المضيف…";show(5)}
}
const tap=(el,ms,fn)=>()=>{if(el.disabled)return;el.disabled=true;setTimeout(()=>{el.disabled=false},ms);fn()};   // no double-taps while a transition/replay is running
async function startRound(){if(N.busy)return;N.busy=1;const bs=[$("#start"),$("#hnx")];bs.forEach(b=>b&&(b.disabled=true));
 try{const g=N.gl,r=(g.r||0)+1;let sk=null,ai=null,pre=null;
  // 1) local scenario bank (5,000 deterministic Saudi scenarios, never repeats inside the session or on this device); the AI only directs the acting
  const o=Loc.pick();
  if(o){sk="a"+r;ai=o}
  // 2) a combo not tried in this room or on this device (3,840 combos, category diversity)
  if(!sk)sk=Pick.next(N);
  // 3) everything tried: build on the furthest plan, then recycle the memory for the next rounds
  if(!sk){sk="p"+(Math.random()*ISS.length*128|0);Pick.reset(N)}
  const over=Object.values(g.t||{}).some(v=>v>=WIN);setG(Object.assign({ph:"intro",sk,ai,pre,r,k:0,o:[],z:"",zr:0},over?{t:{}}:{}));
  // the AI directs this round's 3D scene in the background; every player gets the same packed spec
  {const sc=D.sc[matSc(N.gl)];Z3.get(sc).then(sp=>{if(N.gl&&N.gl.r===r)setG({z:SSPEC.pack(sp),zr:r})}).catch(()=>{if(N.gl&&N.gl.r===r)setG({z:SSPEC.pack(SSPEC.forScenario(sc)),zr:r})})}}finally{N.busy=0;[$("#start"),$("#hnx")].forEach(b=>b&&(b.disabled=false))}}
function goPlay(){const g=N.gl;if(!g||g.ph!=="plan")return;const o=subs(g,peers()).map(p=>p.peer);if(!o.length){err("ما وصلت أي خطة بعد");return}setG({ph:"play",o,k:0})}
let WIN=24;const PLACES_ALL=["مجلس","شارع","مكتب","حفلة","مول","ورشة","كشتة","مطبخ"];
function finish(){const g=N.gl,ps=peers(),t=Object.assign({},g.t),rp={};
 g.o.forEach(id=>{const p=ps.find(x=>x.peer===id);if(!p)return;const s=p.presence.s;rp[id]={saved:2,absurd_win:1}[planFor(g,p).outcome]||0});
 ps.forEach(p=>{const v=p.presence.v;if(v&&v.r===g.r&&v.f!==p.peer&&rp[v.f]!==undefined)rp[v.f]++});
 for(const id in rp)t[id]=(t[id]||0)+rp[id];setG({ph:"score",t,rp})}
function advance(){clearTimeout(N.tm);const g=N.gl;if(g.k+1<g.o.length)setG({k:g.k+1});else if(g.o.length>1)setG({ph:"vote"});else finish()}

function sync(){try{sync0()}catch(e){err("خطأ: "+e.message)}}
function sync0(){if(!N.room)return;const ps=peers(),h=ps.find(p=>p.presence.host),g=h&&h.presence.g;N.lastG=g||null;if(T.cur==="group")renderGroup();else if(T.cur==="dbg")renderDbg();
 if(!g){$("#pm").textContent="ننتظر المضيف…";if(!document.querySelector("#s5.on"))show(5);return}
 if(g.win)WIN=g.win;const key=g.ph+"|"+g.r+"|"+(g.k||0);if(key!==N.key){N.key=key;N.adv=0;clearTimeout(N.tm);phase(g,ps)}
 live(g,ps)}
function phase(g,ps){
 if(g.ph==="lobby"){$("#pm").textContent=N.tv?"امسحوا الكود بجوالاتكم وادخلوا":N.host?"امسح الكود بجوالك وادخل":"أنت داخل! ننتظر المضيف يبدأ";show(5);hset();if(N.host||N.tv){const u=QB()+N.code;$("#lk").textContent=u;$("#gc").textContent=N.code;qr($("#qr"),u)}else $("#qr").style.display="none"}
 else if(g.ph==="intro"){N.room.presence({s:null,v:null});G.sc=matSc(g);intro();if(N.host){const r=g.r,t0=Date.now(),go=()=>{const q=N.gl;if(!q||q.ph!=="intro"||q.r!==r)return;if(q.zr===r||Date.now()-t0>7500)setG({ph:"plan"});else N.tm=setTimeout(go,300)};N.tm=setTimeout(go,4500)}}
 else if(g.ph==="plan"){G.sc=matSc(g);const m=me();if(N.tv)show(6);else if(m&&m.presence.s&&m.presence.s.r===g.r)show(6);else{$("#run").disabled=false;toCase()}}
 else if(g.ph==="play")play(g,ps);
 else if(g.ph==="vote"){N.vsig="";show(7)}
 else if(g.ph==="score"){show(8)}}
function play(g,ps){G.sc=matSc(g);N.local=0;$("#hnx4").style.display="";const p=ps.find(x=>x.peer===g.o[g.k]);
 if(!p||!p.presence.s){if(N.host)advance();return}
 const s=p.presence.s;N.plan=planFor(g,p);
 show(4);$("#cap").textContent=p.presence.n+": "+(s.t||"بدون كلام")+" — "+N.plan.summary;stage();
 if(N.host)N.tm=setTimeout(advance,(N.plan.timeline.reduce((a,x)=>a+x.dur,0)+3)*1000)}
const AV=["cat","dog","camel","teddy","mask","rocket","granny","cop","cactus","fish","mom","pizza","c_dallah","c_ball","c_flower","c_coffee","c_sandwich","c_balloon"],AVC=["#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff"];
/* ===== CHARACTER LOOK: avatar + frame + background + accessory + name colour ===== */
const BGS=["#15151f","#3a1d5c","#12385a","#124a2c","#5a1d2b","#5a4210","#2b2b2b","#0a5a5a"],NCOL=["#ffffff","#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff","#ff6a6a"],ACN=8;
const ACU={};function accUrl(i){if(!i)return "";if(ACU[i])return ACU[i];const c=document.createElement("canvas");c.width=c.height=24;const x=c.getContext("2d"),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 if(i===1){R(5,2,14,4,"#ffd84a");[5,9,13,17].forEach(a=>R(a,0,2,3,"#ffd84a"));R(5,5,14,1,"#a87408");R(11,3,2,2,"#d3162b")}
 else if(i===2){R(5,2,14,4,"#2458c9");R(3,5,18,2,"#1b3d8f");R(9,2,6,1,"#74b8ff")}
 else if(i===3){R(10,0,4,2,"#ffd84a");R(8,2,8,2,"#d3162b");R(6,4,12,2,"#ffd84a");R(4,6,16,1,"#d3162b")}
 else if(i===4){R(3,5,18,2,"#d3162b");R(19,6,3,3,"#d3162b");R(21,8,2,3,"#d3162b")}
 else if(i===5){R(4,9,7,4,"#140f22");R(13,9,7,4,"#140f22");R(11,10,2,1,"#140f22");R(5,9,2,1,"#74b8ff");R(14,9,2,1,"#74b8ff")}
 else if(i===6){R(7,14,10,2,"#3d2210");R(5,15,3,2,"#3d2210");R(16,15,3,2,"#3d2210")}
 else if(i===7){R(5,0,14,1,"#ffe98d");R(4,1,2,1,"#ffe98d");R(18,1,2,1,"#ffe98d");R(5,2,14,1,"#e2a117")}
 return ACU[i]=c.toDataURL()}
function avHtml(pr){const b=Number.isInteger(pr.bg)&&pr.bg>0&&pr.bg<BGS.length?pr.bg:0,a=Number.isInteger(pr.ac)&&pr.ac>0&&pr.ac<ACN?pr.ac:0;
 return '<span class="avx" style="background:'+BGS[b]+'">'+img(AV[avOf(pr)])+(a?'<img class="acc px" alt="" src="'+accUrl(a)+'">':"")+'</span>'}
const pk=p=>[p.peer,p.presence.n,p.presence.av,p.presence.fc,p.presence.bg,p.presence.ac,p.presence.nc,p.presence.host?1:0].join("|");
const avOf=(pr)=>{let a=0;for(const ch of String(pr.n))a=(a*31+ch.charCodeAt(0))>>>0;return Number.isInteger(pr.av)&&pr.av>=0&&pr.av<AV.length?pr.av:a%AV.length};
function playerRow(d,p){const h=!!p.presence.host,m=!!p.isMe;d.className="pc"+(h?" host":"")+(m?" me":"");
 const av=document.createElement("span");av.className="av";av.innerHTML=avHtml(p.presence);const fc=p.presence.fc;if(Number.isInteger(fc)&&fc>=0&&fc<AVC.length)av.style.setProperty("--fc",AVC[fc]);
 const nm=document.createElement("span");nm.className="nm";nm.textContent=p.presence.n;{const nc=p.presence.nc;if(Number.isInteger(nc)&&nc>0&&nc<NCOL.length)nm.style.color=NCOL[nc]}
 const tg=document.createElement("span");tg.className="tgs";
 if(h){const t=document.createElement("span");t.className="tg h";t.innerHTML=img("crown")+"المضيف";tg.appendChild(t)}
 if(m){const t=document.createElement("span");t.className="tg m";t.textContent="أنت";tg.appendChild(t)}
 if(N.host&&!h&&!m&&N.room&&N.room.kick){const kb=document.createElement("button");kb.type="button";kb.className="kick";kb.textContent="طرد";kb.setAttribute("aria-label","طرد "+p.presence.n);
  kb.onclick=()=>{if(kb.disabled)return;if(kb.dataset.armed){kb.disabled=true;N.room.kick(p.peer);toast("طرد "+p.presence.n+". "+SARC.host[Math.floor(Math.random()*SARC.host.length)]);Snd.snap();return}kb.dataset.armed="1";kb.classList.add("arm");kb.textContent="تطرده فعلاً؟";setTimeout(()=>{if(!kb.disabled){delete kb.dataset.armed;kb.classList.remove("arm");kb.textContent="طرد"}},3000)};tg.appendChild(kb)}
 d.appendChild(av);d.appendChild(nm);d.appendChild(tg)}
function hset(){const b=$("#hset");if(!b)return;b.hidden=!N.host;if(!N.host)return;const c=N.cfg=N.cfg||{win:24,modes:Object.keys(MD),places:PLACES_ALL.map((_,i)=>i)};
 const mk=(id,items,isOn,tog)=>{const el=$(id);el.textContent="";items.forEach(([k,t])=>{const x=document.createElement("button");x.type="button";x.className="chip";x.textContent=t;x.setAttribute("aria-pressed",isOn(k)?"true":"false");x.onclick=()=>{tog(k);Snd.pop();hset()};el.appendChild(x)})};
 mk("#hs-win",[[12,"سريعة ١٢"],[24,"عادية ٢٤"],[36,"طويلة ٣٦"]],k=>c.win===k,k=>{c.win=k;setG({win:k})});
 mk("#hs-modes",Object.keys(MD).map(k=>[k,MD[k].tag]),k=>c.modes.includes(k),k=>{const i=c.modes.indexOf(k);if(i>=0){if(c.modes.length>1)c.modes.splice(i,1)}else c.modes.push(k)});
 mk("#hs-places",PLACES_ALL.map((t,i)=>[i,t]),k=>c.places.includes(k),k=>{const i=c.places.indexOf(k);if(i>=0){if(c.places.length>1)c.places.splice(i,1)}else c.places.push(k)});
 $("#tvlk").textContent=QB().replace(/#$/,"")+"?tv=1#"+N.code}
function live(g,ps){
 if(g.ph==="intro"&&g.zr===g.r&&g.z&&N.zOn!==g.z&&curV3&&curV3.setSpec&&document.querySelector("#s2.on")){N.zOn=g.z;const sp=SSPEC.unpack(g.z);if(sp)curV3.setSpec(sp)}
const pn=n=>n===1?"لاعب واحد":n===2?"لاعبان":n<=10?n+" لاعبين":n+" لاعباً";
 {const dk=$("#pdock");if(N.code&&ps.length){dk.hidden=false;$("#pdsum").textContent="اللاعبين ("+ps.length+") ▾";const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(pk).join(",");if(sg!==N.dsg){N.dsg=sg;fill($("#pdl"),L,playerRow)}}else{dk.hidden=true;N.dsg=""}}
 $("#bar").innerHTML=N.code?"الكود: <bdi dir=\"ltr\">"+N.code+"</bdi> · "+pn(ps.length)+(g.r?" · الجولة "+g.r:"")+(LINK.t?" · "+LINK.t:""):"";
 if(g.ph==="lobby"){const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(p.isMe?1:0)).join(",");if(sg!==N.psg){N.psg=sg;fill($("#pl"),L,playerRow)}}
 else if(g.ph==="plan"){const sb=subs(g,ps),mine=sb.some(p=>p.isMe),n=sb.length+(N.sub&&!mine?1:0);$("#wt").textContent=(N.sub&&!mine?"خطتك وصلت، نجهّز المشهد… ":"")+"وصلت "+n+" من "+ps.length+" خطة";
  if(N.host&&ps.length&&sb.length===ps.length&&!N.adv){N.adv=1;goPlay()}}
 else if(g.ph==="vote"){const m=me(),v=m&&m.presence.v&&m.presence.v.r===g.r,vs=ps.filter(p=>g.o.includes(p.peer));
  $("#vt").textContent=v?"وصل صوتك! ننتظر الباقين…":"مين أضحك فزعة؟ (مو نفسك)";
  const sg=vs.map(p=>p.peer+(p.presence.s.t||"")).join("|")+(v?1:0);if(sg!==N.vsig){N.vsig=sg;fill($("#vl"),vs.filter(p=>!p.isMe&&!N.tv),(d,p)=>{const b=document.createElement("button");b.className="btn";b.disabled=!!v;b.textContent=" "+p.presence.n+": "+(p.presence.s.t||"…");b.onclick=()=>{N.room.presence({v:{r:g.r,f:p.peer}});Snd.win()};d.appendChild(b)})}
  if(N.host&&!N.adv&&vs.every(p=>p.presence.v&&p.presence.v.r===g.r)){N.adv=1;finish()}}
 else if(g.ph==="score"){const t=g.t||{},rp=g.rp||{},L=ps.filter(p=>t[p.peer]!==undefined).sort((a,b)=>t[b.peer]-t[a.peer]);
  {const won=L.length&&t[L[0].peer]>=WIN;$("#wn").textContent=won?"الفائز بالحفلة: "+L[0].presence.n:L.length?"المتصدّر: "+L[0].presence.n+" ":"النتيجة";$("#hnx").textContent=won?"لعبة جديدة":"كارثة جديدة";
   fill($("#sb"),L,(d,p,i)=>{d.className="sbr"+(p.isMe?" me":"")+(won&&i===0?" win":"");const pts=t[p.peer],gain=rp[p.peer]||0;
   const top=document.createElement("div");top.className="sbt";const nm=document.createElement("span");nm.className="nm";nm.textContent=(i+1)+". "+p.presence.n;{const nc=p.presence.nc;if(Number.isInteger(nc)&&nc>0&&nc<NCOL.length)nm.style.color=NCOL[nc]}const pt=document.createElement("span");pt.className="pt";pt.dir="ltr";pt.textContent=Math.min(pts,99)+" / "+WIN+(gain?" (+"+gain+")":"");top.appendChild(nm);top.appendChild(pt);
   const bar=document.createElement("div");bar.className="pbar";bar.setAttribute("role","progressbar");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(WIN));bar.setAttribute("aria-valuenow",String(Math.min(pts,WIN)));const f=document.createElement("i"),pw=(N.pw=N.pw||{}),prev=Math.min(100,Math.round((pw[p.peer]||0)/WIN*100)),now=Math.min(100,Math.round(pts/WIN*100));pw[p.peer]=pts;f.style.width=prev+"%";bar.appendChild(f);
   d.appendChild(top);d.appendChild(bar);requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.width=now+"%"}))})}}}

$("#host").onclick=()=>enter("host",newCode());
$("#solo").onclick=()=>enter("solo");
/* ===== profile / tabs / leave / refresh ===== */
const Prof={d:null,clean:n=>String(n||"").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,14),
 load(){let d=null;try{d=JSON.parse(ls("fz_prof")||"null")}catch(e){}d=Object.assign({n:"",a:-1,c:0,b:0,h:0,k:0},d&&typeof d==="object"?d:{});const ri=(v,m)=>Number.isInteger(v)&&v>=0&&v<m?v:0;d.b=ri(d.b,BGS.length);d.h=ri(d.h,ACN);d.k=ri(d.k,NCOL.length);d.n=this.clean(d.n);d.a=Number.isInteger(d.a)&&d.a>=-1&&d.a<AV.length?d.a:-1;d.c=Number.isInteger(d.c)&&d.c>=0&&d.c<AVC.length?d.c:0;return this.d=d},
 save(x){const d=Object.assign(this.d||this.load(),x);d.n=this.clean(d.n);this.d=d;ls("fz_prof",JSON.stringify(d));this.apply()},
 chip(el){const pr={n:this.d.n||"لاعب",av:this.d.a,fc:this.d.c,bg:this.d.b,ac:this.d.h,nc:this.d.k};el.textContent="";const a=document.createElement("span");a.className="av";a.innerHTML=avHtml(pr);a.style.setProperty("--fc",AVC[this.d.c]);const n=document.createElement("span");n.textContent=pr.n;if(pr.nc>0)n.style.color=NCOL[pr.nc];el.appendChild(a);el.appendChild(n)},
 apply(){const d=this.d;if(document.activeElement!==$("#nm"))$("#nm").value=d.n;
  this.chip($("#who"));document.querySelectorAll("#avh button").forEach((b,i)=>b.classList.toggle("on",i%AV.length===(d.a<0?avOf({n:d.n||"لاعب"}):d.a)));document.querySelectorAll("#fch button").forEach((b,i)=>b.classList.toggle("on",i===d.c));{const ai=d.a<0?avOf({n:d.n||"لاعب"}):d.a;document.querySelectorAll("#ach button").forEach((b,i)=>{b.innerHTML=i?avHtml({av:ai,bg:d.b,ac:i}):"<span>بدون</span>"})}[["#bgh",d.b],["#ach",d.h],["#nch",d.k]].forEach(([q,v])=>document.querySelectorAll(q+" button").forEach((b,i)=>b.classList.toggle("on",i===v)));document.querySelectorAll("#avh button").forEach((b,i)=>{b.innerHTML=avHtml({av:i,bg:d.b,ac:d.h,fc:d.c})});
  if(N.room&&N.code)Promise.resolve(N.room.presence({n:d.n||"لاعب",av:d.a,fc:d.c,bg:d.b,ac:d.h,nc:d.k})).catch(()=>{});sync()}};
Prof.load();
BGS.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","خلفية "+(i+1));b.style.background=c;b.onclick=()=>Prof.save({b:i});$("#bgh").appendChild(b)});
for(let i=0;i<ACN;i++){const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","إكسسوار "+(i+1));b.innerHTML=i?'<img class="px" alt="" src="'+accUrl(i)+'">':"<span>بدون</span>";b.onclick=()=>Prof.save({h:i});$("#ach").appendChild(b)}
NCOL.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","لون اسم "+(i+1));b.style.background=c;b.onclick=()=>Prof.save({k:i});$("#nch").appendChild(b)});
AV.forEach((id,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","صورة "+(i+1));b.innerHTML=avHtml({av:i,bg:Prof.d.b,ac:Prof.d.h});
b.onclick=()=>Prof.save({a:i});$("#avh").appendChild(b)});
AVC.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","لون "+(i+1));b.style.background=c;b.onclick=()=>Prof.save({c:i});$("#fch").appendChild(b)});
$("#nm").addEventListener("input",()=>Prof.save({n:$("#nm").value}));
const navH=()=>document.documentElement.style.setProperty("--nh",$("#nav").offsetHeight+"px");navH();addEventListener("resize",navH);
$("#ver").textContent="v"+VERSION;$("#sver").textContent="v"+VERSION;if(DEBUG){$("#tdbg").style.display="";document.body.classList.add("dbg")}

/* locked-viewport fit: scale the active screen's content down (never scroll) when it is taller than the phone */
const LOCK=matchMedia("(max-width:768px) and (min-height:560px)");let fitQ=0;
function fit(){fitQ=0;const s=document.querySelector(".scr.on");if(!s)return;s.style.removeProperty("--z");return;if(!LOCK.matches||s.id==="s5"||s.id==="tg")return;let z=1;
 for(let i=0;i<6&&s.scrollHeight>s.clientHeight+1&&z>.95;i++){z=Math.max(.95,z*(s.clientHeight-1)/s.scrollHeight*.985);s.style.setProperty("--z",z.toFixed(3))}fitMO.takeRecords()}
var fitMO;const fitSoon=()=>{if(!fitQ)fitQ=requestAnimationFrame(fit)};
addEventListener("resize",fitSoon);addEventListener("orientationchange",fitSoon);
fitMO=new MutationObserver(fitSoon);fitMO.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","style"]});fitSoon();

/* always-on 3D: background diorama behind every menu screen + 3D item icons once WebGL/Three is ready */
/* warm the 3D engine only once the menu is idle (needed by the intro/stage, not by any menu) */
(window.requestIdleCallback||(f=>setTimeout(f,2500)))(()=>V3.load(),{timeout:6000});
/* connection indicator, boot screen, keyboard shortcuts */
function cnSet(){const el=$("#cn"),t=$("#cnt2");if(!el)return;let k="on",m="متصل";if(!navigator.onLine){k="off";m="بلا إنترنت"}else if(N.room&&N.code&&LINK.t){k="wait";m="نعيد الاتصال"}el.className="cn "+k;t.textContent=m}
addEventListener("online",cnSet);addEventListener("offline",cnSet);setInterval(cnSet,2000);cnSet();
(function(){const hide=()=>{const b=$("#boot");if(b){b.classList.add("off");setTimeout(()=>b.remove(),450)}};const go=()=>{const done=()=>{try{TLC.clear()}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(hide))};try{Promise.race([document.fonts.load("700 20px PX"),new Promise(r=>setTimeout(r,1800))]).then(done,done)}catch(e){done()}};if(document.readyState==="complete")go();else addEventListener("load",go);setTimeout(hide,3000)})();
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const tg=e.target,typing=tg&&(tg.tagName==="INPUT"||tg.tagName==="TEXTAREA");
 if(e.key==="Escape"){if(typing){tg.blur();return}if(T.cur!=="play")tabTo("play");return}
 if(typing||e.key!=="Enter")return;const on=document.querySelector(".scr.on .btn:not(:disabled):not(.g)");if(on&&tg.tagName!=="BUTTON"){e.preventDefault();on.click()}});

{const nv=$("#nav"),tg=$("#ntg"),set=o=>{nv.classList.toggle("off",o);document.body.classList.toggle("nvoff",o);tg.textContent=o?"☰":"▲";tg.setAttribute("aria-expanded",String(!o));tg.setAttribute("aria-label",o?"إظهار القائمة العلوية":"إخفاء القائمة العلوية")};
 tg.onclick=()=>set(!nv.classList.contains("off"));set(true)}
const T={cur:"play"};N.emp=0;
const TABS={group:"tg",set:"ts",dbg:"td"};
function tabTo(n){if(!TABS[n]&&n!=="play")n="play";document.querySelectorAll("#tabs button").forEach(b=>{const on=b.dataset.tab===n;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
 document.querySelectorAll(".scr.tab").forEach(x=>x.classList.toggle("on",x.id===TABS[n]));document.body.classList.toggle("intab",!!TABS[n]);T.cur=n;
 if(n==="group"){N.sg2="";renderGroup()}if(n==="dbg")renderDbg();window.scrollTo(0,0)}
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>tabTo(b.dataset.tab));
function renderGroup(){const inRoom=!!(N.room&&N.code);$("#tgs").textContent=inRoom?(N.host?"أنت المضيف. تقدر تطرد أي لاعب من القائمة":"أنت داخل الحفلة"):"لست في حفلة الآن. ارجع للقائمة الرئيسية لفتح حفلة أو الانضمام بكود.";
 for(const id of["gc2","qr2","gshare2","pl2","leave2"])$("#"+id).style.display=inRoom?"":"none";if(!inRoom)return;
 $("#gc2").textContent=N.code;const u=QB()+N.code;if(N.qrk!==u){N.qrk=u;qr($("#qr2"),u)}
 const ps=peers(),L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(p.isMe?1:0)+(N.host?1:0)).join(",");
 if(sg!==N.sg2){N.sg2=sg;fill($("#pl2"),L,playerRow)}}
function renderDbg(){$("#dbgp").textContent=["version v"+VERSION,"api "+API,"last error: "+(Gem.last||"-"),"last plan: "+(Gem.lastPlan||"-"),Z3.line(),"room "+(N.code||"-")+" host="+N.host,"peers "+(N.room?peers().length:0),"scenarios "+(window.SCN?SCN.count:"NOT LOADED")+" used(session) "+(N.usedS||[]).length].join("\n")}
function leaveToMenu(msg){clearInterval(N.poll);N.poll=0;clearTimeout(N.tm);Eng.stop();try{N.room&&N.room.leave&&N.room.leave()}catch(e){}
 N.room=null;N.gl=null;N.code="";N.host=false;N.psg="";N.sg2="";N.qrk="";N.used=new Set();N.cats=[];N.usedS=[];N.placesS=[];N.pw={};N.tv=0;N.cfg=null;document.body.classList.remove("tv");N.ent=0;N.busy=0;N.sub=0;G.sel=[];LINK.t="";
 document.body.classList.remove("host");try{sessionStorage.removeItem("fz_sess")}catch(e){}
 try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 $("#bar").textContent="";$("#join").style.display="none";$("#host").style.display="";$("#solo").style.display="";$("#retry").style.display="none";
 tabTo("play");show(1);$("#msg").textContent=msg||"";Prof.apply()}
{const mb=$("#tmenu");let at=0;const reset=()=>{mb.classList.remove("arm");mb.textContent="القائمة الرئيسية";at=0};
 mb.onclick=()=>{if(N.room&&N.code&&!at){at=setTimeout(reset,3000);mb.classList.add("arm");mb.textContent="متأكد تبي تطلع من الحفلة؟";return}clearTimeout(at);reset();leaveToMenu()}}
for(const id of["leave5","leave2","leave3"])$("#"+id).onclick=()=>leaveToMenu();
$("#gshare2").onclick=()=>shareInvite();
const normCode=h=>{try{h=decodeURIComponent(h||"")}catch(e){}return h.replace(/^#\/?/,"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"")},hc0=normCode(location.hash);let hc=hc0;
{let sess=null;try{sess=JSON.parse(sessionStorage.getItem("fz_sess")||"null")}catch(e){}
 if(sess){try{sessionStorage.removeItem("fz_sess")}catch(e){}
  if(sess.r==="host"){hc="";try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}$("#msg").textContent="حفلتك الأولى طارت لما حدّثت الصفحة، افتح وحدة جديدة."}
  else if(hc)$("#msg").textContent="ادخل مرة ثانية بالزر، أو ارجع للقائمة الرئيسية من فوق."}}
if(/^[A-Z0-9]{4,8}$/.test(hc)&&/[?&]tv=1/.test(location.search)){$("#host").style.display="none";$("#solo").style.display="none";$("#join").style.display="";$("#join").textContent="افتح شاشة الديوانية";$("#join").onclick=()=>enter("tv",hc)}
else if(/^[A-Z0-9]{4,8}$/.test(hc)){$("#host").style.display="none";$("#solo").style.display="none";$("#join").style.display="";$("#join").onclick=()=>enter("join",hc)}
{const gi=$("#gcode"),gb=$("#gjoin"),upd=()=>{gb.disabled=!GC.valid(gi.value)};
 gi.addEventListener("input",()=>{gi.value=GC.norm(gi.value);upd()});
 gi.addEventListener("paste",e=>{const t=(e.clipboardData||window.clipboardData).getData("text");e.preventDefault();gi.value=GC.parse(t);upd()});
 gi.addEventListener("keydown",e=>{if(e.key==="Enter"&&!gb.disabled)gb.click()});
 gb.onclick=tap(gb,1500,()=>{if(GC.valid(gi.value))enter("join",gi.value)});upd();const tb=$("#gtv");tb.disabled=true;gi.addEventListener("input",()=>{tb.disabled=!GC.valid(gi.value)});tb.onclick=tap(tb,1500,()=>{if(GC.valid(gi.value))enter("tv",gi.value)})}
// Share: native sheet when available (phones); cancelling is silent; otherwise copy the link and say so.
const SARC={empty:["الخطة السرية فاضية؟","حتى الكارثة تنتظر كلمة.","اللي يرسل فاضي يفزع فاضي.","الفزعة تبي كلام مو هواء."],kick:["الباب كان عندك قريب.","يمكن الحفلة ما تحملت.","طلعت بكرامتك… تقريباً."],host:["طلعناه بسلامة!","وداعاً يا ثقيل.","الحفلة صارت أخف."],win:["فزعة أسطورية!","الربع يصفقون!","هذا اللي نبيه!"],bad:["كارثة فوق الكارثة.","حتى الغرض استحى.","المرة الجاية فكّر شوي."]};
let toastT=0;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),2400)}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}}
async function shareInvite(){if(!N.code||N.shr)return;N.shr=1;const url=inviteLink(N.code),data={title:"فزعة",text:"تعال فزّع معي في فزعة! الكود: "+N.code,url};
 try{if(typeof navigator.share==="function"){try{await navigator.share(data);return}catch(e){if(e&&e.name==="AbortError")return}}
  toast(await copyText(url)?"نسخنا لك الرابط":"انسخ الرابط يدوياً: "+url)}finally{N.shr=0}}
$("#gshare").onclick=()=>shareInvite();
$("#snd").onclick=e=>{Snd.on=!Snd.on;const t=Snd.on?"الصوت: شغّال":"الصوت: مسكّر";$("#snd").textContent=t;$("#snd2").textContent=t};
$("#snd2").onclick=()=>$("#snd").click();Prof.apply();
$("#skip").onclick=()=>{clearTimeout(N.tm);setG({ph:"plan"})};
$("#clr").onclick=()=>{G.sel=[];Case.mark();gate();Snd.pop()};

// A plan must have real text (>=3 letters/digits) before it can be sent. The solo-only "بدون خطة" button is the only way to send an empty plan (to the AI's empty_plan path).
const planText=()=>$("#plan").value.replace(/[\s\u200e\u200f]+/g," ").trim();
const planOk=()=>planText().replace(/[^\u0621-\u064Aa-zA-Z0-9\u0660-\u0669]/g,"").length>=3;
function gate(show){const ok=planOk();$("#run").disabled=!ok||!!N.sub;$("#pmsg").textContent=show&&!ok?"اكتب فزعتك أول قبل ما ترسل. "+SARC.empty[N.emp++%SARC.empty.length]:""}
function gateWarn(){const p=$("#plan");gate(true);p.classList.remove("shk");void p.offsetWidth;p.classList.add("shk");Snd.snap();p.focus()}
async function submitPlan(empty){if(N.sub)return;
 if(empty){if(N.code||!G.sel.length){$("#pmsg").textContent=G.sel.length?"":"اختر غرض أول";if(!G.sel.length)Snd.snap();return}}
 else if(!planOk()){gateWarn();return}
 const text=empty?"":planText();N.sub=1;$("#run").disabled=true;
 const hp=peers().find(p=>p.presence.host),r=hp&&hp.presence.g?hp.presence.g.r:(N.gl&&N.gl.r)||0,items=G.sel.map(id=>getItem(id)).filter(Boolean),sc=D.sc[G.sc];
 Snd.pop();show(6);$("#aist").textContent="لحظة نجهّز المشهد…";sync();
 let pl=null;try{pl=await Gem.plan(sc,items,text)}catch(e){Gem.why="خطأ: "+e.message}
 const sb={r,i:G.sel.slice(),t:text.slice(0,90)};if(pl){const e=fitPlan(pl);if(e)sb.p=e}
 $("#aist").textContent=sb.p?"المشهد من الذكاء الاصطناعي":"";if(DEBUG){const ln=Gem.dbgLine(!!sb.p);$("#aist").textContent=(sb.p?"المشهد من الذكاء الاصطناعي — ":"")+ln;Gem.lastPlan=ln;$("#aist").textContent+=" | "+Z3.line();console.info(ln,Gem.dg)}{const b=$("#srcb");b.className="srcb "+(sb.p?"ai":"fb");b.textContent=sb.p?"تمثيل ذكاء اصطناعي":"بديل احتياطي"}if(DEBUG&&!sb.p)console.warn("AI plan fallback:",Gem.why);
 if(N.room)N.room.presence({s:sb})}
$("#run").onclick=()=>submitPlan(false);
$("#plan").addEventListener("input",()=>gate(false));
$("#plan").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(e.isComposing)return;submitPlan(false)}});
$("#hgo").onclick=goPlay;
$("#start").onclick=()=>startRound();$("#hnx").onclick=()=>startRound();
$("#hnx4").onclick=tap($("#hnx4"),900,advance);$("#hfin").onclick=tap($("#hfin"),900,finish);$("#rep").onclick=tap($("#rep"),700,stage);
