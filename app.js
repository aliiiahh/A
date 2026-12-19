"use strict";
const VERSION="2.1.5";   // single source: package.json (test/ui.test.mjs keeps them equal; scripts/set-version.mjs bumps both)
const $=s=>document.querySelector(s),W=800,H=450;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return ""}};
const FONT='"Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",Tajawal,sans-serif';
/* text font stack WITHOUT emoji fonts: emoji fonts own a 32px-wide space glyph that blew up Arabic word spacing */
const TF='PX,Handjet,Tajawal,"Segoe UI",Tahoma,"Noto Sans Arabic","Noto Naskh Arabic",sans-serif';

/* ===== DATA ===== */
const D={
 sc:[
 {t:"الفرامل انقطعت!",i:"",p:"",c:"طقّ!!",bg:["#1f4068","#7a3d8c"],k:0,s:"رايح المدرسة مع أبوك",good:["tape","rope"],bad:["fan","sock"],kw:["لزق","حبل","شريط","ربط","مكابح"],ok:"الكابل انربط والسيارة وقفت!  بطل الطريق"},
 {t:"المكيف يطلّع نار",i:"",p:"",c:"فححححح!",bg:["#8a2c1b","#e0752f"],k:1,s:"رايح مقابلة عمل",good:["fan","ice","papers","remote"],bad:["sock","bat"],kw:["مروحة","ثلج","هواء","نافذة","ورق"],ok:"الجو صار بارد والمقابلة بخير "},
 {t:"الغسالة تفيض",i:"",p:"",c:"غرررق!",bg:["#15677a","#3fb6c9"],k:2,s:"قاعد مع الربع في البيت",good:["tissue","sock","tape","plunger"],bad:["water","fan"],kw:["مناديل","منشفة","سدّ","اقفل","صنبور","فوطة"],ok:"الماء انسدّ… والشراب أدّى الواجب "},
 {t:"القطة فوق كيكة العرس",i:"",p:"",c:"ميااااو!",bg:["#a43a74","#f08cb5"],k:3,s:"ماشي لحفلة العرس",good:["fish","yarn","teddy"],bad:["bat","water"],kw:["سمك","تونة","خيط","كبة","اطعم"],ok:"القطة نزلت تلحق السمكة والكيكة نجت "},
 {t:"المصعد عالق",i:"",p:"",c:"تكّ… تكّ…",bg:["#2c3a2f","#58705b"],k:0,s:"رايح المدرسة",good:["phone","ruler"],bad:["tape","sock"],kw:["اتصل","جوال","طوارئ","زر","طرق"],ok:"وصل الإنقاذ والمصعد تحرّك! "},
 {t:"القهوة انسكبت على القميص",i:"",p:"",c:"شلللخ!",bg:["#4a3426","#b07a4a"],k:1,s:"رايح مقابلة عمل",good:["shirt","tissue"],bad:["sock","bat"],kw:["قميص","مناديل","جاكيت","غطّي","صودا"],ok:"قميص جديد وابتسامة واثقة! "},
 {t:"السيارة غرزت في الرمل",i:"",p:"",c:"ززززز!",bg:["#b08a3c","#e8c872"],k:2,s:"طلعة برّا مع الربع",good:["rope","bat","ladder"],bad:["fan","sock"],kw:["حبل","دفع","خشب","سحب","جمل"],ok:"انسحبت السيارة من الرمل "},
 {t:"كلب الجيران يطاردك",i:"",p:"",c:"هوهو!",bg:["#2d5a3a","#8fc27a"],k:3,s:"ماشي مشوار",good:["bone","umb"],bad:["bat","fan"],kw:["عظمة","كرة","مظلة","ارمي","اركض"],ok:"الكلب انشغل بالعظمة وأنت نجوت "}],
 ct:[["شنطة مدرسية",""],["حقيبة عمل",""],["جيبك",""],["فاني باك",""]],
 it:[{id:"tape",ic:"",n:"لزق",w:1,h:1,d:"لزق قوي يصلّح أي شيء… مؤقتاً.",b:"يلصق الهدف بصوت زززق"},
     {id:"ruler",ic:"",n:"مسطرة",w:2,h:1,d:"مسطرة خشب من أيام الدراسة.",b:"تصل للأزرار البعيدة"},
     {id:"umb",ic:"",n:"مظلة",w:1,h:2,d:"مظلة طويلة ومعاندة.",b:"تنفتح في أسوأ وقت"},
     {id:"bat",ic:"",n:"مضرب",w:1,h:2,d:"مضرب كريكت من العم سالم.",b:"يطيّر أو يرفع أي شيء"},
     {id:"fan",ic:"",n:"مروحة يد",w:2,h:1,d:"مروحة صغيرة وفخورة.",b:"هواء قليل وكرامة كثيرة"},
     {id:"sock",ic:"",n:"شراب",w:1,h:1,d:"شراب واحد. وين الثاني؟",b:"ريحته تفرّق الناس"},
     {id:"water",ic:"",n:"ماء",w:1,h:1,d:"زجاجة ماء نص فاضية.",b:"ترش وتبلّل الجميع"},
     {id:"rope",ic:"",n:"حبل",w:2,h:1,d:"حبل متين ومعقّد.",b:"يربط ويسحب ويتلخبط"},
     {id:"shoe",ic:"",n:"حذاء",w:1,h:1,d:"حذاء بدون رباط.",b:"سلاح الأمهات التقليدي"},
     {id:"ice",ic:"",n:"كيس ثلج",w:1,h:1,d:"كيس ثلج بدأ يذوب.",b:"يبرّد أي شيء ساخن"},
     {id:"papers",ic:"",n:"ملفات",w:2,h:1,d:"ملفات مهمة جداً.",b:"تصير مروحة وقت الحاجة"},
     {id:"tissue",ic:"",n:"مناديل",w:1,h:1,d:"علبة مناديل ناصحة.",b:"تمتصّ السوائل بشجاعة"},
     {id:"fish",ic:"",n:"سمكة",w:1,h:1,d:"سمكة معلّبة بريحة قوية.",b:"القطط تحبها وتسمع كلامها"},
     {id:"yarn",ic:"",n:"كبة خيط",w:1,h:1,d:"كبة خيط من جدتك.",b:"تلفّ وتشتّت وتلهي"},
     {id:"phone",ic:"",n:"جوال",w:1,h:1,d:"جوال بشحن ١٪.",b:"يتصل بالنجدة قبل ما ينطفي"},
     {id:"shirt",ic:"",n:"قميص احتياطي",w:2,h:1,d:"قميص مكوي لوقت الطوارئ.",b:"ينقذ المظهر والمعنويات"},
     {id:"bone",ic:"",n:"عظمة",w:1,h:1,d:"عظمة للضيوف المزعجين.",b:"الكلاب تنسى كل شيء عشانها"},
     {id:"nokia",ic:"",n:"نوكيا ٣٣١٠",w:1,h:1,d:"ما ينكسر حتى لو انكسرت الدنيا.",b:"سلاح وجسر وقاعدة كلها بنفس الوقت",z:1},
     {id:"karak",ic:"",n:"شاي كرك",w:1,h:1,d:"كاسة كرك حارّة من البقالة.",b:"ينسّي الكل المشكلة… مؤقتاً",z:1},
     {id:"mobo",ic:"",n:"مذربورد مكسور",w:2,h:1,d:"قطعة كمبيوتر ميتة من ٢٠١١.",b:"تبرق وتخوّف وما تسوي شيء",z:1},
     {id:"date",ic:"",n:"تمر سكري",w:1,h:1,d:"علبة تمر للضيافة.",b:"يرضّي أي أحد غاضب"},
     {id:"camel",ic:"",n:"دمية جمل",w:1,h:1,d:"جمل قماش بسنام ناقص.",b:"يصهل بصوت مو مفهوم",z:1},
     {id:"mask",ic:"",n:"قناع مهرّج",w:1,h:1,d:"قناع من حفلة قديمة.",b:"يخوّف أو يضحّك، حسب الحظ",z:1},
     {id:"rice",ic:"",n:"كبسة باردة",w:1,h:1,d:"علبة كبسة من أمس.",b:"الكل يشمّها ويتراجع"},
     {id:"shmagh",ic:"",n:"شماغ",w:2,h:1,d:"شماغ مكوي بحب.",b:"يلفّ ويغطّي ويربط ويتفاخر"},
     {id:"cd",ic:"",n:"سي دي ألعاب ٢٠٠٥",w:1,h:1,d:"سي دي خدشه الزمن.",b:"يلمع ويشتّت الانتباه"},
     {id:"remote",ic:"",n:"ريموت بدون بطارية",w:1,h:1,d:"ريموت ما يشتغل بس تحس بالأمان.",b:"يضغط الأزرار بنيّة صافية"},
     {id:"brick",ic:"",n:"طوبة",w:1,h:1,d:"طوبة وحدة، مجهولة المصدر.",b:"تثبّت أو تكسر أو تحرج",z:1},
     {id:"gum",ic:"",n:"علكة ممضوغة",w:1,h:1,d:"علكة عمرها ٣ أيام.",b:"تلصق أي شيء بأي شيء",z:1},
     {id:"lens",ic:"",n:"عدسة مكبّرة",w:1,h:1,d:"عدسة محقق.",b:"تكبّر المشكلة غالباً"},
     {id:"teddy",ic:"",n:"دبدوب ضخم",w:1,h:2,d:"دبدوب أكبر من الشنطة نفسها.",b:"يخدع ويلهي ويدفّي"},
     {id:"drum",ic:"",n:"طبلة",w:1,h:1,d:"طبلة شعبية.",b:"صوتها يوقّف الكل"},
     {id:"pan",ic:"",n:"مقلاة",w:2,h:1,d:"مقلاة تفلون محترقة.",b:"ترنّ على الراس وترنّ في الذاكرة",z:1},
     {id:"brush",ic:"",n:"فرشاة أسنان",w:1,h:1,d:"فرشاة تنظّف كل شيء إلا أسنانك.",b:"تحكّ وتنظّف وتتورّط"},
     {id:"cactus",ic:"",n:"صبّار",w:1,h:1,d:"صبّار صغير حاد الطباع.",b:"ما أحد يقرّب منه"},
     {id:"honey",ic:"",n:"عسل سدر",w:1,h:1,d:"علبة عسل أصلي مية بالمية.",b:"لزج… ولازق… وغالي"},
     {id:"wand",ic:"",n:"عصا سحرية",w:1,h:2,d:"عصا بلاستيك من ألعاب الأطفال.",b:"تسوي سحر… ٢٪ من المرات",z:1},
     {id:"balloon",ic:"",n:"بالونة",w:1,h:1,d:"بالونة هيليوم هاربة.",b:"ترفع أو تطير أو تنفجر",z:1},
     {id:"coin",ic:"",n:"ريال مثقوب",w:1,h:1,d:"ريال ثقيل ومثقوب.",b:"يرنّ ويرمى ويضيع"},
     {id:"magnet",ic:"",n:"مغناطيس",w:1,h:1,d:"مغناطيس ثلاجة.",b:"يسحب الحديد والكرامة"},
     {id:"alarm",ic:"",n:"منبّه يرنّ لحاله",w:1,h:1,d:"منبّه ما أحد ضبطه.",b:"يرنّ بأسوأ لحظة",z:1},
     {id:"glove",ic:"",n:"قفاز ملاكمة",w:2,h:1,d:"قفاز واحد فقط.",b:"لكمة نصفية بنتيجة كاملة",z:1},
     {id:"onion",ic:"",n:"بصلة",w:1,h:1,d:"بصلة تبكّي أي أحد.",b:"دموع بدون سبب"},
     {id:"plunger",ic:"",n:"مصاصة سيفون",w:1,h:2,d:"أداة الصبر عند الأمهات.",b:"تسحب وتسدّ وتفرّج"},
     {id:"flag",ic:"",n:"راية استسلام",w:1,h:1,d:"راية بيضاء جاهزة.",b:"ترفعها وتنسحب بكرامة"},
     {id:"book",ic:"",n:"كتاب «كيف تكسب الأصدقاء»",w:1,h:1,d:"كتاب ما انقرأ أبداً.",b:"يثقّل ويغطّي ويوهم"},
     {id:"lantern",ic:"",n:"فانوس رمضان",w:1,h:1,d:"فانوس بلاستيك يغنّي.",b:"يضيء ويغنّي ويحرج",z:1},
     {id:"pad",ic:"",n:"يد بلايستيشن",w:1,h:1,d:"يد بدون سلك ولا بطارية.",b:"تدوس الأزرار بثقة"},
     {id:"egg",ic:"",n:"بيضة نص مسلوقة",w:1,h:1,d:"بيضة مشكوك فيها.",b:"تنكسر عند أول صدمة"},
     {id:"mirror",ic:"",n:"مرآة",w:1,h:1,d:"مرآة صغيرة صادقة.",b:"تعكس الضوء… والمشكلة"},
     {id:"ladder",ic:"",n:"سلّم صغير",w:1,h:2,d:"سلّم من ٣ درجات.",b:"يطلّعك ويوقّعك"},
     {id:"horn",ic:"",n:"بوق",w:1,h:1,d:"بوق من مباراة.",b:"يصمّ الأذن ويصحّي الجيران",z:1}]};
const KW={"مروحة":"fan","مظلة":"umb","حبل":"rope","لزق":"tape","ماء":"drop","مية":"drop","صاروخ":"rocket","قطة":"cat","كلب":"dog","حذاء":"shoe","نار":"fire","بالون":"balloon","مطرقة":"hammer","موز":"banana","بيتزا":"pizza","كرة":"ball","جدتي":"granny","أمي":"mom","ثلج":"ice","شاي":"karak","قهوة":"cup","جمل":"camel","كرسي":"chair","rocket":"rocket","fan":"fan"};
const WACKY=["صاروخ","جمل","بيتزا","بالون","موز","جدتي","كرة","rocket"];
const BAD=["قنبلة","سلاح","مسدس","قتل","ذبح","انتحار","متفجر","bomb","gun","kill"];
const G={sc:0,cont:0,lay:[],sel:[],plan:null,scores:[0,0,0],round:0,voted:false};

/* ===== SOUND ===== */
const Snd={on:true,ctx:null,
 beep(f,d,t="square",v=.08,sl=0){if(!this.on)return;try{const C=this.ctx=this.ctx||new(window.AudioContext||window.webkitAudioContext)(),o=C.createOscillator(),g=C.createGain(),n=C.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(C.destination);o.start();o.stop(n+d)}catch(e){}},
 pop(){this.beep(500,.1,"square",.08,300)},snap(){this.beep(900,.09,"triangle",.1,-600)},
 boom(){this.beep(150,.45,"sawtooth",.14,-110)},fail(){[330,247,175].forEach((f,i)=>setTimeout(()=>this.beep(f,.18,"sawtooth",.08,-40),i*130))},win(){[523,659,784].forEach((f,i)=>setTimeout(()=>this.beep(f,.15,"square",.07),i*120))}};

