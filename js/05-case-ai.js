"use strict";
/* ===== CASE ===== */
const Case={
 lim(){return(MD[D.sc[G.sc].mode]||MD.two).lim},
 pack(){const sc=D.sc[G.sc],R=3,C=4,g=Array.from({length:R},()=>Array(C).fill(0)),out=[],seen=new Set(),FS=fitOf(sc),sh=a=>a.sort(()=>Math.random()-.5),
  cat=k=>window.IC&&IC.cat[k]&&SPEC["c_"+k]?getItem("c"+k):null,env=Number.isInteger(sc.env)?sc.env:envOf(sc),place=sh((PPOOL[env]||PPOOL[2]).slice());
  const cand=[...(sc.good||[]).map(id=>getItem(id)),...(sc.bad||[]).map(id=>getItem(id)).slice(0,1),...sh([...FS.fit].filter(k=>!FS.keys.has(k)&&place.includes(k)).map(cat).filter(Boolean)).slice(0,3),...place.map(cat).filter(Boolean),...sh(Object.keys(IC.cat).map(cat).filter(Boolean))];
  for(const it of cand){if(out.length>=12||!it)continue;const k=ikey(it);if(seen.has(k)||seen.has(it.n))continue;
   const sp=[];for(let r=0;r+it.h<=R;r++)for(let c=0;c+it.w<=C;c++){let ok=1;for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)if(g[r+a][c+b])ok=0;if(ok)sp.push([r,c])}
   if(!sp.length)continue;const[r,c]=sp[Math.random()*sp.length|0];for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)g[r+a][c+b]=1;seen.add(k);seen.add(it.n);out.push({it,r,c})}
  return out},
 render(){const el=$("#case");el.textContent="";this.badge();$("#cnt").textContent="اخترت: "+G.sel.length+" / "+this.lim();
  for(let r=0;r<3;r++)for(let c=0;c<4;c++){const d=document.createElement("div");d.className="sl";d.style.gridArea=(r+1)+"/"+(c+1);el.appendChild(d)}
  G.lay.forEach(({it,r,c})=>{const b=document.createElement("button");b.className="it"+(G.sel.includes(it.id)?" sel":"");b.dataset.id=it.id;b.style.gridArea=(r+1)+"/"+(c+1)+"/span "+it.h+"/span "+it.w;
   b.innerHTML="<b>"+itemImg(it)+"</b><span>"+it.n+"</span>";b.onclick=()=>Case.pick(it);el.appendChild(b)});
  {const q=D.sc[G.sc];$("#ctt").textContent=q.t}},
 pick(it){Snd.pop();const i=G.sel.indexOf(it.id);if(i>=0)G.sel.splice(i,1);else{G.sel.push(it.id);if(G.sel.length>this.lim())G.sel.shift()}
  $("#insp").innerHTML='<div class="ib"><div class="ii">'+itemImg(it)+'<b>'+it.n+'</b></div><p>'+it.d+'</p></div>';this.mark()},
 badge(){const m=MD[D.sc[G.sc].mode]||MD.two,b=$("#mbd");b.textContent=m.tag;b.dataset.m=D.sc[G.sc].mode||"two"},
 mark(){$("#cnt").textContent="اخترت: "+G.sel.length+" / "+this.lim();document.querySelectorAll("#case .it").forEach(b=>b.classList.toggle("sel",G.sel.includes(b.dataset.id)))},
 fresh(){G.lay=this.pack();G.sel=[];this.render()}};

