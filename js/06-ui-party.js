"use strict";
/* ===== UI + PARTY (room presence; host is authoritative) ===== */
const N={used:new Set(),cats:[],room:null,host:false,code:"",key:"",tm:0,deck:[],gl:null,adv:0,plan:null};
function show(n){Eng.stop();if(n!==4&&curV3){curV3.dispose();curV3=null;stageTok++}clearTimeout(N.tm);const was=document.querySelector(".scr.on:not(.tab)"),nx=$("#s"+n);unleave(nx);if(was&&was!==nx&&!document.body.classList.contains("intab"))leave(was);
 document.querySelectorAll(".scr:not(.tab)").forEach(s=>s.classList.toggle("on",s.id==="s"+n));window.scrollTo(0,0);stag(nx);navSync()}
/* «القائمة الرئيسية» shows inside a game or party; the «العب» tab hides while the main menu itself is on screen */
function navSync(){const sc=document.querySelector(".scr.on:not(.tab)"),home=!sc||sc.id==="s1",cur=typeof T==="undefined"?"play":T.cur,b=document.body;
 b.classList.toggle("ingame",!home||!!(typeof N!=="undefined"&&N.room&&N.code));b.classList.toggle("home",home&&cur==="play")}
/* the screen being left does not vanish: it stays where it was for a moment, fading and sinking away under the new one (a real cross-fade) */
function leave(sec){if(RM.matches||!sec||!sec.animate||sec.classList.contains("out"))return;const r=sec.getBoundingClientRect();if(!r.width||!r.height)return;
 sec.classList.add("out");Object.assign(sec.style,{top:r.top+"px",left:r.left+"px",width:r.width+"px",height:r.height+"px"});sec.setAttribute("aria-hidden","true");
 // the fade must not outlive its job: a forwards-filled animation left on the element would keep the screen invisible the next time it is shown
 let ok=0;const done=()=>{if(ok++)return;sec._lv=null;try{a&&a.cancel()}catch(e){}sec.classList.remove("out");["top","left","width","height"].forEach(k=>sec.style.removeProperty(k));sec.removeAttribute("aria-hidden")};let a=null;sec._lv=done;
 try{a=sec.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translateY(-8px) scale(.98)"}],{duration:170,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"});a.finished.then(done,done)}catch(e){done()}}
/* a screen coming back while it is still fading out is restored at once */
const unleave=sec=>{if(sec&&sec._lv)sec._lv()};
/* motion helpers: one entrance cascade per screen (Web Animations, so it never fights the CSS idle loops) */
const RM=matchMedia("(prefers-reduced-motion: reduce)");
function stag(sec){if(!sec||RM.matches||!sec.animate)return;let k=0;for(const c of sec.querySelectorAll(":scope>:not(.pcw),:scope>.pcw>*")){if(!c.getClientRects().length)continue;try{c.animate([{opacity:0,translate:"0 18px"},{opacity:1,translate:"0 0"}],{duration:380,delay:Math.min(k++,9)*55,easing:"cubic-bezier(.2,.9,.25,1.25)",fill:"backwards"})}catch(e){}}}
function el(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function fill(el,arr,f){el.textContent="";arr.forEach((x,i)=>{const d=document.createElement("div");f(d,x,i);el.appendChild(d)})}
function stub(){let p={},hs=[];return{presence(x){p=Object.assign({},p);for(const k in x){if(x[k]===null)delete p[k];else p[k]=x[k]}hs.forEach(h=>h());return Promise.resolve()},peers:()=>[{peer:"me",isMe:true,kind:"viewer",presence:p}],onPeers(h){hs.push(h);return()=>{}}}}
const peers=()=>N.room.peers().filter(p=>p.kind==="viewer"&&p.presence&&p.presence.n&&!p.presence.tv);
const me=()=>N.room?N.room.peers().find(p=>p.isMe):null;
const subs=(g,ps)=>ps.filter(p=>p.presence.s&&p.presence.s.r===g.r);
const itemsOf=s=>(s.i||[]).map(i=>getItem(i)).filter(Boolean);
const PC={};function planFor(g,p){const s=p.presence.s,k=g.r+"|"+p.peer+"|"+(s.t||"")+"|"+(s.i||[]).join()+"|"+(s.p?1:0);if(PC[k])return PC[k];
 let v=s.p&&AI.validate(dec(s.p));if(v&&AI.OUT.includes(s.p.o))v.outcome=s.p.o;if(v&&!v.text&&s.t)v.text=String(s.t).slice(0,240);return PC[k]=v||AI.validate(AI.gen(D.sc[matSc(g)],itemsOf(s),String(s.t||"")))}
function setG(x){N.gl=Object.assign({},N.gl||{},x);Sess.save();Promise.resolve(N.room.presence({g:N.gl})).catch(e=>err("presence: "+e)).then(()=>sync())}
function qr(el,text){try{const q=qrcode(0,"M");q.addData(text);q.make();const n=q.getModuleCount(),z=8,c=el.getContext("2d");el.width=el.height=(n+8)*z;c.fillStyle="#fff";c.fillRect(0,0,el.width,el.height);c.fillStyle="#000";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))c.fillRect((k+4)*z,(r+4)*z,z,z)}catch(e){el.style.display="none"}}
/* the round's 3D scene (packed by the host into g.z once the AI director answered, or the verified bank scene) */
function curZ(){const g=N.lastG;return g&&g.zr===g.r&&g.z?SSPEC.unpack(g.z):null}
function intro(){show(2);const sc=D.sc[G.sc],tok=++stageTok;{const PI={"شارع":"🛣️","مكتب":"💼","مجلس":"🛋️","حفلة":"🎉","مول":"🛍️","ورشة":"🔧","كشتة":"⛺","مطبخ":"🍳"},pl=PLC[envOf(sc)]||"",g0=N.gl||N.lastG||{},r=g0.r?Rules.rn(g0):0;$("#shp").textContent=(PI[pl]||"📍")+" "+pl;$("#shr").textContent=!r?"":g0.daily?"تحدي اليوم · "+r+"/"+Rules.DAILY:"الجولة "+r;twCard($("#twc"),1);$("#sh2").classList.remove("go");void $("#sh2").offsetWidth;$("#sh2").classList.add("go")}if(N.irdy!==(N.gl&&N.gl.r))gateOff("#skip");if(curV3){curV3.dispose();curV3=null}
 V3.load().then(ok=>{if(tok!==stageTok)return;const S=V3.stub(),z=curZ(),v=ok?V3.make(S,{summary:"",props:[],timeline:[]},sc,{intro:1,spec:z}):null;let t=0;
  if(!v){const sk={f:0};Eng.start($("#c1"),dt=>{t+=dt;if(t>2.6)gateOn("#skip")},c=>introDraw(c,t,sc,sk));return}
  curV3=v;const sk={f:0},cv=$("#c1");
  Eng.start(cv,dt=>{if(v.tick)v.tick(dt);else t+=dt;t=v.time?v.time():t;S.t=t;S.mood=v.hit&&v.hit()!=null&&t>v.hit()?"panic":"idle";if(v.acted&&v.acted())gateOn("#skip")},c=>{v.draw(c);introOverlay(c,t,sc,sk,v)})})}
/* the game never moves on by itself after the disaster or a fix: the host presses «التالي» once it has been SEEN (guests see who they wait for) */
const GATE={"#skip":["شوف الكارثة…","التالي ←"],"#hnx4":["استنّى النتيجة…","التالي ←"]};
function gateOff(q){const b=$(q);if(!b)return;b.disabled=true;b.classList.remove("rdy");b.textContent=GATE[q][0]}
function gateOn(q){const b=$(q);if(!b||!b.disabled)return;if(q==="#hnx4")rhdReveal();b.disabled=false;b.textContent=GATE[q][1];b.classList.add("rdy");if(N.host&&!N.tv){try{Snd.pop()}catch(e){}}}
function introOverlay(c,t,sc,sk,v){
 const h=v&&v.hit?v.hit():1.1,m=lay(c,sc.t,700,2,32,18),ph=Math.max(56,m.Ls.length*m.z*1.3+24);
 // the title drops in, then (the instant it happens) the disaster's category stamps under it
 const dk=Math.min(1,t*3.2),dy=(1-dk)*(1-dk)*-90;c.save();c.translate(0,dy);panel(c,400,16+ph/2,732,ph,"rgba(5,5,10,.78)","#1de9ff","#1de9ff");txt(c,sc.t,400,16+ph/2,32,"#fff",null,700,2);c.restore();
 if(COMIC_WORDS&&h!=null&&t>h&&sc.c){if(!sk.f){sk.f=1;Snd.snap()}const u=t-h,s=u<.18?(u/.18)*1.35:1.35-.35*Math.min(1,(u-.18)/.2);c.save();c.translate(400,16+ph+26);c.rotate(-.05);c.scale(s,s);
  const w=Math.min(300,lay(c,sc.c,260,1,22,13).w+44);panel(c,0,0,w,40,"#d3162b","#000");txt(c,sc.c,0,1,22,"#fff","#000",260,1);c.restore()}}
function toCase(){N.sub=0;{const b=$("#pread");if(b){b.hidden=true;b.textContent=""}}N.jx=0;{const b=$("#srcb");b.className="srcb local";b.textContent="مشهد محلي"}Snd.pop();G.cont=D.sc[G.sc].k;G.rev=[];Case.fresh();$("#plan").value="";
 const tw=Rules.tw();$("#plan").placeholder=tw==="short"?"خطتك بثلاث كلمات بس…":"خطتك بسطر واحد… حتى لو مو في الحقيبة";twCard($("#twb"));jokers();gate();
 $("#insp").textContent=tw==="blind"?TWS.blind.d:(MD[D.sc[G.sc].mode]||MD.two).hint;show(3);startTimer();hud3()}
/* the round's twist: a card that slams in on the disaster screen (big) and stays as a banner over the bag (small) */
function twCard(box,big){if(!box)return;const k=Rules.tw();box.hidden=!k;box.classList.remove("go");if(!k)return;const w=TWS[k];box.dataset.k=k;
 box.innerHTML='<i class="twi" aria-hidden="true">'+w.ic+'</i><span class="twt"><small>'+(big?"مفاجأة الجولة!":"مفاجأة الجولة")+'</small><b>'+w.t+'</b><em>'+w.d+'</em></span>';
 void box.offsetWidth;box.classList.add("go");if(big&&!N.tv){setTimeout(()=>{if(!box.hidden&&box.offsetParent){Snd.beep(220,.12,"square",.08,440);setTimeout(()=>Snd.beep(660,.18,"square",.07,220),130);try{navigator.vibrate&&navigator.vibrate([20,30,40])}catch(e){}}},900)}}
/* a line over the bag: hearts in a solo run, progress in the daily challenge */
function hud3(){const g=N.gl||N.lastG||{},h=$("#hud3");if(!h)return;let t="";if(g.daily)t="🗓 تحدي اليوم · "+Rules.rn(g)+"/"+Rules.DAILY;else if(g.solo){const hp=g.hp==null?Rules.HP:g.hp;t="❤️".repeat(hp)+"🖤".repeat(Math.max(0,Rules.HP-hp))+" · الجولة "+Rules.rn(g)}
 const st=g.st&&me()?g.st[me().peer]||0:0;if(st>=2)t+=(t?" · ":"")+"🔥 سلسلة "+st;h.textContent=t;h.hidden=!t}
