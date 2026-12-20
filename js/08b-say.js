/* ===== ANNOUNCEMENTS («إعلان المطوّر») =====
   Every open game keeps one tiny WebSocket to the worker (/live/ws, a hibernating Durable Object: an idle socket costs nothing).
   The developer types a line in the dev tab; the worker pushes it to every socket at once and it drops in at the top of every
   screen: name + DEV badge, rainbow text, a fanfare and an optional effect (confetti, shake, disco).
   Inside a party the same line also rides on the developer's presence, so the room gets it even before the worker answers.
   Each line has an id: whichever path brings it first shows it, the other is ignored. The text is only ever set as textContent. */
const Ann=(()=>{const KEEP=60000,MAX=140,seen=new Set(),q=[];let busy=0,hT=0,tT=0;
 const WSU=(()=>{try{const u=new URL(API);return(u.protocol==="http:"?"ws:":"wss:")+"//"+u.host+"/live/ws"}catch(e){return""}})();
 const SAYU=API.replace(/\/api\/ai$/,"/live/say");
 const local=/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname)&&!/[?&]say=1/.test(location.search);
 /* ---- the banner ---- */
 const box=document.createElement("div");box.id="ann";box.setAttribute("role","status");box.setAttribute("aria-live","assertive");box.setAttribute("data-notr","");box.setAttribute("data-nopx","");box.hidden=true;document.body.appendChild(box);
 const RMq=matchMedia("(prefers-reduced-motion: reduce)");
 const fan=()=>{try{[392,523,659,784,1047].forEach((f,i)=>setTimeout(()=>Snd.beep(f,.12,"square",.06),i*70));setTimeout(()=>Snd.beep(1568,.25,"triangle",.05),380)}catch(e){}};
 function fx(k){if(RMq.matches)return;const b=document.body;
  if(k===1){try{confetti(true);setTimeout(()=>{if(!document.querySelector("#s8.on"))confetti(false)},4200)}catch(e){}}
  else if(k===2){b.classList.remove("ann-shk");void b.offsetWidth;b.classList.add("ann-shk");setTimeout(()=>b.classList.remove("ann-shk"),900)}
  else if(k===3){b.classList.add("ann-disco");setTimeout(()=>b.classList.remove("ann-disco"),3600)}}
 function next(){const s=q.shift();if(!s){busy=0;box.hidden=true;return}busy=1;box.hidden=false;
  box.innerHTML='<div class="an-card"><div class="an-hd"><span class="pxi pxi-mega an-mic" aria-hidden="true"></span><b class="an-n"></b><span class="an-dev">DEV</span><span class="an-t">إعلان</span></div><p class="an-m" dir="auto"></p><i class="an-bar"></i></div>';
  box.querySelector(".an-n").textContent=s.n||"Dev";const p=box.querySelector(".an-m"),m=String(s.m),dur=Math.min(11000,4200+m.length*65);
  box.querySelector(".an-bar").style.animationDuration=dur+"ms";
  box.classList.remove("off");void box.offsetWidth;box.classList.add("on");fan();fx(s.fx|0);try{navigator.vibrate&&navigator.vibrate([20,40,20])}catch(e){}
  /* typewriter, a few letters per frame (whole text at once when motion is reduced) */
  clearInterval(tT);if(RMq.matches)p.textContent=m;else{const ch=[...m];let i=0;p.textContent="";tT=setInterval(()=>{i=Math.min(ch.length,i+Math.max(1,Math.ceil(ch.length/40)));p.textContent=ch.slice(0,i).join("");if(i>=ch.length)clearInterval(tT)},24)}
  clearTimeout(hT);hT=setTimeout(hide,dur);box.onclick=hide}
 function hide(){clearTimeout(hT);clearInterval(tT);if(!busy)return;box.classList.remove("on");box.classList.add("off");setTimeout(()=>{box.classList.remove("off");next()},RMq.matches?0:320)}
 function show(s){if(!s||typeof s.m!=="string"||!s.m.trim()||seen.has(s.id))return false;seen.add(s.id);if(seen.size>200)seen.delete(seen.values().next().value);
  q.push({id:s.id,m:s.m.slice(0,MAX),n:String(s.n||"Dev").slice(0,24),fx:s.fx|0});if(q.length>4)q.shift();if(!busy)next();return true}
 /* ---- the socket every game keeps open ---- */
 let ws=null,n=0,rT=0,up=0;
 const later=()=>{clearTimeout(rT);if(document.hidden)return;rT=setTimeout(dial,Math.min(120000,1200*Math.pow(1.8,n++)))};
 function dial(){clearTimeout(rT);if(local||!WSU||!window.WebSocket||ws||document.hidden||navigator.onLine===false)return;
  try{ws=new WebSocket(WSU)}catch(e){ws=null;return later()}
  ws.onopen=()=>{n=0;up=1};
  ws.onmessage=e=>{if(e.data==="pong")return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(m&&m.say&&Date.now()-(m.say.t||0)<KEEP*5)show(m.say)};
  ws.onclose=()=>{ws=null;up=0;later()};ws.onerror=()=>{}}
 setInterval(()=>{try{ws&&ws.readyState===1&&ws.send("ping")}catch(e){}},30000);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden&&!ws){n=0;dial()}});
 addEventListener("online",()=>{if(!ws){n=0;dial()}});
 if(document.readyState==="complete")setTimeout(dial,900);else addEventListener("load",()=>setTimeout(dial,900));
 /* ---- inside a party: the developer's presence carries the line too (fast path, no server) ---- */
 function peek(ps){for(const p of ps||[]){const s=p.presence&&p.presence.say;if(s&&s.id&&!p.isMe&&Math.abs(Date.now()-(s.t||0))<KEEP)show(s)}}
 /* ---- the developer side (dev tab) ---- */
 const KT="fz_dvk",PRE=["هلا والله بالجميع","Admin abuse! الكل يجي الحين","تحديث جديد نزل، جرّبوه!","مين بطل الفزعة اليوم؟","الليلة كل الجولات نار"];
 let to="all",fxk=0,wired=0;
 const rid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-3);
 const tok=()=>ls(KT)||"";
 async function keyFrom(pw){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("faz3ah-say|"+pw));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
 async function remember(pw){try{ls(KT,await keyFrom(pw))}catch(e){}}
 const st=(t,k)=>{const e=$("#dvss");if(!e)return;e.textContent=t;e.dataset.k=k||""};
 function paint(){const el=$("#dvsay");if(!el)return;
  el.querySelectorAll("#dvsto button").forEach(b=>b.classList.toggle("on",b.dataset.v===to));
  el.querySelectorAll("#dvsfx button").forEach(b=>b.classList.toggle("on",+b.dataset.v===fxk));
  const need=to==="all"&&!tok();$("#dvsk").hidden=!need;$("#dvsgo").disabled=need;
  const m=$("#dvsm");$("#dvsc").textContent=[...m.value].length+"/"+MAX}
 function wire(){if(wired||!$("#dvsay"))return;wired=1;const m=$("#dvsm");
  $("#dvsq").innerHTML="";PRE.forEach(t=>{const b=document.createElement("button");b.type="button";b.className="chip";b.dir="auto";b.textContent=t;b.onclick=()=>{m.value=t;paint();m.focus();Snd.pop()};$("#dvsq").appendChild(b)});
  m.addEventListener("input",paint);m.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.isComposing){e.preventDefault();send()}});
  $("#dvsto").querySelectorAll("button").forEach(b=>b.onclick=()=>{to=b.dataset.v;Snd.pop();paint()});
  $("#dvsfx").querySelectorAll("button").forEach(b=>b.onclick=()=>{fxk=+b.dataset.v;Snd.pop();paint()});
  $("#dvsgo").onclick=send;
  $("#dvsk").addEventListener("submit",async e=>{e.preventDefault();const pw=$("#dvskp").value.trim().toLowerCase();if(!pw)return;
   let h="";try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(pw));h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(x){}
   if(h!==LK.H){st("كلمة السر غلط","bad");Snd.snap();return}await remember(pw);$("#dvskp").value="";st("تمام، الإعلانات شغّالة ✓","ok");Snd.win();paint()})}
 let sending=0,clr=0;
 async function send(){const m=$("#dvsm"),txt=m.value.replace(/\s+/g," ").trim().slice(0,MAX);if(!txt||sending){if(!txt){m.focus();Snd.snap()}return}
  if(!(typeof Dev!=="undefined"&&Dev.on()))return;
  const s={id:rid(),m:txt,n:(Prof.d&&Prof.d.n)||"Dev",fx:fxk,t:Date.now()};
  show(s);   // the developer sees it at once
  const inRoom=!!(N.room&&N.code&&!N.tv);
  if(inRoom){try{N.room.presence({say:s})}catch(e){}clearTimeout(clr);clr=setTimeout(()=>{try{N.room&&N.room.presence({say:null})}catch(e){}},30000)}
  if(to==="room"){st(inRoom?"وصل لحفلتك ("+(peers().length-1)+") ✓":"مو داخل حفلة: شفته أنت بس",inRoom?"ok":"bad");m.value="";paint();return}
  sending=1;$("#dvsgo").disabled=true;st("يرسل…","");const t0=performance.now();
  try{const r=await fetch(SAYU,{method:"POST",headers:{"Content-Type":"text/plain"},body:JSON.stringify({k:tok(),m:txt,n:s.n,fx:fxk,id:s.id})}),j=await r.json().catch(()=>null);
   if(r.ok&&j&&j.ok){st("وصل لـ "+j.sent+" جهاز ✓ · "+Math.round(performance.now()-t0)+"ms","ok");m.value=""}
   else if(r.status===401){try{localStorage.removeItem(KT)}catch(e){}st("المفتاح ما مشى، اكتب كلمة السر مرة ثانية","bad")}
   else if(r.status===429)st("على هونك! استنّ ثواني وأرسل","bad");
   else if(r.status===503)st("يحتاج نشر الووركر الجديد (deploy-worker)","bad");
   else st("ما وصل ("+r.status+")","bad")}
  catch(e){st("تعذّر الوصول للخادم","bad")}
  sending=0;paint()}
 function render(){wire();paint()}
 return{show,peek,render,remember,get up(){return!!up}}})();