/* ===== AI: schema, validator, fallback, client ===== */
const AI={
 TYPES:["enter","move_to","aim","launch","collide","explode","shake","comic_callout","result","stamp","jump","pull","spray","attach","spin"],
 OUT:["saved","chaotic_fail","backfire","absurd_win"],
 validate(j){try{if(!j||typeof j!=="object")return null;
  const cl=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d,st=(s,d)=>typeof s==="string"&&s.trim()?s.trim().slice(0,70):d;
  const props=(Array.isArray(j.props)?j.props:[]).slice(0,8).map((p,i)=>({id:st(p&&p.id,"p"+i),label:st(p&&p.label,"شيء"),icon:st(p&&p.icon,"bulb").slice(0,14)}));
  const ids=new Set(props.map(p=>p.id));
  const tl=(Array.isArray(j.timeline)?j.timeline:[]).slice(0,30).filter(s=>s&&this.TYPES.includes(s.type)).map(s=>({type:s.type,prop:ids.has(s.prop)?s.prop:null,x:cl(s.x,0,W,400),y:cl(s.y,0,H,250),dur:cl(s.dur,.15,3,.6),text:st(s.text,"!"),fx:s.fx==null?null:cl(s.fx,-150,950,0),fy:s.fy==null?null:cl(s.fy,-150,600,0)}));
  if(!tl.length)return null;
  if(!tl.some(s=>s.type==="result"))tl.push({type:"result",dur:1,x:400,y:200,text:"!",prop:null});
  return{summary:st(j.summary_ar,"فزعة غريبة!"),outcome:this.OUT.includes(j.outcome)?j.outcome:"chaotic_fail",props,timeline:tl}}catch(e){return null}},
 hash(s){let x=7;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x},
 gen(sc,items,text){
  const low=text.toLowerCase();
  if(BAD.some(w=>low.includes(w)))return{summary_ar:"ممنوع! الرقيب ما فهم النكتة ",outcome:"chaotic_fail",props:[{id:"x",label:"الرقيب",icon:"cop"}],
   timeline:[{type:"enter",prop:"x",x:300,y:300,dur:.5},{type:"stamp",dur:1.3},{type:"comic_callout",text:"ممنوع!",x:400,y:110,dur:1.2},{type:"result",dur:1}]};
  const props=items.map(i=>({id:i.id,label:i.n,icon:i.sp||i.id,at:low.indexOf(i.n.toLowerCase())}));
  for(const k in KW){if(props.length>=5)break;const at=low.indexOf(k);if(at>=0&&!props.some(p=>p.icon===KW[k]))props.push({id:"k"+props.length,label:k,icon:KW[k],at})}
  if(!props.length)props.push({id:"k0",label:"خطتك",icon:"bulb",at:-1});
  const h=this.hash(text||items.map(i=>i.id).join()),P=x=>x[h%x.length],si=D.sc.indexOf(sc),fxa=sc.fx||FX[si];
  let sc2=0;items.forEach(i=>{if(sc.good.includes(i.id))sc2+=3;else if(sc.bad.includes(i.id))sc2-=2});
  sc2+=Math.min(2,sc.kw.filter(k=>low.includes(k)).length);
  const wk=WACKY.some(k=>low.includes(k))||items.some(i=>i.z),oc=sc2>=2?"saved":sc2===1?"absurd_win":sc2<0?"backfire":wk?"absurd_win":"chaotic_fail";
  const T={saved:sc.ok,absurd_win:P(["والله ما أدري كيف… بس نجحت!","نجحت بالصدفة والكل يقول: قصدي!","نص خطة ونص حظ… وطلعت لك!","ترقيع من النوع اللي يمشي ويستحي"]),chaotic_fail:P(["الوضع زاد سوء… وطلع دخان!","خطة حلوة على الورق بس…","الكل يصوّر والمصيبة تكبر!","ترقيعك فتق أكثر من اللي كان!"]),backfire:P(["الخطة ارتدّت عليك مثل البومرانغ!","غرضك صار ضدّك! حتى الأغراض تخونك","فزعة بالمقلوب… الله يعينك!","رجع لك الغرض في وجهك!"])};
  const co=P({saved:["تمّت!","عبقري!","يا سلام!","شغل نظيف!"],absurd_win:["صدفة!","ياااي!","معقول؟!","يا شين الحظ الزين!"],chaotic_fail:["يا ساتر!","كارثة!","لااا!","وش سويت!"],backfire:["ارتدّت!","طاخ!","مو كذا!","آخ يا راسي!"]}[oc]);
  const VB=[[/ارم|رمي|اضرب|ضرب|اطلق|قذف|throw|hit/,"launch"],[/اربط|ربط|الصق|لزق|ثبّت|ثبت|علّق|سدّ/,"attach"],[/اسحب|سحب|شد|جر|ادفع|دفع|pull|push/,"pull"],[/اقفز|نط|قفز|اهرب|اركض|ركض|jump/,"jump"],[/رش|بخ|صب|اسقي|spray/,"spray"],[/لف|دور|دوّر|هوّي|spin/,"spin"]];
  const hits=[];VB.forEach(([re,a])=>{const m=re.exec(low);if(m)hits.push({at:m.index,a})});hits.sort((x,y)=>x.at-y.at);
  const top=/فوق|سقف|سما|اعلى|أعلى/.test(low),bot=/تحت|ارض|أرض/.test(low),rt=/يمين/.test(low),lf=/يسار/.test(low);
  const pk=(p,i)=>{const v=hits.filter(x=>x.at<=p.at).pop();if(p.at>=0&&v)return v.a;if(hits.length)return hits[i%hits.length].a;const it=items.find(x=>x.id===p.id);return it&&sc.good.includes(it.id)?fxa:(it&&it.z)?"spin":"launch"};
  const CL={launch:["طيّر!","خذها!"],attach:["زززق!","ثبّتناها!"],pull:["هيلا هوب!","شدّ!"],jump:["هوب!","نطّة!"],spray:["ششش!","رشّة!"],spin:["ززززز!","هوّي!"]};
  const tl=[],X=590,Y=top?220:bot?320:290;
  props.forEach((p,i)=>{const rx=130+i*115,ry=330-(i%2)*35;tl.push({type:"enter",prop:p.id,x:rx,y:ry,fx:top?rx:rt?W+90:lf?-90:i%2?-90:rx,fy:top?-90:bot?540:(rt||lf||i%2)?ry:-90,dur:.45})});
  props.slice(0,4).forEach((p,i)=>{const a=pk(p,i);
   if(a==="launch")tl.push({type:"aim",prop:p.id,x:330,y:220,dur:.35},{type:"launch",prop:p.id,x:X,y:Y,dur:.5},{type:"collide",x:X,y:Y,dur:.25});
   else if(a==="jump")tl.push({type:"jump",prop:p.id,x:X-20,y:Y-10,dur:.6},{type:"collide",x:X,y:Y,dur:.25});
   else if(a==="attach")tl.push({type:"move_to",prop:p.id,x:X-70+i*18,y:Y+10-i*14,dur:.5},{type:"attach",prop:p.id,x:X-35+i*10,y:Y+10-i*14,dur:.25});
   else if(a==="pull")tl.push({type:"move_to",prop:p.id,x:X+70,y:Y+20,dur:.5},{type:"pull",prop:p.id,x:430,y:300,dur:.8});
   else if(a==="spray")tl.push({type:"move_to",prop:p.id,x:X-140,y:Y-20,dur:.5},{type:"spray",prop:p.id,x:X-140,y:Y-20,dur:.8});
   else tl.push({type:"move_to",prop:p.id,x:470,y:250,dur:.4},{type:"spin",prop:p.id,x:470,y:250,dur:.7});
   tl.push({type:"comic_callout",text:CL[a][(h>>i)%2],x:300+i*70,y:100+(i%2)*40,dur:.7})});
  if(oc==="backfire")tl.push({type:"launch",prop:props[0].id,x:150,y:300,dur:.5},{type:"explode",x:150,y:290,dur:.5});
  else if(oc==="chaotic_fail")tl.push({type:"explode",x:X,y:270,dur:.5});else tl.push({type:"collide",x:X,y:260,dur:.3});
  tl.push({type:"shake",dur:.3},{type:"comic_callout",text:co,x:540,y:110,dur:.9},{type:"result",dur:1.2});
  const nm0=items.map(i=>i.n).filter(Boolean),nm=nm0.join(" و ").length<=26?nm0.join(" و "):nm0[0]||"",emp=!text.trim();
  const SM=emp?{saved:["دخلت بدون خطة وفزعت بـ{n}… ونجحت بالحظ!","بدون خطة؟ بس {n} جاب العيد!"],absurd_win:["بدون خطة وبـ{n} بس… وانحلّت بالصدفة!","ما في خطة، في {n} وحظ فقط!"],chaotic_fail:["دخلت بدون خطة، و{n} ما يكفي!","بدون خطة ولا {n} أنقذك… كارثة!"],backfire:["بدون خطة، و{n} ارتدّ عليك!","{n} رجع لك لأنك بدون خطة!"]}
   :{saved:["{n} نزل بالوقت المناسب والموقف انحلّ!","استخدمت {n} صح، والربع يصفقون!"],absurd_win:["{n} نجّح الخطة بالصدفة… وقلت قصدي!","ما أحد فاهم كيف {n} حلّها، بس انحلّت!"],chaotic_fail:["{n} زاد الطين بلّة والكل يصوّر!","فكرة {n} حلوة بس المصيبة كبرت!"],backfire:["{n} ارتدّ عليك وطلعت أنت المصيبة!","{n} رجع لك مثل البومرنغ!"]};
  const smy=nm?P(SM[oc]).replace("{n}",nm):T[oc];
  return{summary_ar:smy,outcome:oc,props,timeline:tl}}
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
function buildSprite(spec){const S=24,g=Array.from({length:S},()=>Array(S).fill(null));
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
function sprC(id){if(!SPEC[id])id="bulb";if(SC[id])return SC[id];const px=buildSprite(SPEC[id]),cv=document.createElement("canvas");cv.width=cv.height=24;const x=cv.getContext("2d");
 px.forEach((row,y)=>row.forEach((c,xx)=>{if(c){x.fillStyle=c;x.fillRect(xx,y,1,1)}}));return SC[id]=cv}
function img(id,cls){if(!SPEC[id])id="bulb";if(SU[id])return SU[id];return SU[id]='<img class="px" alt="" src="'+sprC(id).toDataURL()+'">'}
/* item picture: drawn by what the item IS (matched on its name), never a look-alike sprite */
const IU={},IP={};function itemImg(it){const k=it.id+"|"+it.n;if(IU[k])return IU[k];const ic=it.cat?it.sp.slice(2):window.IC&&IC.idFor(it.n,it.sp,it.id);if(!ic||!IC.url(ic))return IU[k]=img(it.sp||it.id);
 if(IP[ic])return IU[k]='<img class="px ic" alt="" data-ic="'+ic+'" src="'+IP[ic]+'">';
 IC.pixel(ic,u=>{IP[ic]=u;for(const k2 in IU)if(IU[k2].includes('data-ic="'+ic+'"'))IU[k2]=IU[k2].replace(/src="[^"]*"/,'src="'+u+'"');document.querySelectorAll('img[data-ic="'+ic+'"]').forEach(e=>e.src=u)});
 return IU[k]='<img class="px ic" alt="" data-ic="'+ic+'" src="'+IC.url(ic)+'">'}
function sp(c,id,x,y,sz,r){c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(r)c.rotate(Math.round(r/1.5708)*1.5708);c.drawImage(sprC(id),-sz/2,-sz/2,sz,sz);c.restore()}
/* ===== SCENE LAYERS: a rich background is painted ONCE per scenario (sky/walls, environment, floor, decor, vignette) and cached; lights/characters/particles are drawn live on top ===== */
const BGC={};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc=(a,b,f)=>"rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join()+")";
function envOf(sc){if(sc.env!=null)return sc.env;let e=sc.dec!=null?sc.dec:D.sc.indexOf(sc);const s=(sc.t||"")+" "+(sc.s||"");
 if(sc.cat==="ai"||e<0)e=/مطبخ|عزيم|قهو|بيت|جدة|غسال|ثلاج|فرن/.test(s)?7:/كشت|مقلط|رمل|صحرا|رحلة|خيم|شوا/.test(s)?6:/مول|سوق|محل|معرض/.test(s)?4:/دوام|شغل|مكتب|اجتماع|مقابلة|مدير|شركة/.test(s)?1:/سيار|شارع|طريق|مدرس|باص|مواقف|زحمة/.test(s)?0:/حفل|عرس|زواج|فرح|تخرج|عيد/.test(s)?3:/مجلس|ضيوف|دلة/.test(s)?2:(sc.k||0);
 return sc.env=((e%8)+8)%8}
function bgRich(sc){const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d"),A=hx(sc.bg[0]),Z=hx(sc.bg[1]),e=envOf(sc),HY=322;
 let sd=7;for(const ch of (sc.t||"x"))sd=(sd*31+ch.charCodeAt(0))>>>0;const rnd=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
 const R=(px,py,w,h,f)=>{x.fillStyle=f;x.fillRect(px,py,w,h)},C=(px,py,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill()},
  RR=(px,py,w,h,r,f,s)=>{x.fillStyle=f;x.beginPath();if(x.roundRect)x.roundRect(px,py,w,h,r);else x.rect(px,py,w,h);x.fill();if(s){x.strokeStyle=s;x.lineWidth=3;x.stroke()}},
  L=(a,b,c2,d,col,w)=>{x.strokeStyle=col;x.lineWidth=w||2;x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()};
 const lin=(y0,y1,c0,c1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
 // 1) sky / wall from the scenario colours
 R(0,0,W,HY,lin(0,HY,mixc(A,[0,0,0],.3),mixc(Z,[255,255,255],.06)));
 // 2) environment
 if(e===0){for(let l=0;l<2;l++)for(let i=0;i<11;i++){const w=54+rnd()*46,h=(l?70:110)+rnd()*110,px=i*76-20+l*30,f=l?.5:.35;R(px,HY-h,w,h,mixc(Z,[0,0,0],f));
   for(let wy=HY-h+10;wy<HY-14;wy+=18)for(let wx=px+8;wx<px+w-10;wx+=15)if(rnd()<.45)R(wx,wy,8,10,rnd()<.8?"rgba(255,226,150,.85)":"rgba(160,210,255,.7)")}
  [110,470,730].forEach(p=>{R(p,HY-170,6,170,"#20202a");C(p+3,HY-172,12,"#ffe9a8");const g=x.createRadialGradient(p+3,HY-172,2,p+3,HY-172,70);g.addColorStop(0,"rgba(255,233,168,.45)");g.addColorStop(1,"rgba(255,233,168,0)");R(p-70,HY-240,146,146,g)})}
 else if(e===1||e===5){if(e===1){R(0,0,W,12,"#e9edf5");R(230,0,340,8,"#fff");RR(470,62,290,190,10,lin(62,250,"#8fd3ff","#d8f0ff"),"#14141c");
   for(let i=0;i<7;i++){const bw=24+rnd()*22,bh=30+rnd()*110;R(480+i*40,250-bh,bw,bh,"rgba(30,50,90,.55)")}L(615,62,615,250,"#14141c",5);L(470,156,760,156,"#14141c",5);
   C(130,92,30,"#fff");x.strokeStyle="#14141c";x.lineWidth=4;x.beginPath();x.arc(130,92,30,0,6.3);x.stroke();L(130,92,130,72,"#14141c",4);L(130,92,146,98,"#14141c",4);
   RR(40,HY-92,44,56,6,"#8a4b2a");[[62,HY-120,26],[46,HY-108,20],[78,HY-108,20]].forEach(q=>C(q[0],q[1],q[2],"#2f9d57"))}
  else{for(let ry=0;ry<HY;ry+=18)for(let rx=-(ry/18%2)*20;rx<W;rx+=40)R(rx+1,ry+1,38,16,mixc(A,[255,255,255],.07+rnd()*.07));
   RR(40,60,230,18,3,"#4a3a2a");[[60,"#c9a063"],[130,"#a77c43"],[190,"#d9b374"]].forEach(b=>R(b[0],20,56,40,b[1]));RR(40,130,230,18,3,"#4a3a2a");[[60,"#7da6c9"],[135,"#c97d7d"],[200,"#9cc97d"]].forEach(b=>R(b[0],90,56,40,b[1]));
   R(470,40,280,200,"#2a2f3a");for(let i=0;i<8;i++){const px=490+(i%4)*66,py=60+Math.floor(i/4)*80;RR(px,py,10,60,3,["#e8404f","#ffcb33","#3a86ff","#9aa3b5"][i%4])}}}
 else if(e===2){x.fillStyle=lin(0,HY,"rgba(60,20,10,.55)","rgba(60,20,10,.15)");x.fillRect(0,0,W,HY);
  for(let i=0;i<6;i++){const px=36+i*125;x.fillStyle="rgba(20,8,4,.5)";x.beginPath();x.moveTo(px,HY-40);x.lineTo(px,130);x.quadraticCurveTo(px+40,60,px+80,130);x.lineTo(px+80,HY-40);x.closePath();x.fill();x.strokeStyle="#d8a64a";x.lineWidth=3;x.stroke()}
  [200,600].forEach(p=>{L(p,0,p,70,"#d8a64a",3);x.fillStyle="#c98a2b";x.beginPath();x.moveTo(p-18,76);x.lineTo(p+18,76);x.lineTo(p+26,124);x.lineTo(p-26,124);x.closePath();x.fill();x.strokeStyle="#5a3a10";x.lineWidth=3;x.stroke();const g=x.createRadialGradient(p,100,3,p,100,95);g.addColorStop(0,"rgba(255,214,120,.55)");g.addColorStop(1,"rgba(255,214,120,0)");R(p-95,5,190,190,g);C(p,100,9,"#fff1b8")});
  RR(30,HY-70,740,38,10,"#5a2a1c");[["#b8323f",50],["#e0a53a",190],["#2f7d6b",330],["#b8323f",470],["#e0a53a",610]].forEach(q=>RR(q[1],HY-100,110,46,18,q[0],"#1a0a06"));
  x.fillStyle="#e0a53a";x.beginPath();x.moveTo(690,HY-110);x.quadraticCurveTo(730,HY-190,760,HY-120);x.lineTo(750,HY-100);x.lineTo(700,HY-100);x.closePath();x.fill()}
 else if(e===3){R(0,0,W,HY,"rgba(10,4,26,.5)");[[140,0,"rgba(255,80,180,.1)"],[660,0,"rgba(80,200,255,.1)"]].forEach(b=>{x.fillStyle=b[2];x.beginPath();x.moveTo(b[0],0);x.lineTo(b[0]-170,HY);x.lineTo(b[0]+170,HY);x.closePath();x.fill()});
  x.strokeStyle="#3a2a4a";x.lineWidth=3;x.beginPath();x.moveTo(0,30);x.quadraticCurveTo(400,110,800,30);x.stroke();for(let i=0;i<=20;i++){const t=i/20,bx=(1-t)*(1-t)*0+2*(1-t)*t*400+t*t*800,by=(1-t)*(1-t)*30+2*(1-t)*t*110+t*t*30;C(bx,by+7,7,["#ff4b5c","#ffcb33","#3a86ff","#3ddc84"][i%4])}
  C(400,70,28,"#cfd6e6");for(let i=-3;i<=3;i++)L(400+i*9,50,400+i*9,90,"#8a93a8",1);L(400,0,400,42,"#8a93a8",2);
  [[60,"#ff7eb6"],[100,"#53d3e6"],[740,"#ffcb33"],[700,"#ff4b5c"]].forEach((b,i)=>{L(b[0],HY-110+i%2*14,b[0]+(i<2?10:-10),HY-20,"#ddd",1);C(b[0],HY-140+i%2*14,24,b[1])})}
 else if(e===4){R(0,0,W,HY,"rgba(240,244,255,.1)");for(let i=0;i<4;i++){const px=20+i*195;RR(px,110,175,HY-110,6,"rgba(20,28,50,.55)");RR(px+10,150,155,HY-165,4,"rgba(170,215,255,.28)");RR(px+10,118,155,26,4,["#e8404f","#3a86ff","#ffcb33","#3ddc84"][(i+(sd&3))%4]);for(let k=0;k<3;k++)RR(px+24+k*46,HY-95,34,60,4,"rgba(255,255,255,.2)")}
  R(0,0,W,40,"rgba(255,255,255,.22)");for(let i=0;i<8;i++)L(40+i*100,0,70+i*100,40,"rgba(255,255,255,.35)",3);[[30],[765]].forEach(p=>{RR(p[0]-16,HY-44,32,44,5,"#8a4b2a");C(p[0],HY-62,24,"#2f9d57")})}
 else if(e===6){C(630,90,46,"#fff3b0");const g=x.createRadialGradient(630,90,10,630,90,200);g.addColorStop(0,"rgba(255,230,140,.5)");g.addColorStop(1,"rgba(255,230,140,0)");R(430,0,400,300,g);
  [[120,60,60],[330,110,48],[520,50,56]].forEach(q=>{x.fillStyle="rgba(255,255,255,.55)";[0,34,-34].forEach(d=>{x.beginPath();x.ellipse(q[0]+d,q[1],q[2]*.6,q[2]*.28,0,0,6.3);x.fill()})});
  [["rgba(214,168,96,.9)",230,60],["rgba(196,146,76,1)",260,90]].forEach((d,i)=>{x.fillStyle=d[0];x.beginPath();x.moveTo(-10,HY);x.quadraticCurveTo(200+i*200,d[1]+i*10,420+i*60,HY-30+i*20);x.quadraticCurveTo(620,d[2]+i*40,830,HY);x.closePath();x.fill()});
  [[90,1],[705,-1]].forEach(p=>{x.strokeStyle="#5a3a1a";x.lineWidth=9;x.beginPath();x.moveTo(p[0],HY);x.quadraticCurveTo(p[0]+14*p[1],HY-90,p[0]+4*p[1],HY-170);x.stroke();for(let i=0;i<6;i++){const a=-1.2+i*.45;x.strokeStyle="#2f8f46";x.lineWidth=5;x.beginPath();x.moveTo(p[0]+4*p[1],HY-170);x.quadraticCurveTo(p[0]+Math.cos(a)*40+4*p[1],HY-170+Math.sin(a)*30-20,p[0]+Math.cos(a)*74+4*p[1],HY-150+Math.sin(a)*46);x.stroke()}});
  x.fillStyle="#c9302c";x.beginPath();x.moveTo(610,HY);x.lineTo(660,HY-80);x.lineTo(710,HY);x.closePath();x.fill();x.fillStyle="#f6f3ec";x.beginPath();x.moveTo(640,HY);x.lineTo(660,HY-80);x.lineTo(680,HY);x.closePath();x.fill();x.strokeStyle="#111";x.lineWidth=3;x.beginPath();x.moveTo(610,HY);x.lineTo(660,HY-80);x.lineTo(710,HY);x.closePath();x.stroke()}
 else{R(0,0,W,HY,"rgba(255,255,255,.1)");for(let gx=0;gx<W;gx+=40)L(gx,0,gx,HY-70,"rgba(255,255,255,.12)",1);for(let gy=0;gy<HY-70;gy+=40)L(0,gy,W,gy,"rgba(255,255,255,.12)",1);
  for(let i=0;i<5;i++){RR(20+i*120,30,106,92,5,"#6b4a2f","#2a190c");RR(30+i*120,40,86,72,3,"#8a6240");C(96+i*120,76,4,"#e0b86a")}
  RR(560,150,170,110,4,lin(150,260,"#bfe6ff","#eaf7ff"),"#2a190c");L(645,150,645,260,"#2a190c",4);RR(540,140,50,130,8,"rgba(210,60,70,.8)");RR(700,140,50,130,8,"rgba(210,60,70,.8)");
  R(0,HY-70,W,70,"#4a3220");R(0,HY-76,W,10,"#8a6a45");for(let i=0;i<4;i++){L(120+i*170,0,120+i*170,26,"#3a3a44",2);C(120+i*170,50,18,"#9aa3b5")}}
 // 3) floor
 const fl={0:["#2d2d38","#17171f"],1:["#5a6178","#2f3347"],2:["#8a2433","#4a1019"],3:["#2a2040","#120a22"],4:["#d9d2c0","#8f8872"],5:["#6a6a72","#3a3a42"],6:["#e3c27a","#a98245"],7:["#c9b99a","#7a6a4a"]}[e];
 R(0,HY,W,H-HY,lin(HY,H,fl[0],fl[1]));
 if(e===0){R(0,HY,W,14,"#9a9aa5");for(let i=0;i<8;i++)R(20+i*105,402,64,6,"rgba(255,255,255,.75)")}
 else if(e===1||e===4){for(let i=-8;i<=16;i++)L(i*70+(e===4?0:i*20),HY,i*70-(i-4)*90,H,"rgba(0,0,0,.18)",2);for(let y=HY+34;y<H;y+=48)L(0,y,W,y,"rgba(0,0,0,.16)",2);if(e===4)for(let i=0;i<6;i++)R(60+i*130,HY+6,34,H-HY,"rgba(255,255,255,.08)")}
 else if(e===2){for(let i=0;i<14;i++){const px=i*60,col=i%2?"#e0a53a":"#f2e2b8";x.fillStyle=col;x.beginPath();x.moveTo(px,HY+20);x.lineTo(px+30,HY+46);x.lineTo(px+60,HY+20);x.lineTo(px+60,HY+30);x.lineTo(px+30,HY+56);x.lineTo(px,HY+30);x.closePath();x.fill()}R(0,HY+84,W,8,"#e0a53a");R(0,HY+100,W,4,"#f2e2b8");R(0,H-30,W,8,"#e0a53a")}
 else if(e===3||e===7){for(let ty=HY;ty<H;ty+=36)for(let tx=0;tx<W;tx+=60)if(((tx/60)+((ty-HY)/36))%2===0)R(tx,ty,60,36,e===3?"rgba(255,255,255,.07)":"rgba(0,0,0,.12)")}
 else if(e===5){for(let i=0;i<16;i++){const px=i*60-(i%2)*10;x.fillStyle=i%2?"#f2c200":"#15151a";x.beginPath();x.moveTo(px,HY+8);x.lineTo(px+30,HY+8);x.lineTo(px+10,HY+26);x.lineTo(px-20,HY+26);x.closePath();x.fill()}}
 else if(e===6){for(let i=0;i<150;i++)R(rnd()*W,HY+rnd()*(H-HY),2,2,"rgba(90,60,20,.45)")}
 L(0,HY,W,HY,"rgba(0,0,0,.5)",3);const sg=x.createLinearGradient(0,HY,0,HY+34);sg.addColorStop(0,"rgba(0,0,0,.35)");sg.addColorStop(1,"rgba(0,0,0,0)");R(0,HY,W,34,sg);
 // 4) tint + baked vignette
 R(0,0,W,H,"rgba("+Z.join()+",.07)");const v=x.createRadialGradient(400,215,170,400,225,520);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.62)");R(0,0,W,H,v);
 return pix3d(cv,e,Z,HY)}
/* ===== 3D PIXEL ART PASS: the painted scene is lit, downsampled to a 200x113 grid, colour-quantised with ordered dithering (stepped light/shadow),
   given isometric floor lattice + extruded 3-face props (back/mid layers) + pixel bevel edges, then upscaled with nearest-neighbour. A front layer (cv.fg) is
   drawn over the characters. All of it is built ONCE per scenario and cached in BGC, so the 60Hz loop only does two drawImage calls. ===== */
const PXS=4,LW=W/PXS,LH=Math.ceil(H/PXS),BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function isoBox(x,cx,by,w,d,h,c0){const a=w/2,b=Math.max(1,d/4),P=(pts,f)=>{x.fillStyle=f;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
 P([[cx-a,by-h],[cx,by-h+b],[cx,by+b],[cx-a,by]],hexMix(c0,-.22));P([[cx+a,by-h],[cx,by-h+b],[cx,by+b],[cx+a,by]],hexMix(c0,-.5));P([[cx,by-h-b],[cx+a,by-h],[cx,by-h+b],[cx-a,by-h]],hexMix(c0,.28))}
/* per-room isometric furniture [cx,base-y,width,depth,height,colour,(optional sitting-on-top box)] in 200x113 pixel units */
const PROPS={
 0:{mid:[[12,104,12,10,6,"#8a8a96"],[190,103,10,8,12,"#2f7d4a"]],fg:[[6,116,22,14,12,"#3b3b48"]]},
 1:{mid:[[14,104,20,12,10,"#8a5a32",[14,94,8,6,7,"#2b2f3a"]],[190,102,10,8,20,"#7a808c"]],fg:[[4,116,20,12,14,"#4a3a2a"]]},
 2:{mid:[[13,104,18,12,5,"#b8323f"],[188,104,16,12,5,"#c9962f"],[168,106,8,6,3,"#8a4b2a"]],fg:[[5,116,22,14,9,"#7a1f2b"]]},
 3:{mid:[[12,103,10,8,22,"#15151f",[12,81,6,4,3,"#22e6ff"]],[190,103,10,8,22,"#15151f",[190,81,6,4,3,"#ff2e93"]]],fg:[[196,116,18,12,18,"#241a3a"]]},
 4:{mid:[[14,104,20,8,6,"#a77c43"],[190,102,12,10,10,"#2f9d57"]],fg:[[6,116,18,12,12,"#6f6a5a"]]},
 5:{mid:[[12,104,14,10,12,"#9a6636"],[26,106,8,6,6,"#b8323f"],[190,103,12,10,14,"#9a6636"]],fg:[[5,116,20,14,14,"#55341a"]]},
 6:{mid:[[12,104,12,10,8,"#7a6a56"],[24,106,8,6,4,"#5d5040"],[190,104,12,8,6,"#4a7bb8",[190,98,10,6,2,"#e8eef7"]]],fg:[[196,116,20,12,12,"#6b5a40"]]},
 7:{mid:[[13,104,22,12,12,"#e4e4ea"],[190,102,12,10,28,"#b9c2cf"]],fg:[[5,116,22,14,10,"#c9b99a"]]}};
function pixLayer(list){const cv=document.createElement("canvas");cv.width=LW;cv.height=LH;const x=cv.getContext("2d");
 (list||[]).forEach(p=>{isoBox(x,p[0],p[1],p[2],p[3],p[4],p[5]);if(p[6])isoBox(x,p[6][0],p[6][1],p[6][2],p[6][3],p[6][4],p[6][5])});
 const id=x.getImageData(0,0,LW,LH),d=id.data,al=new Uint8Array(LW*LH);for(let i=0;i<al.length;i++)al[i]=d[i*4+3]>110?1:0;
 for(let i=0;i<al.length;i++)d[i*4+3]=al[i]?255:0;
 for(let y=0;y<LH;y++)for(let xx=0;xx<LW;xx++){const i=y*LW+xx;if(al[i])continue;if((xx>0&&al[i-1])||(xx<LW-1&&al[i+1])||(y>0&&al[i-LW])||(y<LH-1&&al[i+LW])){d[i*4]=18;d[i*4+1]=12;d[i*4+2]=30;d[i*4+3]=255}}
 x.putImageData(id,0,0);return cv}
function pix3d(src,e,Z,HY){
 const lo=document.createElement("canvas");lo.width=LW;lo.height=LH;const x=lo.getContext("2d"),HL=Math.round(HY/PXS);
 // lighting before quantising (so the smooth gradients become stepped, dithered pixel light): sky haze at the horizon, warm key light, floor falloff
 const t=src.getContext("2d");let g=t.createLinearGradient(0,HY-70,0,HY+6);g.addColorStop(0,"rgba("+Z.join()+",0)");g.addColorStop(1,"rgba(255,255,255,.14)");t.fillStyle=g;t.fillRect(0,HY-70,W,76);
 g=t.createRadialGradient(W*.55,40,10,W*.55,40,430);g.addColorStop(0,"rgba(255,236,190,.2)");g.addColorStop(1,"rgba(255,236,190,0)");t.fillStyle=g;t.fillRect(0,0,W,H);
 g=t.createLinearGradient(0,HY,0,H);g.addColorStop(0,"rgba(255,255,255,.05)");g.addColorStop(1,"rgba(0,0,10,.3)");t.fillStyle=g;t.fillRect(0,HY,W,H-HY);
 x.imageSmoothingEnabled=true;x.drawImage(src,0,0,LW,LH);
 const id=x.getImageData(0,0,LW,LH),d=id.data,L=14,k=(L-1)/255;
 for(let y=0;y<LH;y++)for(let xx=0;xx<LW;xx++){const i=(y*LW+xx)*4,b=(BAY[(y&3)*4+(xx&3)]/16-.5)*.22;for(let c=0;c<3;c++)d[i+c]=Math.max(0,Math.min(255,Math.round(Math.floor(d[i+c]*k+.5+b)/k)))}
 x.putImageData(id,0,0);
 // isometric floor lattice (2:1 diamonds) that fades in with depth
 for(let x0=-130;x0<LW+130;x0+=14)for(let tt=0;tt<LH-HL;tt++){const a=.05+tt/(LH-HL)*.12;x.fillStyle="rgba(0,0,12,"+a.toFixed(3)+")";const y=HL+tt;x.fillRect(x0+2*tt,y,2,1);x.fillRect(x0-2*tt+14,y,2,1)}
 // room box: side walls + ceiling shade in one-point perspective, lit inner edges and an extruded baseboard (real thickness on the room itself)
 {const P=(pts,f)=>{x.fillStyle=f;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
  P([[0,0],[12,7],[12,HL],[0,HL+14]],"rgba(0,0,14,.4)");P([[LW,0],[LW-12,7],[LW-12,HL],[LW,HL+14]],"rgba(0,0,14,.46)");P([[0,0],[LW,0],[LW-12,7],[12,7]],"rgba(0,0,14,.32)");
  x.fillStyle="rgba(255,255,255,.2)";x.fillRect(12,7,1,HL-7);x.fillStyle="rgba(255,255,255,.1)";x.fillRect(LW-13,7,1,HL-7);x.fillRect(12,7,LW-24,1);
  x.fillStyle="rgba(0,0,14,.4)";x.fillRect(12,HL-3,LW-24,3);x.fillStyle="rgba(255,255,255,.16)";x.fillRect(12,HL-4,LW-24,1)}
 // soft contact shadows under the mid-layer props, then the props themselves (extruded, 3 lit faces, pixel outline)
 const def=PROPS[e]||PROPS[0];x.fillStyle="rgba(0,0,12,.38)";def.mid.forEach(p=>{x.fillRect(Math.round(p[0]-p[2]/2),Math.round(p[1]+1),Math.round(p[2]+3),2)});
 x.drawImage(pixLayer(def.mid),0,0);
 // pixel bevel: lit top edges and creased undersides
 const id2=x.getImageData(0,0,LW,LH),s2=id2.data,cp=new Uint8ClampedArray(s2),lum=i=>cp[i]*.3+cp[i+1]*.59+cp[i+2]*.11;
 for(let y=1;y<LH-1;y++)for(let xx=0;xx<LW;xx++){const i=(y*LW+xx)*4,u=lum(i-LW*4),m=lum(i),dn=lum(i+LW*4);
  if(m-u>26)for(let c=0;c<3;c++)s2[i+c]=Math.min(255,cp[i+c]+24);else if(dn-m>26)for(let c=0;c<3;c++)s2[i+c]=Math.max(0,cp[i+c]-26)}
 x.putImageData(id2,0,0);
 const out=document.createElement("canvas");out.width=W;out.height=H;const o=out.getContext("2d");o.imageSmoothingEnabled=false;o.drawImage(lo,0,0,W,H);
 // front layer (drawn over characters, only in the far corners so the action stays readable)
 const fg=document.createElement("canvas");fg.width=LW;fg.height=LH;fg.getContext("2d").drawImage(pixLayer(def.fg),0,0);out.fg=fg;return out}
function fgDraw(c,sc){const id=sc.x!=null?sc.x:D.sc.indexOf(sc),b=BGC[id+"|"+(sc.t||"")];if(b&&b.fg){c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.96;c.drawImage(b.fg,0,0,W,H);c.restore()}}
let VIG=null;   // cached edge shading, drawn over every background so the eye stays on the stage (never over text)
function vig(c){if(!VIG){VIG=document.createElement("canvas");VIG.width=W;VIG.height=H;const x=VIG.getContext("2d"),g=x.createRadialGradient(W/2,H*.52,H*.33,W/2,H*.52,H*.84);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,8,.6)");x.fillStyle=g;x.fillRect(0,0,W,H)}c.drawImage(VIG,0,0)}
function bg(c,sc){const id=sc.x!=null?sc.x:D.sc.indexOf(sc),k=id+"|"+(sc.t||"");const b=BGC[k]||(BGC[k]=bgRich(sc));c.imageSmoothingEnabled=false;c.drawImage(b,0,0,W,H);vig(c)}

/* ===== SCENARIO FACTORY (3,840 procedural + AI + curated) ===== */
const NC=8,CAT=["road","work","home","animals","tech","work","road","animals"];D.sc.forEach((x,i)=>x.cat=CAT[i]);
const IT={tape:"fix stick",ruler:"reach lever",umb:"shield reach",bat:"lever hit",fan:"air cool",sock:"absorb",water:"water",rope:"tie pull",shoe:"hit",ice:"cool",papers:"air shield",tissue:"absorb clean cover",fish:"lure",yarn:"lure",phone:"call light",shirt:"cover clean",bone:"lure",nokia:"call hit",karak:"hot",date:"food lure",mask:"distract",rice:"food lure",shmagh:"cover tie",cd:"light",remote:"remote",brick:"weight lever hit",gum:"stick fix",lens:"light",teddy:"lure distract",drum:"noise distract",pan:"hit hot",brush:"clean",cactus:"shield",honey:"stick food lure",balloon:"lift",magnet:"pull",alarm:"noise",glove:"hit",plunger:"unclog pull",flag:"signal",book:"weight shield",lantern:"light",mirror:"signal light clean",ladder:"reach lift lever",horn:"noise signal",papers2:""};
const CHAOS=["bat","brick","horn","glove","pan","alarm","drum","balloon","onion","egg"];
const ISS=[
["الكمبيوتر مات قبل التسليم","mobo","fix stick hit","طقّ!","tech",["لحام","شاحن"],"رجع الجهاز يشتغل بقدرة قادر","attach"],
["التلفزيون طفّى والمباراة بدأت","remote","remote hit fix","زززت!","home",["ريموت","ضرب"],"رجعت الصورة والكل يصفّق","launch"],
["القطة دخلت الغسالة","cat","lure distract","مياااو!","animals",["سمك","خيط"],"القطة طلعت بكرامتها","launch"],
["النار ولّعت في الطبخة","fire","water cover shield","فووش!","home",["ماء","غطاء"],"انطفت النار وضاع العشا فقط","spray"],
["السيارة ما تشتغل","car","fix pull call","تككك!","road",["اتصل","سحب"],"اشتغلت بعد دعاء الوالدة","pull"],
["الجمل هرب من العزبة","camel","lure tie food","غرررر!","animals",["تمر","حبل"],"رجع الجمل ومعه كرامته","pull"],
["الكيكة انقلبت على الأرض","cake","cover clean absorb","بلااخ!","social",["مناديل","غطاء"],"نُقذت الكيكة من العين","attach"],
["الغسالة تدور بصوت مرعب","washer","fix stick weight","دووووم!","home",["ثقل","لزق"],"هدأت الغسالة وسكتت","attach"],
["المصعد علق","lift","call reach signal","تكّ!","work",["اتصل","زر"],"وصلت النجدة والمصعد تحرك","launch"],
["المكيف يقطّر ماء","ac","absorb stick unclog","طخ طخ!","home",["مناديل","لزق"],"جفّ المكيف وانبسط الجميع","attach"],
["الكلب أكل الواجب","dog","lure distract","هوهو!","animals",["عظمة","كرة"],"الكلب رجّع الورقة بعد مفاوضات","launch"],
["القميص تمزق","shirt","fix stick cover","ررررت!","social",["لزق","جاكيت"],"القميص تمام والكرامة محفوظة","attach"],
["البالون ما ينفخ","balloon","air fix","فششش!","social",["مروحة","هواء"],"انتفخ البالون واستمرت الحفلة","spin"],
["الجيب غرز في الرمل","jeep","pull tie lever","ززززز!","road",["حبل","سحب"],"طلع الجيب من الرمل بعزّ","pull"],
["البوفيه خلص قبل الضيوف","rice","food lure distract","همممم!","social",["تمر","عسل"],"الضيوف انبسطوا بالتمر والسوالف","launch"],
["الإضاءة انقطعت","bulb","light","طخ!","home",["نور","فانوس"],"رجع النور وانفضح سارق السمبوسة","spin"],
["الكرسي انكسر تحتك","chair","fix stick tie","كراك!","work",["لزق","حبل"],"ثبّت الكرسي وثبتت كرامتك","attach"],
["المنبّه ما يوقّف","alarm","hit weight cover","ترررن!","home",["ضرب","غطاء"],"سكت المنبّه وارتاح الجيران","launch"],
["الباب مقفل والمفتاح بالداخل","case","lever reach tie","طقطق!","home",["مسطرة","حبل"],"انفتح الباب بلا مفتاح","pull"],
["الحفلة بدون موسيقى","drum","noise","دم دم!","social",["طبل","بوق"],"بدأت الحفلة بإيقاع عشوائي","launch"],
["السلّم قصير والمفتاح فوق","ladder","reach lift tie","أووه!","work",["سلم","مضرب"],"وصلت للمفتاح بأعجوبة","jump"],
["بقعة على المرآة قبل الصورة","mirror","clean absorb","مسسح!","social",["مناديل","فرشاة"],"لمعت المرآة وطلعت الصورة","spray"],
["البيتزا وصلت باردة","pizza","hot fix","بررر!","social",["شاي","مقلاة"],"سخنت البيتزا وانبسط الكل","spin"],
["الجدّة تبغى تتصل وما تعرف","granny","call signal","ألو!","home",["جوال","نوكيا"],"اتصلت الجدة وفرحت الدنيا","launch"],
["البالونات طارت","balloon","tie pull","وووش!","social",["حبل","مغناطيس"],"رجعت البالونات للحفلة","pull"],
["الصبّار على الكنب","cactus","lift shield cover","آخ!","home",["شماغ","مظلة"],"نُقل الصبار بدون جروح","attach"],
["الشاي انسكب على الكيبورد","cup","absorb clean","شلخ!","work",["مناديل","فرشاة"],"نجا الكيبورد بالكاد","attach"],
["الجوال ما يشحن","phone","fix stick call","بيب!","tech",["لزق","شاحن"],"شحن الجوال ١٪ وكبرت الفرحة","attach"],
["الضيوف جوعانين والمطبخ فاضي","pan","food lure distract","قرررر!","social",["تمر","عسل","كبسة"],"أكلوا تمر وسوالف وانبسطوا","launch"],
["الواي فاي انقطع وسط الاجتماع","phone","call fix reach","ويييك!","tech",["اتصل","جوال"],"رجع النت وسلم الجميع","launch"]];
const CTX=[["رايح المدرسة",0,0,["#1f4068","#7a3d8c"]],["رايح مقابلة عمل",1,1,["#2c3e6b","#7aa0d8"]],["قاعد مع الربع",2,2,["#15677a","#3fb6c9"]],["ماشي لحفلة",3,3,["#a43a74","#f08cb5"]],["في المول",3,4,["#3a3358","#8e86c9"]],["طلعة برّا",2,6,["#b08a3c","#e8c872"]],["في الشغل",1,5,["#4a3426","#b07a4a"]],["عند الجدّة",0,7,["#2d5a3a","#8fc27a"]]];
const TW=["","والكل يصوّر","قدّام الجيران","والبطارية ١٪","وأمك تتفرّج","والجو حار جداً","وأنت لابس أحسن ملابسك","ومعك دقيقة وحدة","والإنترنت فاصل","وصاحبك يضحك عليك","وما معك فلوس","وكل الناس مستعجلة","في أسوأ توقيت","والمدير يتصل","وأخوك الصغير يبكي","وأنت لحالك"];
const rot=(a,n)=>{if(!a.length)return a;const k=n%a.length;return a.slice(k).concat(a.slice(0,k))};
function makeSc(sd,pre){const w=sd%16,c=Math.floor(sd/16)%8,I=ISS[Math.floor(sd/128)],C=CTX[c],need=I[2].split(" ");
 const pool=D.it.filter(x=>!x.tmp&&(IT[x.id]||"").split(" ").some(t=>need.includes(t)));
 const good=rot(pool,sd).slice(0,3).map(x=>x.id);if(!good.length)good.push("tape");
 const bad=rot(CHAOS.filter(x=>!good.includes(x)),sd).slice(0,2);
 let t=I[0]+(TW[w]?" "+TW[w]:"");if(pre)t="بعد «"+pre+"»… "+t;
 return{t,q:I[1],c:I[3],bg:C[3],k:C[1],s:C[0],dec:C[2],cat:I[4],good,bad,kw:good.map(id=>D.it.find(x=>x.id===id).n).concat(I[5]),ok:I[6],fx:I[7]}}
function makeAi(o,key){const its=[],seen={};(o.items||[]).slice(0,6).forEach(x=>{const ic=window.IC&&IC.idFor(x.n,null,null),it=ic&&citem(ic);if(!it||seen[it.id])return;seen[it.id]=1;it.g=!!x.g;its.push(it)});
 its.slice(0,4);its.forEach(x=>{if(!D.it.some(y=>y.id===x.id))D.it.push(x);else{const y=D.it.find(z=>z.id===x.id);y.g=x.g}});
 const good=its.filter(x=>x.g).map(x=>x.id);
 return{t:o.t,s:o.s,c:o.c,q:o.q,bg:[o.a,o.b],k:o.k,dec:[0,1,2,3][o.k],env:Number.isInteger(o.env)?o.env:undefined,cat:"ai",good:good.length?good:["tape"],bad:its.filter(x=>!x.g).map(x=>x.id),kw:(o.kw||[]).concat(its.filter(x=>x.g).map(x=>x.n)),ok:o.ok,fx:"launch"}}
const Loc={pick(){if(!window.SCN)return null;let H;try{H=JSON.parse(ls("fz_s")||"[]")}catch(e){H=[]}
  if(H.length>=SCN.count-60)H=[];const used=new Set(H.concat(N.usedS||[]));
  for(let t=0;t<6;t++){const raw=SCN.next(used,N.placesS||(N.placesS=[]),AIDS());if(!raw)return null;const c=cleanAi(raw);if(!c){used.add(raw.id);continue}
   c.env=raw.env;(N.usedS=N.usedS||[]).push(raw.id);N.placesS.push(raw.place);H.push(raw.id);ls("fz_s",JSON.stringify(H.slice(-800)));return c}return null}};
const REG={};
function matSc(g){const k=g.sk;if(REG[k]!=null)return REG[k];if(k[0]==="c")return REG[k]=+k.slice(1);
 const sc=k[0]==="p"?makeSc(+k.slice(1),g.pre):makeAi(g.ai,k);sc.x=D.sc.push(sc)-1;return REG[k]=sc.x}
/* 3-level anti-repeat: (1) room memory, (2) device memory across sessions, (3) category diversity */
const Pick={H(){try{return JSON.parse(ls("fz_h")||"[]")}catch(e){return[]}},K(){try{return JSON.parse(ls("fz_k")||"[]")}catch(e){return[]}},
 reset(N){N.used.clear();N.cats=[];ls("fz_h","[]");ls("fz_k","[]")},
 next(N){const H=this.H(),K=this.K(),cand=[];
  for(let i=0;i<NC;i++)cand.push({k:"c"+i,id:"c"+i,cat:D.sc[i].cat});
  for(let j=0;j<40;j++){const sd=Math.random()*ISS.length*128|0,is=Math.floor(sd/128);cand.push({k:"p"+sd,id:"i"+is,cat:ISS[is][4]})}
  const fresh=cand.filter(c=>!N.used.has(c.k)&&!K.includes(c.k));if(!fresh.length)return null;
  let best=null,bs=1e9;fresh.forEach(c=>{let v=Math.random()*3;const hi=H.lastIndexOf(c.id);if(hi>=0)v+=12*(hi+1)/H.length;const lc=N.cats[N.cats.length-1];if(c.cat===lc)v+=8;else if(N.cats.slice(-3).includes(c.cat))v+=4;if(v<bs){bs=v;best=c}});
  N.used.add(best.k);N.cats.push(best.cat);H.push(best.id);K.push(best.k);ls("fz_h",JSON.stringify(H.slice(-60)));ls("fz_k",JSON.stringify(K.slice(-500)));return best.k}};
/* ===== ENGINE ===== */
const Eng={raf:0,stop(){cancelAnimationFrame(this.raf);this.raf=0},
 // fixed 60Hz simulation step + one draw per frame; a hidden tab / slow frame can never explode the sim (max 6 steps, dt capped)
 start(cv,upd,draw){this.stop();const c=cv.getContext("2d"),STEP=1/60;let last=performance.now(),acc=0,cw=0;
  const f=n=>{acc+=Math.min(.1,(n-last)/1000);last=n;const d=Math.min(3,window.devicePixelRatio||1),w=Math.max(320,Math.round(cv.clientWidth*d));
   if(cv.clientWidth&&w!==cw){cw=w;cv.width=w;cv.height=Math.round(w*9/16)}
   let k=0;while(acc>=STEP&&k++<6){upd(STEP);acc-=STEP}if(k>=6)acc=0;
   c.setTransform(cv.width/W,0,0,cv.width/W,0,0);c.imageSmoothingEnabled=false;draw(c);this.raf=requestAnimationFrame(f)};
  this.raf=requestAnimationFrame(f)}};
const ease=k=>1-Math.pow(1-k,3);
/* ===== Arabic text on canvas: RTL direction, measured word-wrap, auto-shrink, never leaves its box ===== */
const FR={ok:false};if(document.fonts&&document.fonts.load)document.fonts.load('900 24px Tajawal','فزعة').then(()=>{FR.ok=true;TLC.clear()},()=>{});
const TLC=new Map();
function wrapL(c,s,maxW){const out=[];let cur="";String(s).split(/\s+/).filter(Boolean).forEach(w=>{const t=cur?cur+" "+w:w;if(cur&&c.measureText(t).width>maxW){out.push(cur);cur=w}else cur=t});if(cur)out.push(cur);return out}
function lay(c,s,maxW,maxL,sz,minSz){const key=s+"|"+maxW+"|"+maxL+"|"+sz+"|"+FR.ok,hit=TLC.get(key);if(hit)return hit;
 let z=sz,Ls;for(;;){c.font="900 "+z+"px "+TF;Ls=wrapL(c,s,maxW);if((Ls.length<=maxL&&Ls.every(l=>c.measureText(l).width<=maxW+.5))||z<=minSz)break;z-=2}
 if(Ls.length>maxL){Ls=Ls.slice(0,maxL);Ls[maxL-1]=Ls[maxL-1].replace(/\s*\S*$/,"")+"…"}
 const r={Ls,z,w:Math.max(0,...Ls.map(l=>c.measureText(l).width))};if(TLC.size>300)TLC.clear();TLC.set(key,r);return r}
function txt(c,s,x,y,sz,fill,stroke,maxW,maxL){s=String(s==null?"":s);maxW=maxW||W-40;maxL=maxL||1;const r=lay(c,s,maxW,maxL,sz,Math.max(11,Math.round(sz*.55))),z=r.z;
 c.font="900 "+z+"px "+TF;c.direction="rtl";c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.fontKerning="normal";
 const lh=z*1.3,y0=y-(r.Ls.length-1)*lh/2;r.Ls.forEach((l,i)=>{const yy=y0+i*lh;if(stroke){c.lineWidth=Math.max(3,z/4);c.strokeStyle=stroke;c.strokeText(l,x,yy,maxW)}c.fillStyle=fill;c.fillText(l,x,yy,maxW)});
 return{w:Math.min(maxW,r.w),h:r.Ls.length*lh,z,n:r.Ls.length}}
function emo(c,s,x,y,sz,r){c.save();c.translate(x,y);c.rotate(r||0);c.font=sz+"px "+FONT;c.textAlign="center";c.textBaseline="middle";c.fillText(s,0,0);c.restore()}
function burst(c,x,y,r,rot,pts){c.beginPath();for(let i=0;i<pts*2;i++){const a=rot+i*Math.PI/pts,d=i%2?r*.7:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath()}
function rrect(c,x,y,w,h,r){c.beginPath();c.rect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function panel(c,cx,cy,w,h,fill,line,glow){c.save();if(glow){c.shadowColor=glow;c.shadowBlur=18}rrect(c,cx-w/2,cy-h/2,w,h,14);c.fillStyle=fill;c.fill();c.shadowBlur=0;c.lineWidth=4;c.strokeStyle=line||"#000";c.stroke();c.restore()}

/* ===== characters: a vector hero (white thobe + ghutra/agal) with moods ===== */
const HERO={x:150,y:372},HAND={x:HERO.x+44,y:HERO.y-78};
function person(c,x,y,o){const m=o.m||"idle",t=o.t||0,jump=m==="joy"?-Math.abs(Math.sin(t*7))*16:0,sway=m==="dizzy"?Math.sin(t*5)*8:m==="panic"?Math.sin(t*40)*3:Math.sin(t*2.2)*1.5,sl=m==="sad"?7:0,SK="#d9a273",TB="#f6f3ec",INK="#111";
 /* every part is a square/blocky pixel shape: no circles anywhere on the character */
 const R=(rx,ry,w,h,f,ln)=>{c.fillStyle=f;c.fillRect(Math.round(rx),Math.round(ry),w,h);if(ln){c.lineWidth=ln;c.strokeStyle=INK;c.strokeRect(Math.round(rx),Math.round(ry),w,h)}};
 c.save();if(!o.noShadow){c.fillStyle="rgba(0,0,0,.4)";const sw=Math.round(92-jump*.6);c.fillRect(Math.round(x-sw/2),Math.round(y-1),sw,10)}
 c.translate(x+sway,y+jump);c.lineJoin="miter";c.lineCap="butt";
 R(-28,-10,24,12,"#1b1b22");R(4,-10,24,12,"#1b1b22");   // shoes
 c.beginPath();c.moveTo(-26,-98+sl);c.lineTo(26,-98+sl);c.lineTo(37,-10);c.lineTo(-37,-10);c.closePath();c.fillStyle=TB;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();   // thobe
 R(-1,-84+sl,2,74,"rgba(0,0,0,.14)");[-70,-52].forEach(py=>R(-2,py+sl-2,4,4,"#9aa3b5"));
 const wv=Math.sin(t*(m==="panic"?30:6));let hands;
 if(m==="panic")hands=[[-42,-132+wv*8],[42,-132-wv*8]];else if(m==="joy")hands=[[-46,-140],[46,-140]];else if(m==="sad")hands=[[-30,-44],[30,-44]];else if(m==="dizzy")hands=[[-46,-68+wv*6],[46,-68-wv*6]];
 else hands=[[-36,-52],[o.hold?44:40,o.hold?-78:-60]];
 hands.forEach((h,i)=>{const sx=i?24:-24,sy=-92+sl;[[INK,15],[TB,9]].forEach(q=>{c.strokeStyle=q[0];c.lineWidth=q[1];c.beginPath();c.moveTo(sx,sy);c.lineTo(h[0],h[1]);c.stroke()});R(h[0]-7,h[1]-7,14,14,SK,3)});   // arms + square hands
 const hy=-122+sl;
 R(-21,hy-21,42,42,SK,4);   // square head
 // ghutra: cap block + side flaps + red check pattern
 R(-27,hy-27,54,16,"#fff",3);R(-30,hy-12,10,34,"#fff",3);R(20,hy-12,10,34,"#fff",3);
 c.fillStyle="#d3162b";for(let k=0;k<6;k++)c.fillRect(-25+k*9,hy-24+(k%2)*6,4,4);
 R(-24,hy-12,48,6,INK);   // agal band
 R(-14,hy+10,28,8,SK);    // chin / beard block
 const ey=hy+1,eye=dx=>{if(m==="panic"){R(dx-6,ey-6,12,12,"#fff",2);R(dx-2+Math.sin(t*25)*1.5,ey-2,5,5,INK)}
  else if(m==="joy"){R(dx-5,ey,4,3,INK);R(dx-2,ey-3,4,3,INK);R(dx+1,ey,4,3,INK)}
  else if(m==="dizzy"){[[-4,-4],[2,-4],[-1,-1],[-4,2],[2,2]].forEach(p=>R(dx+p[0],ey+p[1],3,3,INK))}
  else R(dx-3,ey-3,6,6,INK)};eye(-8);eye(8);
 if(m==="sad")[[-8,-1],[8,1]].forEach(b=>{R(b[0]-6,ey-9+b[1]*3,12,3,INK)});
 const my=hy+13;
 if(m==="panic")R(-5,my-3,10,10+Math.abs(wv)*3,"#5a1520",2);
 else if(m==="joy"){R(-8,my-6,16,9,"#5a1520",2);R(-6,my-6,12,3,"#fff")}
 else if(m==="sad"){R(-6,my+2,12,3,INK);R(-9,my+5,3,3,INK);R(6,my+5,3,3,INK)}
 else if(m==="dizzy"){for(let k=-8;k<=8;k+=4)R(k-2,my+(k%8===0?-1:2),4,3,INK)}
 else{R(-6,my-3,12,3,INK);R(-9,my-6,3,3,INK);R(6,my-6,3,3,INK)}
 if(m==="panic"){c.fillStyle="#7fd6ff";[[-32,hy-8],[31,hy-14]].forEach((d,i)=>{const dy=((t*60+i*20)%24);c.fillRect(Math.round(d[0]-3),Math.round(d[1]+dy),6,8)})}
 if(m==="dizzy"){for(let i=0;i<3;i++){const a=t*4+i*2.1;burst(c,Math.cos(a)*26,hy-38+Math.sin(a)*7,6,a,5);c.fillStyle="#ffcb33";c.fill()}}
 if(m==="sad"){[[-26,hy-52,22,14],[-10,hy-60,26,18],[8,hy-52,22,14]].forEach(q=>R(q[0],q[1],q[2],q[3],"rgba(120,125,140,.85)"))}
 c.restore()}

function Stage(plan,sc){
 const S={ten:0,tv:0,i:0,st:0,po:{x:0,y:0},lpx:0,props:{},parts:[],shake:0,frz:0,cos:[],res:null,stamp:null,fin:0,t:0,mood:"idle",moodT:0,held:null,heldSet:0,wob:0,smoke:0,flash:0};
 plan.props.forEach(p=>S.props[p.id]=Object.assign({x:-90,y:300,r:0,vis:0},p));
 let cur=null;
 const bu=(x,y,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=100+Math.random()*320;S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,l:.7+Math.random()*.5,c:["#ffc933","#ff4b5c","#fff","#ff8a2a"][i%4],s:4+Math.random()*7,z:Math.random()})}};
 const mood=(m,t)=>{S.mood=m;S.moodT=t||0};
 function begin(){cur=plan.timeline[S.i];S.st=0;if(!cur){S.fin=1;return}
  const p=S.props[cur.prop];
  if(p){if(cur.type==="enter"){p.vis=1;p.x=cur.fx!=null?cur.fx:-90;p.y=cur.fy!=null?cur.fy:cur.y;if(!S.heldSet){S.heldSet=1;S.held=p.id}}
   else if(S.held===p.id){p.x=HAND.x;p.y=HAND.y;S.held=null}   // the hero lets go of the item he was holding
   cur.ox=p.x;cur.oy=p.y;cur.pox=S.po.x}
  switch(cur.type){
   case"collide":S.frz=.09;S.shake=10;S.wob=1;bu(cur.x,cur.y,18);Snd.snap();mood("panic",.8);break;
   case"explode":S.frz=.12;S.shake=20;S.wob=1.4;S.smoke=1;bu(cur.x,cur.y,50);Snd.boom();if(cur.x<330)mood("dizzy",0);else mood("panic",1);break;
   case"shake":S.shake=14;mood("panic",.6);break;
   case"attach":Snd.snap();break;case"pull":Snd.beep(200,.4,"square",.05,-80);break;case"jump":Snd.pop();break;case"spray":Snd.beep(300,.4,"sawtooth",.04,-150);break;case"spin":Snd.beep(160,.5,"triangle",.05,240);break;
   case"comic_callout":S.cos.push({t:cur.text,x:cur.x,y:cur.y,a:0,l:cur.dur+.3});Snd.pop();break;
   case"stamp":S.stamp={a:0,hit:0};Snd.snap();break;
   case"result":S.res={t:plan.summary,o:plan.outcome,a:0};{const g=plan.outcome==="saved"||plan.outcome==="absurd_win";if(g){Snd.win();bu(600,250,46);S.ten=0}else{Snd.fail();S.shake=Math.max(S.shake,14);bu(600,260,24);S.ten=1}try{navigator.vibrate&&navigator.vibrate(g?[30,40,30]:[120,50,120])}catch(e){}const cv=document.getElementById("c2");if(cv){cv.classList.remove("hit","win");void cv.offsetWidth;cv.classList.add(g?"win":"hit")}toast((g?SARC.win:SARC.bad)[Math.floor(Math.random()*5)%(g?SARC.win:SARC.bad).length])}mood(plan.outcome==="saved"||plan.outcome==="absurd_win"?"joy":plan.outcome==="backfire"?"dizzy":"sad",0);if(plan.outcome==="chaotic_fail"||plan.outcome==="backfire")S.smoke=1;S.flash=1;break}}
 begin();S.curStep=()=>cur;
 S.update=dt=>{S.t+=dt;Object.values(S.props).forEach(q=>{q.z=(q.z||0)*(1-Math.min(1,dt*6));if(q.tr)while(q.tr.length&&S.t-q.tr[0].t>.14)q.tr.shift()});S.shake=Math.max(0,S.shake-dt*40);S.wob=Math.max(0,S.wob-dt*1.6);S.flash=Math.max(0,S.flash-dt*1.4);
  if(S.moodT>0){S.moodT-=dt;if(S.moodT<=0&&S.mood==="panic")S.mood="idle"}
  S.cos.forEach(o=>o.a+=dt);S.cos=S.cos.filter(o=>o.a<o.l);
  if(S.res)S.res.a+=dt;
  if(S.stamp){S.stamp.a+=dt;if(!S.stamp.hit&&S.stamp.a>.4){S.stamp.hit=1;S.shake=18;S.frz=.1;Snd.boom()}}
  if(S.frz>0){S.frz-=dt;return}
  if(S.smoke&&Math.random()<dt*12)S.parts.push({k:"s",z:Math.random(),x:600+S.po.x+(Math.random()-.5)*70,y:250+S.po.y,vx:(Math.random()-.5)*30,vy:-55-Math.random()*40,l:1.5,c:"#8a8a96",s:12+Math.random()*8});
  S.parts.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.k==="s"?-10:700)*dt;q.l-=dt});S.parts=S.parts.filter(q=>q.l>0);if(S.parts.length>260)S.parts.splice(0,S.parts.length-260);
  if(S.fin)return;S.st+=dt;const k=Math.min(1,S.st/cur.dur),p=S.props[cur.prop];
  if(p&&["enter","move_to","aim","launch","jump","attach","pull"].includes(cur.type)){const L=cur.type==="launch",J=cur.type==="jump",e=ease(L?k*k:k);
   p.x=cur.ox+(cur.x-cur.ox)*e;p.y=cur.oy+(cur.y-cur.oy)*e-(L?Math.sin(k*Math.PI)*70:J?Math.sin(k*Math.PI)*110:0);p.z=L||J?Math.sin(k*Math.PI):Math.max(p.z||0,.15*Math.sin(k*Math.PI));(p.tr||(p.tr=[])).push({x:p.x,y:p.y,r:p.r,t:S.t});if(p.tr.length>10)p.tr.shift();
   if(L){p.r+=16*dt;bu(p.x,p.y,1)}
   if(cur.type==="pull"){S.po.x=cur.pox+(p.x-cur.ox);S.po.y=(p.y-cur.oy)*.5}
   if(cur.type==="attach"&&k>=1)p.stuck=1}
  else if(p&&cur.type==="spin"){p.r+=22*dt;S.shake=Math.max(S.shake,3);if(Math.random()<dt*50)S.parts.push({x:p.x+40,y:p.y+Math.random()*40-20,vx:300,vy:-20,l:.5,c:"#c9f0ff",s:6})}
  else if(p&&cur.type==="spray"&&Math.random()<dt*90)S.parts.push({x:p.x+30,y:p.y,vx:260+Math.random()*120,vy:-120+Math.random()*60,l:.7,c:"#53d3e6",s:6});
  const dpx=S.po.x-S.lpx;if(dpx){S.lpx=S.po.x;Object.values(S.props).forEach(q=>{if(q.stuck)q.x+=dpx})}
  if(S.st>=cur.dur){S.i++;begin()}};
 S.draw=c=>{c.save();bg(c,sc);
  if(S.shake>0)c.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);
  const bob=Math.round(Math.sin(S.t*6)*3/2)*2,ok=S.res&&(S.res.o==="saved"||S.res.o==="absurd_win"),wx=Math.sin(S.t*55)*S.wob*7;
  // the disaster (with reactions: wobble on hits, smoke/boom when it goes wrong, check when solved)
  c.fillStyle="rgba(0,0,0,.35)";c.fillRect(534+S.po.x,327,132,22);
  sp3(c,sc.q,600+S.po.x+wx,285+S.po.y+bob,144,0,S.res&&!ok?.25:0);if(S.res){if(ok)sp3(c,"check",690+S.po.x,215,72,0,.4);else if(Math.floor(S.t*8)%2)sp3(c,"boom",600+S.po.x,270,168,0,.6)}
  // the hero (holds the first selected item until he uses it)
  const heldP=S.held&&S.props[S.held];person3d(c,HERO.x,HERO.y,{m:S.mood,t:S.t,hold:!!(heldP&&heldP.vis)});
  Object.values(S.props).forEach(p=>{if(!p.vis)return;const held=S.held===p.id&&!(cur&&cur.prop===p.id&&cur.type==="enter"),px=held?HAND.x:p.x,py=held?HAND.y+Math.sin(S.t*3)*2:p.y;
   {const hh=Math.max(0,330-(py+34)),sh=Math.max(.3,1-hh/260)*(1+(p.z||0)*.25);c.fillStyle="rgba(0,0,0,"+(.34*Math.max(.35,sh)).toFixed(3)+")";c.fillRect(Math.round(px+(p.z||0)*6-26*sh),Math.max(py+34,330)-Math.round(5*sh),Math.round(52*sh),Math.round(10*sh));}
   if(p.tr&&p.tr.length&&!held){p.tr.forEach((g,i)=>{const a=(1-(S.t-g.t)/.14)*.3;if(i%2||a<=0||Math.hypot(g.x-px,g.y-py)<8)return;c.globalAlpha=a;sp(c,p.icon,g.x,g.y,72,g.r)});c.globalAlpha=1}   // light motion trail (sprites only, text is never blurred)
   sp3(c,p.icon,px,py,72,held?0:p.r,held?0:p.z||0);
   if(!String(p.label||"").trim())return;const lb=lay(c,p.label,120,2,15,11),ph=lb.Ls.length*lb.z*1.3+12;panel(c,px,py+46+ph/2,Math.min(126,lb.w+18),ph,"rgba(5,5,10,.8)","#1de9ff");txt(c,p.label,px,py+46+ph/2,15,"#fff",null,116,2)});
  S.parts.forEach(q=>{if(q.k==="s"){c.globalAlpha=Math.max(0,q.l/1.5)*.55;c.fillStyle=q.c;c.beginPath();c.arc(q.x,q.y,q.s*(1+(1.5-q.l)*.9)*(1+(q.z||0)*.4),0,6.3);c.fill();c.globalAlpha=1;return}
   c.fillStyle=q.c;c.globalAlpha=Math.max(0,q.l);c.strokeStyle="#000";c.lineWidth=2;{const zz=q.z==null?.5:q.z,sx=Math.round(q.x/4)*4,sy=Math.round(q.y/4)*4,ss=Math.max(4,Math.round((q.s*(.8+zz*.7))/4)*4);c.fillStyle="rgba(8,6,24,.55)";c.fillRect(sx+3,sy-2,ss,ss);c.fillStyle=q.c;c.fillRect(sx,sy,ss,ss);c.fillStyle="rgba(255,255,255,"+(.25+zz*.25)+")";c.fillRect(sx,sy,ss,2);c.strokeRect(sx,sy,ss,ss)}});c.globalAlpha=1;
  fgDraw(c,sc);
  S.cos.forEach(o=>{const s=Math.min(1,o.a*7)*(1+Math.sin(o.a*30)*.04);c.save();c.translate(o.x,o.y);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=5;burst(c,0,0,84,o.a*.6,10);c.fill();c.stroke();txt(c,o.t,0,0,26,"#d3162b","#fff",118,2);c.restore()});
  if(S.stamp){const y=Math.min(210,-100+S.stamp.a*900);c.save();c.translate(400,y);c.rotate(-.14);c.fillStyle="#d3162b";c.strokeStyle="#000";c.lineWidth=6;c.fillRect(-230,-50,460,100);c.strokeRect(-230,-50,460,100);txt(c,"ممنوع!",0,0,48,"#fff","#000",420,1);c.restore()}
  // mood lighting: warm glow when solved, red pulse when it went wrong, white flash on impact
  if(S.res){const g=c.createRadialGradient(600,260,20,600,260,420);g.addColorStop(0,ok?"rgba(61,220,132,.26)":"rgba(255,75,92,"+(.2+Math.sin(S.t*8)*.07)+")");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(S.flash>0&&S.res){c.fillStyle="rgba(255,255,255,"+(S.flash*.35)+")";c.fillRect(0,0,W,H)}
  if(S.res){const k=Math.min(1,S.res.a*4),col={saved:"#3ddc84",absurd_win:"#ffc933",backfire:"#ff8a2a",chaotic_fail:"#ff4b5c"}[S.res.o];const m=lay(c,S.res.t,640,2,26,16);
   c.save();c.translate(400,62);c.scale(k,k);panel(c,0,0,680,Math.max(60,m.Ls.length*m.z*1.3+22),col,"#000",col);txt(c,S.res.t,0,0,26,"#0a0a0f",null,640,2);c.restore()}
  c.restore()};
 return S}

function introDraw(c,t,sc,sk){
 bg(c,sc);
 const gl=c.createRadialGradient(570,250,10,570,250,280);gl.addColorStop(0,"rgba(255,225,77,.3)");gl.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=gl;c.fillRect(0,0,W,H);
 const z=.55+Math.min(1,t/1)*.45,j=t>1.1?Math.sin(t*50)*3:0;c.fillStyle="rgba(0,0,0,.35)";c.beginPath();c.ellipse(570,350,90*z,14,0,0,6.3);c.fill();sp(c,sc.q,570+j,265+j,Math.round(190*z),0);
 person(c,HERO.x+20,HERO.y,{m:t>1.1?"panic":"idle",t});
 if(t>1.1){if(!sk.f){sk.f=1;Snd.snap()}const s=Math.min(1,(t-1.1)*6);c.save();c.translate(655,178);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=6;burst(c,0,0,90,t*.4,9);c.fill();c.stroke();txt(c,sc.c,0,0,32,"#d3162b","#fff",126,2);c.restore()}
 const m=lay(c,sc.t,700,2,32,18);const ph=Math.max(56,m.Ls.length*m.z*1.3+24);
 panel(c,400,16+ph/2,732,ph,"rgba(5,5,10,.78)","#1de9ff","#1de9ff");txt(c,sc.t,400,16+ph/2,32,"#fff",null,700,2)}


/* ===== DEPTH (3D pixel art on the stage): extruded sprites/characters, Z-aware shadows and particles ===== */
const SD={};
function sprDark(id){if(SD[id])return SD[id];const a=sprC(id),cv=document.createElement("canvas");cv.width=cv.height=24;const x=cv.getContext("2d");x.drawImage(a,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(10,6,28,.62)";x.fillRect(0,0,24,24);return SD[id]=cv}
/* extruded sprite: stacked dark copies form the side thickness, the lit front sits on top; z (0..1) brings it toward the camera */
function sp3(c,id,x,y,sz,r,z){z=z||0;const s=sz*(1+.34*z),k=s/24,d=Math.max(2,Math.round(2+z*2)),q=Math.round(r/1.5708)*1.5708;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(r)c.rotate(q);const D=sprDark(id),f=sprC(id);
 for(let i=d;i>=1;i--)c.drawImage(D,-s/2+i*k*.5,-s/2-i*k*.34,s,s);c.drawImage(f,-s/2,-s/2,s,s);c.restore()}
const PCV=document.createElement("canvas"),DCV=document.createElement("canvas");PCV.width=DCV.width=260;PCV.height=DCV.height=260;
/* the hero as a 3D pixel figure: rendered to a small buffer, tilted/turned (scaleX), extruded with a dark side copy, with a floor-bound shadow that shrinks with height */
function person3d(c,x,y,o){const m=o.m||"idle",t=o.t||0,a=Math.sin(t*(m==="panic"?9:1.1))*(m==="panic"?.45:.3),ca=Math.cos(a),jump=m==="joy"?Math.abs(Math.sin(t*7))*16:0;
 const pc=PCV.getContext("2d");pc.setTransform(1,0,0,1,0,0);pc.clearRect(0,0,260,260);person(pc,130,230,Object.assign({},o,{noShadow:1}));
 const dc=DCV.getContext("2d");dc.globalCompositeOperation="source-over";dc.clearRect(0,0,260,260);dc.drawImage(PCV,0,0);dc.globalCompositeOperation="source-atop";dc.fillStyle="rgba(10,6,28,.6)";dc.fillRect(0,0,260,260);
 c.save();c.fillStyle="rgba(0,0,0,"+(.42-jump*.012).toFixed(3)+")";{const sw=Math.round(2*(46-jump*.9)*(.85+.15*ca));c.fillRect(Math.round(x+Math.sin(a)*6-sw/2),y-1,sw,Math.round(11-jump*.2))}
 c.imageSmoothingEnabled=false;const ox=x-130,oy=y-230,sx=Math.sin(a);
 c.translate(x,0);c.scale(.82+.18*ca,1);c.translate(-x,0);
 for(let i=7;i>=1;i--)c.drawImage(DCV,ox+i*(.55+sx*.9),oy-i*.35);
 c.drawImage(PCV,ox,oy);c.restore()}

/* ITEM CATALOG: every non-base item is drawn from this fixed local list (name + description + drawing written together). Nothing here is made up by the AI. */
if(window.ICG)Object.keys(ICG).forEach(k=>{SPEC["c_"+k]={g:ICG[k]}});
function citem(ic){const c=window.IC&&IC.cat[ic];return c&&SPEC["c_"+ic]?{id:"c"+ic,n:c[0],d:c[1],b:"حسب الموقف",sp:"c_"+ic,w:1,h:1,tmp:1,cat:1}:null}
const GI={};function getItem(id){const b=D.it.find(x=>x.id===id);if(b)return b;if(GI[id])return GI[id];if(/^c[a-z]+$/.test(id||"")){const x=citem(id.slice(1));if(x)return GI[id]=x}return null}

/* ===== CASE ===== */
const Case={
 pack(){const sc=D.sc[G.sc],g=Array.from({length:4},()=>Array(6).fill(0)),out=[],
  pool=[...D.it.filter(i=>sc.good.includes(i.id)),...D.it.filter(i=>!sc.good.includes(i.id)&&!i.tmp).sort(()=>Math.random()-.5)];
  for(const it of pool){if(out.length>=9)break;const sp=[];
   for(let r=0;r+it.h<=4;r++)for(let c=0;c+it.w<=6;c++){let ok=1;for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)if(g[r+a][c+b])ok=0;if(ok)sp.push([r,c])}
   if(!sp.length)continue;const[r,c]=sp[Math.random()*sp.length|0];
   for(let a=0;a<it.h;a++)for(let b=0;b<it.w;b++)g[r+a][c+b]=1;out.push({it,r,c})}
  // fill EVERY remaining cell with a catalog item (exact drawing + its own name), distinct ones first
  const key=it=>(window.IC&&IC.idFor(it.n,it.sp,it.id))||it.sp||it.id,used=new Set(out.map(o=>key(o.it))),cp=Object.keys(IC.cat).filter(k=>SPEC["c_"+k]).sort(()=>Math.random()-.5);
  for(let r=0;r<4;r++)for(let c=0;c<6;c++)if(!g[r][c]){let ic=cp.find(k=>!used.has(k)&&!out.some(o=>o.it.n===IC.cat[k][0]));if(!ic)ic=cp.find(k=>!out.some(o=>o.it.n===IC.cat[k][0]))||cp[0];used.add(ic);const it=getItem("c"+ic);g[r][c]=1;out.push({it,r,c})}
  return out},
 render(){const el=$("#case");el.textContent="";$("#cnt").textContent="اخترت: "+G.sel.length+" / 2";
  for(let r=0;r<4;r++)for(let c=0;c<6;c++){const d=document.createElement("div");d.className="sl";d.style.gridArea=(r+1)+"/"+(c+1);el.appendChild(d)}
  G.lay.forEach(({it,r,c})=>{const b=document.createElement("button");b.className="it"+(G.sel.includes(it.id)?" sel":"");b.style.gridArea=(r+1)+"/"+(c+1)+"/span "+it.h+"/span "+it.w;
   b.innerHTML="<b>"+itemImg(it)+"</b><span>"+it.n+"</span>";b.onclick=()=>Case.pick(it);el.appendChild(b)});
  {const q=D.sc[G.sc];$("#ctt").textContent=q.t}},
 pick(it){Snd.pop();const i=G.sel.indexOf(it.id);if(i>=0)G.sel.splice(i,1);else{G.sel.push(it.id);if(G.sel.length>2)G.sel.shift()}
  $("#insp").innerHTML='<div class="ib"><div class="ii">'+itemImg(it)+'<b>'+it.n+'</b></div><p>'+it.d+'</p></div>';this.render()},
 fresh(){G.lay=this.pack();G.sel=[];this.render()}};

/* ===== AI (real-time scene via the Worker) ===== */
function err(m,ok){const e=$("#err");e.style.background=ok?"#3a86ff":"#e8404f";e.textContent=m;e.style.display="block";clearTimeout(err.t);err.t=setTimeout(()=>e.style.display="none",6000)}
window.addEventListener("error",e=>err(String(e.message)));window.addEventListener("unhandledrejection",e=>err(String(e.reason)));
const enc=v=>({m:v.summary,o:v.outcome,P:v.props.map(p=>[p.id,p.label,p.icon]),T:v.timeline.map(t=>[t.type,t.prop,Math.round(t.x),Math.round(t.y),+t.dur.toFixed(2),t.text,t.fx,t.fy])});
const dec=e=>({summary_ar:e.m,outcome:e.o,props:e.P.map(a=>({id:a[0],label:a[1],icon:a[2]})),timeline:e.T.map(a=>({type:a[0],prop:a[1],x:a[2],y:a[3],dur:a[4],text:a[5],fx:a[6],fy:a[7]}))});
const PLC=["شارع","مكتب","مجلس","حفلة","مول","ورشة","كشتة","مطبخ"];   // index = envOf(); the server uses the same names for its Saudi few-shot bank
const AIDS=()=>Object.keys(SPEC).filter(i=>!i.startsWith("c_")&&!["boom","check","hand","bag","case","pocket","fanny","crown","car","ac","washer","cake","lift","jeep"].includes(i));
function fitPlan(pl){let t=pl.timeline.slice(),e=enc(Object.assign({},pl,{timeline:t}));const sz=()=>JSON.stringify(e).length;
 for(const ty of["comic_callout","shake","collide","aim","move_to","spin","spray"]){while(sz()>3400){const i=t.map(x=>x.type).lastIndexOf(ty);if(i<0)break;t.splice(i,1);e=enc(Object.assign({},pl,{timeline:t}))}}
 return sz()<=3400?e:null}
const API="https://ai-faz3ah.ihavetobeali.workers.dev/api/ai";   // Cloudflare Worker (GitHub Pages has no redirects)
const DEBUG=/[?&]debug=1/.test(location.search);
const Gem={why:"",last:"",off:0,dg:null,sent:null,
 dbgLine(ok){const d=this.dg||{};return "plan: "+(ok?"Groq ("+((d.model)||"?")+")":"fallback محلي")+" | محاولات "+(d.attempts==null?"-":d.attempts)+" | رفض: "+((d.rejected||[]).join(" ¦ ")||(ok?"-":this.why||"-"))+" | أُرسل: "+JSON.stringify(d.sent||this.sent||{})},
 async call(body){this.why="";this.dg=null;this.sent={place:body.place||"",ids:(body.ids||[]).length,empty_plan:!!body.empty_plan,items:(body.items||[]).map(i=>i.id)};if(this.off>Date.now()){this.why="غير متاح الآن"+(this.last?" — آخر خطأ: "+this.last:"");return null}
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),body.mode==="scene"?9000:10000),src=()=>body.mode;
  try{const r=await fetch(API,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(Object.assign({room:(N.code||"solo").toLowerCase()},body)),signal:ac.signal});
   const via=r.headers.get("x-fazaa-worker")?"worker":r.headers.get("x-fazaa-source")||"?";
   let j=null;try{j=await r.json()}catch(e){}
   this.dg=j&&j.diag||null;
   if(!r.ok||!j||!j.ok){const st=r.status,why=src()+" HTTP "+st+" ["+via+"] "+((j&&j.error)||"")+((j&&j.detail)?" | "+j.detail:"")+((j&&j.model)?" ("+j.model+")":"");
    this.why=why;this.last=why;
    if(st===404||st===405||(st===503&&j&&j.error==="not_configured"))this.off=Date.now()+600000;else if(st===429)this.off=Date.now()+30000;else if(st>=500)this.off=Date.now()+20000;
    if(DEBUG)console.warn("AI error:",why);return null}
   this.last="";return j.data}
  catch(e){this.why=src()+": "+(e.name==="AbortError"?"انتهت المهلة":"تعذّر الاتصال");this.last=this.why;this.off=Date.now()+30000;return null}finally{clearTimeout(tm)}},
 async plan(sc,items,text){const loc=AI.validate(AI.gen(sc,items,text));if(!loc||loc.timeline.some(x=>x.type==="stamp"))return null;
  const d=await this.call({mode:"plan",sc:{t:sc.t},items:items.map(i=>({id:i.id,n:i.n})),text:text.slice(0,120),outcome:loc.outcome,ids:AIDS(),place:PLC[envOf(sc)]||"",empty_plan:text.replace(/\s/g,"").length<3});
  if(!d)return null;const v=AI.validate(d);if(!v){this.why="رد غير صالح";return null}
  if(!goodAr(v.summary,10,70)||v.timeline.some(x=>x.type==="comic_callout"&&!goodAr(x.text,2,18,1))||v.props.some(p=>!goodAr(p.label,2,24))){this.why="نص الذكاء الاصطناعي مرفوض (جودة)";return null}
  v.outcome=loc.outcome;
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
/* ===== UI + PARTY (room presence; host is authoritative) ===== */
const N={used:new Set(),cats:[],room:null,host:false,code:"",key:"",tm:0,deck:[],gl:null,adv:0,plan:null};
function show(n){Eng.stop();if(n!==4&&curV3){curV3.dispose();curV3=null;stageTok++}clearTimeout(N.tm);document.querySelectorAll(".scr:not(.tab)").forEach(s=>s.classList.toggle("on",s.id==="s"+n));window.scrollTo(0,0)}
function fill(el,arr,f){el.textContent="";arr.forEach((x,i)=>{const d=document.createElement("div");f(d,x,i);el.appendChild(d)})}
function stub(){let p={},hs=[];return{presence(x){p=Object.assign({},p);for(const k in x){if(x[k]===null)delete p[k];else p[k]=x[k]}hs.forEach(h=>h());return Promise.resolve()},peers:()=>[{peer:"me",isMe:true,kind:"viewer",presence:p}],onPeers(h){hs.push(h);return()=>{}}}}
const peers=()=>N.room.peers().filter(p=>p.kind==="viewer"&&p.presence&&p.presence.n);
const me=()=>N.room.peers().find(p=>p.isMe);
const subs=(g,ps)=>ps.filter(p=>p.presence.s&&p.presence.s.r===g.r);
const itemsOf=s=>(s.i||[]).map(i=>getItem(i)).filter(Boolean);
const PC={};function planFor(g,p){const s=p.presence.s,k=g.r+"|"+p.peer+"|"+(s.t||"")+"|"+(s.i||[]).join()+"|"+(s.p?1:0);if(PC[k])return PC[k];
 let v=s.p&&AI.validate(dec(s.p));if(v&&AI.OUT.includes(s.p.o))v.outcome=s.p.o;return PC[k]=v||AI.validate(AI.gen(D.sc[matSc(g)],itemsOf(s),String(s.t||"")))}
function setG(x){N.gl=Object.assign({},N.gl||{},x);Promise.resolve(N.room.presence({g:N.gl})).catch(e=>err("presence: "+e)).then(()=>sync())}
function qr(el,text){try{const q=qrcode(0,"M");q.addData(text);q.make();const n=q.getModuleCount(),z=8,c=el.getContext("2d");el.width=el.height=(n+8)*z;c.fillStyle="#fff";c.fillRect(0,0,el.width,el.height);c.fillStyle="#000";for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))c.fillRect((k+4)*z,(r+4)*z,z,z)}catch(e){el.style.display="none"}}
function intro(){show(2);const sc=D.sc[G.sc],tok=++stageTok;if(curV3){curV3.dispose();curV3=null}
 V3.load().then(ok=>{if(tok!==stageTok)return;const S=V3.stub(),v=ok?V3.make(S,{summary:"",props:[],timeline:[]},sc):null;let t=0;
  if(!v){const sk={f:0};Eng.start($("#c1"),dt=>{t+=dt},c=>introDraw(c,t,sc,sk));return}
  curV3=v;const sk={f:0};Eng.start($("#c1"),dt=>{t+=dt;S.t=t;S.mood=t>1.1?"panic":"idle"},c=>{v.draw(c);introOverlay(c,t,sc,sk)})})}
