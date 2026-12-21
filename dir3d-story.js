"use strict";
/* ===== STORY: the player's own sentence -> beats for the 3D director =====
   «اتصلت على الدفاع المدني وجت سيارة الإطفاء ورشّت الموية على الخيمة، والضيف رقص» becomes
     hero call firetruck; firetruck spray tent; guest dance
   Every verb (the 55 plan actions of js/02a-lex.js + the story verbs below: جا، راح، طار، طاح، نام، قام، أكل، انفجر…) is read
   in its Saudi forms; who does it is the noun before it (الضيف رقص), the noun after a third-person verb (جا الجمل), or the
   hero (ارمي، رحت، نجيب); «خل الجمل يسحب» makes the camel the subject. Nouns are the scene's own things (the cast), any
   kind of model, or a summonable (هليكوبتر، إسعاف، ونش، جني…): whatever is named and not in the scene arrives.
   Beats for what the plan already acts with the picked items (the hero throwing the tape) are left to the plan. */
const STORY=(()=>{
 const N=s=>LEX.norm(s);
 // [director verb, present stem (ي/ت/ن/ا + stem), past (he), more forms (third person), more forms (me / you)]
 const SV=[
  ["arrive","جي","جا","جاء جاءت جت جات جو جوا وصل وصلت وصلو يوصل توصل يوصلون حضر حضرت اقبل","جيت جينا تعال تعالو"],
  ["summon","جيب","جاب","جابت جابو احضر احضرت استدعى استدعت","جبت جبنا جيبو هات احضرت استدعيت استدع ابي اطلب طلبت"],
  ["leave","روح","راح","راحت راحو مشى مشت غادر يغادر ابتعد يبتعد انصرف طلع","رحت رحنا"],
  ["fly","طير","طار","طارت طارو حلق يحلق حلقت","طرت طرنا"],
  ["fall","طيح","طاح","طاحت طاحو سقط يسقط سقطت تسقط وقع يوقع وقعت توقع تزحلق انزلق تعثر","طحت"],
  ["flip","نقلب","انقلب","انقلبت ينقلب تنقلب","قلبت"],
  ["sit","جلس","جلس","جلست قعد يقعد تقعد قعدت جلسو قعدو","جلست قعدت اقعد"],
  ["stand","قوم","قام","قامت قامو وقف يوقف توقف وقفت نهض","قمت قوم"],
  ["sleep","نام","نام","نامت نامو ينام تنام","نمت"],
  ["wake","صحى","صحا","صحت صحي يصحى تصحى فز","صحيت"],
  ["cry","بكي","بكى","بكت بكو","بكيت"],
  ["laugh","ضحك","ضحك","ضحكت ضحكو","ضحكت"],
  ["cheer","فرح","فرح","فرحت فرحو هلل يهلل انبسط انبسطت استانس استانست","فرحت انبسطت"],
  ["clap","صفق","صفق","صفقت صفقو","صفقت"],
  ["eat","اكل","اكل","اكلت اكلو ياكل تاكل بلع يبلع بلعت التهم شرب يشرب شربت","اكلت شربت كل"],
  ["explode","نفجر","انفجر","انفجرت ينفجر تنفجر تفجر","فجرت"],
  ["burn","حترق","احترق","احترقت يحترق تحترق اشتعل يشتعل اشتعلت",""],
  ["freeze_up","تجمد","تجمد","تجمدت يتجمد جمد",""],
  ["melt","ذوب","ذاب","ذابت يذوب تذوب ساح يسيح",""],
  ["grow","كبر","كبر","كبرت يكبر تكبر تضخم انتفخ",""],
  ["shrink","صغر","صغر","صغرت يصغر تصغر انكمش",""],
  ["vanish","ختفي","اختفى","اختفت اختفو يختفي تختفي",""],
  ["appear","ظهر","ظهر","ظهرت يظهر تظهر",""],
  ["heal","نحل","انحل","انحلت انصلح انصلحت تصلحت زبط زبطت تعدل",""],
  ["drive","سوق","ساق","ساقت سايق","سقت"],
  ["chase","لحق","لحق","لحقت يلحق طارد يطارد طاردت لاحق يلاحق",""],
  ["hug","حضن","حضن","حضنت ضم ضمت","حضنت ضميت"],
  ["calm","هدي","هدا","هدى هدت طمن يطمن طمنت","هديت طمنت"],
  ["look","شوف","شاف","شافت طالع يطالع","شفت"],
  ["crash","صدم","صدم","صدمت دعم يدعم دعمت","صدمت دعمت"],
  ["hit","عض","عض","عضت عضه نبح ينبح",""],
  ["lift","شيل","شال","شالت شالو رفع رفعت يرفع","شلت"],
  ["say","قول","قال","قالت قالو تكلم يتكلم","قلت"],
  ["faint","غمى","اغمي","اغمى داخ يدوخ داخت دخ",""],
  ["angry","زعل","زعل","زعلت عصب يعصب عصبت","زعلت"],
  ["panic","خاف","خاف","خافت انفجع ارتاع",""],
  ["shocked","نصدم","انصدم","انصدمت ينصدم",""],
  ["float","طفو","طفا","طفت يطفو",""],
  ["land","نزل","نزل","نزلت نزلو نزلوا ينزل تنزل هبط هبطت يهبط","نزلت نزلنا"],
  ["spin","دور","دار","دارت",""],
  ["fly","حلق","طيران","",""]];
 // the plan actions (LEX.ACTS) as director verbs
 const LEX2D={throw:"throw",hit:"hit",kick:"kick",smash:"smash",shoot:"throw",roll:"kick",tape:"tie",tie:"tie",cover:"cover",plug:"plug",insert:"plug",hang:"hang",repair:"fix",hold:"hold",wrap:"tie",
  hammer:"hammer",close:"close",bury:"dig",put:"put",give:"give",pull:"pull",push:"push",lift:"lift",remove:"lift",open:"open",sweep:"sweep",dig:"dig",jump:"hop",run:"run",climb:"climb",dance:"dance",
  hide:"hide",scare:"scare",spray:"spray",pour:"pour",extinguish:"spray",dry:"wash",wash:"wash",cool:"freeze",blow:"blow",suck:"suck",paint:"paint",squeeze:"squeeze",fill:"pour",spin:"spin",switch:"switch",
  unplug:"unplug",shake:"shake",heat:"heat",cut:"cut",mix:"stir",call:"call",shout:"shout",sing:"sing",pray:"pray"};
 const FORM=new Map();let SKIP=null;
 function init(){if(SKIP)return;   // normalised form -> {v, p}: p "3" = he/she/they, "1" = me / you (imperative), "t" = ت…/…ت (she or you: decided by context)
 const put=(f,v,p)=>{f=N(f);if(f.length>=2&&!FORM.has(f))FORM.set(f,{v,p})};
 SV.forEach(([v,P,Q,x3,x1])=>{if(Q){put(Q,v,"3");put(Q+"و",v,"3");put(Q+"ت",v,"t");put(Q+"نا",v,"1")}
  if(P){put("ي"+P,v,"3");put("ي"+P+"ون",v,"3");put("ي"+P+"و",v,"3");put("ت"+P,v,"t");put("ن"+P,v,"1");put("ا"+P,v,"1");put(P,v,"1")}String(x3||"").split(/\s+/).forEach(f=>f&&put(f,v,f.startsWith("ت")?"t":"3"));String(x1||"").split(/\s+/).forEach(f=>f&&put(f,v,"1"))});
 SKIP=new Set(["علي","على","عليه","عليها","في","فيه","فيها","من","منه","منها","مع","معه","عن","الى","لين","بعد","بعدين","ثم","عشان","هذا","هذي","كذا","كل","شوي","زين","طيب","بس","يعني","مره","اذا","لو","وش","ليش","هنا","هناك","حيل","يوم","الحين","اللي","الي","و","او","يا","ما","لا","تم"].map(N));}
 const PRON=/^(انا|اني|احنا|نحن|i|me|we)$/,ALL=/^[وف]?(الكل|الجميع|كلهم|كلنا|الناس|ناس)$|^(everyone|everybody|all)$/,LET=/^(خل|خلي|خليه|خليها|خلهم|خليت|خلينا|نخلي|let|make)$/,FROM=/^(من|عن|from)$/;
 // names -> kinds (the scene's model kinds and their Arabic/English aliases, normalised the way the game reads text)
 let NK=null;const nk=()=>{if(NK)return NK;NK=new Map();if(typeof SSPEC!=="undefined"){SSPEC.KINDS.forEach(k=>NK.set(N(k),k));for(const a in SSPEC.AL)NK.set(N(a.replace(/_/g," ")).replace(/ /g,"_"),SSPEC.AL[a])}
  Object.entries(EXTRA).forEach(([k,L])=>L.split(" ").forEach(w=>NK.set(N(w),k)));return NK};
 const EXTRA={man:"رجال رجل رياجيل ريال ابوي اخوي عمي خالي جدي الشباب شباب واحد شخص راعي صاحب الحارس",woman:"امي اختي عمتي خالتي حرمه الحرمه مره زوجتي",boy:"ولدي ابني الولد عيال العيال بزر البزر",girl:"بنتي",dog:"كلاب",cat:"قطو القطو قطوه بس",camel:"ابل الابل نياق ناقه",police:"شرطي العسكري عسكري",worker:"عامل العمال عمال سباك كهربائي",sedan:"سياره السياره سيارتي سيارته الموتر"};
 const peelN=w=>{const out=[w];for(const re of [/^[وف]/,/^(بال|كال|فال|لل|ال)/,/^[بلك]/])for(const x of out.slice()){const y=x.replace(re,"");if(y!==x&&y.length>=2&&!out.includes(y))out.push(y)}
  for(const x of out.slice()){const y=x.replace(/(ات|ين|ون|ه|ها|هم)$/,"");if(y!==x&&y.length>=3&&!out.includes(y))out.push(y)}return out};
 function nounOf(w,w2){const M=nk();
  for(const x of peelN(w)){if(w2){for(const y of peelN(w2)){const b=x+"_"+y,c=DIR3.castOf(b);if(c)return{cast:c,two:1};if(M.has(b))return{k:M.get(b),two:1}}}}
  for(const x of peelN(w)){if(SKIP.has(x))return null;const c=DIR3.castOf(x);if(c)return{cast:c};if(M.has(x))return{k:M.get(x)}}
  return null}
 const ANIM=k=>{const f=typeof SSPEC!=="undefined"&&SSPEC.FAMOF[k];return f==="person"||f==="animal"||f==="vehicle"};
 const castAnim=c=>{const C=DIR3.CAST[c];return !!C&&(C.gait||/^(man|worker|woman|dog|goat|sheep|camel)$/.test(C.k)||/^(truck|suv|sedan|police_car|pickup)$/.test(C.k))};
 function verbAt(w,prev){   // the director verb a word is, with its person
  if(/^[a-z]+$/.test(w)){if(nk().has(w)||DIR3.castOf(w))return null;for(const x of [w,w.replace(/s$/,""),w.replace(/es$/,""),w.replace(/ing$/,""),w.replace(/ing$/,"e"),w.replace(/ed$/,""),w.replace(/ed$/,"e"),w.replace(/d$/,""),w.replace(/(.)\1(ing|ed)$/,"$1")]){const v=DIR3.VERB[x];if(v)return{v:v.name,p:"?"}}return null}
  for(const x of LEX.peel(w,true)){const f=FORM.get(x);if(f)return f}
  return null}
 /* compile(text, {cast:[{k,name}], items:[labels], used:[LEX keys the plan acts], good}) -> [{b:beat, at}] */
 function compile(text,o){o=o||{};init();const low=N(text);if(!low.trim())return[];const W=LEX.words(low),cast=o.cast||[],toks=[];
  // items the player picked: their words are the plan's (the hero uses them), not new actors
  const itemAt=new Set();(o.items||[]).forEach(n=>{const a=LEX.item(text,{n},low);if(a>=0)W.forEach((q,i)=>{if(a>=q.at&&a<q.at+q.w.length)itemAt.add(i)})});
  const lexA=LEX.acts(text,low),lexAt=new Map(lexA.map(x=>[x.at,x]));
  for(let i=0;i<W.length;i++){const {w,at}=W[i];
   if(/^[،,.!؟?؛;]$/.test(w))continue;
   if(LET.test(w)||LET.test(w.replace(/^[وف]/,""))){toks.push({t:"let",at});continue}if(FROM.test(w)){toks.push({t:"from",at});continue}
   if(PRON.test(w)){toks.push({t:"n",at,hero:1});continue}if(ALL.test(w)){toks.push({t:"n",at,all:1});continue}
   if(itemAt.has(i)){toks.push({t:"item",at});continue}
   let vb=null;const L=lexAt.get(at);if(L&&LEX2D[L.k]){vb={v:LEX2D[L.k],p:personOf(w),lex:L.k}}
   const cont=/^[وف]/.test(w)&&(w.length>3||!!verbAt(w.slice(1))||LEX.acts(w.slice(1)).length>0);
   if(!vb){const f=verbAt(w);if(f)vb={v:f.v,p:f.p}}
   if(vb&&/نا$/.test(w)&&w.length>3)vb.p="we";
   const nn=nounOf(w,W[i+1]&&W[i+1].w);
   if(vb&&(!nn||nn.two!==1)){toks.push({t:"v",at,cont,...vb});continue}
   if(nn){const pw=w.replace(/^[وف]/,"");const bi=/^بال/.test(pw)||/^ب/.test(pw)&&!nounOf(pw.replace(/^ب/,"x"))&&!nk().has(pw)&&!DIR3.castOf(pw);toks.push({t:"n",at,cw:/^و/.test(w)&&w.length>3,bi,...nn});if(nn.two)i++;continue}}
  const out=[];let last3=null,lastObj=null;const SELF=/^(explode|fall|flip|burn|melt|freeze_up|grow|shrink|vanish|appear|heal|float|spin|fly|shake)$/;const used=new Set(o.used||[]);
  const V=toks.map((t,i)=>t.t==="v"?i:-1).filter(i=>i>=0);
  const taken=new Set();
  V.forEach((vi,j)=>{const v=toks[vi],a0=j?V[j-1]+1:0,a1=j<V.length-1?V[j+1]:toks.length,pre=[],post=[];for(let i=a0;i<vi;i++)if(!taken.has(i)&&toks[i].t!=="v")pre.push(i);for(let i=vi+1;i<a1;i++)if(toks[i].t!=="v")post.push(i);
   const isN=i=>toks[i].t==="n",anim=i=>{const q=toks[i];return q.hero||q.all||(q.k&&ANIM(q.k))||(q.cast&&castAnim(q.cast))};
   let subj=null,obj=null,from=false,inst=null;const letI=pre.findIndex(i=>toks[i].t==="let");
   if(letI>=0){const q=pre.slice(letI+1).find(i=>isN(i)||toks[i].t==="item");if(q!=null&&toks[q].t==="item"){post.forEach(i=>taken.add(i));return}subj=q}
   if(letI<0&&(v.p==="3"||v.p==="t")&&!v.cont&&toks[vi-1]&&toks[vi-1].t==="item"){post.forEach(i=>taken.add(i));return}
   if(subj==null&&SELF.test(v.v)&&!pre.some(i=>isN(i))&&!post.some(i=>isN(i))&&lastObj!=null&&(v.p==="3"||v.p==="?"||v.p==="t"))subj=lastObj;
   if(subj==null){const preN=pre.filter(i=>isN(i)&&anim(i));
    const vso=()=>{for(const i of post){if(toks[i].t==="let")return null;if(isN(i)&&anim(i)&&!toks[i].hero)return i}return null};
    if(v.p==="3"||v.p==="?"){subj=preN.length?preN[preN.length-1]:v.cont&&last3!=null?last3:vso();if(subj==null&&last3!=null&&v.p==="3")subj=last3}
    else if(v.p==="t"){subj=preN.length?preN[preN.length-1]:v.cont&&last3!=null?last3:null}
    else subj=null}
   const sT=subj!=null?toks[subj]:null;if(subj!=null)taken.add(subj);
   const rest=post.filter(i=>i!==subj&&(isN(i)||toks[i].t==="from"||toks[i].t==="item"));
   for(const i of post){if(i===subj)continue;const q=toks[i];if(q.t==="let")break;if(q.t==="n"&&q.cw&&toks[i+1]&&toks[i+1].t==="v")break;if(q.t==="n"&&(q.all||q.hero))continue;if(q.t==="n"&&q.bi){if(!inst)inst=i;continue}if(q.t==="from"){from=true;continue}if(q.t==="item")break;if(q.t!=="n")continue;if(q.k==="puddle"&&/^(spray|pour|wash|freeze|fill)$/.test(v.v))continue;obj=i;taken.add(i);break}
   if(obj==null&&(!sT||sT.hero)&&DIR3.VERB[v.v]&&DIR3.VERB[v.v].need==="to"){const o2=pre.filter(i=>isN(i)&&i!==subj&&!toks[i].hero);if(o2.length){obj=o2[o2.length-1];taken.add(obj)}}
   if(v.p==="we"&&!sT&&!/^(summon|call|say|cam|wait|fx|pop|boom)$/.test(v.v))subj=-1;
   const who=subj===-1?"all":!sT||sT.hero?"hero":sT.all?"all":ref(sT,cast);let to=obj!=null?ref(toks[obj],cast):null;
   if(who!=="hero"&&sT&&!sT.all)last3=subj;if(obj!=null)lastObj=obj;
   if(/^(summon|call|arrive)$/.test(v.v)&&obj!=null&&anim(obj))last3=obj;
   let vv=v.v;
   if(vv==="run"&&from&&to)vv="flee";
   if(vv==="land"&&(to==="umbrella"||who==="umbrella")){out.push({b:{who:null,v:"summon",to:"parachute",a:{},par:0,gap:0},at:v.at});return}
   if(to&&to===who)to=null;
   if((vv==="leave"||vv==="arrive")&&to&&who!=="hero"&&to!==who)vv="go";
   if(vv==="leave"&&who==="hero"&&to)vv="go";
   if(v.lex==="repair"&&obj!=null&&(toks[obj].k&&(/^(camel|goat|sheep)$/.test(toks[obj].k)||SSPEC.FAMOF[toks[obj].k]==="vehicle")||toks[obj].cast&&castAnim(toks[obj].cast)))vv="ride";
   if((v.lex==="shout"||v.lex==="call")&&to&&!cast.some(c=>c.k===to)&&!(o.people||[]).includes(to))vv="call";
   // the plan already acts this one out with a picked item: the hero's own verb on the problem stays with the plan
   const nearItem=post.some(i=>toks[i].t==="item")||pre.some(i=>toks[i].t==="item");
   if(who==="hero"&&v.lex&&(used.has(v.lex)||nearItem)&&(!to||to==="focus"||to===o.focus))return;
   if(!DIR3.VERB[vv])return;
   const def=DIR3.VERB[vv];let target=to;if(!target&&def.need==="to")target="focus";
   if(vv==="summon"&&!to)return;
   const b={who:who==="hero"?null:who,v:vv,to:target,a:{},par:0,gap:0};if(inst!=null&&vv==="cover")b.a.with=ref(toks[inst],[]);if(vv==="summon"){b.who=null;b.to=to}
   if(vv==="say"){const s=String(text).slice(v.at+2).replace(/^[^\s]*\s*/,"").split(/[،,.!؟?؛;]/)[0].trim().slice(0,30);if(s)b.txt=s;else return}
   if(who==="all"){(o.people||[]).forEach((p,i)=>out.push({b:Object.assign({},b,{who:p,par:i?1:0}),at:v.at}));return}
   out.push({b,at:v.at})});
  // a named helper with nothing to do still comes to help (جبت الهليكوبتر)
  toks.forEach((t,i)=>{if(t.t!=="n"||taken.has(i)||t.hero||t.all)return;const r=ref(t,cast);if(cast.some(c=>c.name===r||c.k===r))return;
   if(!(t.cast||t.k&&ANIM(t.k)))return;if(out.some(x=>x.b.who===r||x.b.to===r))return;out.push({b:{who:null,v:"summon",to:r,a:{},par:0,gap:0},at:t.at})});
  out.sort((x,y)=>x.at-y.at);
  // the comedy beat: when the plan fails, the last thing done to the problem is the one that goes wrong
  if(o.good===false){for(let i=out.length-1;i>=0;i--){const b=out[i].b;if(b.to==="focus"||/^(spray|pour|fix|pull|push|lift|tie|plug|hold|freeze|throw|wash|crash)$/.test(b.v)){b.a.fail=1;break}}}
  return out.slice(0,o.max||18)}
 const personOf=w=>{w=w.replace(/^[وف]/,"").replace(/^(راح|ب|س)/,"");if(/نا$/.test(w)&&w.length>3)return"we";return/^ي/.test(w)?"3":/^ت/.test(w)?"t":/^[نا]/.test(w)?"1":/ت$/.test(w)?"t":"?"};
 const ref=(t,cast)=>t.hero?"hero":t.all?"all":t.k&&cast.some(c=>c.k===t.k)?t.k:t.cast||t.k;
 const script=list=>DIR3.text(list.map(x=>x.b));
 return{compile,script,FORM,SV}})();
