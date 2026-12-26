"use strict";
/* ===== LEX: how the game reads a plan =====
   A plan is free Saudi text, so the same thing arrives in many spellings: «بالمناديل» / «المناديل» / «منديل» / «كلينكس»,
   «الملعقه» / «ملعقة» / «معلقة», «ارميها» / «أرمي» / «برمي» / «رميته». Everything goes through one normaliser, then each
   word is tried with its prefixes (و ف ب ل ك ال لل س) and suffixes (ها ه هم ك ي ات ين…) peeled off, against:
   - the picked items: their own words, a synonym table, broken plurals, and one typo of slack for longer words;
   - ACTS: 100-odd actions, each with its present stem (أ/ي/ت/ن + stem are generated), its other forms and English words.
   Every action has a 3D base move (t: launch/attach/pull/jump/spray/spin) and its own flavour (k), which the stage acts out. */
const LEX=(()=>{
 let ready=false;   // (the sentence rules, plain() below, need the whole table)
 const norm=x=>{const s=base(x);return ready&&/[\u0621-\u064a]\s+[\u0621-\u064a]/.test(s)?plain(s):s};
 const base=x=>String(x||"").toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/[ىی]/g,"ي").replace(/[ةہە]/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي").replace(/ک/g,"ك").replace(/گ/g,"ق").replace(/پ/g,"ب").replace(/ڤ/g,"ف")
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
  ["شماغ","غتره","شماغات","شال","طرحه","shmagh"],["كبسه","رز","عيش","rice","kabsa"],["سي دي","سيدي","سيديات","cd"],["ريموت","ريموتات","remote"],["صابون","صابونه"],["كمامه","كمامات"],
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
 const SUIT=/^[وف]?(?:ب|ال|بال)?بدل(?:ه|تي|تين)$/,PLACEW=/^[وف]?(?:ب|ل|في)?(?:مكان|بدال|محل|عوض)(?:ه|ها|هم|ي|ك|نا)?$/;   // («مكانها» is no «مكنسة»)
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
  const n=base(name),ws=words(n).map(x=>x.w).filter(w=>!/^\d+$/.test(w)&&!FILL.has(w)),pats=[],seen=new Set();
  const weak=w=>w.length<3||[...forms(w)].some(x=>STOP.has(x));
  const add=(m,force)=>{const k=m.join(" ");if(!m.length||seen.has(k))return;if(m.length===1&&!force&&weak(m[0]))return;seen.add(k);const P=m.map(forms);P.min=m.length>1||m[0].length<3?2:3;pats.push(P)};
  if(ws.length>1)add(ws);
  const heads=ws.filter(w=>!weak(w));heads.forEach(w=>add([w]));if(ws.length===1)add(ws,true);
  const seq=m=>{for(let i=0;i+m.length<=ws.length;i++)if(m.every((t,j)=>exact(forms(t),forms(ws[i+j]),2)))return true;return false};
  SYN.forEach(g=>{const G=g.map(s=>words(s).map(x=>x.w));
   if(G.some(m=>m.length>1?seq(m):heads.some(h=>exact(forms(h),forms(m[0]),3))||ws.length===1&&exact(forms(ws[0]),forms(m[0]),2)))G.forEach(m=>add(m))});
  const K={pats,words:new Set(heads)};keyCache.set(name,K);return K}
 // where (if anywhere) the plan names this item: -1 when it does not. The earliest place, so items line up in the order said.
 function itemAt(text,name,low){low=low||norm(text);const T=toks(low).filter((t,i,Q)=>!PLACEW.test(t.w)&&!(SUIT.test(t.w)&&(/^[وف]?(?:[اني]?لبس|[اني]?خيط|[اني]?كوي)/.test((Q[i-1]||{}).w||"")||/^(?:ال)?(?:فضا|فضاء|رايد|غوص|سباحه|رسميه|عرس|حريق|سوبر|سبايدر|باتمان|عسكريه|مهرج)/.test((Q[i+1]||{}).w||"")))),K=keys(name);let best=-1;
  for(const P of K.pats)for(let i=0;i<T.length;i++){if(best>=0&&T[i].at>=best)break;if(!meet(T[i].f,P[0],P.min))continue;
   let j=i,ok=true;
   for(let q=1;q<P.length&&ok;q++){if(j+1<T.length&&meet(T[j+1].f,P[q],2)){j++;continue}
    if(j+2<T.length&&GAP.has(T[j+1].w)&&meet(T[j+2].f,P[q],2)){j+=2;continue}ok=false}
   if(ok){best=T[i].at;break}}
  return best}
 /* ---- the actions ----  k: id · t: the 3D base move · e: emoji · l: chip label · p: present stems (ا/ي/ت/ن are added) · x: other forms · en: English · w: the pop word in 3D */
 //   a form ending in + is a stem as «I» and «we» say it, now and then: «ضحك+» = اضحك نضحك ضحكت ضحكنا (what somebody else does is read by WHO, 02b)
 const PLUS=f=>{if(!/\+$/.test(f))return[f];f=f.slice(0,-1);const q=f.length===2?f+"ي":f;return["ا"+f,"ن"+f,q+"ت",q+"نا"]};
 const A=(k,t,e,l,p,x,en,w)=>({k,t,e,l,p:p?p.split(" "):[],x:x?x.split(" ").flatMap(PLUS):[],en:en?en.split(" "):[],w:w.split("|")});
 const ACTS=[
  A("throw","launch","🎯","ترمي","رمي قط حذف","ارم ارمي رميت رمينا رماها رمي رميه رمى قط قطيت قطها اقط حذف احذف حذفت حذفها طير طيرت رجم+ زتيت زتينا","throw toss fling chuck lob hurl","خذها!|طيّر!"),
  A("hit","launch","👊","تضرب","ضرب طق","اضرب ضربت ضربه ضربها ضرب طق طقيت اطق طقها لطم اكف لكمت لكمنا صفع+ كفخ+ جلد+","hit smack whack punch slap bonk strike beat","طااخ!|كفّ!"),
  A("kick","launch","🦶","ترفس","رفس ركل شوت","ارفس رفست اركل ركلت ركله شوت شوت اشوت شوتت ادعس دعس دعست دست دسنا ادوس ندوس","kick boot punt stomp","شوووت!|رفسة!"),
  A("smash","launch","💥","تكسّر","كسر حطم دمر","اكسر كسرت تكسير كسرها حطم حطمت تحطيم دمر دمرت تدمير هدم+ فقع+ فرقع+","smash break shatter wreck crush destroy","تكسّر!|كراش!"),
  A("shoot","launch","🏹","تطلق","طلق صوب قذف نشن","اطلق اطلقت صوب صوبت قذف اقذف قذفت نشن نشنت انشن","shoot launch aim snipe","بيووو!|نشّن!"),
  A("roll","launch","🎳","تدحرج","دحرج","دحرج دحرجت دحرجه","roll bowl","دحرجة!"),
  A("tape","attach","🩹","تلزق","لزق لصق شطرطن","الزق الصق لزقت لصقت لزقها لصقها لزق لصق تلزيق","tape glue stick","زززق!|لزّق!"),
  A("tie","attach","🪢","تربط","ربط عقد","اربط ربطت ربطها ربط اعقد عقدت","tie knot bind strap lash","اربط!|عقدة!"),
  A("cover","attach","🛡️","تغطّي","غطي","غط غطي غطيت غطها غطيها تغطيه","cover blanket smother","غطّيناها!"),
  A("plug","attach","⛔","تسدّ","سد","سد سديت سدها اسد سدينا","plug block seal clog","سدّيناها!"),
  A("insert","attach","📥","تدخّل","دخل","ادخل دخلت دخلها ادخال ادخاله دخل","insert stuff","دخلت!|بلوب!"),
  A("hang","attach","🪝","تعلّق","علق","علق علقت علقها تعليق","hang hook","علّقناها!"),
  A("repair","attach","🔧","تصلّح","صلح ركب صين","صلح صلحت صلحها تصليح ركب ركبت ركبها تركيب صين صينت صيانه عدل+ ضبط+ زبط+ ظبط+","fix repair patch mend install","صلّحناها!|تك تك!"),
  A("hold","attach","✊","تمسك","مسك ثبت ضغط","امسك مسكت مسكها اثبت ثبت ثبتها تثبيت اضغط ضغطت اكبس كبست حبس+ سند+ قبضت قبضنا","hold grab press catch pin","امسك!|ثبّت!"),
  A("wrap","attach","🎁","تغلّف","غلف لفلف طوق","غلف غلفت تغليف لفلف لفلفت طوق","wrap","غلّفناها!"),
  A("hammer","attach","🔨","تدق","دق طرق سمر","دق دقيت ادق دقها طرق اطرق طرقت سمر سمرت","hammer nail knock","دق دق!|طق طق!"),
  A("close","attach","🔒","تسكّر","سكر قفل","سكر سكرت اسكر سكرها قفل قفلت اقفل قفلها","close lock shut","سكّرناها!"),
  A("bury","attach","⛏","تدفن","دفن","ادفن دفنت دفنها","bury","دفنّاها!"),
  A("put","attach","📦","تحط","حط","حط حطيت حطها حطه حطينا حطيناها رصيت رصينا فرش+ كوم+ زدت زدنا ازود نزود زودت زودنا ضفت اضفت اضفنا اضيف نضيف حجز+","put place set","حطّيناها!"),
  A("give","attach","🤲","تعطي","عطي","اعط اعطي عطيت اعطيه عطه اكله اوكله قدمت قدمنا اقدم نقدم وزع+ ضيفت ضيفنا اهديت اهدينا","give feed offer","تفضّل!"),
  A("pull","pull","🪢","تسحب","سحب جر شد","اسحب سحبت سحبها جر اجر جريت جرها شد اشد شديت شدها","pull drag tug yank haul tow","هيييلا!|شدّ!"),
  A("push","pull","🫸","تدف","دف دفع زق","دف ادف دفيت دفها ازحلق نزحلق زحلقت زحلقنا يدفون يدفونها يدفونه يدفوها يدفوه ادفع دفعت دفعها زق ازق زقيت زقها دز ادز ندز يدز تدز دزيت دزينا دزيتها دزيته يدزها يدزه ادزها ادزه دزها دزه","push shove nudge","دفّة!|يلا!"),
  A("lift","pull","🏋️","ترفع","رفع شيل","ارفع رفعت رفعها شيل اشيل شلت شيلها شالها","lift raise carry pick jack","هوووب!|ارفع!"),
  A("remove","pull","📤","تطلّع","طلع خرج","طلع طلعت طلعها اطلع اخرج خرجت اخرجها نزع+ خلع+ قلع+ شلع+ استخرجت","remove extract","طلعت!"),
  A("open","pull","🚪","تفتح","فتح فك","افتح فتحت فتحها فك فكيت فكها حرر+","open unlock untie","انفتحت!"),
  A("sweep","pull","🧹","تكنس","كنس","اكنس كنست كنسها جمعت جمعنا اجمع نجمع جمعتها لميت لمينا الملم لملمت","sweep","كنس كنس!"),
  A("dig","pull","🪣","تحفر","حفر","احفر حفرت حفرها","dig shovel","حفر حفر!"),
  A("jump","jump","🦘","تنطّ","نط قفز","نط انط نطيت اقفز قفزت نطه","jump hop leap bounce","هوب!|نطّة!"),
  A("run","jump","🏃","تركض","ركض شرد هرب","اركض ركضت اشرد شردت اهرب هربت ركض هرول+ انحشت انحشنا نحشت","run escape flee dash sprint","يا فكّة!|شرود!"),
  A("climb","jump","🪜","تتسلّق","تسلق","تسلق اتسلق تسلقت","climb","تسلّق!"),
  A("dance","jump","🕺","ترقص","رقص دبك","ارقص رقصت رقص ادبك دبكت دبكه","dance","يا سلام!|رقصة!"),
  A("hide","jump","🙈","تتخبّى","تخبي تخبا","اختبي اختبيت تخبيت تخبيت اتخبى خبيت خبينا اخبي نخبي دسيت دسينا","hide","وين راح؟"),
  A("scare","jump","😱","تخوّف","خوف خرع","خوف خوفت خرع خرعت","scare spook frighten","بخ!|فززززع!"),
  A("spray","spray","💦","ترش","رش بخ","رش رشيت ارش رشها بخ بخيت ابخ رشه بخر+ عطر+","spray squirt mist sprinkle hose","فششش!|رشّة!"),
  A("pour","spray","🫗","تصب","صب كب سكب دلق","صب صبيت اصب صبها كب كبيت اكب كبها اسكب سكبت دلق ادلق دلقت نثر+ فضيت فضينا افضي نفضي فرغ+","pour dump spill","شلّخ!|بلق بلق!"),
  A("extinguish","spray","🧯","تطفي","طفي","طف اطف اطفي طفيت طفها اطفاء","extinguish douse","انطفت!|ششش!"),
  A("dry","spray","🧽","تنشّف","نشف مسح","نشف نشفت نشفها امسح مسحت مسحها","dry wipe mop dab","نشّفناها!"),
  A("wash","spray","🫧","تغسل","غسل نظف","اغسل غسلت غسلها نظف نظفت نظفها تنظيف شطف+ عقم+ طهر+ لمع+","wash clean rinse scrub","بلبلة!|نظيف!"),
  A("cool","spray","❄️","تبرّد","برد ثلج","برد بردت بردها ثلج ثلجت تبريد","cool chill ice","برّدت!|تشششش!"),
  A("blow","spray","🌬️","تنفخ","نفخ هوي ضخ","انفخ نفخت نفخها هوي هويت تهويه هفيت هفينا اهف نهف هفهفت ضخ ضخيت ضخينا اضخ نضخ ضخها","blow inflate pump","فووووو!"),
  A("suck","spray","🌪️","تشفط","شفط","اشفط شفطت شفطها","suck vacuum","شفط!|سلللورب!"),
  A("paint","spray","🎨","تدهن","دهن لون صبغ","ادهن دهنت دهنها لون لونت اصبغ صبغت","paint color colour coat","دهان!"),
  A("squeeze","spray","🍋","تعصر","عصر","اعصر عصرت عصرها","squeeze wring","اعصر!"),
  A("fill","spray","🫗","تعبّي","عبي ملي","عب عبي عبيت عبها املي ملي","fill refill","عبّيناها!"),
  A("spin","spin","🌀","تدوّر","دور لف","دور دورت دورها لف لفيت الف لفها","spin turn twirl rotate swing","ووووش!|دوّر!"),
  A("switch","spin","💡","تشغّل","شغل نور ولع","شغل شغلت شغلها نور نورت ولع ولعت ولعها شبيت شبينا اشب نشب شبيتها","switch light ignite start","تشغيل!|نوّرت!"),
  A("unplug","spin","🔌","تفصل","فصل","افصل فصلت فصلها","unplug disconnect","فصلنا!"),
  A("shake","spin","🎲","تهز","هز خض حرك","هز هزيت هزها خض خضيت حرك حركت حركها نفض+","shake jiggle wiggle","هززز!"),
  A("heat","spin","♨️","تسخّن","سخن دفي","سخن سخنت سخنها دفي دفيت","heat warm","سخّنّاها!"),
  A("cut","spin","✂️","تقص","قص قطع نشر","قص قصيت اقص قصها قطع قطعت قطعها نشر مزق+ خرم+ ثقب+ قصقص+","cut saw slice chop","قص قص!|تشك!"),
  A("mix","spin","🥄","تخلط","خلط","اخلط خلطت خلطها","mix stir","خلطة!"),
  A("call","spin","📞","تتصل","تصل كلم","اتصل اتصلت كلم كلمت اكلم ارسلت ارسلنا ارسل نرسل راسلت","call phone ring dial","ألو؟!"),
  A("shout","spin","📢","تصرخ","صرخ صيح ناد","اصرخ صرخت صيح صيحت نادي ناديت ناد","shout yell scream","يا ناااس!"),
  A("sing","spin","🎵","تغنّي","غني طبل زمر","غن غنيت طبل طبلت زمر زمرت عزف+","sing drum honk","🎵 لا لا!|دم دم!"),
  A("pray","spin","🙏","تدعي","دعي توكل","ادعي دعيت توكل اتوكل توكلت صليت صلينا نصلي رقيت رقينا سجدت استغفرت","pray","يا رب!"),
  A("eat","jump","😋","تاكل","اكل بلع","ابلع نبلع بلعت بلعنا اكلت اكلها اكلناها اكلوا كلوا التهم التهمت التهمها ذقت ذقنا اذوق نذوق تذوق+ طعمت مصيت قضمت لحست لحسنا الحس نلحس لحسها علكت","eat munch chew devour taste swallow gulp","يمّي!|هام هام!"),
  A("drink","jump","🥤","تشرب","شرب","شربت شربها شربه اشربها","drink sip","قلب قلب!|آآه!"),
  A("play","spin","🎮","تلعب","لعب","لعبت لعبنا لعبها","play gaming","قيم أون!|لعبة!"),
  A("use","attach","🛠️","تستعمل","ستعمل ستخدم","استعمل استعملت استعملها استعمال استخدم استخدمت استخدمها استخدام بواسطه واسطه جرب+","use using utilize","شغل معلّمين!"),
  A("wear","jump","👕","تلبس","لبس","لبست لبسها البسها","wear","كشخة!"),
  A("read","spin","📖","تقرا","قرا","قريت قراها اقراها قراءه","read","اقرا!"),
  A("film","spin","📸","تصوّر","صور","صورت صورها تصوير","film photo record selfie","كليك!|تصوير!"),
  A("distract","jump","🤹","تلهّي","","لهيت لهيه لهيها الهيه الهيها تلهيه يلهيه الهاء شتت شتته اشتت يشتت","distract","هيه! هنا!"),
  A("sit","jump","🪑","تجلس","جلس قعد","جلست جلسنا قعدت قعدنا","sit","جلسة!"),
  A("sleep","jump","😴","تنام","نام","نمت نمنا انسدح ننسدح انسدحت انسدحنا تمددت تمددنا اتمدد نتمدد","sleep nap","خخخخ…"),
  A("cook","spin","🍳","تطبخ","طبخ","طبخت طبخها عجن+ اشوي نشوي شويت شوينا اقلي نقلي قليت قلينا اغلي نغلي غليت غلينا سلق+ خبزت خبزنا اخبز نخبز خبزتها","cook fry bake","تششش!"),
  A("rise","jump","⏫","ترتفع","رتفع صعد","ارتفاع الارتفاع ارتفعت ارتفعنا صعدت صعدنا","rise ascend","فوووق!"),
  /* the second wave: where he goes, what he brings, what he says and feels, and more ways to work on a thing */
  A("ride","jump","🐎","تركب","","اسوق نسوق سقت سقنا قدت قدنا اقود ركوب","ride rode drive drove mount","هيييا!|يلااا!"),
  A("trip","jump","🚶","تروح","","اروح نروح رحت رحنا رايح رايحين مشيت مشينا امشي نمشي تمشيت تمشينا اتمشي نتمشي توجه+ اتوجه انطلق+ انطلقت سافر+ اذهب نذهب ذهبت ذهبنا ارجع نرجع رجعت رجعنا","go goes went walk walked travel return","جاي جاي!|دقيقة وأرجع!"),
  A("fetch","jump","🛍️","تجيب","","اجيب نجيب جبت جبنا احضر نحضر احضرت احضرنا اشتري نشتري اشتريت اشترينا شريت شرينا لقيت لقينا استعرت استعرنا تسلفت استرجعت استرجعنا استرجع نسترجع","bring brought fetch buy bought","جبته!|تفضّلوا!"),
  A("take","pull","🤏","تاخذ","","ناخذ اخذت اخذنا خذيت خذينا سرق+ خطف+ نلقط لقطت لقطنا صدت صدنا اصطدت اصطدنا اصطاد نصطاد اصيد نصيد","take took steal stole snatch","خذيته!|لي أنا!"),
  A("seek","jump","🔍","تفتّش","","بحث+ فتش+ تفتيش","search seek find found","وينه؟|همممم…"),
  A("wait","spin","⏳","تنتظر","","انتظر ننتظر انتظرت انتظرنا انتظار استني نستني استنيت استنينا صبر+","wait waited","تك… تك…|صبرررر!"),
  A("expel","spin","👉","تطرد","","طرد+ هش+ كش+ ابعد نبعد ابعدت ابعدنا","expel shoo banish evict","برّا!|يلا برّا!"),
  A("say","spin","💬","تقول","","اقول نقول قلت قلنا شكرت شكرنا اشكر نشكر ودعت ودعنا اودع نودع عزمت عزمنا اعزم نعزم رحبت رحبنا ارحب نرحب سلمت سلمنا نسلم خبر+ اخبرت اخبرنا اقنع نقنع اقنعت اقنعنا نصح+ شرح+ سولف+ احكي نحكي حكيت حكينا وصيت وصينا همس+ رديت","say said tell told talk talked speak spoke explain convince persuade","اسمعني!|الزبدة…"),
  A("sorry","spin","🥺","تعتذر","","اعتذر نعتذر اعتذرت اعتذرنا اعتذار تاسفت اتاسف اسف اسفين سامحني سامحوني سامحونا","apologize apologise apologized sorry","آسف!|سامحوني!"),
  A("hug","attach","🤗","تحضن","","حضن+ ضم+ عانق+ ابوس نبوس بست بسنا بوسه","hug hugged kiss cuddle","يا قلبي!|موواه!"),
  A("calm","spin","😌","تهدّي","","اهدي نهدي هديت هدينا طمن+ اواسي نواسي واسيت واسينا طبطب+ اراضي نراضي راضيت راضينا","calm comfort soothe console","هدّ أعصابك!|كل شي تمام!"),
  A("bite","launch","🦷","تعض","عض","عضيت عضينا عضه","bite","كرششش!|عضّة!"),
  A("write","spin","✍️","تكتب","","كتب+ رسم+ رسمه طبع+ سجلت سجلنا","write wrote draw drew","خربش خربش!|مكتوب!"),
  A("sew","attach","🧵","تخيّط","","اخيط نخيط خيطت خيطنا خياطه رقع+ ترقيع","sew sewed stitch","غرزة غرزة!|خيّطناها!"),
  A("swap","attach","🔄","تبدّل","","ابدل نبدل بدلت بدلنا تبديل اغير نغير غيرت غيرنا تغيير استبدل نستبدل استبدلت استبدلنا","swap change replace","جديد لنج!|تم التبديل!"),
  A("connect","attach","🔋","توصّل","","شبك+ تشبيك شحن+ اوصل نوصل توصيل","connect charge","زززت!|اتوصّل!"),
  A("build","attach","🧱","تبني","","نبني بنيت بنينا شيد+","build built","طق طق!|ابنيها!"),
  A("move","pull","🚚","تنقل","","انقل ننقل نقلت نقلنا حمل+ اودي نودي وديت ودينا","move relocate transport","وسّعوا!|طريق طريق!"),
  A("tidy","spin","✨","ترتّب","","ارتب نرتب رتبت رتبنا ترتيب انظم ننظم نظمت نظمنا نلم لميت لمينا","tidy organize organise arrange","مرتّب!|يلمع!"),
  A("burn","spray","🔥","تحرق","","حرق+ احرقت احرقنا","burn burnt","ولعت!|فوووش!"),
  A("blast","launch","💣","تفجّر","","افجر نفجر فجرت فجرنا تفجير نسف+","explode blast detonate bomb","بوووم!|طرررااخ!"),
  A("smell","jump","👃","تشم","","شم+ شمه","smell sniff","شم شم!|وش هالريحة؟!"),
  A("touch","attach","👆","تلمس","","لمس+ لمسه تحسست تلمست قرص+ نكز+ نغز+","touch poke","بوب!|لمسة!"),
  A("check","spin","📋","تشيّك","","شيك+ تشييك فحص+ اكشف نكشف كشفت كشفنا تفقد+ اتفقد اقيس نقيس قست قسنا","check inspect examine measure","همممم…|كله تمام؟"),
  A("stop","spin","🛑","توقّف","","اوقف نوقف وقفت وقفنا اوقفت منع+","stop halt prevent","قف!|ستووووب!"),
  A("whistle","spin","😗","تصفّر","","نصفر صفرت صفرنا تصفير","whistle","فيييت!|فووويت!"),
  A("fly","jump","🪽","تطير","","اطير نطير طرت طرنا احلق نحلق حلقت حلقنا","fly flew hover","وييييي!|أنا أطير!"),
  A("swim","jump","🏊","تسبح","","سبح+ سباحه غطس+ اغوص نغوص غصت غصنا","swim swam dive","بلبلبل!|شلّب شلّب!"),
  A("crawl","jump","🐛","تزحف","","زحف+ تسلل+ اتسلل انبطح ننبطح انبطحت انبطحنا تسحبت","crawl sneak creep","بهدوووء…|زحف زحف!"),
  A("breathe","jump","🧘","تتنفّس","","اتنفس نتنفس تنفست تنفسنا استرخي نسترخي استرخيت استرخينا اتامل تاملت","breathe relax meditate","هووووف…|شهيييق…"),
  A("pay","spin","💵","تدفع الحساب","","حاسب+ اسدد نسدد سددت سددنا رشوه","pay paid bribe","كاش!|الحساب عليّ!"),
  A("sell","spin","💰","تبيع","","ابيع نبيع بعت بعنا","sell sold","مبيوع!|صفقة!"),
  A("laugh","jump","😂","تضحك","","ضحك+ نكت+ استهبلت","laugh giggle joke","هههههه!"),
  A("cry","jump","😭","تبكي","","ابكي نبكي بكيت بكينا","cry cried weep sob","اهئ اهئ!|يا حسافة!"),
  A("clap","jump","👏","تصفّق","","صفق+ تصفيق","clap applaud","كفو كفو!"),
  A("cheer","jump","🎉","تحتفل","","احتفل نحتفل احتفلت احتفلنا احتفال فرحت فرحنا شجع+ انبسطت انبسطنا زغرطت","cheer celebrate","يا سلام!|كفو!"),
  A("angry","jump","😡","تعصّب","","عصب+ زعل+ هاوش+ هدد+ خاصم+ تهاوشت","argue threaten","يا خي!|خلاص!"),
  A("wave","jump","👋","تلوّح","","لوحت لوحنا نلوح تلويح","wave waving","ياااهووو!|شوفوني!"),
  A("look","spin","👀","تطالع","","اشوف نشوف شفت شفنا طالع+ ناظر+ راقب+ اتفرج نتفرج تفرجت تفرجنا","look watch stare","همم؟|أشوفك!"),
  A("chase","jump","🐾","تلحق","","نلحق لحقت لحقنا طارد+ لاحق+","chase follow","تعال هنا!|امسكوه!"),
  A("help","attach","🤝","تساعد","","ساعد+ عاون+ افزع نفزع فزعت فزعنا انقذ ننقذ انقذت انقذنا مساعده","help rescue assist","فزعة!|معك معك!"),
  A("fall","jump","🤕","تطيح","","اطيح طحت طحنا تزحلقت تزحلقنا انزلقت انزلقنا تعثرت","fall fell slip","طاااح!|آخ!"),
  A("heal","attach","💊","تعالج","","عالج+ اداوي نداوي داويت داوينا ضمد+ اسعف نسعف اسعفت اسعفنا","heal treat cure","سلامات!|ما تشوف شر!"),
  A("tickle","attach","🪶","تدغدغ","","دغدغ+ كركر+","tickle","غرغر غرغر!|هههاااي!"),
  A("wake","spin","⏰","تصحّي","","اصحي نصحي صحيت صحينا ايقظ+ ايقظت ايقظنا قومت قومنا نبهت نبهنا","wake woke awaken","قومواا!|اصحواااا!"),
  A("panic","jump","😨","تخاف","","اخاف خفت خفنا ارتبكت ارتعبت انفجعت","panic panicked","يمّه!|بسم الله!"),
  /* the third wave: what can be done to a thing that nobody can do outside of this game (cine3d-rig.js acts them out) */
  A("grow","launch","🐘","تكبّر","كبر ضخم عملق","","grow grew enlarge embiggen supersize","كبررر!|ضخممم!"),
  A("shrink","launch","🤏","تصغّر","صغر قزم","","shrink shrank shrunk minimize","صغررر!|نتفة!"),
  A("squash","launch","🥞","تفعّص","فعص هرس","اسطح نسطح سطحت سطحنا","squash squish flatten crush","بطططط!|فعععص!"),
  A("stretch","pull","📏","تمدّد","مط مدد","اطول نطول طولت طولنا امد نمد مديت مدينا امط نمط مطيت مطينا","stretch lengthen","مطططط!|طوييييل!"),
  A("flip","spin","🙃","تقلب","شقلب","اقلب نقلب يقلب تقلب قلبت قلبنا يقلبون انقلب ننقلب","flip overturn capsize","انقلللب!|فوق تحت!"),
  A("split","launch","🪓","تقسم","شطر شق","اقسم نقسم قسمت قسمنا","split halve","شقققق!|نصين!"),
  A("freeze","spray","🧊","تجمّد","جمد","تجميد","freeze froze frozen","برررد!|تجمّدت!"),
  A("melt","spray","🫠","تذوّب","ذوب صهر","","melt melted","ذاااب!|يسيح!"),
  A("vanish","spin","🫥","تخفي","","اختفي نختفي يختفي تختفي اختفيت اختفينا اخفي نخفي يخفي تخفي اخفيت اخفينا اخفاء اختفاء","vanish disappear","اختفى!|بفففف!"),
  A("become","spin","🪄","تحوّل","","احول نحول يحول حولت حولنا يحولون اتحول نتحول يتحول تتحول تحولت تحولنا تحويل امسخ مسخت مسخنا","transform convert","أبرا كدابرا!|تشكّل!"),
  A("copy","spin","📑","تنسخ","نسخ استنسخ كرر ضاعف","","copy clone duplicate","نسخ… لصق!|واحد ثاني!"),
  A("sink","pull","⚓","تغرّق","غرق","","sink sank drown submerge","بلللوب!|غرررق!"),
  A("enter","jump","🚪","تدخل فيه","","انزل ننزل نزلت نزلنا انحشر ننحشر انحشرت انحشرنا اسكن نسكن سكنت سكنا","enter","داخل!|هوووب!")];
 /* how the HERO acts each action out in 3D (m): proj = the item flies (throw/shoot/roll), kick = he kicks it, melee = he walks up and
    works on the problem with the item in his hand, place = he presses the item onto it, drag = he pushes/lifts it, body = his own body
    does it (dance, jump, pray, shout…), stream = a jet from the item, orbit = the item whirls. p: his pose while doing it. */
 const HOW={wake:["body","shout"],throw:["proj"],shoot:["proj","point"],roll:["proj","put"],kick:["kick","kick"],hit:["melee","hit"],smash:["melee","hit"],hammer:["melee","hammer"],repair:["melee","hammer"],
  cut:["melee","cut"],mix:["melee","stir"],shake:["melee","shake"],heat:["melee","give"],dry:["melee","wipe"],wash:["melee","wipe"],squeeze:["melee","squeeze"],switch:["melee","press"],unplug:["melee","press"],
  dig:["melee","dig"],sweep:["melee","sweep"],tape:["place","reach"],tie:["place","tie"],cover:["place","put"],plug:["place","push"],insert:["place","push"],hang:["place","lift"],hold:["place","push"],
  wrap:["place","tie"],close:["place","push"],bury:["place","dig"],put:["place","put"],give:["place","give"],pull:["drag","pull"],push:["drag","push"],lift:["drag","lift"],remove:["drag","pull"],open:["drag","pull"],
  jump:["body","hop"],run:["body","run"],climb:["body","climb"],dance:["body","dance"],hide:["body","hide"],scare:["body","scare"],call:["body","phone"],shout:["body","shout"],sing:["body","sing"],pray:["body","pray"],
  spray:["stream","spray"],pour:["stream","pour"],extinguish:["stream","spray"],cool:["stream","spray"],blow:["stream","shout"],suck:["stream","spray"],paint:["stream","spray"],fill:["stream","pour"],spin:["orbit","spin"],
  eat:["body","eat"],drink:["body","eat"],play:["body","press"],use:["melee","give"],wear:["body","put"],read:["body","phone"],film:["body","film"],distract:["body","wave"],sit:["body","sit"],sleep:["body","sleep"],cook:["melee","stir"],rise:["body","climb"],
  ride:["body","climb"],trip:["body","run"],fetch:["body","run"],take:["drag","pull"],seek:["body","wave"],wait:["body","phone"],expel:["body","point"],say:["body","point"],sorry:["body","pray"],hug:["melee","give"],calm:["melee","give"],
  bite:["melee","give"],write:["body","phone"],sew:["place","tie"],swap:["place","push"],connect:["place","push"],build:["melee","hammer"],move:["drag","push"],tidy:["melee","wipe"],burn:["melee","give"],blast:["body","shout"],smell:["melee","give"],
  wave:["body","wave"],touch:["melee","press"],check:["melee","give"],stop:["body","point"],whistle:["body","sing"],fly:["body","climb"],swim:["body","dance"],crawl:["body","hide"],breathe:["body","pray"],pay:["place","give"],sell:["place","give"],laugh:["body","dance"],
  cry:["body","hide"],clap:["body","dance"],cheer:["body","dance"],angry:["body","shout"],look:["body","point"],chase:["body","run"],help:["drag","push"],fall:["body","sleep"],heal:["melee","give"],panic:["body","scare"],tickle:["melee","shake"],
  grow:["stream","spray"],shrink:["stream","spray"],squash:["melee","hammer"],stretch:["drag","pull"],flip:["drag","lift"],split:["melee","hammer"],freeze:["stream","spray"],melt:["stream","spray"],vanish:["stream","spray"],become:["stream","spray"],
  copy:["stream","spray"],sink:["melee","dig"],enter:["body","hop"]};
 ACTS.forEach(a=>{const h=HOW[a.k]||["proj"];a.m=h[0];a.pose=h[1]||null});
 const byK={},FORM=new Map(),EN=new Map();ACTS.forEach(a=>{byK[a.k]=a;const put=f=>{f=norm(f);if(f.length>=2&&!FORM.has(f))FORM.set(f,a)};
  a.p.forEach(s=>{s=norm(s);put(s);["ا","ي","ت"].concat(/^(قط|طق)$/.test(s)?[]:["ن"]).forEach(q=>put(q+s));if(/..ي$/.test(s)){const b=s.slice(0,-1);[b+"و","ي"+b+"ون","ي"+b+"و"].forEach(put)}   // (نحط، نجر; رموها، يرمونها. «نقط، نطق» are words of their own)
   put(s+"ت");put(s+"ي");if(s.length>2)put("ا"+s+"ي")});a.x.forEach(f=>{put(f);f=norm(f);if(/^[\u0621-\u064a]{2,}ت$/.test(f))put(f.slice(0,-1)+"نا")});a.en.forEach(w=>EN.set(w,a))});   // (شلت، شلنا)
 const enStem=w=>[w,w.replace(/(?:ing|ed|es|s)$/,""),w.replace(/(?:ing|ed)$/,"e"),w.replace(/(.)\1(?:ing|ed)$/,"$1")];
 const LONG=[...FORM.keys()].filter(f=>f.length>=6);   // one typo of slack only for long words: «عليها» is not «علقها»
 // little words that look like a verb once peeled (عليها -> علي, لين, بعد…): never an action
 const STOPV=new Set(["علي","عليه","عليها","عليهم","فيه","فيها","منه","منها","معه","معها","عنه","عنها","لين","بعد","بعدين","عشان","هذا","هذي","كذا","كل","كله","كلها","شوي","زين","طيب","بس","يعني","مره","ثم","اذا","لو","وش","ليش","هنا","هناك","حيل","مافي","يوم","الحين","الى","الي","اللي","عصري","عصريه","فزعه","فزعتك","فزعتي","بكبره","بكبرها","بكبرهم","كبيره","صغيره","نصين","نصفين","قسمين"].map(norm));
 const FOOD=["سندويتش","سندويش","ساندويتش","برجر","همبرجر","شاورما","بيتزا","كبسه","رز","عيش","تمر","تمره","تمور","خبز","بيض","بيضه","عسل","موز","موزه","تفاح","تفاحه","برتقال","كيك","كيكه","بسكويت",
  "شوكولاته","شوكولا","حلاوه","حلا","لقمه","اكل","وجبه","عشا","غدا","فطور","سمك","سمكه","دجاج","لحم","بصل","بصله","فول","جبن","لبنه","كريمه","حلوى","حلويات","مكسرات","فصفص","شيبس","بطاطس","سلطه","تميس","صامولي","كعك","علكه","صبار"].map(norm);
 const DRINK=["شاي","شاهي","كرك","قهوه","عصير","حليب","نسكافيه","كابتشينو","لبن","سحلب","زنجبيل"].map(norm);
 /* words that mean two things: the ones beside them decide.
    «ركبت الجمل» rides it, «ركبت الكفر» fits it · «دورت على المفتاح» searches, «دورت العجلة» turns it · «دفعت الحساب» pays, «دفعت السيارة» pushes ·
    «طلعت من البيت» leaves, «طلعت الغرض» takes it out · «حلقت شعره» shaves, «حلقت فوق» flies · «سويت كبسة» cooks · «وصلت السلك» connects it */
 const RIDES=new Set("بالون بالونه غيمه سحابه بساط طائر طاير ببغاء ناقه سياره موتر ونيت جيب جمس شاص لاندكروزر باترول هايلوكس كامري باص حافله تاكسي تكسي اوبر كريم ليموزين دباب دبابه دراجه سيكل سكوتر قطار مترو طياره طايره هليكوبتر هيلوكوبتر مروحيه صاروخ منطاد درون سفينه قارب مركبه شاحنه تريله وايت اسعاف ونش سطحه شيول رافعه كرين حصان خيل فرس جمل ناقه بعير هجن حمار ثور بقره تيس خروف كلب اسد نعامه فيل زرافه بساط زلاجه عربيه عربه car taxi cab bus bike bicycle motorbike motorcycle truck pickup jeep suv helicopter plane rocket ufo balloon horse camel donkey cow bull goat sheep dog lion train boat scooter".split(" ").map(norm)),
  PARTS=new Set("كفر كفرات اطار اطارات عجل عجله عجلات لمبه لمبات بطاريه باب زجاجه زجاج مرايه مكيف قطعه قطع سلك كيبل حنفيه ماسوره انبوب انابيب محرك مكينه موتور سستم برنامج رف رفوف ستاره ستاير جرس قفل مسمار لوحه مروحه تيب شاشه كاميرا سماعه".split(" ").map(norm)),
  WIRE=/^(?:ال)?(?:سلك|اسلاك|كيبل|كيابل|فيش|كهرب|كهربا|كهرباء|شاحن|بطاري|بطاريه|خرطوم|هوز|انبوب|ليات|نت|واي|شبكه|انترنت|تيار|حبل|بلك|افياش)/,
  CASH=/^(?:ال|ب|بال|لل)?(?:حساب|فلوس|فاتوره|مبلغ|ريال|ريالات|غرامه|مخالفه|كاش|مصاري|قيمه|ثمن|رسوم|دراهم|رشوه|مليون|الف|الفين|ميه|دولار|[0-9]+)/,
  OUT=/^(?:برا|بره|خارج|للشارع|للسوق|للبيت|الشارع|ادور|اجيب|من)$/,PLACE=/^(?:ال|لل)?(?:سياره|بيت|مكتب|مجلس|باب|غرفه|مول|خيمه|مطبخ|شباك|نافذه|مكان|محل|مدرسه|دوام|قاعه|ورشه|مزرعه|حديقه|هنا|موقف|باركنق)$/,HAIR=/^(?:ال)?(?:شعر|ذقن|لحيه|راس|شنب|شنبه|شوشه)/;
 const isRide=w=>{for(const v of peel(w))if(RIDES.has(v)||/ت.?$|تي$/.test(v)&&RIDES.has(v.replace(/ت(?:ي|ه|ها|نا|هم|ك)?$/,"ه")))return true;return false},isPart=w=>{for(const v of peel(w))if(PARTS.has(v))return true;return false},
  bare=w=>w.replace(/^[وف](?=...)/,"").replace(/^(?:راح|ب(?=[اين])|س(?=[اين]))/,"");
 const RELS=/^(?:علي|في|فوق|تحت|جنب|ورا|قدام|داخل)$/;
 const BRING=/^[وف]?ب?(?:جبت|جبنا|[اني]?جيب|احضرت|احضرنا|[اني]?حضر|اشتريت|اشترينا|[اني]?شتري|شريت|شرينا|لقيت|لقينا|استعرت|استعرنا|تسلفت)$/;
 function sense(k,w,i,L){const n=j=>L[i+j]?L[i+j].w:"",x=bare(w);
  // «عبيته هوا» is blowing it up, not pouring something in; «شديت البراغي» is a job for a spanner, not for pulling
  if(k==="fill"&&[1,2,3,4].some(j=>/^(?:ب|بال|ال)?(?:هوا|هواء|air)$/.test(n(j))))return"blow";
  if(/^(?:pull|open|lift|tie|remove)$/.test(k)&&[1,2].some(j=>/^(?:ال|لل)?(?:براغي|برغي|صواميل|صاموله|مسامير|bolts?|screws?|nuts?)$/.test(n(j))))return"repair";
  // «ركبت بالون على السيارة»: it goes onto something else, he does not get on it
  if((k==="repair"||k==="ride")&&/^[ايتن]?ركب/.test(x)&&n(1)&&!RELS.test(n(1))&&RELS.test(n(2))&&n(3)&&!/^(?:ظهر|انا)/.test(n(3))&&!/^ال/.test(n(1)))return"put";
  if((k==="repair"||k==="ride")&&/^[ايتن]?ركب(?:ت|نا)?$/.test(x)&&/^(?:ال)?(?:نخله|شجره|جبل|سطح|عمود|سور|جدار|صخره|كثيب|تل|طعس|برج|سلم|درج)$/.test(n(1)))return"climb";
  if((k==="repair"||k==="ride")&&/^[ايتن]?ركب/.test(x)){const rode=()=>{for(let j=i-1;j>=0;j--){if(isPart(L[j].w))return false;if(isRide(L[j].w))return true}return false};
   if(/^[ايتن]?ركب(?:ت|نا|ناه?|وا?)?(?:ها|ه|هم)$/.test(x))return rode()?"ride":"repair";
   for(let j=1;j<4&&n(j);j++){const q=n(j);if(/^(?:علي|في|مع|فوق|ظهر|ب|انا|احنا|علي ظهر)$/.test(q))continue;if(/^(?:علي|في|مع|فوق|ل)(?:ه|ها|هم)$/.test(q))return rode()?"ride":"repair";
    if(isPart(q))return"repair";if(isRide(q)||/^ظهر/.test(n(j-1))||typeof WHO!=="undefined"&&(WHO.info((WHO.noun(L,i+j,true)||{}).c)||{}).m==="odd")return"ride";if(j>1&&/^(?:علي|فوق)$/.test(n(j-1)))return"climb";if(/^و/.test(q)&&j===1)return rode()||/^و(?:رح|مشي|هرب|انطلق|طل?ع|سق)/.test(q)?"ride":"repair";return"repair"}
   return rode()?"ride":"repair"}
  // «لفيت السيارة بالبلاستيك» wraps it, «وقفت على الطاولة» gets up on it, «وصدت الجوال» catches it, «ركبت النخلة» climbs it
  if(k==="spin"&&/^[ايتن]?لف/.test(x))for(let j=1;j<4&&n(j);j++){if(/^(?:ب(?:ال)?|في )(?:بلاستيك|نايلون|قصدير|شاش|قماش|بطاني|ورق|شماغ|غتر|لحاف|سجاد|فوط|منشف|كيس|مناديل|كلينكس|جاكيت|فرو)/.test(n(j)))return"cover";if(/^ب(?:ال)?(?:حبل|حبال|سلك|شريط|لزق|تيب|سلسل)/.test(n(j)))return"wrap"}
  if(k==="stop"&&/^[ايتن]?وقف(?:ت|نا)?$/.test(x)&&/^(?:فوق|علي)$/.test(n(1))&&n(2)&&!/^(?:ال)?(?:راس|رجل|حيل|طابور|جنب|يد|اعصاب|بعد|حق|اشاره|باب|طرف|خط)/.test(n(2)))return"climb";
  if(k==="close"&&/^وصد(?:ت|نا)$/.test(w))return"take";
  // «فكيت المكيف»: off the wall with it
  if(k==="open"&&/^[وف]?[ايتن]?فك(?:يت|ينا)?$/.test(w)&&/^(?:ال)?(?:مكيف|كفر|كفرات|عجله|شاشه|تلفزيون|ساعه|لوحه|ثريا|ستاره|لمبه|محرك|مروحه)$/.test(n(1)))return"remove";
  // «طلعت الثلاجة فوق السطح»: up there with it
  if(k==="remove"&&/^[اني]?طلع(?:ت|نا)?$/.test(x)&&/^ال/.test(n(1))&&(/^(?:فوق|علي)$/.test(n(2))&&n(3)&&!/طريق|شارع|رصيف|اسفلت|خط|رمل|ارض|حساب/.test(n(3))||/^لل(?:سطح|سقف|جبل)$/.test(n(2))))return"put";
  if(k==="spin"&&/^[ايتن]?دور/.test(x)&&/^(?:علي|عن|ورا|وراء|في|تحت|داخل|بين)$/.test(n(1)))return"seek";
  // «دورت الملف بالعدسة» looks for it; «دورت العجلة» turns it (what turns: a wheel, a key, a tap…)
  if(k==="spin"&&/^[ايتن]?دور(?:ت|نا)?$/.test(x)&&/^ال/.test(n(1))&&!/^ال(?:عجل|كفر|دركسون|مقود|كرس|مروح|مسمار|برغي|براغي|طاول|قرص|مفتاح|صنبور|حنفي|محبس|صامول|بكر|كره|كور|اسطوان|غطا|غطاء|مقبض|يد|سيار|باب|كيك|شاش|تلفزيون|لمب|بلف|مكين|محرك|كام)/.test(n(1)))return"seek";
  // «زدت الحليب على الشاي» pours it in; «دفعت بالجوال» pays with it; «طلعت السلم» goes up it
  if(k==="put"&&/^(?:[اني]?زود|زدت|زدنا|زودت|زودنا|ا?ضفت|اضفنا|[اني]ضيف)/.test(x)&&[1,2].some(j=>/^(?:ال)?(?:مويه|ماء|حليب|زيت|شاي|كرك|عصير|قهوه|خل|لبن|صابون|كريمه|عسل|بنزين)$/.test(n(j))))return"pour";
  if(k==="push"&&/^[ايتن]?دفع(?:ت|نا)?$/.test(x)&&/^ب(?:ال)?(?:جوال|بطاق|فيزا|مدى|محفظ|تطبيق|ابل|اونلاين|تحويل|شيك|عربون)/.test(n(1)))return"pay";
  if(k==="remove"&&/^[اني]?طلع(?:ت|نا)?$/.test(x)&&/^ال(?:سلم|درج|جبل|نخله|شجره|عمود|سور|برج)$/.test(n(1))&&!/^(?:من|ب.*)$/.test(n(2)))return"climb";
  if(k==="push"&&/^[ايتن]?دفع/.test(x)&&(CASH.test(n(1))||/^(?:له|لهم|لها|لل.*|كل)$/.test(n(1))&&(!n(2)||CASH.test(n(2)))&&!(/^لل/.test(n(1))&&THING(n(1))&&!somebody(n(1)))))return"pay";
  if(/^(?:remove|trip|climb)$/.test(k)&&/طلع/.test(x)&&/^(?:ال)?(?:شمس|قمر|فجر|صبح|صباح|نهار|نور|ضو|ريحه|روحي|روحه|دخان|موضه|سالفه)$/.test(n(1)))return null;
  if(k==="remove"&&/^[ان]?طلع(?:ت|نا)?$/.test(x)){if(!n(1)||/^و(?:رح|مشي|هرب|انطلق|ركض|جبت|شري|اشتري|نادي|اتصل|كلم)/.test(n(1)))return/^[وف]/.test(w)||!n(1)?"trip":k;if(/^(?:فوق|للسطح|السطح)$/.test(n(1))||/^(?:علي)$/.test(n(1))&&n(2))return"climb";if(OUT.test(n(1))&&(n(1)!=="من"||PLACE.test(n(2))&&!n(3).replace(/^(?:و|ثم|بعدين).*$/,"")))return"trip"}
  if((k==="hit"||k==="hammer")&&/^(?:ال|علي)?(?:طبل|طبله|دف|طار|بيانو|جيتار|عود)$/.test(n(1)==="علي"?n(2):n(1)))return"sing";
  if(k==="pour"&&/كب/.test(x)&&/^(?:بال|في)$|^بال(?:بحر|زباله|شارع|حفره)/.test(n(1)==="في"?"بالبحر":n(1))&&/(?:ها|ه|هم)$/.test(x))return"throw";
  if(k==="fly"&&/حلق/.test(x)&&HAIR.test(n(1)))return"cut";
  // «اكبر» = bigger, «اطول» = longer, unless a thing is named right after it; «اقسم بالله» swears; «حولت له فلوس» pays
  if(/^(grow|shrink|stretch)$/.test(k)&&/^(?:اكبر|اصغر|اضخم|اطول|طولت|طولنا|تطول|كبر|صغر)$/.test(x)&&(/^من(?:ها|ه|هم)?$/.test(n(1))||!/^(?:ال..|نفسي|حجم)|..(?:ها|هم|ه|ي)$/.test(n(1))))return null;
  if(k==="stretch"&&/^(?:يدي|ايدي|يديني|رجلي|لسان.*|بوز.*)$/.test(n(1)))return null;
  if(k==="split"&&/قسم/.test(x)&&/^(?:بالله|ب|بالعظيم|لك|لكم|له|لهم|ان|اني)$/.test(n(1)))return null;
  if(k==="become"&&(CASH.test(n(1))||/^(?:له|لهم|لها|لل.*)$/.test(n(1))&&CASH.test(n(2))))return"pay";
  if(k==="enter"&&/^(?:من|عن)$/.test(n(1)))return"trip";
  if(k==="remove"&&/^[ان]?طلع(?:ت|نا)?$/.test(x)&&/^من(?:ها|ه|هم)$/.test(n(1)))return"trip";
  if(k==="write"&&/^سجل/.test(x)){if(/^(?:ال)?(?:فيديو|فديو|مقطع|صوت|صوتي|موقف|كل|سناب|ستوري|تيك|لايف|بث)$/.test(n(1)))return"film";if(/^(?:ال)?(?:هدف|قول|جول|نقطه)$/.test(n(1)))return"kick"}
  return k}
 const PAIRS=[[/\b(?:turn|turned|switch|switched) on\b|\blight up\b|\blit up\b/,"switch"],[/\b(?:turn|turned|switch|switched) off\b/,"unplug"],[/\bput out\b/,"extinguish"],[/\b(?:blow|blew|blows) up\b/,"blast"],[/\b(?:look|looked|looking) for\b/,"seek"],[/\b(?:kick|kicked|chase|chased|send|sent) (?:(?:him|her|it|them|the \w+) )?(?:out|away)\b/,"expel"],
  [/\b(?:get|got|hop|hopped|jump|jumped|climb|climbed) (?:in|into|on) (?:the |a |my )?(?:car|taxi|cab|bus|bike|truck|pickup|jeep|helicopter|plane|horse|camel|rocket|balloon)\b/,"ride"],[/\b(?:plug|plugged) (?:it |them )?in\b/,"connect"],[/\b(?:take|took) a (?:deep )?breath\b/,"breathe"],[/\b(?:take|took) (?:a |some )?(?:photo|photos|picture|pictures|selfie)\b/,"film"],[/\b(?:make|made|cook|cooked) (?:some |a )?(?:tea|coffee|food|lunch|dinner|rice|kabsa|sandwich)\b/,"cook"],
  [/\b(?:turn|turned|transform|transformed|change|changed) (?:(?!on\b|off\b|around\b)\w+ ){1,4}into\b/,"become"],[/\b(?:flip|flipped|turn|turned) (?:\w+ ){1,3}(?:over|upside down)\b/,"flip"],[/\b(?:cut|split|slice|sliced|break|broke|saw|sawed|chop|chopped) (?:\w+ ){1,3}in(?:to)? (?:half|halves|two)\b/,"split"],
  [/\b(?:make|made) (?:\w+ ){1,3}(?:bigger|big|huge|giant|enormous|massive)\b/,"grow"],[/\b(?:make|made) (?:\w+ ){1,3}(?:smaller|small|tiny|little|mini)\b/,"shrink"],[/\b(?:make|made) (?:\w+ ){1,3}(?:disappear|vanish|invisible)\b/,"vanish"],[/\b(?:make|made) (?:\w+ ){1,3}(?:fly|float|levitate|hover)\b/,"fly"],
  [/\b(?:make|made) (?:a |two |three |some )?(?:copy|copies|clone|clones) of\b/,"copy"],[/\b(?:get|got|climb|climbed|jump|jumped|go|went|hop|hopped|dive|dived) (?:inside|into)\b/,"enter"]];
 /* «خليت السيارة صغيرة», «صرت عملاق»: said with a word for how it is now */
 const MAKE=/^[وف]?(?:[ان]?خلي|خليت|خلينا|خليت(?:ها|ه|هم)|خلي(?:ها|ه|هم)|خل(?:ها|ه|هم)?|[ان]?خلي(?:ها|ه|هم)|[ان]?سوي(?:ها|ه|هم)|سويت(?:ها|ه|هم))$/,BECAME=/^[وف]?(?:اصير|نصير|صرت|صرنا|اصبحت|اصبح|[يت]صير(?:ون)?)$/,
  ADJ=[["grow",/^(?:كبير|كبيره|اكبر|عملاق|عملاقه|ضخم|ضخمه|اضخم)$/],["shrink",/^(?:صغير|صغيره|اصغر|صغيرون|صغيرونه|صغنون|صغنونه|قزم|قزمه)$/],["vanish",/^(?:مخفي|مخفيه|شفاف|شفافه|خفي|خفيه)$/],["flip",/^مقلوبه?$/],["freeze",/^(?:مجمده?|متجمده?|جليد)$/],["squash",/^(?:مسطحه?|مفعوصه?)$/],
   ["paint",/^(?:احمر|حمرا|حمراء|ازرق|زرقا|زرقاء|اخضر|خضرا|خضراء|اصفر|صفرا|صفراء|ابيض|بيضا|بيضاء|اسود|سودا|سوداء|وردي|ورديه|بنفسجي|بنفسجيه|برتقالي|برتقاليه|ذهبي|ذهبيه|فضي|فضيه|رمادي|رماديه|بني|بنيه|سماوي|سماويه|زهري|زهريه|فوشي)$/]],
  // what a noun names, if it is a thing the films can show (scenespec.js, odds3d.js, the items); not whoever comes to help
  THING=w=>{let k=null;try{if(typeof SSPEC!=="undefined")k=SSPEC.kindOf(w);if(!k&&typeof ODD!=="undefined"){const o=ODD.find(w);k=o&&o.k}if(!k&&typeof IC!=="undefined"&&IC.cat&&w.length>2)for(const q in IC.cat)if(norm(IC.cat[q][0])===w||w.length>3&&alias(IC.cat[q][0],w))return"c_"+q}catch(e){}return k};
  /* ---- the rest of Arabic ----
     The table above speaks Saudi. The same deeds in formal Arabic, Egyptian, Levantine and Iraqi: k: present stems | past with I (ت) and whole
     words | the name of the deed (its masdar). A masdar is often a noun of its own («قلب», «وضع», «عصر»), so it only counts where a deed is
     named: at the head of a sentence, after «قمت بـ», «عن طريق», «يجب», «لـ». Forms the table above has already stay as they are. */
  const MORE={
   throw:"لقي طرح حدف شمر زت|القيت حدفت شمرت|القاء رمي طرح حذف",hit:"لكم لطم صفع خبط لطش|لطمت صفعت خبطت لطشت|ضرب لكم لطم صفع خبط",kick:"ركل||ركل رفس شوت",smash:"هشم كسر فتت||تحطيم تكسير تدمير تهشيم هدم كسر تفتيت",
   shoot:"صوب||اطلاق تصويب قذف",roll:"||دحرجه",tape:"لصق||لصق الصاق تلصيق",tie:"وثق قيد كبل|اوثقت قيدت كبلت|ربط توثيق تقييد تكبيل",cover:"غطي ستر|سترت|تغطيه ستر",plug:"||سد",
   close:"غلق وصد|اغلقت اوصدت غلقت|اغلاق غلق اقفال تسكير قفل",insert:"حشر قحم ولج|حشرت|ادخال حشر اقحام",hang:"||تعليق",repair:"صلح رمم|اصلحت رممت ظبطت سلكت سلكنا اسلك نسلك يسلك تسليك|اصلاح تصليح ترميم صيانه تركيب",hold:"قبض|امسكت|امساك تثبيت مسك",
   wrap:"||تغليف لف",hammer:"||طرق دق",bury:"دفن طمر ردم|طمرت ردمت|دفن طمر ردم",put:"ضع وضع رص|وضعت|وضع حط",give:"منح ناول|اعطيت منحت ناولت اهديت اديته اديتها|اعطاء منح اهداء مناوله",
   pull:"جذب سحل|جذبت سحلت|سحب جر شد جذب",push:"دفش زيح|دفشت ازحت|دفع زق دف ازاحه دفش",lift:"رفع حمل|حملت حملنا|رفع شيل",remove:"زيل نزع ستخرج قتلع نتشل نتزع خرج|ازلت ازلنا استخرجت انتزعت اقتلعت انتشلت|ازاله نزع خلع استخراج انتشال اخراج اقتلاع انتزاع",
   open:"||فتح فك",sweep:"||كنس",dig:"نبش|نبشت|حفر نبش",jump:"وثب|وثبت|قفز وثب نط",run:"جري هرول فر|فررت هرولت|ركض جري هروب فرار",climb:"تسلق تشعبط||تسلق",dance:"||رقص",hide:"ختبي ستخبي|استخبيت|اختباء",
   scare:"خيف رعب فزع|اخفت ارعبت افزعت|اخافه تخويف ارعاب",spray:"||رش بخ",pour:"سكب فرغ|افرغت|سكب صب تفريغ افراغ",extinguish:"خمد|اطفات اطفانا اخمدت|اطفاء اخماد",dry:"جفف||تجفيف تنشيف مسح",wash:"||غسل تنظيف غسيل",
   cool:"||تبريد",blow:"||نفخ",suck:"متص|امتصيت|شفط امتصاص",paint:"طلي|طليت|دهن صبغ طلاء تلوين دهان",squeeze:"||عصر",fill:"ملا|ملات ملانا|تعبيه ملء",spin:"دير|ادرت|تدوير لف",switch:"ضيء شعل وقد|اضات اشعلت اوقدت|تشغيل اشعال اضاءه",
   unplug:"||فصل",shake:"رج|رجيت رججت|هز رج تحريك",heat:"||تسخين تدفيه",cut:"قطع||قطع قص تقطيع نشر",mix:"مزج|مزجت|خلط مزج",call:"هاتف|هاتفت رنيت|اتصال",shout:"صيح زعق|زعقت|صراخ صياح",sing:"نشد|انشدت|غناء",pray:"بتهل||دعاء صلاه",
   eat:"بتلع تناول لتهم|ابتلعت تناولت|اكل التهام ابتلاع تناول",drink:"||شرب",play:"||لعب",wear:"رتدي|ارتديت|لبس ارتداء",read:"قرا تلو||قراءه",film:"||تصوير",distract:"شتت لهي||الهاء تشتيت",sit:"||جلوس",
   sleep:"رقد غفو ستلقي|رقدت غفوت استلقيت|نوم",cook:"طهو طهي|طهوت طهيت|طبخ طهي",rise:"صعد||صعود",ride:"متطي عتلي قود ستقل|امتطيت اعتليت استقليت|ركوب امتطاء قياده",trip:"توجه غادر سير نصرف عود|توجهت غادرت سرت عدت|ذهاب توجه مغادره",
   fetch:"جلب بتاع حصل|جلبت ابتعت حصلت|احضار جلب شراء",take:"خذ لتقط قتني اخد|اخذ اخد اخدت خدت التقطت|اخذ خطف سرقه التقاط",seek:"نقب||بحث",wait:"||انتظار",expel:"بعد||طرد ابعاد",say:"بلغ حدث خبر|ابلغت حدثت|اخبار اقناع",
   hug:"حتضن|احتضنت|احتضان عناق",calm:"هدي طمين||تهديه طمانه",bite:"||عض",write:"دون نقش|دونت نقشت|كتابه رسم",sew:"||خياطه",swap:"ستبدل||تبديل استبدال تغيير",connect:"|اوصلت|توصيل ايصال شحن",
   build:"بني شيد نشي صنع نصب|انشات صنعت نصبت|بناء انشاء تشييد صنع نصب",move:"زحزح نقل|زحزحت|نقل حمل زحزحه",tidy:"||ترتيب",burn:"حرق ضرم|احرقت اضرمت|حرق احراق",blast:"فجر نسف نفجر|انفجرت|تفجير نسف",smell:"ستنشق|استنشقت شممت|شم",touch:"||لمس",
   check:"عاين|عاينت|فحص تفقد معاينه",stop:"وقف||ايقاف منع توقيف",fly:"||طيران تحليق",swim:"عوم||سباحه غوص",crawl:"||زحف",pay:"||تسديد",sell:"||بيع",laugh:"قهقه||ضحك",cry:"عيط|عيطت|بكاء",clap:"||تصفيق",
   angry:"غضب وبخ|غضبت وبخت|توبيخ",look:"نظر شاهد حدق بص باوع تطلع|نظرت شاهدت حدقت بصيت باوعت اتطلعت|مشاهده مراقبه نظر",chase:"تبع|تبعت|مطارده ملاحقه",help:"||مساعده انقاذ",fall:"|سقطت سقطنا|سقوط",heal:"||علاج معالجه",
   wake:"وقظ فيق|ايقظت|ايقاظ",grow:"||تكبير تضخيم",shrink:"قلص|قلصت|تصغير تقليص",squash:"سحق دهس|سحقت دهست|سحق هرس دهس",stretch:"||تمديد مط",flip:"||قلب شقلبه",split:"نصف||تقسيم شطر شق",melt:"ذيب|اذبت|اذابه تذويب صهر",
   vanish:"||اخفاء",become:"||تحويل",copy:"||نسخ استنساخ تكرار",sink:"|اغرقت|اغراق تغريق",enter:"هبط|هبطت|نزول دخول"};
  const MAS=new Map();for(const k in MORE){const a=byK[k],[p,x,m]=MORE[k].split("|").map(s=>s?s.split(" ").map(norm):[]),put=f=>{if(f.length>=2&&!FORM.has(f)&&!STOPV.has(f))FORM.set(f,a)};
   p.forEach(s=>{["ا","ن","ي","ت"].forEach(q=>put(q+s));if(/..ي$/.test(s)){const b=s.slice(0,-1);["ي"+b+"ون","ي"+b+"وا"].forEach(put)}else{put("ي"+s+"ون");if(s.length>2)["ت","نا","وا"].forEach(q=>put(s+q))}});
   x.forEach(f=>{put(f);if(/..ت$/.test(f))put(f.slice(0,-1)+"نا")});(m||[]).forEach(f=>{if(!MAS.has(f))MAS.set(f,a)})}
  /* is this word the name of a deed here? «سحب السيارة»، «ثم وضعها فوق»، «لربط»، «عن طريق تكبير الكفر» */
  const AUX=/^(?:ابي|بس|راح|لازم|طريق|يتم|تم|الحل|حلي|اعاده|محاوله|من|خلال|بدل|ثم|بعدين|بعدها|وبعدها|وبعدين|وثم|بهدف|بغرض|قصد|اجل)$/;
  /* the bare order («ضع», «خذ», «حوّل», «فرّغ»): half of them are something else as well («حول» = around, «جيب» = a jeep), so they count
     at the head of a sentence only, before what they are done to */
  const ORD=new Map();Object.entries({put:"ضع ضعي ضعوا",take:"خذ خذي خذوا خد خدي خدوا اخطف",fetch:"هات هاتي هاتوا جب جيب جيبي جيبوا اشتر اجلب",remove:"ازل ازيلي ازيلوا ازل زيل زيلي",spin:"ادر اديري دور دوري لفلف",
   repair:"رمم رممي عدل عدلي ضبط ظبط",dry:"جفف جففي",wash:"لمع لمعي",tie:"قيد قيدي كتف كتفي",pour:"فرغ فرغي كب كبي صب",eat:"كلي كلوا",wear:"ارتد البسي",build:"ابن ابني ابنوا شيد",wake:"صحي صحوا ايقظ",rise:"قم قومي قوموا استيقظ انهض",
   sleep:"نم نامي ناموا",sink:"غطس غطسي غرق غرقي",fly:"طر طير طيري حلق",become:"حول حولي حولوا",squash:"امعس امعسي معس",split:"قسم قسمي",vanish:"اخف اخفي",swap:"بدل بدلي غير غيري استبدل",connect:"وصل وصلي",throw:"الق القي القوا",
   sell:"بع بيعي",give:"عط عطي اعط ناول ناولي",help:"ساعد ساعدي ساعدوا انقذ",calm:"هد هدي هدوا واس",look:"شوف شوفي شوفوا انظر",smell:"شم شمي",touch:"حس تلمس",seek:"فتش فتشي ابحث",pray:"ادع صل صلي صلوا",stretch:"مدد مط مطي",
   freeze:"جمد جمدي",melt:"ذوب ذوبي سيح",copy:"كرر كرري",say:"قل قولي قولوا",run:"اجر فر",climb:"تسلق",chase:"لاحق لاحقي طارد",flip:"اقلبي اقلبوا"}).forEach(([k,l])=>l.split(" ").forEach(w=>{if(byK[k]&&!ORD.has(w))ORD.set(norm(w),byK[k])}));
  function order(w,i,L,low){const p=L[i-1],n=L[i+1],j=/^[وف]/.test(w)&&!ORD.has(w)?w.slice(1):w,x=ORD.has(j)?j:j.replace(/(?:ها|هم|ه|ني)$/,"");if(x.length<2||!ORD.has(x))return null;const a=ORD.get(x);
   if(!(j!==w||!p||AUX.test(p.w)||/[،,.;!؟?\n]/.test(low.slice(p.at+p.w.length,L[i].at))))return null;if(p&&/^(?:من|بدل|بس|طريق|خلال)$/.test(p.w))return null;if(x!==j)return x.length>2||/^(?:ضع|خذ|خد|هد|شم|كب)$/.test(x)?a:null;
   if(n&&/[،,.;!؟?\n]/.test(low.slice(L[i].at+w.length,n.at)))return/^(?:rise|sleep|fly|run|pray|look)$/.test(a.k)?a:null;
   if(!n)return/^(?:rise|sleep|fly|run|pray|look|help)$/.test(a.k)?a:null;
   if(/^(?:دور|طير|كلي|عدل|حس|غير|بدل|حول|وصل|قل|صل|ادر|فر|قسم|قيد|ابني)$/.test(x)){if(!/^(?:ال|لل|لوح|جسر)/.test(n.w)&&!THING(n.w))return null;if(x==="ابني")return null;
    if(x==="حول"&&!L.slice(i+2,i+5).some(q=>/^(?:الي|ل(?!ل)..+)$/.test(q.w)))return null}
   if(/^(?:وصل|ساعد|لاحق|طارد|ناول)$/.test(x)&&somebody(n.w)&&!/^لاحق|^طارد|^ساعد/.test(x))return null;if(x==="وصل"&&!THING(n.w)&&!/^ال(?:كهرب|سلك|اسلاك|شاحن|فيش|تيار)/.test(n.w))return null;
   if(x==="جيب"&&(/^ال?(?:سياره|جيب)/.test(n.w)||FORM.has(n.w)))return null;
   return a}
  function deed(w,i,L,low){const od=order(w,i,L,low);if(od)return od;const pr=/^([وف]?)([لب]?)(..+)$/.exec(w),T=[];if(!pr)return null;for(const [pre,x] of [["",w],[w[0],/^[وفلب]/.test(w)?w.slice(1):""],[w.slice(0,2),/^[وف][لب]/.test(w)?w.slice(2):""]]){if(x.length<2)continue;T.push([pre,x]);const y=x.replace(/(?:ها|هم|ه)$/,"");if(y!==x&&y.length>=2){T.push([pre,y,1]);if(/ت$/.test(y))T.push([pre,y.slice(0,-1)+"ه",1])}}
   for(const [pre,x,suf] of T){const a=MAS.get(x);if(!a)continue;const n=L[i+1],p=L[i-1],br=!p||/[،,.;!؟?\n]/.test(low.slice(p.at+p.w.length,L[i].at)),head=br||AUX.test(p.w)||/^[وف]/.test(pre)||/[لب]$/.test(pre);
    if(!head||p&&/^و?بعد$/.test(p.w))continue;if(suf&&(/^[وفلب]/.test(pre)||br||AUX.test(p.w)))return a;if(n&&(/^(?:ال|لل|بال)..|^(?:كل|جميع|هذا|هذه|هذي|نفسي|بعض|احد)$|..(?:تي|ها|هم)$/.test(n.w)||THING(n.w))&&!(low.slice(L[i].at,n.at).match(/[،,.;!؟?\n]/)))return a;if(!n&&(!i||AUX.test(p&&p.w||"")))return a}
   return null}
  // «هربط، هيسحب، حنشيل»: Egyptian and Hijazi say what will be with a ه or a ح
  const soon=w=>{const m=/^[وف]?[هحغ]([انيت]?..+)$/.exec(w);if(!m)return null;for(const x of /^[انيت]/.test(m[1])?[m[1]]:["ا"+m[1]])for(const v of peel(x,true))if(v.length>2&&FORM.has(v))return FORM.get(v);return null},NOTSOON=/^(?:هدف|هرم|حدف|حسد|حلم|حرم|حزم|حطب|حبل|حفله|حجر|هلال|هواء|حارس|هنا.*|حيث|حياه|حيوان.*|هات.*|حين|حنا|حنان)$/;
  /* ---- one way to say it ----
     Books, films and the other dialects say the same with other little words: «سوف أقوم بسحب المركبة بواسطة الجمل» is «راح ابي سحب السيارة بالجمل».
     A sentence is brought to the wording the rest of the game reads, word for word (as many words as before, so the player's own stay in their
     places). Only sentences: a single word is left as it is. */
  const SAME=new Map();[["راح","سوف رح غادي لقد قد عم حا"],["لازم","يجب ينبغي يلزم يتوجب يتعين المفروض"],["ابي","بدي ودي اريد اود ارغب نريد نود عايز عاوز عايزه عاوزه حابب حابه احاول نحاول ساحاول هحاول بحاول استطيع يمكنني اقترح قررت قررنا"],
   ["الي","نحو باتجاه تجاه صوب لحد"],["اللي","الذي التي الذين"],["جنب","بجوار بالقرب بمحاذاه بقرب بجانب"],["الكل","الجميع"],["عالي","عال مرتفع"],["النار","الحريق اللهب اللهيب النيران الحريقه"],["بالنار","بالحريق باللهب"],
   ["خلي","اجعل نجعل دع ادع"],["خليت","جعلت جعلنا"],["خليها","اجعلها نجعلها دعها"],["خليه","اجعله نجعله دعه"],["خليتها","جعلتها جعلناها"],["خليته","جعلته جعلناه"],["نفسي","ذاتي بنفسي"],["بعدين","بعدذلك"]].forEach(([k,l])=>l.split(" ").forEach(w=>SAME.set(w,k)));
  const VIA=/^(?:بواسطه|باستخدام|باستعمال|مستخدما|مستعملا|مستعينا|بمساعده|بالاستعانه|بفضل)$/,DOING=/^[سهح]?(?:اقوم|نقوم|قمت|قمنا)$/,HEDOES=/^(?:يقوم|تقوم|قام|قامت|يقومون|قاموا)$/,GET=/^[سهحب]?(?:[ان]?ستعين|استعنت|استعنا|[ان]جيب|جبت|جبنا|[ان]?حضر|احضرت|[ان]?ستدعي|استدعيت|[ان]?جلب|جلبت|[ان]?طلب|طلبت|[ان]?ستخدم|استخدمت|[ان]?ستعمل|استعملت)$/;
  const somebody=w=>{if(typeof WHO==="undefined")return false;try{const q=WHO.noun([{w,at:0}],0,true);return!!(q&&(q.c||q.k&&WHO.KIN&&WHO.KIN[q.k]))}catch(e){return false}};
  function plain(s){const T=[...s.matchAll(/[\u0621-\u064a]+/g)].map(m=>({w:m[0],at:m.index,n:m[0].length})),N=T.length;if(N<2)return s;const g=i=>T[i]?T[i].w:"",by=i=>{if(T[i]&&!/^ب/.test(T[i].w))T[i].w="ب"+T[i].w.replace(/^لل/,"ال")},he=x=>{const m=/^(?:لل?|ب|ان)?(..+)$/.exec(x);if(!m)return null;for(const y of[m[1],x])if(FORM.has("ي"+y))return"ي"+y;return null};
   for(let i=0;i<N;i++){const w0=T[i].w,j=/^[وف]..../.test(w0)?w0[0]:"",w=j?w0.slice(1):w0;let r=null;
    if(w.length>3&&/[^اوي]ا$/.test(w)&&!/^(?:بابا|ماما|عصا|دنيا|هنا|هذا|كذا)$/.test(w)&&(THING(w.slice(0,-1))||somebody(w.slice(0,-1)))&&!FORM.has(w)&&(!THING(w)||THING(w)===THING(w.slice(0,-1))))r=w.slice(0,-1);   // «لوحاً»، «جملاً»
    else if(w==="ابني"&&i+1<N&&!/^[يو]/.test(g(i+1))&&(THING(g(i+1).replace(/ا$/,""))||/^(?:ال|لل)?(?:قلعه|كوخ|جسرا?|سور|سورا|برجا?|قصرا?|منصه|نفقا?|سدا?|حاجزا?)$/.test(g(i+1))))r="بنيت";   // «ابني جسر» builds, «ابني يدفع» is his son
    else if(/^لي...+$/.test(w)&&!THING(w)&&[...peel(w.slice(1),true)].some(v=>FORM.has(v)))r=w.slice(1);   // «ليسحب»
    else if(DOING.test(w)&&/^ب..+/.test(g(i+1)))r="ابي";
    else if(HEDOES.test(w)){for(let k=i+1;k<i+4&&k<N;k++)if(/^ب..+/.test(g(k))&&!somebody(g(k))){const h=he(g(k));if(h){T[k].w=h;r=k===i+1?"راح":"خل"}break}}
    else if(/^(?:[سه]?[ان]?لقي|القيت|القينا|[ان]مسك|امسكت|مسكت|[ان]قذف|قذفت|[ان]دفع|دفعت|[ان]رمي|رميت)$/.test(w)&&/^بال..+/.test(g(i+1))&&!/^ال/.test(g(i+2))&&THING(g(i+1).slice(1))&&!(/دفع/.test(w)&&/^بال(?:جوال|بطاق|فيزا|مدى|محفظ|تطبيق|شيك|تحويل)/.test(g(i+1)))&&!/^(?:بالحبل|باليد)$/.test(g(i+1)))T[i+1].w=g(i+1).slice(1);
    else if(VIA.test(w)&&i+1<N&&somebody(g(/^ب$/.test(g(i+1))?i+2:i+1))){r="بس";by(/^ب$/.test(g(i+1))?i+2:i+1)}
    else if(w==="طريق"&&g(i-1)==="عن"&&i+1<N){if(!MAS.has(g(i+1))){T[i-1].w="بس";by(i+1)}r="بس"}
    else if(w==="خلال"&&g(i-1)==="من"&&i+1<N&&!MAS.has(g(i+1))){T[i-1].w="بس";by(i+1);r="بس"}
    else if(w==="متن"&&/علي$/.test(g(i-1))){T[i-1].w="بس";r="فوق"}
    else if(/^(?:باللون|بلون|بالوان)$/.test(w))r="بس";
    else if(GET.test(w)){const k=g(i+1)==="من"?i+2:i+1,q=g(k),b=/^ب(?=..)/.test(q)?q.replace(/^ب/,""):q,who=somebody(b)||somebody(q);
     if(who){const u=/ست(?:خدم|عمل)/.test(w),v=T[k+1]&&(/^(?:ل|ان$)/.test(g(k+1))||/طلب/.test(w)&&MAS.has(g(k+1)))?g(k+1)==="ان"?k+2:k+1:-1,h=v>0&&!/^ي/.test(g(v))?he(g(v)):null;
      if(h)T[v].w=h;else if(v>0&&/^لي../.test(g(v)))T[v].w=g(v).slice(1);
      if(u){if(h||v>0){r="خل";T[k].w=b}}else if(/ستع/.test(w)){r="اجيب";T[k].w=b}else if(/طلب/.test(w)&&k===i+2)r="طلبت"}
     else if(/ستع[ين]/.test(w)&&/^ب/.test(q)&&!u2(w))r="استخدم"}
    else if(SAME.has(w)&&!(/^(?:عم|حا|قد|رح)$/.test(w)&&!/^(?:ب(?!ال)|ا(?!ل)|ن).../.test(g(i+1)))&&!(w==="عم"&&i&&!/^(?:انا|احنا|نحن)$/.test(g(i-1)))&&!(w==="بدي"&&/^(?:ال)?جي/.test(g(i+1)))&&!(/^(?:نحو|صوب|تجاه)$/.test(w)&&!i)&&!(w==="النار"))r=SAME.get(w);
    if(r!=null)T[i].w=j+r}
   let o="",p=0;for(const t of T){o+=s.slice(p,t.at)+t.w;p=t.at+t.n}return o+s.slice(p)}
  const u2=w=>/ستعمل/.test(w);ready=true;
 // the actions a plan says, in the order it says them (one entry per action word)
 /* is the i-th word written with a ة at its end? */
 const TAA=(text,w,i,n)=>{const R=String(text).match(/[\p{L}\p{N}\p{M}\u0640]+/gu)||[];return R.length===n?/ة[\p{M}]*$/u.test(R[i]):R.some(q=>/ة[\p{M}]*$/u.test(q)&&norm(q)===w)};
 function acts(text,low){low=low||norm(text);const out=[],L=words(low);
  for(let i=0;i<L.length;i++){const {w,at}=L[i];let a=null;
   if(/^[a-z]+$/.test(w)){for(const s of enStem(w))if(EN.has(s)){a=EN.get(s);break}}
   else if(!STOPV.has(w)){for(const v of peel(w,true))if(FORM.has(v)){a=FORM.get(v);break}
    if(!a&&w.length>=6)for(const v of peel(w,true)){if(v.length<6)continue;const f=LONG.find(f=>f[0]===v[0]&&lev(v,f)<=1);if(f){a=FORM.get(f);break}}}
    if(!a&&!/^[a-z]/.test(w)&&!STOPV.has(w)){a=deed(w,i,L,low);if(!a&&w.length>=3&&!NOTSOON.test(w)&&!THING(w))a=soon(w)}
   // «ارسلت قطة», «الدلة هدية», «شغلت شيلة»: what is written with a ة is a name, and nobody's order
   if(a&&/^[وف]?(?:قطه|هديه|شيله)$/.test(w)&&(TAA(text,w,i,L.length)||i&&!/^[وف]/.test(w)&&(w==="قطه"&&BRING.test(L[i-1].w)||/^(?:قطه|هديه)$/.test(w)&&/^[وف]?(?:ارسلت|ارسلنا|خليت|شفت|عندي|فيه|في|هذي|هذه|الدله|كانت|هي|من|علي|شغلت|سمعت)$/.test(L[i-1].w)||w==="شيله"&&/^[وف]?(?:شغلت|شغلنا|شغل|اشغل|سمعت|غنيت|غنينا|سمعتهم|حطيت)$/.test(L[i-1].w))))continue;
   // «نزلت حبل»: he lets it down, and stays where he is
   if(a&&a.k==="enter"&&/^[وف]?[اني]?نزل(?:ت|نا)?$/.test(w)&&L[i+1]&&/^(?:ال)?(?:حبل|سلك|خيط|سلم|دلو|سطل|صناره|شبكه|مغناطيس|كاميرا|سله|كلاب|ملقط)$/.test(L[i+1].w))a=byK.put;
   // «جبل ثلج», «صندوق ثلج»: ice, not «cool it»
   if(a&&w==="ثلج"&&i&&!/[،,.;!؟?\n]/.test(low.slice(L[i-1].at,at))&&!/^(?:ثم|بعدين|بعدها)$/.test(L[i-1].w))continue;
   // «جبت طبل»: right after «جبت» comes a thing, whatever else that word can mean
   if(a&&i&&a.k!=="fetch"&&BRING.test(L[i-1].w)&&!/^[وف]|(?:ت|نا|وا|ها|هم)$/.test(w))continue;
   // «دقيت على الباب» knocks, «دقيت على الشرطة» rings them up
   if(a&&a.k==="hammer"&&/^[وف]?[ايتن]?دق/.test(w)&&typeof WHO!=="undefined"){if(L[i+1]&&/^(علي|لل?.*)$/.test(L[i+1].w)){const j=L[i+1].w==="علي"?i+2:i+1,q=L[j]&&WHO.noun(L,j,true);if(q&&(q.c||q.k&&WHO.KIN[q.k]&&WHO.KIN[q.k][1]!=="car"))a=byK.call}}
   const nx=L[i+1],isF=(q,F)=>!!q&&F.some(f=>meet(forms(q.w),forms(f),2));
   if(!a&&/^[وف]?كل$/.test(w)&&isF(nx,FOOD))a=byK.eat;
   // «بدل الكفر», «غير الزيت»: said as an order, first thing in the sentence («بدل» = instead of, «غير» = other than, anywhere else)
   if(!a&&nx&&/^[وف]?(?:بدل|غير)$/.test(w)&&/^ال/.test(nx.w)&&(!i||/^[وف]/.test(w)||/[،,.;!؟?\n]/.test(low.slice(L[i-1].at+L[i-1].w.length,at))))a=byK.swap;   // «وكل السندويتش» = eat it; «كل الناس» = everyone
   if(a){const k=sense(a.k,w,i,L);if(k!==a.k)a=k?byK[k]:null;if(!k)continue}
   else if(nx&&(MAKE.test(w)||BECAME.test(w))){const me=BECAME.test(w);for(let j=1;j<(me?3:4)&&L[i+j]&&!a;j++){if(low.slice(L[i+j-1].at,L[i+j].at).match(/[،,.;!؟?\n]/))break;const h=ADJ.find(q=>q[1].test(L[i+j].w));if(h)a=byK[h[0]];else if(FORM.has(L[i+j].w)||/^ي/.test(L[i+j].w))break;
     // («صرت طيارة», «خليت السيارة قارب»)
     else if((me?j===1:j>1&&/^ال/.test(L[i+1].w)||j===1&&/(?:ها|ه|هم)$/.test(w))&&!/^(?:ال|و|ب|ل|ف)/.test(L[i+j].w)&&(THING(L[i+j].w)||typeof WHO!=="undefined"&&(WHO.noun(L,i+j,true)||{}).c))a=byK.become}}
   else if(nx){const x=bare(w);
    if(/^[اينت]?ركب/.test(x)){const k=sense("ride",w,i,L);if(k!=="repair")a=byK[k]}
    else if(/^[وف]?(?:وصلت|وصلنا|وصلتها|وصلته)$/.test(w)&&WIRE.test(nx.w))a=byK.connect;
    else if(/^(?:اخذت|اخذنا|اخذ|ناخذ|خذيت|خذينا|خذ)$/.test(x)&&/^(?:نفس|انفاس)$/.test(nx.w))a=byK.breathe;
    else if(/^(?:سويت|سوينا|اسوي|نسوي|جهزت|جهزنا|اجهز|نجهز|حضرت|حضرنا|عملت|عملنا|اعمل|نعمل)$/.test(x)){
     if(nx.w==="من"&&/^(?:نفسي|حالي|روحي|انفسنا)$/.test((L[i+2]||{}).w||"")&&L[i+3])a=byK.become;else   // «عملت من نفسي كيكة»
     if(/^(?:نفسي|حالي|روحي|انفسنا)$/.test(nx.w)&&L[i+2])a=byK[/^(?:نايم|نايمه|نايمين)$/.test(L[i+2].w)?"sleep":/^(?:ميت|ميته|مغمي|دايخ|تعبان|مريض)$/.test(L[i+2].w)?"fall":"distract"];
     else if(/^(?:نسخه|نسختين|نسخ|توام|شبيه)$/.test(nx.w)||L[i+2]&&/^(?:نسخ|نسخه)$/.test(L[i+2].w))a=byK.copy;
     else if(isF(nx,FOOD)||isF(nx,DRINK)||/^(?:له|لهم|لها|للضيوف|للناس)$/.test(nx.w)&&(isF(L[i+2],FOOD)||isF(L[i+2],DRINK)))a=byK.cook;
     else if(!/^(?:ال|و|ف|ب|ل)/.test(nx.w)&&(THING(nx.w)||/^(?:قلعه|كوخ|جسر|كوبري|سور|برج|قصر|منصه|مصعد|درج|نفق|طريق|عش|رصيف|حاجز|سد)$/.test(nx.w)))a=byK.build}   // «سويت سلم»
    else if(/^(?:صنعت|صنعنا|اصنع|نصنع|اخترعت|اخترعنا|اخترع|نخترع|ابتكرت|ابتكرنا|صممت|صممنا|اصمم)$/.test(x))a=byK.build}
   if(a&&a.k==="take"&&nx&&/^(?:نفس|انفاس)$/.test(nx.w))a=byK.breathe;
   if(a&&a.k==="copy"&&/^نسخ(?:ه|تين)?$/.test(w)&&out.length&&out[out.length-1].k==="copy")continue;   // «سويت نسختين», «نسختها ثلاث نسخ»: said once
   if(a)out.push({k:a.k,t:a.t,a,at})}
  // English in two words («turn on», «look for»): the pair is one action, not what its first word says
  if(/[a-z]/.test(low))for(const [re,k] of PAIRS){const m=low.match(re);if(!m)continue;const at=m.index,e=at+m[0].length;for(let i=out.length;i--;)if(out[i].at>=at&&out[i].at<e)out.splice(i,1);out.push({k,t:byK[k].t,a:byK[k],at})}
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
  ["tie","حبل خيط كبه سلك"],["tape","لزق شريط لاصق"],["cover","مظله بطانيه غطاء غطا كرتون كيس جرايد قماش شماغ ورقه"],["hit","ملاكمه"],["check","عدسه مسطره"],["connect","شاحن كيبل"],["look","مرايه مراه"],["blow","مروحه منفاخ بالونه بالون"],
  ["hammer","مطرقه شاكوش مسمار وتد"],["repair","مفتاح ربط مفك كماشه انابيب مذربورد لوحه"],["sweep","مكنسه ممسحه"],["suck","مصاصه سباكه شفاط"],
  ["dry","منشفه فوطه مناديل قطن اسفنج فرشاه"],["cool","ثلج"],["pull","مغناطيس"],["lift","جاك رافعه"],["climb","سلم كرسي"],["wear","حذاء جورب شراب قفاز جوانتي قناع كمامه نظاره قميص"],
  ["sing","طبله بوق"],["spin","سحريه"],["hit","مضرب عصا"],["read","كتاب ملف ملفات بوصله"],["spray","عطر مبخره منظف"],["give","دبدوب دميه جمل ناقه ريال سمكه عظمه زهره"],
  ["mix","ملعقه سكر هيل كريمه"],["cut","سكين"],["cook","مقلاه موقد فرن"],["open","مفتاح"],["shake","رايه"],["put","لوح طوبه حجر حطب فحم صبار صحن وساده مخده شنطه"]]
  .map(([k,w])=>[k,w.split(" ").map(x=>fold(norm(x)))]);
 function afford(it){const n=typeof it==="string"?it:it&&(it.n||it.label)||"",low=norm(n),T=toks(low);if(/(^| )سي ?دي( |$)|\bcd\b/.test(low))return"play";
  for(const [k,ws] of AFF)if(T.some(t=>ws.some(w=>t.f.has(w))))return k;return"use"}
 // the actions, once each, in the order said: the verdict card and the live «اللعبة فاهمة» box show these
 const uniq=(text,low)=>{const seen=new Set();return acts(text,low).filter(x=>!seen.has(x.k)&&seen.add(x.k)).map(x=>x.k)};
 const chip=k=>byK[k]?byK[k].e+" "+byK[k].l:"";
 // another everyday name for an item («موية» = قارورة ماء); not the ones that mean something else just as often
 const NOAL=new Set(["درج","علم","عيش","ليت","فلاش","اضاءه","سوني","كاس","حجر","خشب","خشبه","شفاط","سيفون","فرش","فرشه","ورق","اوراق","ملف","كتب","عظم","ايس","جمل","بعير","صوف","ماسك","لوح","تيب","box","tape","fan","key","bat","jack","plate","rice","tea","bag","light"].map(norm));
 const alias=(name,w)=>{const P=new Set([w,...peel(w)].filter(x=>!NOAL.has(x))),H=keys(name).words;return SYN.some(g=>g.some(s=>H.has(s))&&g.some(s=>P.has(s)))};
 return{stop:w=>STOPV.has(w),norm,base,words,peel,lev,forms,itemAt,item,alias,keys,acts,uniq,chip,afford,ACTS,byK}})();