/* ===== AI (real-time scene via the Worker) ===== */
function err(m,ok){const e=$("#err");e.style.background=ok?"#3a86ff":"#e8404f";e.textContent=m;e.style.display="block";clearTimeout(err.t);err.t=setTimeout(()=>e.style.display="none",6000)}
window.addEventListener("error",e=>err(String(e.message)));window.addEventListener("unhandledrejection",e=>err(String(e.reason)));
const enc=v=>({m:v.summary,o:v.outcome,Z:v.scene,V:v.verdict,P:v.props.map(p=>[p.id,p.label,p.icon]),T:v.timeline.map(t=>[t.type,t.prop,Math.round(t.x),Math.round(t.y),+t.dur.toFixed(2),t.text,t.fx,t.fy])});
const dec=e=>({summary_ar:e.m,outcome:e.o,scene:e.Z,verdict:e.V,props:e.P.map(a=>({id:a[0],label:a[1],icon:a[2]})),timeline:e.T.map(a=>({type:a[0],prop:a[1],x:a[2],y:a[3],dur:a[4],text:a[5],fx:a[6],fy:a[7]}))});
const PLC=["شارع","مكتب","مجلس","حفلة","مول","ورشة","كشتة","مطبخ"];   // index = envOf(); the server uses the same names for its Saudi few-shot bank
const AIDS=()=>Object.keys(SPEC).filter(i=>!i.startsWith("c_")&&!["boom","check","hand","bag","case","pocket","fanny","crown","car","ac","washer","cake","lift","jeep"].includes(i));
function fitPlan(pl){let t=pl.timeline.slice(),e=enc(Object.assign({},pl,{timeline:t}));const sz=()=>JSON.stringify(e).length;
 for(const ty of["comic_callout","shake","collide","aim","move_to","spin","spray"]){while(sz()>3400){const i=t.map(x=>x.type).lastIndexOf(ty);if(i<0)break;t.splice(i,1);e=enc(Object.assign({},pl,{timeline:t}))}}
 return sz()<=3400?e:null}
const API="https://ai-faz3ah.ihavetobeali.workers.dev/api/ai";   // Cloudflare Worker (GitHub Pages has no redirects)
let DEBUG=/[?&]debug=1/.test(location.search)||(()=>{try{return localStorage.getItem("fz_dbg")==="1"}catch(e){return false}})();
const Gem={why:"",last:"",off:0,dg:null,sent:null,
 dbgLine(ok){const d=this.dg||{},CA={json_broken:"JSON مكسور",schema:"حقول ناقصة",empty_plan:"empty_plan",item_mismatch:"غرض غير مطابق",quality:"فلتر جودة",scene_invalid:"مشهد 3D غير صالح"},cats=(d.cats||[]).map(c=>CA[c]||c).join("، "),w=this.why||"",lc=!ok?(/غير مطاب|رد غير صالح/.test(w)?"JSON/مخطط غير صالح":/جودة/.test(w)?"فلتر جودة (العميل)":/HTTP 502|bad_upstream/.test(w)?"رفضها السيرفر: "+(cats||"؟"):/انتهت المهلة|تعذّر|غير متاح|HTTP/.test(w)?"Groq ما ردّ: "+w:w):"";
  return (ok?"المصدر: Groq ("+((d.model)||"?")+")":"المصدر: fallback محلي — "+(lc||"؟"))+" | محاولات "+(d.attempts==null?"-":d.attempts)+(cats?" | أسباب الرفض: "+cats:"")+" | رفض: "+((d.rejected||[]).join(" ¦ ")||(ok?"-":w||"-"))+" | أُرسل: "+JSON.stringify(d.sent||this.sent||{})},
 async call(body){this.why="";this.dg=null;this.sent={place:body.place||"",ids:(body.ids||[]).length,empty_plan:!!body.empty_plan,items:(body.items||[]).map(i=>i.id)};if(this.off>Date.now()){this.why="غير متاح الآن"+(this.last?" — آخر خطأ: "+this.last:"");return null}
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),body.mode==="scene"?9000:10000),src=()=>body.mode;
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
 async plan(sc,items,text){const loc=AI.validate(AI.gen(sc,items,text));if(!loc||loc.timeline.some(x=>x.type==="stamp"))return null;
  const d=await this.call({mode:"plan",sc:{t:sc.t,s:sc.s},items:items.map(i=>({id:i.id,n:i.n,d:String(i.d||"").slice(0,80)})),text:text.slice(0,120),outcome:loc.outcome,ids:AIDS(),place:PLC[envOf(sc)]||"",empty_plan:text.replace(/\s/g,"").length<3});
  if(!d)return null;const v=AI.validate(d);if(!v){this.why="رد غير صالح";return null}
  if(!goodAr(v.summary,10,70)||v.timeline.some(x=>x.type==="comic_callout"&&!goodAr(x.text,2,18,1))||v.props.some(p=>!goodAr(p.label,2,24))){this.why="نص الذكاء الاصطناعي مرفوض (جودة)";return null}
  v.outcome=(v.verdict==="illogical"||v.verdict==="empty_plan")&&/saved|absurd_win/.test(loc.outcome)?"chaotic_fail":loc.outcome;
  // the chosen items must be on stage with their own icon + name, and be used in an action (never an empty card or a missing item)
  items.forEach((it,k)=>{const ic=SPEC[it.sp]?it.sp:SPEC[it.id]?it.id:null;let p=v.props.find(q=>q.id===it.id);
   if(!p){p={id:it.id,label:it.n,icon:ic||"bulb"};v.props.unshift(p)}else{if(ic)p.icon=ic;if(it.n)p.label=it.n}
   if(!v.timeline.some(x=>x.type!=="enter"&&x.prop===it.id)){const at=v.timeline.findIndex(x=>x.type==="result");v.timeline.splice(at<0?v.timeline.length:at,0,{type:"move_to",prop:it.id,x:430+k*60,y:300,dur:.5})}});
  v.props.forEach(p=>{if(!String(p.label||"").trim())p.label="شيء"});
  const ent=new Set(v.timeline.filter(x=>x.type==="enter").map(x=>x.prop));
  v.props.forEach((p,i)=>{if(!ent.has(p.id))v.timeline.unshift({type:"enter",prop:p.id,x:130+i*100,y:330,dur:.4,text:"!",fx:-90,fy:330})});return v},
 async scene(){const d=await this.call({mode:"scene",recent:D.sc.slice(-8).map(x=>x.t),ids:AIDS(),place:PLC[Math.floor(Math.random()*PLC.length)]});if(!d)return null;const o=cleanAi(d);if(!o)this.why="رد غير صالح";return o}};
