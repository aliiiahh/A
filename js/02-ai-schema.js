"use strict";
/* ===== AI: schema, validator, fallback, client ===== */
const AI={
 TYPES:["enter","move_to","aim","launch","collide","explode","shake","comic_callout","result","stamp","jump","pull","spray","attach","spin"],
 OUT:["saved","chaotic_fail","backfire","absurd_win"],
 /* the action words a plan can use: each becomes a different 3D move (also read back to the player on the verdict card) */
 norm:x=>LEX.norm(x),   // one normaliser for the whole game (js/02a-lex.js): أرمي = ارمي, ملعقة = ملعقه, أرمييييه = ارميه
 /* the judge's reading of a plan is only WHAT the player does. Models like to add remarks to it («… اللي مو موجود», «… بدون علاقة بالموضوع»), which read as if the game had lost
    something the player can see on the screen: they are cut off */
 what(u){if(typeof u!=="string")return undefined;const s0=u.trim();let s=s0
   .replace(/\s*(?:(?:و?هو|و?هي|اللي|الي|الذي|التي|[أا]صلا)\s+)*(?:(?:مو|مب|مهو|ماهو|ماهي|ما\s+هو|ما\s+هي|(?:ال)?غير|ليست?)\s+(?:ال)?موجود(?:ة|ه|ين)?|ما\s*(?:له|لها|لهم)\s+وجود)(?:\s+(?:[أا]صلا|هنا|(?:في|ب)\s*ال?(?:مكان|مشهد|موقع)))*/g,"")
   .replace(/\s*[،,؛.…-]*\s*(?:(?:و|بس|لكن|وهذا|وهالشي)\s*)?(?:شي\s+)?(?:بدون|من غير|بلا|ما\s*(?:له|لها|لهم|فيه?)|ماله|مالها|ليس له)\s+(?:[أا]ي[ةه]?\s+)?(?:علاقة|دخل|صلة|فايدة|فائدة|معنى|سبب|هدف)(?:\s.*)?$/,"")
   .replace(/\s*[،,؛.…-]*\s*(?:و|بس|لكن)\s*(?:هذا\s+|هالشي\s+)?ما\s+[يت]?(?:حل|نفع|فيد)\S*(?:\s.*)?$/,"").replace(/\s*\(\s*\)/g,"").replace(/\s{2,}/g," ").replace(/[\s،,؛]+$/,"").trim();
  return(s.length>3?s:s0).slice(0,120)},
 validate(j){try{if(!j||typeof j!=="object")return null;
  const cl=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d,st=(s,d)=>typeof s==="string"&&s.trim()?s.trim().slice(0,70):d;
  const props=(Array.isArray(j.props)?j.props:[]).slice(0,8).map((p,i)=>({id:st(p&&p.id,"p"+i),label:st(p&&p.label,"شيء"),icon:st(p&&p.icon,"bulb").slice(0,14)}));
  const ids=new Set(props.map(p=>p.id));
  const tl=(Array.isArray(j.timeline)?j.timeline:[]).slice(0,30).filter(s=>s&&this.TYPES.includes(s.type)).map(s=>({type:s.type,prop:ids.has(s.prop)?s.prop:null,x:cl(s.x,0,W,400),y:cl(s.y,0,H,250),dur:cl(s.dur,.15,3,.6),text:st(s.text,"!"),v:s.v&&LEX.byK[s.v]?s.v:undefined,fx:s.fx==null?null:cl(s.fx,-150,950,0),fy:s.fy==null?null:cl(s.fy,-150,600,0)}));
  if(!tl.length)return null;
  if(!tl.some(s=>s.type==="result"))tl.push({type:"result",dur:1,x:400,y:200,text:"!",prop:null});
  const film=this.steps(j);
  return{...(film?{steps:film.steps,things:film.things,ai:1}:{}),summary:st(j.summary_ar,"فزعة غريبة!"),outcome:this.OUT.includes(j.outcome)?j.outcome:"chaotic_fail",props,timeline:tl,verdict:["logical","patch","illogical","empty_plan"].includes(j.verdict)?j.verdict:undefined,understanding:this.what(j.understanding),text:typeof j.text==="string"?j.text.slice(0,240):undefined}}catch(e){return null}},
 /* the steps the server wrote for the film (they reach the others through the room: nothing is taken as it comes) */
 steps(j){const o=j&&typeof j==="object"?j:{},t=(v,n)=>typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g,"").trim().slice(0,n):"",hx=/^#[0-9a-f]{6}$/i,num=(v,a,b)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):a;
  const L=(Array.isArray(o.steps)?o.steps:[]).slice(0,6).map(s=>{if(!s||typeof s!=="object"||!/^[a-z]{2,12}$/.test(s.do||""))return null;const r={do:s.do};for(const k of["a","b","with","by"]){const v=t(s[k],24);if(v)r[k]=v}if(/^[a-z]{2,8}$/.test(s.rel||""))r.rel=s.rel;if(+s.n>0)r.n=Math.min(9,Math.round(+s.n));if(hx.test(s.col||""))r.col=s.col;if(/^[a-z]{2,12}$/.test(s.fx||""))r.fx=s.fx;const y=t(s.say,60),c=t(s.cap,120);if(y)r.say=y;if(c)r.cap=c;return r}).filter(Boolean);
  if(!L.length)return null;const T=(Array.isArray(o.things)?o.things:[]).slice(0,3).map(q=>{const n=q&&t(q.n,24);if(!n||!Array.isArray(q.parts))return null;const parts=q.parts.slice(0,10).filter(p=>p&&Array.isArray(p.s)&&Array.isArray(p.p)).map(p=>({g:/^(box|cyl|ball|cone)$/.test(p.g)?p.g:"box",s:[0,1,2].map(i=>num(p.s[i],.06,5)),p:[num(p.p[0],-4,4),num(p.p[1],0,6),num(p.p[2],-2.5,2.5)],c:hx.test(p.c||"")?p.c:"#b9b2a4"}));return parts.length?{n,parts}:null}).filter(Boolean);
  return{steps:L,things:T}},
 hash(s){let x=7;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x},
 gen(sc,items,text,force){
  const nz=this.norm,low=nz(text);
  if(BAD.some(w=>low.includes(w)))return{summary_ar:"ممنوع! الرقيب ما فهم النكتة ",outcome:"chaotic_fail",props:[{id:"x",label:"الرقيب",icon:"cop"}],
   timeline:[{type:"enter",prop:"x",x:300,y:300,dur:.5},{type:"stamp",dur:1.3},{type:"comic_callout",text:"ممنوع!",x:400,y:110,dur:1.2},{type:"result",dur:1}]};
  const props=items.map(i=>({id:i.id,label:i.n,icon:i.sp||i.id,at:LEX.item(text,i,low)}));   // «بالمناديل» names «علبة مناديل»
  for(const k in KW){if(props.length>=5)break;const at=low.indexOf(nz(k));if(at>=0&&!props.some(p=>p.icon===KW[k]))props.push({id:"k"+props.length,label:k,icon:KW[k],at})}
  if(!props.length)props.push({id:"k0",label:"خطتك",icon:"bulb",at:-1});
  const h=this.hash(text||items.map(i=>i.id).join()),P=x=>x[h%x.length];
  const md=sc.mode||"two",gd=sc.good||[],pkd=items.map(i=>i.id),gN=pkd.filter(x=>fits(sc,x)).length,oth=pkd.length-gN,bdN=pkd.filter(x=>(sc.bad||[]).includes(x)).length,kwN=Math.min(2,(sc.kw||[]).filter(k=>low.includes(nz(k))).length),wk=WACKY.some(k=>low.includes(nz(k)))||items.some(i=>i.z);
  const late=typeof N!=="undefined"&&N.late,R=(this.hash(text+"|"+pkd.join()+"|"+(typeof N!=="undefined"&&N.nonce||""))%1000)/1000,fl=bdN?"backfire":"chaotic_fail";let oc;
  if(late)oc=gN>=2&&R<.35?"absurd_win":fl;
  else if(md==="one")oc=gN>=1&&pkd.length===1?"saved":gN>=1?"absurd_win":(kwN||wk)&&R<.35?"absurd_win":fl;
  else if(md==="hard")oc=oth===0&&gN>=2?"saved":oth===0&&gN===1?"absurd_win":oth>=2||bdN?"backfire":"chaotic_fail";
  else if(md==="luck"){const p=Math.min(.92,.1+.3*gN-.08*oth+.05*kwN);oc=R<p*.55?"saved":R<p?"absurd_win":oth>=2&&R>.8?"backfire":"chaotic_fail"}
  else oc=gN>=2?"saved":gN===1?(R<.45+.1*kwN?"absurd_win":"chaotic_fail"):(wk&&R<.3)?"absurd_win":fl;
  if(force)oc=force;   // the AI judge overrides the local verdict (illogical/empty -> failure, logical -> lucky win)
  const T={saved:sc.ok,absurd_win:P(["والله ما أدري كيف… بس نجحت!","نجحت بالصدفة والكل يقول: قصدي!","نص خطة ونص حظ… وطلعت لك!","ترقيع من النوع اللي يمشي ويستحي","ضربة حظ يا ولد! لا تعيدها"]),chaotic_fail:P(["الوضع زاد سوء… وطلع دخان!","الخطة حلوة على الورق بس بالواقع لا!","الكل يصوّر والمصيبة تكبر!","ترقيعك فتق أكثر من اللي كان!"]),backfire:P(["الخطة ارتدّت عليك مثل البومرانغ!","غرضك صار ضدّك! حتى الأغراض تخونك","فزعة بالمقلوب… الله يعينك!","رجع لك الغرض في وجهك!"])};
  const co=P({saved:["تمّت!","عبقري!","يا سلام!","شغل نظيف!"],absurd_win:["صدفة!","ياااي!","معقول؟!","يا شين الحظ الزين!"],chaotic_fail:["يا ساتر!","كارثة!","لااا!","وش سويت!"],backfire:["ارتدّت!","طاخ!","مو كذا!","آخ يا راسي!"]}[oc]);
  const hits=LEX.acts(text,low);   // every action word, in order: {k (the action), t (its 3D move), at}
  const top=/فوق|سقف|سما|اعلى|أعلى/.test(low),bot=/تحت|ارض|أرض/.test(low),rt=/يمين/.test(low),lf=/يسار/.test(low);
  // the action for an item: the last one said before it (أرميها بالمناديل), else the next one after it (المناديل أرميها), else in turn
  // no verb at all: the item's natural use (a phone calls, a sandwich is eaten, a rope ties). Never a throw nobody asked for.
  const pk=(p,i)=>{let v=p.at>=0&&(hits.filter(x=>x.at<=p.at).pop()||hits.find(x=>x.at>p.at));if(!v&&hits.length)v=hits[i%hits.length];if(v)return v;
   const it=items.find(x=>x.id===p.id),k=LEX.afford(it||p.label),a=LEX.byK[k];return a?{t:a.t,k}:{t:"attach",k:null}};
  const CL={launch:["طيّر!","خذها!","وش رايك!","على راسك!"],attach:["زززق!","ثبّتناها!","لزّق يا ولد!"],pull:["هيلا هوب!","شدّ!","شدّ حيلك!"],jump:["هوب!","نطّة!","طير يا شاطر!"],spray:["ششش!","رشّة!","بخّ بخّ!"],spin:["ززززز!","هوّي!","دوّر!"]};
  const tl=[],X=590,Y=top?220:bot?320:290;
  const dirv=(h>>>3)%4;props.forEach((p,i)=>{const rx=130+i*115,ry=330-(i%2)*35;tl.push({type:"enter",prop:p.id,x:rx,y:ry,fx:top?rx:rt?W+90:lf?-90:dirv===0?(i%2?-90:rx):dirv===1?W+90:dirv===2?rx:-90,fy:top?-90:bot?540:rt||lf?ry:dirv===0?(i%2?ry:-90):dirv===2?-90:ry,dur:.6})});
  props.slice(0,4).forEach((p,i)=>{const pv=pk(p,i),a=pv.t,vk=pv.k,n0=tl.length;
   if(a==="launch")tl.push({type:"aim",prop:p.id,x:330,y:220,dur:.5},{type:"launch",prop:p.id,x:X+(md==="luck"?(((h>>i)&7)-3)*16:0),y:Y+(md==="luck"?(((h>>(i+2))&7)-3)*18:0),dur:md==="luck"?.55:.75},{type:"collide",x:X,y:Y,dur:.3});
   else if(a==="jump")tl.push({type:"jump",prop:p.id,x:X-20,y:Y-10,dur:.85},{type:"collide",x:X,y:Y,dur:.3});
   else if(a==="attach")tl.push({type:"move_to",prop:p.id,x:X-70+i*18,y:Y+10-i*14,dur:.9},{type:"attach",prop:p.id,x:X-35+i*10,y:Y+10-i*14,dur:.65});
   else if(a==="pull")tl.push({type:"move_to",prop:p.id,x:X+70,y:Y+20,dur:.9},{type:"pull",prop:p.id,x:430,y:300,dur:1.4});
   else if(a==="spray")tl.push({type:"move_to",prop:p.id,x:X-140,y:Y-20,dur:.9},{type:"spray",prop:p.id,x:X-140,y:Y-20,dur:1.4});
   else tl.push({type:"move_to",prop:p.id,x:470,y:250,dur:.8},{type:"spin",prop:p.id,x:470,y:250,dur:1.1});
   if(vk){const m=LEX.byK[vk].m;for(let q=n0;q<tl.length;q++){tl[q].v=vk;if(tl[q].type===a&&!/^(proj|stream|orbit)$/.test(m))tl[q].dur=Math.max(tl[q].dur,a==="pull"?1.4:1.25)}}   // the hero needs time to act it out   // the stage acts the action out (its pose, effect and pop word)
   const vw=vk&&LEX.byK[vk].w;tl.push({type:"comic_callout",text:vw?vw[(h>>>i)%vw.length]:CL[a][(h>>>i)%CL[a].length],x:300+i*70,y:100+(i%2)*40,dur:.7})});
  if(oc==="backfire")tl.push({type:"launch",prop:props[0].id,x:150,y:300,dur:.7},{type:"explode",x:150,y:290,dur:.7});
  else if(oc==="chaotic_fail")tl.push({type:"explode",x:X,y:270,dur:.7});else tl.push({type:"collide",x:X,y:260,dur:.45});
  if(md==="timed"||late)tl.unshift({type:"comic_callout",text:late?"فات الوقت!":"بسرعة!",x:300,y:90,dur:.6});
  tl.push({type:"shake",dur:.3},{type:"comic_callout",text:co,x:540,y:110,dur:.9},{type:"result",dur:1.2});
  const nm0=items.map(i=>i.n).filter(Boolean),nj=nm0.length>1?nm0.slice(0,-1).join("، ")+" و"+nm0[nm0.length-1]:nm0[0]||"",nm=nj.length<=26?nj:nm0[0]||"",emp=!text.trim();
  const SX={
   late:["الوقت خلص وأنت للحين تفكّر! طلعت بـ{n} بالعجلة وكل شي طار!","ما لحقت يا بطل… اختاروا لك {n} على السريع وانتهى الموضوع!","الساعة ما ترحم! {n} ما نفعت بعد ما فات الوقت!"],
   one:{saved:["غرض واحد وضربت الهدف! {n} هو المطلوب بالضبط!","{n} وبس! ولا تعب ولا هم، شغل معلّمين!"],chaotic_fail:["غرض واحد وغلطت فيه! {n} ما له علاقة بالموضوع أبداً!","المفروض غرض واحد صح، وأنت جبت {n}… الله يهديك!"],backfire:["{n}؟ يا شيخ هذا يزيد الطين بلّة! ارتدّت عليك!","اخترت {n} وطلعت أنت المشكلة!"],absurd_win:["{n} وبس وانحلّت بالصدفة، والله ما أدري كيف!"]},
   two:{saved:["غرضين يكملون بعض: {n}… عمل منظّم يا رجال!","{n} مع بعض سوّوا سحر، وانحلّ الموقف!"],absurd_win:["واحد صح والثاني جاب العيد… {n} نجحت بالحظ!","{n} كملت بالصدفة، وقلت للربع: كنت مخطط!"],chaotic_fail:["{n} ما كمّلوا بعض، ولا واحد منهم يعرف شغله!","ناقصك الغرض الثاني الصح… {n} ما كفت!"],backfire:["{n} كلها ضدك! حتى الأغراض اتفقت عليك!"]},
   hard:{saved:["صعبة وفكيتها! {n} هم الصح بالضبط، ولا غلطة!","اخترت الصح بس: {n}… أنت عبقري ولا محظوظ؟"],absurd_win:["{n}… نص الصح ونص الحظ، وعدّت بصعوبة!"],chaotic_fail:["غرض غلط وخرّبت كل شي! {n} وسط الأغراض الغلط ما ينفع!","كان لازم الصح بس، و{n} فيها غلطة قاتلة!"],backfire:["اخترت {n} وفيها أكثر من غلطة… ارتدّت بقوة!","الأغراض الغلط ضربت ضربتها: {n} والموقف انقلب!"]},
   luck:{saved:["رميت {n} عالمشكلة وانحلّت من أول رمية! الحظ معاك اليوم!","{n} طارت في الهواء ونزلت صح… شغل حظ بس!"],absurd_win:["رميت {n} بدون ما تشوف، وصدفة انحلّت!","{n} يمين ويسار… وفجأة تمّت! والله حظ!"],chaotic_fail:["رميت {n} وكلها طاحت في المكان الغلط!","ما ضبطت الرمية مع {n}… المشكلة ضحكت عليك!"],backfire:["{n} ارتدّت وضربتك أنت! هذي آخرة الرمي العشوائي!"]}},
  EM={saved:["دخلت بدون خطة وفزعت بـ{n}… ونجحت بالحظ!","بدون خطة؟ بس مع {n} جا العيد!"],absurd_win:["بدون خطة وبـ{n} بس… وانحلّت بالصدفة!","ما في خطة، في {n} وحظ فقط!"],chaotic_fail:["دخلت بدون خطة، و{n} ما تكفي!","بدون خطة وحتى {n} ما أنقذ… كارثة!"],backfire:["بدون خطة، وارتدّ عليك الموقف مع {n}!","رجع لك الموضوع مع {n} لأنك بدون خطة!"]},
  SM={saved:["بفضل {n} انحلّ الموقف بوقته!","استخدمت {n} صح، والربع يصفقون!","{n} سوّت الشغل، وأنت طلعت البطل!"],absurd_win:["انحلّت الخطة بالصدفة مع {n}… وقلت قصدي!","ما أحد فاهم كيف انحلّت بـ{n}، بس انحلّت!"],chaotic_fail:["زاد الطين بلّة مع {n} والكل يصوّر!","فكرة {n} حلوة بس المصيبة كبرت!","{n} ما نفعت، والموضوع صار أسوأ!"],backfire:["ارتدّت عليك الخطة بـ{n} وطلعت أنت المصيبة!","رجع لك الموضوع بسبب {n} مثل البومرنغ!"]};
  const pool=late?SX.late:(SX[md]&&SX[md][oc])||(emp?EM[oc]:SM[oc]);
  let smy=nm?P(pool).replace("{n}",nm):T[oc];
  /* the scenario's own words about the item make the line specific (and funnier): what the wrong item actually did, why the right one worked */
  if(!late&&sc.why&&(h>>>5)%3){const W=x=>sc.why[x.id],win=oc==="saved"||oc==="absurd_win",bi=!win&&items.find(x=>!fits(sc,x.id)&&W(x)&&W(x).b),gi=win&&items.find(x=>fits(sc,x.id)&&W(x)&&W(x).d);
   if(bi)smy=("«"+bi.n+"» "+W(bi).b+"! "+P(["والمصيبة كبرت","والكل يصوّر","والوضع زاد سوء","وش كنت متوقّع؟"])).slice(0,78);
   else if(gi)smy=("«"+gi.n+"» "+W(gi).d+"… "+P(["شغل نظيف!","والربع يصفقون!","وانحلّت!","يا سلام عليك!"])).slice(0,78)}
  return{summary_ar:smy,outcome:oc,props,timeline:tl,text:String(text||"").slice(0,240)}}
};

