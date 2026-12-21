/* ===== DEVELOPER MODE (hidden) =====
   Way in: Settings -> tap the version number (v…) 7 times quickly (the version badge in the open top menu works too) -> a password box.
   Only the SHA-256 of the password is in this file. This is a client-side lock: it keeps the tab out of sight, it is not real security.
   Developer: a live player counter, special abilities for your own rounds, and a look (aura + DEV badge) that no one else can pick. */
const Dev=(()=>{const H=LK.H,K="fz_dev",KA="fz_devab";
 const AU=[["بدون",0],["نيون",1],["نار",2],["جليتش",3],["ذهب ملكي",4]];
 const ab={fo:"",it:0,tm:0,dg:0,tg:1,au:1,pk:0};try{Object.assign(ab,JSON.parse(ls(KA)||"{}"))}catch(e){}
 const on=()=>ls(K)===H,saveAb=()=>ls(KA,JSON.stringify(ab));
 const hex=async s=>{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")};
 /* what other players see on me (presence): the aura and the badge, only while I am a developer */
 const pres=()=>on()?{dv:ab.au|0,dt:ab.tg?1:0}:{dv:null,dt:null};
 const push=()=>{if(N.room&&N.code&&!N.tv)Promise.resolve(N.room.presence(pres())).catch(()=>{});if(typeof sync==="function")sync()};
 /* ---- live counter: every open game sends an anonymous heartbeat (random id, the room code, in-a-round flag) ---- */
 const LIVE=API.replace(/\/api\/ai$/,"/live"),local=/^(localhost|127\.|0\.0\.0\.0|\[::1\])/.test(location.hostname);
 let lid="";try{lid=sessionStorage.getItem("fz_lid")||"";if(!/^[a-z0-9]{6,24}$/.test(lid)){lid=Math.random().toString(36).slice(2,12)+Date.now().toString(36).slice(-4);sessionStorage.setItem("fz_lid",lid)}}catch(e){lid=Math.random().toString(36).slice(2,14)}
 const last={n:null,rooms:null,play:null,err:"",at:0};
 const body=x=>JSON.stringify(Object.assign({id:lid,r:/^[A-Za-z0-9]{1,12}$/.test(N.code||"")?N.code:"",g:N.gl&&N.gl.ph&&N.gl.ph!=="lobby"?1:0},x||{}));
 async function beat(){if(local&&!on())return;if(document.hidden)return;
  try{const r=await fetch(LIVE,{method:"POST",headers:{"Content-Type":"text/plain"},body:body()}),j=await r.json().catch(()=>null);
   if(r.ok&&j&&j.ok){last.n=j.n;last.rooms=j.rooms;last.play=j.play;last.err="";last.at=Date.now()}else last.err=r.status===503?"العداد العالمي يحتاج نشر الووركر الجديد (deploy-worker)":"العداد ما ردّ ("+r.status+")"}
  catch(e){last.err="تعذّر الوصول للعداد"}
  if(T.cur==="dev")paint()}
 setTimeout(beat,2500);setInterval(beat,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)beat()});
 addEventListener("pagehide",()=>{if(local)return;try{navigator.sendBeacon&&navigator.sendBeacon(LIVE,new Blob([body({bye:1})],{type:"text/plain"}))}catch(e){}});
 /* ---- the tab ---- */
 let poll=0,shownN=null;
 function count(el,to){if(to==null){el.textContent="—";return}const from=shownN==null?0:shownN;shownN=to;const t0=performance.now(),d=700;
  const st=now=>{const k=Math.min(1,(now-t0)/d),v=Math.round(from+(to-from)*(1-Math.pow(1-k,3)));el.textContent=v.toLocaleString(I18N.en()?"en-US":"ar-SA");if(k<1)requestAnimationFrame(st);else{el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")}};requestAnimationFrame(st)}
 function paint(){if(shownN!==last.n)count($("#dvn"),last.n);$("#dvr").textContent=last.rooms==null?"—":last.rooms;$("#dvp").textContent=last.play==null?"—":last.play;
  $("#dvm").textContent=N.room&&N.code?peers().length:0;
  $("#dvst").textContent=last.err||(last.at?"آخر تحديث: قبل "+Math.max(0,Math.round((Date.now()-last.at)/1000))+" ث":"يحمّل…")}
 function look(){const d=Prof.d,box=$("#dvau");if(!box.dataset.k){box.dataset.k=1;box.innerHTML=AU.map(([n,v])=>'<button type="button" class="dvopt" data-v="'+v+'"><span class="av mini"></span><b>'+n+'</b></button>').join("");
   box.querySelectorAll(".dvopt").forEach(b=>b.onclick=()=>{ab.au=+b.dataset.v;saveAb();Snd.pop();look();push()})}
  box.querySelectorAll(".dvopt").forEach(b=>{const v=+b.dataset.v,m=b.querySelector(".av");if(m.dataset.k!==v+"|"+d.a+"|"+d.b){m.dataset.k=v+"|"+d.a+"|"+d.b;m.innerHTML=avHtml({n:d.n||"لاعب",av:d.a,bg:d.b,dv:v});m.style.setProperty("--fc",AVC[d.c])}b.classList.toggle("on",v===(ab.au|0))});
  if(typeof Prof.apply==="function")Prof.apply()}
 function render(){if(!on()){tabTo("play");return}
  document.querySelectorAll("#dvfo button").forEach(b=>b.classList.toggle("on",b.dataset.v===(ab.fo||"")));
  $("#dvit").checked=!!ab.it;$("#dvpk").checked=!!ab.pk;$("#dvtm").checked=!!ab.tm;$("#dvdg").checked=!!ab.dg;$("#dvtg").checked=!!ab.tg;
  look();paint();beat();try{Ann.render()}catch(e){}clearInterval(poll);poll=setInterval(()=>{if(T.cur!=="dev"){clearInterval(poll);poll=0;return}beat()},15000)}
 function apply(){const o=on();if(typeof Prof!=="undefined"&&Prof.d)Prof.save({});   /* shows / hides + resets the developer-only looks */
  $("#tdev").hidden=!o;try{Studio.dev(o)}catch(e){}if(o&&$("#dvau"))look();document.body.classList.toggle("isdev",o);
  if(o&&ab.dg)$("#tdbg").style.display="";else if(!DEBUG)$("#tdbg").style.display="none";try{Meta.dev()}catch(e){}}
 /* ---- the hidden way in: 7 quick taps on the version badge ---- */
 let taps=0,tapT=0;const knock=()=>{const now=Date.now();taps=now-tapT<900?taps+1:1;tapT=now;
  if(on()){if(taps>=3){taps=0;tabTo("dev")}return}
  if(taps>=7){taps=0;const g=$("#dvgate");$("#dvpw").value="";$("#dvmsg").textContent="";try{g.showModal()}catch(e){g.setAttribute("open","")}setTimeout(()=>$("#dvpw").focus(),60)}};
 ["#ver","#sver"].forEach(q=>{const e=$(q);if(e){e.addEventListener("click",knock);e.style.cursor="default";e.style.userSelect="none"}});
 $("#dvform").addEventListener("submit",async e=>{const sub=e.submitter;if(sub&&sub.value!=="ok")return;e.preventDefault();
  const pw=$("#dvpw").value.trim().toLowerCase();if(!pw)return;
  if(!(window.crypto&&crypto.subtle)){$("#dvmsg").textContent="يحتاج اتصال آمن (https)";return}
  const h=await hex(pw);if(h!==H){$("#dvmsg").textContent="غلط";const f=$("#dvform");f.classList.remove("shk");void f.offsetWidth;f.classList.add("shk");Snd.snap();return}
  ls(K,H);try{Ann.remember(pw)}catch(x){}try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}$("#dvgate").close();apply();push();Snd.win&&Snd.win();toast("صرت مطوّر 👑");tabTo("dev")});
 /* ---- controls ---- */
 document.querySelectorAll("#dvfo button").forEach(b=>b.onclick=()=>{ab.fo=b.dataset.v;saveAb();Snd.pop();render()});
 const tog=(id,k,f)=>$("#"+id).addEventListener("change",e=>{ab[k]=e.target.checked?1:0;saveAb();Snd.pop();if(f)f()});
 tog("dvit","it",()=>{if($("#s3").classList.contains("on"))Case.render()});tog("dvtm","tm");tog("dvpk","pk",()=>{if($("#s3").classList.contains("on"))Case.render()});tog("dvdg","dg",apply);tog("dvtg","tg",()=>{look();push()});
 $("#dvout").onclick=()=>{try{localStorage.removeItem(K)}catch(e){}apply();push();tabTo("play");toast("رجعت لاعب عادي")};
 $("#dvnew").onclick=()=>{const m=$("#dvnewm");if(!(N.host&&N.gl)){m.textContent="لازم تكون المضيف (أو لعب فردي) وداخل جولة";Snd.snap();return}m.textContent="";tabTo("play");startRound()};
 
 apply();setTimeout(()=>{try{Meta.dev()}catch(e){}},1000);if(on()){setTimeout(push,1500);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}}   /* once unlocked it stays on this device for good (asks the browser not to evict it) */
 const badge=v=>{if(v!==undefined){ab.tg=v?1:0;saveAb();$("#dvtg").checked=!!ab.tg;look();push()}return !!ab.tg};
 return{on,ab,pres,render,look,badge,fo:()=>on()&&ab.fo||"",items:()=>on()&&!!ab.it,peek:()=>on()&&!!ab.pk,freeze:()=>on()&&!!ab.tm,live:last}})();