/* jokers: three, each once per game. Hint and shuffle act here; the double travels with the plan */
function jokers(){const box=$("#jkr");if(!box)return;box.textContent="";const sc=D.sc[G.sc],tw=Rules.tw();
 for(const j of["h","s","x"]){const J=JKS[j],used=Rules.jused(j),b=el("button","jk"+(used?" used":"")+(j==="x"&&N.jx?" arm":""));b.type="button";b.dataset.j=j;
  b.innerHTML='<i aria-hidden="true">'+J.ic+'</i><b>'+J.t+'</b>';b.title=J.d;b.setAttribute("aria-label",J.t+": "+J.d);b.disabled=used||!!N.sub;if(j==="x")b.setAttribute("aria-pressed",String(!!N.jx));
  b.onclick=()=>{if(b.disabled||N.sub)return;
   if(j==="x"){N.jx=!N.jx;b.classList.toggle("arm",N.jx);b.setAttribute("aria-pressed",String(!!N.jx));Snd.beep(N.jx?700:400,.08,"square",.06,N.jx?300:-150);toast(N.jx?"✖️2 الدبل جاهز! ينحسب إذا أرسلت خطتك":"شلت الدبل");return}
   if(j==="h"){const good=G.lay.filter(l=>fits(sc,l.it.id)&&!G.sel.includes(l.it.id));const a=good[Math.random()*good.length|0];if(!a){toast("ما فيه غرض صح باقي تكشفه… أنت أصلاً ماسكه!");return}
    Rules.juse("h");G.rev=(G.rev||[]).concat(a.it.id);G.hint=a.it.id;Case.render();Case.insp(a.it);Snd.win();toast("🔎 هذا واحد صح: «"+a.it.n+"»");try{Meta.ev("joker",{j})}catch(e){}}
   else if(j==="s"){Rules.juse("s");G.hint="";G.rev=[];Case.fresh();Snd.boom();toast("🔄 شنطة جديدة!");const c=$("#case");c.classList.remove("shuf");void c.offsetWidth;c.classList.add("shuf");try{Meta.ev("joker",{j})}catch(e){}}
   jokers()};box.appendChild(b)}}
function startTimer(){clearInterval(N.tk);N.late=0;N.nonce=Math.random().toString(36).slice(2,6);const sc=D.sc[G.sc];if(sc.mode!=="timed")return;let left=TIMED;const b=$("#mbd");
 const tick=()=>{if(!$("#s3").classList.contains("on")||N.sub){clearInterval(N.tk);return}b.textContent="⏱ باقي "+left+" ثانية";b.classList.toggle("hot",left<=8);if(left<=8&&left>0)Snd.pop();
  if(((typeof Dev!=="undefined")&&Dev.freeze()?left:left--)<=0){clearInterval(N.tk);N.late=1;if(!G.sel.length){const a=G.lay[Math.random()*G.lay.length|0];if(a)Case.pick(a.it)}if(!planOk())$("#plan").value="ما لحقت أفكّر!";try{Meta.ev("late")}catch(e){}submitPlan(false)}};N.tk=setInterval(tick,1000);tick()}
let stageTok=0;
function stage(){const tok=++stageTok,sc=D.sc[G.sc],S=Stage(N.plan,sc);if(curV3){curV3.dispose();curV3=null}
 const rdy=()=>{if(S.res&&S.res.a>1.1)gateOn("#hnx4")};
 const run=v=>{if(tok!==stageTok)return;const cv=$("#c2");cv.onclick=null;
  if(v){curV3=v;cv.onclick=()=>{if(curV3===v&&!v.done())v.skip()};
   Eng.start(cv,dt=>{v.tick(dt);if(v.done())gateOn("#hnx4")},c=>v.draw(c));
   // safety net (only unlocks the button, never moves on): this film's own length, and a bit
   const g=N.gl,r=g&&g.r,k=g&&g.k;clearTimeout(N.tm);N.tm=setTimeout(()=>{const q=N.gl;if(q&&q.ph==="play"&&q.r===r&&(q.k||0)===(k||0))gateOn("#hnx4")},(v.dur()+6)*1000)}
  else Eng.start(cv,dt=>{S.update(dt);rdy()},c=>S.draw(c))};
 // real 3D. If WebGL is unavailable the 2D pixel stage is used so the round is never lost. The film plays in the round's own scene.
 // The hero wears the player's own colour and carries their name.
 const pr=N.vdp&&N.vdp.presence||{},who=pr.n||"",fc=AVC[Number.isInteger(pr.fc)?pr.fc:Prof.d.c],col=fc&&fc!=="#ffffff"?parseInt(fc.slice(1),16):0;
 Promise.resolve().then(()=>V3.load()).then(ok=>ok?V3.make(S,N.plan,sc,{spec:curZ(),skip:1,who,col}):null).catch(e=>{console.warn("3D stage failed:",e&&e.message);return null}).then(run)}

const QB=()=>(/^https?:/.test(location.origin)?location.origin+location.pathname.replace(/index\.html$/,""):location.href.split("#")[0])+"#";
async function openRoom(role,code,snap){return peerRoom(code,role==="host",Object.assign({now:1},snap?{resume:1,key:snap.k}:{}))}
/* the room survives a page reload: the tab remembers it (sessionStorage) and the host also keeps the game state, so a refresh,
   an iOS tab eviction or a crash comes straight back into the same room, same code, same scores (guests keep their ids, see guestId) */
const Sess={K:"fz_sess",get(){try{const o=JSON.parse(sessionStorage.getItem(this.K)||"null");return o&&o.c&&Date.now()-(o.at||0)<20*60000?o:null}catch(e){return null}},
 put(o){try{sessionStorage.setItem(this.K,JSON.stringify(Object.assign({},this.get()||{},o,{at:Date.now()})))}catch(e){}},
 save(){if(N.host&&N.code&&N.room&&N.room.key&&N.gl)this.put({c:N.code,r:"host",k:N.room.key,g:N.gl,cfg:N.cfg})},
 drop(){try{sessionStorage.removeItem(this.K)}catch(e){}}};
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
/* opening or joining a party never waits on the network: the lobby is on screen at once (its pill says «نجهّز الحفلة…» / «نوصل…»)
   and the links come up behind it. A code clash quietly takes a fresh code; a real failure goes back to the start with «حاول مرة ثانية». */
const ROOM_ERR={"peer-unavailable":"الحفلة غير موجودة أو المضيف أغلق الصفحة","network":"ما قدرنا نوصل لخادم الاتصال","unavailable-id":"الكود مستخدم، جرّب مرة ثانية"};
async function enter(role,code,snap,left){
 if(N.ent)return;N.ent=1;const role0=role;$("#retry").style.display="none";$("#msg").textContent="";
 const nm=Prof.clean($("#nm").value)||Prof.d.n||"لاعب";N.tv=role==="tv";N.host=role==="host"||role==="solo";document.body.classList.toggle("tv",N.tv);if(N.tv)role="join";
 if(role==="solo")N.room=stub();
 else{if(left==null)left=role==="host"&&!snap?3:1;N.code=code;let room;
  try{room=await openRoom(role,code,role==="host"?snap:null)}catch(e){room=null;N.ent=0;$("#msg").textContent=(e&&(ROOM_ERR[e.type]||e.message))||"ما قدرنا نفتح الحفلة";$("#retry").style.display="";$("#retry").onclick=()=>enter(role0,code);return}
  N.room=room;
  if(room.ready)room.ready.then(()=>{if(N.room===room)sync()},e=>{if(N.room!==room)return;
   if(--left>0&&role0==="host"&&!snap&&e&&e.type==="unavailable-id"){try{room.leave()}catch(x){}N.room=null;N.key="";N.qrk="";N.ent=0;enter("host",newCode(),null,left);return}
   if(snap)Sess.drop();leaveToMenu((e&&(ROOM_ERR[e.type]||e.message))||"ما قدرنا نفتح الحفلة");$("#retry").style.display="";$("#retry").onclick=()=>enter(role0,code)})}
 document.body.classList.toggle("host",N.host);N.ent=0;try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
 N.room.onPeers(sync);if(!N.poll)N.poll=setInterval(sync,700);
 if(N.room.onKick){N.room.onKick(()=>leaveToMenu("طردك المضيف من الروم. "+SARC.kick[Math.floor(Math.random()*SARC.kick.length)]));N.room.onLost(()=>leaveToMenu("انقطع المضيف، الحفلة خلصت"))}
 if(role!=="solo")Sess.put({c:code,r:role0,k:N.room.key});
 N.room.presence(N.tv?{n:"شاشة الديوانية",tv:1}:Object.assign(Prof.pres(nm),(typeof Dev!=="undefined")?Dev.pres():{},N.host?{host:1}:{}));
 if(role==="solo"){const dl=N.dly;N.dly=0;N.gl=dl?{r:0,t:{},solo:1,daily:Rules.today(),gid:Rules.gid(),dg:""}:{r:0,t:{},solo:1,hp:Rules.HP,gid:Rules.gid()};startRound()}
 else if(role==="host"){try{location.hash=code}catch(e){}N.cfg=snap&&snap.cfg||{win:24,modes:Object.keys(MD),places:PLACES_ALL.map((_,i)=>i)};
  if(snap&&snap.g&&snap.g.ph){setG(Object.assign({},snap.g));toast("رجعت حفلتك بنفس الكود والنقاط")}else setG({ph:"lobby",r:0,t:{},win:24,gid:Rules.gid()})}
 else{$("#pm").textContent="ننتظر المضيف…";show(5);if(!N.tv)try{Meta.ev("join")}catch(e){}if(normCode(location.hash)!==code)try{history.replaceState(null,"",location.pathname+location.search+"#"+code)}catch(e){}}   // the code in the address: a reload comes back here
}
// no double-taps while a transition/replay is running. A private lock, never `disabled`: the gates («التالي») own that flag,
// and releasing it here used to unlock the next player's gate early (still reading «استنّى النتيجة…» and never turning into «التالي»)
const tap=(el,ms,fn)=>()=>{if(el.disabled||el._lk)return;el._lk=1;setTimeout(()=>{el._lk=0},ms);fn()};
async function startRound(){if(N.busy)return;N.busy=1;const bs=[$("#start"),$("#hnx")];bs.forEach(b=>b&&(b.disabled=true));
 try{const g=N.gl,r=(g.r||0)+1;let sk=null,ai=null,pre=null;
  // 1) local scenario bank (5,000 deterministic Saudi scenarios, never repeats inside the session or on this device); the AI only directs the acting
  const nw=!!g.over||!g.solo&&Object.values(g.t||{}).some(v=>v>=WIN),dly=g.daily&&!(nw&&g.over)?g.daily:"";
  const o=dly?Rules.dailySc(dly,nw?0:Rules.rn(Object.assign({},g,{r}))-1):Loc.pick();
  if(o){sk="a"+r;ai=o}
  // 2) a combo not tried in this room or on this device (3,840 combos, category diversity)
  if(!sk)sk=Pick.next(N);
  // 3) everything tried: build on the furthest plan, then recycle the memory for the next rounds
  if(!sk){sk="p"+(Math.random()*ISS.length*128|0);Pick.reset(N)}
  /* a new game (someone won, a solo run ended, the daily challenge is done): scores, streaks, stats and jokers start again; the round number keeps counting (it keys the scenario) */
  const fresh=nw?{t:{},st:{},gs:{},r0:g.r||0,gid:Rules.gid(),over:0,tw:"",daily:dly||0,dg:"",hp:g.solo&&!dly?Rules.HP:null,rb:null,rp:null}:{},g2=Object.assign({},g,fresh),tw=Rules.pickTw(g2,r),sc0=D.sc[matSc({sk,ai,pre,r})];
  // the round's 3D scene is settled BEFORE anyone sees it, and never changes after: the AI's staging if it is ready within a moment
  // (or cached), else the bank's. Every player gets it in the very message that starts the round, and the fix films replay in it.
  // (a late AI answer is not wasted: it is cached for the next time this scenario comes up)
  let z="";{const bank=()=>SSPEC.pack(SSPEC.forScenario(sc0));try{const sp=await Promise.race([Z3.get(sc0).catch(()=>null),new Promise(res=>setTimeout(()=>res(null),1400))]);z=sp?SSPEC.pack(sp):bank()}catch(e){try{z=bank()}catch(e2){z=""}}}
  setG(Object.assign({ph:"intro",sk,ai,pre,r,k:0,o:[],z,zr:z?r:0,tw,gi:tw==="gold"?Rules.pickGold(sc0):""},fresh))}finally{N.busy=0;[$("#start"),$("#hnx")].forEach(b=>b&&(b.disabled=false))}}
function goPlay(){const g=N.gl;if(!g||g.ph!=="plan")return;const A=N.arr&&N.arr.r===g.r?N.arr.o:[],ix=id=>{const i=A.indexOf(id);return i<0?1e3:i},o=subs(g,peers()).map(p=>p.peer).sort((a,b)=>ix(a)-ix(b));if(!o.length){err("ما وصلت أي خطة بعد");return}setG({ph:"play",o,k:0})}
let WIN=24;const PLACES_ALL=["مجلس","شارع","مكتب","حفلة","مول","ورشة","كشتة","مطبخ"];
/* scoring lives in Rules.score (05d-rules.js): outcome, hard/golden/fastest bonuses, votes, streaks, jokers, twists; every line is kept so the scoreboard can show it */
function finish(){const g=N.gl;if(!g||g.ph==="score")return;const ps=peers(),R=Rules.score(g,ps);
 if(N.rxa&&N.rxa.r===g.r)for(const id in N.rxa.c){if(R.gs[id])R.gs[id].r=(R.gs[id].r||0)+N.rxa.c[id]}
 setG(Object.assign({ph:"score"},R))}