const PAL={k:"#2b2b36",d:"#59607a",s:"#b8c0d4",w:"#ffffff",r:"#e8404f",o:"#f28a2a",y:"#ffcb33",g:"#3ddc84",G:"#1f8a4c",b:"#3a86ff",B:"#24428f",c:"#53d3e6",p:"#ff7eb6",u:"#8e5ad7",n:"#9a6636",N:"#55341a",t:"#e8bd82",m:"#a3203a",h:"#ffeccd",l:"#c9f0ff"};
const SPEC={
tape:"e12,12,9,9,y;e12,12,4,4,k;e12,12,2,2,d;r15,19,8,3,y",
ruler:"r2,8,20,8,t;r4,8,1,3,k;r8,8,1,3,k;r12,8,1,3,k;r16,8,1,3,k;r20,8,1,3,k;r4,13,1,2,N;r12,13,1,2,N;r20,13,1,2,N",
umb:"e12,11,10,9,r;x0,11,24,13;r7,5,2,6,w;r15,5,2,6,w;r11,10,2,11,d;r11,19,6,2,d;r11,2,2,3,d",
bat:"r11,2,3,8,N;r8,9,9,13,t;r11,9,1,12,n;r9,10,1,10,h",
fan:"e12,13,10,10,r;x0,13,24,11;r11,13,2,9,N;l12,13,5,6,y;l12,13,12,4,y;l12,13,19,6,y",
sock:"r8,2,8,12,w;r8,13,14,7,w;r8,3,8,2,r;r8,7,8,2,r;r19,14,3,6,r",
water:"r9,2,6,3,b;r8,5,8,17,c;r8,10,8,5,w;r9,6,2,14,l",
rope:"e12,12,9,9,t;e12,12,5,5,k;l5,6,18,19,n;l6,5,19,18,n;l4,12,19,9,n",
shoe:"r4,5,6,10,b;r3,14,19,6,b;r3,19,19,3,w;r8,9,4,2,w;r6,12,6,2,w",
ice:"r4,5,16,16,l;r6,7,5,3,w;r14,15,4,4,c;r6,12,2,2,c",
papers:"r3,6,14,16,w;r6,4,14,16,h;r8,8,10,1,d;r8,11,10,1,d;r8,14,7,1,d;r8,17,9,1,d",
tissue:"r3,10,18,11,c;r8,2,8,9,w;r10,4,4,1,s;r10,7,4,1,s",
fish:"e10,12,8,5,s;t17,12,22,6,22,18,b;r6,11,2,2,k;r11,8,2,8,b;r14,9,1,6,B",
yarn:"e12,12,9,9,p;l5,8,19,14,m;l6,13,18,7,m;l8,19,19,10,m;l16,19,22,22,p",
phone:"r7,2,10,20,k;r8,4,8,14,c;r8,4,8,4,l;r11,19,2,2,d",
shirt:"r7,4,10,17,w;r2,6,7,6,w;r15,6,7,6,w;r10,4,4,3,k;r11,7,2,10,B;r11,7,2,2,r",
bone:"e5,7,3,3,w;e5,12,3,3,w;e19,7,3,3,w;e19,12,3,3,w;r5,8,14,5,w",
nokia:"r7,2,10,20,B;r8,4,8,6,g;r8,12,8,8,d;r9,13,2,2,s;r13,13,2,2,s;r9,16,2,2,s;r13,16,2,2,s;r11,1,2,2,d",
karak:"e20,13,3,5,s;r5,6,13,15,l;r6,10,11,10,n;r7,11,3,4,t;r5,3,13,2,s;r9,1,1,2,w;r13,1,1,2,w",
mobo:"r2,3,20,18,G;r4,5,5,5,k;r12,5,8,3,y;r4,13,3,6,s;r10,12,10,2,d;r12,16,3,3,r;l14,3,10,20,k",
date:"e12,14,7,8,N;r11,3,2,5,G;r8,2,3,3,G;r13,2,3,3,G;e10,12,2,3,n",
camel:"e9,10,4,4,t;r6,11,13,6,t;r16,5,3,8,t;e19,5,3,3,t;r6,16,2,6,n;r10,16,2,6,n;r15,16,2,6,n;r20,4,1,1,k;r5,8,4,3,t",
mask:"r3,2,18,20,w;r6,8,4,4,k;r14,8,4,4,k;r8,16,8,2,r;r5,2,3,3,r;r16,2,3,3,r",
rice:"e12,11,8,6,w;r3,14,18,8,r;r3,14,18,2,y;r8,10,1,1,s;r13,9,1,1,s",
shmagh:"r3,5,18,13,w;r3,5,18,2,r;r3,9,18,2,r;r3,13,18,2,r;r16,17,3,5,w;r16,20,5,1,r",
cd:"e12,12,9,9,s;e12,12,3,3,d;l6,8,10,5,c;l15,17,18,14,c",
remote:"r8,2,8,20,k;r10,4,4,2,r;r10,8,4,2,d;r10,11,4,2,d;r10,14,4,2,d;r10,17,4,2,d",
brick:"r2,7,20,12,m;l2,13,21,13,h;l9,7,9,12,h;l16,14,16,18,h",
gum:"e12,13,8,7,p;e9,10,3,2,w;r13,19,3,3,p;r6,19,2,3,p",
lens:"e10,10,7,7,N;e10,10,5,5,l;l15,15,21,21,N;r7,7,2,2,w",
teddy:"e6,6,3,3,n;e18,6,3,3,n;e12,10,7,7,n;e12,12,3,3,t;r9,8,2,2,k;r13,8,2,2,k;e12,19,6,4,n",
drum:"r4,9,16,12,r;e12,9,8,3,h;l5,10,11,20,w;l19,10,13,20,w;l3,2,9,7,t;l20,2,15,7,t",
pan:"e10,12,8,8,d;e10,12,6,6,k;r17,11,6,3,N",
brush:"r2,11,13,3,b;r15,7,7,10,w;r15,5,7,2,c;r16,17,5,1,c",
cactus:"r9,6,6,15,G;r4,9,3,6,G;r4,13,6,3,G;r17,7,3,6,G;r14,11,6,3,G;r7,20,10,3,n;r11,4,2,2,p",
honey:"r6,6,12,15,y;r5,3,14,4,N;r8,10,8,6,h;r10,12,4,2,N",
wand:"l4,20,17,7,u;r16,2,6,6,y;r18,1,2,8,y;r15,4,8,2,y",
balloon:"e12,9,7,8,r;r11,17,2,2,r;l12,19,10,22,s",
coin:"e12,12,9,9,y;e12,12,6,6,o;e12,12,2,2,k",
magnet:"r4,3,5,15,r;r15,3,5,15,r;r4,14,16,6,r;x9,3,6,12;r4,3,5,4,s;r15,3,5,4,s",
alarm:"e12,13,8,8,s;e12,13,6,6,w;l12,13,12,9,k;l12,13,16,13,k;e5,5,3,3,r;e19,5,3,3,r;r11,2,2,2,r",
glove:"e12,11,8,7,r;r6,16,12,6,r;r5,19,14,4,w;r13,6,5,4,w",
onion:"e12,14,7,7,p;e12,14,4,7,h;r11,4,2,5,G;r12,2,3,3,G",
plunger:"r11,2,2,13,N;e12,17,8,5,r;x0,19,24,5",
flag:"r5,3,2,19,N;r7,4,14,9,w;r8,6,8,1,s",
book:"r5,3,14,18,B;r5,3,3,18,d;r9,6,8,2,y;r9,10,6,2,y",
lantern:"r8,3,8,3,y;r6,6,12,13,r;r8,8,8,9,y;r8,19,8,3,y;r11,1,2,3,s",
pad:"e12,13,10,6,d;r7,10,2,6,w;r5,12,6,2,w;e17,11,2,2,r;e15,14,2,2,b",
egg:"e12,13,6,8,h;l8,12,11,10,k;l11,10,13,13,k;l13,13,16,11,k",
mirror:"e12,10,8,9,s;e12,10,6,7,l;r11,18,2,4,N;r8,6,2,2,w",
ladder:"r6,2,2,20,t;r16,2,2,20,t;r6,5,12,2,n;r6,10,12,2,n;r6,15,12,2,n;r6,20,12,2,n",
horn:"r2,11,12,3,y;l13,12,21,5,y;l13,13,21,19,y;r21,5,2,15,y;r5,8,2,3,y;r9,8,2,3,y",
rocket:"e12,11,5,9,w;r6,14,3,6,r;r15,14,3,6,r;e12,5,3,3,r;e12,11,2,2,c;r10,19,4,3,o",
cat:"e12,14,8,7,o;r4,3,5,7,o;r15,3,5,7,o;r8,12,2,2,k;r14,12,2,2,k;r11,15,2,2,p",
dog:"e12,14,8,7,t;r4,5,4,9,n;r16,5,4,9,n;r8,12,2,2,k;r14,12,2,2,k;e12,17,3,2,k",
fire:"e12,15,7,7,r;e12,15,5,5,o;e12,16,3,4,y;r10,5,4,6,r",
hammer:"r4,3,13,6,d;r10,8,3,14,N",
banana:"l4,6,19,19,y;l4,7,19,20,y;r4,4,4,4,N",
pizza:"t3,3,21,3,12,22,y;r3,3,18,3,t;e9,8,2,2,r;e15,8,2,2,r;e12,14,2,2,r",
ball:"e12,12,9,9,w;e12,12,3,3,k;l12,9,12,3,k;l9,13,4,17,k;l15,13,20,17,k",
granny:"r5,6,14,16,t;r4,2,16,6,s;r7,11,4,3,k;r13,11,4,3,k;r11,12,2,1,k;r10,17,4,1,r",
mom:"r5,6,14,16,t;r4,4,16,8,k;r5,12,3,10,k;r16,12,3,10,k;r8,12,2,2,k;r14,12,2,2,k;r10,17,4,1,r",
cup:"r6,8,12,13,w;r7,9,10,3,n;e20,14,3,4,w;r9,2,1,4,s;r13,3,1,4,s",
chair:"r6,3,3,19,N;r6,12,13,3,n;r16,15,3,7,N;r6,3,12,3,n",
bulb:"e12,9,7,7,y;r9,15,6,3,s;r10,18,4,2,d;r8,6,2,2,w",
cop:"r5,6,14,14,t;r6,4,12,5,B;r5,8,14,2,B;r11,5,2,2,y;r8,12,2,2,k;r14,12,2,2,k",
drop:"t12,3,6,15,18,15,c;e12,15,6,6,c;r10,14,2,2,w",
car:"r2,10,20,8,r;r6,5,12,6,r;r8,6,3,4,l;r13,6,3,4,l;e7,19,3,3,k;e17,19,3,3,k;r2,12,2,2,y;r20,12,2,2,y",
ac:"r2,5,20,9,w;r4,8,16,1,s;r4,10,16,1,s;r4,12,16,1,s;r16,6,3,2,r;l6,17,6,21,o;l12,17,12,21,o;l17,17,17,21,o",
washer:"r3,2,18,20,w;r3,2,18,4,s;e12,14,6,6,s;e12,14,4,4,c;e12,14,2,2,w;r5,3,2,2,r;r8,3,2,2,b",
cake:"r3,14,18,8,p;r3,14,18,3,w;r6,8,12,6,h;r6,8,12,2,w;r11,3,2,5,r;r11,2,2,2,y",
lift:"r2,2,20,21,s;r4,5,7,17,d;r13,5,7,17,d;r11,5,2,17,k;r8,3,8,2,y",
jeep:"r2,10,20,8,o;r5,5,10,6,o;r6,6,3,4,l;r11,6,3,4,l;e7,19,3,3,k;e17,19,3,3,k;r16,6,5,5,d",
bag:"r4,5,16,17,B;r6,2,12,4,B;r6,13,12,7,b;r10,15,4,2,y;r8,8,8,3,d",
case:"r2,8,20,13,N;r8,5,8,3,n;r2,13,20,1,k;r10,12,4,3,y",
pocket:"r3,3,18,20,B;r6,9,12,9,b;r6,9,12,2,k;r3,3,18,2,k",
fanny:"r2,9,20,11,r;r2,9,20,2,k;r9,12,6,5,y;r1,6,22,3,k",
hand:"r5,10,15,12,t;r3,12,3,8,t;r7,3,3,9,t;r11,2,3,10,t;r15,3,3,9,t",
boom:"e12,12,5,5,o;r10,1,4,22,y;r1,10,22,4,y;l3,3,20,20,y;l20,3,3,20,y;e12,12,3,3,w",
check:"l4,12,9,18,g;l9,18,20,5,g",crown:"t2,4,2,14,8,14,y;t8,3,8,14,16,14,y;t16,4,16,14,22,14,y;r2,13,20,8,y;r2,13,20,2,o;r4,16,3,2,r;r10,16,4,2,b;r17,16,3,2,r"};
function hexMix(h,f){const n=parseInt(h.slice(1),16),a=[n>>16&255,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(f>0?v+(255-v)*f:v*(1+f)))));return"#"+a.map(v=>v.toString(16).padStart(2,"0")).join("")}
function buildSprite(spec){const S=spec&&spec.g?spec.g.r.length:24,g=Array.from({length:S},()=>Array(S).fill(null));
 if(spec&&spec.g){const CH="0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";spec.g.r.forEach((r,y)=>{for(let x=0;x<S;x++){const ch=r[x];if(ch&&ch!=="."){const k=CH.indexOf(ch);if(k>=0)g[y][x]=spec.g.p[k]}}});return g}
 const put=(x,y,c)=>{if(x>=0&&y>=0&&x<S&&y<S)g[y][x]=c};
 spec.split(";").forEach(o=>{const t=o[0],a=o.slice(1).split(","),c=PAL[a[a.length-1]],n=a.map(Number);
  if(t==="r"||t==="x"){for(let y=n[1];y<n[1]+n[3];y++)for(let x=n[0];x<n[0]+n[2];x++)put(x,y,t==="x"?null:c)}
  else if(t==="e"){for(let y=0;y<S;y++)for(let x=0;x<S;x++){const dx=(x+.5-n[0])/n[2],dy=(y+.5-n[1])/n[3];if(dx*dx+dy*dy<=1)put(x,y,c)}}
  else if(t==="l"){let[x0,y0,x1,y1]=n;const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){put(x0,y0,c);put(x0+1,y0,c);put(x0,y0+1,c);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
  else if(t==="t"){const[x1,y1,x2,y2,x3,y3]=n,d=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3);for(let y=0;y<S;y++)for(let x=0;x<S;x++){const A=((y2-y3)*(x-x3)+(x3-x2)*(y-y3))/d,B=((y3-y1)*(x-x3)+(x1-x3)*(y-y3))/d;if(A>=0&&B>=0&&A+B<=1)put(x,y,c)}}});
 const out=Array.from({length:S},()=>Array(S).fill(null)),f=(x,y)=>g[y]&&g[y][x];
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){const c=g[y][x];
  if(c){out[y][x]=!f(x,y-1)?hexMix(c,.3):!f(x,y+1)?hexMix(c,-.28):!f(x+1,y)?hexMix(c,-.12):c}
  else if(f(x,y-1)||f(x,y+1)||f(x-1,y)||f(x+1,y))out[y][x]="#1a1226"}
 return out}


