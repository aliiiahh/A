"use strict";
/* ===== DEBUG MODE (Settings): one tap runs a full self-test of the game, including a live check of the AI worker ===== */
const Diag={
 rows:[],running:false,
 async t(name,fn){const t0=performance.now();let r;this.cur=name;this.draw();try{r=await Promise.race([Promise.resolve().then(fn),new Promise((_,j)=>setTimeout(()=>j(new Error("انتهت المهلة (25 ثانية)")),25000))])}catch(e){r={s:"fail",d:"استثناء: "+(e&&e.message||e)}}
  if(!r)r={s:"ok",d:""};this.cur="";const row={name,s:r.s||"ok",d:r.d||"",ms:Math.round(performance.now()-t0)};this.rows.push(row);this.draw();return row},
 draw(){const el=$("#dgr");if(!el)return;el.textContent="";const c={ok:0,warn:0,fail:0};
  this.rows.forEach(r=>{c[r.s]=(c[r.s]||0)+1;const d=document.createElement("div");d.className="dg "+r.s;const i=document.createElement("b");i.textContent=r.s==="ok"?"✓":r.s==="warn"?"!":"✗";const n=document.createElement("span");n.className="dn";n.textContent=r.name;const m=document.createElement("small");m.textContent=r.ms+"ms";const t=document.createElement("p");t.textContent=r.d;d.append(i,n,m,t);el.appendChild(d)});
  const s=$("#dgs");if(s)s.textContent=this.running?"جاري الفحص… "+(this.cur||"")+" ("+this.rows.length+")":"النتيجة: "+c.ok+" سليم · "+c.warn+" تنبيه · "+c.fail+" فشل"},
 report(){return ["فزعة v"+VERSION+" · "+new Date().toISOString()+" · "+navigator.userAgent,innerWidth+"x"+innerHeight+" dpr "+devicePixelRatio].concat(this.rows.map(r=>(r.s==="ok"?"[OK] ":r.s==="warn"?"[WARN] ":"[FAIL] ")+r.name+" ("+r.ms+"ms) "+r.d)).join("\n")},
 async post(body,ms){const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),ms||15000),t0=performance.now();
  try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({room:"selftest"},body)),signal:ac.signal});let j=null;try{j=await r.json()}catch(e){}return{st:r.status,j,ms:Math.round(performance.now()-t0),via:(r.headers.get("x-faz3ah-worker")||r.headers.get("x-fazaa-worker"))?"worker":(r.headers.get("x-faz3ah-source")||"?")}}
  finally{clearTimeout(tm)}},
 async run(){if(this.running)return;this.running=true;this.rows=[];this.draw();try{await this.run2()}catch(e){this.rows.push({name:"خطأ عام",s:"fail",d:String(e&&e.message||e),ms:0})}this.running=false;this.draw()},
 async run2(){const T=(n,f)=>this.t(n,f);
  // ---- environment ----
  await T("الجهاز والمتصفح",()=>({s:"ok",d:innerWidth+"×"+innerHeight+" · dpr "+devicePixelRatio+" · "+(navigator.onLine?"متصل":"بدون إنترنت")+" · touch "+("ontouchstart"in window)}));
  await T("التخزين المحلي",()=>{try{localStorage.setItem("fz_t","1");const ok=localStorage.getItem("fz_t")==="1";localStorage.removeItem("fz_t");return ok?{s:"ok"}:{s:"fail",d:"الكتابة فشلت"}}catch(e){return{s:"fail",d:e.message}}});
  await T("المكتبات (PeerJS, QR, خط البكسل)",()=>{const m=[];if(!window.Peer)m.push("PeerJS");if(!window.qrcode)m.push("QR");let f=true;try{f=document.fonts.check("700 20px PX")}catch(e){}if(!f)m.push("خط PX");return m.length?{s:"warn",d:"ناقص: "+m.join("، ")}:{s:"ok"}});
  await T("الصوت",()=>{const A=window.AudioContext||window.webkitAudioContext;return A?{s:"ok"}:{s:"warn",d:"AudioContext غير متوفر"}});
  // ---- data ----
  await T("بنك المشاهد المحلي",()=>{if(!window.SCN)return{s:"fail",d:"scenarios.js ما تحمّل"};let bad=0;const used=new Set();for(let i=0;i<120;i++){const raw=SCN.next(used,[],AIDS());if(!raw){bad++;continue}used.add(raw.id);if(!cleanAi(raw))bad++}return bad?{s:"fail",d:bad+" من 120 مشهد غير صالح"}:{s:"ok",d:SCN.count+" مشهد، جرّبت 120 عيّنة"}});
  await T("كتالوج الأغراض (صورة + اسم + وصف)",()=>{const bad=[],mm=[];Object.keys(IC.cat).forEach(k=>{const it=getItem("c"+k);if(!it||!IC.I[k]||!window.ICG||!ICG[k]||!SPEC["c_"+k]||!it.d)bad.push(k);else if(IC.idFor(it.n)!==k)mm.push(k+"→"+IC.idFor(it.n))});D.it.forEach(i=>{const ic=IC.idFor(i.n,i.sp,i.id);if(!(SPEC[i.sp||i.id]||ic&&IC.url(ic)))bad.push(i.id)});return bad.length?{s:"fail",d:"ناقص: "+bad.slice(0,8).join("، ")}:mm.length?{s:"warn",d:"اسم الغرض يطابق أيقونة ثانية (يؤثر فقط لو الذكاء كتب نفس الاسم): "+mm.slice(0,6).join("، ")}:{s:"ok",d:Object.keys(IC.cat).length+" غرض + "+D.it.length+" أساسي"}});
  await T("الخطة المحلية (توليد + تحقق) ×60",()=>{let bad=0;for(let i=0;i<60;i++){const sc=D.sc[i%D.sc.length],its=D.it.slice(i,i+2),p=AI.validate(AI.gen(sc,its,i%5?"استخدم الغرض عشان نحل الموقف":""));if(!p||!p.timeline.length||!goodAr(p.summary,10,90))bad++}return bad?{s:"fail",d:bad+" خطة غير صالحة"}:{s:"ok"}});
  // ---- layout of the current screen ----
  await T("الشاشة الحالية: بلا تمرير أفقي وأزرار ≥44px",()=>{const s=document.querySelector(".scr.on");if(!s)return{s:"warn",d:"لا شاشة"};const vw=innerWidth,out=[],small=[];s.querySelectorAll("*").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>vw+1||r.left<-1))out.push(e.id||e.className||e.tagName)});s.querySelectorAll("button,input,summary").forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&e.offsetParent&&(r.height<40||r.width<40)&&!e.closest("#case"))small.push((e.id||e.className)+":"+Math.round(r.height))});return out.length?{s:"fail",d:"خارج العرض: "+out.slice(0,4).join("، ")}:small.length?{s:"warn",d:"أزرار صغيرة: "+small.slice(0,4).join("، ")}:{s:"ok",d:s.id}});
  // ---- 3D stage ----
  await T("المشهد ثلاثي الأبعاد (WebGL)",async()=>{const ok=await V3.load();if(!ok)return{s:"fail",d:"three.js ما تحمّل أو WebGL غير مدعوم"};const sc=D.sc[0],plan=AI.validate(AI.gen(sc,D.it.slice(0,2),"جرّب"));const S=V3.stub();Object.assign(S,{props:{}});const v=V3.make(S,plan,sc);if(!v)return{s:"fail",d:"فشل إنشاء المشهد"};const cv=document.createElement("canvas");cv.width=W;cv.height=H;const c=cv.getContext("2d");const t0=performance.now();for(let i=0;i<3;i++){S.t+=.05;v.draw(c)}const f=Math.round((performance.now()-t0)/3);v.dispose();return f>120?{s:"warn",d:"الإطار "+f+"ms (بطيء)"}:{s:"ok",d:"الإطار "+f+"ms"}});
  // ---- party (PeerJS broker) ----
  await T("خادم المجموعات (PeerJS)",()=>new Promise(res=>{if(!window.Peer)return res({s:"fail",d:"PeerJS غير محمّل"});let p;const t=setTimeout(()=>{try{p.destroy()}catch(e){}res({s:"warn",d:"ما فتح خلال 7 ثواني"})},7000);try{p=new Peer();p.on("open",id=>{clearTimeout(t);p.destroy();res({s:"ok",d:"اتصل بالوسيط"})});p.on("error",e=>{clearTimeout(t);res({s:"fail",d:String(e&&e.type||e)})})}catch(e){clearTimeout(t);res({s:"fail",d:e.message})}}));
  // ---- AI worker, live ----
  const ids=AIDS(),its=[D.it.find(i=>i.id==="tape"),getItem("ctorch")].filter(Boolean),sc=D.sc[2];
  await T("الذكاء الاصطناعي: preflight (CORS)",async()=>{const t0=performance.now();const r=await fetch(API,{method:"OPTIONS",headers:{"Access-Control-Request-Method":"POST","Access-Control-Request-Headers":"content-type"}}).catch(e=>({status:0,err:e.message}));return r.status===204||r.status===200?{s:"ok",d:"HTTP "+r.status}:{s:"fail",d:r.status?"HTTP "+r.status:"تعذّر الاتصال: "+r.err}});
  const planBody=text=>({mode:"plan",sc:{t:sc.t},items:its.map(i=>({id:i.id,n:i.n})),text,outcome:"saved",ids,place:PLC[envOf(sc)]||"",empty_plan:text.replace(/\s/g,"").length<3});
  const chk=async(label,text)=>this.t("الذكاء الاصطناعي: "+label,async()=>{const r=await this.post(planBody(text),18000);const d=r.j&&r.j.diag||{};const info="HTTP "+r.st+" ["+r.via+"] "+r.ms+"ms"+(d.model?" · "+d.model:"")+(d.attempts!=null?" · محاولات "+d.attempts:"")+((d.rejected||[]).length?" · رفض: "+d.rejected.join(" ¦ "):"");
   if(!r.j||!r.j.ok)return{s:"fail",d:info+" · "+((r.j&&(r.j.error+" "+(r.j.detail||"")))||"لا رد")};
   const v=AI.validate(r.j.data);if(!v)return{s:"fail",d:info+" · المخطط غير صالح"};
   if(!goodAr(v.summary,10,70)||v.props.some(p=>!goodAr(p.label,2,24)))return{s:"warn",d:info+" · جودة النص مرفوضة: "+v.summary};
   const ok=new Set(its.map(i=>i.id).concat(ids)),alien=v.props.filter(p=>!its.some(i=>i.id===p.id)&&!ok.has(p.icon));
   const sn=v.scene?v.scene.actors.map(x=>x.t+":"+x.k+(x.st?"("+x.st+")":"")).join("، "):"بدون scene";return{s:!v.scene?"warn":r.ms>8000?"warn":"ok",d:info+" · الحكم: "+(v.verdict||"؟")+" · المشهد: "+sn+" · «"+v.summary+"»"+(alien.length?" · عناصر دخيلة: "+alien.length:"")}});
  await chk("خطة مكتوبة","ارميه على الصبغة وأسحب الشريط وراه");
  await chk("بدون خطة","");
  await T("الذكاء الاصطناعي: لا يؤلّف أغراضاً",async()=>{const r=await this.post({mode:"scene",ids,recent:[],place:"بيت"},18000);if(!r.j||!r.j.ok)return{s:"warn",d:"مشهد الذكاء غير مستخدم أو غير متاح (HTTP "+r.st+") — مقبول، المشاهد محلية"};const c=cleanAi(r.j.data);if(!c)return{s:"warn",d:"رد المشهد مرفوض عند التحقق"};const sc2=makeAi(c,"dbg"+Date.now()%1e5);const bad=sc2.good.concat(sc2.bad).filter(id=>!/^c[a-z]+$/.test(id)&&id!=="tape"&&!D.it.some(x=>x.id===id));return bad.length?{s:"fail",d:"غرض غير من الكتالوج: "+bad.join("، ")}:{s:"ok",d:"أغراض المشهد كلها من الكتالوج المحلي ("+(sc2.good.length+sc2.bad.length)+")"}});
  }};
(function(){const sw=$("#dbgsw"),sync=()=>{sw.textContent="وضع الاختبار (Debug): "+(DEBUG?"شغّال":"مقفل");document.body.classList.toggle("dbg",DEBUG);$("#tdbg").style.display=DEBUG?"":"none";$("#dgpanel").hidden=!DEBUG};
 sw.onclick=()=>{DEBUG=!DEBUG;ls("fz_dbg",DEBUG?"1":"0");sync();if(DEBUG)Snd.pop()};sync();
 $("#dgrun").onclick=()=>Diag.run();$("#dgcopy").onclick=async()=>{const t=Diag.report();try{await navigator.clipboard.writeText(t);toast("نسخنا التقرير")}catch(e){$("#dbgp").textContent=t}}})();