function introOverlay(c,t,sc,sk){
 if(t>1.1){if(!sk.f){sk.f=1;Snd.snap()}const s=Math.min(1,(t-1.1)*6);c.save();c.translate(655,150);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=6;burst(c,0,0,90,t*.4,9);c.fill();c.stroke();txt(c,sc.c,0,0,32,"#d3162b","#fff",126,2);c.restore()}
 const m=lay(c,sc.t,700,2,32,18),ph=Math.max(56,m.Ls.length*m.z*1.3+24);panel(c,400,16+ph/2,732,ph,"rgba(5,5,10,.78)","#1de9ff","#1de9ff");txt(c,sc.t,400,16+ph/2,32,"#fff",null,700,2)}
function toCase(){N.sub=0;{const b=$("#srcb");b.className="srcb local";b.textContent="مشهد محلي"}Snd.pop();G.cont=D.sc[G.sc].k;Case.fresh();$("#plan").value="";gate();$("#nopl").style.display=N.code?"none":"";$("#insp").textContent="اضغط على غرض وشوف وش يسوي. تقدر تختار غرضين.";show(3)}
let stageTok=0;
function stage(){const tok=++stageTok,sc=D.sc[G.sc],S=Stage(N.plan,sc);if(curV3){curV3.dispose();curV3=null}
 const run=v=>{if(tok!==stageTok)return;if(v){curV3=v;Eng.start($("#c2"),dt=>S.update(dt),c=>v.draw(c))}else Eng.start($("#c2"),dt=>S.update(dt),c=>S.draw(c))};
 // real 3D (Three.js voxel scene). If WebGL is unavailable the 2D pixel stage is used so the round is never lost.
 Promise.resolve().then(()=>V3.load()).then(ok=>ok?V3.make(S,N.plan,sc):null).catch(e=>{console.warn("3D stage failed:",e&&e.message);return null}).then(run)}