function advance(){clearTimeout(N.tm);const g=N.gl;if(g.k+1<g.o.length)setG({k:g.k+1});else if(g.o.length>1)setG({ph:"vote"});else finish()}

function sync(){try{sync0()}catch(e){err("خطأ: "+e.message)}try{netPill()}catch(e){}}
/* connection pill (lobby + group tab): direct or through the relay, and the round-trip time */
function netPill(){const st=N.room&&N.code&&N.room.stats?N.room.stats():null;let t="",k="";
 if(st){if(LINK.t){t="⏳ "+LINK.t;k="wait"}else if(st.host){const n=st.links;t=(st.via?"📶 الحفلة شغّالة":"⏳ نجهّز الحفلة…")+(n?" · "+n+(n===1?" جهاز متصل":" أجهزة متصلة"):"")+(st.relayed?" ("+st.relayed+" عبر الخادم)":"");k=st.via?"ok":"wait"}
  else if(!st.via){t="⏳ نوصل للحفلة…";k="wait"}
  else{t=(st.via==="relay"?"🛰 متصل عبر خادم فزعة":"⚡ متصل مباشر")+(st.rtt?" · "+st.rtt+"ms":"");k=st.rtt>400?"slow":"ok"}}
 for(const id of["#netp","#netp2"]){const e=$(id);if(!e)continue;if(e.hidden!==!t)e.hidden=!t;if(e.dataset.v!==t){e.dataset.v=t;e.textContent=t}if(e.dataset.k!==k)e.dataset.k=k}}
function sync0(){if(!N.room)return;const ps=peers(),h=ps.find(p=>p.presence.host),g=h&&h.presence.g;N.lastG=g||null;try{Ann.peek(ps)}catch(e){}if(T.cur==="group")renderGroup();else if(T.cur==="dbg")renderDbg();
 if(!g){$("#pm").textContent="ننتظر المضيف…";if(!document.querySelector("#s5.on"))show(5);return}
 if(g.win)WIN=g.win;const key=g.ph+"|"+g.r+"|"+(g.k||0);if(key!==N.key){N.key=key;N.adv=0;clearTimeout(N.tm);phase(g,ps)}
 live(g,ps)}
function phase(g,ps){
 if(g.ph==="lobby"){$("#pm").textContent=N.tv?"امسحوا الكود بجوالاتكم وادخلوا":N.host?"امسح الكود بجوالك وادخل":"أنت داخل! ننتظر المضيف يبدأ… وتقدر تعزم غيرك بنفس الكود";show(5);hset();{const u=QB()+N.code;$("#lk").textContent=u;$("#gc").textContent=N.code;const q=$("#qr");q.style.display="";if(q.dataset.u!==u){q.dataset.u=u;qr(q,u)}}}
 else if(g.ph==="intro"){N.room.presence({s:null,v:null});G.sc=matSc(g);N.irdy=-1;intro()}
 else if(g.ph==="plan"){G.sc=matSc(g);const m=me();if(N.tv)show(6);else if(m&&m.presence.s&&m.presence.s.r===g.r)show(6);else{$("#run").disabled=false;toCase()}}
 else if(g.ph==="play")play(g,ps);
 else if(g.ph==="vote"){N.vsig="";show(7)}
 else if(g.ph==="score"){show(8)}}
function play(g,ps){G.sc=matSc(g);N.local=0;$("#hnx4").style.display="";const p=ps.find(x=>x.peer===g.o[g.k]);
 if(!p||!p.presence.s){if(N.host)advance();return}
 const s=p.presence.s;N.plan=planFor(g,p);
 show(4);gateOff("#hnx4");rhd(g,p);N.vdp=p;try{Verdict.hide()}catch(e){}rxBar(g);stage();
 // safety net only for the button (never advances): if the result somehow never shows, «التالي» still unlocks
 {const r=g.r,k=g.k;N.tm=setTimeout(()=>{const q=N.gl;if(q&&q.ph==="play"&&q.r===r&&(q.k||0)===(k||0))gateOn("#hnx4")},(N.plan.timeline.reduce((a,x)=>a+x.dur,0)+6)*1000)}}
/* ===== the result screen: whose plan this is (avatar, name, the plan, the items), then how it ended ===== */
const OCL={saved:["✅","انحلّت!","ok"],absurd_win:["🍀","انحلّت بالحظ!","lk"],chaotic_fail:["💥","خربت!","no"],backfire:["🪃","ارتدّت عليه!","bf"]};
function rhd(g,p){const h=$("#rhd");if(!h)return;const s=p.presence.s,mine=!!p.isMe,its=itemsOf(s);h.className="rhd"+(mine?" me":"");h.dataset.o="";
 const n=(g.o||[]).length,k=(g.k||0)+1,tw=Rules.tw();
 h.innerHTML='<span class="av"></span><span class="rhm"><span class="rht"><b class="rnm"></b>'+(n>1?'<small class="rk">'+k+"/"+n+'</small>':'')+(s.j==="x2"?'<small class="rjx">✖️2</small>':'')+(tw?'<small class="rtw">'+TWS[tw].ic+'</small>':'')+'</span><q class="rpl"></q><span class="rit"></span></span><span class="rout" aria-live="polite"></span>';
 const av=h.querySelector(".av");av.innerHTML=avHtml(p.presence);setFc(av,p.presence.fc);const nm=h.querySelector(".rnm");nm.textContent=mine?"فزعتك":p.presence.n;if(!mine){nameCol(nm,p.presence.nc,p.presence.ns);devTag(nm,p.presence)}
 h.querySelector(".rpl").textContent=s.t||"بدون كلام… بس أغراض";const ri=h.querySelector(".rit");its.forEach(it=>{const x=el("span","ric"+(tw==="gold"&&it.id===g.gi?" gold":""));x.innerHTML=itemImg(it);x.title=it.n;ri.appendChild(x)});
 h.classList.remove("in");void h.offsetWidth;h.classList.add("in")}
function rhdReveal(){const h=$("#rhd"),pl=N.plan,g=N.gl||N.lastG;if(!h||!pl||!g||h.dataset.o)return;const o=pl.outcome,L=OCL[o]||OCL.chaotic_fail,tw=g.tw||"",base=(tw==="chaos"?{backfire:2,chaotic_fail:1,absurd_win:1}:{saved:2,absurd_win:1})[o]||0;
 h.dataset.o=o;const r=h.querySelector(".rout");r.className="rout "+L[2];r.innerHTML='<i aria-hidden="true">'+L[0]+'</i><b>'+L[1]+'</b>'+(base?'<em dir="ltr">+'+base+'</em>':'');
 const win=tw==="chaos"?base>0:(o==="saved"||o==="absurd_win");if(g.solo&&!g.daily&&!win){const hb=el("span","hbrk","💔");hb.title="راح قلب";r.appendChild(hb)}
 try{Verdict.show(g,N.vdp,pl)}catch(e){console.warn("verdict:",e&&e.message)}}
/* live reactions while a plan plays: everybody's taps float up on every screen (presence x:{r,k,e,c}) */
const RX=["😂","🔥","😱","👏","🤦"];
function rxBar(g){const b=$("#rxb");if(!b)return;const on=!!(N.code&&!N.tv);b.hidden=!on;if(!on||b.childElementCount)return;
 RX.forEach((e,i)=>{const x=el("button","rx",e);x.type="button";x.setAttribute("aria-label",(I18N.en()?"React ":"تفاعل ")+e);x.onclick=()=>{const q=N.gl||N.lastG;if(!q||q.ph!=="play"||!N.room)return;const now=Date.now();if(now-(N.rxt||0)<170)return;N.rxt=now;
  N.rxc=(N.rxc||0)+1;N.room.presence({x:{r:q.r,k:q.k||0,e:i,c:N.rxc}});rxFly(i,true);if(N.host)rxCount(q,1);try{Meta.ev("react")}catch(e){}};b.appendChild(x)})}
function rxFly(i,mine){const l=$("#rxl");if(!l||RM.matches&&l.childElementCount>6)return;const e=el("i","rxf"+(mine?" me":""),RX[i]||"😂");e.style.setProperty("--x",(8+Math.random()*84).toFixed(1)+"%");e.style.setProperty("--dx",((Math.random()-.5)*80|0)+"px");e.style.setProperty("--s",(.85+Math.random()*.6).toFixed(2));
 l.appendChild(e);setTimeout(()=>e.remove(),1900);if(!mine)try{Snd.beep(700+Math.random()*500,.04,"triangle",.03)}catch(x){}}
function rxCount(g,n){const id=(g.o||[])[g.k||0];if(!id)return;if(!N.rxa||N.rxa.r!==g.r)N.rxa={r:g.r,c:{}};N.rxa.c[id]=(N.rxa.c[id]||0)+n}
function rxLive(g,ps){N.rxs=N.rxs||{};ps.forEach(p=>{if(p.isMe)return;const x=p.presence.x;if(!x)return;const last=N.rxs[p.peer];N.rxs[p.peer]=x.c;if(x.r!==g.r||x.k!==(g.k||0)||last!=null&&x.c<=last)return;
 const d=last==null?1:x.c-last,n=Math.min(3,d);for(let i=0;i<n;i++)setTimeout(()=>rxFly(x.e),i*120);if(N.host)rxCount(g,d)})}
/* the waiting screen: every player, thinking (✍️) or done (✅, in the order the plans arrived), and a tip about the rules */
const TIPS=["💡 الجوكر «✖️2 دبل» يضاعف نقاطك مرة وحدة بالحفلة. اختار جولتك صح!","💡 أسرع فزعة ناجحة تاخذ ⚡ نقطة زيادة.","💡 ثلاث نجاحات ورا بعض = 🔥 سلسلة ونقطة زيادة كل جولة.",
 "💡 «🔎 لمحة» يكشف لك غرض صح، و«🔄 شنطة جديدة» يبدّل الشنطة كلها.","💡 الجولات الصعبة 💀 تعطي نقطة زيادة إذا انحلّت.","💡 كل صوت تاخذه في التصويت = نقطة.","💡 جرّب «تحدي اليوم» 🗓: خمس كوارث، نفسها للكل، وشارك نتيجتك.",
 "💡 في «جولة الخراب» 💥 الخراب هو اللي يكسب!","💡 الغرض الذهبي 🌟 يعطي +٢… إذا ما كان فخ.","💡 افتح تبويب 🏆 الإنجازات وشوف وش باقي عليك."];
function waitLive(g,ps){const box=$("#wav");if(!box)return;const sb=subs(g,ps),A=N.arr&&N.arr.r===g.r?N.arr.o:[],done=new Set(sb.map(p=>p.peer));if(N.sub){const m=ps.find(p=>p.isMe);if(m)done.add(m.peer)}
 const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(done.has(p.peer)?"+"+A.indexOf(p.peer):"")).join(",");
 if(sg!==box.dataset.k){box.dataset.k=sg;fill(box,L,(d,p)=>{const ok=done.has(p.peer),i=A.indexOf(p.peer);d.className="wv"+(ok?" ok":"")+(p.isMe?" me":"");const av=el("span","av");av.innerHTML=avHtml(p.presence);setFc(av,p.presence.fc);
  d.appendChild(av);d.appendChild(el("b","",p.isMe?"أنت":p.presence.n));d.appendChild(el("i","wst",ok?(i===0&&A.length>1?"⚡":"✅"):"✍️"));if(ok&&i>=0&&A.length>1)d.appendChild(el("small","wn",String(i+1)))})}
 const t=$("#tip");if(t&&(!N.tipT||Date.now()-N.tipT>5200)){N.tipT=Date.now();N.tipI=((N.tipI==null?Math.random()*TIPS.length|0:N.tipI)+1)%TIPS.length;t.textContent=TIPS[N.tipI];t.classList.remove("in");void t.offsetWidth;t.classList.add("in")}}