const PQ=["car","ac","washer","cake","lift","shirt","jeep","dog"],CQ=["bag","case","pocket","fanny"],FX=["attach","spin","attach","launch","launch","attach","pull","launch"];
D.sc.forEach((x,i)=>x.q=PQ[i]);D.ct.forEach((x,i)=>x[1]=CQ[i]);
const SC={},SU={};
function sprC(id){if(!SPEC[id])id="bulb";if(SC[id])return SC[id];const px=buildSprite(SPEC[id]),cv=document.createElement("canvas");cv.width=cv.height=px.length;const x=cv.getContext("2d");
 px.forEach((row,y)=>row.forEach((c,xx)=>{if(c){x.fillStyle=c;x.fillRect(xx,y,1,1)}}));return SC[id]=cv}
function img(id,cls){if(!SPEC[id])id="bulb";if(SU[id])return SU[id];return SU[id]='<img class="px" alt="" src="'+sprC(id).toDataURL()+'">'}
/* item picture: drawn by what the item IS (matched on its name), never a look-alike sprite */
const IU={},IP={};function itemImg(it){const k=it.id+"|"+it.n;if(IU[k])return IU[k];const ic=it.cat?it.sp.slice(2):window.IC&&IC.idFor(it.n,it.sp,it.id);if(!ic||!IC.url(ic))return IU[k]=img(it.sp||it.id);
 if(IP[ic])return IU[k]='<img class="px ic" alt="" data-ic="'+ic+'" src="'+IP[ic]+'">';
 IC.pixel(ic,u=>{IP[ic]=u;for(const k2 in IU)if(IU[k2].includes('data-ic="'+ic+'"'))IU[k2]=IU[k2].replace(/src="[^"]*"/,'src="'+u+'"');document.querySelectorAll('img[data-ic="'+ic+'"]').forEach(e=>e.src=u)});
 return IU[k]='<img class="px ic" alt="" data-ic="'+ic+'" src="'+IC.url(ic)+'">'}
function sp(c,id,x,y,sz,r){c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(r)c.rotate(Math.round(r/1.5708)*1.5708);c.drawImage(sprC(id),-sz/2,-sz/2,sz,sz);c.restore()}
