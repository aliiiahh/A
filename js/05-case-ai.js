"use strict";
/* ===== CASE ===== */
const Case={
 lim(){const l=(MD[D.sc[G.sc].mode]||MD.two).lim;return (typeof Dev!=="undefined")&&Dev.items()?Math.max(l,6):l},
 pack(){const sc=D.sc[G.sc],R=3,C=4,g=Array.from({length:R},()=>Array(C).fill(0)),out=[],seen=new Set(),FS=fitOf(sc),sh=a=>a.sort(()=>Math.random()-.5),
  cat=k=>window.IC&&IC.cat[k]&&SPEC["c_"+k]?getItem("c"+k):null,env=Number.isInteger(sc.env)?sc.env:envOf(sc),place=sh((PPOOL[env]||PPOOL[2]).slice());
  const gi=Rules.tw()==="gold"&&(N.gl||N.lastG||{}).gi,cand=[...(gi?[getItem(gi)]:[]),...(sc.good||[]).map(id=>getItem(id)),...(sc.bad||[]).map(id=>getItem(id)).slice(0,1),...sh([...FS.fit].filter(k=>!FS.keys.has(k)&&place.includes(k)).map(cat).filter(Boolean)).slice(0,3),...place.map(cat).filter(Boolean),...sh(Object.keys(IC.cat).map(cat).filter(Boolean))];
  for(const it of cand){if(out.length>=12||!it)continue;const k=ikey(it);if(seen.has(k)||seen.has(it.n))continue;
   const sp=[];for(let r=0;r+it.h<=R;r++)for(let c=0;c+it.w<=C;c++){let ok=1;for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)if(g[r+a][c+b])ok=0;if(ok)sp.push([r,c])}
   if(!sp.length)continue;const[r,c]=sp[Math.random()*sp.length|0];for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)g[r+a][c+b]=1;seen.add(k);seen.add(it.n);out.push({it,r,c})}
  return out},
 render(){const el=$("#case");el.textContent="";this.badge();$("#cnt").textContent="اخترت: "+G.sel.length+" / "+this.lim();
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){const d=document.createElement("div");d.className="sl";d.style.gridArea=(r+1)+"/"+(c+1);el.appendChild(d)}
  G.lay.forEach(({it,r,c})=>{const b=document.createElement("button");b.className="it"+(G.sel.includes(it.id)?" sel":"");b.dataset.id=it.id;b.style.gridArea=(r+1)+"/"+(c+1)+"/span "+it.h+"/span "+it.w;
   b.innerHTML="<b>"+itemImg(it)+"</b><span>"+it.n+"</span>";b.onclick=()=>Case.pick(it);this.deco(b,it);if(typeof Dev!=="undefined"&&Dev.peek()&&/^(one|hard)$/.test(D.sc[G.sc].mode||"")&&fits(D.sc[G.sc],it.id)){b.classList.add("dvhint");b.insertAdjacentHTML("beforeend",'<i class="dvck">✓</i>')}el.appendChild(b)});
  {const q=D.sc[G.sc];$("#ctt").textContent=q.t}},
 /* twists on the bag: the golden item glows, a blind bag hides every item until it is picked once; the hint joker marks a right one */
 deco(b,it){const tw=Rules.tw(),g=N.gl||N.lastG||{},hid=tw==="blind"&&!(G.rev||[]).includes(it.id)&&!G.sel.includes(it.id);b.classList.toggle("hid",hid);b.setAttribute("aria-label",hid?"غرض مخفي":it.n);
  b.classList.toggle("gold",tw==="gold"&&it.id===g.gi);b.classList.toggle("hint",G.hint===it.id);if(tw==="gold"&&it.id===g.gi&&!b.querySelector(".gtag"))b.insertAdjacentHTML("beforeend",'<i class="gtag" aria-hidden="true">🌟</i>')},
 pick(it){Snd.pop();if(Rules.tw()==="blind"&&!(G.rev||[]).includes(it.id)){G.rev=(G.rev||[]).concat(it.id);const b=document.querySelector('#case .it[data-id="'+CSS.escape(it.id)+'"]');if(b){this.deco(b,it);b.classList.remove("flip");void b.offsetWidth;b.classList.add("flip")}Snd.snap()}
  const i=G.sel.indexOf(it.id);if(i>=0)G.sel.splice(i,1);else{G.sel.push(it.id);if(G.sel.length>this.lim())G.sel.shift()}
  this.insp(it);this.mark();if(typeof planRead==="function")planRead()},
 insp(it){const on=G.sel.includes(it.id),by=id=>(G.lay.find(l=>l.it.id===id)||{}).it,L=this.lim();
  const chips=L>1&&G.sel.length?'<div class="isel">'+G.sel.map(by).filter(Boolean).map(x=>'<span class="ic2'+(x.id===it.id?' cur':'')+'" title="'+x.n+'">'+itemImg(x)+'</span>').join("")+(G.sel.length<L?'<span class="ic2 nx">+</span>':'')+'</div>':'';
  const el=$("#insp");el.innerHTML='<div class="ib'+(on?'':' off')+'"><div class="ii">'+itemImg(it)+'<b>'+it.n+'</b>'+(on?'':'<small>شلته</small>')+'</div><p>'+it.d+'</p></div>'+chips;
  el.classList.remove("pop");void el.offsetWidth;el.classList.add("pop")},
 badge(){const m=MD[D.sc[G.sc].mode]||MD.two,b=$("#mbd");b.textContent=m.tag;b.dataset.m=D.sc[G.sc].mode||"two"},
 mark(){$("#cnt").textContent="اخترت: "+G.sel.length+" / "+this.lim();document.querySelectorAll("#case .it").forEach(b=>b.classList.toggle("sel",G.sel.includes(b.dataset.id)))},
 fresh(){G.lay=this.pack();G.sel=[];this.render()}};