const AV=LK.AV,AVP=LK.AVP,AVC=LK.FC,EFN=LK.EF.length;
/* ===== CHARACTER LOOK: avatar + frame + background + accessory + name colour ===== */
const BGS=LK.BG,NCOL=LK.NC,ACN=LK.ACN,MVS=LK.MV,TTL=LK.TT;
/* developer look on a name: holographic text + a DEV badge (shown only for a player whose presence carries it) */
/* a player's name is never translated (data-notr), and it is two layers: the outer element carries the name STYLE (shadow, glow, skew…), an inner <span class="nmc"> carries the
   COLOUR (gradient colours are clipped to the text). Keeping them apart is what keeps gradient names intact on Safari, and the DEV badge
   sits next to the coloured text, never inside it. */
const NCLS={rb:"rb",gd:"gd",dv:"dvn",fr:"nfr",ic:"nic",mx:"nmx",gl:"ngl"},NSN=LK.NS.length,NSC=["ns1","ns2","ns3","ns4","ns5","ns6","ns7"];
function nameAttr(nc,ns){let cc="",col="",sc="";if(Number.isInteger(nc)&&nc>0&&nc<NCOL.length){const c=NCOL[nc];if(NCLS[c])cc=NCLS[c];else col=c}if(Number.isInteger(ns)&&ns>0&&ns<NSN)sc="ns"+ns;return{cc,col,sc,cls:[cc,sc].filter(Boolean).join(" ")}}
const nmEsc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
/* the same name as HTML (studio tiles) */
function nameHtml(t,nc,ns,cls){const a=nameAttr(nc,ns);return '<b class="'+(cls||"")+(a.sc?" "+a.sc:"")+'"><span data-notr class="nmc'+(a.cc?" "+a.cc:"")+'"'+(a.col?' style="color:'+a.col+'"':'')+'>'+nmEsc(t)+'</span></b>'}
function nameCol(e,nc,ns){const a=nameAttr(nc,ns);e.classList.remove(...NSC,"rb","gd","dvn","nfr","nic","nmx","ngl");e.style.color="";if(a.sc)e.classList.add(a.sc);
 let s=e.querySelector(":scope>.nmc");if(!s){const t=e.textContent;e.textContent="";s=document.createElement("span");s.setAttribute("data-notr","");s.textContent=t;e.appendChild(s)}
 s.className="nmc"+(a.cc?" "+a.cc:"");s.style.color=a.col||""}
/* the developer badge; the rainbow developer name only when no name colour was picked (a picked colour always wins) */
/* in a player row the DEV badge goes on the title line, so the name keeps the whole width */
function badgeLine(nm,nb){const bd=nb.querySelector(":scope>.devb");if(!bd)return;nb.classList.remove("hasdv");let t=nm.querySelector(".ttl");if(!t){t=el("small","ttl","");nm.appendChild(t)}
 /* badge and title side by side in a flex line with a fixed gap (the title text in its own span, so it can end in "…" without running under the badge) */
 const tx=el("span","ttx","");[...t.childNodes].forEach(c=>tx.appendChild(c));t.textContent="";t.appendChild(bd);if(tx.textContent)t.appendChild(tx);t.classList.add("hb")}
function devTag(e,pr){if(!pr)return;const s=e.querySelector(":scope>.nmc")||e;if(Number.isInteger(pr.dv)&&pr.dv>0&&!(pr.nc>0))s.classList.add("dvn");if(pr.dt){e.classList.add("hasdv");e.appendChild(el("small","devb","DEV"))}}
function setFc(e,fc){if(Number.isInteger(fc)&&fc>=0&&fc<AVC.length)e.style.setProperty("--fc",AVC[fc])}
const ACU={};function accUrl(i){if(!i)return "";if(ACU[i])return ACU[i];const c=document.createElement("canvas");c.width=c.height=24;const x=c.getContext("2d"),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 if(i===1){R(5,2,14,4,"#ffd84a");[5,9,13,17].forEach(a=>R(a,0,2,3,"#ffd84a"));R(5,5,14,1,"#a87408");R(11,3,2,2,"#d3162b")}
 else if(i===2){R(5,2,14,4,"#2458c9");R(3,5,18,2,"#1b3d8f");R(9,2,6,1,"#74b8ff")}
 else if(i===3){R(10,0,4,2,"#ffd84a");R(8,2,8,2,"#d3162b");R(6,4,12,2,"#ffd84a");R(4,6,16,1,"#d3162b")}
 else if(i===4){R(3,5,18,2,"#d3162b");R(19,6,3,3,"#d3162b");R(21,8,2,3,"#d3162b")}
 else if(i===5){R(4,9,7,4,"#140f22");R(13,9,7,4,"#140f22");R(11,10,2,1,"#140f22");R(5,9,2,1,"#74b8ff");R(14,9,2,1,"#74b8ff")}
 else if(i===6){R(7,14,10,2,"#3d2210");R(5,15,3,2,"#3d2210");R(16,15,3,2,"#3d2210")}
 else if(i===7){R(5,0,14,1,"#ffe98d");R(4,1,2,1,"#ffe98d");R(18,1,2,1,"#ffe98d");R(5,2,14,1,"#e2a117")}
 else if(i===8){R(3,1,18,5,"#f4f4f4");R(2,5,3,11,"#f4f4f4");R(19,5,3,11,"#f4f4f4");for(let a=3;a<21;a+=2)for(let b=1;b<6;b+=2)R(a+(b>>1&1),b,1,1,"#d3162b");for(let b=6;b<16;b+=2){R(3,b,1,1,"#d3162b");R(20,b,1,1,"#d3162b")}R(4,1,16,1,"#151515");R(4,3,16,1,"#151515")}
 else if(i===9){R(5,0,14,2,"#2b2b2b");R(3,1,2,7,"#2b2b2b");R(19,1,2,7,"#2b2b2b");R(1,7,4,6,"#ff2e93");R(19,7,4,6,"#ff2e93");R(2,8,1,4,"#ff8fc8");R(21,8,1,4,"#ff8fc8")}
 else if(i===10){R(7,0,10,2,"#ffffff");R(5,1,14,4,"#ffffff");R(6,5,12,2,"#d9d9e3");R(9,1,1,3,"#e6e6ee");R(14,1,1,3,"#e6e6ee")}
 else if(i===11){R(2,2,20,2,"#151515");R(7,4,10,3,"#151515");R(11,1,2,1,"#151515");R(20,3,1,6,"#ffd84a");R(19,9,3,2,"#ffd84a")}
 else if(i===12){R(4,3,16,1,"#3d8f4a");[4,9,14,19].forEach((a,k)=>{R(a,1,3,3,k%2?"#ffd84a":"#ff2e93");R(a+1,2,1,1,k%2?"#ff2e93":"#ffe14d")})}
 else if(i===13){R(2,8,20,1,"#151515");R(13,8,6,5,"#151515");R(14,9,2,1,"#3a3a3a")}
 else if(LK.ACC[i])LK.ACC[i](R)
 return ACU[i]=c.toDataURL()}
/* effect particles: six <i> around the picture, the look is pure CSS (.fxl.fN in app.css) */
const EFP=[[8,70,0],[72,18,-.4],[30,8,-.8],[84,62,-1.2],[50,82,-1.6],[16,38,-2]],EFC={};
function efHtml(e){return EFC[e]||(EFC[e]='<span class="fxl f'+e+'" aria-hidden="true">'+EFP.map(q=>'<i style="--x:'+q[0]+'%;--y:'+q[1]+'%;--d:'+q[2]+'s"></i>').join("")+'</span>')}
function avHtml(pr){const I=(v,n)=>Number.isInteger(v)&&v>0&&v<n?v:0,b=I(pr.bg,BGS.length),a=I(pr.ac,ACN),m=I(pr.mv,MVS.length),ef=I(pr.ef,EFN),dv=I(pr.dv,5),
  hu=I(pr.hu,LK.HU.length),sh=I(pr.sh,LK.SH.length),fs=I(pr.fs,LK.FS.length);
 return '<span class="avx m'+m+(hu?' hu'+hu:'')+(sh?' shp'+sh:'')+(fs?' fs'+fs:'')+(dv?' dv dv'+dv:'')+'" style="background:'+BGS[b]+'">'+img(AV[avOf(pr)])+(a?'<img class="acc px" alt="" src="'+accUrl(a)+'">':"")+(ef?efHtml(ef):"")+'</span>'}
const pk=p=>{const q=p.presence;return[p.peer,q.n,q.av,q.fc,q.bg,q.ac,q.nc,q.mv,q.tt,q.ef,q.hu,q.sh,q.fs,q.ns,q.dv,q.dt,q.host?1:0].join("|")};
const avOf=(pr)=>{let a=0;for(const ch of String(pr.n))a=(a*31+ch.charCodeAt(0))>>>0;return Number.isInteger(pr.av)&&pr.av>=0&&pr.av<AV.length?pr.av:a%AVP};
function playerRow(d,p){const h=!!p.presence.host,m=!!p.isMe;d.className="pc"+(h?" host":"")+(m?" me":"");
 const av=document.createElement("span");av.className="av";av.innerHTML=avHtml(p.presence);setFc(av,p.presence.fc);
 const nm=el("span","nm"),nb=el("b","nmt",p.presence.n);nameCol(nb,p.presence.nc,p.presence.ns);devTag(nb,p.presence);nm.appendChild(nb);{const tt=p.presence.tt;if(Number.isInteger(tt)&&tt>0&&tt<TTL.length)nm.appendChild(el("small","ttl"+(LK.isDv("tt",tt)?" dvttl":""),TTL[tt]));else if(p.presence.dt)nm.appendChild(el("small","ttl",""))}badgeLine(nm,nb);
 const tg=document.createElement("span");tg.className="tgs";
 if(h){const t=document.createElement("span");t.className="tg h";t.innerHTML=img("crown")+'<span class="tgt">المضيف</span>';t.title="المضيف";tg.appendChild(t)}
 if(m){const t=document.createElement("span");t.className="tg m";t.textContent="أنت";tg.appendChild(t)}
 if(N.host&&!h&&!m&&N.room&&N.room.kick){const kb=document.createElement("button");kb.type="button";kb.className="kick";kb.textContent="طرد";kb.setAttribute("aria-label","طرد "+p.presence.n);
  kb.onclick=()=>{if(kb.disabled)return;if(kb.dataset.armed){kb.disabled=true;N.room.kick(p.peer);toast("طرد "+p.presence.n+". "+SARC.host[Math.floor(Math.random()*SARC.host.length)]);Snd.snap();return}kb.dataset.armed="1";kb.classList.add("arm");kb.textContent="تطرده فعلاً؟";setTimeout(()=>{if(!kb.disabled){delete kb.dataset.armed;kb.classList.remove("arm");kb.textContent="طرد"}},3000)};tg.appendChild(kb)}
 d.appendChild(av);d.appendChild(nm);d.appendChild(tg)}
