/* ===== CHARACTER STUDIO (v3) =====
   A full-screen editor: a live stage (spotlight + pedestal), a category rail, tiles that are real previews of each option,
   hover-to-try (mouse), undo, saved outfits, and a SEPARATE developer menu (gold) that lists only the developer exclusives.
   Tiles are built once per category the first time it is shown; their pictures re-render only when what they depend on changes. */
const Studio=(()=>{
 const S=$("#studio"),rail=$("#srail"),body=$("#sbody"),spv=$("#spv"),snm=$("#snm");
 const F={av:"a",fc:"c",bg:"b",ac:"h",nc:"k",mv:"m",tt:"t",ef:"e",hu:"u",sh:"p",fs:"y",ns:"w"};
 const LBL={av:"الشخصية",hu:"درجة اللون",fc:"لون الإطار",sh:"شكل الإطار",fs:"نمط الإطار",bg:"الخلفية",ac:"الإكسسوار",mv:"الحركة",ef:"التأثير",nc:"لون الاسم",ns:"ستايل الاسم",tt:"اللقب"};
 const NAMES={hu:LK.HU,sh:LK.SH,fs:LK.FS,mv:LK.MV,ef:LK.EF,ns:LK.NS,tt:LK.TT};
 /* short words that mean something else inside game sentences («باب» door, «قطع» cut, «أوراق» papers…) are translated here only, not in the shared dictionary */
 const GH={"حيوانات":"Animals","ناس":"People","خيال ورعب":"Spooky","أشياء وأكل":"Things & food","قبعات":"Hats","فوق الراس":"On top","عيون ونظارات":"Eyes",
  "الوجه":"Face","سادة":"Plain","تدرّجات":"Gradients","مشاهد":"Scenes","نقوش":"Patterns","هادئة":"Chill","مرحة":"Fun","مجنونة":"Wild","لطيفة":"Cute","طبيعة":"Nature",
  "احتفال":"Party","دافئة":"Warm","باردة":"Cool","خاصة":"Special","ألوان":"Colours","فاتح وغامق":"Light & dark","متحرّكة":"Animated","المزيد":"More","🏆 ألقاب الإنجازات":"🏆 Achievement titles"};
 const LOC={"باب":"Arch","قطع":"Gear","أوراق":"Leaves","ورقة":"Leaf","انتقال":"Teleport","الإطار":"Frame","ظل":"Shadow","نوم":"Zzz","ورد":"Petals","قلب":"Flip","رموز":"Code"};
 const T=s=>I18N.en()&&(LOC[s]||GH[s])||s;
 const acName=i=>LK.ACNM[i]?LK.ACNM[i][I18N.en()?1:0]:"";
 const CATS=[{id:"look",ic:"🎭",n:"الوجه",g:["av","hu"]},{id:"frame",ic:"🔲",n:"الإطار",g:["fc","sh","fs"]},{id:"bg",ic:"🌄",n:"الخلفية",g:["bg"]},
  {id:"ac",ic:"🎩",n:"الإكسسوار",g:["ac"]},{id:"mv",ic:"🕺",n:"الحركة",g:["mv"]},{id:"ef",ic:"✨",n:"التأثير",g:["ef"]},{id:"nm",ic:"🏷",n:"الاسم",g:["nc","ns","tt"]},
  {id:"fit",ic:"💾",n:"أطقمي",fit:1}];
 const DCATS=[{id:"d-look",ic:"👑",n:"شخصيات",g:["av","hu"]},{id:"d-fx",ic:"⚡",n:"حركات",g:["mv","ef"]},{id:"d-ac",ic:"💎",n:"قطع",g:["ac","bg"]},
  {id:"d-fr",ic:"🔥",n:"إطار واسم",g:["fs","nc","ns","tt"]},{id:"d-aura",ic:"🌟",n:"الهالة",aura:1}];
 const st={open:false,mode:"pub",cur:{pub:"look",dev:"d-look"},undo:[]};
 const isDevOn=()=>{try{return Dev.on()}catch(e){return false}};
 const ai=d=>d.a<0?avOf({n:d.n||"لاعب"}):d.a;
 /* groups shown for a kind: [heading, indices]; the developer menu lists its exclusives as one group */
 const groups=(k,dev)=>dev?[["",LK.dev(k)]]:(k==="av"?[["",[-1]]]:[]).concat(LK.ord(k));
 const list=(k,dev)=>groups(k,dev).flatMap(g=>g[1]);
 const fv=(d,k)=>d[F[k]];
 const AVS=(pr,fc)=>'<span class="av" style="--fc:'+AVC[fc]+'">'+avHtml(pr)+'</span>';
 /* what a tile's picture depends on (so it only re-renders when that changes), and the picture itself */
 const DEP={av:d=>[d.u,d.b,d.c],hu:d=>[ai(d),d.b,d.c],fc:()=>[],sh:d=>[ai(d),d.b,d.c],fs:d=>[ai(d),d.b,d.c,d.p],bg:d=>[ai(d),d.u,d.c],ac:d=>[ai(d),d.b,d.u,d.c],
  mv:d=>[ai(d),d.b,d.u,d.c],ef:d=>[ai(d),d.b,d.u,d.c],nc:d=>[d.n,d.w],ns:d=>[d.n,d.k],tt:()=>[]};
 const NMS=d=>d.n||"لاعب";
 function tile(k,i,d){const a=ai(d);
  switch(k){
   case "av":return i<0?'<span class="st-auto">🔀<small>حسب اسمك</small></span>':AVS({av:i,hu:d.u,bg:d.b},d.c);
   case "hu":return AVS({av:a,hu:i,bg:d.b},d.c);
   case "fc":return '<span class="st-sw" style="--c:'+AVC[i]+'"></span>';
   case "sh":return AVS({av:a,bg:d.b,sh:i},d.c);
   case "fs":return AVS({av:a,bg:d.b,sh:d.p,fs:i},d.c);
   case "bg":return AVS({av:a,bg:i,hu:d.u},d.c);
   case "ac":return i?AVS({av:a,bg:d.b,ac:i,hu:d.u},d.c):'<span class="st-none">بدون</span>';
   case "mv":return AVS({av:a,bg:d.b,mv:i,hu:d.u},d.c);
   case "ef":return AVS({av:a,bg:d.b,ef:i,hu:d.u},d.c);
   case "nc":return nameHtml(NMS(d),i,d.w,"st-nm");
   case "ns":return nameHtml(NMS(d),d.k,i,"st-nm");
   case "tt":return '<span class="st-tt">'+esc(TTL[i])+'</span>'}}
 const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
 const ariaOf=(k,i)=>NAMES[k]?T(NAMES[k][i]):k==="ac"?acName(i):(k==="av"&&i<0?"حسب اسمك":LBL[k]+" "+(i+1));
 /* ---- building a category: one radiogroup per kind ---- */
 function build(c,dev){const sec=document.createElement("section");sec.className="st-sec"+(dev?" dvz":"");sec.dataset.c=c.id;sec.hidden=true;
  if(c.fit){sec.innerHTML='<h3>أطقمي</h3><p class="st-hint">احفظ شكلك الحالي في خانة، وارجع له بضغطة.</p><div class="st-fits" id="sfits"></div><button type="button" class="btn g st-reset" id="sreset">↺ رجّع الشكل الأساسي</button>';
   body.appendChild(sec);fits();$("#sreset").onclick=()=>{mark();Prof.save({a:-1,c:0,b:0,h:0,k:0,m:0,t:0,e:0,u:0,p:0,y:0,w:0});pop();Snd.pop()};return sec}
  for(const k of c.g){const ix=list(k,dev);if(!ix.length)continue;const g=el("div","st-g"),h=el("h3","",LBL[k]);h.appendChild(el("small","",String(ix.length)));g.appendChild(h);
   const grid=el("div","st-grid k-"+k);grid.id=(dev?"d-":"s-")+k;grid.setAttribute("role","radiogroup");grid.setAttribute("aria-label",LBL[k]);
   for(const [hd,gi] of groups(k,dev)){if(hd){const t=el("p","st-sub",T(hd));t.setAttribute("aria-hidden","true");grid.appendChild(t)}
   for(const i of gi){const b=document.createElement("button");b.type="button";b.className="st-t"+(LK.isDv(k,i)?" dvo":"");b.dataset.k=k;b.dataset.i=i;b.setAttribute("role","radio");b.setAttribute("aria-checked","false");
    b.setAttribute("aria-label",ariaOf(k,i));b.innerHTML='<span class="st-p"></span>'+(NAMES[k]&&k!=="tt"?'<small>'+esc(T(NAMES[k][i]))+'</small>':k==="ac"&&i?'<small>'+esc(acName(i))+'</small>':'');grid.appendChild(b)}}
   g.appendChild(grid);sec.appendChild(g)}
  body.appendChild(sec);return sec}
 body.addEventListener("click",e=>{const b=e.target.closest(".st-t");if(!b)return;const k=b.dataset.k,i=+b.dataset.i;
  if(LK.locked(k,i)){const a=(typeof Meta!=="undefined")&&Meta.byId(LK.lockOf(k,i));toast("🔒 يفتح مع إنجاز «"+(a?a.n:"")+"»: "+(a?a.d:""));Snd.snap();b.classList.remove("shk");void b.offsetWidth;b.classList.add("shk");return}const none=k==="av"?-1:0;if(fv(Prof.d,k)===i){if(i===none){pop();return}mark();Prof.save({[F[k]]:none});pop();Snd.snap();return}mark();Prof.save({[F[k]]:i});pop();Snd.pop();try{Meta.ev("look")}catch(x){}});
 /* mouse only: hovering a tile tries it on the stage without picking it */
 body.addEventListener("pointerover",e=>{if(e.pointerType!=="mouse")return;const b=e.target.closest(".st-t");if(!b)return;pvDraw(Object.assign({},Prof.d,{[F[b.dataset.k]]:+b.dataset.i}),spv)});
 body.addEventListener("pointerleave",()=>pvDraw(Prof.d,spv));
 body.addEventListener("pointerout",e=>{if(e.pointerType==="mouse"&&e.target.closest(".st-t")&&!(e.relatedTarget&&e.relatedTarget.closest&&e.relatedTarget.closest(".st-t")))pvDraw(Prof.d,spv)});
 /* ---- painting: only the visible category ---- */
 function paint(){if(!st.open)return;const d=Prof.d,id=st.cur[st.mode],sec=body.querySelector('.st-sec[data-c="'+id+'"]');if(!sec)return;
  if(id==="fit"){fits();return}
  sec.querySelectorAll(".st-grid").forEach(grid=>{const k=grid.id.slice(2),key=JSON.stringify(DEP[k](d));
   if(grid.dataset.dk!==key){grid.dataset.dk=key;grid.querySelectorAll(".st-t").forEach(b=>{b.firstChild.innerHTML=tile(k,+b.dataset.i,d)})}
   const v=fv(d,k);grid.querySelectorAll(".st-t").forEach(b=>{const lk=LK.locked(k,+b.dataset.i);if(b.classList.contains("lock")!==lk){b.classList.toggle("lock",lk);b.setAttribute("aria-disabled",String(lk))}const on=+b.dataset.i===v;if(b.classList.contains("on")!==on){b.classList.toggle("on",on);b.setAttribute("aria-checked",String(on))}})})}
 /* ---- the rail ---- */
 function drawRail(){const dev=st.mode==="dev",C=dev?DCATS:CATS;rail.innerHTML="";
  for(const c of C){const b=document.createElement("button");b.type="button";b.setAttribute("role","tab");b.dataset.c=c.id;const on=c.id===st.cur[st.mode];b.className=on?"on":"";b.setAttribute("aria-selected",String(on));
   const n=c.g?c.g.reduce((s,k)=>s+list(k,dev).length,0):0;b.innerHTML='<i aria-hidden="true">'+c.ic+'</i><span>'+T(c.n)+'</span>'+(n?'<small>'+n+'</small>':'');b.onclick=()=>go(c.id);rail.appendChild(b)}}
 function go(id){const dev=st.mode==="dev",C=dev?DCATS:CATS,c=C.find(x=>x.id===id)||C[0];st.cur[st.mode]=c.id;
  let sec=body.querySelector('.st-sec[data-c="'+c.id+'"]');if(!sec&&!c.aura)sec=build(c,dev);
  body.querySelectorAll(".st-sec").forEach(x=>x.hidden=x!==sec);
  rail.querySelectorAll("button").forEach(b=>{const on=b.dataset.c===c.id;b.classList.toggle("on",on);b.setAttribute("aria-selected",String(on))});
  if(sec){sec.classList.remove("in");void sec.offsetWidth;sec.classList.add("in")}body.scrollTop=0;
  if(c.aura){try{Dev.look()}catch(e){}}paint();stat()}
 function setMode(m){if(m==="dev"&&!isDevOn())m="pub";st.mode=m;S.classList.toggle("dv",m==="dev");const b=$("#sdev");b.setAttribute("aria-pressed",String(m==="dev"));
  b.textContent=m==="dev"?"← التخصيص العادي":"👑 قائمة المطوّر";$("#sttl").textContent=m==="dev"?"قائمة المطوّر":"استوديو الشخصية";drawRail();go(st.cur[m])}
 /* ---- outfits: three slots on this device ---- */
 const FK=Object.values(F);
 const lookOf=d=>{const o={};FK.forEach(f=>o[f]=d[f]);return o};
 function fitsGet(){let a=[];try{a=JSON.parse(ls("fz_fits")||"[]")}catch(e){}if(!Array.isArray(a))a=[];return[0,1,2].map(i=>a[i]&&typeof a[i]==="object"?a[i]:null)}
 function fits(){const box=$("#sfits");if(!box)return;const a=fitsGet(),k=JSON.stringify(a)+"|"+Prof.d.n;if(box.dataset.k===k)return;box.dataset.k=k;box.innerHTML="";
  a.forEach((f,i)=>{const c=el("div","st-fit"+(f?"":" empty"));
   if(f){const v=Prof.fix(Object.assign({},Prof.d,f)),pr=Prof.look(v);pr.av=ai(v);c.innerHTML=AVS(pr,v.c)}else c.innerHTML='<span class="st-none">فاضي</span>';
   c.appendChild(el("b","","طقم "+(i+1)));const r=el("div","st-fr"),sv=el("button","btn g","💾 احفظ"),wr=el("button","btn","👕 البس");sv.type=wr.type="button";wr.disabled=!f;
   sv.onclick=()=>{const all=fitsGet();all[i]=lookOf(Prof.d);ls("fz_fits",JSON.stringify(all));Snd.pop();toast("انحفظ في طقم "+(i+1));fits();try{Meta.ev("fit")}catch(x){}};
   wr.onclick=()=>{if(!f)return;mark();Prof.save(f);pop();Snd.win()};r.appendChild(sv);r.appendChild(wr);c.appendChild(r);box.appendChild(c)})}
 /* ---- undo ---- */
 function mark(){st.undo.push(JSON.stringify(lookOf(Prof.d)));if(st.undo.length>30)st.undo.shift();$("#sundo").disabled=false}
 $("#sundo").onclick=()=>{const s=st.undo.pop();if(s){Prof.save(JSON.parse(s));pop();Snd.beep(300,.06,"square",.04)}$("#sundo").disabled=!st.undo.length};
 /* ---- stats line ---- */
 function stat(){const dev=st.mode==="dev",ks=Object.keys(F);
  if(dev){const n=ks.reduce((s,k)=>s+LK.dev(k).length,0);$("#sstat").textContent="👑 "+n+(I18N.en()?" developer exclusives. Only you can wear them.":" قطعة حصرية للمطوّر. محد غيرك يقدر يلبسها.");return}
  let n=0,p=1;ks.forEach(k=>{const c=list(k,false).length;n+=c;p*=c});const t=Math.floor(p/1e12);
  $("#sstat").textContent=I18N.en()?n+" options · over "+t.toLocaleString("en-US")+" trillion combos":n+" خيار · أكثر من "+t.toLocaleString("en-US")+" تريليون تركيبة"}
 function pop(){pvPop("#spv");pvPop()}
 /* ---- open / close (the back button closes it too) ---- */
 function open(c){if(st.open)return;st.open=true;S.hidden=false;document.body.classList.add("stopen");st.undo=[];$("#sundo").disabled=true;
  $("#sdev").hidden=!isDevOn();dvb();setMode(c&&c.startsWith("d-")&&isDevOn()?"dev":"pub");if(c&&!c.startsWith("d-"))go(c);
  snm.value=Prof.d.n;pvDraw(Prof.d,spv);try{history.pushState({fzst:1},"")}catch(e){}
  S.classList.remove("in");void S.offsetWidth;S.classList.add("in");setTimeout(()=>$("#sclose").focus(),30);Snd.pop()}
 function close(fromPop){if(!st.open)return;st.open=false;clearTimeout(N.rndT);N.rndT=0;S.hidden=true;document.body.classList.remove("stopen");
  if(!fromPop&&history.state&&history.state.fzst)try{history.back()}catch(e){}
  pvDraw(Prof.d);const o=$("#sopen");if(o&&o.offsetParent)o.focus()}
 addEventListener("popstate",()=>{if(st.open)close(true)});
 $("#sclose").onclick=()=>close();$("#sdone").onclick=()=>{close();Snd.win()};
 $("#sdev").onclick=()=>{setMode(st.mode==="dev"?"pub":"dev");Snd.pop()};
 $("#srnd").onclick=()=>{mark();rndRoll(st.mode==="dev")};
 S.addEventListener("keydown",e=>{if(e.key==="Escape"){e.stopPropagation();e.preventDefault();close()}
  /* keep the keyboard inside the studio */
  if(e.key==="Tab"){const f=[...S.querySelectorAll("button:not([disabled]),input")].filter(x=>x.offsetParent);if(!f.length)return;const a=f[0],z=f[f.length-1];
   if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
 snm.addEventListener("input",()=>Prof.save({n:snm.value}));
 /* the DEV badge next to my name: on/off (developer only) */
 function dvb(){const b=$("#sdvb"),d=isDevOn();b.hidden=!d;if(!d)return;const on=Dev.badge();b.setAttribute("aria-checked",String(on));b.classList.toggle("off",!on);b.textContent=on?"شارة DEV: شغّالة":"شارة DEV: مطفية"}
 $("#sdvb").onclick=()=>{Dev.badge(!Dev.badge());dvb();Prof.save({});Snd.pop()};
 $("#sopen").onclick=()=>open();
 {const pv=$("#pv");pv.onclick=()=>open();pv.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}})}
 return{open,close,
  refresh(){if(!st.open)return;if(document.activeElement!==snm&&snm.value!==Prof.d.n)snm.value=Prof.d.n;pvDraw(Prof.d,spv);paint()},
  preview(v){if(st.open)pvDraw(v,spv)},
  /* developer mode switched on/off (08-dev.js) */
  dev(o){$("#sdev").hidden=!o;dvb();if(!o&&st.mode==="dev"&&st.open)setMode("pub");body.querySelectorAll(".st-sec.dvz:not([data-c=d-aura])").forEach(s=>{if(!o){s.remove()}})},
  get isOpen(){return st.open},get mode(){return st.mode}}})();