/* ===== AI (real-time scene via the Worker) ===== */
function err(m,ok){const e=$("#err");e.style.background=ok?"#3a86ff":"#e8404f";e.textContent=m;e.style.display="block";clearTimeout(err.t);err.t=setTimeout(()=>e.style.display="none",6000)}
window.addEventListener("error",e=>err(String(e.message)));window.addEventListener("unhandledrejection",e=>err(String(e.reason)));
const enc=v=>({...(v.steps?{S:v.steps}:{}),...(v.steps&&v.things&&v.things.length?{H:v.things}:{}),m:v.summary,o:v.outcome,V:v.verdict,U:v.understanding,X:v.text,P:v.props.map(p=>[p.id,p.label,p.icon]),T:v.timeline.filter(t=>!t._act).map(t=>[t.type,t.prop,Math.round(t.x),Math.round(t.y),+t.dur.toFixed(2),t.text,t.fx,t.fy].concat(t.v?[t.v]:[]))});   // [8]: the action (LEX.byK), so every phone acts out the same verb
const dec=e=>({steps:e.S,things:e.H,summary_ar:e.m,outcome:e.o,verdict:e.V,understanding:e.U,text:typeof e.X==="string"?e.X:undefined,props:e.P.map(a=>({id:a[0],label:a[1],icon:a[2]})),timeline:e.T.map(a=>({type:a[0],prop:a[1],x:a[2],y:a[3],dur:a[4],text:a[5],fx:a[6],fy:a[7],v:a[8]||undefined}))});
const PLC=["شارع","مكتب","مجلس","حفلة","مول","ورشة","كشتة","مطبخ"];   // index = envOf(); the server uses the same names for its Saudi few-shot bank
const AIDS=()=>Object.keys(SPEC).filter(i=>!i.startsWith("c_")&&!["boom","check","hand","bag","case","pocket","fanny","crown","car","ac","washer","cake","lift","jeep"].includes(i));
function fitPlan(pl){let t=pl.timeline.slice(),e=enc(Object.assign({},pl,{timeline:t}));const sz=()=>JSON.stringify(e).length;
 for(const ty of["comic_callout","shake","collide","aim","move_to","spin","spray"]){while(sz()>3400){const i=t.map(x=>x.type).lastIndexOf(ty);if(i<0)break;t.splice(i,1);e=enc(Object.assign({},pl,{timeline:t}))}}
 for(const k of["H","S"])if(sz()>3400)delete e[k];return sz()<=3400?e:null}