const BRK=/[\uFFFD\uFB50-\uFDFF\uFE70-\uFEFF\u0000-\u001f\u007f<>]/;
function goodAr(s,min,max,rep){if(typeof s!=="string")return false;const t=s.trim();if(t.length<min||t.length>max||BRK.test(t))return false;
 const ar=(t.match(/[\u0621-\u064A]/g)||[]).length,lat=(t.match(/[A-Za-z]/g)||[]).length;if(ar<Math.min(2,min)||lat>ar*.15)return false;if(!rep&&/(.)\1{3,}/.test(t))return false;
 const tok=t.split(/\s+/);return!(tok.length>=3&&tok.filter(w=>w.replace(/[^\u0621-\u064A]/g,"").length===1).length/tok.length>.34)}
function cleanAi(j){if(!j||typeof j!=="object")return null;
 if(!goodAr(j.t,5,45)||!goodAr(j.s,3,40)||!goodAr(j.ok,14,80)||!Array.isArray(j.items)||!j.items.every(x=>x&&goodAr(x.n,2,24)&&goodAr(x.d,8,70)&&goodAr(x.b,8,60)))return null;const st=(v,d,n)=>typeof v==="string"&&v.trim()?v.trim().slice(0,n||60):d,hx=(v,d)=>/^#[0-9a-fA-F]{6}$/.test(v)?v:d;
 const items=(Array.isArray(j.items)?j.items:[]).slice(0,4).map(x=>({n:st(x&&x.n,"غرض",24),sp:SPEC[x&&x.sp]?x.sp:"bulb",d:st(x&&x.d,"غرض غريب.",70),b:st(x&&x.b,"يتصرف بغرابة",60),g:!!(x&&x.g)}));
 if(items.length<2||!items.some(x=>x.g))return null;
 return{t:st(j.t,"مصيبة جديدة",50),s:st(j.s,"في مكان غريب",30),c:st(j.c,"بووم!",14),q:SPEC[j.q]?j.q:"bulb",a:hx(j.a,"#3a3358"),b:hx(j.b,"#8e86c9"),k:Math.min(3,Math.max(0,Math.round(+j.k||0))),env:Number.isInteger(j.env)&&j.env>=0&&j.env<8?j.env:undefined,ok:st(j.ok,"انحلّت بقدرة قادر",70),kw:(Array.isArray(j.kw)?j.kw:[]).slice(0,5).map(x=>st(x,"",14)).filter(Boolean),items}}