const QB=()=>(/^https?:/.test(location.origin)?location.origin+location.pathname.replace(/index\.html$/,""):location.href.split("#")[0])+"#";
const mergeP=(m,x)=>{m.presence=Object.assign({},m.presence);for(const k in x){if(x[k]===null)delete m.presence[k];else m.presence[k]=x[k]}};
const ICE=()=>{let x=[];try{x=JSON.parse(ls("fz_turn")||"[]")}catch(e){}
 return[{urls:["stun:stun.l.google.com:19302","stun:stun1.l.google.com:19302","stun:stun2.l.google.com:19302","stun:global.stun.twilio.com:3478","stun:stun.cloudflare.com:3478"]},{urls:["turn:openrelay.metered.ca:80","turn:openrelay.metered.ca:443","turn:openrelay.metered.ca:443?transport=tcp"],username:"openrelayproject",credential:"openrelayproject"}].concat(Array.isArray(x)?x:[])};
const LINK={t:""};
function peerRoom(code,host){return new Promise((res,rej)=>{const Pc=window.Peer;if(!Pc)return rej(new Error("مكتبة الاتصال ما تحمّلت، تأكد من الإنترنت"));
 const pid="fazaa-"+code,opt={debug:0,config:{iceServers:ICE(),iceCandidatePoolSize:4}},hs=[],fire=()=>hs.forEach(h=>{try{h()}catch(e){}});
 const kh=[],lh=[],banned=new Set();let me=host?"host":"",list=host?[{peer:"host",kind:"viewer",presence:{}}]:[],conns={},conn=null,done=0,peer=null,closed=0,myP={},att=null;
 const ok=()=>{if(!done){done=1;res(R)}},bad=e=>{if(!done){done=1;rej(e)}else err("مشكلة اتصال: "+((e&&e.type)||e))};
 const bc=()=>{const m={t:"all",list:list.map(x=>({peer:x.peer,kind:"viewer",presence:x.presence}))};Object.values(conns).forEach(c=>c.open&&c.send(m));fire()};
 const R={kick(id){if(!host||id===me||!list.some(x=>x.peer===id))return false;banned.add(id);const c=conns[id];delete conns[id];list=list.filter(x=>x.peer!==id);
   if(c){try{if(c.open)c.send({t:"kick"})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},300)}bc();return true},
  onKick(h){kh.push(h)},onLost(h){lh.push(h)},
  leave(){closed=1;try{conn&&conn.close()}catch(e){}try{Object.values(conns).forEach(c=>c.close())}catch(e){}try{peer&&peer.destroy()}catch(e){}},
  peers:()=>list.map(x=>Object.assign({},x,{isMe:x.peer===me})),onPeers(h){hs.push(h);return()=>{}},
  presence(x){const m=list.find(y=>y.peer===me);if(m)mergeP(m,x);
   if(host)bc();else{const t={presence:myP};mergeP(t,x);myP=t.presence;fire();if(conn&&conn.open)conn.send({t:"p",patch:x})}return Promise.resolve()}};
 const keep=()=>{let n=0;const rc=()=>{if(closed||!peer||peer.destroyed)return;if(!peer.disconnected){if(LINK.t==="نعيد الاتصال بالخادم…")LINK.t="";fire();return}LINK.t="نعيد الاتصال بالخادم…";fire();try{peer.reconnect()}catch(e){}setTimeout(rc,Math.min(8000,1500*++n))};setTimeout(rc,600)};
 const lock=async()=>{try{if(navigator.wakeLock)await navigator.wakeLock.request("screen")}catch(e){}};
 document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(peer&&peer.disconnected&&!peer.destroyed)keep();if(host)lock()});
 setTimeout(()=>{if(!done&&!me)bad(new Error("ما قدرنا نوصل لخادم الاتصال، تأكد من النت"))},15000);
 if(host){peer=new Pc(pid,opt);
  peer.on("open",()=>{lock();ok()});peer.on("disconnected",keep);
  peer.on("error",e=>{if(!done)return bad(e);if(!["network","server-error","socket-error","socket-closed"].includes(e.type))err("مشكلة اتصال: "+e.type)});
  peer.on("connection",c=>{if(banned.has(c.peer)){c.on("open",()=>{try{c.send({t:"kick"})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},200)});return}const old=conns[c.peer];conns[c.peer]=c;if(!list.find(x=>x.peer===c.peer))list.push({peer:c.peer,kind:"viewer",presence:{}});if(old&&old!==c)try{old.close()}catch(e){}
   c.on("data",d=>{if(d&&d.t==="p"){const m=list.find(x=>x.peer===c.peer);if(m){mergeP(m,d.patch);bc()}}});
   c.on("open",bc);c.on("close",()=>{if(conns[c.peer]!==c)return;delete conns[c.peer];list=list.filter(x=>x.peer!==c.peer);bc()})})}
 else{const MAX=4;
  const attempt=(n,first)=>{if(closed)return;const M=first?MAX:8;
   if(n>M){if(first)bad(new Error("ما لقينا الحفلة بعد "+MAX+" محاولات. تأكد أن المضيف فاتح الصفحة والكود صحيح."));else{LINK.t="انقطع الاتصال";fire();err("انقطع الاتصال بالمضيف");lh.forEach(h=>{try{h()}catch(e){}})}return}
   if(n>1){LINK.t=(first?"محاولة الاتصال ":"إعادة الاتصال ")+n+"/"+M;if(first)$("#msg").textContent=LINK.t+"…";fire()}
   const c=peer.connect(pid,{reliable:true}),a=att={up:0,done:0};conn=c;
   const fail=()=>{if(a.done)return;a.done=1;clearTimeout(a.to);try{c.close()}catch(e){}setTimeout(()=>attempt(n+1,first),n<3?1500:3000)};a.fail=fail;a.to=setTimeout(fail,first?12000:8000);
   c.on("open",()=>{if(a.done)return;a.done=a.up=1;clearTimeout(a.to);LINK.t="";if(first)$("#msg").textContent="";if(Object.keys(myP).length)c.send({t:"p",patch:myP});ok();fire()});
   c.on("data",d=>{if(d&&d.t==="kick"){closed=1;try{c.close()}catch(e){}try{peer.destroy()}catch(e){}kh.forEach(h=>{try{h()}catch(e){}});return}if(d&&d.t==="all"){const mine=list.find(x=>x.peer===me);list=d.list;if(mine&&!list.find(x=>x.peer===me))list.push(mine);fire()}});
   c.on("close",()=>{if(closed||conn!==c)return;if(a.up){LINK.t="انقطع الاتصال بالمضيف… نعيد المحاولة";fire();setTimeout(()=>attempt(1,false),1000)}else fail()});
   c.on("error",()=>{if(!a.up)fail()})};
  peer=new Pc(undefined,opt);peer.on("disconnected",keep);
  peer.on("error",e=>{if(e.type==="peer-unavailable"&&att&&!att.done&&!att.up){att.fail();return}if(!done&&["browser-incompatible","invalid-id","ssl-unavailable"].includes(e.type))return bad(e);if(["network","server-error","socket-error","socket-closed"].includes(e.type)){LINK.t="مشكلة في الشبكة…";fire();return}if(done)err("مشكلة اتصال: "+e.type)});
  peer.on("open",id=>{me=id;list=[{peer:me,kind:"viewer",presence:{}}];attempt(1,true)})}
})}
async function openRoom(role,code){return peerRoom(code,role==="host")}
// Group code: 6 chars A-Z/2-9 (no 0/O/1/I). Also the PeerJS room suffix and the #hash of the invite link.
const GC={A:"ABCDEFGHJKLMNPQRSTUVWXYZ23456789",
 gen(){const a=new Uint8Array(6);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);return Array.from(a,v=>GC.A[v%32]).join("")},
 norm(t){return String(t||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6)},
 valid(c){return /^[A-HJ-NP-Z2-9]{6}$/.test(c)},
 // accepts a bare code, a pasted invite link (#CODE or /join/CODE) or a whole WhatsApp message
 parse(t){t=String(t||"");try{t=decodeURIComponent(t)}catch(e){}const m=t.match(/(?:#|\/join\/|[:：]\s*)([A-Za-z0-9]{6})(?![A-Za-z0-9])/)||t.match(/\b([A-Za-z0-9]{6})\b/);return GC.norm(m?m[1]:t)}};
const newCode=()=>GC.gen();
const API_BASE=new URL(API).origin;
const inviteLink=c=>API_BASE+"/join/"+c;   // invite preview page (og:image is the barcode); redirects to the game
async function enter(role,code){
 if(N.ent)return;N.ent=1;$("#retry").style.display="none";$("#msg").textContent="";
 const nm=Prof.clean($("#nm").value)||Prof.d.n||"لاعب";N.host=role!=="join";
 if(role==="solo")N.room=stub();
 else{let tries=role==="host"?3:1;for(;;){try{N.code=code;N.room=await openRoom(role,code);break}catch(e){if(--tries>0){code=newCode();continue}
  const em={"peer-unavailable":"الحفلة غير موجودة أو المضيف أغلق الصفحة","network":"ما قدرنا نوصل لخادم الاتصال","unavailable-id":"الكود مستخدم، جرّب مرة ثانية"};
  $("#msg").textContent=(e&&(em[e.type]||e.message))||"ما قدرنا نفتح الحفلة";$("#retry").style.display="";$("#retry").onclick=()=>enter(role,code);N.ent=0;return}}}
 document.body.classList.toggle("host",N.host);N.ent=0;
 N.room.onPeers(sync);if(!N.poll)N.poll=setInterval(sync,700);
 if(N.room.onKick){N.room.onKick(()=>leaveToMenu("طردك المضيف من الروم. "+SARC.kick[Math.floor(Math.random()*SARC.kick.length)]));N.room.onLost(()=>leaveToMenu("انقطع المضيف، الحفلة خلصت"))}
 if(role!=="solo")try{sessionStorage.setItem("fz_sess",JSON.stringify({c:code,r:role}))}catch(e){}
 N.room.presence(Object.assign({n:nm,av:Prof.d.a,fc:Prof.d.c,bg:Prof.d.b,ac:Prof.d.h,nc:Prof.d.k},N.host?{host:1}:{}));
 if(role==="solo"){N.gl={r:0,t:{}};startRound()}
 else if(role==="host"){try{location.hash=code}catch(e){}setG({ph:"lobby",r:0,t:{}})}
 else{$("#pm").textContent="ننتظر المضيف…";show(5)}
}
const tap=(el,ms,fn)=>()=>{if(el.disabled)return;el.disabled=true;setTimeout(()=>{el.disabled=false},ms);fn()};   // no double-taps while a transition/replay is running
async function startRound(){if(N.busy)return;N.busy=1;const bs=[$("#start"),$("#hnx")];bs.forEach(b=>b&&(b.disabled=true));
 try{const g=N.gl,r=(g.r||0)+1;let sk=null,ai=null,pre=null;
  // 1) local scenario bank (5,000 deterministic Saudi scenarios, never repeats inside the session or on this device); the AI only directs the acting
  const o=Loc.pick();
  if(o){sk="a"+r;ai=o}
  // 2) a combo not tried in this room or on this device (3,840 combos, category diversity)
  if(!sk)sk=Pick.next(N);
  // 3) everything tried: build on the furthest plan, then recycle the memory for the next rounds
  if(!sk){sk="p"+(Math.random()*ISS.length*128|0);Pick.reset(N)}
  const over=Object.values(g.t||{}).some(v=>v>=WIN);setG(Object.assign({ph:"intro",sk,ai,pre,r,k:0,o:[]},over?{t:{}}:{}))}finally{N.busy=0;[$("#start"),$("#hnx")].forEach(b=>b&&(b.disabled=false))}}
function goPlay(){const g=N.gl;if(!g||g.ph!=="plan")return;const o=subs(g,peers()).map(p=>p.peer);if(!o.length){err("ما وصلت أي خطة بعد");return}setG({ph:"play",o,k:0})}
const WIN=24;
function finish(){const g=N.gl,ps=peers(),t=Object.assign({},g.t),rp={};
 g.o.forEach(id=>{const p=ps.find(x=>x.peer===id);if(!p)return;const s=p.presence.s;rp[id]={saved:2,absurd_win:1}[planFor(g,p).outcome]||0});
 ps.forEach(p=>{const v=p.presence.v;if(v&&v.r===g.r&&v.f!==p.peer&&rp[v.f]!==undefined)rp[v.f]++});
 for(const id in rp)t[id]=(t[id]||0)+rp[id];setG({ph:"score",t,rp})}
function advance(){clearTimeout(N.tm);const g=N.gl;if(g.k+1<g.o.length)setG({k:g.k+1});else if(g.o.length>1)setG({ph:"vote"});else finish()}

function sync(){try{sync0()}catch(e){err("خطأ: "+e.message)}}
function sync0(){if(!N.room)return;const ps=peers(),h=ps.find(p=>p.presence.host),g=h&&h.presence.g;if(T.cur==="group")renderGroup();else if(T.cur==="dbg")renderDbg();
 if(!g){$("#pm").textContent="ننتظر المضيف…";if(!document.querySelector("#s5.on"))show(5);return}
 const key=g.ph+"|"+g.r+"|"+(g.k||0);if(key!==N.key){N.key=key;N.adv=0;clearTimeout(N.tm);phase(g,ps)}
 live(g,ps)}
function phase(g,ps){
 if(g.ph==="lobby"){$("#pm").textContent=N.host?"امسح الكود بجوالك وادخل":"أنت داخل! ننتظر المضيف يبدأ";show(5);if(N.host){const u=QB()+N.code;$("#lk").textContent=u;$("#gc").textContent=N.code;qr($("#qr"),u)}else $("#qr").style.display="none"}
 else if(g.ph==="intro"){N.room.presence({s:null,v:null});G.sc=matSc(g);intro();if(N.host)N.tm=setTimeout(()=>setG({ph:"plan"}),4500)}
 else if(g.ph==="plan"){G.sc=matSc(g);const m=me();if(m&&m.presence.s&&m.presence.s.r===g.r)show(6);else{$("#run").disabled=false;toCase()}}
 else if(g.ph==="play")play(g,ps);
 else if(g.ph==="vote"){N.vsig="";show(7)}
 else if(g.ph==="score"){show(8)}}
function play(g,ps){G.sc=matSc(g);N.local=0;$("#hnx4").style.display="";const p=ps.find(x=>x.peer===g.o[g.k]);
 if(!p||!p.presence.s){if(N.host)advance();return}
 const s=p.presence.s;N.plan=planFor(g,p);
 show(4);$("#cap").textContent=p.presence.n+": "+(s.t||"بدون كلام")+" — "+N.plan.summary;stage();
 if(N.host)N.tm=setTimeout(advance,(N.plan.timeline.reduce((a,x)=>a+x.dur,0)+3)*1000)}
const AV=["cat","dog","camel","teddy","mask","rocket","granny","cop","cactus","fish","mom","pizza","c_dallah","c_ball","c_flower","c_coffee","c_sandwich","c_balloon"],AVC=["#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff"];
/* ===== CHARACTER LOOK: avatar + frame + background + accessory + name colour ===== */
const BGS=["#15151f","#3a1d5c","#12385a","#124a2c","#5a1d2b","#5a4210","#2b2b2b","#0a5a5a"],NCOL=["#ffffff","#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff","#ff6a6a"],ACN=8;
const ACU={};function accUrl(i){if(!i)return "";if(ACU[i])return ACU[i];const c=document.createElement("canvas");c.width=c.height=24;const x=c.getContext("2d"),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};
 if(i===1){R(5,2,14,4,"#ffd84a");[5,9,13,17].forEach(a=>R(a,0,2,3,"#ffd84a"));R(5,5,14,1,"#a87408");R(11,3,2,2,"#d3162b")}
 else if(i===2){R(5,2,14,4,"#2458c9");R(3,5,18,2,"#1b3d8f");R(9,2,6,1,"#74b8ff")}
 else if(i===3){R(10,0,4,2,"#ffd84a");R(8,2,8,2,"#d3162b");R(6,4,12,2,"#ffd84a");R(4,6,16,1,"#d3162b")}
 else if(i===4){R(3,5,18,2,"#d3162b");R(19,6,3,3,"#d3162b");R(21,8,2,3,"#d3162b")}
 else if(i===5){R(4,9,7,4,"#140f22");R(13,9,7,4,"#140f22");R(11,10,2,1,"#140f22");R(5,9,2,1,"#74b8ff");R(14,9,2,1,"#74b8ff")}
 else if(i===6){R(7,14,10,2,"#3d2210");R(5,15,3,2,"#3d2210");R(16,15,3,2,"#3d2210")}
 else if(i===7){R(5,0,14,1,"#ffe98d");R(4,1,2,1,"#ffe98d");R(18,1,2,1,"#ffe98d");R(5,2,14,1,"#e2a117")}
 return ACU[i]=c.toDataURL()}
function avHtml(pr){const b=Number.isInteger(pr.bg)&&pr.bg>0&&pr.bg<BGS.length?pr.bg:0,a=Number.isInteger(pr.ac)&&pr.ac>0&&pr.ac<ACN?pr.ac:0;
 return '<span class="avx" style="background:'+BGS[b]+'">'+img(AV[avOf(pr)])+(a?'<img class="acc px" alt="" src="'+accUrl(a)+'">':"")+'</span>'}
const pk=p=>[p.peer,p.presence.n,p.presence.av,p.presence.fc,p.presence.bg,p.presence.ac,p.presence.nc,p.presence.host?1:0].join("|");
const avOf=(pr)=>{let a=0;for(const ch of String(pr.n))a=(a*31+ch.charCodeAt(0))>>>0;return Number.isInteger(pr.av)&&pr.av>=0&&pr.av<AV.length?pr.av:a%AV.length};
function playerRow(d,p){const h=!!p.presence.host,m=!!p.isMe;d.className="pc"+(h?" host":"")+(m?" me":"");
 const av=document.createElement("span");av.className="av";av.innerHTML=avHtml(p.presence);const fc=p.presence.fc;if(Number.isInteger(fc)&&fc>=0&&fc<AVC.length)av.style.setProperty("--fc",AVC[fc]);
 const nm=document.createElement("span");nm.className="nm";nm.textContent=p.presence.n;{const nc=p.presence.nc;if(Number.isInteger(nc)&&nc>0&&nc<NCOL.length)nm.style.color=NCOL[nc]}
 const tg=document.createElement("span");tg.className="tgs";
 if(h){const t=document.createElement("span");t.className="tg h";t.innerHTML=img("crown")+"المضيف";tg.appendChild(t)}
 if(m){const t=document.createElement("span");t.className="tg m";t.textContent="أنت";tg.appendChild(t)}
 if(N.host&&!h&&!m&&N.room&&N.room.kick){const kb=document.createElement("button");kb.type="button";kb.className="kick";kb.textContent="طرد";kb.setAttribute("aria-label","طرد "+p.presence.n);
  kb.onclick=()=>{if(kb.disabled)return;if(kb.dataset.armed){kb.disabled=true;N.room.kick(p.peer);toast("طرد "+p.presence.n+". "+SARC.host[Math.floor(Math.random()*SARC.host.length)]);Snd.snap();return}kb.dataset.armed="1";kb.classList.add("arm");kb.textContent="تطرده فعلاً؟";setTimeout(()=>{if(!kb.disabled){delete kb.dataset.armed;kb.classList.remove("arm");kb.textContent="طرد"}},3000)};tg.appendChild(kb)}
 d.appendChild(av);d.appendChild(nm);d.appendChild(tg)}
function live(g,ps){
const pn=n=>n===1?"لاعب واحد":n===2?"لاعبان":n<=10?n+" لاعبين":n+" لاعباً";
 {const dk=$("#pdock");if(N.code&&ps.length){dk.hidden=false;$("#pdsum").textContent="اللاعبين ("+ps.length+") ▾";const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(pk).join(",");if(sg!==N.dsg){N.dsg=sg;fill($("#pdl"),L,playerRow)}}else{dk.hidden=true;N.dsg=""}}
 $("#bar").innerHTML=N.code?"الكود: <bdi dir=\"ltr\">"+N.code+"</bdi> · "+pn(ps.length)+(g.r?" · الجولة "+g.r:"")+(LINK.t?" · "+LINK.t:""):"";
 if(g.ph==="lobby"){const L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(p.isMe?1:0)).join(",");if(sg!==N.psg){N.psg=sg;fill($("#pl"),L,playerRow)}}
 else if(g.ph==="plan"){const sb=subs(g,ps),mine=sb.some(p=>p.isMe),n=sb.length+(N.sub&&!mine?1:0);$("#wt").textContent=(N.sub&&!mine?"خطتك وصلت، نجهّز المشهد… ":"")+"وصلت "+n+" من "+ps.length+" خطة";
  if(N.host&&ps.length&&sb.length===ps.length&&!N.adv){N.adv=1;goPlay()}}
 else if(g.ph==="vote"){const m=me(),v=m&&m.presence.v&&m.presence.v.r===g.r,vs=ps.filter(p=>g.o.includes(p.peer));
  $("#vt").textContent=v?"وصل صوتك! ننتظر الباقين…":"مين أضحك فزعة؟ (مو نفسك)";
  const sg=vs.map(p=>p.peer+(p.presence.s.t||"")).join("|")+(v?1:0);if(sg!==N.vsig){N.vsig=sg;fill($("#vl"),vs.filter(p=>!p.isMe),(d,p)=>{const b=document.createElement("button");b.className="btn";b.disabled=!!v;b.textContent=" "+p.presence.n+": "+(p.presence.s.t||"…");b.onclick=()=>{N.room.presence({v:{r:g.r,f:p.peer}});Snd.win()};d.appendChild(b)})}
  if(N.host&&!N.adv&&vs.every(p=>p.presence.v&&p.presence.v.r===g.r)){N.adv=1;finish()}}
 else if(g.ph==="score"){const t=g.t||{},rp=g.rp||{},L=ps.filter(p=>t[p.peer]!==undefined).sort((a,b)=>t[b.peer]-t[a.peer]);
  {const won=L.length&&t[L[0].peer]>=WIN;$("#wn").textContent=won?"الفائز بالحفلة: "+L[0].presence.n:L.length?"المتصدّر: "+L[0].presence.n+" ":"النتيجة";$("#hnx").textContent=won?"لعبة جديدة":"كارثة جديدة";
   fill($("#sb"),L,(d,p,i)=>{d.className="sbr"+(p.isMe?" me":"")+(won&&i===0?" win":"");const pts=t[p.peer],gain=rp[p.peer]||0;
   const top=document.createElement("div");top.className="sbt";const nm=document.createElement("span");nm.className="nm";nm.textContent=(i+1)+". "+p.presence.n;{const nc=p.presence.nc;if(Number.isInteger(nc)&&nc>0&&nc<NCOL.length)nm.style.color=NCOL[nc]}const pt=document.createElement("span");pt.className="pt";pt.dir="ltr";pt.textContent=Math.min(pts,99)+" / "+WIN+(gain?" (+"+gain+")":"");top.appendChild(nm);top.appendChild(pt);
   const bar=document.createElement("div");bar.className="pbar";bar.setAttribute("role","progressbar");bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(WIN));bar.setAttribute("aria-valuenow",String(Math.min(pts,WIN)));const f=document.createElement("i");f.style.width="0%";bar.appendChild(f);
   d.appendChild(top);d.appendChild(bar);requestAnimationFrame(()=>requestAnimationFrame(()=>{f.style.width=Math.min(100,Math.round(pts/WIN*100))+"%"}))})}}}

