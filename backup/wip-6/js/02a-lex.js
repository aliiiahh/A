"use strict";
/* ===== LEX: how the game reads a plan =====
   A plan is free Saudi text, so the same thing arrives in many spellings: «بالمناديل» / «المناديل» / «منديل» / «كلينكس»,
   «الملعقه» / «ملعقة» / «معلقة», «ارميها» / «أرمي» / «برمي» / «رميته». Everything goes through one normaliser, then each
   word is tried with its prefixes (و ف ب ل ك ال لل س) and suffixes (ها ه هم ك ي ات ين…) peeled off, against:
   - the picked items: their own words, a synonym table, broken plurals, and one typo of slack for longer words;
   - ACTS: 55 actions, each with its present stem (أ/ي/ت/ن + stem are generated), its other forms and English words.
   Every action has a 3D base move (t: launch/attach/pull/jump/spray/spin) and its own flavour (k), which the stage acts out. */
const LEX=(()=>{
 const norm=x=>String(x||"").toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
  .replace(/[\u064B-\u0652\u0640\u0670]/g,"").replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/(.)\1{2,}/g,"$1");   // أرمييييه = ارميه
 // the words of a normalised text, with where each starts (so actions and items can be put in the order they were said)
 const words=low=>{const W=[],re=/[a-z0-9\u0621-\u064a]+/g;let m;while((m=re.exec(low)))W.push({w:m[0],at:m.index});return W};
 const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
 // a word with its prefixes peeled: وبالمناديل -> بالمناديل, المناديل, مناديل ; للبيت -> بيت
 function peel(w,verb){const out=new Set([w]);let s=[w];
  const step=(re,min)=>{const n=[];s.forEach(x=>{const y=x.replace(re,"");if(y!==x&&y.length>=min){out.add(y);n.push(y)}});s=s.concat(n)};
  step(/^[وف]/,2);if(!verb)step(/^(?:بال|كال|فال|لل|ال)/,2);   // a verb never takes ال: «القطه» is a cat, not «قط» (throw)
  if(verb){s=s.filter(x=>!/^بال/.test(x));step(/^(?:ب|راح)/,2);step(/^س/,3)}else step(/^[بلك]/,3);
  const suf=verb?/(?:وها|وهم|وه|ون|ين|وا|ها|هم|هن|كم|نا|ني|ه|ك|و)$/:/(?:ات|ين|ون|هم|ها|كم|نا|ه|ي|ك)$/;[...out].forEach(x=>{const y=x.replace(suf,"");if(y!==x&&y.length>=2)out.add(y);
   // «سحبناها، ربطناه، يسحبونها»: whoever does it, and then what it is done to
   if(verb){const o=x.replace(/(?:ها|هم|هن|كم|ني|ه|ك)$/,"");if(o!==x){if(/..و$/.test(o))out.add(o);const z=o.replace(/(?:نا|ون|ين|وا|و)$/,"");if(z!==o&&z.length>=3)out.add(z)}}});
  return out}
 /* ---- the items ----
    A name is found as a RUN of words: «يد ألعاب» is in «ويد الالعاب», «بيد الألعاب» and «يد حق الألعاب», although «يد» and «ألعاب»
    alone are far too common to count. Every written word is opened into all the words it can stand for: و/ف in front, the article
    (ال بال وال لل كال فال), ب/ل/ك, possessive and plural endings, «شنطتي» -> شنطه, «غطاء» -> غطا, ظ = ض. A long word may carry one typo
    («السنودويتش» = سندويتش). One distinctive word of the name is enough («بالمناديل» = علبة مناديل); synonyms count as the name. */
 const SYN=[["مناديل","منديل","كلينكس","فاين","محارم","مناديل ورق","tissue","tissues","kleenex"],["ماء","مويه","موي","مويا","ماي","مياه","مايه","water"],
  ["جوال","تلفون","تليفون","موبايل","هاتف","ايفون","سامسونج","جوالات","phone","cellphone","mobile","iphone"],
  ["شراب","جورب","جوارب","شرابات","sock","socks"],["حذاء","جزمه","كندره","نعال","جوتي","شوز","حذا","shoe","shoes"],["ملعقه","ملاعق","معلقه","ملعقات","spoon"],["دلو","سطل","جردل","دلاء","bucket"],["حبل","حبال","حبله","rope"],
  ["لزق","لاصق","سلوتيب","تيب","شطرطون","شطرطن","سيلوتيب","لزقه","tape","ducttape"],["مظله","شمسيه","مظلات","umbrella"],["مروحه","مهفه","مراوح","مهفات","fan"],["ثلج","ايس","ice"],["ملفات","ملف","اوراق","ورق","ورقه","files","papers"],
  ["خيط","صوف","خيوط","yarn"],["قميص","تيشيرت","بلوزه","shirt","tshirt"],["كرك","شاي","شاهي","karak","tea"],["تمر","تمور","تمرات","تمره","dates"],["طوبه","طابوقه","طابوق","بلك","بلكه","حجر","brick","stone"],["علكه","لبان","علك","gum"],
  ["عدسه","مكبره","عدسات","lens"],["دبدوب","دبدوبه","teddy"],["طبله","طبل","طبول","drum"],["مقلاه","طاوه","مقالي","pan"],["فرشاه","فرشه","فرش","brush"],["صبار","صباره","cactus"],["عسل","honey"],["عصا","عصاه","عصايه","stick","wand"],
  ["بالونه","بالون","نفاخه","بلونه","بلون","balloon"],["ريال","فلوس","فلس","coin","riyal"],["مغناطيس","مغنطيس","مقناطيس","magnet"],["منبه","ساعه منبه","منبهات","alarm"],["قفاز","قفازات","جوانتي","glove","gloves"],["بصله","بصل","onion"],
  ["مصاصه","شفاط","مضخه","سيفون","سباكه","مصاصه حمام","plunger"],["رايه","علم","بيرق","flag"],["كتاب","كتب","book"],["فانوس","فوانيس","lantern"],
  ["يد بلايستيشن","يد بلاستيشن","يد العاب","يد اللعب","يد سوني","يد التحكم","عصا التحكم","عصا العاب","يد اكس بوكس","يد بلاي","يد كمبيوتر","بلايستيشن","بلاستيشن","سوني","جويستك","جوستيك","جوي ستك","دراعه","ذراع تحكم","كنترولر","قيم باد","controller","gamepad","joystick","joypad"],
  ["بيضه","بيض","egg"],["مرايه","مراه","مرايا","مرآه","mirror"],["سلم","درج","سلالم","ladder"],["بوق","زماره","هرن","بواق","horn"],["منشفه","فوطه","بشكير","مناشف","خاوليه","فوط","towel"],["بطانيه","لحاف","بطانيات","فروه","blanket"],
  ["طفايه","طفايه حريق","طفايات"],["كشاف","ليت","فلاش","اضاءه","كشافات","torch","flashlight"],["مفتاح","مفاتيح","key"],["مطرقه","شاكوش","مطارق","hammer"],["مفك","درنفيس","مفكات"],["كرتون","كرتونه","كراتين","box","carton"],
  ["قماش","خرقه","خرق","قماشه"],["اسفنج","اسفنجه","سفنج"],["ممسحه","مساحه","مماسح","مقشه"],["رمل","تراب","رملي","sand"],["خرطوم","هوز"],["جاك","رافعه","عفريته","jack"],["كرسي","كراسي","chair"],
  ["سجاده","زوليه","سجاد"],["غطا","غطاء","غطاه","lid"],["شنطه","حقيبه","شنط","bag","briefcase"],["منفاخ","منافيخ","pump"],["وساده","مخده","مخدات","pillow"],["صحن","صحون","plate"],["كوب","كاس","فنجان","كاسه","cup","mug"],
  ["مكنسه","مكانس","broom"],["زيت","زيوت","oil"],["كيس","اكياس","كيسه"],["سلك","اسلاك"],["لوح","الواح","خشبه","خشب","plank"],["سمكه","سمك","fish"],["عظمه","عظم","bone"],["قناع","ماسك","mask"],["مضرب","مضارب","bat"],["مسطره","مساطر","ruler"],
  ["شماغ","غتره","شماغات","shmagh"],["كبسه","رز","عيش","rice","kabsa"],["سي دي","سيدي","سيديات","cd"],["ريموت","ريموتات","remote"],["صابون","صابونه"],["كمامه","كمامات"],
  ["سندويتش","سندويش","ساندويتش","ساندويش","سندوتش","ساندوتش","سندويتشه","سندويشه","sandwich"],["خبز","صامولي","تميس","bread"],["مذربورد","مازربورد","ماذربورد","بورده","لوحه الكترونيه","motherboard"],
  ["مفتاح ربط","سبانه","سبانا","مفتاح انجليزي","wrench"],["مفتاح انابيب","مفتاح بايب"],["شاحن","شواحن","charger"],["شمعه","شموع","candle"],["مسمار","مسامير","nail"],["وتد","اوتاد","peg"],["كماشه","زرديه","pliers"],["حطب","حطبه","wood"],
  ["فحم","فحمه","charcoal"],["بوصله","compass"],["موقد","دافور","stove"],["فرن","افران","oven"],["سكر","sugar"],["هيل","cardamom"],["منظف","منظفات","كلوركس","cleaner"],["سكين","سكاكين","knife"],["كريمه","cream"],["حليب","لبن","milk"],
  ["قطن","cotton"],["زميل","colleague"],["ناقه","جمل","بعير","حاشي","camel"],["لمبه","لمبات","bulb"],["نظاره","نظارات","glasses"],["عطر","عطور","perfume"],["مبخره","مباخر","بخور","bakhoor"],["دله","دلال","dallah"],
  ["زهره","ورده","ورد","flower"],["كوره","كره","ball"],["نوكيا","nokia"],["جرايد","جريده","newspaper"],["قهوه","coffee"],["قاروره","قزازه","bottle"]].map(g=>g.map(norm));
 const STOP=new Set(["علبه","كيس","قطعه","كبير","كبيره","صغير","صغيره","احتياطي","بلاستيك","بدون","مع","من","في","على","لحاله","قديم","قديمه","جديد","جديده","حق","نص","كيف","تكسب",
  "اصدقاء","الاصدقاء","مكسور","مكسوره","باردة","بارده","ضخم","ضخمه","قوي","قويه","مثقوب","ممضوغه","سحريه","سكري","سدر","يرن","مسلوقه","مهرج","استسلام","رمضان","مكبره","العاب","حريق","يد",
  "ملاكمه","مطبخ","ربط","انابيب","الكترونيه","بطاريه","the","of","and","with","pack","piece","big","small","old","new","spare","some","bit","a","an"].map(norm));
 const FILL=new Set(["من","في","على","مع","حق","حقت","تبع","مال","او"].map(norm));   // never part of a name: «كيس من الثلج» = كيس ثلج
 const GAP=new Set(["حق","حقت","حقه","حقها","حقي","حقنا","تبع","تبعت","تبعه","تبعي","مال","مالت","من","حقة","of","the"].map(norm));   // may sit inside a name: «يد حق الألعاب»
 const fold=w=>w.replace(/ظ/g,"ض");
 const formCache=new Map();
 // every dictionary word a written word can stand for
 function forms(w){let out=formCache.get(w);if(out)return out;out=new Set();const add=x=>{if(x&&x.length>=2)out.add(fold(x))};
  if(/^[a-z0-9]+$/.test(w)){[w,w.replace(/(?:es|s)$/,""),w.replace(/ies$/,"y")].forEach(add)}
  else{let s=[w];if(/^[وف]./.test(w)&&w.length>=3)s.push(w.slice(1));
   const pre=[];s.forEach(x=>{let m=x.match(/^(?:بال|كال|فال|وال|لل|ال)(..+)$/);if(m)pre.push(m[1]);m=x.match(/^[بلك](..+)$/);if(m)pre.push(m[1])});s=s.concat(pre);
   s.forEach(x=>{add(x);const t=x.match(/^(..+)ت(?:ي|ه|ها|هم|هن|ك|كم|نا)$/);if(t)add(t[1]+"ه");   // شنطتي -> شنطه
    const y=x.replace(/(?:ات|ين|ون|هم|ها|هن|كم|نا|ه|ي|ك)$/,"");if(y!==x&&y.length>=3)add(y);
    if(/اء$/.test(x)&&x.length>=4)add(x.slice(0,-1))})}
  if(formCache.size>5000)formCache.clear();formCache.set(w,out);return out}
 // one typo of slack: only when one of the words is long («لباب» is not «لبان»), never on the first letter
 const near=(a,b)=>a===b||a[0]===b[0]&&Math.min(a.length,b.length)>=4&&Math.max(a.length,b.length)>=5&&lev(a,b)<=(Math.min(a.length,b.length)>=7?2:1);
 // do two written words meet? the same reading (at least `min` letters long), or two long readings one typo apart
 function meet(A,B,min){for(const a of A)if(a.length>=min&&B.has(a))return true;for(const a of A){if(a.length<4)continue;for(const b of B)if(near(a,b))return true}return false}
 const exact=(A,B,min)=>{for(const a of A)if(a.length>=min&&B.has(a))return true;return false};
 const tokCache=new Map();
 function toks(low){let T=tokCache.get(low);if(T)return T;T=words(low).map(({w,at})=>({w,at,f:forms(w)}));if(tokCache.size>80)tokCache.clear();tokCache.set(low,T);return T}
 const keyCache=new Map();
 // the word runs that name an item: the whole name, each distinctive word alone, and every synonym of either
 function keys(name){if(keyCache.has(name))return keyCache.get(name);
  const n=norm(name),ws=words(n).map(x=>x.w).filter(w=>!/^\d+$/.test(w)&&!FILL.has(w)),pats=[],seen=new Set();
  const weak=w=>w.length<3||[...forms(w)].some(x=>STOP.has(x));
  const add=(m,force)=>{const k=m.join(" ");if(!m.length||seen.has(k))return;if(m.length===1&&!force&&weak(m[0]))return;seen.add(k);const P=m.map(forms);P.min=m.length>1||m[0].length<3?2:3;pats.push(P)};
  if(ws.length>1)add(ws);
  const heads=ws.filter(w=>!weak(w));heads.forEach(w=>add([w]));if(ws.length===1)add(ws,true);
  const seq=m=>{for(let i=0;i+m.length<=ws.length;i++)if(m.every((t,j)=>exact(forms(t),forms(ws[i+j]),2)))return true;return false};
  SYN.forEach(g=>{const G=g.map(s=>words(s).map(x=>x.w));
   if(G.some(m=>m.length>1?seq(m):heads.some(h=>exact(forms(h),forms(m[0]),3))||ws.length===1&&exact(forms(ws[0]),forms(m[0]),2)))G.forEach(m=>add(m))});
  const K={pats,words:new Set(heads)};keyCache.set(name,K);return K}
 // where (if anywhere) the plan names this item: -1 when it does not. The earliest place, so items line up in the order said.
 function itemAt(text,name,low){low=low||norm(text);const T=toks(low),K=keys(name);let best=-1;
  for(const P of K.pats)for(let i=0;i<T.length;i++){if(best>=0&&T[i].at>=best)break;if(!meet(T[i].f,P[0],P.min))continue;
   let j=i,ok=true;
   for(let q=1;q<P.length&&ok;q++){if(j+1<T.length&&meet(T[j+1].f,P[q],2)){j++;continue}
    if(j+2<T.length&&GAP.has(T[j+1].w)&&meet(T[j+2].f,P[q],2)){j+=2;continue}ok=false}
   if(ok){best=T[i].at;break}}
  return best}
 /* ---- the actions ----  k: id · t: the 3D base move · e: emoji · l: chip label · p: present stems (ا/ي/ت/ن are added) · x: other forms · en: English · w: the pop word in 3D */
 const A=(k,t,e,l,p,x,en,w)=>({k,t,e,l,p:p?p.split(" "):[],x:x?x.split(" "):[],en:en?en.split(" "):[],w:w.split("|")});
 const ACTS=[
  A("throw","launch","🎯","ترمي","رمي قط حذف","ارم ارمي رميت رمينا رماها رمي رميه رمى قط قطيت قطها اقط حذف احذف حذفت حذفها طير طيرت","throw toss fling chuck lob hurl","خذها!|طيّر!"),
  A("hit","launch","👊","تضرب","ضرب طق","اضرب ضربت ضربه ضربها ضرب طق طقيت اطق طقها لطم اكف","hit smack whack punch slap bonk strike beat","طااخ!|كفّ!"),
  A("kick","launch","🦶","ترفس","رفس ركل شوت","ارفس رفست اركل ركلت ركله شوت شوت اشوت شوتت ادعس دعس دعست","kick boot punt stomp","شوووت!|رفسة!"),
  A("smash","launch","💥","تكسّر","كسر حطم دمر","اكسر كسرت تكسير كسرها حطم حطمت تحطيم دمر دمرت تدمير","smash break shatter wreck crush destroy","تكسّر!|كراش!"),
  A("shoot","launch","🏹","تطلق","طلق صوب قذف نشن","اطلق اطلقت صوب صوبت قذف اقذف قذفت نشن نشنت انشن","shoot launch aim snipe","بيووو!|نشّن!"),
  A("roll","launch","🎳","تدحرج","دحرج","دحرج دحرجت دحرجه","roll bowl","دحرجة!"),
  A("tape","attach","🩹","تلزق","لزق لصق شطرطن","الزق الصق لزقت لصقت لزقها لصقها لزق لصق تلزيق","tape glue stick","زززق!|لزّق!"),
  A("tie","attach","🪢","تربط","ربط عقد","اربط ربطت ربطها ربط اعقد عقدت","tie knot bind strap lash","اربط!|عقدة!"),
  A("cover","attach","🛡️","تغطّي","غطي","غط غطي غطيت غطها غطيها تغطيه","cover blanket smother","غطّيناها!"),
  A("plug","attach","⛔","تسدّ","سد","سد سديت سدها اسد سدينا","plug block seal clog","سدّيناها!"),
  A("insert","attach","📥","تدخّل","دخل","ادخل دخلت دخلها ادخال ادخاله دخل","insert stuff","دخلت!|بلوب!"),
  A("hang","attach","🪝","تعلّق","علق","علق علقت علقها تعليق","hang hook","علّقناها!"),
  A("repair","attach","🔧","تصلّح","صلح ركب صين","صلح صلحت صلحها تصليح ركب ركبت ركبها تركيب صين صينت صيانه","fix repair patch mend install","صلّحناها!|تك تك!"),
  A("hold","attach","✊","تمسك","مسك ثبت ضغط","امسك مسكت مسكها اثبت ثبت ثبتها تثبيت اضغط ضغطت اكبس كبست","hold grab press catch pin","امسك!|ثبّت!"),
  A("wrap","attach","🎁","تغلّف","غلف لفلف طوق","غلف غلفت تغليف لفلف لفلفت طوق","wrap","غلّفناها!"),
  A("hammer","attach","🔨","تدق","دق طرق سمر","دق دقيت ادق دقها طرق اطرق طرقت سمر سمرت","hammer nail knock","دق دق!|طق طق!"),
  A("close","attach","🔒","تسكّر","سكر قفل","سكر سكرت اسكر سكرها قفل قفلت اقفل قفلها","close lock shut","سكّرناها!"),
  A("bury","attach","⛏","تدفن","دفن","ادفن دفنت دفنها","bury","دفنّاها!"),
  A("put","attach","📦","تحط","حط","حط حطيت حطها حطه حطينا حطيناها","put place set","حطّيناها!"),
  A("give","attach","🤲","تعطي","عطي","اعط اعطي عطيت اعطيه عطه اكله اوكله","give feed offer","تفضّل!"),
  A("pull","pull","🪢","تسحب","سحب جر شد","اسحب سحبت سحبها جر اجر جريت جرها شد اشد شديت شدها","pull drag tug yank haul tow","هيييلا!|شدّ!"),
  A("push","pull","🫸","تدف","دف دفع زق","دف ادف دفيت دفها ادفع دفعت دفعها زق ازق زقيت زقها","push shove nudge","دفّة!|يلا!"),
  A("lift","pull","🏋️","ترفع","رفع شيل","ارفع رفعت رفعها شيل اشيل شلت شيلها شالها","lift raise carry pick","هوووب!|ارفع!"),
  A("remove","pull","📤","تطلّع","طلع خرج","طلع طلعت طلعها اطلع اخرج خرجت اخرجها","remove extract","طلعت!"),
  A("open","pull","🚪","تفتح","فتح فك","افتح فتحت فتحها فك فكيت فكها","open unlock untie","انفتحت!"),
  A("sweep","pull","🧹","تكنس","كنس","اكنس كنست كنسها","sweep","كنس كنس!"),
  A("dig","pull","🪣","تحفر","حفر","احفر حفرت حفرها","dig shovel","حفر حفر!"),
  A("jump","jump","🦘","تنطّ","نط قفز","نط انط نطيت اقفز قفزت نطه","jump hop leap bounce","هوب!|نطّة!"),
  A("run","jump","🏃","تركض","ركض شرد هرب","اركض ركضت اشرد شردت اهرب هربت ركض","run escape flee dash sprint","يا فكّة!|شرود!"),
  A("climb","jump","🪜","تتسلّق","تسلق","تسلق اتسلق تسلقت","climb","تسلّق!"),
  A("dance","jump","🕺","ترقص","رقص دبك","ارقص رقصت رقص ادبك دبكت دبكه","dance","يا سلام!|رقصة!"),
  A("hide","jump","🙈","تتخبّى","تخبي تخبا","اختبي اختبيت تخبيت تخبيت اتخبى","hide","وين راح؟"),
  A("scare","jump","😱","تخوّف","خوف خرع","خوف خوفت خرع خرعت","scare spook frighten","بخ!|فززززع!"),
  A("spray","spray","💦","ترش","رش بخ","رش رشيت ارش رشها بخ بخيت ابخ رشه","spray squirt mist sprinkle hose","فششش!|رشّة!"),
  A("pour","spray","🫗","تصب","صب كب سكب دلق","صب صبيت اصب صبها كب كبيت اكب كبها اسكب سكبت دلق ادلق دلقت","pour dump spill","شلّخ!|بلق بلق!"),
  A("extinguish","spray","🧯","تطفي","طفي","طف اطف اطفي طفيت طفها اطفاء","extinguish douse","انطفت!|ششش!"),
  A("dry","spray","🧽","تنشّف","نشف مسح","نشف نشفت نشفها امسح مسحت مسحها","dry wipe mop dab","نشّفناها!"),
  A("wash","spray","🫧","تغسل","غسل نظف","اغسل غسلت غسلها نظف نظفت نظفها تنظيف","wash clean rinse scrub","بلبلة!|نظيف!"),
  A("cool","spray","❄️","تبرّد","برد ثلج","برد بردت بردها ثلج ثلجت تبريد","cool freeze chill ice","برّدت!|تشششش!"),
  A("blow","spray","🌬️","تنفخ","نفخ هوي","انفخ نفخت نفخها هوي هويت تهويه","blow","فووووو!"),
  A("suck","spray","🌪️","تشفط","شفط","اشفط شفطت شفطها","suck vacuum","شفط!|سلللورب!"),
  A("paint","spray","🎨","تدهن","دهن لون صبغ","ادهن دهنت دهنها لون لونت اصبغ صبغت","paint color colour coat","دهان!"),
  A("squeeze","spray","🍋","تعصر","عصر","اعصر عصرت عصرها","squeeze wring","اعصر!"),
  A("fill","spray","🫗","تعبّي","عبي ملي","عب عبي عبيت عبها املي ملي","fill refill","عبّيناها!"),
  A("spin","spin","🌀","تدوّر","دور لف","دور دورت دورها لف لفيت الف لفها","spin turn twirl rotate swing","ووووش!|دوّر!"),
  A("switch","spin","💡","تشغّل","شغل نور ولع","شغل شغلت شغلها نور نورت ولع ولعت ولعها","switch light ignite start","تشغيل!|نوّرت!"),
  A("unplug","spin","🔌","تفصل","فصل","افصل فصلت فصلها","unplug disconnect","فصلنا!"),
  A("shake","spin","🎲","تهز","هز خض حرك","هز هزيت هزها خض خضيت حرك حركت حركها","shake jiggle wiggle","هززز!"),
  A("heat","spin","🔥","تسخّن","سخن دفي","سخن سخنت سخنها دفي دفيت","heat warm","سخّنّاها!"),
  A("cut","spin","✂️","تقص","قص قطع نشر","قص قصيت اقص قصها قطع قطعت قطعها نشر","cut saw slice chop","قص قص!|تشك!"),
  A("mix","spin","🥄","تخلط","خلط","اخلط خلطت خلطها","mix stir","خلطة!"),
  A("call","spin","📞","تتصل","تصل كلم","اتصل اتصلت كلم كلمت اكلم","call phone ring dial","ألو؟!"),
  A("shout","spin","📢","تصرخ","صرخ صيح ناد","اصرخ صرخت صيح صيحت نادي ناديت ناد","shout yell scream","يا ناااس!"),
  A("sing","spin","🎵","تغنّي","غني طبل زمر","غن غنيت طبل طبلت زمر زمرت","sing drum honk","🎵 لا لا!|دم دم!"),
  A("pray","spin","🙏","تدعي","دعي توكل","ادعي دعيت توكل اتوكل توكلت","pray","يا رب!"),
  A("eat","jump","😋","تاكل","اكل","اكلت اكلها اكلناها اكلوا كلوا التهم التهمت التهمها","eat munch bite chew devour","يمّي!|هام هام!"),
  A("drink","jump","🥤","تشرب","شرب","شربت شربها شربه اشربها","drink sip gulp","قلب قلب!|آآه!"),
  A("play","spin","🎮","تلعب","لعب","لعبت لعبنا لعبها","play gaming","قيم أون!|لعبة!"),
  A("use","attach","🛠️","تستعمل","ستعمل ستخدم","استعمل استعملت استعملها استعمال استخدم استخدمت استخدمها استخدام بواسطه واسطه","use using utilize","شغل معلّمين!"),
  A("wear","jump","👕","تلبس","لبس","لبست لبسها البسها","wear","كشخة!"),
  A("read","spin","📖","تقرا","قرا","قريت قراها اقراها قراءه","read","اقرا!"),
  A("film","spin","📸","تصوّر","صور","صورت صورها تصوير","film photo record selfie","كليك!|تصوير!"),
  A("distract","jump","🤹","تلهّي","","لهيت لهيه لهيها الهيه الهيها تلهيه يلهيه الهاء شتت شتته اشتت يشتت","distract","هيه! هنا!"),
  A("sit","jump","🪑","تجلس","جلس قعد","جلست جلسنا قعدت قعدنا","sit","جلسة!"),
  A("sleep","jump","😴","تنام","نام","نمت نمنا","sleep nap","خخخخ…"),
  A("cook","spin","🍳","تطبخ","طبخ","طبخت طبخها","cook fry bake","تششش!"),
  A("rise","jump","⏫","ترتفع","رتفع صعد","ارتفاع الارتفاع ارتفعت ارتفعنا صعدت صعدنا","rise ascend","فوووق!")];
 /* how the HERO acts each action out in 3D (m): proj = the item flies (throw/shoot/roll), kick = he kicks it, melee = he walks up and
    works on the problem with the item in his hand, place = he presses the item onto it, drag = he pushes/lifts it, body = his own body
    does it (dance, jump, pray, shout…), stream = a jet from the item, orbit = the item whirls. p: his pose while doing it. */
 const HOW={throw:["proj"],shoot:["proj","point"],roll:["proj","put"],kick:["kick","kick"],hit:["melee","hit"],smash:["melee","hit"],hammer:["melee","hammer"],repair:["melee","hammer"],
  cut:["melee","cut"],mix:["melee","stir"],shake:["melee","shake"],heat:["melee","give"],dry:["melee","wipe"],wash:["melee","wipe"],squeeze:["melee","squeeze"],switch:["melee","press"],unplug:["melee","press"],
  dig:["melee","dig"],sweep:["melee","sweep"],tape:["place","reach"],tie:["place","tie"],cover:["place","put"],plug:["place","push"],insert:["place","push"],hang:["place","lift"],hold:["place","push"],
  wrap:["place","tie"],close:["place","push"],bury:["place","dig"],put:["place","put"],give:["place","give"],pull:["drag","pull"],push:["drag","push"],lift:["drag","lift"],remove:["drag","pull"],open:["drag","pull"],
  jump:["body","hop"],run:["body","run"],climb:["body","climb"],dance:["body","dance"],hide:["body","hide"],scare:["body","scare"],call:["body","phone"],shout:["body","shout"],sing:["body","sing"],pray:["body","pray"],
  spray:["stream","spray"],pour:["stream","pour"],extinguish:["stream","spray"],cool:["stream","spray"],blow:["stream","shout"],suck:["stream","spray"],paint:["stream","spray"],fill:["stream","pour"],spin:["orbit","spin"],
  eat:["body","eat"],drink:["body","eat"],play:["body","press"],use:["melee","give"],wear:["body","put"],read:["body","phone"],film:["body","film"],distract:["body","wave"],sit:["body","sit"],sleep:["body","sleep"],cook:["melee","stir"],rise:["body","climb"]};
 ACTS.forEach(a=>{const h=HOW[a.k]||["proj"];a.m=h[0];a.pose=h[1]||null});
 const byK={},FORM=new Map(),EN=new Map();ACTS.forEach(a=>{byK[a.k]=a;const put=f=>{f=norm(f);if(f.length>=2&&!FORM.has(f))FORM.set(f,a)};
  a.p.forEach(s=>{s=norm(s);put(s);["ا","ي","ت"].concat(/^(قط|طق)$/.test(s)?[]:["ن"]).forEach(q=>put(q+s));if(/..ي$/.test(s)){const b=s.slice(0,-1);[b+"و","ي"+b+"ون","ي"+b+"و"].forEach(put)}   // (نحط، نجر; رموها، يرمونها. «نقط، نطق» are words of their own)
   put(s+"ت");put(s+"ي");if(s.length>2)put("ا"+s+"ي")});a.x.forEach(f=>{put(f);f=norm(f);if(/^[\u0621-\u064a]{2,}ت$/.test(f))put(f.slice(0,-1)+"نا")});a.en.forEach(w=>EN.set(w,a))});   // (شلت، شلنا)
 const enStem=w=>[w,w.replace(/(?:ing|ed|es|s)$/,""),w.replace(/(?:ing|ed)$/,"e"),w.replace(/(.)\1(?:ing|ed)$/,"$1")];
 const LONG=[...FORM.keys()].filter(f=>f.length>=6);   // one typo of slack only for long words: «عليها» is not «علقها»
 // little words that look like a verb once peeled (عليها -> علي, لين, بعد…): never an action
 const STOPV=new Set(["علي","عليه","عليها","عليهم","فيه","فيها","منه","منها","معه","معها","عنه","عنها","لين","بعد","بعدين","عشان","هذا","هذي","كذا","كل","كله","كلها","شوي","زين","طيب","بس","يعني","مره","ثم","اذا","لو","وش","ليش","هنا","هناك","حيل","مافي","يوم","الحين","الى","الي","اللي","عصري","عصريه","فزعه","فزعتك","فزعتي"].map(norm));
 const FOOD=["سندويتش","سندويش","ساندويتش","برجر","همبرجر","شاورما","بيتزا","كبسه","رز","عيش","تمر","تمره","تمور","خبز","بيض","بيضه","عسل","موز","موزه","تفاح","تفاحه","برتقال","كيك","كيكه","بسكويت",
  "شوكولاته","شوكولا","حلاوه","حلا","لقمه","اكل","وجبه","عشا","غدا","فطور","سمك","سمكه","دجاج","لحم","بصل","بصله","فول","جبن","لبنه","كريمه","حلوى","حلويات","مكسرات","فصفص","شيبس","بطاطس","سلطه","تميس","صامولي","كعك","علكه","صبار"].map(norm);
 // the actions a plan says, in the order it says them (one entry per action word)
 function acts(text,low){low=low||norm(text);const out=[];
  for(const {w,at} of words(low)){let a=null;
   if(/^[a-z]+$/.test(w)){for(const s of enStem(w))if(EN.has(s)){a=EN.get(s);break}}
   else if(!STOPV.has(w)){for(const v of peel(w,true))if(FORM.has(v)){a=FORM.get(v);break}
    if(!a&&w.length>=6)for(const v of peel(w,true)){if(v.length<6)continue;const f=LONG.find(f=>f[0]===v[0]&&lev(v,f)<=1);if(f){a=FORM.get(f);break}}}
   // «دقيت على الباب» knocks, «دقيت على الشرطة» rings them up
   if(a&&a.k==="hammer"&&/^[وف]?[ايتن]?دق/.test(w)&&typeof WHO!=="undefined"){const L=words(low),i=L.findIndex(q=>q.at===at);if(L[i+1]&&/^(علي|لل?.*)$/.test(L[i+1].w)){const j=L[i+1].w==="علي"?i+2:i+1,q=L[j]&&WHO.noun(L,j,true);if(q&&(q.c||q.k&&WHO.KIN[q.k]&&WHO.KIN[q.k][1]!=="car"))a=byK.call}}
   if(!a&&/^[وف]?كل$/.test(w)){const nx=words(low).find(q=>q.at>at);if(nx&&FOOD.some(f=>meet(forms(nx.w),forms(f),2)))a=byK.eat}   // «وكل السندويتش» = eat it; «كل الناس» = everyone
   if(a)out.push({k:a.k,t:a.t,a,at})}
  if(/turn on|switch on|light up/.test(low)){const at=low.search(/turn on|switch on|light up/);for(let i=out.length;i--;)if(out[i].at===at)out.splice(i,1);out.push({k:"switch",t:"spin",a:byK.switch,at})}
  const off=low.search(/turn off|switch off|put out/);if(off>=0){for(let i=out.length;i--;)if(out[i].at===off)out.splice(i,1);const a=byK[/put out/.test(low)?"extinguish":"unplug"];out.push({k:a.k,t:a.t,a,at:off})}
  return out.sort((x,y)=>x.at-y.at)}
 // where the plan names a picked item: its Arabic name, or (playing in English) the English name the player sees
 function item(text,it,low){low=low||norm(text);const n=it&&(it.n||it.label);if(!n)return-1;let at=itemAt(text,n,low);
  // «مسكت اليد ولعبت»: when he picked the gamepad, a bare «اليد» is the gamepad («يدي» is still his hand)
  if(at<0&&/^يد (العاب|بلايستيشن|سوني)/.test(norm(n))){const q=words(low).find(q=>/^[وف]?(?:ب?ال|لل)يد$/.test(q.w));if(q)at=q.at}
  if(at<0&&typeof I18N!=="undefined"&&I18N.en()){const e=String(I18N.tr(n)||"");if(e&&e!==n)at=itemAt(text,e,low)}return at}
 /* what a player means when they name an item and no verb: its natural use. A phone calls, a sandwich is eaten, a controller is
    played, a rope ties, water is poured. Nothing is ever thrown unless the plan says so. First list that names the item wins. */
 const AFF=[["switch","كشاف فانوس لمبه شمعه منبه ريموت"],["call","جوال نوكيا تلفون موبايل هاتف زميل"],["play","بلايستيشن جويستك العاب سيدي كوره كره"],
  ["eat","سندويتش خبز تمر كبسه رز بيضه بصله عسل علكه"],["drink","كرك شاي قهوه حليب"],["extinguish","طفايه"],["pour","ماء قاروره دلو زيت رمل دله كوب فنجان"],
  ["tie","حبل خيط كبه سلك"],["tape","لزق شريط لاصق"],["cover","مظله بطانيه منشفه غطاء غطا كرتون كيس جرايد قماش شماغ ورقه"],["blow","مروحه منفاخ بالونه بالون"],
  ["hammer","مطرقه شاكوش مسمار وتد"],["repair","مفتاح ربط مفك كماشه انابيب مذربورد لوحه شاحن"],["sweep","مكنسه ممسحه"],["suck","مصاصه سباكه شفاط"],
  ["dry","مناديل قطن اسفنج فرشاه"],["cool","ثلج"],["pull","مغناطيس"],["lift","جاك رافعه لوح"],["climb","سلم كرسي"],["wear","حذاء جورب شراب قفاز جوانتي قناع كمامه نظاره قميص"],
  ["sing","طبله بوق"],["spin","سحريه"],["hit","مضرب عصا مسطره"],["read","كتاب ملف ملفات بوصله"],["spray","عطر مبخره منظف"],["give","دبدوب دميه جمل ناقه ريال سمكه عظمه زهره"],
  ["mix","ملعقه سكر هيل كريمه"],["cut","سكين"],["cook","مقلاه موقد فرن"],["open","مفتاح"],["shake","رايه"],["put","طوبه حجر حطب فحم صبار صحن مرايه مراه عدسه وساده مخده شنطه"]]
  .map(([k,w])=>[k,w.split(" ").map(x=>fold(norm(x)))]);
 function afford(it){const n=typeof it==="string"?it:it&&(it.n||it.label)||"",low=norm(n),T=toks(low);if(/(^| )سي ?دي( |$)|\bcd\b/.test(low))return"play";
  for(const [k,ws] of AFF)if(T.some(t=>ws.some(w=>t.f.has(w))))return k;return"use"}
 // the actions, once each, in the order said: the verdict card and the live «اللعبة فاهمة» box show these
 const uniq=(text,low)=>{const seen=new Set();return acts(text,low).filter(x=>!seen.has(x.k)&&seen.add(x.k)).map(x=>x.k)};
 const chip=k=>byK[k]?byK[k].e+" "+byK[k].l:"";
 return{norm,words,peel,lev,forms,itemAt,item,keys,acts,uniq,chip,afford,ACTS,byK}})();