const API="https://ai-faz3ah.ihavetobeali.workers.dev/api/ai";   // Cloudflare Worker (GitHub Pages has no redirects)
let DEBUG=/[?&]debug=1/.test(location.search)||(()=>{try{return localStorage.getItem("fz_dbg")==="1"}catch(e){return false}})();
const Gem={why:"",last:"",off:0,dg:null,sent:null,
 dbgLine(ok){const d=this.dg||{},CA={json_broken:"JSON مكسور",schema:"حقول ناقصة",quality:"فلتر جودة",upstream:"المزوّد ما ردّ"},cats=(d.cats||[]).map(c=>CA[c]||c).join("، "),w=this.why||"",
  ch=(d.chain||[]).map(c=>c.p+(c.model?"("+c.model+")":"")+" "+(c.r==="ok"?"✓":"✗ "+c.r)+" "+c.ms+"ms").join(" ← ").replace(/ ← /g," → "),
  src=ok?(d.src==="gemini"?"Gemini ("+(d.model||"?")+")":"Groq ("+(d.model||"?")+")"):"البنك/الحَكَم المحلي"+(w?" — "+w:"");
  return "المصدر: "+src+(ch?" | السلسلة: "+ch:"")+(cats?" | أسباب: "+cats:"")+(this.und?" | فهم الذكاء: «"+this.und+"»":"")+" | أُرسل: "+JSON.stringify(d.sent||this.sent||{})},
 async call(body){this.why="";this.dg=null;this.und="";this.sent={place:body.place||"",ids:(body.ids||[]).length,empty_plan:!!body.empty_plan,items:(body.items||[]).map(i=>i.id)};if(this.off>Date.now()){this.why="غير متاح الآن"+(this.last?" — آخر خطأ: "+this.last:"");return null}
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),13000),src=()=>body.mode;
  try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({room:(N.code||"solo").toLowerCase()},body)),signal:ac.signal});
   const via=(r.headers.get("x-faz3ah-worker")||r.headers.get("x-fazaa-worker"))?"worker":(r.headers.get("x-faz3ah-source")||r.headers.get("x-fazaa-source"))||"?";
   let j=null;try{j=await r.json()}catch(e){}
   this.dg=j&&j.diag||null;
   if(!r.ok||!j||!j.ok){const st=r.status,why=src()+" HTTP "+st+" ["+via+"] "+((j&&j.error)||"")+((j&&j.detail)?" | "+j.detail:"")+((j&&j.model)?" ("+j.model+")":"");
    this.why=why;this.last=why;
    if(st===404||st===405||(st===503&&j&&j.error==="not_configured"))this.off=Date.now()+600000;else if(st===429)this.off=Date.now()+30000;else if(st>=500)this.off=Date.now()+20000;
    if(DEBUG)console.warn("AI error:",why);return null}
   this.last="";return j.data}
  catch(e){this.why=src()+": "+(e.name==="AbortError"?"انتهت المهلة":"تعذّر الاتصال");this.last=this.why;this.off=Date.now()+30000;return null}finally{clearTimeout(tm)}},
 /* the director: the server sees the scenario, all that stands on the set and his words, and writes the steps of the film in the language the
    engine runs (cine3d-rig.js, direct). readPlan sets them against the game's own reading of the words and takes the one that has it all */
 sOff:0,async steps(sc,items,text){let u=null;try{if(typeof V3!=="undefined"&&typeof document!=="undefined")await V3.load();if(this.sOff>Date.now()||typeof CF==="undefined"||text.replace(/\s/g,"").length<3)return null;u=CF.unread(sc,text,items.map(i=>({id:i.id,label:i.n,icon:i.sp||i.id})),typeof curZ==="function"?curZ():null)}catch(e){console.warn("unread: "+e.message);return null}
  // (at a party everybody sends a plan in the same minute and the free server has only so many answers a minute: it is asked where a word was not understood)
  if(!u||N.code&&u.n&&!u.miss.length)return null;const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),7000);
  try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"steps",room:(N.code||"solo").toLowerCase(),sc:{t:sc.t,s:sc.s},cast:u.cast.slice(0,16),items:items.map(i=>({n:i.n})),text:text.slice(0,160)}),signal:ac.signal}),j=await r.json().catch(()=>null);
   if(!r.ok||!j||!j.ok){this.sOff=Date.now()+(r.status===400?600000:20000);return null}return AI.steps(j.data)}catch(e){this.sOff=Date.now()+20000;return null}finally{clearTimeout(tm)}},
 /* what a right item does in THIS story («تلهي القطة وترجع الحذاء»): only the story knows that a cat has the shoe, and without it the judge
    turned down the very plan the story was written for. An item that does the same job as a right one is told by it: «مثل سمكة: …») */
 why4(sc,i){if(!sc.why||!fits(sc,i.id))return{};let w=sc.why[i.id],n="";if(!w||!w.d){const k=ikey(i),g=(sc.good||[]).find(g=>{const q=getItem(g),kg=q&&ikey(q);return sc.why[g]&&FG.some(f=>f.includes(k)&&f.includes(kg))});if(!g)return{};w=sc.why[g];n="مثل "+w.n+": "}
  return w.d?{w:(n+w.d).slice(0,70)}:{}},
 async plan(sc,items,text){const loc=AI.validate(AI.gen(sc,items,text));if(!loc||loc.timeline.some(x=>x.type==="stamp"))return null;
  const film=this.steps(sc,items,text).catch(()=>null),d=await this.call({mode:"plan",sc:{t:sc.t,s:sc.s},items:items.map(i=>({id:i.id,n:i.n,d:String(i.d||"").slice(0,80),...Gem.why4(sc,i)})),text:text.slice(0,120),outcome:loc.outcome,ids:AIDS(),place:PLC[envOf(sc)]||"",empty_plan:text.replace(/\s/g,"").length<3});
  if(!d)return null;
  // The model is only a JUDGE: verdict + one Saudi comment + what it understood. Props, timeline and the 3D scene are always local.
  const vd=d.verdict,cm=String(d.comment||"").trim().slice(0,80),un=AI.what(String(d.understanding||""));
  if(!["logical","patch","illogical","empty_plan"].includes(vd)||!goodAr(cm,6,80)){this.why="رد غير صالح";return null}
  const bad=vd==="illogical"||vd==="empty_plan",win=/saved|absurd_win/.test(loc.outcome),late=typeof N!=="undefined"&&N.late;
  const force=bad&&win?"chaotic_fail":vd==="logical"&&loc.outcome==="chaotic_fail"&&!late?"absurd_win":null;   // illogical never wins; a logical plan is not marked wrong
  const v=force?AI.validate(AI.gen(sc,items,text,force)):loc;if(!v){this.why="رد غير صالح";return null}
  this.und=un;v.summary=I18N.en()?v.summary:cm;   /* English players get the local judge line (translated); the AI verdict still decides */v.verdict=vd;v.understanding=un;const fs=await film;if(fs)Object.assign(v,fs,{ai:1});return v},
 async scene(){const d=await this.call({mode:"scene",recent:D.sc.slice(-8).map(x=>x.t),ids:AIDS(),place:PLC[Math.floor(Math.random()*PLC.length)]});if(!d)return null;const o=cleanAi(d);if(!o)this.why="رد غير صالح";return o}};