function hset(){const b=$("#hset");if(!b)return;b.hidden=!N.host;if(!N.host)return;const c=N.cfg=N.cfg||{win:24,modes:Object.keys(MD),places:PLACES_ALL.map((_,i)=>i)};
 const mk=(id,items,isOn,tog)=>{const el=$(id);el.textContent="";items.forEach(([k,t])=>{const x=document.createElement("button");x.type="button";x.className="chip";x.textContent=t;x.setAttribute("aria-pressed",isOn(k)?"true":"false");x.onclick=()=>{tog(k);Snd.pop();hset()};el.appendChild(x)})};
 mk("#hs-win",[[12,"سريعة ١٢"],[24,"عادية ٢٤"],[36,"طويلة ٣٦"]],k=>c.win===k,k=>{c.win=k;setG({win:k})});
 mk("#hs-modes",Object.keys(MD).map(k=>[k,MD[k].tag]),k=>c.modes.includes(k),k=>{const i=c.modes.indexOf(k);if(i>=0){if(c.modes.length>1)c.modes.splice(i,1)}else c.modes.push(k)});
 mk("#hs-places",PLACES_ALL.map((t,i)=>[i,t]),k=>c.places.includes(k),k=>{const i=c.places.indexOf(k);if(i>=0){if(c.places.length>1)c.places.splice(i,1)}else c.places.push(k)});
 mk("#hs-tw",[[1,"شغّالة"],[0,"مسكّرة"]],k=>(c.tw!==false)===!!k,k=>{c.tw=!!k;Sess.save()});
 $("#tvlk").textContent=QB().replace(/#$/,"")+"?tv=1#"+N.code}
function live(g,ps){
const pn=n=>n===1?"لاعب واحد":n===2?"لاعبان":n<=10?n+" لاعبين":n+" لاعباً";
 {const dk=$("#pdock");if(N.code&&ps.length){dk.hidden=false;{const s=$("#pdsum"),t="اللاعبين ("+ps.length+") ▾";if(s.dataset.v!==t){s.dataset.v=t;s.textContent=t}}const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(pk).join(",");if(sg!==N.dsg){N.dsg=sg;fill($("#pdl"),L,playerRow)}}else{dk.hidden=true;N.dsg=""}}
 if(g.ph==="lobby"){const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(p.isMe?1:0)).join(",");if(sg!==N.psg){N.psg=sg;fill($("#pl"),L,playerRow)}
  if(N.host&&ps.length>=4&&N.h4!==N.code){N.h4=N.code;try{Meta.ev("host",{n:ps.length})}catch(e){}}}
 else if(g.ph==="plan"){const sb=subs(g,ps),mine=sb.some(p=>p.isMe),n=sb.length+(N.sub&&!mine?1:0);{const w=$("#wt"),t=(N.sub&&!mine?"خطتك وصلت، نجهّز المشهد… ":"")+"وصلت "+n+" من "+ps.length+" خطة";if(w.dataset.v!==t){w.dataset.v=t;w.textContent=t}}
  if(N.host){const A=N.arr&&N.arr.r===g.r?N.arr:(N.arr={r:g.r,o:[]});sb.forEach(p=>{if(!A.o.includes(p.peer))A.o.push(p.peer)})}waitLive(g,ps);
  if(N.host&&ps.length&&sb.length===ps.length&&!N.adv){N.adv=1;goPlay()}}
 else if(g.ph==="play")rxLive(g,ps);
 else if(g.ph==="vote"){const m=me(),v=m&&m.presence.v&&m.presence.v.r===g.r,vs=ps.filter(p=>g.o.includes(p.peer));
  const nv=vs.filter(p=>p.presence.v&&p.presence.v.r===g.r).length;
  $("#vt").textContent=(v||N.vp&&N.vp.r===g.r?"وصل صوتك! ننتظر الباقين…":N.tv?"مين أضحك فزعة؟":"مين أضحك فزعة؟ (مو نفسك)")+" ["+nv+"/"+vs.length+"]";
  // one card per plan: avatar, name, the plan, how it ended; after voting, your pick stays lit and the rest dim
  const pick=v?m.presence.v.f:N.vp&&N.vp.r===g.r?N.vp.f:"",sg=vs.map(p=>pk(p)+(p.presence.s.t||"")).join("|")+"|"+pick;if(sg!==N.vsig){const again=N.vsr===g.r;N.vsig=sg;N.vsr=g.r;fill($("#vl"),vs.filter(p=>!p.isMe&&!N.tv||N.tv),(d,p,i)=>{
   const b=el("button","vc"+(pick===p.peer?" pick":pick?" dim":"")+(again?" st":""));b.type="button";b.disabled=!!pick||N.tv;b.style.setProperty("--i",i);
   const o=(()=>{try{return planFor(g,p).outcome}catch(e){return""}})(),OL={saved:["انحلّت","ok"],absurd_win:["بالصدفة","lk"],backfire:["ارتدّت","bf"],chaotic_fail:["خربت","no"]}[o];
   const av=el("span","av");av.innerHTML=avHtml(p.presence);setFc(av,p.presence.fc);const tx=el("span","vx"),nm=el("b","",p.presence.n);nameCol(nm,p.presence.nc,p.presence.ns);devTag(nm,p.presence);tx.appendChild(nm);tx.appendChild(el("span","vp",p.presence.s.t||"بدون كلام"));
   b.appendChild(av);b.appendChild(tx);if(OL)b.appendChild(el("small","vo "+OL[1],OL[0]));if(pick===p.peer)b.appendChild(el("i","vk","صوتك"));
   b.onclick=()=>{if(b.disabled)return;N.vp={r:g.r,f:p.peer};N.room.presence({v:N.vp});Snd.win();sync()};d.appendChild(b)})}
  if(N.host&&!N.adv&&vs.every(p=>p.presence.v&&p.presence.v.r===g.r)){N.adv=1;finish()}}
 else if(g.ph==="score")scoreboard(g,ps)}
/* ===== LEADERBOARD: podium + rows. Rows enter in last round's order, each "+N" floats up and counts, the bar grows point by point
   while the total counts, then the rows slide into the new order and the top three drop onto the podium. Re-renders only when the result changes. */
const ptsAr=n=>n===1?"نقطة وحدة":n===2?"نقطتين":n>=3&&n<=10?n+" نقاط":n+" نقطة";
function scoreboard(g,ps){
 const t=g.t||{},rp=g.rp||{},gain=p=>rp[p.peer]||0,prevOf=p=>Math.max(0,t[p.peer]-gain(p));
 const L=ps.filter(p=>t[p.peer]!==undefined).sort((a,b)=>t[b.peer]-t[a.peer]||prevOf(b)-prevOf(a)||(a.peer<b.peer?-1:1));
 const O=L.slice().sort((a,b)=>prevOf(b)-prevOf(a)||L.indexOf(a)-L.indexOf(b)),solo=!!g.solo,won=!solo&&!!(L.length&&t[L[0].peer]>=WIN),over=solo&&!!g.over,lead=L[0],rn=Rules.rn(g);
 const WN=g.daily?20:solo?Math.max(12,Rules.best(),...L.map(p=>t[p.peer]||0)):WIN,hp=g.hp==null?Rules.HP:g.hp,hearts="❤️".repeat(hp)+"🖤".repeat(Math.max(0,Rules.HP-hp)),mine=lead?t[lead.peer]||0:0;
 $("#wn").textContent=won?"الفائز بالحفلة: "+lead.presence.n:g.daily?(over?"خلص تحدي اليوم!":"تحدي اليوم · "+rn+"/"+Rules.DAILY):solo?(over?"انتهت المحاولة!":"نقاطك: "+mine):L.length?"المتصدّر: "+lead.presence.n+" ":"النتيجة";
 $("#hnx").textContent=won?"لعبة جديدة":g.daily&&over?"العب لحالك":over?"محاولة جديدة":"كارثة جديدة";{const w=document.querySelector("#s8 .gu.hw");if(w&&w.firstChild)w.firstChild.textContent=won?"ننتظر المضيف يبدأ لعبة جديدة":"ننتظر المضيف يبدأ الكارثة الجاية"}
 $("#wsub").textContent=won?"خلصت الحفلة! وصل "+WIN+" نقطة قبل الكل":g.daily?Rules.dGrid(g.dg)+(over?" · "+mine+" نقطة":""):solo?(over?"وصلت للجولة "+rn+" · "+mine+" نقطة":"الجولة "+rn):L.length?"الجولة "+rn+" · أول واحد يوصل "+WIN+" نقطة يفوز":"";
 const sig=[g.r,WN,won,over,g.hp,JSON.stringify(g.rb||"")].concat(L.map(p=>pk(p)+":"+t[p.peer]+":"+gain(p))).join(",");if(sig===N.ssg)return;N.ssg=sig;
 endCard(g,ps,L,{won,over,solo,mine,rn});
 try{Meta.score(g,ps)}catch(e){console.warn(e)}
 (N.sbT||[]).forEach(clearTimeout);N.sbT=[];const later=(ms,f)=>N.sbT.push(setTimeout(()=>{if(N.ssg===sig)f()},ms)),rm=RM.matches;
 $("#s8").classList.toggle("won",won);
 const sb=$("#sb"),R=[];sb.style.setProperty("--w",WN);
 fill(sb,L,(d,p,i)=>{const pts=t[p.peer],gn=gain(p),prev=prevOf(p),o=O.indexOf(p),pp=Math.min(100,Math.round(prev/WN*100)),np=Math.min(100,Math.round(pts/WN*100));
  d.className="sbr"+(p.isMe?" me":"")+(won&&i===0?" win":"")+(i===0?" lead":"");d.style.setProperty("--i",o);
  const rk=el("span","rk r"+Math.min(o+1,4),String(o+1)),av=el("span","av");av.innerHTML=avHtml(p.presence);setFc(av,p.presence.fc);
  const m=el("div","sbm"),top=el("div","sbt"),nm=el("span","nm"),nb=el("b","nmt",p.presence.n);nameCol(nb,p.presence.nc,p.presence.ns);devTag(nb,p.presence);nm.appendChild(nb);
  {const tt=p.presence.tt;if(Number.isInteger(tt)&&tt>0&&tt<TTL.length)nm.appendChild(el("small","ttl",TTL[tt]))}badgeLine(nm,nb);top.appendChild(nm);{const k=(g.st||{})[p.peer]||0;if(k>=2){const f=el("span","stk","🔥"+k);f.title="سلسلة نجاحات: "+k;top.appendChild(f)}}if(p.isMe&&!solo)top.appendChild(el("span","tg m","أنت"));
  const bar=el("div","pbar");bar.setAttribute("role","progressbar");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(WN));bar.setAttribute("aria-valuenow",String(Math.min(pts,WN)));bar.setAttribute("aria-label",p.presence.n+": "+pts+" من "+WN);
  const f=el("i"),old=el("em");f.style.width=pp+"%";old.style.width=pp+"%";bar.appendChild(f);bar.appendChild(old);
  const gs=520+o*150,bs=gs+300,dur=Math.max(450,Math.min(1100,320+130*Math.max(1,pts-prev))),fl=gn>0?el("span","gn","+0"):null;
  if(fl){fl.style.setProperty("--at",np+"%");fl.style.animationDelay=gs+"ms";bar.appendChild(fl)}
  m.appendChild(top);m.appendChild(bar);
  {const B=(g.rb||{})[p.peer];if(B&&B.length){const bk=el("div","bk");B.forEach((x,j)=>{const q=BK[x[0]];if(!q||!x[1]&&!"SACF".includes(x[0]))return;const c=el("span","bkc k"+x[0]+(x[1]<0?" neg":""));c.innerHTML='<i aria-hidden="true">'+q[0]+'</i>'+q[1]+' <b dir="ltr">'+(x[1]>0?"+":"")+x[1]+'</b>';c.style.setProperty("--j",j);bk.appendChild(c)});bk.style.setProperty("--d",(rm?0:520+o*150)+"ms");if(bk.childElementCount)m.appendChild(bk)}}
  const sc=el("div","sbs"),pt=el("b","pt",String(Math.min(prev,99))),gp=el("small","gp"+(gn>0?"":" z"),"+"+gn);sc.appendChild(pt);sc.appendChild(el("small","of","/"+WN));sc.appendChild(gp);
  d.appendChild(rk);d.appendChild(av);d.appendChild(m);d.appendChild(sc);
  f.style.transition=rm?"none":"width "+dur+"ms steps("+Math.max(1,Math.min(WN,pts-prev))+",end) "+bs+"ms";
  requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.width=np+"%"}));
  R.push({d,rk,pt,gp,fl,i,o,pts,prev,gn,gs,bs,dur,v:prev,g:0})});
 // FLIP: hold each row where it stood last round; it slides to its new place after the bars have filled
 const tops=R.map(r=>r.d.offsetTop),end=R.reduce((a,r)=>Math.max(a,r.bs+r.dur),0)+260;
 if(!rm)R.forEach(r=>{const dy=(tops[r.o]||0)-(tops[r.i]||0);if(dy)r.d.style.translate="0 "+dy+"px"});
 const settle=()=>R.forEach(r=>{r.d.style.translate="";r.rk.textContent=String(r.i+1);r.rk.className="rk r"+Math.min(r.i+1,4)+(r.o!==r.i?" pop":"");
  if(r.o!==r.i){const up=r.o>r.i,c=el("span","chg "+(up?"up":"dn"),(up?"▲":"▼")+Math.abs(r.o-r.i));r.d.appendChild(c)}});
 const pod=$("#pod");pod.textContent="";const top3=solo?[]:L.slice(0,3),ord=top3.length>2?[1,0,2]:top3.length>1?[1,0]:top3.length?[0]:[],drop=end+420;
 ord.forEach(j=>{const p=top3[j],c=el("div","pc2 p"+(j+1)),pa=el("div","pa"),av=el("span","av"),bk=el("div","blk");av.innerHTML=avHtml(p.presence);setFc(av,p.presence.fc);pa.appendChild(av);
  if(j===0){const cr=el("span","crn");cr.innerHTML=img("crown");pa.appendChild(cr)}const pn=el("b","pn",p.presence.n);nameCol(pn,p.presence.nc,p.presence.ns);devTag(pn,p.presence);
  bk.appendChild(el("span","",String(j+1)));bk.appendChild(el("small","",ptsAr(t[p.peer])));c.appendChild(pa);c.appendChild(pn);c.appendChild(bk);
  c.style.setProperty("--k",j);c.style.setProperty("--dd",(rm?0:drop+(top3.length-1-j)*260)+"ms");pod.appendChild(c)});
 confetti(false);
 if(rm){R.forEach(r=>{r.pt.textContent=String(Math.min(r.pts,99));r.gp.classList.add("on");if(r.fl)r.fl.textContent="+"+r.gn});settle();if(won)confetti(true);return}
 const T0=performance.now();let lt=0;
 const tick=now=>{if(N.ssg!==sig)return;const e=now-T0;let more=false;
  for(const r of R){if(r.fl&&e>=r.gs){const k=Math.min(1,(e-r.gs)/420),v=Math.round(r.gn*k);if(v!==r.g){r.g=v;r.fl.textContent="+"+v}if(k<1)more=true}
   if(e<r.bs){more=true;continue}const k=Math.min(1,(e-r.bs)/r.dur),v=Math.min(99,Math.round(r.prev+(r.pts-r.prev)*k));
   if(v!==r.v){r.v=v;r.pt.textContent=String(v);if(now-lt>45){lt=now;Snd.beep(520+Math.min(v,40)*18,.035,"square",.035)}}
   if(k<1)more=true;else r.gp.classList.add("on")}
  if(more)requestAnimationFrame(tick)};
 requestAnimationFrame(tick);
 later(end,()=>{settle();if(R.some(r=>r.o!==r.i))Snd.beep(300,.25,"triangle",.05,500)});
 top3.forEach((_,j)=>later(drop+(top3.length-1-j)*260+180,()=>Snd.beep(260+(3-j)*90,.09,"square",.07,-120)));
 later(drop+(top3.length-1)*260+520,()=>{if(won){Snd.win();confetti(true)}else Snd.pop()})}
