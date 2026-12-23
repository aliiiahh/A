"use strict";
/* ===== ODD: whatever else a plan can name =====
   «اربط السيارة بالعمود» · «ارميها في البحر» · «احط الخيمة فوق الجبل» · «اجيب مولد كهرباء» · «حولها الى قارب»
   Things no scene of ours has of itself, so that what the player names is really there: he names it, it stands in the set (cine3d-rig.js).
     ODD.find(word, place, indoor)   an Arabic or English word (its prefixes and endings peeled off) → {k: kind of model, …} or null
     ODD.has(kind)                   is it one of the models below (or a word that has only a list of simple parts)
   Models are built like all the others (bake3d.js); a man is 3.45 tall, their front is to us (+z), vehicles' front is +x. */
const ODD=(()=>{
/* words → kind. «=» in front: one of the kinds other files know (scenespec.js, cast3d.js) */
const T=`
pole|عمود عامود سارية ساريه عمدان اعمدة اعمده pole post pillar column
sea|بحر البحر شاطي شاطئ محيط بحيرة بحيره نهر وادي سيل sea ocean lake river
=pool|مسبح بركة بركه حوض سباحة pool
hole|حفرة حفره بير بئر هاوية هاويه فتحة hole pit well
house|بيت بيتي بيتنا البيت منزل فلة فيلا كوخ عمارة عماره مبنى مبني بناية house home building villa hut
mountain|جبل جبال تل هضبة mountain hill
boat|قارب قوارب مركب سفينة سفينه باخرة يخت لنش بوت boat ship yacht canoe
moon|قمر القمر moon
sun|شمس الشمس sun
fence|سور سياج حاجز شبك درابزين fence railing barrier
generator|مولد مولده جنريتر ماطور مكينة مكينه محرك ماكينة generator engine motor machine
battery|بطارية بطاريه بطاريات اشتراك battery
tank|خزان خزانات وايت تانكي tank
statue|تمثال تماثيل صنم statue
fountain|نافورة نافوره نوافير fountain
safe|خزنة خزنه صندوق_امانات تجوري safe vault
chest|صندوق صناديق كنز chest treasure trunk
trampoline|نطاطة نطاطه ترامبولين نطيطة trampoline
ramp|منحدر رامب مطب طلعة ramp slope
cannon|مدفع مدافع cannon
catapult|منجنيق مقلاع نبيطة catapult slingshot
cage|قفص اقفاص سجن زنزانة cage jail prison
net|شبكة شبكه شباك_صيد net
bath|بانيو حوض_استحمام bathtub bath
toilet|مرحاض تواليت كرسي_حمام toilet
swing|مرجيحة مرجيحه ارجوحة ارجوحه مراجيح swing
slide|زحليقة زحليقه زحلوقة slide
snowman|رجل_ثلج رجل_الثلج snowman
dino|ديناصور دينصور ديناصورا الديناصور ديناصورات تنين dinosaur dino dragon
shark|قرش حوت دلفين shark whale dolphin
elephant|فيل افيال elephant
monkey|قرد قرود سعدان monkey gorilla
turtle|سلحفاة سلحفاه سلاحف turtle
snake|ثعبان ثعابين حية افعى snake
giraffe|زرافة زرافه زرافات giraffe
penguin|بطريق بطاريق penguin
bear|دب دبب باندا bear panda polar_bear
rabbit|ارنب ارانب rabbit bunny kangaroo
duck|بطة بطه بط وزة وزه اوزة duck goose swan
mouse|فار فاره فيران جرذ mouse rat hamster
frog|ضفدع ضفدعه ضفادع frog toad
octopus|اخطبوط octopus squid
spider|عنكبوت عناكب عقرب spider scorpion
eagle|نسر نسور ببغاء بومه eagle parrot owl
bee|نحلة نحله نحل دبور bee wasp
tornado|اعصار زوبعة زوبعه دوامة عاصفة عاصفه tornado hurricane cyclone whirlwind twister
crown|تاج تيجان crown
sword|سيف سيوف خنجر رمح sword dagger spear
bomb|قنبلة قنبله قنابل ديناميت لغم bomb dynamite tnt grenade
bell|جرس اجراس bell
hat|قبعة قبعه طاقية طاقيه كاب hat cap helmet
cactus|صبارة صباره صبار cactus
throne|عرش كرسي_الملك throne
antenna|هوائي اريال دش برج satellite antenna tower
windmill|طاحونة طاحونه توربين windmill turbine
anchor|مرساة مرساه انكر anchor
magnet|مغناطيس_كبير bigmagnet
curb|رصيف الرصيف sidewalk curb pavement
roof|سطح السطح سقف السقف roof ceiling
volcano|بركان volcano
pyramid|هرم اهرامات pyramid
gate|بوابة بوابه gate
=sedan|مركبة مركبه
house|قلعة قلعه قصر مسجد جامع مدرسة مدرسه مستشفى مستشفي مطعم متجر سوق بنك مصنع دكان بقالة بقاله فندق مستودع كشك مخزن castle palace mosque school hospital restaurant shop store bank factory hotel
boat|غواصة غواصه submarine
dino|تمساح crocodile
moon|نجمة نجمه نجم كوكب star planet
fountain|شلال waterfall
=tree|غابة غابه حديقة حديقه forest garden
=horse|حمار بغل donkey mule
=bus|قطار مترو train metro
=bulldozer|دبابة دبابه tank_army
=crane|ونش رافعة_شوكية كرين crane
=towtruck|سطحة سطحه
=bulldozer|شيول بلدوزر دركتر حفار جرافة bulldozer excavator tractor
=taxi|تاكسي ليموزين taxi cab
=helicopter|هليكوبتر هليوكوبتر helicopter
=plane|طيارة طياره طائرة طائره plane airplane jet
=rocket|صاروخ صواريخ rocket missile
=ufo|طبق_طاير صحن_طاير ufo
=robot|روبوت robot
=horse|حصان خيل فرس horse
=cow|بقرة بقره ثور cow bull
=lion|اسد نمر lion tiger
=bridge|جسر كوبري bridge
=atm|صراف atm
=shelf|دولاب خزانه كبت مكتبه closet wardrobe cupboard bookshelf`.trim().split("\n").map(l=>{const [k,w]=l.split("|");return[k,w.split(/\s+/)]});
let MP=null;const N=s=>typeof LEX!=="undefined"?LEX.norm(s):String(s).toLowerCase();
function map(){if(MP)return MP;MP=new Map();T.forEach(([k,w])=>w.forEach(x=>{const y=N(x.replace(/_/g," "));if(!MP.has(y))MP.set(y,k)}));return MP}
/* every plain form a written word can stand for: «بالعمود» عمود، «وللبيت» بيت، «عمودنا» عمود */
function forms(w){const O=[w],add=x=>{if(x.length>=2&&!O.includes(x))O.push(x)};O.slice().forEach(x=>{if(/^[وف]..+/.test(x))add(x.slice(1))});O.slice().forEach(x=>{const m=/^(?:بال|كال|فال|لل|ال)(..+)$/.exec(x);if(m)add(m[1]);const q=/^[بلك](..+)$/.exec(x);if(q&&!/^لل/.test(x)){add(q[1])}});O.slice().forEach(x=>{const m=/^(...*?)(?:ها|هم|نا|كم|ه|ي|ك)$/.exec(x);if(m&&m[1].length>=3)add(m[1]);const f=/^(..+)ت(?:ي|ه|ها|هم|نا|ك|كم)$/.exec(x);if(f)add(f[1]+"ه")});return O}
const PLACED={roof:(p,ind,w,n)=>ind?(/^(?:ال|لل)سطح$/.test(w)&&!/^ال/.test(n||"")?"house":null):"roof",pole:(p,ind)=>ind?"column":p==="street"||p==="station"||p==="city"?"=lamp_post":"pole"};
function find(word,place,ind,next){const M=map(),w=N(word);let k=null;if(next)for(const f of forms(w)){k=M.get(f+" "+N(next));if(k)break}if(!k)for(const f of forms(w)){k=M.get(f);if(k)break}if(!k)return null;if(PLACED[k])k=PLACED[k](place,ind,w,next&&N(next));if(!k)return null;return{k:k.replace(/^=/,""),own:k[0]!=="="}}
const KINDS=new Set(T.filter(q=>q[0][0]!=="=").map(q=>q[0]).concat("column"));
if(typeof BK3!=="undefined"&&typeof MD3!=="undefined"&&MD3.def)(()=>{
const {part,decal,write,kind,mixC,two,wheel,ring,ez,cl}=BK3,{grp,shade,hex,rnd}=MD3.H,PI=Math.PI,sin=Math.sin,cos=Math.cos;
const D=(k,f)=>{KINDS.add(k);MD3.def(k,kind(k,f))};
const INK=0x23242c,STEEL=0xb9c0ca,DK=0x59606f,WOOD=0x9a6b3c,WD=0x6f4a28,WHITE=0xf4f1e8,RED=0xd3262b,GOLD=0xd9a834,STONE=0xb9b0a0,GREEN=0x4f9a4a,CON=0xc9c4b8;
/* ---- posts ---- */
D("pole",()=>{const g=grp();part(g,"pole",B=>{B.la([[.3,0],[.26,.12],[.2,.4],[.17,3],[.14,6.2],[.12,6.3],[0,6.34]],WOOD,null,"",12);B.cy(.42,.5,.14,STONE,[0,.07,0],null,"",12);[1.2,2.7,4.4].forEach((y,i)=>B.to(.185-i*.012,.022,WD,[0,y,0],[PI/2,0,0]));[[.17,1.7,.9],[-.15,3.4,.7]].forEach(q=>B.bx(.02,q[2],.02,WD,[q[0]*.55,q[1],.14]));B.rb(2.1,.16,.16,.04,WD,[0,5.72,.12]);B.rb(1.5,.14,.14,.04,WD,[0,5.2,.12]);[-.92,-.5,.5,.92].forEach(x=>{B.cy(.035,.035,.12,STEEL,[x,5.85,.12]);B.sp(.085,0x7fd0c8,[x,5.95,.12],[1,1.1,1],"s")});two(s=>B.tu([[s*.75,5.66,.12],[s*.35,5.45,.12],[0,5.3,.1]],.03,DK,null,null,"",3,6))});return{g,c:WOOD}});
D("column",()=>{const g=grp();part(g,"col",B=>{B.rb(1.3,.3,1.3,.05,CON,[0,.15,0]);B.rb(1.08,.18,1.08,.06,WHITE,[0,.38,0]);B.la([[.44,0],[.48,.08],[.4,.2],[.38,2.5],[.36,5.1],[.42,5.2],[.5,5.35],[.5,5.42]],WHITE,[0,.46,0],"",20);ring(12,a=>B.bx(.05,4.7,.05,shade(WHITE,-.14),[cos(a)*.375,3.05,sin(a)*.375],[0,-a,0]));B.to(.44,.05,GOLD,[0,.72,0],[PI/2,0,0],0,"s");B.to(.41,.05,GOLD,[0,5.55,0],[PI/2,0,0],0,"s");B.rb(1.24,.26,1.24,.05,CON,[0,6,0])});return{g,c:WHITE}});
/* ---- water, holes, ground ---- */
D("sea",()=>{const g=grp(),c=0x2f9fe0;const w=part(g,"sea",B=>{const P=[];ring(28,(a,i)=>{const r=1+.05*sin(i*1.7)+.03*sin(i*4.1);P.push([cos(a)*r*3.7,sin(a)*r*1.75,.5])});B.pr(P.map(q=>[q[0]*1.07,q[1]*1.12,.5]),.02,0,0xf0e0b4,[0,.012,0],[-PI/2,0,0]);B.pr(P.map(q=>[q[0]*1.03,q[1]*1.05,.5]),.02,0,0xeaf8ff,[0,.024,0],[-PI/2,0,0]);B.pr(P,.03,0,c,[0,.04,0],[-PI/2,0,0],"s");B.pr(P.map(q=>[q[0]*.7,q[1]*.66,.5]),.03,0,shade(c,-.16),[.2,.047,0],[-PI/2,0,0],"s")});
 const L=[];for(let i=0;i<7;i++)L.push(part(g,"wave"+i,B=>{const x=[-2.5,-1.5,-.6,.5,1.4,2.3,.1][i],z=[.2,-.8,.7,-.3,.75,-.45,-1.1][i];B.tu([[-.5,0,0],[-.25,.09,0],[0,.03,0],[.25,.09,0],[.5,0,0]],.035,0xffffff,[x,.08,z],null,"s",10,6)}));w.traverse(m=>{m.castShadow=false});
 return{g,c,h:.1,top:.08,tick(t){L.forEach((q,i)=>{q.position.x=sin(t*1.1+i*1.3)*.22;q.position.y=.02+Math.abs(sin(t*1.7+i))*.05})}}});
D("hole",()=>{const g=grp();part(g,"hole",B=>{const P=[];ring(22,(a,i)=>{const r=1+.07*sin(i*2.1);P.push([cos(a)*r*1.9,sin(a)*r*1.05,.3])});B.pr(P.map(q=>[q[0]*1.12,q[1]*1.18,.3]),.03,0,0xa88452,[0,.012,0],[-PI/2,0,0]);B.pr(P,.03,0,0x3a2a1c,[0,.03,0],[-PI/2,0,0]);B.pr(P.map(q=>[q[0]*.84,q[1]*.78,.3]),.03,0,0x120d0a,[0,.036,-.06],[-PI/2,0,0]);ring(11,(a,i)=>B.sp(.16+.08*(i%3),[0xa88452,0x8d6c40,0xbb9660][i%3],[cos(a)*2.15,.06,sin(a)*1.25],[1.3,.7,1]))});g.traverse(m=>{m.castShadow=false});return{g,c:0x3a2a1c,h:.2,top:.04}});
D("mountain",()=>{const g=grp();part(g,"mt",B=>{const c=0x9a7b58;[[0,0,2.7,5.4],[-1.5,.35,1.7,3.2],[1.6,.25,1.8,3.7]].forEach(([x,z,r,h],i)=>{B.cn(r,h,shade(c,i*-.05),[x,h/2,z],[0,i*.7,0],"",7);B.cn(r*.36,h*.36,WHITE,[x,h*.823,z],[0,i*.7,0],"",7)});[[-2.4,.9,.5],[2.3,1.1,.45],[.5,1.6,.4]].forEach(q=>B.sp(q[2],0x86694a,[q[0],q[2]*.5,q[1]],[1.2,.8,1]))});return{g,c:0x9a7b58}});
D("volcano",()=>{const g=grp();part(g,"v",B=>{B.la([[2.6,0],[2.1,.7],[1.5,1.9],[1.05,3.1],[.8,3.9],[.62,3.9],[.5,3.6]],0x5c4238,null,"",12);B.cy(.6,.6,.06,0xff7a1e,[0,3.66,0],null,"e",12);[[.75,3.85,.2,.4],[-.5,3.8,.62,-.6],[.15,3.8,.78,.1]].forEach(([x,y,z],i)=>B.tu([[x,y,z],[x*1.35,y-.9,z*1.5+.1],[x*1.7,y-1.9-i*.3,z*2+.35]],.13,0xff5a1e,null,null,"e",10,7))});return{g,c:0x5c4238}});
D("curb",()=>{const g=grp();part(g,"c",B=>{for(let i=0;i<7;i++){B.rb(.78,.34,.42,.05,i%2?0x2b2b30:0xf5c518,[-2.4+i*.8,.17,1.02]);for(let j=0;j<3;j++)B.rb(.76,.3,.6,.03,[0xd8cfc0,0xcbbfae,0xe2dacb][(i+j)%3],[-2.4+i*.8,.15,.48-j*.62])}});return{g,c:0xd8cfc0,top:.32}});
/* ---- buildings ---- */
D("house",()=>{const g=grp(),c=0xe8cfa0;part(g,"h",B=>{B.rb(4.2,3.7,2.6,.06,c,[0,1.85,0]);B.rb(4.4,.34,2.8,.05,0xb98d5a,[0,.17,0]);B.rb(4.4,.22,2.8,.05,0xb98d5a,[0,3.72,0]);for(let i=0;i<6;i++){B.pr([[-.26,0],[.26,0],[.26,.22],[.1,.22],[.1,.44],[-.1,.44],[-.1,.22],[-.26,.22]],.2,.02,WHITE,[-1.75+i*.7,3.82,1.22])}B.pr([[-.52,0],[.52,0],[.52,1.35,.5],[0,1.95,.1],[-.52,1.35,.5]],.08,.02,WHITE,[0,.32,1.27]);B.pr([[-.4,0],[.4,0],[.4,1.25,.4],[0,1.7,.1],[-.4,1.25,.4]],.1,.02,0x7a3f22,[0,.32,1.3]);B.sp(.06,GOLD,[.24,1.05,1.43],null,"s");two(s=>{B.rb(.9,1.05,.08,.04,WHITE,[s*1.35,2.1,1.3]);B.rb(.72,.86,.1,.03,0x7fc4e8,[s*1.35,2.1,1.31],null,"s");B.bx(.05,.86,.12,WHITE,[s*1.35,2.1,1.32]);B.bx(.72,.05,.12,WHITE,[s*1.35,2.1,1.32]);B.rb(1,.16,.26,.04,0xb98d5a,[s*1.35,1.5,1.36]);[-.25,0,.25].forEach((k,i)=>B.sp(.11,[0xe8527a,0xffc93c,0xe8527a][i],[s*1.35+k,1.66,1.4]))});B.cy(.3,.3,.62,WHITE,[1.3,4.2,-.4],null,"",14)});return{g,c}});
D("roof",()=>{const g=grp();part(g,"r",B=>{two(x=>two(z=>B.rb(.24,2.9,.24,.04,WD,[x*1.75,1.45,z*.95])));B.rb(4.1,.24,2.5,.05,0xb9603f,[0,3,0]);for(let i=0;i<8;i++)B.rb(.46,.1,2.56,.04,i%2?0xc67a52:0xa9502f,[-1.76+i*.503,3.16,0])});return{g,c:0xb9603f,top:3.2}});
D("gate",()=>{const g=grp();part(g,"g",B=>{two(s=>{B.rb(.6,4,.6,.06,CON,[s*1.7,2,0]);B.sp(.34,GOLD,[s*1.7,4.25,0],null,"s");for(let i=0;i<5;i++)B.cy(.05,.05,2.9,INK,[s*(.2+i*.29),1.65,0]);B.rb(1.36,.1,.1,.03,INK,[s*.72,.4,0]);B.rb(1.36,.1,.1,.03,INK,[s*.72,2.9,0]);B.to(.24,.04,GOLD,[s*.72,1.7,.04],null,0,"s")})});return{g,c:INK}});
D("fence",()=>{const g=grp();part(g,"f",B=>{for(let i=0;i<8;i++)B.pr([[-.2,0],[.2,0],[.2,1.75],[0,2.05],[-.2,1.75]],.1,.02,i%2?WHITE:0xe6dfd0,[-1.75+i*.5,.05,0]);[.55,1.4].forEach(y=>B.rb(4.05,.16,.1,.03,0xd8cfbc,[0,y,-.1]))});return{g,c:WHITE}});
D("antenna",()=>{const g=grp();part(g,"a",B=>{two(x=>two(z=>B.tu([[x*.95,0,z*.7],[x*.5,2.6,z*.4],[x*.16,5.2,z*.14]],.07,RED,null,null,"",4,6)));[1,2.2,3.4,4.5].forEach((y,i)=>{const k=.95-y*.152;two(z=>B.bx(k*2,.07,.07,i%2?RED:WHITE,[0,y,z*k*.75]));two(x=>B.bx(.07,.07,k*1.5,i%2?RED:WHITE,[x*k,y,0]))});B.cy(.05,.05,1.1,STEEL,[0,5.7,0]);B.sp(.13,0xff3a30,[0,6.3,0],null,"e");B.la([[0,0],[.35,.05],[.62,.2],[.78,.42]],WHITE,[.35,4.1,.4],"d",18,[PI*.42,0,-.3])});return{g,c:RED}});
D("windmill",()=>{const g=grp();part(g,"w",B=>{B.la([[.34,0],[.24,2],[.16,5]],WHITE,null,"",14);B.rb(.4,.36,.9,.12,STEEL,[0,5.05,.05])});const r=part(g,"r",B=>{B.sp(.2,RED,[0,0,0],null,"s");ring(3,a=>B.pr([[-.1,0],[.1,0],[.17,.8],[.05,2.1],[-.05,2.1]],.05,.01,WHITE,[0,0,0],[0,0,a]))});r.position.set(0,5.05,.58);return{g,c:WHITE,tick(t){r.rotation.z=-t*2.4}}});
D("pyramid",()=>{const g=grp();part(g,"p",B=>{for(let i=0;i<8;i++)B.rb(4.4-i*.54,.42,4-i*.49,.03,[0xe0bf7c,0xd6b26c][i%2],[0,.21+i*.42,0])});return{g,c:0xe0bf7c}});
/* ---- up there ---- */
D("moon",()=>{const g=grp();part(g,"m",B=>{B.sp(1.25,0xf4ecc8,[0,1.3,0]);[[-.4,1.75,1.06,.24],[.45,1.2,1.12,.3],[-.35,.85,1.05,.2],[.2,2.05,.9,.16]].forEach(q=>B.sp(q[3],0xd9cfa2,[q[0],q[1],q[2]],[1,1,.35]))});return{g,c:0xf4ecc8}});
D("sun",()=>{const g=grp();part(g,"s",B=>B.sp(1,0xffcf3a,[0,1.6,0],null,"e"));const r=part(g,"r",B=>ring(12,(a,i)=>B.cn(.2,i%2?.5:.75,0xffa726,[cos(a)*1.38,sin(a)*1.38,0],[0,0,a-PI/2],"e",4)));r.position.y=1.6;return{g,c:0xffcf3a,tick(t){r.rotation.z=t*.5}}});
/* ---- machines ---- */
D("generator",()=>{const g=grp();part(g,"g",B=>{two(s=>B.rb(2.3,.14,.14,.05,INK,[0,.1,s*.5]));B.rb(2,1.05,1.05,.08,RED,[0,.72,0]);B.rb(2.05,.2,1.1,.06,INK,[0,1.3,0]);for(let i=0;i<6;i++)B.bx(.07,.6,.03,INK,[-.75+i*.15,.75,.54]);B.rb(.72,.62,.05,.04,0x2d323c,[.5,.78,.54]);[[.32,.92,0x3ddc84],[.52,.92,0xffc93c],[.7,.92,0xff4b5c]].forEach(q=>B.sp(.05,q[2],[q[0],q[1],.58],null,"e"));two(s=>B.cy(.09,.09,.05,WHITE,[.5+s*.15,.68,.57],[PI/2,0,0]));B.cy(.09,.09,.6,STEEL,[-.8,1.6,-.25],null,"s");B.tu([[-.95,1.4,.42],[-.95,1.75,.42],[.95,1.75,.42],[.95,1.4,.42]],.05,STEEL,null,null,"s",16,8)});return{g,c:RED}});
D("battery",()=>{const g=grp();part(g,"b",B=>{B.rb(1.5,1,.9,.07,INK,[0,.5,0]);B.rb(1.54,.2,.94,.05,0x3b82d8,[0,.98,0]);two(s=>{B.cy(.11,.13,.2,s>0?RED:0x8a919c,[s*.48,1.17,0],null,"s")});B.bx(.34,.08,.03,RED,[.42,.55,.46]);B.bx(.08,.34,.03,RED,[.42,.55,.465]);B.bx(.34,.08,.03,WHITE,[-.42,.55,.46]);B.pr([[.05,.3],[-.17,-.04],[0,-.04],[-.06,-.32],[.18,.06],[.01,.06]],.03,0,0xffd23f,[0,.52,.455])});return{g,c:INK}});
D("tank",()=>{const g=grp();part(g,"t",B=>{B.la([[1.05,0],[1.1,.1],[1.1,2.1],[.98,2.35],[.4,2.62],[.4,2.78],[0,2.8]],0x3f86c9,null,"s",22);[.6,1.1,1.6].forEach(y=>B.to(1.1,.05,0x2f6aa4,[0,y,0],[PI/2,0,0]));B.cy(.07,.07,.3,GOLD,[0,.35,1.18],[PI/2,0,0],"s");B.rb(.24,.07,.07,.02,RED,[0,.5,1.26])});decalSafe(g,"wtr",1.3,.6,"ماء","#ffffff",[0,1.36,1.13]);return{g,c:0x3f86c9}});
D("cannon",()=>{const g=grp();part(g,"c",B=>{B.cy(.36,.48,2.3,INK,[.35,1.25,0],[0,0,-1.05],"s",16);B.to(.4,.07,0x3b3d48,[1.32,1.8,0],[0,PI/2,.52],0,"s");B.sp(.42,INK,[-.72,.66,0],null,"s");two(s=>{B.to(.66,.1,WD,[0,.74,s*.62]);ring(4,a=>B.bx(1.2,.08,.06,WOOD,[0,.74,s*.62],[0,0,a/2]));B.sp(.13,GOLD,[0,.74,s*.72],null,"s")});B.rb(1.9,.18,.5,.05,WD,[-.6,.42,0],[0,0,.2]);[[-1.5,.24,.7],[-1.2,.24,1],[-1.75,.24,1.02],[-1.48,.62,.9]].forEach(q=>B.sp(.24,0x2b2d36,q,null,"s"))});return{g,c:INK}});
D("catapult",()=>{const g=grp();part(g,"c",B=>{two(s=>{B.rb(3,.24,.22,.05,WD,[0,.42,s*.72]);B.rb(.2,2,.2,.05,WOOD,[.35,1.35,s*.72],[0,0,.12]);two(k=>B.cy(.36,.36,.16,WOOD,[k*1.1,.36,s*.92],[PI/2,0,0],"",14))});B.rb(.22,.22,1.7,.05,WD,[.24,2.25,0]);B.rb(3.1,.17,.2,.05,WOOD,[-.35,1.25,0],[0,0,-.72]);B.la([[0,0],[.35,.05],[.45,.28]],WD,[-1.5,2.2,0],"d",12);B.to(.14,.05,0xd8c49a,[.24,1.9,0],[0,PI/2,0])});return{g,c:WOOD}});
D("trampoline",()=>{const g=grp();part(g,"t",B=>{B.to(1.5,.12,0x2f6fd8,[0,.95,0],[PI/2,0,0],0,"s");B.cy(1.4,1.4,.05,INK,[0,.94,0],null,"",28);ring(6,a=>B.tu([[cos(a)*1.48,.92,sin(a)*1.48],[cos(a)*1.6,.05,sin(a)*1.6]],.06,STEEL,null,null,"s",3,6));B.to(.55,.03,0xffc93c,[0,.97,0],[PI/2,0,0])});return{g,c:0x2f6fd8,top:.97}});
D("ramp",()=>{const g=grp();part(g,"r",B=>{B.pr([[-1.7,0],[1.7,0],[1.7,1.5],[1.55,1.5]],1.9,.03,WOOD,[0,0,0]);for(let i=0;i<4;i++)B.pr([[0,0],[.2,0],[.42,.2],[.22,.2]],.03,0,i%2?RED:WHITE,[-.4+i*.42,.12,.97])});return{g,c:WOOD}});
D("magnet",()=>{const g=grp();part(g,"m",B=>{B.to(.85,.3,RED,[0,1.75,0],null,PI,"s",[1,1,1]);two(s=>{B.cy(.3,.3,.8,RED,[s*.85,1.35,0],null,"s",16);B.cy(.31,.31,.42,WHITE,[s*.85,.78,0],null,"s",16)})});return{g,c:RED}});
D("anchor",()=>{const g=grp();part(g,"a",B=>{B.cy(.1,.12,2.4,DK,[0,1.5,0],null,"s");B.to(.24,.07,DK,[0,2.9,0],null,0,"s");B.rb(1.2,.16,.16,.05,WD,[0,2.35,0]);B.to(.95,.13,DK,[0,1.25,0],[0,0,PI],PI,"s");two(s=>B.cn(.24,.5,DK,[s*.98,1.4,0],[0,0,-s*.35],"s",5))});return{g,c:DK}});
/* ---- afloat ---- */
D("boat",()=>{const g=grp();part(g,"b",B=>{B.pr([[-2.1,.15],[1.7,.15],[2.6,1.15],[2.5,1.25],[-2.35,1.25]],1.5,.12,0xf4f1e8,[0,0,0],null,"s");B.pr([[-2.18,.45],[1.96,.45],[2.22,.75],[-2.24,.75]],1.56,.1,RED,[0,0,0],null,"s");B.rb(3.6,.08,1.2,.04,WOOD,[-.15,1.24,0]);B.rb(1.3,.9,1.05,.1,0x2f6fd8,[-.5,1.7,0],null,"s");two(s=>B.rb(.9,.42,.04,.04,0x9fdcff,[-.5,1.82,s*.54],null,"s"));B.cy(.06,.06,2.6,WD,[.75,2.5,0]);B.pr([[0,0],[1.35,.1],[0,1.9]],.05,.01,WHITE,[.82,1.6,0]);B.pr([[0,0],[.5,.14],[0,.3]],.03,0,GREEN,[.76,3.6,0]);B.to(.26,.08,0xff8a1e,[-1.65,.95,.86],null,0,"s")});return{g,c:WHITE}});
/* ---- at home and in the park ---- */
D("safe",()=>{const g=grp();part(g,"s",B=>{B.rb(1.5,1.7,1.3,.08,0x4d5563,[0,.95,0],null,"s");B.rb(1.24,1.42,.08,.05,0x6b7484,[0,.95,.66],null,"s");B.to(.24,.05,GOLD,[-.12,1,.74],null,0,"s");ring(4,a=>B.cy(.03,.03,.5,GOLD,[-.12,1,.74],[0,0,a/2],"s"));B.rb(.12,.34,.1,.03,GOLD,[.42,1,.73],null,"s");two(x=>B.cy(.1,.12,.12,INK,[x*.55,.06,.4]))});return{g,c:0x4d5563}});
D("chest",()=>{const g=grp();part(g,"c",B=>{B.rb(1.9,.85,1.15,.05,WOOD,[0,.45,0]);B.cy(.575,.575,1.88,WD,[0,.88,0],[0,0,PI/2],"",18);[-.8,0,.8].forEach(x=>{B.rb(.16,.9,1.2,.03,GOLD,[x,.45,0],null,"s");B.to(.585,.05,GOLD,[x,.88,0],[0,PI/2,0],PI,"s")});B.rb(.3,.36,.1,.04,GOLD,[0,.82,.6],null,"s");B.sp(.05,INK,[0,.84,.66])});return{g,c:WOOD}});
D("bath",()=>{const g=grp();part(g,"b",B=>{B.la([[.4,0],[.82,.2],[.95,.75],[1.05,.95],[.98,1]],WHITE,[0,.22,0],"d",22,null,[1.55,1,.8]);B.cy(.92,.92,.05,0x7fd0ff,[0,1.02,0],null,"s",22);two(x=>two(z=>B.sp(.14,GOLD,[x*.95,.14,z*.4],null,"s")));[[-.6,1.12,.2],[.1,1.15,-.1],[.7,1.1,.25],[-.1,1.1,.35]].forEach((q,i)=>B.sp(.2+.05*(i%2),0xffffff,q));B.tu([[1.5,1,0],[1.5,1.6,0],[1.15,1.65,0]],.06,STEEL,null,null,"s",8,7)});return{g,c:WHITE}});
D("toilet",()=>{const g=grp();part(g,"t",B=>{B.la([[.42,0],[.36,.25],[.42,.6],[.62,.95],[.6,1.02]],WHITE,[0,0,.2],"d",18,null,[.85,1,1.05]);B.cy(.5,.5,.07,0xe8e4da,[0,1.04,.2],null,"s",20);B.rb(1.1,.95,.42,.08,WHITE,[0,1.45,-.5],null,"s");B.rb(1.16,.1,.48,.04,0xe8e4da,[0,1.95,-.5],null,"s");B.sp(.06,STEEL,[-.35,1.7,-.27],null,"s")});return{g,c:WHITE}});
D("swing",()=>{const g=grp();part(g,"f",B=>{two(x=>two(z=>B.tu([[x*1.5,3.5,0],[x*1.7,0,z*1]],.09,RED,null,null,"s",3,8)));B.cy(.09,.09,3.1,0x2f6fd8,[0,3.5,0],[0,0,PI/2],"s")});const s=part(g,"s",B=>{two(x=>B.cy(.025,.025,2.4,STEEL,[x*.45,-1.2,0]));B.rb(1.05,.1,.5,.04,WOOD,[0,-2.42,0])});s.position.y=3.5;return{g,c:RED,tick(t){s.rotation.x=sin(t*1.8)*.35}}});
D("slide",()=>{const g=grp();part(g,"s",B=>{B.tu([[-1,2.7,0],[-.5,2.6,0],[.5,1.4,0],[1.2,.45,0],[1.9,.3,0]],.1,0xffc93c,null,null,"s",16,8);B.pr([[-1,2.62],[-.45,2.5,.3],[.55,1.3,.4],[1.25,.36,.3],[2,.22],[2,.32],[1.25,.48,.3],[.6,1.45,.4],[-.4,2.65,.3],[-1,2.74]],.9,.02,0xffc93c,[0,0,0],null,"s");two(s=>{B.tu([[-1,2.95,s*.45],[-.45,2.85,s*.45],[.55,1.68,s*.45],[1.3,.7,s*.45],[2,.5,s*.45]],.07,0xe85a2a,null,null,"s",16,7);B.tu([[-1,3.5,s*.4],[-1.5,0,s*.5]],.08,0x2f6fd8,null,null,"s",3,7)});for(let i=0;i<6;i++)B.cy(.045,.045,.85,STEEL,[-1.07-i*.075,2.5-i*.45,0],[PI/2,0,0],"s")});return{g,c:0xffc93c}});
D("fountain",()=>{const g=grp();part(g,"f",B=>{B.la([[1.7,0],[1.8,.1],[1.75,.55],[1.85,.66],[1.6,.66]],STONE,null,"d",24);B.cy(1.62,1.62,.05,0x4fb4ea,[0,.56,0],null,"s",24);B.la([[.4,0],[.2,.3],[.18,1.1],[.9,1.45],[.95,1.55]],STONE,[0,.5,0],"d",18);B.cy(.82,.82,.05,0x4fb4ea,[0,1.99,0],null,"s",18);B.la([[.16,0],[.1,.4],[.2,.6],[0,.72]],STONE,[0,2,0],"",12);ring(8,a=>B.tu([[cos(a)*.1,2.75,sin(a)*.1],[cos(a)*.5,3.1,sin(a)*.5],[cos(a)*.95,2.5,sin(a)*.95],[cos(a)*1.25,.7,sin(a)*1.25]],.05,0xbfe8ff,null,null,"s",10,6))});return{g,c:STONE}});
D("statue",()=>{const g=grp();part(g,"s",B=>{const c=0xcfc8ba;B.rb(1.7,.5,1.3,.05,STONE,[0,.25,0]);B.rb(1.3,.7,1,.05,CON,[0,.85,0]);B.la([[.5,0],[.42,.7],[.46,1.4],[.34,1.75],[.14,1.85]],c,[0,1.2,0],"",16);B.sp(.32,c,[0,3.35,0],[1,1.12,1]);B.tu([[.36,2.75,0],[.72,2.95,.1],[.8,3.7,.1]],.12,c,null,null,"",8,8);B.tu([[-.36,2.75,0],[-.62,2.35,.15],[-.35,2.05,.4]],.12,c,null,null,"",8,8);B.cn(.14,.3,GOLD,[.8,3.98,.1],[PI,0,0],"s");B.sp(.14,0xff8a1e,[.8,4.2,.1],[1,1.5,1],"e")});return{g,c:STONE}});
D("throne",()=>{const g=grp();part(g,"t",B=>{B.rb(1.5,.8,1.2,.06,GOLD,[0,.4,0],null,"s");B.rb(1.24,.22,1.1,.08,0xa51d2d,[0,.88,.06]);B.pr([[-.75,0],[.75,0],[.75,2,.2],[0,2.7,.3],[-.75,2,.2]],.2,.04,GOLD,[0,.8,-.6],null,"s");B.pr([[-.52,0],[.52,0],[.52,1.7,.2],[0,2.2,.3],[-.52,1.7,.2]],.1,.03,0xa51d2d,[0,.95,-.42]);two(s=>{B.rb(.2,.5,1.1,.06,GOLD,[s*.68,1.25,0],null,"s");B.sp(.15,GOLD,[s*.68,1.56,.5],null,"s")});B.sp(.17,0x3ddc84,[0,3.2,-.4],null,"s")});return{g,c:GOLD}});
D("cage",()=>{const g=grp();part(g,"c",B=>{[.08,3.7].forEach(y=>B.rb(3.6,.16,2.6,.05,DK,[0,y,0],null,"s"));for(let i=0;i<9;i++)two(z=>B.cy(.05,.05,3.6,STEEL,[-1.7+i*.425,1.9,z*1.2],null,"s",8));for(let i=1;i<6;i++)two(x=>B.cy(.05,.05,3.6,STEEL,[x*1.7,1.9,-1.2+i*.4],null,"s",8));B.rb(.3,.36,.14,.05,GOLD,[.2,1.9,1.28],null,"s")});return{g,c:STEEL}});
D("net",()=>{const g=grp();part(g,"n",B=>{two(s=>B.cy(.08,.1,3,WD,[s*1.8,1.5,0]));for(let i=0;i<8;i++)B.bx(3.6,.035,.035,0xe8dfc8,[0,.5+i*.33,0]);for(let i=0;i<11;i++)B.bx(.035,2.35,.035,0xe8dfc8,[-1.7+i*.34,1.65,0])});return{g,c:0xe8dfc8}});
D("cactus",()=>{const g=grp();part(g,"c",B=>{const c=0x3f8f4a;B.la([[.5,0],[.58,.4],[.56,2.3],[.4,2.75],[0,2.95]],c,null,"",12);B.tu([[.4,1.3,0],[1,1.35,0],[1.1,1.7,0],[1.1,2.3,0]],.24,c,null,null,"",10,9);B.sp(.24,c,[1.1,2.32,0]);B.tu([[-.4,1.7,0],[-.9,1.75,0],[-1,2.05,0],[-1,2.5,0]],.21,c,null,null,"",10,9);B.sp(.21,c,[-1,2.52,0]);ring(8,a=>{for(let i=0;i<5;i++)B.bx(.03,.12,.03,WHITE,[cos(a)*.58,.5+i*.45,sin(a)*.58])});B.sp(.2,0xff5fa8,[0,3,0]);B.sp(.09,0xffd23f,[0,3.15,.05])});return{g,c:0x3f8f4a}});
D("snowman",()=>{const g=grp();part(g,"s",B=>{B.sp(.95,WHITE,[0,.85,0]);B.sp(.7,WHITE,[0,2.05,0]);B.sp(.5,WHITE,[0,2.98,0]);B.cn(.09,.5,0xff8a1e,[0,2.98,.68],[PI/2,0,0]);two(s=>{B.sp(.07,INK,[s*.18,3.12,.45]);B.tu([[s*.6,2.2,0],[s*1.1,2.5,.1],[s*1.4,2.8,.1]],.05,WD,null,null,"",5,6)});[1.8,2.1,2.4].forEach(y=>B.sp(.07,INK,[0,y,.68]));B.to(.42,.12,RED,[0,2.62,0],[PI/2,0,0]);B.rb(.2,.6,.1,.04,RED,[.25,2.35,.5]);B.cy(.36,.36,.5,INK,[0,3.65,0]);B.cy(.58,.58,.07,INK,[0,3.42,0])});return{g,c:WHITE}});
/* ---- beasts he may call for (they stand; what is done to them moves them) ---- */
const eye=(B,x,y,z,r)=>{B.sp(r||.1,0xffffff,[x,y,z],null,"s");B.sp((r||.1)*.55,INK,[x+(r||.1)*.5,y,z+(z>0?1:-1)*(r||.1)*.6],null,"s")};
D("dino",()=>{const g=grp(),c=0x5cae4e,b=0xcfe8a8;part(g,"d",B=>{B.sp(1,c,[0,1.75,0],[1.25,1.05,.8]);B.sp(.8,b,[.25,1.55,0],[1.1,.95,.78]);B.tu([[-.9,1.7,0],[-1.9,1.2,0],[-2.8,.5,0],[-3.3,.35,0]],.42,c,null,null,"",12,10);B.sp(.4,c,[-3.2,.36,0],[1.2,.6,.6]);B.tu([[.7,2.3,0],[1.1,3,0],[1.35,3.5,0]],.42,c,null,null,"",8,10);B.sp(.62,c,[1.6,3.75,0],[1.35,.85,.85]);B.rb(1.1,.16,.8,.06,WHITE,[1.95,3.45,0]);two(s=>{eye(B,1.75,4.05,s*.42,.14);B.rb(.5,1.2,.44,.14,c,[-.15,.6,s*.5]);B.sp(.32,c,[.05,.14,s*.52],[1.3,.5,.8]);B.tu([[.9,2,s*.55],[1.3,1.8,s*.6],[1.4,1.55,s*.5]],.12,c,null,null,"",6,7)});[[1.3,4.32],[.82,3.62],[.42,2.98],[-.15,2.86],[-.75,2.62],[-1.3,2.02],[-1.9,1.62],[-2.5,1.12]].forEach(q=>B.cn(.17,.46,0xff8a1e,[q[0],q[1],0],[0,0,.5],"",4))});return{g,c}});
D("shark",()=>{const g=grp(),c=0x5f7f9c;part(g,"s",B=>{B.lo?0:0;B.sp(1,c,[0,1.2,0],[2,.8,.72]);B.sp(.95,WHITE,[.1,1,0],[1.9,.68,.68]);B.cn(.6,1.3,c,[2.1,1.25,0],[0,0,-PI/2],"",14);B.pr([[0,0],[1,0],[.1,1.1]],.12,.03,c,[-.4,1.85,0]);B.pr([[0,0],[.5,.1],[-.6,1.1]],.1,.03,c,[-2,1.2,-.05]);B.pr([[0,0],[.5,-.1],[-.5,-.8]],.1,.03,c,[-2,1.2,-.05]);two(s=>{eye(B,1.6,1.5,s*.45,.11);B.pr([[0,0],[.6,0],[-.3,.9]],.08,.02,c,[.4,.9,s*.6],[s*2,0,0])});for(let i=0;i<5;i++)two(s=>B.cn(.07,.18,0xffffff,[1.4+i*.14,.86,s*(.4-i*.05)],[PI,0,0],"",4))});return{g,c}});
D("elephant",()=>{const g=grp(),c=0x8f98a8;part(g,"e",B=>{B.sp(1.3,c,[-.2,2.3,0],[1.25,1,.85]);two(x=>two(s=>{B.cy(.34,.38,1.5,c,[-.2+x*.9,.78,s*.55]);B.cy(.4,.4,.14,0x757e8e,[-.2+x*.9,.08,s*.55])}));B.sp(.85,c,[1.55,3,0],[1,1,.9]);B.tu([[2.2,2.9,0],[2.7,2.4,0],[2.75,1.6,0],[2.95,1,0],[3.2,.95,0]],.22,c,null,null,"",14,9);two(s=>{eye(B,2.05,3.3,s*.5,.1);B.cy(.75,.75,.1,shade(c,-.1),[1.2,3,s*.95],[PI/2-s*.35,0,0],"",18);B.tu([[2.1,2.6,s*.35],[2.6,2.35,s*.42],[2.95,2.6,s*.42]],.08,WHITE,null,null,"s",8,7)});B.tu([[-1.7,2.4,0],[-2.05,1.9,0],[-2.05,1.4,0]],.06,c,null,null,"",6,6)});return{g,c}});
D("monkey",()=>{const g=grp(),c=0x7a4a2a,f=0xe8c49a;part(g,"m",B=>{B.sp(.62,c,[0,1.05,0],[1,1.1,.85]);B.sp(.44,f,[0,1,.22],[1,1.1,.8]);B.sp(.56,c,[0,2.1,0]);B.sp(.42,f,[0,2,.24],[1.05,.95,.8]);two(s=>{B.sp(.2,f,[s*.58,2.15,0],[.5,1,1]);B.sp(.1,INK,[s*.17,2.2,.56],null,"s");B.sp(.035,0xffffff,[s*.17+.03,2.24,.65],null,"s");B.tu([[s*.5,1.4,0],[s*.95,1.1,.1],[s*.85,.6,.35]],.14,c,null,null,"",8,8);B.tu([[s*.3,.6,.1],[s*.55,.35,.5],[s*.5,.12,.6]],.17,c,null,null,"",8,8);B.sp(.19,f,[s*.5,.12,.72],[.8,.6,1.2])});B.tu([[-.14,1.82,.62],[0,1.76,.65],[.14,1.82,.62]],.025,INK,null,null,"",5,5);B.tu([[0,.6,-.45],[-.5,.4,-.9],[-1,.9,-.9],[-.8,1.4,-.8]],.08,c,null,null,"",12,7)});return{g,c}});
D("turtle",()=>{const g=grp(),c=0x4f9a4a,sh=0x7a5a2e;part(g,"t",B=>{B.sp(1.1,sh,[0,.72,0],[1.15,.75,.95]);B.cy(1.24,1.24,.16,0xcfb070,[0,.52,0],null,"",20);ring(6,a=>B.cy(.32,.36,.1,shade(sh,.18),[cos(a)*.68,1.2,sin(a)*.55],[sin(a)*.55,0,-cos(a)*.55],"",6));B.cy(.34,.38,.1,shade(sh,.18),[0,1.52,0],null,"",6);B.tu([[1.1,.6,0],[1.6,.85,0]],.22,c,null,null,"",4,9);B.sp(.36,c,[1.75,1,0]);two(s=>{eye(B,1.92,1.14,s*.2,.08);two(x=>B.sp(.3,c,[x*.8,.24,s*.85],[1.1,.8,.8]))})});return{g,c}});
D("snake",()=>{const g=grp(),c=0x6cbf3a;part(g,"s",B=>{const P=[];for(let i=0;i<=20;i++){const u=i/20;P.push([-2.2+u*3.6,.22+(u>.78?(u-.78)*6.5:0),Math.sin(u*9)*.5*(1-u*.5)])}B.tu(P,.21,c,null,null,"",48,9);const e=P[20];B.sp(.32,c,[e[0]+.18,e[1]+.05,e[2]],[1.35,.8,.95]);two(s=>eye(B,e[0]+.35,e[1]+.2,e[2]+s*.2,.08));B.bx(.4,.02,.05,RED,[e[0]+.75,e[1],e[2]]);for(let i=2;i<17;i+=3)B.sp(.12,0x2f7a22,[P[i][0],P[i][1]+.17,P[i][2]],[1.4,.5,1])});return{g,c}});
const legs4=(B,c,xs,z,h,r,ft)=>xs.forEach(x=>two(s=>{B.cy(r,r*.85,h,c,[x,h/2+.05,s*z]);B.cy(r*1.05,r*1.1,.16,ft,[x,.08,s*z])}));
D("giraffe",()=>{const g=grp(),c=0xf0b93a,b=0x9a5a24;part(g,"g",B=>{B.sp(.95,c,[-.3,2.5,0],[1.3,.85,.72]);legs4(B,c,[-1.15,.5],.4,2.1,.17,0x5a3a20);B.tu([[.6,2.75,0],[1.05,3.8,0],[1.3,4.9,0],[1.4,5.5,0]],.3,c,null,null,"",12,10);B.sp(.42,c,[1.62,5.75,0],[1.35,.85,.8]);B.sp(.26,0xf7dc9a,[2.05,5.6,0],[1.1,.8,1]);two(s=>{eye(B,1.72,5.95,s*.3,.1);B.cy(.045,.045,.36,b,[1.35,6.2,s*.14]);B.sp(.09,b,[1.35,6.42,s*.14]);B.sp(.17,c,[1.28,5.95,s*.42],[.6,.5,1.3]);B.sp(.03,INK,[2.3,5.66,s*.1]);[[-1,2.7,.6],[-.4,2.95,.62],[.2,2.6,.66],[-.65,2.3,.68],[0,2.15,.6]].forEach((q,i)=>B.sp(.23+.04*(i%2),b,[q[0],q[1],s*q[2]*.93],[1.1,1,.35]))});[[.86,3.1],[1.02,3.6],[1.16,4.1],[1.24,4.6],[1.33,5.05]].forEach(([x,y],i)=>two(s=>B.sp(.15,b,[x+(i%2?.06:-.06),y,s*.24],[.9,1,.4])));for(let i=0;i<7;i++)B.bx(.16,.24,.07,b,[.5+i*.13,3.05+i*.4,0],[0,0,-.25]);B.tu([[-1.5,2.6,0],[-1.8,2,0],[-1.8,1.5,0]],.05,c,null,null,"",6,6);B.sp(.13,b,[-1.8,1.42,0],[.8,1.4,.8])});return{g,c}});
D("penguin",()=>{const g=grp(),c=0x262b38;part(g,"p",B=>{B.la([[.45,0],[.78,.35],[.82,.9],[.62,1.6],[.5,1.85]],c,[0,.14,0],"",18);B.sp(.7,WHITE,[0,.98,.32],[.88,1.2,.86]);B.sp(.56,c,[0,2.3,0]);two(s=>{B.sp(.27,WHITE,[s*.19,2.32,.34],[.95,1.1,.75]);B.sp(.085,INK,[s*.17,2.4,.55],null,"s");B.sp(.028,0xffffff,[s*.17+.03,2.43,.63],null,"s");B.sp(.5,c,[s*.82,1.2,.02],[.26,1.15,.6],"");B.sp(.27,0xff9a1f,[s*.32,.11,.3],[1,.42,1.4])});B.cn(.15,.42,0xff9a1f,[0,2.2,.68],[PI/2,0,0]);B.to(.5,.1,RED,[0,1.86,0],[PI/2,0,0]);B.rb(.18,.55,.08,.03,RED,[.28,1.6,.62],[-.1,0,-.1])});return{g,c}});
D("bear",()=>{const g=grp(),c=0x8a5a34,f=0xc99a68;part(g,"b",B=>{B.sp(1.05,c,[0,1.35,0],[1,1.12,.88]);B.sp(.74,f,[0,1.25,.46],[1,1.12,.78]);B.sp(.78,c,[0,2.9,0]);B.sp(.36,f,[0,2.74,.6],[1.15,.85,.8]);B.sp(.13,INK,[0,2.9,.88],[1.2,.8,.8],"s");B.tu([[-.15,2.62,.86],[0,2.56,.89],[.15,2.62,.86]],.025,INK,null,null,"",5,5);two(s=>{B.sp(.28,c,[s*.56,3.48,0],[1,1,.6]);B.sp(.16,f,[s*.56,3.48,.12],[1,1,.5]);B.sp(.1,INK,[s*.28,3.05,.66],null,"s");B.sp(.035,0xffffff,[s*.28+.03,3.09,.74],null,"s");B.tu([[s*.8,2,.05],[s*1.25,1.6,.25],[s*1.1,1.1,.5]],.27,c,null,null,"",8,9);B.sp(.4,c,[s*.5,.36,.3],[.95,.9,1.25]);B.sp(.24,f,[s*.5,.34,.74],[1,1,.4])})});return{g,c}});
D("rabbit",()=>{const g=grp(),c=0xf2ede4,p=0xf5a9b8;part(g,"r",B=>{B.sp(.62,c,[0,.78,0],[1,1.12,.9]);B.sp(.5,c,[0,1.75,0],[1,.95,.95]);two(s=>{B.sp(.17,c,[s*.2,2.55,-.02],[.8,3.3,.6]);B.sp(.1,p,[s*.2,2.55,.07],[.8,3.4,.45]);B.sp(.08,INK,[s*.2,1.85,.42],null,"s");B.sp(.028,0xffffff,[s*.2+.02,1.88,.48],null,"s");B.sp(.13,c,[s*.09,1.58,.46]);B.sp(.18,c,[s*.42,.95,.42],[.8,1.3,.8]);B.sp(.26,c,[s*.36,.16,.3],[.8,.6,1.6]);[-.05,.06].forEach(y=>B.bx(.4,.015,.015,INK,[s*.36,1.6+y,.5],[0,0,s*y*2]))});B.sp(.07,p,[0,1.68,.55],null,"s");B.rb(.13,.16,.05,.02,WHITE,[0,1.44,.52]);B.sp(.24,WHITE,[0,.6,-.6])});return{g,c}});
D("duck",()=>{const g=grp(),c=0xffd23f;part(g,"d",B=>{B.sp(.8,c,[0,.85,0],[1.3,.85,.95]);B.cn(.36,.7,c,[-1.05,1.15,0],[0,0,.95],"",10);B.sp(.5,c,[.75,1.85,0]);B.sp(.26,0xff8a1e,[1.28,1.78,0],[1.25,.36,1]);two(s=>{eye(B,.95,2.02,s*.33,.1);B.sp(.5,shade(c,-.1),[-.15,.95,s*.7],[1.15,.7,.3]);B.cy(.05,.05,.3,0xff8a1e,[.05,.18,s*.3]);B.rb(.44,.07,.32,.03,0xff8a1e,[.14,.04,s*.3])})});return{g,c}});
D("mouse",()=>{const g=grp(),c=0x9aa0ad,p=0xf5a9b8;part(g,"m",B=>{B.sp(.5,c,[0,.5,0],[1.35,.9,.85]);B.sp(.36,c,[.68,.72,0],[1.25,.9,.85]);B.sp(.07,p,[1.16,.72,0],null,"s");two(s=>{B.cy(.27,.27,.07,c,[.5,1.14,s*.3],[PI/2,s*.35,0],"",16);B.cy(.18,.18,.09,p,[.52,1.14,s*.3],[PI/2,s*.35,0],"",16);eye(B,.88,.84,s*.22,.075);[.3,-.35].forEach(x=>B.sp(.12,p,[x,.09,s*.28],[1.3,.6,.8]));B.bx(.015,.015,.34,INK,[1.02,.68,s*.24])});B.tu([[-.6,.4,0],[-1.05,.25,.2],[-1.45,.5,0],[-1.75,.9,.1]],.045,p,null,null,"",12,6)});return{g,c}});
D("frog",()=>{const g=grp(),c=0x55b848,b=0xd8efa8;part(g,"f",B=>{B.sp(.8,c,[0,.72,0],[1.15,.8,1]);B.sp(.6,b,[0,.6,.34],[1.1,.8,.8]);two(s=>{B.sp(.25,c,[s*.42,1.36,.2]);B.sp(.17,0xffffff,[s*.42,1.42,.36],null,"s");B.sp(.09,INK,[s*.42,1.42,.49],null,"s");B.sp(.42,c,[s*.85,.42,-.15],[.75,.9,1.35]);B.rb(.5,.08,.5,.04,shade(c,-.12),[s*.95,.05,.42]);B.tu([[s*.55,.6,.5],[s*.66,.3,.72],[s*.6,.06,.86]],.1,c,null,null,"",6,7)});B.tu([[-.42,.86,.72],[0,.72,.83],[.42,.86,.72]],.03,INK,null,null,"",8,5)});return{g,c}});
D("octopus",()=>{const g=grp(),c=0xb05ad0;const L=[];part(g,"o",B=>{B.sp(.95,c,[0,2,0],[1,1.15,.95]);two(s=>{B.sp(.24,0xffffff,[s*.34,1.95,.78],null,"s");B.sp(.12,INK,[s*.34,1.93,.96],null,"s")});B.tu([[-.2,1.5,.84],[0,1.42,.87],[.2,1.5,.84]],.03,INK,null,null,"",6,5);[[.4,2.75,.4],[-.5,2.6,.35],[0,2.95,.2]].forEach(q=>B.sp(.12,shade(c,.2),q))});for(let i=0;i<8;i++){const a=i/8*2*PI+.2;L.push(part(g,"l"+i,B=>{B.tu([[cos(a)*.5,1.3,sin(a)*.45],[cos(a)*1.1,.75,sin(a)*.95],[cos(a)*1.55,.16,sin(a)*1.3],[cos(a)*2.05,.3,sin(a)*1.6],[cos(a)*2.1,.6,sin(a)*1.6]],.19,c,null,null,"",14,8);[.75,1.3].forEach(k=>B.sp(.07,0xf0c8ff,[cos(a)*(1+k*.6),.5-k*.22,sin(a)*(.9+k*.45)]))}))}return{g,c,tick(t){L.forEach((q,i)=>{q.rotation.y=sin(t*2+i*1.1)*.06})}}});
D("spider",()=>{const g=grp(),c=0x3a3340;part(g,"s",B=>{B.sp(.72,c,[-.55,1.05,0],[1.15,.95,1]);B.sp(.44,c,[.42,.95,0]);[[-.4,1.7],[-.9,1.62]].forEach(([x,y],i)=>B.sp(.15,RED,[x,y,0],[1.3,.4,.8]));two(s=>{eye(B,.72,1.12,s*.16,.12);eye(B,.62,1.28,s*.3,.07);B.cn(.05,.22,WHITE,[.8,.68,s*.1],[PI,0,0]);[.55,.3,.02,-.28].forEach((x,i)=>B.tu([[x,.95,s*.3],[x+(1.5-i)*.35,1.75,s*1],[x+(1.5-i)*.62,.7,s*1.55],[x+(1.5-i)*.75,.04,s*1.8]],.075,c,null,null,"",12,6))})});return{g,c}});
D("eagle",()=>{const g=grp(),c=0x6b4526;const W=[];part(g,"e",B=>{B.sp(.62,c,[0,1.3,0],[1,1.35,.85]);B.sp(.4,WHITE,[.18,2.3,0]);B.cn(.14,.4,0xffb21e,[.62,2.24,0],[0,0,-PI/2-.35],"s");two(s=>{eye(B,.42,2.42,s*.22,.08);B.bx(.24,.05,.07,INK,[.46,2.53,s*.22],[0,0,-.3]);B.cy(.08,.08,.4,0xffb21e,[.05,.32,s*.2]);B.rb(.42,.08,.26,.03,0xffb21e,[.14,.05,s*.2])});B.pr([[0,0],[-.9,-.35],[-.8,-.75],[.05,-.4]],.5,.03,WHITE,[-.35,1,0])});two(s=>{const w=part(g,"w"+s,B=>{B.sp(.5,shade(c,.12),[-.12,-.35,s*.16],[.85,1.55,.32]);[[-.3,-1,.7],[-.12,-1.12,.8],[.06,-1,.7]].forEach(([x,y,l],i)=>B.sp(.17,shade(c,-.12),[x,y+.1,s*.16],[.7,2.1,.45]))});w.position.set(0,1.65,s*.42);W.push([w,s])});return{g,c,tick(t){W.forEach(([w,s])=>{w.rotation.x=-s*(.08+Math.max(0,sin(t*2.2))*.1)})}}});
D("bee",()=>{const g=grp(),c=0xffc62e;const W=[];part(g,"b",B=>{B.sp(.55,c,[0,1.5,0],[1.4,1,1]);[-.42,-.05,.3].forEach((x,i)=>B.cy([.46,.57,.54][i],[.5,.57,.5][i],.17,INK,[x,1.5,0],[0,0,PI/2],"",18));B.sp(.38,c,[.8,1.62,0]);B.cn(.09,.3,INK,[-.88,1.46,0],[0,0,PI/2]);two(s=>{eye(B,1,1.74,s*.2,.1);B.tu([[.9,1.95,s*.12],[1.05,2.25,s*.2]],.025,INK,null,null,"",4,5);B.sp(.06,INK,[1.05,2.28,s*.2]);[-.15,.15].forEach(x=>B.tu([[x,1.05,s*.2],[x+.08,.78,s*.3]],.035,INK,null,null,"",3,5))})});two(s=>{const w=part(g,"w"+s,B=>B.sp(.42,0xdff4ff,[-.12,.36,s*.16],[.75,1.15,.16],"s"));w.position.set(.05,1.95,s*.18);W.push([w,s])});return{g,c,tick(t){W.forEach(([w,s])=>{w.rotation.x=s*(.35+sin(t*26)*.3)})}}});
/* ---- weather, and what one wears, rings and fears ---- */
D("tornado",()=>{const g=grp(),c=0xb9b4a8;const R=[],J=[];for(let i=0;i<9;i++){const y=.25+i*.62,r=.32+i*i*.032+i*.05;const q=part(g,"t"+i,B=>{B.to(r,.17+i*.028,i%2?c:0xd5d0c4,[0,0,0],[PI/2,0,0])});const d=part(q,"d"+i,B=>{for(let j=0;j<3;j++){const a=j*2.1+i;B.rb(.34,.2,.24,.05,[0x9a6b3c,0x86694a,0x6cbf3a][(i+j)%3],[cos(a)*(r+.3),.1*(j-1),sin(a)*(r+.3)],[a,a,0])}});d.traverse(o=>{o.userData.nb=1});q.position.y=y;R.push(q);J.push(d)}return{g,c,tick(t){R.forEach((q,i)=>{J[i].rotation.y=-t*(6-i*.35);q.position.x=sin(t*2.6+i*.55)*.018*i;q.position.z=cos(t*2.2+i*.5)*.012*i})}}});
D("crown",()=>{const g=grp();part(g,"c",B=>{B.la([[.62,0],[.66,.05],[.66,.32],[.62,.36]],GOLD,null,"d",22);ring(7,(a,i)=>{B.cn(.2,.6,GOLD,[cos(a)*.62,.6,sin(a)*.62],null,"s",5);B.sp(.08,[RED,0x3a86ff,0x3ddc84][i%3],[cos(a)*.62,.94,sin(a)*.62],null,"s");B.sp(.075,[0x3ddc84,RED,0x3a86ff][i%3],[cos(a+.45)*.68,.19,sin(a+.45)*.68],null,"s")});B.cy(.6,.6,.1,0xa51d2d,[0,.2,0],null,"",20)});return{g,c:GOLD}});
D("sword",()=>{const g=grp();part(g,"s",B=>{B.sp(.5,STONE,[0,.12,0],[1.5,.7,1.1]);B.pr([[-.13,0],[.13,0],[.13,2],[0,2.3],[-.13,2]],.05,.02,0xdfe6ee,[0,2.55,0],[0,0,PI],"s");B.bx(.03,1.8,.075,STEEL,[0,1.55,0]);B.rb(.9,.13,.18,.05,GOLD,[0,2.6,0],null,"s");two(s=>B.sp(.1,GOLD,[s*.46,2.6,0],null,"s"));B.cy(.075,.075,.55,0x7a1f2e,[0,2.9,0]);B.sp(.14,GOLD,[0,3.24,0],null,"s")});return{g,c:STEEL}});
D("bomb",()=>{const g=grp();part(g,"b",B=>{B.sp(.82,INK,[0,.82,0],null,"s");B.cy(.26,.3,.24,0x3b3d48,[.1,1.66,0],[0,0,-.12],"s",14);B.tu([[.12,1.75,0],[.2,2,0],[.42,2.1,0],[.52,2.3,0]],.045,0xd8c49a,null,null,"",10,6);B.sp(.13,0xffd23f,[.52,2.36,0],null,"e");ring(5,a=>B.cn(.05,.24,0xff7a1e,[.52+cos(a)*.17,2.38+sin(a)*.17,0],[0,0,a-PI/2],"e",4));two(s=>B.sp(.09,0xffffff,[s*.22,1,.76],null,"s"));B.tu([[-.22,.66,.78],[0,.58,.82],[.22,.66,.78]],.035,0xffffff,null,null,"s",6,5)});return{g,c:INK}});
D("bell",()=>{const g=grp();part(g,"f",B=>{two(s=>B.rb(.16,2.7,.2,.04,WD,[s*1.05,1.35,0]));B.rb(2.5,.2,.26,.05,WD,[0,2.75,0]);two(s=>B.rb(.24,.14,.9,.04,WD,[s*1.05,.07,0]))});const b=part(g,"b",B=>{B.la([[.86,-1.45],[.7,-1.25],[.52,-.7],[.44,-.3],[.2,-.06],[0,-.02]],GOLD,null,"d",24);B.to(.82,.07,shade(GOLD,-.15),[0,-1.42,0],[PI/2,0,0],0,"s");B.sp(.17,INK,[0,-1.55,0],null,"s")});b.position.y=2.66;return{g,c:GOLD,tick(t){b.rotation.z=sin(t*3.2)*.22}}});
D("hat",()=>{const g=grp(),c=0x2f6fd8;part(g,"h",B=>{B.cy(.95,.95,.08,INK,[0,.05,0],null,"",26);B.la([[.58,0],[.55,.5],[.6,1.05],[.62,1.1],[0,1.12]],INK,[0,.06,0],"",24);B.cy(.6,.6,.2,RED,[0,.22,0],null,"",24)});return{g,c}});
function decalSafe(g,n,w,h,s,c,p){try{decal(g,n,w,h,(x,W,H2)=>write(x,s,W/2,H2/2,W*.9,H2*.9,c),p,null,{a:1})}catch(e){}}
})();
/* what is carried in a hand and worn on a head, though it is never in the bag */
const HANDY={hat:"قبعة",crown:"تاج",sword:"سيف",bomb:"قنبلة"};
function item(w,next){const o=find(w,null,null,next);return o&&HANDY[o.k]?{id:"x:"+o.k,label:HANDY[o.k],icon:"c_"+o.k,ext:1}:null}
return{find,item,has:k=>KINDS.has(k),KINDS,forms,words:T}})();