/* ===== 3D DIRECTOR: the AI writes the disaster as a SceneSpec (real 3D model kinds + states + positions).
   Accepted only after SSPEC.repair() and only if it contains the verified scene's core (the stuck car is stuck, the dallah is spilled…);
   otherwise the verified bank scene is used. Cached per disaster on this device so a repeat costs nothing. ===== */
const Z3={why:"",src:"",chain:"",off:0,fixes:[],
 ck:sc=>"fz_z3|"+sc.t+"|"+(sc.s||""),
 load(sc){try{const a=JSON.parse(ls("fz_z3")||"{}");return a[this.ck(sc)]||null}catch(e){return null}},
 save(sc,data){try{const a=JSON.parse(ls("fz_z3")||"{}"),k=Object.keys(a);if(k.length>60)delete a[k[0]];a[this.ck(sc)]=data;ls("fz_z3",JSON.stringify(a))}catch(e){}},
 accept(data,bank,sc){const r=SSPEC.repair(data,{place:bank.place,time:bank.time});if(!r)return null;if(bank.side&&r.spec.place===bank.place)r.spec.side=bank.side;else if(!r.spec.side){const s=SSPEC.sideFor(r.spec,((sc&&sc.t)||"")+" "+((sc&&sc.s)||""));if(s&&r.spec.place!==bank.place)r.spec.side=s}if(!SSPEC.covers(r.spec,bank.core||[]))return null;r.spec.src="ai";
  SSPEC.bystanders(sc&&sc.s).forEach(b=>{if(r.spec.objects.length<12&&!r.spec.objects.some(o=>o.k===b.k))r.spec.objects.push(b)});r.spec.core=bank.core||[];this.fixes=r.fixes;return r.spec},
 async get(sc){const bank=SSPEC.forScenario(sc);this.why="";this.chain="";this.fixes=[];
  const hit=this.load(sc),cs=hit&&this.accept(hit,bank,sc);if(cs){this.src="ai (cache)";return cs}
  if(this.off>Date.now()){this.why="غير متاح الآن";this.src=bank.src;return bank}
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),9000);
  try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"scene3d",room:(N.code||"solo").toLowerCase(),t:sc.t,s:sc.s||"",place:PLC[envOf(sc)]||"",core:bank.core||[]}),signal:ac.signal});
   let j=null;try{j=await r.json()}catch(e){}const d=j&&j.diag;this.chain=d&&d.chain?d.chain.map(c=>c.p+(c.model?"("+c.model+")":"")+" "+(c.r==="ok"?"✓":"✗ "+c.r)+" "+c.ms+"ms").join(" → "):"";
   if(!r.ok||!j||!j.ok){this.why="HTTP "+r.status+" "+((j&&j.error)||"")+((j&&j.detail)?" | "+j.detail:"");if(r.status===404||r.status===405||r.status===503)this.off=Date.now()+600000;else if(r.status===429||r.status>=500)this.off=Date.now()+20000;this.src=bank.src;return bank}
   const sp=this.accept(j.data,bank,sc);if(!sp){this.why="مشهد الذكاء ناقص (ما فيه: "+(bank.core||[]).join(" ")+")";this.src=bank.src;return bank}
   this.save(sc,j.data);this.src=d&&d.src==="cache"?"ai (worker cache)":"ai ("+((d&&d.model)||"?")+")";return sp}
  catch(e){this.why=e.name==="AbortError"?"انتهت المهلة":"تعذّر الاتصال";this.off=Date.now()+30000;this.src=bank.src;return bank}finally{clearTimeout(tm)}},
 line(){return "المشهد ثلاثي الأبعاد: "+(this.src||"-")+(this.why?" — "+this.why:"")+(this.fixes.length?" | تصحيحات: "+this.fixes.slice(0,4).join("، "):"")+(this.chain?" | السلسلة: "+this.chain:"")}};