/* under the scoreboard: the round's best plan (party), the game's awards (party won), the run's record (solo) or the share card (daily) */
function endCard(g,ps,L,f){const mv=$("#mvp"),aw=$("#awd"),ds=$("#dshare"),rc=$("#rec");if(!mv)return;mv.hidden=aw.hidden=rc.hidden=ds.hidden=true;mv.textContent=aw.textContent=rc.textContent="";
 const rp=g.rp||{},mini=p=>{const a=el("span","av");a.innerHTML=avHtml(p.presence);setFc(a,p.presence.fc);return a},nmEl=(p,c)=>{const b=el("b",c||"",p.presence.n);nameCol(b,p.presence.nc,p.presence.ns);return b};
 if(!g.solo){const ids=Object.keys(rp).filter(id=>ps.some(p=>p.peer===id));if(ids.length>1){const id=ids.sort((a,b)=>rp[b]-rp[a])[0],p=ps.find(x=>x.peer===id);
  if(p&&rp[id]>0&&!f.won){mv.hidden=false;mv.appendChild(el("small","mvh","⭐ فزعة الجولة"));const r=el("div","mvr");r.appendChild(mini(p));const x=el("div","mvx");x.appendChild(nmEl(p));
   const s=p.presence.s;if(s&&s.r===g.r)x.appendChild(el("q","",s.t||"بدون كلام… بس أغراض"));r.appendChild(x);const pe=el("em","","+"+rp[id]);pe.dir="ltr";r.appendChild(pe);mv.appendChild(r)}}}
 if(f.won){const A=Rules.awards(g,ps);if(A.length){aw.hidden=false;aw.appendChild(el("h3","","🏅 جوائز الحفلة"));const gr=el("div","awg");
  A.forEach((a,i)=>{const p=ps.find(x=>x.peer===a[2]);if(!p)return;const c=el("div","awc"+(i===0?" top":""));c.style.setProperty("--i",i);c.appendChild(el("i","awi",a[0]));c.appendChild(el("small","awt",a[1]));
   const w=el("div","aww");w.appendChild(mini(p));w.appendChild(nmEl(p));c.appendChild(w);c.appendChild(el("small","awd2",a[3]));gr.appendChild(c)});aw.appendChild(gr)}}
 if(g.solo&&!f.over&&!g.daily){const hp=g.hp==null?Rules.HP:g.hp,lost=(g.rb&&L[0]&&g.rb[L[0].peer]&&"CF".includes(g.rb[L[0].peer][0][0]))&&g.tw!=="chaos",st=L[0]&&(g.st||{})[L[0].peer]||0;rc.hidden=false;rc.className="rec hp";
  rc.innerHTML='<b class="hts">'+Array.from({length:Rules.HP},(_,i)=>'<i class="'+(i<hp?"on":i===hp&&lost?"brk":"off")+'">'+(i<hp?"❤️":"🖤")+'</i>').join("")+'</b><small>'+(lost?"💔 راح قلب! ":"")+(st>=2?"🔥 سلسلة "+st+" · ":"")+"أفضل رقم لك: "+Math.max(Rules.best(),f.mine)+'</small>'}
 if(g.solo&&f.over){if(N.recG!==g.gid){N.recG=g.gid;N.rec=g.daily?Rules.dSave(g.daily,f.mine,g.dg):{best:Rules.setBest(f.mine)}}const R=N.rec||{};
  if(g.daily){rc.hidden=false;rc.innerHTML='<b class="dgrid" dir="ltr">'+Rules.dGrid(g.dg)+'</b><small>'+(R.first===false?"هذي محاولة تدريب: أول محاولة اليوم هي اللي تنحسب":"🔥 أيام ورا بعض: "+(R.streak||1))+'</small>';
   ds.hidden=false;ds.onclick=async()=>{const tx=Rules.dShare(g.daily,f.mine,g.dg);try{if(navigator.share){await navigator.share({text:tx});return}}catch(e){if(e&&e.name==="AbortError")return}toast(await copyText(tx)?"نسخنا نتيجتك، الصقها للربع":tx)}}
  else{rc.hidden=false;rc.className="rec end"+(R.best?" new":"");rc.innerHTML=R.best?'<b>🏆 رقم قياسي جديد!</b><small>'+f.mine+' نقطة · الجولة '+f.rn+'</small>':'<b>أفضل رقم لك: '+Rules.best()+'</b><small>هالمرة: '+f.mine+' نقطة · الجولة '+f.rn+'</small>';if(R.best&&!RM.matches)setTimeout(()=>{Snd.win();confetti(true)},900)}}}
function confetti(on){const c=$("#cf");if(!c)return;if(on&&!c.childElementCount){const C=["#ffe14d","#22e6ff","#ff2e93","#7cff6b","#b38bff","#ff9a3c"];
  for(let i=0;i<42;i++){const q=document.createElement("i");q.style.cssText="left:"+(Math.random()*100).toFixed(1)+"%;background:"+C[i%C.length]+";--x:"+((Math.random()-.5)*90|0)+"px;--r:"+((Math.random()*720-360)|0)+"deg;animation-delay:"+(-Math.random()*3.2).toFixed(2)+"s;animation-duration:"+(2.4+Math.random()*1.8).toFixed(2)+"s";c.appendChild(q)}}
 c.classList.toggle("on",!!on)}

$("#host").onclick=()=>enter("host",newCode());
$("#ghost2").onclick=()=>{tabTo("play");setTimeout(()=>$("#host").click(),60)};$("#gjoin3").onclick=()=>{tabTo("play");setTimeout(()=>{const g=$("#gcode");g.focus();g.scrollIntoView({block:"center",behavior:RM.matches?"auto":"smooth"})},260)};
$("#solo").onclick=()=>enter("solo");
$("#daily").onclick=()=>{N.dly=1;enter("solo")};
/* ===== profile / tabs / leave / refresh ===== */
/* profile fields: n name, a picture (-1 = by name), c frame colour, b background, h accessory, k name colour, m movement, t title,
   e effect, u picture colour, p frame shape, y frame style, w name style */
const PF={a:"av",c:"fc",b:"bg",h:"ac",k:"nc",m:"mv",t:"tt",e:"ef",u:"hu",p:"sh",y:"fs",w:"ns"};
const Prof={d:null,clean:n=>String(n||"").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,14),
 /* every value is range-checked; developer exclusives (LK.DEV) are reset for anyone who has not unlocked developer mode */
 fix(d){const dv=LK.isDev();d.n=this.clean(d.n);
  for(const f in PF){const k=PF[f],n=LK.N[k],lo=f==="a"?-1:0;let v=d[f];if(!(Number.isInteger(v)&&v>=lo&&v<n))v=lo;if(v>=0&&!dv&&LK.isDv(k,v))v=lo;if(v>0&&LK.locked(k,v))v=lo;d[f]=v}
  return d},
 load(){let d=null;try{d=JSON.parse(ls("fz_prof")||"null")}catch(e){}return this.d=this.fix(Object.assign({n:"",a:-1,c:0,b:0,h:0,k:0,m:0,t:0,e:0,u:0,p:0,y:0,w:0},d&&typeof d==="object"?d:{}))},
 save(x){const d=this.fix(Object.assign(this.d||this.load(),x));this.d=d;ls("fz_prof",JSON.stringify(d));this.apply()},
 look(d,n){d=d||this.d;return{n:n||d.n||"لاعب",av:d.a,fc:d.c,bg:d.b,ac:d.h,nc:d.k,mv:d.m,tt:d.t,ef:d.e,hu:d.u,sh:d.p,fs:d.y,ns:d.w}},
 pres(n){return this.look(this.d,n)},
 chip(e){const d=this.d,pr=this.look(d),k=JSON.stringify(pr);if(e.dataset.k===k)return;e.dataset.k=k;e.textContent="";const a=el("span","av");a.innerHTML=avHtml(pr);a.style.setProperty("--fc",AVC[d.c]);const n=el("span","",pr.n);nameCol(n,pr.nc,pr.ns);e.appendChild(a);e.appendChild(n)},
 apply(){const d=this.d;if(document.activeElement!==$("#nm"))$("#nm").value=d.n;
  this.chip($("#who"));pvDraw(d);try{Studio.refresh()}catch(e){}
  if(N.room&&N.code)Promise.resolve(N.room.presence(Object.assign(this.pres(),(typeof Dev!=="undefined")?Dev.pres():{}))).catch(()=>{});sync()}};
/* the developer's aura + badge (only on a developer's own page) */
const devLook=()=>{try{return Dev.on()?Dev.pres():{}}catch(e){return{}}};
/* live preview of the character (home card + studio stage): re-rendered only when the look changes, so typing the name never restarts its animation */
function pvDraw(d,box){const pv=box||$("#pv");if(!pv)return;const pr=Prof.look(d),dp=devLook();pr.av=d.a<0?avOf({n:d.n||"لاعب"}):d.a;pr.dv=dp.dv|0;
 const key=JSON.stringify([pr.av,pr.bg,pr.ac,pr.mv,pr.fc,pr.ef,pr.hu,pr.sh,pr.fs,pr.dv]);
 if(pv.dataset.k!==key){pv.dataset.k=key;pv.innerHTML='<div class="pvs"><span class="av">'+avHtml(pr)+'</span></div><b class="pvn"></b><small class="pvt"></small>';pv.querySelector(".av").style.setProperty("--fc",AVC[d.c]);pv.style.setProperty("--fc",AVC[d.c])}
 const n=pv.querySelector(".pvn");if(n.textContent!==(d.n||"لاعب"))n.textContent=d.n||"لاعب";nameCol(n,d.k,d.w);if(dp.dv&&!(d.k>0))n.querySelector(".nmc").classList.add("dvn");
 const t=pv.querySelector(".pvt"),tt=d.t>0?TTL[d.t]:"";if(t.textContent!==tt)t.textContent=tt}
