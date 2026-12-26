"use strict";
/* ===== SceneSpec v2: the language every disaster is written in (by the AI live, or by the verified bank) =====
   spec = { place, time, weather, objects:[{k,st,x,z,rot,s,c,on,to,fx,n,parts}], focus }
     k     kind of real 3D model (KINDS below; anything else -> "custom" built from parts, or a labelled crate)
     st    state that changes the model itself (stuck = sinks into a mound, fallen = lies on its side, spill = tipped + puddle...)
     x,z   position in the disaster area: x -4.5..4.5 (left..right), z -3..3 (back..front). rot = degrees around the vertical axis.
     on    index of an earlier object this one stands on (a cup on the table).  to = index of an object this one chases/faces.
   repair() NEVER throws and NEVER rejects a usable reply: unknown kinds/states are mapped by aliases and spelling distance,
   numbers are clamped, junk is dropped, and every fix is listed (shown under ?debug=1). The same file runs in Node for tests. */
const SSPEC=(()=>{
const FAM={
 vehicle:"pickup sedan suv bus truck bike motorbike police_car cart",
 person:"man woman boy girl elder grandma guest police worker chef bride groom boss security dj",
 animal:"camel goat sheep cat dog falcon chicken fox ants bird parrot",
 home:"dallah finjan tray dates incense sofa cushion carpet curtain tv ac lamp chandelier door window table chair bed shoe clock fan mirror plant wall",
 food:"rice_tray teapot kettle cup plate bowl cake bread milk juice egg onion food sweets",
 party:"balloon gift speaker mic camera kosha fireworks round_table dj_booth",
 office:"phone laptop desk printer papers keyboard monitor water_cooler elevator escalator atm cashier shelf screen podium",
 kitchen:"fridge stove oven sink pot pan toaster gas_cylinder knife cutting_board trash bucket",
 work:"barrel ladder drill toolbox hammer saw vise pipe paint_can plank nail cable fuse_box bulb jack tire wrench",
 street:"traffic_light lamp_post sign cone manhole bus_stop",
 nature:"tent fire_pit firewood tree palm bush rock dune puddle cloud",
 misc:"umbrella bag box money card ball toy book flashlight lantern candle compass rope blanket crate custom"};
const FAMOF={},KINDS=[];for(const f in FAM)FAM[f].split(" ").forEach(k=>{FAMOF[k]=f;KINDS.push(k)});
const ST={
 obj:"idle stuck flat fallen spill broken burning smoking leaking flooded frozen floating flying shaking spinning moving open dirty torn ringing empty hot off on jammed exploded melted",
 person:"stand cry panic laugh run walk sit point angry faint dance sleep shocked clap phone film cough sweat eat carry wave hide shiver stuck",
 animal:"idle run angry eat sleep sit fly"};
const STS={obj:ST.obj.split(" "),person:ST.person.split(" "),animal:ST.animal.split(" ")};
const FX=["smoke","fire","drip","tears","sparks","dust","steam","stars","splash","bubbles","confetti","zzz","notes","sweat","foam","paper","heat","electric","jet","smell"];
const PLACES=["majlis","street","office","party","mall","workshop","desert","kitchen","home","park","beach","school","farm","parking"];
const TIMES=["day","sunset","night"],WEATHER=["clear","rain","dust","fog","wind"];
// game place index (envOf: شارع مكتب مجلس حفلة مول ورشة كشتة مطبخ) -> environment
const ENV_PLACE=["street","office","majlis","party","mall","workshop","desert","kitchen"];
const AL={};const A=(s,k)=>s.split("|").forEach(w=>{AL[w]=k});
// ---- kind aliases (English + Arabic + common model spellings) ----
[["car|automobile|camry|vehicle|taxi|سيارة|السيارة|كامري|تاكسي|مركبة|سيارات","sedan"],["hilux|pick_up|pickup_truck|هايلوكس|ونيت|الونيت|غمارتين","pickup"],["jeep|landcruiser|land_cruiser|4x4|جيب|الجيب|جمس|شاص|لاندكروزر","suv"],
 ["schoolbus|school_bus|coach|باص|الباص|حافلة","bus"],["lorry|tanker|water_truck|وايت|شاحنة|تريلا","truck"],["bicycle|cycle|دراجة|الدراجة|سيكل|بسكليت","bike"],["motorcycle|scooter|motor|دباب|دبّاب","motorbike"],
 ["patrol|patrol_car|دورية|الدورية","police_car"],["trolley|shopping_cart|basket_cart|عربة|عربية|عربة_التسوق","cart"],
 ["person|guy|male|father|dad|uncle|brother|friend|driver|customer|employee|colleague|player|hero|رجل|الرجل|ابو|أبو|العم|عم|خال|اخو|أخو|زميل|موظف|زبون|سواق|صاحبك","man"],
 ["lady|mother|mom|aunt|female|wife|sister|امرأة|المرأة|ام|أم|الأم|خالة|عمة|اخت|أخت","woman"],["child|kid|son|baby|toddler|ولد|الولد|طفل|الطفل|ابن|صغير","boy"],["daughter|little_girl|بنت|البنت|طفلة","girl"],
 ["old_man|grandfather|grandpa|sheikh|شايب|الشايب|جد|الجد|شيبه","elder"],["grandmother|granny|old_woman|جدة|الجدة|عجوز","grandma"],["visitor|guests|ضيف|الضيف|الضيوف|معازيم","guest"],
 ["policeman|cop|officer|traffic_police|شرطي|الشرطي|شرطة|مرور","police"],["builder|plumber|mechanic|electrician|carpenter|laborer|labourer|عامل|العامل|سباك|نجار|كهربائي|مقاول|ميكانيكي","worker"],
 ["cook|baker|طباخ|الطباخ|شيف","chef"],["عروس|العروس","bride"],["عريس|العريس","groom"],["manager|director|مدير|المدير","boss"],["guard|security_guard|امن|الأمن|حارس","security"],["disc_jockey|دي_جي|الدي_جي","dj"],
 ["ناقة|جمل|الجمل|بعير|ابل|الإبل","camel"],["ماعز|عنز|تيس","goat"],["lamb|خروف|الخروف|غنم|نعجة","sheep"],["kitten|قط|قطة|بسة|بسه","cat"],["puppy|saluki|كلب|الكلب|سلوقي|الكلاب","dog"],["hawk|صقر|الصقر|شاهين","falcon"],["ببغاء|الببغاء|ببغا|ببغاوات|macaw","parrot"],["hot_air_balloon|منطاد|المنطاد","airballoon"],["hen|rooster|دجاجة|ديك","chicken"],["ثعلب|الثعلب","fox"],["ant|insects|نمل|النمل|نملة","ants"],["pigeon|crow|حمامة|طير|عصفور","bird"],
 ["coffee_pot|arabic_coffee_pot|dalla|دلة|الدلة","dallah"],["coffee_cup|cups|فنجان|فناجين|فنجال","finjan"],["serving_tray|صينية","tray"],["date|tamr|تمر|التمر","dates"],["incense_burner|mabkhara|bakhoor|مبخرة|بخور|المبخرة","incense"],
 ["couch|settee|majlis_sofa|كنب|الكنب|كنبة","sofa"],["pillow|floor_cushion|وسادة|مركى|مخدة","cushion"],["rug|mat|سجادة|السجاد|زولية","carpet"],["drape|curtains|ستارة|الستارة","curtain"],["television|tele|تلفزيون|تلفاز","tv"],
 ["air_conditioner|aircon|air_conditioning|split_ac|مكيف|المكيف","ac"],["floor_lamp|light|ضوء|اضاءة|إضاءة","lamp"],["ceiling_light|ثريا|نجفة","chandelier"],["gate|باب|الباب","door"],["شباك|نافذة","window"],["طاولة|الطاولة","table"],["seat|stool|كرسي|الكرسي","chair"],["سرير","bed"],
 ["shoes|sandal|sandals|slipper|slippers|نعال|النعال|حذاء|الحذاء|جزمة|فردة|الفردة","shoe"],["alarm|alarm_clock|watch|ساعة|منبه|المنبه","clock"],["electric_fan|مروحة|المروحة","fan"],["مراية|مرآة","mirror"],["plant_pot|flower|flowers|زرع|نبتة|ورد|زهرة","plant"],
 ["kabsa|rice|rice_plate|mandi|platter|رز|الرز|كبسة|صحن_الرز|مندي","rice_tray"],["tea_pot|ابريق|براد","teapot"],["حائط|الحائط|حيطان|جدران|جدارية","wall"],["مائدة|منضدة|طاولات|طاوله","table"],["مقعد|كراسي|مقاعد","chair"],["أريكة|ارائك|أرائك|كنبات","sofa"],["مدفأة|مدفاه|دفاية","stove"],["فتاة|بنات","girl"],["فتى|طالب|تلميذ|أطفال","boy"],["سيدة|نساء","woman"],["شيخ|الشيخ","elder"],["معلم|أستاذ|مدرس","man"],["بساط|سجاجيد","carpet"],["مذياع|راديو|موسيقى|موسيقي|الموسيقى|أغنية|اغاني|أغاني","speaker"],["رمال|الرمال|كثبان","dune"],["كعكة","cake"],["حلوى","sweets"],["تفاحة|تفاح|موزة|موز|برتقالة|برتقال|بطيخة|بطيخ|لحم|لحمة|طعام|وجبة|آيسكريم|ايسكريم|شوكولاتة","food"],["أرز","rice_tray"],["كأس|أكواب|كؤوس","cup"],["نقود|محفظة|دراهم|نقد","money"],["دفتر|كراسة|كتب","book"],["علبة|صناديق|كراتين","box"],["خرطوم|أنابيب|مواسير","pipe"],["حاسوب|حاسب","laptop"],["هاتف|الهاتف|هواتف|جوالات|تليفون","phone"],["نوافذ|شبابيك","window"],["أبواب|بيبان","door"],["مصابيح|لمبات","bulb"],["أشجار|شجر","tree"],["صخور|أحجار|حجارة","rock"],["أزهار|زهور|ورود|وردة|عشب","plant"],["إطارات|عجلات|دواليب_السيارة","tire"],["مظلات","umbrella"],["بالونات","balloon"],["سكاكين","knife"],["صحون|أطباق","plate"],["وسائد|مخدات","cushion"],["electric_kettle|غلاية","kettle"],["glass|mug|tea_glass|كوب|الكوب|كاسة|استكانة","cup"],["dish|صحن|الصحن|صحون|طبق","plate"],["زبدية","bowl"],
 ["birthday_cake|كيكة|الكيكة|كيك|تورتة","cake"],["toast|خبز|الخبز|صامولي","bread"],["حليب|الحليب","milk"],["عصير|العصير","juice"],["eggs|بيض|البيض","egg"],["onions|بصل|البصل","onion"],["meal|dinner|lunch|أكل|الأكل|عشا|العشا|غداء","food"],["candy|dessert|halawa|حلاوة|الحلاوة|حلويات","sweets"],
 ["baloon|balloons|بالونة|البالونة|بالون|البالون","balloon"],["present|هدية","gift"],["loudspeaker|speakers|سماعة|السماعة|سماعات","speaker"],["microphone|ميكروفون|الميكروفون|مايك","mic"],["video_camera|كاميرا|الكاميرا","camera"],["wedding_stage|كوشة|الكوشة","kosha"],["firework|fire_works|ألعاب_نارية|الألعاب_النارية|العاب_نارية|طراطيع","fireworks"],
 ["mobile|smartphone|cellphone|cell_phone|iphone|جوال|الجوال|موبايل|تلفون","phone"],["computer|pc|notebook|لابتوب|كمبيوتر|الجهاز","laptop"],["office_desk","desk"],["طابعة|الطابعة","printer"],["paper|documents|files|file|folder|report|ورق|الورق|أوراق|ملف|الملف|ملفات","papers"],["كيبورد|لوحة_المفاتيح","keyboard"],["display|شاشة","monitor"],["برادة|برادة_ماء","water_cooler"],
 ["lift|مصعد|المصعد","elevator"],["escalators|moving_stairs|سلم_كهربائي|السلم_الكهربائي","escalator"],["cash_machine|صراف|الصراف|صراف_آلي","atm"],["checkout|register|cash_register|كاشير|الكاشير","cashier"],["shelves|rack|رف|رفوف","shelf"],["projector|projector_screen|whiteboard|board|presentation|سبورة|بروجكتر","screen"],["lectern","podium"],
 ["refrigerator|freezer|ثلاجة|الثلاجة","fridge"],["cooker|gas_stove|burner|غاز|الغاز|موقد|البوتاجاز","stove"],["فرن|الفرن","oven"],["basin|kitchen_sink|مغسلة|المغسلة|حوض","sink"],["cooking_pot|saucepan|قدر|القدر|جدر","pot"],["frying_pan|wok|مقلاة|طاوة","pan"],["محمصة|المحمصة","toaster"],["gas_bottle|propane|اسطوانة|أسطوانة|جرة_الغاز","gas_cylinder"],["سكين|السكين","knife"],["لوح_التقطيع","cutting_board"],
 ["bin|trash_can|garbage|زبالة","trash"],["pail|دلو|سطل","bucket"],["drum|oil_drum|برميل","barrel"],["stepladder|سلم|السلم","ladder"],["power_drill|مثقاب|المثقاب|دريل","drill"],["tool_box|tools|عدة|العدة|شنطة_العدة","toolbox"],["مطرقة|شاكوش","hammer"],
 ["table_saw|circular_saw|ريشة|الريشة|منشار","saw"],["press|clamp|bench_vise|مكبس|المكبس|ملزمة","vise"],["pipes|water_pipe|أنبوب|الأنبوب|ماسورة|بايب","pipe"],["paint|paint_bucket|صبغة|الصبغة|دهان|بوية","paint_can"],["wood|board|plank_wood|خشبة|الخشبة|لوح","plank"],["مسمار|المسمار","nail"],["wire|extension_cord|cord|كابل|سلك|التمديد","cable"],["fusebox|breaker|electric_panel|طبلون|فيوز","fuse_box"],
 ["light_bulb|لمبة|اللمبة|مصباح","bulb"],["car_jack|جاك|الجاك","jack"],["wheel|tyre|spare_tire|كفر|الكفر|إطار|الإطار|كفرات","tire"],["spanner|مفتاح_ربط","wrench"],
 ["traffic_signal|signal|إشارة|الإشارة|اشارة","traffic_light"],["street_light|streetlight|عمود_إنارة","lamp_post"],["road_sign|signboard|لوحة","sign"],["traffic_cone|قمع|كون","cone"],["drain|sewer|بالوعة|البالوعة|مجرى","manhole"],["bus_station|محطة|المحطة","bus_stop"],
 ["camp_tent|bedouin_tent|خيمة|الخيمة|بيت_شعر","tent"],["campfire|bonfire|fireplace|embers|coals|نار|النار|جمر|الجمر|شبة|فحم","fire_pit"],["logs|wood_pile|حطب|الحطب","firewood"],["شجرة|الشجرة","tree"],["palm_tree|نخلة|النخلة|نخل","palm"],["shrub|شجيرة","bush"],["stone|boulder|حجر|صخرة","rock"],
 ["sand_dune|sand|dunes|طعس|الطعس|كثيب|رمل|الرمل","dune"],["water|flood|water_puddle|ماء|الماء|مويه|بركة|مستنقع","puddle"],["rain_cloud|storm_cloud|غيمة|سحابة|الغيم","cloud"],
 ["بوابة|البوابة","door"],["حنفية|الحنفية|صنبور|المجلى","sink"],["نور|النور|الأنوار|انوار|اضاءات","lamp"],["كهرباء|الكهرباء|كهرب|الكهرب","fuse_box"],["مكتب|المكتب","desk"],["مسجل|المسجل|سبيكر|السبيكر","speaker"],["قهوة|القهوة|الدلال|دلال","dallah"],["شاي|الشاي","teapot"],["جدار|الجدار|حيطة","wall"],["زجاج|الزجاج|دريشة|الدريشة","window"],["كراسي|الكراسي","chair"],["طاولات|الطاولات","table"],["كنبات|الكنبات","sofa"],["سيارات|السيارات|موتر|الموتر|موتري","sedan"],["شنط|الشنط|شناط","bag"],["جوالات|الجوالات","phone"],["سندويتش|السندويتش|ساندويتش|برجر|بيتزا|شاورما","food"],["كاسات|الكاسات|بيالة|البيالة|بيالات","cup"],
 ["parasol|مظلة|المظلة|شمسية","umbrella"],["suitcase|briefcase|backpack|handbag|شنطة|الشنطة|حقيبة","bag"],["carton|package|كرتون|صندوق","box"],["cash|riyal|riyals|bill|bills|coins|فلوس|ريال|الفاتورة|فاتورة","money"],["credit_card|bank_card|بطاقة|البطاقة","card"],["football|soccer_ball|كرة|الكورة","ball"],["teddy|teddy_bear|doll|plush|دبدوب|دمية|لعبة|اللعبة","toy"],["كتاب","book"],
 ["torch|كشاف|الكشاف","flashlight"],["fanoos|فانوس|الفانوس","lantern"],["شمعة","candle"],["بوصلة","compass"],["حبل|الحبل","rope"],["sufra|tablecloth|picnic_mat|بطانية|سفرة|السفرة|فرشة|الفرش","blanket"]].forEach(p=>A(p[0],p[1]));
// ---- state aliases ----
const SAL={};[["sunk|sinking|buried|trapped|bogged|stranded|sink|غارز|غرزت|عالق","stuck"],["flat_tire|punctured|deflated|blowout|popped_tire|مبنشر","flat"],["toppled|knocked_over|tipped|overturned|lying|collapsed|down|fell|fall|طايح|طاحت","fallen"],
 ["spilled|spilling|pouring|overflow|overflowing|boiled_over|boiling_over|انكب|انسكب","spill"],["cracked|smashed|shattered|damaged|bent|snapped|ripped_off|detached|out_of_order|مكسور|خربان","broken"],
 ["on_fire|fire|flames|aflame|ablaze|burnt|burned|charred|يحترق|محترق","burning"],["smoke|smoky|يدخن","smoking"],["dripping|drip|leak|leaky|wet|يقطر|يسرب","leaking"],["flood|flooding|submerged|غرقان|غرق","flooded"],["icy|ice","frozen"],
 ["float|hovering|in_air|airborne|levitating","floating"],["fly|flying_away|blown_away|blowing_away|lifted|طار|طارت","flying"],["shake|wobbling|wobbly|vibrating|slipping|sliding|rattling|يهتز","shaking"],["spin|rotating|turning","spinning"],["driving|leaving|passing|departing|rolling|ماشي","moving"],
 ["opened|ajar","open"],["stained|messy|filthy","dirty"],["ripped|tear|tearing|split|unstitched|انفتق","torn"],["ring|beeping|howling|feedback|loud|buzzing|يرن","ringing"],["finished|out|run_out|ran_out|blank|فاضي|خلص","empty"],["overheating|heat|boiling","hot"],
 ["dead|dark|not_working|unplugged|no_power|power_cut|blackout|switched_off|dead_battery|طافي|فصل","off"],["lit|switched_on|working|glowing|shining","on"],["stuck_paper|paper_jam|clogged|blocked|jam|انسد|علق","jammed"],["explode|explosion|blown_up|burst|popped","exploded"],["melting|molten|ذايب","melted"],
 ["crying|sad|tears|weeping|sobbing|يبكي","cry"],["scared|panicked|panicking|screaming|afraid|terrified|frightened|worried|nervous|خايف","panic"],["laughing|happy|smiling|giggling|يضحك","laugh"],["running|fleeing|rushing|chasing|يركض","run"],["walking","walk"],
 ["sitting|seated","sit"],["pointing","point"],["mad|furious|barking|growling|yelling|shouting|زعلان","angry"],["fainted|unconscious|lying_down|passed_out","faint"],["dancing","dance"],["sleeping|asleep|napping|نايم","sleep"],["surprised|stunned|amazed|embarrassed|مصدوم","shocked"],
 ["clapping|cheering","clap"],["calling|on_phone|talking_on_phone|on_the_phone","phone"],["filming|recording|photographing|taking_photo|taking_photos|يصور","film"],["coughing|choking|يسعل","cough"],["sweating|يتعرق","sweat"],["eating","eat"],["carrying|holding","carry"],["waving","wave"],["hiding|covering_face|ashamed","hide"],["shivering|cold","shiver"],
 ["standing|waiting|watching|looking|still","stand"],["grazing","eat"],["resting","sleep"]].forEach(p=>p[0].split("|").forEach(w=>{SAL[w]=p[1]}));
const FXAL={flames:"fire",flame:"fire",smoking:"smoke",water:"drip",drops:"drip",drop:"drip",crying:"tears",tear:"tears",spark:"sparks",dirt:"dust",sand:"dust",vapor:"steam",vapour:"steam",star:"stars",music:"notes",note:"notes",papers:"paper",electricity:"electric",shock:"electric",spray:"jet",stink:"smell",odor:"smell",smells:"smell",sweating:"sweat",bubble:"bubbles",sleep:"zzz",z:"zzz",heatwave:"heat"};
const PLAL={"مجلس":"majlis","شارع":"street","مكتب":"office","حفلة":"party","مول":"mall","ورشة":"workshop","كشتة":"desert","مطبخ":"kitchen",living_room:"home",house:"home",room:"home",bedroom:"home",road:"street",highway:"street",city:"street",desert_camp:"desert",camp:"desert",wilderness:"desert",sand:"desert",wedding:"party",wedding_hall:"party",hall:"party",shop:"mall",store:"mall",supermarket:"mall",garage:"workshop",factory:"workshop",construction:"workshop",restaurant:"kitchen",classroom:"school",garden:"park",sea:"beach",parking_lot:"parking",car_park:"parking"};
const TAL={morning:"day",noon:"day",afternoon:"day",evening:"sunset",dusk:"sunset",dawn:"sunset",midnight:"night",dark:"night"},WAL={rainy:"rain",storm:"rain",dusty:"dust",sandstorm:"dust",foggy:"fog",windy:"wind",sunny:"clear",hot:"clear"};
const COLN={red:"#d3262b",white:"#f2f2f2",black:"#1c1c20",blue:"#2f6fd8",green:"#2f9e44",yellow:"#f5c518",orange:"#f08c2a",brown:"#7a4a26",grey:"#8a8f98",gray:"#8a8f98",gold:"#d4a531",silver:"#c0c4cc",pink:"#f06aa8",purple:"#8a4fd8",beige:"#d9c7a0",cream:"#efe3c8",tan:"#c8a165",navy:"#1f2f5a"};
const PGEO={box:"box",cube:"box",rect:"box",cuboid:"box",cyl:"cyl",cylinder:"cyl",tube:"cyl",pipe:"cyl",ball:"ball",sphere:"ball",globe:"ball",cone:"cone",pyramid:"cone",ring:"ring",torus:"ring",donut:"ring",doughnut:"ring",hoop:"ring",wheel:"ring",tire:"ring"};
const norm=s=>String(s==null?"":s).trim().toLowerCase().replace(/[\s\-]+/g,"_").replace(/[^\p{L}\p{N}_]/gu,"");
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m+n;let p=Array.from({length:n+1},(_,i)=>i);for(let i=1;i<=m;i++){const q=[i];for(let j=1;j<=n;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=q}return p[n]}
const ALL_NAMES=KINDS.concat(Object.keys(AL));
// Arabic as people type it: «الدله», «مويه», «سياره»
const arN=s=>s.replace(/[\u064b-\u0652\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي"),ALN={};Object.keys(AL).forEach(k=>{const n=arN(k);if(!ALN[n])ALN[n]=AL[k]});
// one slip of the finger («البيت» is no slip for «البنت», nor «الحل» for «الحبل»): two letters swapped, one that sounds like it, a long vowel more or less
const TWINS=["ضظ","سصث","ذزدظ","تط","قكغ","حه"];
function slip(a,b){if(Math.min(a.length,b.length)<5||/^(جولات|مروحيه)$/.test(a))return false;let i=0;while(i<a.length&&a[i]===b[i])i++;if(a.length===b.length)return a.slice(i+2)===b.slice(i+2)&&a[i]===b[i+1]&&a[i+1]===b[i]||a.slice(i+1)===b.slice(i+1)&&TWINS.some(g=>g.includes(a[i])&&g.includes(b[i]));
 const [s,l]=a.length<b.length?[a,b]:[b,a];return l.length===s.length+1&&l.slice(i+1)===s.slice(i)&&(/[اوي]/.test(l[i])||l[i]===l[i-1])}
function kindOf(raw){const w=norm(raw);if(!w)return null;if(FAMOF[w])return w;if(AL[w])return AL[w];const wn=arN(w);if(ALN[wn])return ALN[wn];
 if(/^[ء-ي]/.test(wn)){// «للسيارة», «بالحبل», «سيارتي», «جوالنا»
  const m=wn.match(/^[وف]?(?:بال|كال|لل|ال)(...+)$/);if(m&&ALN[m[1]])return ALN[m[1]];const q=wn.match(/^(...+?)(?:ي|نا|ه|ها|هم|ك|كم)$/);if(q){const b=q[1];if(ALN[b])return ALN[b];if(/ت$/.test(b)&&ALN[b.replace(/ت$/,"ه")])return ALN[b.replace(/ت$/,"ه")]}}
 const s1=w.replace(/(es|s)$/,"");if(FAMOF[s1])return s1;if(AL[s1])return AL[s1];
 const parts=w.split("_");for(let i=parts.length-1;i>=0;i--){if(FAMOF[parts[i]])return parts[i];if(AL[parts[i]])return AL[parts[i]]}   // "white_pickup" -> pickup
 if(/^[ء-ي]/.test(wn)){const b=wn.replace(/^[وف]?(?:بال|كال|لل|ال)(?=...)/,"");if(b.length>4)for(const n in ALN)if(n[0]===b[0]&&!/^ال/.test(n)&&slip(b,n))return ALN[n];return null}
 if(w.length>=4){let best=null,bd=9;for(const n of ALL_NAMES){if(Math.abs(n.length-w.length)>2)continue;const d=lev(w,n);if(d<bd){bd=d;best=n}}if(best&&bd<=(w.length>=7?2:1))return FAMOF[best]?best:AL[best]}
 return null}
/* what a name means among the things a scene has: itself, else the one most like it («الطاولة» in a hall is its round table), a person
   for a person, a car for a car; -1: nothing there answers to it */
const LIKE=["table round_table desk","chair sofa cushion bed","tv screen monitor laptop","laptop monitor keyboard","lamp bulb chandelier lantern lamp_post candle","pot pan kettle rice_tray stove","stove oven","oven stove toaster","cup finjan juice milk","finjan cup dallah","dallah teapot kettle","teapot kettle dallah cup","tray plate bowl rice_tray","plate bowl tray rice_tray","food rice_tray cake sweets bread egg onion plate","rice_tray pot food","cake sweets","carpet blanket","blanket carpet","bag box crate toolbox","box crate bag toolbox","crate box","fire_pit firewood stove","firewood fire_pit","tree palm bush plant","palm tree bush","bush plant tree","plant bush tree","dune rock","puddle manhole pipe sink","door window elevator","window curtain door","curtain window","cable rope fuse_box","fuse_box cable bulb lamp ac","mic speaker","speaker mic dj_booth","dj_booth speaker","saw vise drill","drill saw hammer","hammer saw drill","vise saw","pipe sink","sink pipe","barrel bucket paint_can","bucket barrel paint_can","paint_can bucket","money card atm cashier","card atm money","atm card cashier","cashier shelf atm money","phone laptop","elevator escalator door","escalator elevator","camera phone","sign traffic_light cone","traffic_light sign lamp_post","cone sign","manhole puddle","plank nail ladder crate","nail plank","tire jack","jack tire","knife cutting_board","cutting_board knife","shelf cashier","printer papers laptop","papers printer desk","keyboard laptop monitor","monitor laptop screen","screen tv monitor","toy ball","ball toy","incense tray","gift box","kettle teapot pot","juice cup milk","milk cup juice","bread food plate","egg food pan","onion food knife","sweets cake food tray","ac fan","fan ac","bed sofa","sofa chair cushion","cushion sofa chair","round_table table desk","desk table round_table"].reduce((o,l)=>{const a=l.split(" ");o[a[0]]=a;return o},{}),
 GROWN=/^(man|guest|elder|woman|boss)$/;
function pick(k,cast){const at=q=>cast.findIndex(c=>c&&c.k===q);let i=at(k);if(i>=0)return i;const f=FAMOF[k];
 if(f==="person")return GROWN.test(k)?cast.findIndex(c=>c&&c.fam==="person"&&GROWN.test(c.k)):-1;if(f==="animal")return -1;
 if(f==="vehicle"&&!/^(cart|bike|motorbike)$/.test(k))return cast.findIndex(c=>c&&c.fam==="vehicle"&&!/^(police_car|cart|bike|motorbike)$/.test(c.k));
 if(/^(bike|motorbike)$/.test(k))return at(k==="bike"?"motorbike":"bike");
 for(const q of LIKE[k]||[]){i=at(q);if(i>=0)return i}return -1}
function stateOf(raw,fam){const set=fam==="person"?STS.person:fam==="animal"?STS.animal:STS.obj,w=norm(raw);if(!w)return null;if(set.includes(w))return w;
 let a=SAL[w]||SAL[w.replace(/(ing|ed)$/,"")]||(STS.obj.includes(w)||STS.person.includes(w)||STS.animal.includes(w)?w:null);
 if(!a)for(const p of w.split("_"))if(set.includes(p)||SAL[p]){a=set.includes(p)?p:SAL[p];break}
 if(!a)return null;if(set.includes(a))return a;
 // cross-family meanings
 const X={person:{burning:"panic",smoking:"cough",fallen:"faint",shaking:"shiver",flying:"panic",hot:"sweat",off:"sleep",broken:"faint",flooded:"panic",frozen:"shiver",moving:"walk",idle:"stand",jammed:"stuck",fly:"panic"},
  animal:{stand:"idle",walk:"run",panic:"run",laugh:"idle",cry:"idle",point:"idle",faint:"sleep",flying:"fly",floating:"fly",moving:"run",shocked:"angry",stuck:"idle"},
  obj:{run:"moving",walk:"moving",panic:"shaking",cry:"leaking",laugh:"idle",sit:"idle",stand:"idle",sleep:"off",angry:"shaking",faint:"fallen",fly:"flying",sweat:"hot",shiver:"frozen",dance:"shaking",phone:"ringing",eat:"idle"}}[fam==="person"||fam==="animal"?fam:"obj"];
 return X[a]&&set.includes(X[a])?X[a]:null}
const num=(v,a,b,d)=>{const n=typeof v==="string"?parseFloat(v):v;return Number.isFinite(n)?Math.min(b,Math.max(a,n)):d};
const colorOf=v=>{if(typeof v!=="string")return null;const s=v.trim().toLowerCase();if(/^#[0-9a-f]{6}$/.test(s))return s;if(/^#[0-9a-f]{3}$/.test(s))return "#"+s[1]+s[1]+s[2]+s[2]+s[3]+s[3];return COLN[s]||null};
const textOf=(v,n)=>typeof v==="string"?v.replace(/[\u0000-\u001f<>]/g," ").trim().slice(0,n):"";
function partsOf(arr,fix){if(!Array.isArray(arr))return [];const out=[];for(const p of arr.slice(0,40)){if(!p||typeof p!=="object")continue;
  const sz0=p.s!=null?p.s:p.size,sz=Array.isArray(sz0)?sz0:[sz0||.5,sz0||.5,sz0||.5],ps0=p.p!=null?p.p:p.pos,ps=Array.isArray(ps0)?ps0:[0,0,0];
  out.push({g:PGEO[norm(p.g||p.shape||p.type)]||"box",s:[0,1,2].map(i=>num(sz[i],.04,5,.5)),p:[num(ps[0],-3,3,0),num(ps[1],0,7,0),num(ps[2],-3,3,0)],c:colorOf(p.c||p.color)||"#b0a48a"});if(out.length>=30)break}
 if(Array.isArray(arr)&&arr.length&&out.length<arr.length)fix.push("custom parts trimmed/repaired");return out}
/* repair(raw, ctx) -> {spec, fixes} or null when nothing usable is left (then the caller uses the verified bank scene). */
function repair(raw,ctx){ctx=ctx||{};const fixes=[];let j=raw;
 try{if(typeof j==="string")j=JSON.parse(j)}catch(e){return null}
 if(Array.isArray(j))j={objects:j};if(!j||typeof j!=="object")return null;
 const list=Array.isArray(j.objects)?j.objects:Array.isArray(j.actors)?j.actors:Array.isArray(j.items)?j.items:(j.scene&&Array.isArray(j.scene.objects))?j.scene.objects:null;
 if(!list)return null;
 const pl=norm(j.place||j.env||j.environment||j.location||"");let place=PLACES.includes(pl)?pl:PLAL[pl]||PLAL[String(j.place||"").trim()]||null;
 if(!place){place=ctx.place&&PLACES.includes(ctx.place)?ctx.place:"desert";if(j.place)fixes.push("place "+textOf(String(j.place),20)+" -> "+place)}
 const tm=norm(j.time),time=TIMES.includes(tm)?tm:TAL[tm]||ctx.time||"day";
 const we=norm(j.weather),weather=WEATHER.includes(we)?we:WAL[we]||ctx.weather||"clear";
 const side=sideOk(place,j.side)?j.side:null;
 const objects=[],map={};
 list.slice(0,16).forEach((o,i)=>{if(!o||typeof o!=="object"){fixes.push("object "+i+" dropped");return}
  const rawK=o.k!=null?o.k:o.kind!=null?o.kind:(o.type!=null&&o.type!=="custom")?o.type:(o.t!=null&&!["vehicle","person","animal","prop","terrain","custom"].includes(o.t))?o.t:o.name!=null?o.name:o.n;
  if(o.t==="terrain")return;   // old v1 terrain actors: the environment draws the ground now
  let k=o.t==="custom"||o.k==="custom"?"custom":kindOf(rawK);const n=textOf(o.n||o.name||o.label,24),parts=partsOf(o.parts,fixes);
  if(k==="custom"&&!parts.length){k="crate";fixes.push("custom without parts -> crate")}
  if(!k){k=parts.length?"custom":"crate";fixes.push("unknown kind "+textOf(String(rawK),20)+" -> "+k)}
  else if(k!=="custom"&&norm(rawK)!==k)fixes.push(textOf(String(rawK),20)+" -> "+k);
  const fam=FAMOF[k],def=fam==="person"?"stand":"idle",rawSt=o.st!=null?o.st:o.state!=null?o.state:o.status;
  let st=stateOf(rawSt,fam);if(!st){st=def;if(rawSt!=null&&rawSt!=="")fixes.push("state "+textOf(String(rawSt),16)+" -> "+st)}
  const fx=[];(Array.isArray(o.fx)?o.fx:typeof o.fx==="string"?[o.fx]:[]).forEach(f=>{const w=norm(f),v=FX.includes(w)?w:FXAL[w];if(v&&!fx.includes(v)&&fx.length<3)fx.push(v)});
  const out={k,st,x:num(o.x!=null?o.x:Array.isArray(o.pos)?o.pos[0]:null,-4.5,4.5,null),z:num(o.z!=null?o.z:Array.isArray(o.pos)?o.pos[2]:null,-3,3,0),rot:num(o.rot!=null?o.rot:o.r,-360,360,0),s:num(o.s!=null?o.s:o.scale,.35,2.4,1)};
  const c=colorOf(o.c||o.color);if(c)out.c=c;if(fx.length)out.fx=fx;if(n)out.n=n;if(k==="custom")out.parts=parts;if(o.by)out.by=1;
  // (hand-written scenes only: which make of it (v), how high it hangs (up), its very place on what it is on (at), what is on his clothes (stain), what he is caught on (link))
  if(typeof o.v==="string"&&/^[a-z]{2,12}$/.test(o.v))out.v=o.v;if(typeof o.stain==="string"&&/^[a-z]{2,12}$/.test(o.stain))out.stain=o.stain;if(o.up!=null){const u=num(o.up,-2,7,null);if(u!=null)out.up=u}
  {const q=Array.isArray(o.at)?o.at:typeof o.at==="string"?o.at.split(",").map(Number):null;if(q&&q.length===3&&q.every(v=>isFinite(v)&&Math.abs(v)<=8))out.at=q.slice()}out._ln=o.link;
  out._i=i;out._on=o.on;out._to=o.to!=null?o.to:o.target;objects.push(out)});
 if(!objects.length)return null;
 list.forEach((o,i)=>{if(o&&o.id!=null)map[String(o.id)]=i});
 const idx=v=>{if(v==null||v==="")return null;let n=null;if(typeof v==="number"||/^\d+$/.test(String(v)))n=+v;else if(map[String(v)]!=null)n=map[String(v)];if(n==null)return null;const k=objects.findIndex(o=>o._i===n);return k>=0?k:null};
 objects.forEach((o,i)=>{const on=idx(o._on),to=idx(o._to),ln=idx(o._ln);if(ln!=null&&ln!==i)o.link=ln;if(on!=null&&on<i)o.on=on;else if(o._on!=null)fixes.push("on ignored for "+o.k);if(to!=null&&to!==i)o.to=to});
 objects.forEach(o=>{delete o._on;delete o._to;delete o._i;delete o._ln});
 // spread objects that have no x so nothing stands inside something else
 const free=objects.filter(o=>o.x==null);free.forEach((o,i)=>{o.x=free.length<2?0:+(-3.2+6.4*i/(free.length-1)).toFixed(2)});
 for(let i=0;i<objects.length;i++)for(let k=0;k<i;k++){const a=objects[i],b=objects[k];if(a.on!=null||b.on!=null||a.up!=null||b.up!=null||a.by||b.by)continue;if(Math.abs(a.x-b.x)<.6&&Math.abs(a.z-b.z)<.6){a.x=Math.max(-4.5,Math.min(4.5,a.x+(a.x>=0?-1.1:1.1)));a.z=Math.max(-3,Math.min(3,a.z+.7))}}
 if(objects.length>14){objects.length=14;fixes.push("max 14 objects")}
 const focus=num(j.focus,0,objects.length-1,0)|0;
 const spec={v:2,place,time,weather,objects,focus};if(side)spec.side=side;
 // optional level beats: a little script acted once the disaster has happened: "guest dance; & boss facepalm; man run suv" (see cine3d-film.js, intro)
 const bt=j&&(typeof j.beats==="string"?j.beats:Array.isArray(j.beats)?j.beats.filter(x=>typeof x==="string").join("; "):"");if(bt)spec.beats=bt.replace(/[<>\u0000-\u0009\u000b-\u001f]/g,"").slice(0,600);
 return{spec,fixes}}
/* Coverage check used to accept or override a live AI scene: core = ["pickup/sedan/suv@stuck", "boy@cry/panic", "vehicle@stuck"] */
function covers(spec,core){if(!spec||!core||!core.length)return true;const os=spec.objects||[];return core.every(c=>{const [ks,ss]=c.split("@"),K=ks.split("/"),S=ss?ss.split("/"):null;return os.some(o=>(K.includes(o.k)||K.includes(FAMOF[o.k]))&&(!S||S.includes(o.st)))})}
/* ---- verified bank lines: "place time weather | kind@state x,z key=val ...; ... | core" ---- */
function parseLine(line){const seg=String(line).split("|").map(s=>s.trim()),h=(seg[0]||"").split(/\s+/),objects=[];
 (seg[1]||"").split(";").map(s=>s.trim()).filter(Boolean).forEach(tok=>{const w=tok.split(/\s+/),ks=w[0].split("@"),o={k:ks[0],st:ks[1]||undefined};
  w.slice(1).forEach(a=>{if(/^-?[\d.]+,-?[\d.]+$/.test(a)){const xz=a.split(",");o.x=+xz[0];o.z=+xz[1]}else{const e=a.indexOf("=");if(e<0)return;const key=a.slice(0,e),v=a.slice(e+1);
   if(key==="fx")o.fx=v.split("+");else if(key==="n")o.n=v.replace(/_/g," ");else if(key==="c")o.c=v;
   else if(key==="parts")o.parts=v.split("/").map(p=>{const q=p.split(":");return{g:q[0],s:q[1].split(",").map(Number),p:q[2].split(",").map(Number),c:q[3]}});else o[key]=isNaN(+v)?v:+v}});
  objects.push(o)});
 const hp=(h[0]||"").split("/"),r=repair({place:hp[0],time:h[1],weather:h[2],focus:0,objects},{});if(!r)return null;const sp=r.spec;/* («majlis/door+main»: the sides of that place it may happen on) */if(hp[1]){const L=hp[1].split("+").filter(s=>s==="main"||sideOk(sp.place,s));if(L.length!==hp[1].split("+").length)r.fixes.push("side "+hp[1]);sp.sides=L;if(L[0]!=="main")sp.side=L[0]}const C=sp.core=seg[2]?seg[2].split(/\s+/).filter(Boolean):[];if(seg[3])sp.beats=seg[3];
 // what it is all about is what the core names (the jammed printer), not whatever is listed first (the desk under it): a thing in trouble
 // before one that is fine, anything before a flat spill
 const hit=(o,c)=>{const [ks,ss]=c.split("@"),K=ks.split("/");return(K.includes(o.k)||K.includes(FAMOF[o.k]))&&(!ss||ss.split("/").includes(o.st))};
 if(C.length&&!C.some(c=>hit(sp.objects[0],c))){let bs=0;sp.objects.forEach((o,i)=>{if(!C.some(c=>hit(o,c)))return;const live=/^(person|animal)$/.test(FAMOF[o.k]),bad=o.st&&!/^(idle|on|moving|stand)$/.test(o.st),s=/^(carpet|puddle|manhole)$/.test(o.k)?.5:live?(bad?2.5:1):o.st==="flying"?1.8:bad?4:2.6;if(s>bs){bs=s;sp.focus=i}})}
 return r}
/* the other sides of a place (env3d-sides.js builds them; without one it is the side everybody knows) */
const SIDES={majlis:["door","coffee","windows"],street:["highway","cross","lane","station","bank"],office:["meeting","lobby","pantry"],party:["kosha","buffet","garden","stage"],mall:["market","atrium"],workshop:["yard","pipes"],desert:["dunes","wadi"],kitchen:["stove","sink","dining"]};
const sideOk=(p,s)=>!!(s&&SIDES[p]&&SIDES[p].includes(s)),hash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h};
/* which side a scene nobody has placed belongs on: what stands in it says so first, then the words */
const SIDE_BY=[["majlis","door",/^(door|shoe)$/,/الباب|الحذاء|حذاء|نعال|الجزم|المدخل|العتبة|\b(?:door|shoes?|sandals?)\b/],["majlis","windows",/^(curtain|window|ac)$/,/الستارة|الستاير|الشباك|النافذة|المكيف/],["majlis","coffee",/^(dallah|finjan|incense|tray|dates|fire_pit)$/,/الدلة|القهوة|البخور|الجمر|فنجال|فنجان/],
 ["street","highway",null,/الطريق السريع|الخط السريع|السفر|سفر|كيلو|highway/],["street","cross",/^(traffic_light)$/,/الدوار|الإشارة|الاشارة|تقاطع|roundabout/],["street","bank",/^atm$/,/الصراف|البنك|bank|atm/i],["street","station",/^(bus|bus_stop)$/,/الباص|المحطة|المترو|bus stop/],["street","lane",/^(dog|cat|manhole|bike|goat|sheep|trash)$/,/الحارة|الجيران|الحي|بيتك|البالوعة/],
 ["office","lobby",/^(elevator|escalator|atm)$/,/المصعد|الأصنصير|اللفت|الاستقبال|elevator/],["office","meeting",/^(screen|podium|mic|whiteboard)$/,/اجتماع|العرض|البروجكتر|meeting/],["office","pantry",/^(cup|kettle|teapot|dallah|water_cooler|fridge)$/,/القهوة|الشاي|الكوفي|coffee/],
 ["party","garden",/^(fireworks|tree|palm|tent)$/,/الألعاب النارية|الحديقة|الحوش|برا/],["party","stage",/^(dj_booth|speaker|mic)$/,/الدي جي|السماعات|الميكروفون|المسرح/],["party","buffet",/^(food|sweets|rice_tray|dallah|juice|dates)$/,/البوفيه|الأكل|الاكل|العشا|الحلى|الحلاوة|القهوة/],["party","kosha",/^(kosha|bride|groom|camera|cake)$/,/الكوشة|العروس|العريس|التصوير/],
 ["mall","atrium",/^(escalator|elevator|balloon)$/,/السلم|المصعد|الدور الثاني/],["mall","market",/^(cart|cashier|shelf|food|milk|egg)$/,/عربة|الكاشير|السوبرماركت|البقالة|الخضار/],
 ["workshop","yard",/^(ladder|sedan|suv|pickup|truck|door|barrel|paint_can|tire)$/,/الحوش|برا|السيارة/],["workshop","pipes",/^(pipe|fuse_box|cable|ac|gas_cylinder)$/,/الأنبوب|المواسير|الكهرب|التيار/],
 ["desert","dunes",/^(pickup|suv|sedan|truck|dune)$/,/غرز|الطعس|الطعوس|الرمل/],["desert","wadi",/^(sheep|goat|table|blanket|tree|falcon)$/,/الروضة|الوادي|الربيع|الخروف|المطر/],
 ["kitchen","stove",/^(stove|oven|fridge|pot|pan)$/,/الغاز|الفرن|الثلاجة|القدر|الزيت|الرز/],["kitchen","sink",/^(sink|plate|bucket|window)$/,/المغسلة|المجلى|الصحون|الصحن/],["kitchen","dining",/^(table|round_table|finjan|dallah|cup|food)$/,/السفرة|الضيوف|طاولة الأكل/]];
function sideFor(spec,txt){const f=spec.objects[spec.focus|0]||{};const R=SIDE_BY.filter(r=>r[0]===spec.place);const a=R.find(r=>r[2]&&r[2].test(f.k))||R.find(r=>r[3].test(txt||""));return a?a[1]:null}
/* Situation line -> bystanders (the third party of each scenario: "والشرطي يقترب", "والكل يصوّر"...) */
const BY=[[/الشرطي|الشرطة|المرور/,"police","point"],[/الأمن|حارس/,"security","point"],[/المدير/,"boss","angry"],[/العريس/,"groom","shocked"],[/العروس/,"bride","shocked"],[/الجدة|جدتك|الجدّة/,"grandma","point"],
 [/المقاول|العامل|المفتش|السباك|عاملة/,"worker","stand"],[/الدي جي/,"dj","shocked"],[/المصوّر|الكاميرا|تصوّر|يصوّر|يصور|تصور|ستوري|يسجّل|يلقط/,"woman","film"],[/يضحك|يضحكون|ضحكة|ما يبطل ضحك/,"guest","laugh"],
 [/العم|أبو |أبوك|الشيّاب|الشياب|المعلم|صاحب|الكبار/,"elder","stand"],[/يبوّق|يبوق|الزحمة|السيارات|الطابور/,"man","angry"],[/الضيوف|المعازيم|الزبائن|الناس|المارة|الكل|البنات|زميلك|الجيران/,"guest","stand"],[/ينتظر|ينتظرون|واقف|يطالع|يراقب|يتفرج|يتفرجون|يسأل|يعلّق|ساكت/,"man","stand"]];
function bystanders(s){if(!s)return [];const out=[];for(const r of BY){if(r[0].test(s)&&!out.some(o=>o.k===r[1])){out.push({k:r[1],st:r[2]});if(out.length>=2)break}}
 return out.map((o,i)=>({k:o.k,st:o.st,x:i?-4.3:4.4,z:-2.5,s:1,rot:i?30:-30,by:1}))}
/* Rule fallback (only for disasters that are neither in the verified bank nor built by the AI) */
const RULES=[[/غرز|طعس|رمل|عالق|علقت السيارة/,"desert","pickup@stuck 0,0 fx=dust; man@panic -3,1.5","vehicle@stuck"],[/كفر|بنشر|الإطار|الاطار/,"street","sedan@flat 0,0; tire@flat 2.6,1.4; man@sweat -3,1.2",""],
 [/دباب|دراجة|سكوتر/,"street","bike@fallen 0,.5; boy@cry -2.6,1",""],[/باص|حافلة/,"street","bus@moving 1,-1; man@run -3,1.2",""],[/سيارة|مكينة|محرك|بنزين|فرامل|إشارة|ازدحام|دوار/,"street","sedan@smoking 0,0 fx=smoke; man@panic -3,1.2",""],
 [/جمل|ناقة|إبل/,"desert","camel@angry 0,0; man@run -3,1",""],[/كلب|الكلاب/,"street","dog@angry 0,.4; guest@run -2.8,1",""],[/(^|\s)(ال)?(قط|قطة|بسه|بسة)(\s|$)/,"home","cat@run 0,.4; girl@cry -2.8,1",""],[/خروف|غنم|ماعز/,"desert","sheep@run 0,.4; man@panic -2.8,1",""],
 [/ولد|طفل|ضاع|الأطفال|الاطفال/,"mall","boy@cry .8,0 s=1.1; woman@panic -2.6,.8",""],[/حريق|يحترق|احتراق|انفجار|دخان|احترق/,"kitchen","pot@burning 0,0; man@panic -3,1",""],
 [/دلة|قهوة|شاهي|شاي|فنجان|انكب|انسكب/,"majlis","carpet 0,.3; dallah@spill 0,.3; guest@shocked 2.6,0",""],[/مكيف|المكيف|يقطر/,"majlis","ac@leaking 0,-1.5; elder@shocked 0,.8",""],
 [/ماء|مويه|تسريب|غرق|غرقان|مغسلة|مطر|سيل/,"street","puddle 0,.5; pipe@leaking 0,-1.5; man@panic -2.8,1",""],[/كهرب|الكهرب|فصل|ظلام|الإضاءة|الأضواء/,"home","fuse_box@broken 0,-1.5 fx=sparks; guest@phone -2.6,1",""],
 [/خيمة|كشتة/,"desert","tent@flying 0,-1; man@panic -2.8,1",""],[/باب|مفتاح|قفل|مصعد/,"office","elevator@stuck 0,-1; man@panic 2.6,1",""],[/كنب|سجاد|بخور/,"majlis","sofa@torn 0,-1; guest@shocked 2.6,.6",""],
 [/عروس|عريس|فرح|حفلة|كيكة|ميكروفون/,"party","round_table 0,-.5; cake@fallen 0,1; guest@film -3,1",""],[/مكتب|اجتماع|طابعة|مدير|موظف|إيميل|ملف|الجهاز/,"office","desk 0,-.6; printer@jammed 0,-.6 on=0; boss@angry -2.8,1",""],
 [/ورشة|مثقاب|مسمار|مطرقة|صبغ|سلم/,"workshop","ladder@shaking 0,-.5; worker@panic 0,.8",""],[/مول|كاشير|عربة|المحل|طابور|سوق/,"mall","cart@fallen 0,.3; egg@broken 1.4,1; guest@shocked -2.6,1",""],
 [/قدر|رز|طبخ|زيت|فرن|الغاز|ثلاجة|مطبخ/,"kitchen","stove 0,-1; pot@smoking 0,-1 on=0 fx=smoke; chef@panic -2.8,1",""]];
let BANK=null;function bank(){if(BANK)return BANK;BANK={};const src=typeof SCENES3D!=="undefined"?SCENES3D:(typeof globalThis!=="undefined"&&globalThis.SCENES3D)||null;if(src)for(const t in src){const r=parseLine(src[t]);if(r)BANK[t]=r.spec}return BANK}
const NIGHT_RE=/الليل|ليل |العتمة|ظلام|الظلام/;
/* The verified scene for a scenario (bank by title -> rules -> generic), with the situation's bystanders added. Never null. */
function forScenario(sc){sc=sc||{};const env=Number.isInteger(sc.env)&&sc.env>=0&&sc.env<8?ENV_PLACE[sc.env]:null;let spec=null,src="bank";
 const b=bank()[sc.t];if(b)spec=JSON.parse(JSON.stringify(b));
 if(!spec){src="rules";const txt=" "+[sc.t,sc.s].join(" ")+" ",r=RULES.find(x=>x[0].test(txt));
  spec=(r?parseLine((env||r[1])+" day clear | "+r[2]+" | "+r[3]):parseLine((env||"desert")+" day clear | man@panic -1,.5; crate@shaking 1.6,0 | ")).spec;if(!r)src="generic"}
 if(NIGHT_RE.test((sc.t||"")+" "+(sc.s||"")+" ")&&spec.time==="day")spec.time="night";
 // (one place, several sides: each telling of the story picks one of those that fit it, the same on every device)
 if(spec.sides&&spec.sides.length>1){const s=spec.sides[hash((sc.t||"")+"|"+(sc.s||""))%spec.sides.length];if(s==="main")delete spec.side;else spec.side=s}else if(!spec.sides&&!spec.side){const s=sideFor(spec,(sc.t||"")+" "+(sc.s||""));if(s)spec.side=s}delete spec.sides;
 const by=bystanders(sc.s).filter(o=>!spec.objects.some(x=>x.k===o.k));spec.objects=spec.objects.concat(by).slice(0,14);spec.src=src;return spec}
// compact transport for the group presence (host -> players)
const r2=v=>Math.round(v*100)/100;
const pack=sp=>sp?JSON.stringify({p:sp.place,d:sp.side||undefined,t:sp.time,w:sp.weather,f:sp.focus,s:sp.src,b:sp.beats||undefined,c:sp.core&&sp.core.length?sp.core:undefined,o:sp.objects.map(o=>{const a=[o.k,o.st,r2(o.x),r2(o.z)],e={};if(o.rot)e.r=Math.round(o.rot);if(o.s!==1)e.s=r2(o.s);if(o.c)e.c=o.c;if(o.on!=null)e.on=o.on;if(o.to!=null)e.to=o.to;if(o.fx)e.fx=o.fx;if(o.n)e.n=o.n;if(o.parts)e.parts=o.parts;if(o.by)e.by=1;["v","up","at","stain","link"].forEach(q=>{if(o[q]!=null)e[q]=o[q]});if(Object.keys(e).length)a.push(e);return a})}):"";
function unpack(s){try{const j=typeof s==="string"?JSON.parse(s):s;if(!j||!Array.isArray(j.o))return null;const r=repair({place:j.p,side:j.d,time:j.t,weather:j.w,focus:j.f,beats:j.b,objects:j.o.map(a=>Object.assign({k:a[0],st:a[1],x:a[2],z:a[3]},a[4]||{}))},{});if(!r)return null;r.spec.src=j.s||"ai";if(Array.isArray(j.c))r.spec.core=j.c.filter(x=>typeof x==="string"&&x.length<80).slice(0,6);return r.spec}catch(e){return null}}
return{SIDES,sideFor,AL,FAM,FAMOF,KINDS,LIKE,pick,STS,FX,PLACES,TIMES,WEATHER,ENV_PLACE,kindOf,stateOf,repair,covers,parseLine,bystanders,forScenario,bank,pack,unpack,
 /* the vocabulary exactly as the Worker prompt lists it (a test compares them) */
 vocab:()=>({kinds:KINDS.join(" "),obj:ST.obj,person:ST.person,animal:ST.animal,fx:FX.join(" "),places:PLACES.join(" ")})}})();
if(typeof module!=="undefined")module.exports=SSPEC;