$("#host").onclick=()=>enter("host",newCode());
$("#solo").onclick=()=>enter("solo");
/* ===== profile / tabs / leave / refresh ===== */
const Prof={d:null,clean:n=>String(n||"").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,14),
 load(){let d=null;try{d=JSON.parse(ls("fz_prof")||"null")}catch(e){}d=Object.assign({n:"",a:-1,c:0,b:0,h:0,k:0},d&&typeof d==="object"?d:{});const ri=(v,m)=>Number.isInteger(v)&&v>=0&&v<m?v:0;d.b=ri(d.b,BGS.length);d.h=ri(d.h,ACN);d.k=ri(d.k,NCOL.length);d.n=this.clean(d.n);d.a=Number.isInteger(d.a)&&d.a>=-1&&d.a<AV.length?d.a:-1;d.c=Number.isInteger(d.c)&&d.c>=0&&d.c<AVC.length?d.c:0;return this.d=d},
 save(x){const d=Object.assign(this.d||this.load(),x);d.n=this.clean(d.n);this.d=d;ls("fz_prof",JSON.stringify(d));this.apply()},
 chip(el){const pr={n:this.d.n||"لاعب",av:this.d.a,fc:this.d.c,bg:this.d.b,ac:this.d.h,nc:this.d.k};el.textContent="";const a=document.createElement("span");a.className="av";a.innerHTML=avHtml(pr);a.style.setProperty("--fc",AVC[this.d.c]);const n=document.createElement("span");n.textContent=pr.n;if(pr.nc>0)n.style.color=NCOL[pr.nc];el.appendChild(a);el.appendChild(n)},
 apply(){const d=this.d;if(document.activeElement!==$("#nm"))$("#nm").value=d.n;
  this.chip($("#who"));document.querySelectorAll("#avh button").forEach((b,i)=>b.classList.toggle("on",i%AV.length===(d.a<0?avOf({n:d.n||"لاعب"}):d.a)));document.querySelectorAll("#fch button").forEach((b,i)=>b.classList.toggle("on",i===d.c));{const ai=d.a<0?avOf({n:d.n||"لاعب"}):d.a;document.querySelectorAll("#ach button").forEach((b,i)=>{b.innerHTML=i?avHtml({av:ai,bg:d.b,ac:i}):"<span>بدون</span>"})}[["#bgh",d.b],["#ach",d.h],["#nch",d.k]].forEach(([q,v])=>document.querySelectorAll(q+" button").forEach((b,i)=>b.classList.toggle("on",i===v)));document.querySelectorAll("#avh button").forEach((b,i)=>{b.innerHTML=avHtml({av:i,bg:d.b,ac:d.h,fc:d.c})});
  if(N.room&&N.code)Promise.resolve(N.room.presence({n:d.n||"لاعب",av:d.a,fc:d.c,bg:d.b,ac:d.h,nc:d.k})).catch(()=>{});sync()}};