function pvPop(sel){const s=document.querySelector((sel||"#pv")+" .pvs");if(!s)return;s.classList.remove("pop");void s.offsetWidth;s.classList.add("pop");clearTimeout(s._pt);s._pt=setTimeout(()=>s.classList.remove("pop"),420);   /* the pop must end, or it would stop the idle movement */
 if(RM.matches||!s.animate)return;
 const C=["#ffe14d","#22e6ff","#ff2e93","#7cff6b"];for(let i=0;i<10;i++){const q=el("i","spk"),a=i/10*Math.PI*2,r=44+Math.random()*26;q.style.background=C[i%4];s.appendChild(q);
  q.animate([{transform:"translate(0,0)",opacity:1},{transform:"translate("+(Math.cos(a)*r|0)+"px,"+(Math.sin(a)*r|0)+"px)",opacity:0}],{duration:560,easing:"steps(7,end)"}).onfinish=()=>q.remove()}}
/* a random look: public items only, unless the developer asks for one from the developer menu */
function rndLook(dev){const R=a=>a[Math.floor(Math.random()*a.length)],from=k=>(dev?LK.pub(k).concat(LK.dev(k)):LK.pub(k)).filter(i=>!LK.locked(k,i)),x={};for(const f in PF)x[f]=R(from(PF[f]));if(Math.random()<.35)x.p=0;if(Math.random()<.4)x.y=0;if(Math.random()<.5)x.u=0;return x}
function rndRoll(dev,done){if(N.rndT)return;let k=0;const step=()=>{const x=rndLook(dev);
  if(++k<10){const v=Object.assign({},Prof.d,x);pvDraw(v);try{Studio.preview(v)}catch(e){}pvPop();Snd.beep(380+k*55,.05,"square",.045);N.rndT=setTimeout(step,60+k*14)}else{N.rndT=0;Prof.save(x);pvPop();Snd.win();done&&done()}};step()}
const pick=x=>{Prof.save(x);pvPop();Snd.pop()};
Prof.load();
$("#rnd").onclick=()=>rndRoll(false);
$("#nm").addEventListener("input",()=>Prof.save({n:$("#nm").value}));
const navH=()=>document.documentElement.style.setProperty("--nh",$("#nav").offsetHeight+"px");navH();addEventListener("resize",navH);
$("#ver").textContent="v"+VERSION;$("#sver").textContent="v"+VERSION;if(DEBUG){$("#tdbg").style.display="";document.body.classList.add("dbg")}

/* PC: a screen is as tall as the window (see «PC» in app.css). --fz grows it on a big screen and, when it still has more to show than there is
   room for, steps it down until all of it fits; under 58% it stops and the page scrolls. */
const WIDE=matchMedia("(min-width:700px) and (hover:hover)");let fitQ=0;
const fitOn=()=>document.querySelector("body.intab .scr.tab.on")||document.querySelector(".scr.on:not(.tab)");
function fit(){fitQ=0;const s=fitOn();if(!s)return;const D=document.documentElement,set=z=>{const v=z===1?"":z.toFixed(3);if(s.style.getPropertyValue("--fz")!==v)v?s.style.setProperty("--fz",v):s.style.removeProperty("--fz")};
 if(!WIDE.matches)set(1);
 else{const tv=document.body.classList.contains("tv"),w=innerWidth,h=innerHeight;
  // how many times its place the fullest part of the screen takes: the page itself, or a column whose contents stick out of it
  const over=()=>{let m=D.scrollHeight>h?D.scrollHeight/h:1;s.querySelectorAll(":scope>.pcw,:scope>#sb,:scope>.vdc,:scope>.pcard").forEach(c=>{if(c.offsetParent&&c.clientHeight&&c.scrollHeight>c.clientHeight+2)m=Math.max(m,c.scrollHeight/c.clientHeight)});return m};
  let z=Math.max(1,Math.min(tv?1.7:1.5,h/(tv?700:820),w/(tv?1240:1300)));set(z);for(let i=0;i<10&&z>.58;i++){const m=over();if(m===1)break;z=Math.max(.58,z/Math.min(1.25,Math.max(1.02,Math.sqrt(m))));set(z)}}
 fitMO.takeRecords()}
var fitMO;const fitSoon=()=>{if(!fitQ)fitQ=requestAnimationFrame(fit)};
addEventListener("resize",fitSoon);addEventListener("orientationchange",fitSoon);
fitMO=new MutationObserver(fitSoon);fitMO.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","style"]});fitSoon();

/* always-on 3D: background diorama behind every menu screen + 3D item icons once WebGL/Three is ready */
/* warm the 3D engine only once the menu is idle (needed by the intro/stage, not by any menu) */
(window.requestIdleCallback||(f=>setTimeout(f,2500)))(()=>V3.load(),{timeout:6000});
/* the players list shuts on a click anywhere else; a row too wide for the window (the menu's tabs, the studio's) moves with the mouse wheel */
addEventListener("pointerdown",e=>{const d=$("#pdock");if(d.open&&!d.contains(e.target))d.open=false});
addEventListener("wheel",e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.target.closest)return;const d=e.deltaY*(e.deltaMode?32:1);
 // in the lobby and the group, the wheel moves the list of players wherever the pointer is
 const s=WIDE.matches&&e.target.closest("#s5,#tg"),l=s&&!e.target.closest("#pl,#pl2,.hset")&&s.querySelector("#pl,#pl2");if(l&&l.scrollHeight>l.clientHeight+1){l.scrollTop+=d;return}
 const r=e.target.closest("#tabs,.st-rail");if(!r||r.scrollWidth<=r.clientWidth+1)return;
 r.scrollLeft+=(getComputedStyle(r).direction==="rtl"?-1:1)*d;e.preventDefault()},{passive:false});
/* connection indicator, boot screen, keyboard shortcuts */
/* write text / a class only when it changes: the 700 ms room loop would otherwise rewrite the same words every tick (layout + observers for nothing) */
const setTx=(e,t)=>{if(e&&e.textContent!==t)e.textContent=t},setCl=(e,c)=>{if(e&&e.className!==c)e.className=c};
function cnSet(){const el=$("#cn"),t=$("#cnt2");if(!el)return;let k="on",m="متصل";if(!navigator.onLine){k="off";m="بلا إنترنت"}else if(N.room&&N.code&&LINK.t){k="wait";m="نعيد الاتصال"}setCl(el,"cn "+k);if(t.dataset.v!==m){t.dataset.v=m;t.textContent=m}}
addEventListener("online",cnSet);addEventListener("offline",cnSet);setInterval(cnSet,2000);cnSet();
(function(){const hide=()=>{const b=$("#boot");if(b){b.classList.add("off");setTimeout(()=>b.remove(),450);stag(document.querySelector(".scr.on"))}};const go=()=>{const done=()=>{try{TLC.clear()}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(hide))};try{Promise.race([document.fonts.load("700 20px PX"),new Promise(r=>setTimeout(r,1800))]).then(done,done)}catch(e){done()}};if(document.readyState==="complete")go();else addEventListener("load",go);setTimeout(hide,3000)})();
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const tg=e.target,typing=tg&&(tg.tagName==="INPUT"||tg.tagName==="TEXTAREA");
 if(e.key==="Escape"){const d=$("#pdock");if(d.open){d.open=false;return}if(typing){tg.blur();return}if(T.cur!=="play")tabTo("play");return}
 if(typing||e.key!=="Enter")return;const on=document.querySelector(".scr.on .btn:not(:disabled):not(.g)");if(on&&tg.tagName!=="BUTTON"){e.preventDefault();on.click()}});

{const nv=$("#nav"),tg=$("#ntg"),set=o=>{nv.classList.toggle("off",o);document.body.classList.toggle("nvoff",o);tg.textContent=o?"☰":"✕";tg.setAttribute("aria-expanded",String(!o));tg.setAttribute("aria-label",o?"إظهار القائمة العلوية":"إخفاء القائمة العلوية")};
 tg.onclick=()=>set(!nv.classList.contains("off"));set(true)}