const BRK=/[\uFFFD\uFB50-\uFDFF\uFE70-\uFEFF\u0000-\u001f\u007f<>]/;
function goodAr(s,min,max,rep){if(typeof s!=="string")return false;const t=s.trim();if(t.length<min||t.length>max||BRK.test(t))return false;
 const ar=(t.match(/[\u0621-\u064A]/g)||[]).length,lat=(t.match(/[A-Za-z]/g)||[]).length;if(ar<Math.min(2,min)||lat>ar*.15)return false;if(!rep&&/(.)\1{3,}/.test(t))return false;
 const tok=t.split(/\s+/);return!(tok.length>=3&&tok.filter(w=>w.replace(/[^\u0621-\u064A]/g,"").length===1).length/tok.length>.34)}
function cleanAi(j){if(!j||typeof j!=="object")return null;
 if(!goodAr(j.t,5,45)||!goodAr(j.s,3,40)||!goodAr(j.ok,14,80)||!Array.isArray(j.items)||!j.items.every(x=>x&&goodAr(x.n,2,24)&&goodAr(x.d,8,70)&&goodAr(x.b,8,60)))return null;const st=(v,d,n)=>typeof v==="string"&&v.trim()?v.trim().slice(0,n||60):d,hx=(v,d)=>/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
 const items=(Array.isArray(j.items)?j.items:[]).slice(0,4).map(x=>({n:st(x&&x.n,"غرض",24),sp:SPEC[x&&x.sp]?x.sp:"bulb",d:st(x&&x.d,"غرض غريب.",70),b:st(x&&x.b,"يتصرف بغرابة",60),g:!!(x&&x.g)}));
 if(items.length<2||!items.some(x=>x.g))return null;
 return{t:st(j.t,"مصيبة جديدة",50),s:st(j.s,"في مكان غريب",30),c:st(j.c,"بووم!",14),q:SPEC[j.q]?j.q:"bulb",a:hx(j.a,"#3a3358"),b:hx(j.b,"#8e86c9"),k:Math.min(3,Math.max(0,Math.round(+j.k||0))),env:Number.isInteger(j.env)&&j.env>=0&&j.env<8?j.env:undefined,ok:st(j.ok,"انحلّت بقدرة قادر",70),kw:(Array.isArray(j.kw)?j.kw:[]).slice(0,5).map(x=>st(x,"",14)).filter(Boolean),items}}