Prof.load();
BGS.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","خلفية "+(i+1));b.style.background=c;b.onclick=()=>Prof.save({b:i});$("#bgh").appendChild(b)});
for(let i=0;i<ACN;i++){const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","إكسسوار "+(i+1));b.innerHTML=i?'<img class="px" alt="" src="'+accUrl(i)+'">':"<span>بدون</span>";b.onclick=()=>Prof.save({h:i});$("#ach").appendChild(b)}
NCOL.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","لون اسم "+(i+1));b.style.background=c;b.onclick=()=>Prof.save({k:i});$("#nch").appendChild(b)});
AV.forEach((id,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","صورة "+(i+1));b.innerHTML=avHtml({av:i,bg:Prof.d.b,ac:Prof.d.h});
b.onclick=()=>Prof.save({a:i});$("#avh").appendChild(b)});
AVC.forEach((c,i)=>{const b=document.createElement("button");b.type="button";b.setAttribute("role","radio");b.setAttribute("aria-label","لون "+(i+1));b.style.background=c;b.onclick=()=>Prof.save({c:i});$("#fch").appendChild(b)});
$("#nm").addEventListener("input",()=>Prof.save({n:$("#nm").value}));
const navH=()=>document.documentElement.style.setProperty("--nh",$("#nav").offsetHeight+"px");navH();addEventListener("resize",navH);
$("#ver").textContent="v"+VERSION;$("#sver").textContent="v"+VERSION;if(DEBUG){$("#tdbg").style.display="";document.body.classList.add("dbg")}

/* locked-viewport fit: scale the active screen's content down (never scroll) when it is taller than the phone */
const LOCK=matchMedia("(max-width:768px) and (min-height:560px)");let fitQ=0;
function fit(){fitQ=0;const s=document.querySelector(".scr.on");if(!s)return;s.style.removeProperty("--z");if(!LOCK.matches||s.id==="s5"||s.id==="tg")return;let z=1;
 for(let i=0;i<6&&s.scrollHeight>s.clientHeight+1&&z>.55;i++){z=Math.max(.55,z*(s.clientHeight-1)/s.scrollHeight*.985);s.style.setProperty("--z",z.toFixed(3))}fitMO.takeRecords()}
var fitMO;const fitSoon=()=>{if(!fitQ)fitQ=requestAnimationFrame(fit)};
addEventListener("resize",fitSoon);addEventListener("orientationchange",fitSoon);
fitMO=new MutationObserver(fitSoon);fitMO.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","style"]});fitSoon();

/* always-on 3D: background diorama behind every menu screen + 3D item icons once WebGL/Three is ready */
V3.load().then(ok=>{if(!ok)return;try{Prof.apply();if(G.lay&&$("#s3").classList.contains("on"))Case.render()}catch(e){}});
/* connection indicator, boot screen, keyboard shortcuts */
function cnSet(){const el=$("#cn"),t=$("#cnt2");if(!el)return;let k="on",m="متصل";if(!navigator.onLine){k="off";m="بلا إنترنت"}else if(N.room&&N.code&&LINK.t){k="wait";m="نعيد الاتصال"}el.className="cn "+k;t.textContent=m}
addEventListener("online",cnSet);addEventListener("offline",cnSet);setInterval(cnSet,2000);cnSet();
(function(){const hide=()=>{const b=$("#boot");if(b){b.classList.add("off");setTimeout(()=>b.remove(),450)}};const go=()=>{const done=()=>{try{TLC.clear()}catch(e){}requestAnimationFrame(()=>requestAnimationFrame(hide))};try{Promise.race([document.fonts.load("700 20px PX"),new Promise(r=>setTimeout(r,1800))]).then(done,done)}catch(e){done()}};if(document.readyState==="complete")go();else addEventListener("load",go);setTimeout(hide,3000)})();
addEventListener("keydown",e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;const tg=e.target,typing=tg&&(tg.tagName==="INPUT"||tg.tagName==="TEXTAREA");
 if(e.key==="Escape"){if(typing){tg.blur();return}if(T.cur!=="play")tabTo("play");return}
 if(typing||e.key!=="Enter")return;const on=document.querySelector(".scr.on .btn:not(:disabled):not(.g)");if(on&&tg.tagName!=="BUTTON"){e.preventDefault();on.click()}});