const T={cur:"play"};N.emp=0;
const TABS={group:"tg",set:"ts",dbg:"td",dev:"tdv",ach:"ta"};
function tabTo(n){if(!TABS[n]&&n!=="play")n="play";if(n==="dev"&&!((typeof Dev!=="undefined")&&Dev.on()))n="play";{const was=document.querySelector(".scr.tab.on")||(!document.body.classList.contains("intab")&&document.querySelector(".scr.on:not(.tab)"));unleave(TABS[n]?$("#"+TABS[n]):document.querySelector(".scr.on:not(.tab)"));if(was&&was.id!==TABS[n]&&(TABS[n]||was.classList.contains("tab")))leave(was)}document.querySelectorAll("#tabs button").forEach(b=>{const on=b.dataset.tab===n;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
 document.querySelectorAll(".scr.tab").forEach(x=>x.classList.toggle("on",x.id===TABS[n]));document.body.classList.toggle("intab",!!TABS[n]);T.cur=n;
 if(n==="group"){N.sg2="";renderGroup()}if(n==="dbg")renderDbg();if(n==="set"){renderLog();renderHow()}if(n==="ach")try{Meta.render()}catch(e){console.warn(e)}if(n==="dev")Dev.render();window.scrollTo(0,0);if(TABS[n])stag($("#"+TABS[n]));navSync()}
document.querySelectorAll("#tabs button[data-tab]").forEach(b=>b.onclick=()=>{tabTo(b.dataset.tab);if(matchMedia("(max-width:899px)").matches)setTimeout(()=>{const n=$("#nav");if(!n.classList.contains("off"))$("#ntg").click()},260)});   /* phones: picking a tab folds the menu back up */
function renderGroup(){const inRoom=!!(N.room&&N.code);$("#tgs").textContent=inRoom?(N.host?"أنت المضيف. تقدر تطرد أي لاعب من القائمة":"أنت داخل الحفلة"):"لست في حفلة الآن. افتح وحدة وشارك الكود، أو ادخل بكود صاحبك.";
 for(const id of["gc2","qr2","gshare2","pl2","leave2"])$("#"+id).style.display=inRoom?"":"none";$("#gempty").style.display=inRoom?"none":"";
 if(!inRoom){const d=Prof.d,me=d.a<0?avOf({n:d.n||"لاعب"}):d.a,k=me+"|"+d.b+"|"+d.h;if($("#gav").dataset.k!==k){$("#gav").dataset.k=k;
  const o=[(me+7)%AVP,me,(me+13)%AVP];$("#gav").innerHTML=o.map((a,i)=>'<span class="av g'+i+'" style="--fc:'+AVC[i===1?d.c:(d.c+i*3)%AVC.length]+'">'+avHtml(i===1?{av:a,bg:d.b,ac:d.h}:{av:a,bg:(d.b+i*2)%BGS.length})+'</span>').join('')}return}
 $("#gc2").textContent=N.code;const u=QB()+N.code;if(N.qrk!==u){N.qrk=u;qr($("#qr2"),u)}
 const ps=peers(),L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(p.isMe?1:0)+(N.host?1:0)).join(",");
 if(sg!==N.sg2){N.sg2=sg;fill($("#pl2"),L,playerRow)}}
function renderDbg(){$("#dbgp").textContent=["version v"+VERSION,"api "+API,"last error: "+(Gem.last||"-"),"last plan: "+(Gem.lastPlan||"-"),Z3.line(),"room "+(N.code||"-")+" host="+N.host,"peers "+(N.room?peers().length:0),"net "+(N.room&&N.room.stats?JSON.stringify(N.room.stats()):"-"),"scenarios "+(window.SCN?SCN.count:"NOT LOADED")+" used(session) "+(N.usedS||[]).length].join("\n")}
function leaveToMenu(msg){clearInterval(N.poll);clearInterval(N.tk);N.poll=0;clearTimeout(N.tm);Eng.stop();try{N.room&&N.room.leave&&N.room.leave()}catch(e){}
 N.room=null;N.gl=null;N.code="";N.host=false;N.psg="";N.sg2="";N.qrk="";N.used=new Set();N.cats=[];N.usedS=[];N.placesS=[];N.pw={};N.tv=0;N.cfg=null;N.ssg="";(N.sbT||[]).forEach(clearTimeout);N.sbT=[];confetti(false);document.body.classList.remove("tv");N.ent=0;N.busy=0;N.sub=0;G.sel=[];LINK.t="";
 document.body.classList.remove("host");Sess.drop();
 try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 $("#join").style.display="none";$("#host").style.display="";$("#solo").style.display="";$("#daily").style.display="";$("#retry").style.display="none";
 tabTo("play");show(1);$("#msg").textContent=msg||"";Prof.apply();try{Meta.home()}catch(e){}}
/* leaving a live room needs a second tap within 3 s; outside a room the same buttons just go back to the start screen */
for(const id of["leave5","leave2","leave3","nhome"]){const b=$("#"+id),t0=b.innerHTML;let at=0;const reset=()=>{clearTimeout(at);at=0;b.classList.remove("arm");b.innerHTML=t0};
 b.onclick=()=>{if(N.room&&N.code&&!at){at=setTimeout(reset,3000);b.classList.add("arm");b.textContent="متأكد تبي تطلع من الحفلة؟";Snd.snap();return}reset();leaveToMenu()}}
$("#jback").onclick=()=>leaveToMenu();
/* Settings: what's new in each version */
function renderLog(){const box=$("#clog");if(!box||box.childElementCount)return;const MO=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
 CHANGELOG.forEach((c,i)=>{const d=el("details","cl");d.open=i===0;d.style.setProperty("--i",Math.min(i,8));const sm=el("summary"),v=el("b","cv","v"+c.v),[y,m,dd]=c.d.split("-").map(Number);v.dir="ltr";
  sm.appendChild(v);sm.appendChild(el("span","ct",c.t));sm.appendChild(el("span","cd",dd+" "+MO[m-1]+" "+y));if(c.v===VERSION)sm.appendChild(el("span","cnew","جديد"));d.appendChild(sm);
  const ul=el("ul");c.i.forEach(x=>ul.appendChild(el("li","",x)));d.appendChild(ul);box.appendChild(d)})}
/* Settings: how to play (the rules, the scoring lines, the twists and the jokers) */
function renderHow(){const b=$("#howb");if(!b||b.childElementCount)return;const sec=(h,rows)=>{b.appendChild(el("h4","",h));const u=el("ul");rows.forEach(r=>{const li=el("li");li.innerHTML='<i aria-hidden="true">'+r[0]+'</i><span><b>'+r[1]+'</b> '+r[2]+'</span>';u.appendChild(li)});b.appendChild(u)};
 sec("الجولة",[["🌪","كارثة","تصير قدامك بثلاثي الأبعاد."],["🎒","الشنطة","اختر الأغراض حسب نوع الجولة، واكتب خطتك بسطر."],["🎬","المشهد","تشوف فزعة كل واحد تتمثّل، وتتفاعل بالإيموجي."],["🗳","التصويت","صوّت لأضحك فزعة (مو فزعتك)."]]);
 sec("النقاط",[["✅","نجاة","+٢"],["🍀","بالحظ","+١"],["💀","صعبة","+١ إذا انحلّت الجولة الصعبة"],["⚡","الأسرع","+١ لأسرع فزعة ناجحة"],["😂","الضحك","+١ لكل صوت"],["🔥","على نار","+١ كل جولة بعد ٣ نجاحات ورا بعض"]]);
 sec("الجوكرات (كل واحد مرة بالحفلة)",Object.keys(JKS).map(k=>[JKS[k].ic,JKS[k].t,JKS[k].d]));
 sec("مفاجآت الجولات",TWK.map(k=>[TWS[k].ic,TWS[k].t,TWS[k].d]));
 sec("العب لحالك",[["❤️","ثلاث قلوب","كل فزعة تخرب تاخذ قلب. كم جولة تصمد؟"],["🗓","تحدي اليوم","خمس كوارث نفسها للكل كل يوم، وشارك نتيجتك."]])}
$("#gshare2").onclick=()=>shareInvite();
const normCode=h=>{try{h=decodeURIComponent(h||"")}catch(e){}return h.replace(/^#\/?/,"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"")},hc0=normCode(location.hash);let hc=hc0;
{const sess=Sess.get();
 /* reload inside a room: go straight back in (host: same code + game state; guest: same id, so same score) */
 let rl=0;try{rl=performance.getEntriesByType("navigation")[0].type==="reload"}catch(e){}
 if(sess&&GC.valid(sess.c)&&(hc===sess.c||rl&&!hc)){hc="";$("#msg").textContent=sess.r==="host"?"نرجّع حفلتك…":"نرجّعك للحفلة…";
  const go=()=>enter(sess.r==="tv"?"tv":sess.r==="host"?"host":"join",sess.c,sess.r==="host"?sess:null);
  if(document.readyState==="complete")setTimeout(go,60);else addEventListener("load",()=>setTimeout(go,60))}
 else if(sess)Sess.drop()}
if(/^[A-Z0-9]{4,8}$/.test(hc)&&/[?&]tv=1/.test(location.search)){$("#host").style.display="none";$("#solo").style.display="none";$("#daily").style.display="none";$("#join").style.display="";$("#join").textContent="افتح شاشة الديوانية";$("#join").onclick=()=>enter("tv",hc)}
else if(/^[A-Z0-9]{4,8}$/.test(hc)){$("#host").style.display="none";$("#solo").style.display="none";$("#daily").style.display="none";$("#join").style.display="";$("#join").onclick=()=>enter("join",hc)}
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
async function shareInvite(){if(!N.code||N.shr)return;N.shr=1;const url=inviteLink(N.code),data={title:I18N.en()?"faz3ah":"فزعة",text:I18N.tr("تعال فزّع معي في فزعة! الكود:")+" "+N.code,url};
 try{if(typeof navigator.share==="function"){try{await navigator.share(data);return}catch(e){if(e&&e.name==="AbortError")return}}
  toast(await copyText(url)?"نسخنا لك الرابط":"انسخ الرابط يدوياً: "+url)}finally{N.shr=0}}
$("#gshare").onclick=()=>shareInvite();
$("#snd").onclick=e=>{Snd.on=!Snd.on;const t=Snd.on?"الصوت: شغّال":"الصوت: مسكّر";$("#snd").textContent=t;$("#snd2").textContent=t};
$("#snd2").onclick=()=>$("#snd").click();
document.querySelectorAll("[data-lang]").forEach(b=>{b.classList.toggle("on",b.dataset.lang===I18N.lang);b.onclick=()=>{if(b.dataset.lang!==I18N.lang)I18N.set(b.dataset.lang)}});Prof.apply();
$("#skip").onclick=()=>{if($("#skip").disabled||!N.host)return;const g=N.gl;if(!g||g.ph!=="intro")return;N.irdy=g.r;clearTimeout(N.tm);Snd.pop();setG({ph:"plan"})};
$("#rep2").onclick=tap($("#rep2"),700,()=>{const g=N.lastG||N.gl;if(g&&g.ph==="intro"){if(!$("#skip").disabled)N.irdy=g.r;intro()}});
// desktop: Enter / ← also presses «التالي» for the host when it is unlocked
document.addEventListener("keydown",e=>{if(!N.host||e.isComposing||!/^(Enter|ArrowLeft)$/.test(e.key)||/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test((e.target&&e.target.tagName)||""))return;const b=document.querySelector("#s2.on #skip:not([disabled]),#s4.on #hnx4:not([disabled])");if(b){e.preventDefault();b.click()}});
$("#clr").onclick=()=>{G.sel=[];Case.mark();gate();Snd.pop()};

// A plan must have real text (>=3 letters/digits) before it can be sent. The solo-only "بدون خطة" button is the only way to send an empty plan (to the AI's empty_plan path).
const planText=()=>$("#plan").value.replace(/[\s\u200e\u200f]+/g," ").trim();
const planLong=()=>Rules.tw()==="short"&&Rules.words(planText())>3;
const planOk=()=>planText().replace(/[^\u0621-\u064Aa-zA-Z0-9\u0660-\u0669]/g,"").length>=3&&!planLong();
function gate(show){const ok=planOk(),lg=planLong();$("#run").disabled=!ok||!!N.sub;$("#pmsg").textContent=lg?"🤐 ثلاث كلمات بس! عندك "+Rules.words(planText()):show&&!ok?"اكتب فزعتك أول قبل ما ترسل. "+SARC.empty[N.emp++%SARC.empty.length]:"";
 const wc=$("#wcnt");if(wc){const sh=Rules.tw()==="short";wc.hidden=!sh;if(sh){const n=Rules.words(planText());wc.textContent=n+"/3";wc.classList.toggle("over",n>3)}}}
function gateWarn(){const p=$("#plan");gate(true);p.classList.remove("shk");void p.offsetWidth;p.classList.add("shk");Snd.snap();p.focus()}
async function submitPlan(empty){if(N.sub)return;
 if(empty){if(N.code||!G.sel.length){$("#pmsg").textContent=G.sel.length?"":"اختر غرض أول";if(!G.sel.length)Snd.snap();return}}
 else if(!planOk()){gateWarn();return}
 const text=empty?"":planText();N.sub=1;$("#run").disabled=true;
 const hp=peers().find(p=>p.presence.host),r=hp&&hp.presence.g?hp.presence.g.r:(N.gl&&N.gl.r)||0,items=G.sel.map(id=>getItem(id)).filter(Boolean),sc=D.sc[G.sc];
 Snd.pop();show(6);$("#aist").textContent="لحظة نجهّز المشهد…";sync();
 let pl=null;try{pl=await Gem.plan(sc,items,text)}catch(e){Gem.why="خطأ: "+e.message}
 {const fo=(typeof Dev!=="undefined")&&Dev.fo();if(fo&&items.length){const f=AI.validate(AI.gen(sc,items,text,fo));if(f){if(pl&&pl.verdict)f.verdict=pl.verdict;pl=f}}}   /* developer: the outcome of my own plan */
 const sb={r,i:G.sel.slice(),t:text.slice(0,90)};if(pl){const e=fitPlan(pl);if(e)sb.p=e}
 if(N.jx&&!Rules.jused("x")){sb.j="x2";Rules.juse("x");try{Meta.ev("joker",{j:"x"})}catch(e){}}N.jx=0;
 $("#aist").textContent=sb.p?"المشهد من الذكاء الاصطناعي":"";if(DEBUG){const ln=Gem.dbgLine(!!sb.p);$("#aist").textContent=(sb.p?"المشهد من الذكاء الاصطناعي — ":"")+ln;Gem.lastPlan=ln;$("#aist").textContent+=" | "+Z3.line();console.info(ln,Gem.dg)}{const b=$("#srcb");b.className="srcb "+(sb.p?"ai":"fb");b.textContent=sb.p?"تمثيل ذكاء اصطناعي":"بديل احتياطي"}if(DEBUG&&!sb.p)console.warn("AI plan fallback:",Gem.why);
 if(N.room)N.room.presence({s:sb})}
$("#run").onclick=()=>submitPlan(false);
/* while typing: what the game already understands from the plan (its actions, the picked items it names). It never tells
   which items are right; it only shows how the sentence is read, so a player learns to say WHAT they do WITH WHAT. */
function planRead(){const box=$("#pread");if(!box)return;const t=planText();if(t.length<3||typeof Verdict==="undefined"){box.hidden=true;box.textContent="";return}
 const its=G.sel.map(id=>getItem(id)).filter(Boolean),R=Verdict.read(D.sc[G.sc]||{},t,its);   // LEX reads Arabic in any spelling, and English names/verbs too
 const miss=its.filter(i=>!R.named.includes(i.n));box.textContent="";box.hidden=false;
 const ch=(k,txt)=>{const c=el("span","pr-c "+k,txt);box.appendChild(c)};
 box.appendChild(el("b","pr-h",R.acts.length||R.named.length?"اللعبة فاهمة:":"اللعبة للحين ما فهمت وش بتسوي"));
 R.acts.slice(0,4).forEach(a=>LEX.byK[a]&&ch("a",LEX.chip(a)));R.named.forEach(n=>ch("i",n));
 if(miss.length&&its.length){box.appendChild(el("small","pr-m","اذكر بخطتك:"));miss.slice(0,2).forEach(i=>ch("m",i.n))}
 else if(!R.acts.length)box.appendChild(el("small","pr-m","قول وش تسوي بالغرض: ترمي، تضرب، تدخّل، تلزق، تسحب، ترش…"))}
$("#plan").addEventListener("input",()=>{gate(false);planRead()});
$("#plan").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(e.isComposing)return;submitPlan(false)}});
$("#hgo").onclick=goPlay;
$("#start").onclick=()=>startRound();$("#hnx").onclick=()=>startRound();
$("#hnx4").onclick=tap($("#hnx4"),900,()=>{if(!N.host||!N.gl||N.gl.ph!=="play")return;Snd.pop();advance()});$("#hfin").onclick=tap($("#hfin"),900,finish);$("#rep").onclick=tap($("#rep"),700,stage);
navSync();
