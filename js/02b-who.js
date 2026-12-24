"use strict";
/* ===== WHO: who does what in a plan =====
   «اتصلت على الدفاع المدني وجت سيارة الإطفاء ورشّت الموية، والضيف رقص»
     the hero calls · a fire truck comes · it sprays · the guest dances
   LEX (02a) knows the actions. WHO knows whose they are: somebody of the scene, an outsider the plan calls for (CAST: a tow truck, a
   helicopter, a flying saucer, the guys of the quarter…), everybody, «we», or the hero. It goes by the verb's own form (يسحب he, سحبت I or
   she, رشت she, سحبوا they, نسحب we), by the noun beside it, by who acted last («وجت … ورشّت»), by «خل الجمل يسحب», «طلبت من العامل يصلح»
   and «سحبتها بالونش». The film (cine3d-film.js) puts whoever it names on the set. */
const WHO=(()=>{
 const N=s=>LEX.norm(s);
 /* the outsiders · g: gender (x = said both ways) · m: how it gets about (car · fly · man · beast) · e, l: its emoji and name · a: what it does when the
    plan says nothing more · names in Arabic (without ال; + = only with ال), and in English */
 const C=(g,m,e,l,a,ar,en)=>({g,m,e,l,a,ar:ar.split("|"),en:en.split("|")});
 const CAST={
  // (m "odd": creatures the cast has no players for; they stand on the set as models of odds3d.js and act there themselves)
  dino:C("m","odd","🦖","الديناصور","scare","ديناصور|دينصور|تنين","dinosaur|dino|dragon"),elephant:C("m","odd","🐘","الفيل","pull","فيل|افيال","elephant"),monkey:C("m","odd","🐒","القرد","play","قرد|سعدان|غوريلا","monkey|gorilla"),
  giraffe:C("f","odd","🦒","الزرافة","look","زرافه|زرافات","giraffe"),penguin:C("m","odd","🐧","البطريق","dance","بطريق|بطاريق","penguin"),bear:C("m","odd","🐻","الدب","push","+دب|باندا","bear|panda|polar bear"),
  rabbit:C("m","odd","🐰","الأرنب","jump","ارنب|ارانب","rabbit|bunny"),duck:C("f","odd","🦆","البطة","dance","+بطه|+وزه","duck|goose|swan"),mouse:C("m","odd","🐭","الفار","take","+فار|+فيران|جرذ","mouse|rat|hamster"),frog:C("m","odd","🐸","الضفدع","jump","ضفدع|ضفادع","frog|toad"),
  octopus:C("m","odd","🐙","الأخطبوط","hold","اخطبوط","octopus|squid"),spider:C("m","odd","🕷️","العنكبوت","scare","عنكبوت|عناكب","spider"),bee:C("f","odd","🐝","النحلة","scare","نحله|+نحل","bee|wasp"),
  turtle:C("f","odd","🐢","السلحفاة","help","سلحفاه|سلاحف","turtle|tortoise"),snake:C("m","odd","🐍","الثعبان","scare","ثعبان|ثعابين|افعي","snake"),shark:C("m","odd","🦈","القرش","eat","+قرش|+حوت|دلفين","shark|whale|dolphin"),
  tornado:C("m","odd","🌪️","الإعصار","lift","اعصار|+زوبعه","tornado|hurricane|cyclone|twister"),snowman:C("m","odd","⛄","رجل الثلج","cool","رجل ثلج","snowman"),
  wolf:C("m","odd","🐺","الذيب","scare","ذيب|ذيب بري|+ذيابه|ضبع","wolf|hyena|wolves"),crab:C("m","odd","🦀","السلطعون","hold","سلطعون|قبقب|كابوريا","crab|lobster"),snail:C("m","odd","🐌","الحلزون","look","حلزون","snail"),
  hedgehog:C("m","odd","🦔","القنفذ","push","قنفذ","hedgehog|porcupine"),fruitbat:C("m","odd","🦇","الخفاش","scare","خفاش|وطواط|خفافيش","vampire bat|fruit bat"),peacock:C("m","odd","🦚","الطاووس","dance","طاووس|طاوس","peacock"),
  kangaroo:C("m","odd","🦘","الكنغر","jump","كنغر|كنغرو","kangaroo"),rhino:C("m","odd","🦏","وحيد القرن","push","وحيد قرن|خرتيت|كركدن","rhino|rhinoceros"),hippo:C("m","odd","🦛","فرس النهر","push","فرس نهر|سيد قشطه","hippo|hippopotamus"),
  lizard:C("m","odd","🦎","الضب","scare","+ضب|ضبان|سحليه|وزغ|حرباء","lizard|gecko|chameleon"),roach:C("m","odd","🪳","الصرصور","scare","صرصور|صراصير|صرصار","cockroach|roach|roaches"),butterfly:C("f","odd","🦋","الفراشة","dance","فراشه|فراشات","butterfly|butterflies"),
  fish:C("f","odd","🐟","السمكة","dance","سمكه|اسماك","fish"),ghost:C("m","odd","👻","الشبح","scare","شبح|اشباح","ghost|spirit"),monster:C("m","odd","👾","الوحش","scare","وحش|وحوش|+غول","monster|ogre|beast"),
  king:C("m","man","👑","الملك","order","ملك|سلطان|امبراطور","king|sultan|emperor"),princess:C("f","man","👸","الأميرة","calm","اميره|ملكه|حوريه","princess|queen|mermaid"),knight:C("m","man","🛡️","الفارس","push","+فارس|+فرسان|فارس مدرع","knight|knights"),
  pirate:C("m","man","🏴‍☠️","القرصان","take","قرصان|قراصنه","pirate|pirates"),ninja:C("m","man","🥷","النينجا","jump","نينجا|ساموراي","ninja|ninjas|samurai"),astronaut:C("m","man","🧑‍🚀","رائد الفضاء","repair","رايد فضاء|رواد فضاء","astronaut|spaceman"),
  clown:C("m","man","🤡","المهرج","dance","مهرج|مهرجين|بهلوان","clown|clowns|jester"),thief:C("m","man","🦹","الحرامي","take","حرامي|حراميه|سارق|+لص|لصوص","thief|thieves|robber|robbers|burglar|burglars|crook"),zombie:C("m","man","🧟","الزومبي","scare","زومبي|زومبيات|مومياء","zombie|zombies|mummy"),
  firetruck:C("x","car","🚒","سيارة الإطفاء","spray","سياره اطفاء|دفاع مدني|+اطفاء|مطافي|سياره مطافي|رجال اطفاء|فرقه اطفاء|اطفاييه|سياره دفاع مدني","fire truck|firetruck|fire engine|fire department|fire brigade|firefighters|firemen|civil defense|civil defence"),
  ambulance:C("x","car","🚑","الإسعاف","heal","اسعاف|سياره اسعاف|هلال احمر|مسعفين|مسعف","ambulance|paramedics|paramedic|medics|medic|red crescent"),
  towtruck:C("m","car","🛻","الونش","pull","ونش|سطحه|سياره سحب|ساحبه|سياره ونش","tow truck|towtruck|wrecker|flatbed|winch truck"),
  crane:C("x","car","🏗️","الكرين","lift","رافعه|كرين|رافعه شوكيه|سياره رافعه","crane|forklift"),
  bulldozer:C("x","car","🚜","الشيول","push","شيول|جرافه|بلدوزر|بوكلين|تركتر|تراكتور|حفار","bulldozer|digger|excavator|tractor|loader"),
  helicopter:C("x","fly","🚁","الهليكوبتر","lift","هليكوبتر|هيلوكوبتر|هليكبتر|هيليكوبتر|هلوكوبتر|هلكوبتر|مروحيه|طياره هليكوبتر|طايره هليكوبتر|طياره مروحيه|طيران عمودي","helicopter|chopper|heli"),
  plane:C("f","fly","✈️","الطيارة","fly","طياره|طايره|طياره حربيه|طياره خاصه","plane|airplane|jet|aeroplane"),
  drone:C("x","fly","🛸","الدرون","film","درون|درونز|طياره درون|طايره درون|طياره بدون طيار","drone|drones|quadcopter"),
  ufo:C("x","fly","🛸","الصحن الطائر","lift","صحن طاير|صحن فضايي|مركبه فضاييه|سفينه فضاييه|سفينه فضاء|يو اف او|كاين فضايي|كاينات فضاييه|مخلوق فضايي|مخلوقات فضاييه|فضايي|فضاييين|فضاييون","ufo|flying saucer|saucer|spaceship|space ship|alien|aliens|alien ship"),
  rocket:C("m","fly","🚀","الصاروخ","lift","صاروخ|صواريخ","rocket|missile"),
  robot:C("m","man","🤖","الروبوت","repair","روبوت|رجل الي|انسان الي|ربوت|روبوتات","robot|robots|android"),
  genie:C("m","man","🧞","الجني","magic","جني|مارد|عفريت|ساحر|مشعوذ|جني مصباح|مارد مصباح","genie|djinn|jinn"),
  superhero:C("m","man","🦸","البطل الخارق","lift","سوبرمان|سوبر مان|باتمان|بات مان|سبايدرمان|سبايدر مان|بطل خارق|ابطال خارقين|هالك|ايرون مان","superman|batman|spiderman|spider man|superhero|super hero|hulk|iron man"),
  doctor:C("m","man","🩺","الدكتور","heal","دكتور|دكتوره|طبيب|طبيبه|ممرض|ممرضه|دكاتره","doctor|nurse|dr"),
  firefighter:C("m","man","🧑‍🚒","رجل الإطفاء","spray","اطفايي|رجل اطفاء","firefighter|fireman"),
  taxi:C("m","car","🚕","التاكسي","whistle","تاكسي|تكسي|اوبر|كريم|ليموزين|سياره اجره|تاكس","taxi|cab|uber|careem|taxicab"),
  horse:C("m","beast","🐎","الحصان","pull","حصان|خيل|فرس|حصانه|احصنه|خيول","horse|horses|pony"),
  cow:C("f","beast","🐄","البقرة","pull","بقره|بقر|ثور|عجل","cow|bull|ox"),
  lion:C("m","beast","🦁","الأسد","scare","+اسد|+اسود","lion|lions"),
  balloon:C("m","fly","🎈","المنطاد","lift","منطاد|بالون هوايي|بالون طاير","hot air balloon|airship|blimp"),
  parachutist:C("m","fly","🪂","المظلي","push","مظلي|مظليين|باراشوت|برشوت|بارشوت|قافز مظلي","parachutist|parachute|paratrooper|skydiver"),
  giant:C("m","man","🧌","العملاق","lift","عملاق|رجل عملاق|مارد عملاق","giant"),
  cloud:C("f","fly","🌧️","المطر","pour","سحابه مطر|+مطر|غيمه|سحابه|سحاب","rain cloud|raincloud|rain|cloud"),
  tanker:C("m","car","🚚","وايت الموية","pour","وايت|وايت مويه|وايت ماء|صهريج|صهريج ماء","water tanker|tanker|water truck"),
  crowd:C("m","man","💪","الشباب","push","شباب|فرقه|فرقه موسيقيه|ربع|اخويا|اخوياي|اصدقاء|اصدقايي|اصحاب|اصحابي|ربعي|زملاء|زملايي|جيراني|جيران|جماعه|عيال حاره|شباب حاره|عيال عم|عيال عمي|اخوان|رجاجيل|رجال حاره|عمال|عمال نظافه|جمهور|كشافه|فريق|فزعه|فزعه شباب|فزعه جيران","the guys|guys|friends|my friends|neighbors|neighbours|the boys|buddies|homies|crew|workers|squad|fellas|crowd")};
 /* people, animals and cars the scenes have too (SSPEC kinds): in the scene it is that one, otherwise one comes. k: [gender, how, emoji, name, what it does, more names] */
 const KIN={
  police:["x","man","👮","الشرطي","order","شرطه|شرطي|عسكري|عساكر|مرور|رجل امن|ظابط|ضابط"],worker:["m","man","👷","العامل","repair","عامل|سباك|كهربايي|نجار|ميكانيكي|فني|مهندس|حداد|عامل نظافه|مبلط|دهان"],
  chef:["m","man","👨‍🍳","الشيف","mix","طباخ|شيف"],security:["m","man","💂","الأمن","order","حارس|حارس امن|سكيورتي|بواب"],dj:["m","man","🎧","الدي جي","sing","دي جي|ديجي"],boss:["m","man","🧑‍💼","المدير","order","مدير|مديري"],
  grandma:["f","man","👵","الجدة","calm","جده|جدتي|جدتنا|عجوز|حبوبه"],elder:["m","man","👴","العم","order","عم|عمي|جد|جدي|شايب|شيبه|ابو سعود|خال|خالي"],
  woman:["f","man","👩","أمي","wash","ام|امي|والده|والدتي|اخت|اختي|زوجه|زوجتي|حرمه|مدام|مره|مرتي|خاله|خالتي|عمه|عمتي|شغاله|خدامه|عامله|بنت عمي"],
  man:["m","man","🧔","رجّال","push","رجال|رجل|زلمه|واحد|ابوي|ابويه|والد|والدي|اخوي|اخي|خوي|خويي|صديق|صديقي|صاحب|صاحبي|جار|جاري|جارنا|زميل|زميلي|سواق|راعي|ولد عمي|ولد خالي|موظف|زبون|رفيق|رفيقي|مسوول|امير|بطل"],
  guest:["m","man","🧕","الضيف","clap","ضيف|معزوم"],boy:["m","man","👦","الولد","jump","ولد|ولدي|طفل|بزر|ورع|جاهل"],girl:["f","man","👧","البنت","dance","بنت|بنتي|طفله|بنوته"],bride:["f","man","👰","العروس","dance","عروس|عروسه"],groom:["m","man","🤵","العريس","dance","عريس|معرس"],
  camel:["m","beast","🐪","الجمل","pull","جمل|ناقه|بعير|ابل|حاشي|جمال|نياق|هجن"],dog:["m","beast","🐕","الكلب","scare","كلب|كلاب|جرو|كلبي|سلوقي"],cat:["f","beast","🐈","القطوة","jump","قطوه|قطو|قطه|بسه|بسي|قطوتي|قطاوه|قطط|+قط"],
  goat:["m","beast","🐐","التيس","push","تيس|ماعز|عنز"],sheep:["m","beast","🐑","الخروف","eat","خروف|غنم|نعجه|طلي|خرفان"],fox:["m","beast","🦊","الثعلب","take","ثعلب|حصني"],chicken:["f","beast","🐔","الدجاجة","eat","دجاجه|دجاج|ديك"],
  falcon:["m","fly","🦅","الصقر","take","صقر|شاهين|صقور|نسر|بوم|بومه"],parrot:["m","fly","🦜","الببغاء","say","ببغاء|ببغا|ببغاوات|+دره"],bird:["m","fly","🐦","الطير","take","+طير|طيور|حمامه|حمام|عصفور|عصافير|غراب"],
  police_car:["f","car","🚓","الدورية","order","دوريه|سياره شرطه|سياره مرور|سياره دوريه"],pickup:["m","car","🛻","الونيت","pull","ونيت|هايلوكس|شاص|ددسن"],suv:["m","car","🚙","الجيب","pull","+جيب|جمس|لاندكروزر|جيب ثاني|سياره ثانيه|باترول|نيسان"],
  bus:["m","car","🚌","الباص","pull","باص|حافله"],sedan:["f","car","🚗","السيارة","pull","سياره|موتر|كامري"]};
 const ALSO={police:"police|cop|cops|policeman|traffic police",worker:"worker|plumber|electrician|mechanic|carpenter|technician|handyman|engineer",chef:"chef|cook",security:"security|guard|security guard",dj:"dj",boss:"boss|manager",grandma:"grandma|grandmother|granny|nana",elder:"uncle|grandpa|grandfather|old man",
  woman:"mom|mother|mum|my mom|sister|wife|aunt|woman|lady|maid",man:"man|guy|dad|father|friend|buddy|brother|neighbor|neighbour|colleague|coworker|someone|somebody|driver|dude",guest:"guest",boy:"boy|kid|son|child",girl:"girl|daughter",bride:"bride",groom:"groom",
  camel:"camel|camels",dog:"dog|dogs|puppy",cat:"cat|cats|kitty|kitten",goat:"goat|goats",sheep:"sheep|lamb",fox:"fox",chicken:"chicken|hen|rooster",falcon:"falcon|hawk|eagle|owl",parrot:"parrot|parrots|macaw|parakeet",bird:"bird|birds|pigeon",police_car:"police car|patrol car|patrol",pickup:"pickup|pickup truck",suv:"another car|another jeep",bus:"bus",sedan:""};
 const info=k=>{const c=CAST[k];if(c)return{k,g:c.g,m:c.m,e:c.e,l:c.l,a:c.a,out:true};const q=KIN[k];return q?{k,g:q[0],m:q[1],e:q[2],l:q[3],a:q[4],out:false}:null};
 /* story verbs LEX has no use for (nobody needs an item for them) · [key, present stems, past (he), forms that are surely me or an order, surely she, English]
    INTR: verbs nobody does TO something, so the noun after one of them is who does it («رقص الضيف») */
 const SV=[["come","جي اتي وصل حضر رجع نزل ظهر هبط طل وقف مر عدي","جا جاء اتي وصل حضر رجع نزل ظهر هبط طل اقبل لفي مر عدي عدا","جيت تعال تعالي تعالو وصلنا رجعت","جت جات جاءت اتت مرت عدت","come comes came coming arrive arrives arrived appear appears appeared land lands landed enter enters entered"],
  ["bring","جيب حضر ستدعي طلب رسل ستاجر حتاج بغي لقي","جاب احضر استدعي طلب ارسل استاجر لقي عثر","جبت جبنا هات جيبو احضرت استدعيت استدع ارسلت استاجرت لقيت لقينا استعنت استعنا استنجدت استنجدنا جندت ابي ابغي ابغا ابا نبي نبغي نبغا بغيت احتجت كلفت وصيت وديت","جابت","bring brings brought order orders ordered hire hires hired summon summons summoned rent rents rented invite invites invited request requested need want send sent get got"],
  ["leave","روح غادر بتعد نصرف نحاش نقلع","راح مشي غادر ابتعد انصرف انحاش انقلع هج","رحت مشيت رحنا مشينا","راحت مشت","leave leaves left go goes went gone"],
  ["fly","طير حلق","طار حلق","طرت طرنا","طارت","fly flies flew flying hover hovers hovered circle circles circled"],
  ["fall","طيح سقط تزحلق نزلق تعثر","طاح سقط وقع تزحلق انزلق تعثر","طحت طحنا","طاحت","fall falls fell trip tripped slip slipped"],
  ["stand","قوم نهض","قام نهض","قمت قمنا قم قومي قومو","قامت","stand stands stood"],["wake","صحي ستيقظ","صحي صحا فز استيقظ","صحيت","صحت","wake wakes woke"],
  ["cry","بكي","بكي بكا","بكيت","بكت","cry cries cried weep weeps wept"],["laugh","ضحك قهقه","ضحك قهقه","","","laugh laughs laughed giggle giggled"],
  ["cheer","فرح حتفل نبسط ستانس شجع هلل زغرط","فرح احتفل انبسط استانس شجع هلل زغرط","","","cheer cheers cheered celebrate celebrates celebrated"],["clap","صفق","صفق","","","clap claps clapped applaud applauded"],
  ["help","ساعد عاون نقذ فزع","ساعد عاون انقذ فزع","","","help helps helped save saves saved rescue rescues rescued assist assisted"],["heal","عالج داوي سعف فحص كشف ضمد","عالج داوي اسعف فحص كشف ضمد","","","heal heals healed treat treats treated cure cures cured bandage"],
  ["chase","لحق طارد لاحق","لحق طارد لاحق","","","chase chases chased follow follows followed"],["calm","حضن ضم هدي طمن واسي طبطب بوس","حضن ضم هدي هدا طمن واسي طبطب باس","ضميت هديت","ضمت هدت باست","hug hugs hugged calm calms calmed comfort comforted kiss kissed"],
  ["look","شوف طالع ناظر راقب تفرج","شاف طالع ناظر راقب تفرج","شفت شفنا","شافت","look looks looked watch watches watched see saw stare stared"],["say","قول حكي سولف","قال حكي سولف","قلت قلنا","قالت","say says said tell tells told ask asks asked"],
  ["angry","زعل عصب هاوش","زعل عصب هاوش","","","argue argued"],["panic","خاف نفجع رتبك رتاع","خاف انفجع ارتبك ارتاع","خفت","خافت","panic panics panicked"],["faint","دوخ غمي","داخ اغمي","دخت","داخت","faint faints fainted"],
  ["drive","سوق","ساق","سقت سقنا","ساقت","drive drives drove ride rides rode"],["take","اخذ خطف سرق لقط صيد حمل نقل","اخذ خذا خطف سرق لقط صاد حمل نقل","خذيت صدت","خذت صادت","take takes took steal steals stole snatch snatched carry carries carried capture captured abduct abducts abducted kidnap"],
  ["bite","عض نبح نطح","عض نبح نطح","","عضت","bite bites bit bark barks barked"],["order","نظم رتب صفر حرس وجه","نظم رتب صفر حرس وجه","","","organize organized direct directs directed guard guards guarded whistle whistled"],
  ["pour","مطر","امطر مطر","","امطرت مطرت","rain rains rained"],["magic","سحر حقق","سحر حقق","","","grant grants granted"],["lift","","شال","شلنا","شالت",""],["shout","","صاح","صحنا","صاحت",""],["crash","صدم دعم","صدم دعم","","","crash crashes crashed"]];
 const SELF=/^(fly|dance|jump|spin|shake|rise|fall|leave|run|vanish|grow|shrink|blast|burn|freeze|melt|sink|split|copy|sing)$/,UNTIL=/^(?:لين|الين|حتي|لما|عشان|علشان|كي|لكي|قبل|بعد|ما|لا|لن|لم|ان|لو|اذا|يمكن|بدل)$/;
 const INTR=new Set(["come","leave","fly","fall","stand","wake","cry","laugh","cheer","clap","look","angry","panic","faint","dance","sing","jump","run","hide","sleep","sit","climb","rise","shout","pray","play","drive","help","film"]);
 /* what each kind of creature or machine can do at all: «ضحك» is never the truck's */
 const CAN={odd:/^(come|leave|run|go|jump|climb|sit|sleep|stand|wake|eat|drink|pull|push|lift|take|hit|kick|bite|scare|shout|say|sing|dance|cheer|clap|laugh|cry|fall|look|chase|hide|hold|dig|help|fly|rise|panic|angry|sweep|smash|remove|calm|bring|fetch|throw|spin|play|repair|heal|build|blast|burn|blow|spray|cool|open|carry|move|crash|shake|swim|insert|enter|seek|swallow|clean|wash|drive|order|hug)$/,car:/^(come|leave|run|pull|push|lift|take|suck|spray|pour|extinguish|fill|cool|wash|repair|help|heal|dig|bury|crash|hit|smash|remove|open|order|shout|go|cover|sweep|scare|chase|put|give|throw|bring|drive|spin|rise|whistle|stop|move|blast|burn|expel|tidy|build|wait|seek|check|swap|connect|fetch)$/,
  fly:/^(come|leave|fly|rise|run|pull|push|lift|take|remove|spray|pour|extinguish|cool|film|look|help|repair|heal|put|give|throw|spin|scare|chase|hold|crash|hit|smash|heat|blow|suck|bring|dance|drive|switch|cover)$/,
  beast:/^(come|leave|run|jump|climb|sit|sleep|stand|wake|eat|drink|pull|push|lift|take|hit|kick|bite|scare|shout|dance|cheer|fall|look|chase|hide|hold|dig|help|fly|panic|angry|sweep|smash|remove|calm|bring|throw|spin|play)$/};
 /* ---- the forms: every form of a verb -> who it can be ----
    3: he or they (يسحب، سحبوا) · f: she (رشت، شالت) · t: I or she (سحبت) · b: he, or an order, or the bare name of the act (سحب) · 1: I, or an order (اسحب، رشيت) · w: we */
 const LEXF=new Map(),STO=new Map(),ENV=new Map();let ready=false;
 function init(){if(ready)return;ready=true;
  const gen=(put,s,past)=>{const weak=/ي$/.test(s),two=s.length===2,b=weak?s.slice(0,-1):s;
   put("ي"+s,"3");put("ت"+s,"t");put("ن"+s,"w");put("ا"+s,"1");for(const e of["ون","وا","و"])put("ي"+b+e,"3");
   if(past)pst(put,s,weak,two,b)};
  const pst=(put,s,weak,two,b)=>{put(s,"b");put(b+"و","3");put(b+"وا","3");if(weak){put(s+"ت","1");put(b+"ت","f");put(s+"نا","w")}else{put(s+"ت",two?"f":"t");put(s+"يت","1");put(s+"نا","w");put(s+"ينا","w")}};
  const hollow=/^.[يو].$/,L=(f,p)=>{f=N(f);if(f.length>=2&&!LEXF.has(f))LEXF.set(f,p)};
  LEX.ACTS.forEach(a=>{a.p.forEach(s=>{s=N(s);gen(L,s,!(hollow.test(s)&&/^(شيل|صيح)$/.test(s)));if(/^(شيل|صيح)$/.test(s)){L(s,"1")}});
   const X=new Set(a.x.map(N));a.x.forEach(f=>{f=N(f);L(f,/^ن..+/.test(f)&&X.has("ا"+f.slice(1))?"w":/^ا..+/.test(f)&&X.has("ن"+f.slice(1))?"1":/نا$/.test(f)?"w":/يت$/.test(f)||/^..ت$/.test(f)?"1":/ت$/.test(f)?"t":/^ا[^نست]..$/.test(f)||/^ا.$/.test(f)?"1":"b")})});
  SV.forEach(([k,p,q,me,she,en])=>{const put=(f,pp)=>{f=N(f);if(f.length>=2&&!STO.has(f))STO.set(f,{k,p:pp})};
   me.split(" ").forEach(f=>f&&put(f,/نا$/.test(f)?"w":"1"));she.split(" ").forEach(f=>f&&put(f,"f"));
   q.split(" ").forEach(s=>{if(!s)return;s=N(s);const weak=/ي$/.test(s);pst(put,s,weak,false,weak?s.slice(0,-1):s.replace(/ا$/,""))});p.split(" ").forEach(s=>s&&gen(put,N(s),false));en.split(" ").forEach(w=>w&&!ENV.has(w)&&ENV.set(w,k))})}
 const OBJ=/(?:وها|وهم|وه|ها|هم|هن|ني|كم|ه|ك)$/;
 // a word as a verb: {k, p (who, as above), suf (it carries its object: سحبتها), wa (it is joined: وسحب)}
 function verb(w,lexk){init();
  if(/^[a-z]/.test(w)){if(lexk)return{k:lexk,p:"e"};const k=ENV.get(w);return k?{k,p:"e"}:null}
  const seen=[];for(const wa of[false,true]){const x=wa?(/^[وف]..+/.test(w)?w.slice(1):null):w;if(!x)continue;for(const y of[x,x.replace(/^(?:راح|بي(?=.{2})|بت(?=.{3})|بن(?=.{3})|س(?=[يتن]..))/,m=>m==="بي"?"ي":m==="بت"?"ت":m==="بن"?"ن":"")]){if(y.length<2)continue;seen.push([y,wa,false]);const z=y.replace(OBJ,"");if(z!==y&&z.length>=2)seen.push([z,wa,true])}}
  if(lexk){for(const [y,wa,suf] of seen)if(LEXF.has(y))return{k:lexk,p:LEXF.get(y),wa,suf};
   const x=w.replace(/^[وف](?=...)/,"");return{k:lexk,wa:x!==w,suf:OBJ.test(x),p:/^ي/.test(x)?"3":/^ت/.test(x)?"t":/^ن/.test(x)&&x.length>4?"w":/(?:نا)$/.test(x)?"w":/يت(?:ها|ه|هم)?$/.test(x)?"1":/ت(?:ها|ه|هم)?$/.test(x)?"t":/وا?$/.test(x)?"3":/^ا(?:خذ|خد|ست..+|نت..+|.ت..+)$/.test(x)?"b":/^ا/.test(x)?"1":"b"}}
  if(NOV.has(w)||NOV.has(w.replace(/^[وف]/,"")))return null;
  for(const [y,wa,suf] of seen){const f=STO.get(y);if(f)return{k:f.k,p:f.p,wa,suf}}
  return null}
 /* ---- the nouns ---- */
 let MA=null,ME=null;
 function nouns(){if(MA)return;MA=new Map();ME=new Map();const key=s=>LEX.base(s.replace(/_/g," ")).split(/\s+/).map(x=>x.replace(/^ال(?=..)/,"")).join(" ");
  const ar=(s,v)=>{const al=s[0]==="+",k=key(al?s.slice(1):s);if(k.length>=2&&!MA.has(k))MA.set(k,Object.assign({al},v))},en=(s,v)=>{s=s.trim();if(s&&!ME.has(s))ME.set(s,v)};
  for(const c in CAST){CAST[c].ar.forEach(s=>ar(s,{c}));CAST[c].en.forEach(s=>en(s,{c}))}
  for(const k in KIN){KIN[k][5].split("|").forEach(s=>ar(s,{k}));(ALSO[k]||"").split("|").forEach(s=>en(s,{k}))}
  if(typeof SSPEC!=="undefined"){SSPEC.KINDS.forEach(k=>en(k.replace(/_/g," "),{k}));for(const a in SSPEC.AL)(/^[a-z0-9_]+$/.test(a)?en:ar)(a.replace(/_/g," "),{k:SSPEC.AL[a]})}}
 // «وبالهليكوبتر» -> هليكوبتر, joined, by means of; «جارنا» -> جار
 function cand(w){const L=[],add=(s,f)=>{if(s.length>=2&&!L.some(q=>q.s===s&&q.al===!!f.al))L.push({s,al:!!f.al,by:!!f.by,to:!!f.to,wa:!!f.wa})};
  const go=(x,wa)=>{add(x,{wa});let m=x.match(/^(بال|كال|فال|لل|ال)(..+)$/);if(m)add(m[2],{wa,al:1,by:m[1]==="بال",to:m[1]==="لل"});else if((m=x.match(/^([بل])(..+)$/)))add(m[2],{wa,by:m[1]==="ب",to:m[1]==="ل"})};
  go(w,false);if(/^[وف]..+/.test(w))go(w.slice(1),true);
  L.slice().forEach(q=>{let m=q.s.match(/^(..+)ت(ي|ه|ها|هم|نا|ك|كم)$/);if(m)add(m[1]+"ه",q);m=q.s.match(/^(..+?)(ي|ه|ها|هم|نا|ك|كم)$/);if(m&&m[1].length>=3)add(m[1],Object.assign({},q,{al:true}))});return L}
 const NOT=new Set(["بس","جد","عم","ام","خال","ابو","اب","صغير","واحد","مره","امن","فريق","جماعه","ربع","عمال","فزعه"]);const NOV=new Set(["فزعه","فزعتي","فزعتك","مره","مرات","مرتين","مرته","مرتي"]);   // too short or too common to be somebody without ال (or a «جا / جبت» before it)
 // the noun that starts at word i: {c | k | all, n (words), al, by, to, wa}; loose: right after a verb that brings or comes, a bare name is enough
 function noun(ws,i,loose){nouns();const w=ws[i].w;
  // («طيارة ورقية» is a kite: nobody flies it here)
  if(/^[وف]?(?:ب|ل|ال|بال|لل)?(?:طياره|طايره|طيارات)$/.test(w)&&/^(?:ال)?(?:ورق|ورقيه|من)$/.test((ws[i+1]||{}).w||"")&&(ws[i+1].w!=="من"||/^(?:ال)?ورق$/.test((ws[i+2]||{}).w||"")))return null;
  // («برجلي»: my foot, and not «my man»)
  if(/^[وف]?ب?رج(?:لي|ولي|ليني)$/.test(w)&&!(i&&/^(?:هذا|يا|زوجي)$/.test(ws[i-1].w)))return null;
  if(/^[a-z0-9]/.test(w)){for(let n=3;n>0;n--){if(i+n>ws.length)continue;const s=ws.slice(i,i+n).map(q=>q.w).join(" ");for(const y of[s,s.replace(/s$/,"")]){const v=ME.get(y);if(v)return Object.assign({n,by:false},v)}}return null}
  const A=cand(w);
  for(let n=3;n>1;n--){if(i+n>ws.length)continue;const rest=ws.slice(i+1,i+n).map(q=>q.w.replace(/^ال(?=..)/,"")).join(" ");for(const q of A){const v=MA.get(q.s+" "+rest);if(v)return Object.assign({n},q,v)}}
  for(const q of A){const v=MA.get(q.s);if(!v||v.al&&!q.al&&!loose||NOT.has(q.s)&&!q.al&&!loose)continue;return Object.assign({n:1},q,v,{al:q.al})}
  return null}
 const HERO=/^[وف]?(انا|اني|i|me|myself)$/,WE=/^[وف]?(احنا|نحن|حنا|we|us)$/,ALL=/^[وف]?(الكل|الجميع|كلنا|everyone|everybody|all)$/,THEM=/^[وف]?(كلهم|الناس|ناس|الحضور|الضيوف|ضيوف|المعازيم|معازيم|العيال|عيال|الاطفال|اطفال|البزران|بزران|people|guests|kids|children)$/,
  LET=/^[وف]?(خل|خلي|خله|خليه|خلها|خليها|خلهم|خليهم|خليت|خلينا|نخلي|اخلي|let|make|made|have|had)$/,NEG=/^[وف]?(ما|لا|لم|لن|مو|مب|بدون|بلا|not|dont|didnt|never|without|no)$/,ON=/^[وف]?(علي|فوق|في|لين|الي|تحت|جنب|عند|ورا|قدام|حول|on|over|onto|at|to|in|into|under|behind)$/,
  THEN=/^(ثم|وثم|بعدين|وبعدين|بعدها|وبعدها|then|after|afterwards)$/,PRO=/^(he|she|it|they|who|that|which)$/,AND=/^(and|و|then|also)$/,FROM=/^[وف]?(من|عن|from)$/;
 /* read(text, {cast: [{k, fam}…] whoever and whatever is in the scene, items: [names of the picked items], rain: it already rains there})
    -> {ev, take, own}
       ev: [{k, by, to, w, a, e, auto}] in the order said: k "come" (c: who) or any action; by: {i} somebody of the scene, {c} an outsider, "all", "them" (all but
           the hero), "we" (him and whoever came), "hero"; to: {i} | {c} | null; w: the verb's word, a…e: the words that tell it
       take: words that are not the hero's verbs · own: words that name those people (not what the hero works on) */
 function read(text,o){o=o||{};init();const low=N(text),ws=LEX.words(low),cast=o.cast||[],R={ev:[],take:new Set(),own:new Set(),low,ws};if(!ws.length)return R;
  const lex=new Map();LEX.acts(text,low).forEach(a=>{let k=-1;for(let i=0;i<ws.length;i++)if(ws[i].at<=a.at)k=i;if(k>=0&&!lex.has(k))lex.set(k,a.k==="fetch"?"bring":a.k)});
  const item=new Map();(o.items||[]).forEach(nm=>{const at=LEX.item(text,{n:nm},low);if(at<0)return;let k=-1;for(let i=0;i<ws.length;i++)if(ws[i].at<=at)k=i;const n=String(nm).split(/\s+/).length;for(let i=k;i<Math.min(ws.length,k+n);i++)if(i===k||!lex.has(i))item.set(i,nm)});
  /* words -> tokens */
  const T=[];let loose=false;
  for(let i=0;i<ws.length;i++){const w=ws[i].w,gap=i?low.slice(ws[i-1].at+ws[i-1].w.length,ws[i].at):"";if(/[،,.;!؟?\n]/.test(gap))T.push({t:"stop",w:i});
   if(THEN.test(w)){T.push({t:"stop",w:i,then:1});loose=false;continue}if(NEG.test(w)){T.push({t:"neg",w:i});continue}if(LET.test(w)&&!lex.has(i)){T.push({t:"let",w:i});loose=true;continue}
   if(FROM.test(w)){T.push({t:"from",w:i});continue}if(ON.test(w)){T.push({t:"on",w:i});continue}if(AND.test(w)){T.push({t:"and",w:i});continue}
   const wa=/^[وف]/.test(w);if(HERO.test(w)){T.push({t:"n",hero:1,w:i,wa});continue}if(WE.test(w)){T.push({t:"n",we:1,w:i,wa});continue}if(ALL.test(w)){T.push({t:"n",all:"all",w:i,wa});continue}if(PRO.test(w)){T.push({t:"pro",w:i});continue}
   const it=item.get(i);if(it!=null&&!/^(زميل|ناقه|ناقة)$/.test(it)){if(!(T.length&&T[T.length-1].t==="item"&&T[T.length-1].nm===it))T.push({t:"item",nm:it,w:i});continue}
   // («على ظهر الفيل»: his back, nobody appeared · «نزلت فار يجيبه»: he sent it down · «بطريق عملاق»: a huge one)
   if(w==="ظهر"&&i&&ON.test(ws[i-1].w))continue;const lt=T[T.length-1];if(/^(?:عملاق|عملاقه)$/.test(w)&&lt&&lt.t==="n"&&lt.c&&lt.c!=="giant"&&lt.w+(lt.n||1)===i||w==="عملاقه"&&i&&!/^(?:ال)?(?:امراه|حرمه|بنت|عجوز)$/.test(ws[i-1].w)||w==="عملاق"&&i&&!T.some(x=>x.w===i-1)&&!lex.has(i-1)&&!/^(?:مارد|رجل|شخص|واحد|و|ثم)$/.test(ws[i-1].w)){R.own.add(i);continue}
   // («قلت له هذا مطر رزق»: that is what he says, no rain is coming)
   if(i&&/^(?:هذا|هذي|هذه|هاذا|هاذي|هاي|هدا|هادي)$/.test(ws[i-1].w)&&T.some(x=>x.t==="v"&&/^(?:say|shout|sorry)$/.test(x.k))&&noun(ws,i,true)){R.own.add(i);if(lex.has(i))R.take.add(i);continue}
   const sent=/^[وف]?(?:نزل|دخل|طلع|رسل|ارسل|اطلق|فلت)(?:ت|نا)$/.test(w)&&ws[i+2]&&/^[يت]/.test(ws[i+2].w)&&(noun(ws,i+1,true)||{}).c&&!/^ال/.test(ws[i+1].w);
   const v=sent?verb("جبت","bring"):/^[وف]?(?:قطه|هديه|شيله)$/.test(w)&&!lex.has(i)?null:verb(w,lex.get(i)),q=noun(ws,i,loose||it!=null),plain=v&&/^[a-z]/.test(w);
   // both a verb and a name (قط، طير، جيب، اسد): with ال, in two words, or right after «جبت» it is the name
   if(q&&(!v||q.al||q.n>1||loose&&!v.suf||plain&&q.c)){T.push(Object.assign({t:"n",w:i,it},q));for(let j=i;j<i+q.n;j++)if(lex.has(j))R.take.add(j);i+=q.n-1;loose=false;continue}
   if(v){T.push(Object.assign({t:"v",w:i},v));loose=/^(come|bring|call|say)$/.test(v.k)&&v.p!=="e"||v.k==="shout"&&v.p==="1";continue}
   if(THEM.test(w)){T.push({t:"n",all:"them",w:i,wa});continue}
   let k=null;if(w.length>=3&&!/^(?:other|another|rather|weather|bother|either|neither|others)$/.test(w))try{k=SSPEC.kindOf(w)}catch(e){}if(k)T.push({t:"n",k,w:i,n:1,wa,thing:1})}
  /* whoever a name stands for: somebody in the scene, or an outsider */
  const fam=k=>typeof SSPEC!=="undefined"&&SSPEC.FAMOF[k]||"",find=k=>cast.findIndex(c=>c.k===k),PPL=/^(man|guest|elder|woman|boss)$/;
  const live=q=>!!(q.hero||q.we||q.all||q.c||q.k&&(/^(person|animal)$/.test(fam(q.k))||fam(q.k)==="vehicle"&&(ref(q)||{}).c!=null));
  // whoever is called for, or said to come, or used («بالونيت»): not somebody like him who is here already, and not the car that is stuck
  const far=q=>{if(q&&!q.far&&q.k&&KIN[q.k]){q.far=1;q.ref=undefined}return q};
  const ref=q=>{if(!q)return null;if(q.ref!==undefined)return q.ref;let r=null;
   if(q.hero)r="hero";else if(q.we)r="we";else if(q.all)r=q.all;
   else if(q.c){// (a cloud, a robot: named after nothing in the scenes; the police car of a street is)
    r={c:q.c};if(q.c==="tanker"&&find("truck")>=0)r={i:find("truck")};if(q.c==="cloud"&&(o.rain||find("cloud")>=0))r=null}
   else if(q.k){let i=find(q.k);const f=fam(q.k);
    if(i<0&&f==="person"&&PPL.test(q.k)&&!q.it&&!q.far){i=cast.findIndex(c=>c.fam==="person"&&PPL.test(c.k));if(i>=0&&cast.length&&q.k==="woman"&&cast[i].k!=="woman")i=-1}
    if(i<0&&f==="vehicle"&&(!q.far||q.k==="sedan"))i=cast.findIndex(c=>c.fam==="vehicle"&&c.k!=="police_car"&&c.k!=="cart");
    if(q.it)i=-1;
    r=i>=0?{i}:KIN[q.k]&&(f!=="vehicle"||q.far)?{c:q.k}:f&&f!=="person"&&f!=="animal"?(()=>{const j=SSPEC.pick(q.k,cast);return j>=0?{i:j}:null})():null}
   return q.ref=r};
  const kind=q=>{const r=ref(q);if(!r||typeof r==="string")return r?"man":null;const k=r.i!=null?cast[r.i].k:r.c;const I=info(k);return I?I.m:/^(person)$/.test(fam(k))?"man":fam(k)==="animal"?"beast":null};
  const can=(q,k)=>{const m=kind(q);if(!m)return false;if(q.k&&!q.c&&fam(q.k)==="vehicle"&&ref(q)&&ref(q).i!=null)return false;return m==="man"||!CAN[m]||CAN[m].test(k)};
  const gen=q=>{if(q.all)return"x";const I=info(q.c||q.k);return I?I.g==="m"&&q.c&&/(?:ه|ات)$/.test(ws[q.w].w)?"x":q.k==="cat"&&/^[وف]?(?:ال|ب|ل|لل)?قطو?$/.test(ws[q.w].w)?"x":I.g:/(?:ه|ات|ء)$/.test(ws[q.w].w)||/^(ارض|نار|شمس|ريح|سما)$/.test(ws[q.w].w.replace(/^[وف]?ال/,""))?"f":"m"},fem=q=>gen(q)!=="m";
  const same=(a,b)=>{const p=ref(a),q=ref(b);return!!p&&!!q&&(p===q||typeof p==="object"&&typeof q==="object"&&p.i===q.i&&p.c===q.c)};
  /* outsiders arrive once: when they are called for, or (better) at the verb that says they came */
  const came=new Map(),comeAt=(q,w,a,e,said)=>{const r=ref(q);if(!r||r.c==null)return;const x=came.get(r.c);if(x){if(said&&!x.said){x.w=w;x.a=a;x.e=e;x.said=1}return}const v={k:"come",c:r.c,w,a,e,said:said?1:0,it:q.it,nm:q.w!=null&&!q.it?{w:q.w,n:q.n||1,wa:q.wa?1:0,by:q.by||q.to?1:0,al:q.al?1:0}:null};came.set(r.c,v);R.ev.push(v)};
  const own=q=>{for(let j=q.w;j<q.w+(q.n||1);j++)R.own.add(j)};
  let S=null,B=null,told=null;const V=[],SAID=[];T.forEach((q,j)=>{q.j=j;if(q.t==="v")V.push(j)});   // S: who acted last (not the hero) · B: the last live one named · told: whoever an order was given to
  // the words that tell a verb: up to the next verb, less the name that goes with that one
  const endOf=(j,nx)=>{let e=T[j].w;for(let i=j+1;i<(nx==null?T.length:nx);i++){const q=T[i];if(q.t==="stop"){e=Math.max(e,q.then?q.w-1:q.w-1);return e}if(q.t==="let"||q.t==="and")return e;if(nx!=null&&q.t==="n"&&q.wa&&!T[nx].wa&&i===nx-1)return e;if(q.t!=="neg"&&q.t!=="pro")e=q.w+((q.n||1)-1)}return nx==null?ws.length-1:Math.max(e,T[nx].w-1-(T[nx-1].t==="n"&&!T[nx].wa&&T[nx-1].wa?T[nx-1].n||1:0)-(T[nx-1].t==="neg"||T[nx-1].t==="and"?1:0))};
  V.forEach((j,n)=>{const v=T[j],nx=n+1<V.length?V[n+1]:null,p0=n?V[n-1]+1:0,pv=n?T[V[n-1]]:null,pre=[],post=[];let cut=-1;for(let i=p0;i<j;i++)if(T[i].t==="stop")cut=i;
   for(let i=p0;i<j;i++)if(T[i].t==="n"){T[i].old=i<cut;pre.push(T[i])}for(let i=j+1;i<(nx==null?T.length:nx);i++){if(T[i].t==="stop"||T[i].t==="let")break;if(T[i].t==="n"||T[i].t==="item")post.push(T[i])}
   if(v.k==="come")pre.slice(-1).concat(post[0]&&post[0].t==="n"?post[0]:[]).forEach(far);if(/^(bring|call|shout)$/.test(v.k))post.forEach(q=>q.t==="n"&&far(q));post.forEach(q=>q.t==="n"&&q.by&&far(q));
   if(j&&T[j-1].t==="neg"){R.take.add(v.w);post.forEach(q=>q.t==="n"&&!q.wa&&own(q));return}   // «ما جا الونش»
   // «ومر علينا الجار وساعدنا»: he helped us, not we helped
   if(v.p==="w"&&/^(help|heal|calm|chase|take)$/.test(v.k)&&/نا$/.test(ws[v.w].w)&&!pre.some(q=>q.hero||q.we)&&(S&&!S.we&&!S.hero||pre.some(q=>live(q)&&!q.old&&!q.to&&!q.by)))v.p="b";
   const E=v.p==="e",serial=!E&&n>0&&V[n-1]===j-1&&!!pv.sub&&!v.wa,joined=!!v.wa||serial||j>0&&T[j-1].t==="and",letI=T.slice(p0,j).findIndex(x=>x.t==="let"),itemS=j>0&&T[j-1].t==="item"&&!v.wa,order=v.p==="1"&&!/ت(?:ها|ه|هم)?$/.test(ws[v.w].w);let s=null,how="";
   const direct=post.filter(q=>q.t==="item"||q.t==="n"&&!q.by&&!(T[q.j-1]&&/^(from|on)$/.test(T[q.j-1].t))),intr=INTR.has(v.k)||/^(remove|insert)$/.test(v.k)&&!post.some(q=>q.t==="item");
   const ok=q=>can(q,v.k)||v.k==="remove"&&can(q,"leave")||v.k==="insert"&&can(q,"come"),fits=q=>v.p==="t"||v.p==="f"?fem(q):true;
   // a name in front of a verb that carries its object, with nobody called just before it: that is the one it is done to («العم سحبته»)
   const nearN=pre.filter(q=>!q.old&&!q.to&&!q.by).slice(-1)[0],bare=q=>!q.j||/^(stop|and)$/.test(T[q.j-1].t)||!!q.wa,fronted=q=>v.suf&&!(/^[وف]?(?:ال)/.test(ws[q.w].w)&&(/ها$/.test(ws[v.w].w)&&(gen(q)==="m"||q.k==="cat"&&gen(q)==="x")||/[^و]ه$/.test(ws[v.w].w)&&gen(q)==="f")&&v.p==="b")&&!q.c&&!q.all&&v.p!=="3"&&bare(q),after=post[0]&&post[0].t==="n"&&T[j+1]===post[0]&&!post[0].by&&!post[0].to&&!post[0].hero?post[0]:null;
   // «الونيت سحب الخيمة»: another car, when it does something to something
   if(!intr&&direct.some(q=>q.t==="n"))pre.slice(-1).forEach(q=>{if(!q.old&&q.k&&KIN[q.k]&&fam(q.k)==="vehicle")far(q)});
   if(letI>=0){const q=T.slice(p0+letI,j).find(x=>x.t==="n"&&live(x)||x.t==="item");if(q&&q.t==="item")return;if(q&&!q.hero&&!q.we){s=q;how="let"}}
   if(!s&&E){// English: the noun or pronoun right before it, or (after «and») whoever acted last
    let i=j-1;while(i>=0&&/^(neg|on)$/.test(T[i].t))i--;const q=T[i];if(q&&q.t==="n"&&i>=p0&&(live(q)&&ok(q)||q.hero||q.we))s=q;else if(q&&q.t==="pro")s=S||B;else if(q&&!(q.t==="stop"&&!q.then))s=S&&S.lastV===n-1?S:null;if(s&&!ok(s)&&!s.hero&&!s.we)s=null;how="en"}
   if(!s&&!E&&v.p!=="1"&&v.p!=="w"){
    if(after&&intr&&live(after)&&ok(after)&&fits(after)){s=after;how="vso"}
    if(!s&&!joined&&!itemS&&nearN&&ok(nearN)&&fits(nearN)&&!fronted(nearN)){s=nearN;how="svo"}
    if(!s&&S&&ok(S)&&fits(S)&&(joined||v.p==="3"||v.p==="f")){s=S;how="last"}
    if(!s&&(v.p==="3"||v.p==="b"&&joined)&&B&&ok(B)&&!(v.p==="b"&&after)){s=B;how="obj"}
    if(!s&&!intr&&after&&live(after)&&ok(after)&&fits(after)&&(direct.filter(q=>q.t==="n").length>1||after.c&&/^[3f]$/.test(v.p)||v.p==="3")){s=after;how="vso"}
    // the car, the tent: it is what became of it, nobody's action («السيارة طلعت»)
    if(!s&&nearN&&!joined&&!v.suf&&!itemS&&!live(nearN)&&(intr||/^[3f]$/.test(v.p))&&fits(nearN)&&!direct.length){if(v.k==="run"&&/مش|جري/.test(ws[v.w].w))return;R.take.add(v.w);/* («السيارة تطير»، «خليت السيارة ترقص»: that it does itself, before our eyes) */if(SELF.test(v.k)&&!v.wa&&/^[يت]/.test(ws[v.w].w)&&!(j>1&&UNTIL.test((ws[nearN.w-1]||{}).w||""))&&!UNTIL.test((ws[v.w-1]||{}).w||"")&&ref(nearN)&&ref(nearN).i!=null)R.ev.push({k:v.k,by:ref(nearN),to:null,w:v.w,a:nearN.w,e:endOf(j,nx),self:1});return}}
   // («تطير السيارة»; «… وطارت السيارة»: after something he did, it is what came of it)
   if(!s&&!E&&(/^[يت]/.test(ws[v.w].w.replace(/^[وف](?=...)/,""))||(v.wa||n>0)&&/^[3f]$/.test(v.p)&&!/طلع|مش|جري/.test(ws[v.w].w))&&SELF.test(v.k)&&after&&!live(after)&&fits(after)&&ref(after)&&ref(after).i!=null&&!UNTIL.test((ws[v.w-1]||{}).w||"")){R.take.add(v.w);R.ev.push({k:v.k,by:ref(after),to:null,w:v.w,a:v.w,e:endOf(j,nx),self:1});return}
   // «قلت للعروس ارقصي وغني»: an order is for whoever it was given to
   if(!s&&order){if(told&&(joined||V[n-1]===j-1)){s=told;how="last"}else if(pv&&pv.k==="say"&&/^(1|w)$/.test(pv.p)&&!v.wa){const q=pre.filter(x=>x.to||live(x)).slice(-1)[0];if(q&&live(q)&&!q.hero){s=q;how="told"}}}
   // «طلبت هليكوبتر … وصورتها بالجوال»: what is done with an item he picked is his own doing, if the one who came has no hands
   if(s&&how==="last"&&v.p==="t"&&kind(s)!=="man"&&post.some(q=>q.t==="item")){s=null;how=""}
   told=how==="told"||order&&s&&s===told?s:null;
   const we=v.p==="w"||s&&s.we,me=!s||s.hero;
   /* what it is done to: the noun after «على» for what is poured, sprayed or put, else the first noun after the verb; «ـه / ـها»: whoever was named before */
   const L0=how==="vso"||how==="svo"||how==="let"?gang(s,how,pre,post,v):s&&s.grp&&how==="last"&&(v.p==="3"&&!/^ي/.test(ws[v.w].w.replace(/^[وف]/,""))||/(?:ون|وا|و)$/.test(ws[v.w].w))?s.grp:s?[s]:[];
   const objs=post.filter(q=>q.t==="n"&&!L0.includes(q)&&!q.by&&!q.hero&&!q.we&&!q.all&&!(q.wa&&nx!=null&&T[nx-1]===q&&!T[nx].wa&&live(q))&&!(q.k==="puddle"&&/^(spray|pour|fill|extinguish|wash|cool|throw|drink|bring|put)$/.test(v.k)&&!(T[q.j-1]&&T[q.j-1].t==="on"))),lay=/^(spray|pour|put|cover|throw|extinguish|give|fill)$/.test(v.k);
   let to=null;if(lay)to=objs.find(q=>T[q.j-1].t==="on"&&ref(q))||null;if(!to)to=objs.find(q=>ref(q))||null;
   if(!to&&v.suf&&!objs.some(ref)){const f=/ها$/.test(ws[v.w].w);to=SAID.filter(q=>!L0.some(p=>p===q||same(p,q))&&ref(q)&&fem(q)===f).slice(-1)[0]||null}
   const inst=/^(bring|call|shout|say)$/.test(v.k)?null:post.find(q=>q.t==="n"&&q.by&&(q.c||q.k&&KIN[q.k])&&ok(q)&&ref(q)&&!(ref(q).i!=null&&fam(cast[ref(q).i].k)==="vehicle"&&(!to||same(q,to)))),e=endOf(j,nx);
   pre.concat(post).forEach(q=>{if(q.t==="n"&&!q.hero&&!q.we&&!q.all&&!SAID.includes(q))SAID.push(q)});
   if((me||we)&&!inst&&(v.k==="bring"||/^(call|shout|say)$/.test(v.k))){// he sends for somebody: they come (once he has called), and what is said next is theirs
    const L=post.filter(x=>x.t==="n"&&live(x)&&!x.hero&&!x.we&&!x.all&&!(v.k==="bring"&&x.w>v.w+1&&/^(?:لل|ل(?!اع))/.test(ws[x.w].w))).filter((x,i)=>!i||x.wa),q=L[0];L.forEach(x=>{const r=ref(x);if(r&&r.i!=null&&(v.k!=="say")){R.ev.push({k:"go",by:r,to:null,w:x.w,a:v.k==="bring"?v.w:x.w,e:x.w+(x.n||1)-1,called:1})}comeAt(x,v.k==="bring"?v.w:x.w,v.k==="bring"?v.w:x.w,x.w+(x.n||1)-1,false);own(x)});
    if(q){if(ref(q)&&(ref(q).c!=null||v.k!=="say")){S=q;S.grp=L;S.lastV=n}B=q;if(v.k==="bring")R.take.add(v.w)}return}
   if((me||we)&&inst){R.take.add(v.w);own(inst);comeAt(inst,v.w,v.w,e,false);R.ev.push({k:v.k,by:ref(inst),to:to?ref(to):null,w:v.w,a:v.w,e});S=inst;S.grp=null;S.lastV=n;return}
   if(we){if(v.k==="come")return;R.take.add(v.w);R.ev.push({k:v.k,by:"we",to:to?ref(to):null,w:v.w,a:v.w,e});return}
   if(me){const q=objs.find(x=>live(x)&&ref(x));if(q)B=q;if(!lex.has(v.w)&&/^(laugh|cry|cheer|clap|calm|fall|panic|help|heal|look|faint|chase|angry|fly|stand)$/.test(v.k)&&!R.take.has(v.w))R.ev.push({k:v.k,by:"hero",to:to?ref(to):null,w:v.w,a:v.w,e});return}
   /* somebody else's */
   R.take.add(v.w);v.sub=1;const a=how==="svo"||how==="let"?Math.min(L0[0].w,v.w):v.w,r0=ref(s);let k=v.k;if(k==="remove"&&!to&&!v.suf)k=r0&&r0.c!=null&&!came.has(r0.c)?"come":"leave";if(k==="insert"&&!to)k="come";if(k==="bring"&&to&&!(ref(to).c!=null))k="take";
   const by=L0.map(ref).filter(Boolean);L0.forEach(own);if(!by.length)return;
   if(k==="come")L0.forEach((q,i)=>{const r=ref(q);if(r&&r.c!=null)comeAt(q,v.w+i*.1,a,e,true);else if(r&&typeof r==="object"&&!i){const x=R.ev[R.ev.length-1];// (called, and now said to come: he comes once)
     if(x&&x.k==="go"&&x.called&&x.by.i===r.i){x.w=v.w;x.a=a;x.e=e}else R.ev.push({k:"go",by:r,to:to&&!same(to,q)?ref(to):null,w:v.w,a,e})}});
   else{L0.forEach((q,i)=>comeAt(q,Math.min(a,q.w)-.5+i*.1,Math.min(a,q.w),how==="svo"||how==="let"?q.w+(q.n||1)-1:e,false));
    if(k!=="bring")R.ev.push({k,by:by.length>1?by:by[0],to:to&&!same(to,s)?ref(to):null,w:v.w,a,e,told:how==="told"||told?1:0});else if(to){comeAt(to,v.w,v.w,e,true);own(to)}else if(v.suf&&s.c&&(info(s.c)||{}).m==="odd")R.ev.push({k:"take",by:by[0],to:null,w:v.w,a,e})}
   S=s;S.grp=L0;S.lastV=n;if(to&&live(to))B=to});
  // «الجمل والحصان سحبوا», «جا الجمل والحصان»: everybody named in one breath
  function gang(s,how,pre,post,v){const L=[s],put=q=>q&&q.t==="n"&&live(q)&&!q.hero&&!q.we&&!q.all&&ref(q)&&!L.includes(q);if(s.all)return L;
   if(how==="vso"){for(let i=s.j+1;i<T.length&&put(T[i])&&T[i].wa&&!(T[i+1]&&T[i+1].t==="v"&&!T[i+1].wa);i++)L.push(T[i])}
   else for(let q=s;q.wa&&put(T[q.j-1])&&!(T[q.j-2]&&T[q.j-2].t==="v"&&!T[q.j-2].sub&&!/^(come|bring|call|shout|say)$/.test(T[q.j-2].k));q=T[q.j-1])L.unshift(T[q.j-1]);
   return L}
  /* somebody named with nothing to do still comes to help («وبعدها الهليكوبتر!»); somebody of the scene named that way is only talked about */
  T.forEach(q=>{if(q.t!=="n"||!q.c||R.own.has(q.w))return;const r=ref(q);if(r&&r.c!=null){comeAt(q,q.w,q.w,q.w+(q.n||1)-1,false);own(q)}});
  // a picked item that is somebody (زميل، ناقة): he comes himself
  (o.items||[]).forEach(nm=>{const k={"زميل":"man","ناقه":"camel"}[N(nm)];if(!k||[...came.values()].some(x=>x.c===k)||item.size&&[...item.values()].includes(nm)&&R.ev.some(x=>x.by&&x.by.c===k))return;const at=[...item].find(([i,x])=>x===nm);const w=at?at[0]:ws.length;const v={k:"come",c:k,w,a:at?w:-1,e:at?w:-1,it:nm};came.set(k,v);R.ev.push(v)});
  /* whoever came and was given nothing to do does what he is for */
  const busy=(key,v)=>R.ev.some(x=>!/^(come|go)$/.test(x.k)&&(x.by==="we"||[].concat(x.by).some(b=>b&&b[key]===v)));
  came.forEach((x,c)=>{if(!busy("c",c)){const I=info(c);if(I)R.ev.push({k:I.a,by:{c},to:null,w:x.w+.4,a:-1,e:-1,auto:1})}});
  R.ev.filter(x=>x.called&&!busy("i",x.by.i)).forEach(x=>{const I=info(cast[x.by.i].k);if(I)R.ev.push({k:I.a,by:x.by,to:null,w:x.w+.4,a:-1,e:-1,auto:1})});
  R.ev.sort((p,q)=>p.w-q.w||(p.k==="come"?-1:q.k==="come"?1:0));
  return R}
 // the outsiders a text calls for, as chips for the writing screen
 const names=(text,o)=>{const r=read(text,o);return r.ev.filter(x=>x.k==="come").map(x=>info(x.c)).filter(Boolean)};
 const dump=(text,o)=>{const c=(o&&o.cast)||[],nm=b=>!b?"":typeof b==="string"?b:Array.isArray(b)?b.map(nm).join("+"):b.i!=null?c[b.i].k:"@"+b.c;const r=read(text,o);return r.ev.map(x=>x.k==="come"?"come @"+x.c:nm(x.by)+" "+x.k+(x.to?" → "+nm(x.to):"")+(x.auto?"*":"")).join(" · ")};
 return{read,names,info,dump,CAST,KIN,verb,noun}})();