{const nv=$("#nav"),tg=$("#ntg"),set=o=>{nv.classList.toggle("off",o);document.body.classList.toggle("nvoff",o);tg.textContent=o?"☰":"▲";tg.setAttribute("aria-expanded",String(!o));tg.setAttribute("aria-label",o?"إظهار القائمة العلوية":"إخفاء القائمة العلوية");try{localStorage.setItem("fz_nvoff",o?"1":"0")}catch(e){}};
 tg.onclick=()=>set(!nv.classList.contains("off"));try{if(localStorage.getItem("fz_nvoff")==="1")set(true)}catch(e){}}
const T={cur:"play"};N.emp=0;
const TABS={group:"tg",set:"ts",dbg:"td"};
function tabTo(n){if(!TABS[n]&&n!=="play")n="play";document.querySelectorAll("#tabs button").forEach(b=>{const on=b.dataset.tab===n;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)});
 document.querySelectorAll(".scr.tab").forEach(x=>x.classList.toggle("on",x.id===TABS[n]));document.body.classList.toggle("intab",!!TABS[n]);T.cur=n;
 if(n==="group"){N.sg2="";renderGroup()}if(n==="dbg")renderDbg();window.scrollTo(0,0)}
document.querySelectorAll("#tabs button").forEach(b=>b.onclick=()=>tabTo(b.dataset.tab));
function renderGroup(){const inRoom=!!(N.room&&N.code);$("#tgs").textContent=inRoom?(N.host?"أنت المضيف. تقدر تطرد أي لاعب من القائمة":"أنت داخل الحفلة"):"لست في حفلة الآن. ارجع للقائمة الرئيسية لفتح حفلة أو الانضمام بكود.";
 for(const id of["gc2","qr2","gshare2","pl2","leave2"])$("#"+id).style.display=inRoom?"":"none";if(!inRoom)return;
 $("#gc2").textContent=N.code;const u=QB()+N.code;if(N.qrk!==u){N.qrk=u;qr($("#qr2"),u)}
 const ps=peers(),L=ps.slice().sort((a,b)=>(b.presence.host?1:0)-(a.presence.host?1:0)),sg=L.map(p=>pk(p)+(p.isMe?1:0)+(N.host?1:0)).join(",");
 if(sg!==N.sg2){N.sg2=sg;fill($("#pl2"),L,playerRow)}}
