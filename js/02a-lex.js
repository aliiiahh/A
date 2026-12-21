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
  const suf=verb?/(?:وها|وهم|وه|ها|هم|هن|كم|نا|ني|ه|ك|و)$/:/(?:ات|ين|ون|هم|ها|كم|نا|ه|ي|ك)$/;[...out].forEach(x=>{const y=x.replace(suf,"");if(y!==x&&y.length>=2)out.add(y)});
  return out}
 /* ---- the items ---- */
 const SYN=[["مناديل","منديل","كلينكس","فاين","محارم","مناديل ورق"],["ماء","مويه","موي","مويا","ماي","مياه","مايه"],["جوال","تلفون","تليفون","موبايل","هاتف","ايفون"],
  ["شراب","جورب","جوارب","شرابات"],["حذاء","جزمه","كندره","نعال","جوتي","شوز","حذا"],["ملعقه","ملاعق","معلقه","ملعقات"],["دلو","سطل","جردل","دلاء"],["حبل","حبال","حبله"],
  ["لزق","لاصق","سلوتيب","تيب","شطرطون","شطرطن","سيلوتيب","لزقه"],["مظله","شمسيه","مظلات"],["مروحه","مهفه","مراوح","مهفات"],["ثلج","ايس"],["ملفات","ملف","اوراق","ورق","ورقه"],
  ["خيط","صوف","خيوط"],["قميص","تيشيرت","بلوزه"],["كرك","شاي","شاهي"],["تمر","تمور","تمرات","تمره"],["طوبه","طابوقه","طابوق","بلك","بلكه","حجر"],["علكه","لبان","علك"],
  ["عدسه","مكبره","عدسات"],["دبدوب","دبدوبه","دب"],["طبله","طبل","طبول"],["مقلاه","طاوه","مقالي"],["فرشاه","فرشه","فرش"],["صبار","صباره"],["عسل"],["عصا","عصاه","عصايه"],
  ["بالونه","بالون","نفاخه","بلونه","بلون"],["ريال","فلوس","فلس"],["مغناطيس","مغنطيس","مقناطيس"],["منبه","ساعه منبه","منبهات"],["قفاز","قفازات","جوانتي"],["بصله","بصل"],
  ["مصاصه","شفاط","مضخه","سيفون"],["رايه","علم","بيرق"],["كتاب","كتب"],["فانوس","فوانيس"],["يد بلايستيشن","جويستك","جوستيك","دراعه","يد بلاستيشن"],["بيضه","بيض"],
  ["مرايه","مراه","مرايا","مرآه"],["سلم","درج","سلالم"],["بوق","زماره","هرن","بواق"],["منشفه","فوطه","بشكير","مناشف","خاوليه","فوط"],["بطانيه","لحاف","بطانيات","فروه"],
  ["طفايه","طفايه حريق","طفايات"],["كشاف","ليت","فلاش","اضاءه","كشافات"],["مفتاح","مفاتيح"],["مطرقه","شاكوش","مطارق"],["مفك","درنفيس","مفكات"],["كرتون","كرتونه","كراتين"],
  ["قماش","خرقه","خرق","قماشه"],["اسفنج","اسفنجه","سفنج"],["ممسحه","مساحه","مماسح","مقشه"],["رمل","تراب","رملي"],["خرطوم","لي","هوز"],["جاك","رافعه","عفريته"],["كرسي","كراسي"],
  ["سجاده","زوليه","سجاد","زل"],["غطا","غطاء","غطاه"],["شنطه","حقيبه","شنط"],["منفاخ","منافيخ"],["وساده","مخده","مخدات"],["صحن","صحون"],["كوب","كاس","فنجان","كاسه","مق"],
  ["مكنسه","مكانس"],["زيت","زيوت"],["كيس","اكياس","كيسه"],["سلك","اسلاك"],["لوح","الواح","خشبه","خشب"],["سمكه","سمك"],["عظمه","عظم"],["قناع","ماسك"],["مضرب","مضارب"],["مسطره","مساطر"],
  ["شماغ","غتره","شماغات"],["كبسه","رز","عيش"],["سي دي","سيدي","cd","سيديات"],["ريموت","ريموتات"],["صابون","صابونه"],["كمامه","كمامات"],["مخدة","مخده"]].map(g=>g.map(norm));
 const STOP=new Set(["علبه","كيس","قطعه","كبير","كبيره","صغير","صغيره","احتياطي","بلاستيك","بدون","مع","من","في","على","لحاله","قديم","قديمه","جديد","جديده","حق","نص","كيف","تكسب",
  "اصدقاء","الاصدقاء","مكسور","مكسوره","باردة","بارده","ضخم","ضخمه","قوي","قويه","مثقوب","ممضوغه","سحريه","سكري","سدر","يرن","مسلوقه","مهرج","استسلام","رمضان","مكبره","العاب","حريق","يد"].map(norm));
 // English words (an English player types the item's English name): the/of… are skipped, a plural s/es is peeled
 ["the","of","and","with","box","pack","piece","big","small","old","new","spare","some","bit"].forEach(w=>STOP.add(w));
 const vars=w=>/^[a-z0-9]+$/.test(w)?new Set([w,w.replace(/(?:es|s)$/,""),w.replace(/ies$/,"y")]):peel(w,false);
 const keyCache=new Map();
 function keys(name){if(keyCache.has(name))return keyCache.get(name);const n=norm(name),K={words:new Set(),phr:new Set([n])};
  const ws=words(n).map(x=>x.w).filter(w=>w.length>=2&&!/^\d+$/.test(w)),cont=ws.filter(w=>!STOP.has(w)&&w.length>=3),use=cont.length?cont:ws;
  use.forEach(w=>vars(w).forEach(v=>v.length>=3&&!STOP.has(v)&&K.words.add(v)));
  SYN.forEach(g=>{if(g.some(s=>K.words.has(s)||s===n||(s.includes(" ")&&n.includes(s))))g.forEach(s=>s.includes(" ")?K.phr.add(s):peel(s,false).forEach(v=>v.length>=3&&K.words.add(v)))});
  keyCache.set(name,K);return K}
 const near=(a,b)=>a===b||a.length>=4&&b.length>=4&&a[0]===b[0]&&lev(a,b)<=(Math.min(a.length,b.length)>=7?2:1);
 // where (if anywhere) the plan names this item: -1 when it does not
 function itemAt(text,name,low){low=low||norm(text);const K=keys(name);for(const p of K.phr)if(p.length>=3){const i=low.indexOf(p);if(i>=0)return i}
  for(const {w,at} of words(low)){if(w.length<3)continue;for(const v of vars(w)){if(v.length<3)continue;if(K.words.has(v))return at;for(const k of K.words)if(near(v,k))return at}}return-1}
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
  A("sing","spin","🎵","تغنّي","غني طبل زمر","غن غنيت طبل طبلت زمر زمرت","sing drum honk play","🎵 لا لا!|دم دم!"),
  A("pray","spin","🙏","تدعي","دعي توكل","ادعي دعيت توكل اتوكل توكلت","pray","يا رب!")];
 /* how the HERO acts each action out in 3D (m): proj = the item flies (throw/shoot/roll), kick = he kicks it, melee = he walks up and
    works on the problem with the item in his hand, place = he presses the item onto it, drag = he pushes/lifts it, body = his own body
    does it (dance, jump, pray, shout…), stream = a jet from the item, orbit = the item whirls. p: his pose while doing it. */
 const HOW={throw:["proj"],shoot:["proj","point"],roll:["proj","put"],kick:["kick","kick"],hit:["melee","hit"],smash:["melee","hit"],hammer:["melee","hammer"],repair:["melee","hammer"],
  cut:["melee","cut"],mix:["melee","stir"],shake:["melee","shake"],heat:["melee","give"],dry:["melee","wipe"],wash:["melee","wipe"],squeeze:["melee","squeeze"],switch:["melee","press"],unplug:["melee","press"],
  dig:["melee","dig"],sweep:["melee","sweep"],tape:["place","reach"],tie:["place","tie"],cover:["place","put"],plug:["place","push"],insert:["place","push"],hang:["place","lift"],hold:["place","push"],
  wrap:["place","tie"],close:["place","push"],bury:["place","dig"],put:["place","put"],give:["place","give"],pull:["drag","pull"],push:["drag","push"],lift:["drag","lift"],remove:["drag","pull"],open:["drag","pull"],
  jump:["body","hop"],run:["body","run"],climb:["body","climb"],dance:["body","dance"],hide:["body","hide"],scare:["body","scare"],call:["body","phone"],shout:["body","shout"],sing:["body","sing"],pray:["body","pray"],
  spray:["stream","spray"],pour:["stream","pour"],extinguish:["stream","spray"],cool:["stream","spray"],blow:["stream","shout"],suck:["stream","spray"],paint:["stream","spray"],fill:["stream","pour"],spin:["orbit","spin"]};
 ACTS.forEach(a=>{const h=HOW[a.k]||["proj"];a.m=h[0];a.pose=h[1]||null});
 const byK={},FORM=new Map(),EN=new Map();ACTS.forEach(a=>{byK[a.k]=a;const put=f=>{f=norm(f);if(f.length>=2&&!FORM.has(f))FORM.set(f,a)};
  a.p.forEach(s=>{s=norm(s);put(s);["ا","ي","ت"].concat(s.length>2?["ن"]:[]).forEach(q=>put(q+s));put(s+"ت");put(s+"ي")});a.x.forEach(put);a.en.forEach(w=>EN.set(w,a))});
 const enStem=w=>[w,w.replace(/(?:ing|ed|es|s)$/,""),w.replace(/(?:ing|ed)$/,"e"),w.replace(/(.)\1(?:ing|ed)$/,"$1")];
 const LONG=[...FORM.keys()].filter(f=>f.length>=6);   // one typo of slack only for long words: «عليها» is not «علقها»
 // little words that look like a verb once peeled (عليها -> علي, لين, بعد…): never an action
 const STOPV=new Set(["علي","عليه","عليها","عليهم","فيه","فيها","منه","منها","معه","معها","عنه","عنها","لين","بعد","بعدين","عشان","هذا","هذي","كذا","كل","كله","كلها","شوي","زين","طيب","بس","يعني","مره","ثم","اذا","لو","وش","ليش","هنا","هناك","حيل","مافي","يوم","الحين","الى","الي","اللي","عصري","عصريه","فزعه","فزعتك","فزعتي"].map(norm));
 // the actions a plan says, in the order it says them (one entry per action word)
 function acts(text,low){low=low||norm(text);const out=[];
  for(const {w,at} of words(low)){let a=null;
   if(/^[a-z]+$/.test(w)){for(const s of enStem(w))if(EN.has(s)){a=EN.get(s);break}}
   else if(!STOPV.has(w)){for(const v of peel(w,true))if(FORM.has(v)){a=FORM.get(v);break}
    if(!a&&w.length>=6)for(const v of peel(w,true)){if(v.length<6)continue;const f=LONG.find(f=>f[0]===v[0]&&lev(v,f)<=1);if(f){a=FORM.get(f);break}}}
   if(a)out.push({k:a.k,t:a.t,a,at})}
  if(/turn on|switch on|light up/.test(low)){const at=low.search(/turn on|switch on|light up/);for(let i=out.length;i--;)if(out[i].at===at)out.splice(i,1);out.push({k:"switch",t:"spin",a:byK.switch,at})}
  const off=low.search(/turn off|switch off|put out/);if(off>=0){for(let i=out.length;i--;)if(out[i].at===off)out.splice(i,1);const a=byK[/put out/.test(low)?"extinguish":"unplug"];out.push({k:a.k,t:a.t,a,at:off})}
  return out.sort((x,y)=>x.at-y.at)}
 // where the plan names a picked item: its Arabic name, or (playing in English) the English name the player sees
 function item(text,it,low){low=low||norm(text);const n=it&&(it.n||it.label);if(!n)return-1;let at=itemAt(text,n,low);
  if(at<0&&typeof I18N!=="undefined"&&I18N.en()){const e=String(I18N.tr(n)||"");if(e&&e!==n)at=itemAt(text,e,low)}return at}
 // the actions, once each, in the order said: the verdict card and the live «اللعبة فاهمة» box show these
 const uniq=(text,low)=>{const seen=new Set();return acts(text,low).filter(x=>!seen.has(x.k)&&seen.add(x.k)).map(x=>x.k)};
 const chip=k=>byK[k]?byK[k].e+" "+byK[k].l:"";
 return{norm,words,peel,lev,itemAt,item,keys,acts,uniq,chip,ACTS,byK}})();