function renderDbg(){$("#dbgp").textContent=["version v"+VERSION,"api "+API,"last error: "+(Gem.last||"-"),"last plan: "+(Gem.lastPlan||"-"),"room "+(N.code||"-")+" host="+N.host,"peers "+(N.room?peers().length:0),"scenarios "+(window.SCN?SCN.count:"NOT LOADED")+" used(session) "+(N.usedS||[]).length].join("\n")}
function leaveToMenu(msg){clearInterval(N.poll);N.poll=0;clearTimeout(N.tm);Eng.stop();try{N.room&&N.room.leave&&N.room.leave()}catch(e){}
 N.room=null;N.gl=null;N.code="";N.host=false;N.psg="";N.sg2="";N.qrk="";N.used=new Set();N.cats=[];N.usedS=[];N.placesS=[];N.ent=0;N.busy=0;N.sub=0;G.sel=[];LINK.t="";
 document.body.classList.remove("host");try{sessionStorage.removeItem("fz_sess")}catch(e){}
 try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}
 $("#bar").textContent="";$("#join").style.display="none";$("#host").style.display="";$("#solo").style.display="";$("#retry").style.display="none";
 tabTo("play");show(1);$("#msg").textContent=msg||"";Prof.apply()}
{const mb=$("#tmenu");let at=0;const reset=()=>{mb.classList.remove("arm");mb.textContent="القائمة الرئيسية";at=0};
 mb.onclick=()=>{if(N.room&&N.code&&!at){at=setTimeout(reset,3000);mb.classList.add("arm");mb.textContent="متأكد تبي تطلع من الحفلة؟";return}clearTimeout(at);reset();leaveToMenu()}}
for(const id of["leave5","leave2","leave3"])$("#"+id).onclick=()=>leaveToMenu();
$("#gshare2").onclick=()=>shareInvite();
const normCode=h=>{try{h=decodeURIComponent(h||"")}catch(e){}return h.replace(/^#\/?/,"").trim().toUpperCase().replace(/[^A-Z0-9]/g,"")},hc0=normCode(location.hash);let hc=hc0;
{let sess=null;try{sess=JSON.parse(sessionStorage.getItem("fz_sess")||"null")}catch(e){}
 if(sess){try{sessionStorage.removeItem("fz_sess")}catch(e){}
  if(sess.r==="host"){hc="";try{history.replaceState(null,"",location.pathname+location.search)}catch(e){}$("#msg").textContent="حفلتك الأولى طارت لما حدّثت الصفحة، افتح وحدة جديدة."}
  else if(hc)$("#msg").textContent="ادخل مرة ثانية بالزر، أو ارجع للقائمة الرئيسية من فوق."}}
if(/^[A-Z0-9]{4,8}$/.test(hc)){$("#host").style.display="none";$("#solo").style.display="none";$("#join").style.display="";$("#join").onclick=()=>enter("join",hc)}
{const gi=$("#gcode"),gb=$("#gjoin"),upd=()=>{gb.disabled=!GC.valid(gi.value)};
 gi.addEventListener("input",()=>{gi.value=GC.norm(gi.value);upd()});
 gi.addEventListener("paste",e=>{const t=(e.clipboardData||window.clipboardData).getData("text");e.preventDefault();gi.value=GC.parse(t);upd()});
 gi.addEventListener("keydown",e=>{if(e.key==="Enter"&&!gb.disabled)gb.click()});
 gb.onclick=tap(gb,1500,()=>{if(GC.valid(gi.value))enter("join",gi.value)});upd()}
// Share: native sheet when available (phones); cancelling is silent; otherwise copy the link and say so.
const SARC={empty:["الخطة السرية فاضية؟","حتى الكارثة تنتظر كلمة.","اللي يرسل فاضي يفزع فاضي.","الفزعة تبي كلام مو هواء."],kick:["الباب كان عندك قريب.","يمكن الحفلة ما تحملت.","طلعت بكرامتك… تقريباً."],host:["طلعناه بسلامة!","وداعاً يا ثقيل.","الحفلة صارت أخف."],win:["فزعة أسطورية!","الربع يصفقون!","هذا اللي نبيه!"],bad:["كارثة فوق الكارثة.","حتى الغرض استحى.","المرة الجاية فكّر شوي."]};
let toastT=0;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),2400)}
async function copyText(t){try{await navigator.clipboard.writeText(t);return true}catch(e){}
 try{const a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");a.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(a);a.select();const ok=document.execCommand("copy");a.remove();return ok}catch(e){return false}}
async function shareInvite(){if(!N.code||N.shr)return;N.shr=1;const url=inviteLink(N.code),data={title:"فزعة",text:"تعال فزّع معي في فزعة! الكود: "+N.code,url};
 try{if(typeof navigator.share==="function"){try{await navigator.share(data);return}catch(e){if(e&&e.name==="AbortError")return}}
  toast(await copyText(url)?"نسخنا لك الرابط":"انسخ الرابط يدوياً: "+url)}finally{N.shr=0}}
$("#gshare").onclick=()=>shareInvite();
$("#snd").onclick=e=>{Snd.on=!Snd.on;const t=Snd.on?"الصوت: شغّال":"الصوت: مسكّر";$("#snd").textContent=t;$("#snd2").textContent=t};
$("#snd2").onclick=()=>$("#snd").click();Prof.apply();
$("#skip").onclick=()=>{clearTimeout(N.tm);setG({ph:"plan"})};
$("#clr").onclick=()=>{G.sel=[];Case.render();Snd.pop()};

// A plan must have real text (>=3 letters/digits) before it can be sent. The solo-only "بدون خطة" button is the only way to send an empty plan (to the AI's empty_plan path).
const planText=()=>$("#plan").value.replace(/[\s\u200e\u200f]+/g," ").trim();
const planOk=()=>planText().replace(/[^\u0621-\u064Aa-zA-Z0-9\u0660-\u0669]/g,"").length>=3;
function gate(show){const ok=planOk();{const t=$("#tens");if(t){const v=Math.min(1,(G.sel.length*.25)+planText().length/60*.5);t.style.setProperty("--v",v.toFixed(2))}}$("#run").disabled=!ok||!!N.sub;$("#pmsg").textContent=show&&!ok?"اكتب فزعتك أول قبل ما ترسل. "+SARC.empty[N.emp++%SARC.empty.length]:""}
function gateWarn(){const p=$("#plan");gate(true);p.classList.remove("shk");void p.offsetWidth;p.classList.add("shk");Snd.snap();p.focus()}
async function submitPlan(empty){if(N.sub)return;
 if(empty){if(N.code||!G.sel.length){$("#pmsg").textContent=G.sel.length?"":"اختر غرض أول";if(!G.sel.length)Snd.snap();return}}
 else if(!planOk()){gateWarn();return}
 const text=empty?"":planText();N.sub=1;$("#run").disabled=true;$("#nopl").disabled=true;
 const hp=peers().find(p=>p.presence.host),r=hp&&hp.presence.g?hp.presence.g.r:(N.gl&&N.gl.r)||0,items=G.sel.map(id=>getItem(id)).filter(Boolean),sc=D.sc[G.sc];
 Snd.pop();show(6);$("#aist").textContent="لحظة نجهّز المشهد…";sync();
 let pl=null;try{pl=await Gem.plan(sc,items,text)}catch(e){Gem.why="خطأ: "+e.message}
 const sb={r,i:G.sel.slice(),t:text.slice(0,90)};if(pl){const e=fitPlan(pl);if(e)sb.p=e}
 $("#aist").textContent=sb.p?"المشهد من الذكاء الاصطناعي":"";if(DEBUG){const ln=Gem.dbgLine(!!sb.p);$("#aist").textContent=(sb.p?"المشهد من الذكاء الاصطناعي — ":"")+ln;Gem.lastPlan=ln;console.info(ln,Gem.dg)}{const b=$("#srcb");b.className="srcb "+(sb.p?"ai":"fb");b.textContent=sb.p?"تمثيل ذكاء اصطناعي":"بديل احتياطي"}if(DEBUG&&!sb.p)console.warn("AI plan fallback:",Gem.why);
 $("#nopl").disabled=false;if(N.room)N.room.presence({s:sb})}
$("#run").onclick=()=>submitPlan(false);$("#nopl").onclick=()=>submitPlan(true);
$("#plan").addEventListener("input",()=>gate(false));
$("#plan").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();if(e.isComposing)return;submitPlan(false)}});
$("#hgo").onclick=$("#hgo3").onclick=goPlay;
$("#start").onclick=()=>startRound();$("#hnx").onclick=()=>startRound();
$("#hnx4").onclick=tap($("#hnx4"),900,advance);$("#hfin").onclick=tap($("#hfin"),900,finish);$("#rep").onclick=tap($("#rep"),700,stage);
