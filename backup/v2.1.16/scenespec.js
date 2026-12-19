"use strict";
/* ===== SceneSpec: builds the REAL voxel scene a model describes (named actors with state + position + effects), never "the nearest icon" =====
   spec = { actors:[{t:type,k:kind,st:state,x:-4..4,z:-2..2,s:.5..1.8,c:"#rrggbb",fx:[...],name,parts,anim}], fx:[...] }
   types: vehicle person animal prop terrain custom.   The same vocabulary is used by the game's local scene templates. */
const SSPEC={
 T:{vehicle:["pickup","sedan","bus","bike"],person:["boy","girl","man","elder","guest","police","worker"],animal:["camel","dog","cat","goat"],
  prop:["dallah","sofa","table","tent","ac","door","carpet","cup","pot","fire_pit","tree","barrel"],terrain:["sand","asphalt","water","grass","carpet_floor"],custom:["custom"]},
 S:{vehicle:["idle","stuck","smoking","flat","leaking"],person:["stand","cry","panic","laugh","run","sit","point"],animal:["idle","run","angry"],
  prop:["idle","spill","burning","broken","leaking","fallen"],terrain:["flat","dunes","puddle"],custom:["idle"]},
 FX:["tears","smoke","fire","drip","sparks","dust","steam","stars"],
 /* Deterministic, LOCAL scene: the scene is picked by rules on the scenario text (title + situation + place), never written by a model.
    Always returns a valid cleaned spec: terrain by place, then up to 2 matching disaster templates, then a bystander. */
 TERRAIN:["asphalt","carpet_floor","carpet_floor","carpet_floor","carpet_floor","asphalt","sand","carpet_floor"],   // index = envOf(): شارع مكتب مجلس حفلة مول ورشة كشتة مطبخ
 RULES:[
  [/غرز|غرزت|طعس|رمل|الرمل|عالق|علقت السيارة/,[{t:"vehicle",k:"pickup",st:"stuck",x:0,z:.4,fx:["dust"]},{t:"person",k:"man",st:"panic",x:-3,z:1.2}],"sand"],
  [/كفر|بنشر|بنشرت|الاطار|الإطار/,[{t:"vehicle",k:"sedan",st:"flat",x:0,z:.3},{t:"person",k:"man",st:"stand",x:-2.8,z:1}]],
  [/دباب|دراجة|سكوتر/,[{t:"vehicle",k:"bike",st:"idle",x:0,z:.3},{t:"person",k:"boy",st:"cry",x:-2.6,z:1,fx:["tears"]}]],
  [/باص|حافلة|المدرسة/,[{t:"vehicle",k:"bus",st:"idle",x:0,z:.2},{t:"person",k:"boy",st:"panic",x:-3,z:1.2}]],
  [/سيارة|السيارة|مكينة|محرك|بنزين|وقود|فرامل|إشارة|ازدحام|دوار|صراف|موقف|باركنق|مخالفة|ساهر|دورية/,[{t:"vehicle",k:"sedan",st:"smoking",x:0,z:.3,fx:["smoke"]},{t:"person",k:"man",st:"panic",x:-3,z:1.2}]],
  [/جمل|ناقة|إبل|الابل|الإبل/,[{t:"animal",k:"camel",st:"angry",x:0,z:.2},{t:"person",k:"man",st:"panic",x:-3,z:1}]],
  [/كلب|الكلب/,[{t:"animal",k:"dog",st:"angry",x:0,z:.4},{t:"person",k:"guest",st:"run",x:-2.8,z:1}]],
  [/(?:^|\s)(?:ال)?(?:قط|قطة|بسه|بسة)(?:\s|$)/,[{t:"animal",k:"cat",st:"run",x:0,z:.4},{t:"person",k:"girl",st:"cry",x:-2.8,z:1,fx:["tears"]}]],
  [/خروف|غنم|ماعز|ذبيحة|الخروف/,[{t:"animal",k:"goat",st:"run",x:0,z:.4},{t:"person",k:"man",st:"panic",x:-2.8,z:1}]],
  [/ثعلب|عقرب|أفعى|حشرة|صرصور|الصرصور/,[{t:"animal",k:"cat",st:"angry",x:0,z:.4},{t:"person",k:"guest",st:"panic",x:-2.8,z:1}]],
  [/ولد|طفل|ضاع|الولد|الأطفال|الاطفال|صغير|بكى|بكاء/,[{t:"person",k:"boy",st:"cry",x:.8,z:0,s:1.25,fx:["tears"]},{t:"person",k:"guest",st:"panic",x:-2.6,z:.8}]],
  [/بنت|البنت|بنات/,[{t:"person",k:"girl",st:"cry",x:.8,z:0,s:1.2,fx:["tears"]},{t:"person",k:"elder",st:"panic",x:-2.6,z:.8}]],
  [/جدة|جدتي|الجدة|عمتي|خالتي|أمي|الوالدة|جدو/,[{t:"person",k:"elder",st:"point",x:.6,z:0,s:1.1},{t:"person",k:"boy",st:"panic",x:-2.6,z:.8}]],
  [/حريق|يحترق|احتراق|انفجار|ينفجر|دخان|فحم|جمر|مشواة|شواء|اللحم|حرق|شيّ/,[{t:"prop",k:"fire_pit",st:"burning",x:0,z:.2,fx:["fire","smoke"]},{t:"person",k:"man",st:"panic",x:-3,z:1}]],
  [/قدر|(?:^|\s)(?:ال)?رز(?:\s|$)|طبخ|طبيخ|مطبخ|زيت|برياني|كبسة|مقلى|قلاية|فرن|الغاز/,[{t:"prop",k:"pot",st:"spill",x:0,z:.2,fx:["steam"]},{t:"person",k:"elder",st:"panic",x:-2.8,z:1}]],
  [/دلة|قهوة|شاهي|شاي|فنجان|كاسة|انكب|انكبت|سكب|عصير|مشروب/,[{t:"prop",k:"carpet",st:"spill",x:0,z:.2},{t:"prop",k:"dallah",st:"fallen",x:-1.2,z:.6},{t:"person",k:"guest",st:"laugh",x:2.6,z:0}]],
  [/مكيف|المكيف|تكييف|يقطر|حر |الحر/,[{t:"prop",k:"ac",st:"leaking",x:0,z:-.6,fx:["drip"]},{t:"person",k:"guest",st:"panic",x:-2.6,z:1}]],
  [/ماء|مويه|مياه|تسريب|سباك|غرق|غرقان|فاض|طفح|مغسلة|حنفية|مطر|المطر|سيل/,[{t:"prop",k:"barrel",st:"leaking",x:0,z:-.2,fx:["drip"]},{t:"person",k:"man",st:"panic",x:-2.8,z:1}],"water"],
  [/كهرب|الكهرب|فصل|ظلام|فيوز|مفتاح الكهرب|لمبة|الإنارة/,[{t:"prop",k:"table",st:"broken",x:0,z:.2,fx:["sparks"]},{t:"person",k:"guest",st:"panic",x:-2.8,z:1}]],
  [/خيمة|مقلط|كشتة|طلعة|الكشتة/,[{t:"prop",k:"tent",st:"fallen",x:0,z:-.2},{t:"person",k:"man",st:"panic",x:-2.8,z:1}]],
  [/باب|الباب|مفتاح|قفل|مصعد|علقنا|علق|مقفل/,[{t:"prop",k:"door",st:"broken",x:0,z:-.4},{t:"person",k:"man",st:"panic",x:-2.8,z:1}]],
  [/كنب|الكنب|سجاد|السجاد|سجادة|بخور|مجلس/,[{t:"prop",k:"sofa",st:"idle",x:0,z:-.3},{t:"person",k:"guest",st:"sit",x:2.4,z:.8}]],
  [/عروس|عريس|فرح|حفلة|كيكة|ميكروفون|دي جي|فستان|زفة|مناسبة|عزيمة|ضيوف|ضيف/,[{t:"prop",k:"table",st:"idle",x:0,z:-.2},{t:"person",k:"guest",st:"laugh",x:-2.6,z:1},{t:"person",k:"guest",st:"point",x:2.6,z:.6}]],
  [/مكتب|اجتماع|طابعة|مدير|موظف|إيميل|ايميل|دوام|عرض|لابتوب|حاسوب|مشروع|تقرير/,[{t:"prop",k:"table",st:"idle",x:0,z:-.2},{t:"person",k:"worker",st:"panic",x:-2.4,z:.8}]],
  [/ورشة|مثقاب|مسمار|مطرقة|صبغ|ريشة|سلم|عدة|نجار|سباكة/,[{t:"prop",k:"barrel",st:"fallen",x:0,z:.1},{t:"person",k:"worker",st:"panic",x:-2.6,z:1}]],
  [/مول|كاشير|عربة|المحل|متجر|سوق|بقالة|تخفيضات|طابور/,[{t:"prop",k:"table",st:"idle",x:0,z:-.1},{t:"person",k:"guest",st:"panic",x:-2.6,z:1},{t:"person",k:"worker",st:"stand",x:2.6,z:.4}]],
  [/شجرة|نخلة|الشجرة|النخلة|عشب|مزرعة/,[{t:"prop",k:"tree",st:"fallen",x:0,z:-.3},{t:"person",k:"man",st:"panic",x:-2.8,z:1}]],
  [/شرطة|رقيب|دورية|الشرطي|شرطي/,[{t:"person",k:"police",st:"point",x:0,z:.2},{t:"person",k:"man",st:"panic",x:-2.6,z:1}]]
 ],
 DEFAULT:[{t:"person",k:"man",st:"panic",x:-.6,z:.4},{t:"person",k:"guest",st:"laugh",x:2.6,z:.8}],
 BYPLACE:[{t:"vehicle",k:"sedan",st:"smoking",x:0,z:.3,fx:["smoke"]},{t:"prop",k:"table",st:"broken",x:0,z:-.1},{t:"prop",k:"sofa",st:"idle",x:0,z:-.3},{t:"prop",k:"table",st:"idle",x:0,z:-.2},{t:"prop",k:"table",st:"broken",x:0,z:-.1},{t:"prop",k:"barrel",st:"fallen",x:0,z:.1},{t:"prop",k:"tent",st:"fallen",x:0,z:-.2},{t:"prop",k:"pot",st:"spill",x:0,z:.2,fx:["steam"]}],
 forScenario(sc){sc=sc||{};const txt=" "+[sc.t,sc.s].join(" ")+" ",env=Number.isInteger(sc.env)&&sc.env>=0&&sc.env<8?sc.env:6;
  const hits=[];for(const r of this.RULES){if(r[0].test(txt)&&!hits.some(h=>h[1][0].t===r[1][0].t&&(r[1][0].t==='vehicle'||r[1][0].t==='animal'))){hits.push(r);if(hits.length>=2)break}}
  const terrain=hits.map(h=>h[2]).find(Boolean)||this.TERRAIN[env],actors=[{t:"terrain",k:terrain,st:terrain==="sand"?"dunes":terrain==="water"?"puddle":"flat",x:0,z:0}];
  if(hits.length){hits.forEach((h,i)=>h[1].forEach(a=>{if(i&&a.t!=="person"){a=Object.assign({},a,{x:Math.max(-4.2,(a.x||0)+(i?2.9:0)),s:.8})}else if(i)a=Object.assign({},a,{x:-(a.x||0)*.6});actors.push(a)}))}
  else{actors.push(this.BYPLACE[env]);this.DEFAULT.forEach(a=>actors.push(a))}
  if(!actors.some(a=>a.t==="person"))actors.push({t:"person",k:"guest",st:"panic",x:-2.8,z:1});
  return this.clean({actors:actors.slice(0,8)})},
 /* returns a cleaned spec or null (used by the game before it trusts a model reply) */
 clean(j){if(!j||typeof j!=="object"||!Array.isArray(j.actors))return null;const num=(v,a,b,d)=>Number.isFinite(+v)?Math.min(b,Math.max(a,+v)):d,hx=v=>/^#[0-9a-fA-F]{6}$/.test(v)?v:null,out=[];
  for(const a of j.actors.slice(0,8)){if(!a||!this.T[a.t])return null;const t=a.t,k=t==="custom"?"custom":a.k;if(!this.T[t].includes(k))return null;
   const o={t,k,st:this.S[t].includes(a.st)?a.st:this.S[t][0],x:num(a.x,-4.5,4.5,0),z:num(a.z,-2.2,2.2,0),s:num(a.s,.5,1.8,1),c:hx(a.c),fx:(Array.isArray(a.fx)?a.fx:[]).filter(f=>this.FX.includes(f)).slice(0,3)};
   if(t==="custom"){const ps=(Array.isArray(a.parts)?a.parts:[]).slice(0,24).map(p=>p&&Array.isArray(p.s)&&Array.isArray(p.p)&&hx(p.c)?{s:p.s.slice(0,3).map(v=>num(v,.1,4,.5)),p:p.p.slice(0,3).map(v=>num(v,-4,4,0)),c:p.c}:null).filter(Boolean);if(!ps.length)return null;
    o.parts=ps;o.name=String(a.name||"").slice(0,24);o.anim=["bob","spin","shake","none"].includes(a.anim)?a.anim:"none"}
   out.push(o)}
  return out.length?{actors:out,fx:(Array.isArray(j.fx)?j.fx:[]).filter(f=>this.FX.includes(f)).slice(0,3)}:null},
 /* builds the actors into group `root`; returns update(t). h = {T,inst,bx,grp} from the 3D stage */
 build(h,spec,root){const {inst,bx,grp}=h,ups=[],SK=0xd9a273;
  const box=(g,w,hh,d,c,x,y,z)=>{const m=bx(w,hh,d,c,x,y,z);g.add(m);return m};
  const col=(a,d)=>a.c?parseInt(a.c.slice(1),16):d;
  const wheel=(g,x,z,r)=>{box(g,r,r,.34,0x15151c,x,r/2,z);box(g,r*.45,r*.45,.38,0x9aa3b5,x,r/2,z)};
  const fxOf=(g,a,top)=>{const fx=(a.fx||[]).concat(spec.fx||[]),ps=[];
   fx.forEach(f=>{const n=f==="tears"?8:6,c={tears:0x7fd6ff,smoke:0x777788,fire:0xf28a2a,drip:0x7fd6ff,sparks:0xffe14d,dust:0xb9a47a,steam:0xe8eef5,stars:0xffcb33}[f];
    for(let i=0;i<n;i++){const m=bx(f==="smoke"||f==="steam"?.35:.1,f==="tears"||f==="drip"?.16:.1,f==="smoke"||f==="steam"?.35:.1,c,0,0,0);g.add(m);ps.push({m,f,i,n})}});
   return t=>ps.forEach(({m,f,i,n})=>{const ph=(t*(f==="tears"?1.6:1.1)+i/n)%1;
    if(f==="tears"){const sd=i%2?1:-1;m.position.set(sd*.2,top-.1-ph*ph*1.2,.34);m.scale.setScalar(ph<.95?1:0)}
    else if(f==="drip"){m.position.set((i%3-1)*.4,top*.6-ph*ph*top*.6,.5);m.scale.setScalar(ph<.95?1:0)}
    else if(f==="smoke"||f==="steam"){m.position.set(Math.sin(i*2.1)*.4,top+ph*2.2,Math.cos(i*1.3)*.3);m.scale.setScalar(.5+ph*1.1*(ph<.95?1:0))}
    else if(f==="fire"){m.position.set(Math.sin(i*2.3)*.4,top*.7+ph*1.6,Math.cos(i*1.7)*.3);m.scale.setScalar(1.6*(1-ph))}
    else if(f==="stars"){const an=t*3+i*1.05;m.position.set(Math.cos(an)*.55,top+.3,Math.sin(an)*.55);m.scale.setScalar(1.3)}
    else{m.position.set(Math.sin(i*2.4)*.9*ph,.3+ph*1.1,(i%3-1)*.5);m.scale.setScalar(ph<.9?1:0)}})};
  const person=a=>{const g=grp(),b=grp(),K=a.k,long=/man|elder|guest/.test(K),sh=col(a,{boy:0xd3162b,girl:0xe86aa6,man:0xf6f3ec,elder:0xf1ece0,guest:0xf6f3ec,police:0x3a5a8a,worker:0xe8a33a}[K]),pa=long?sh:{police:0x23304a,worker:0x2c3e5a}[K]||0x3a86ff,hr={boy:0x2a1a10,girl:0x1a1010,elder:0xe8e8e8}[K]||0x111118,sc=(K==="boy"||K==="girl")?.75:K==="elder"?.95:1.05;
   g.add(b);b.add(inst([[-.2,.15,0,.3,.3,.4,0x222233],[.2,.15,0,.3,.3,.4,0x222233],[0,.55,0,.7,.5,.45,pa],[0,1.1,0,.75,.7,.45,sh],[0,1.85,0,.62,.62,.6,SK],[0,2.2,0,.68,.2,.64,K==="police"?0x23304a:hr]].concat(long?[[0,2.28,0,.8,.14,.74,0xffffff],[0,2.0,.0,.82,.1,.7,0xffffff]]:[])));
   const arm=s=>{const r=grp();r.position.set(s*.5,1.35,0);r.add(inst([[0,-.3,0,.2,.65,.2,sh],[0,-.7,0,.2,.2,.2,SK]]));b.add(r);return r},l=arm(-1),r=arm(1);
   const face=grp();face.add(inst([[-.14,1.9,.31,.1,.1,.04,0x111111],[.14,1.9,.31,.1,.1,.04,0x111111],[0,1.68,.31,a.st==="laugh"?.3:.2,a.st==="laugh"?.14:.05,.04,0x5a1520]]));b.add(face);
   g.scale.setScalar(sc*a.s);let cry=a.st==="cry";if(cry&&!(a.fx||[]).includes("tears")){a.fx=(a.fx||[]).concat("tears")}
   const tf=fxOf(g,a,1.85);
   return{g,upd:t=>{const S=a.st;
    if(S==="cry"){b.rotation.x=.12+Math.sin(t*9)*.05;l.rotation.z=-2.4+Math.sin(t*10)*.12;r.rotation.z=2.4-Math.sin(t*10+1)*.12;g.position.y=0}
    else if(S==="panic"){l.rotation.z=-2.7+Math.sin(t*28)*.4;r.rotation.z=2.7+Math.sin(t*28)*.4;b.position.x=Math.sin(t*40)*.05}
    else if(S==="laugh"){b.rotation.x=-.15+Math.sin(t*12)*.1;l.rotation.z=-.5;r.rotation.z=.5;g.position.y=Math.abs(Math.sin(t*8))*.12}
    else if(S==="run"){g.position.x=a.x+Math.sin(t*1.8)*2;g.rotation.y=Math.cos(t*1.8)>0?1.2:-1.2;l.rotation.z=-Math.sin(t*14)*1.1;r.rotation.z=Math.sin(t*14)*1.1;g.position.y=Math.abs(Math.sin(t*12))*.15}
    else if(S==="point"){r.rotation.z=1.6;r.rotation.x=-.2;l.rotation.z=-.2;b.rotation.z=Math.sin(t*2)*.04}
    else if(S==="sit"){b.position.y=-.35;l.rotation.z=-.3;r.rotation.z=.3}
    else{l.rotation.z=-.2;r.rotation.z=.2;b.rotation.z=Math.sin(t*2)*.03}
    tf(t)}}};
  const vehicle=a=>{const g=grp(),K=a.k,cb=col(a,{pickup:0x4f86c6,sedan:0x3a86ff,bus:0xffcb33,bike:0xd3162b}[K]),sink=a.st==="stuck"?.2:0;
   const body=grp();g.add(body);
   if(K==="pickup"){box(body,3.8,.7,1.7,cb,0,.85,0);box(body,1.5,.85,1.6,cb,.7,1.55,0);box(body,1.2,.45,1.62,0x8fd0ff,.7,1.65,0);box(body,1.9,.5,.12,cb,-1.0,1.4,.8);box(body,1.9,.5,.12,cb,-1.0,1.4,-.8);box(body,.12,.5,1.6,cb,-1.95,1.4,0);box(body,.2,.2,1.5,0x333,-1.9,.55,0);
    [[1.2,.8],[1.2,-.8],[-1.2,.8],[-1.2,-.8]].forEach(p=>wheel(body,p[0],p[1],a.st==="flat"&&p[0]<0&&p[1]>0?.55:.95));box(body,.12,.2,.35,0xfff2a8,1.95,1.0,.5);box(body,.12,.2,.35,0xfff2a8,1.95,1.0,-.5)}
   else if(K==="sedan"){box(body,3.6,.7,1.6,cb,0,.8,0);box(body,2,.7,1.5,cb,-.2,1.5,0);box(body,1.7,.4,1.52,0x8fd0ff,-.2,1.55,0);[[1.1,.8],[1.1,-.8],[-1.1,.8],[-1.1,-.8]].forEach(p=>wheel(body,p[0],p[1],a.st==="flat"&&p[0]<0&&p[1]>0?.5:.85))}
   else if(K==="bus"){box(body,5.2,1.9,1.9,cb,0,1.5,0);for(let i=0;i<5;i++)box(body,.7,.5,1.94,0x8fd0ff,-2+i*1,1.9,0);[[1.7,.9],[1.7,-.9],[-1.7,.9],[-1.7,-.9]].forEach(p=>wheel(body,p[0],p[1],1))}
   else{[[-.85],[.85]].forEach(p=>wheel(body,p[0],0,1.1));box(body,1.8,.14,.14,cb,0,1.15,0);box(body,.14,1,.14,cb,-.2,1.55,0);box(body,.5,.14,.14,0x222,.55,2.0,0);box(body,.14,.14,.7,0x222,.8,2.0,0)}
   body.position.y=-sink;if(a.st==="stuck"){body.rotation.z=.12;[[-1.3,.95],[1.3,.95],[-1.3,-.95],[1.3,-.95],[0,1.25],[0,-1.25]].forEach(m=>box(g,1.3,.5,.9,0xd9b872,m[0],.25,m[1]));box(g,3.4,.4,2.6,0xd9b872,0,.2,0)}
   g.scale.setScalar(a.s);const tf=fxOf(g,a,1.9);
   return{g,upd:t=>{if(a.st==="stuck")body.position.x=Math.sin(t*14)*.025;if(a.st==="smoking")body.position.y=Math.sin(t*30)*.015;tf(t)}}};
  const animal=a=>{const g=grp(),c=a.k==="camel"?0xc79a5a:a.k==="goat"?0xeeeeee:a.k==="cat"?0xe8a33a:0x9a6636,sc=a.k==="camel"?1.4:a.k==="cat"?.55:.85,legs=[];
   g.add(inst([[0,1.3,0,1.8,.9,.8,c],[1.1,2.2,0,.5,1.2,.5,c],[1.45,2.75,0,.8,.45,.45,c],[0,2,0,.6,.5,.6,c]].concat(a.k==="camel"?[]:[[0,1.3,0,1.8,.9,.8,c]])));
   [[-.65,.3],[.65,.3],[-.65,-.3],[.65,-.3]].forEach(p=>{const l=bx(.25,1,.25,c,p[0],.5,p[1]);g.add(l);legs.push(l)});g.scale.setScalar(sc*a.s);
   return{g,upd:t=>{if(a.st==="run"){g.position.x=a.x+Math.sin(t*2)*2.5;g.rotation.y=Math.cos(t*2)>0?0:Math.PI}legs.forEach((l,i)=>{l.position.y=.5+(a.st==="run"?Math.max(0,Math.sin(t*14+i*1.6))*.25:0)});g.rotation.z=a.st==="angry"?Math.sin(t*20)*.05:0}}};
  const prop=a=>{const g=grp(),K=a.k,c=col(a,{dallah:0xd9a63a,sofa:0x8a2f3c,table:0x8a5a2b,tent:0xe8d8b0,ac:0xf1f4f8,door:0x7a4a22,carpet:0xb3262e,cup:0xf1ece0,pot:0x555566,fire_pit:0x55341a,tree:0x6b4a22,barrel:0x3a6ea5}[K]);let tf=()=>{};
   if(K==="dallah"){box(g,1,.8,1,c,0,.6,0);box(g,.7,.7,.7,c,0,1.3,0);box(g,.4,.3,.4,c,0,1.8,0);box(g,.8,.14,.14,c,.8,1.1,0);box(g,.14,.7,.14,c,-.6,1.1,0);if(a.st==="spill"||a.st==="fallen"){g.rotation.z=1.2;box(g,2.4,.05,1.6,0x4a2a14,.9,.03,0)}}
   else if(K==="sofa"){box(g,3,.6,1.3,c,0,.5,0);box(g,3,.9,.4,c,0,1.2,-.5);box(g,.4,.8,1.3,c,-1.4,.9,0);box(g,.4,.8,1.3,c,1.4,.9,0);if(a.st==="broken")g.rotation.z=.25}
   else if(K==="table"){box(g,2.4,.2,1.4,c,0,1.1,0);[[-1,.5],[1,.5],[-1,-.5],[1,-.5]].forEach(p=>box(g,.2,1.1,.2,c,p[0],.55,p[1]));if(a.st==="broken"){g.rotation.z=.3;g.position.y=-.1}}
   else if(K==="tent"){for(let i=0;i<5;i++)box(g,3.2-i*.6,.5,2.4-i*.4,c,0,.25+i*.5,0);box(g,.14,1,.14,0x333,0,3,0)}
   else if(K==="ac"){box(g,2.2,.8,.7,c,0,2.8,0);box(g,2,.1,.4,0x9aa3b5,0,2.35,.1);if(a.st==="leaking"){a.fx=(a.fx||[]).concat("drip");tf=fxOf(g,a,2.3)}}
   else if(K==="door"){box(g,1.4,2.8,.2,c,0,1.4,0);box(g,.14,.14,.3,0xffcb33,.45,1.3,.1);if(a.st==="broken")g.rotation.z=.2}
   else if(K==="carpet"){box(g,3.4,.08,2.2,c,0,.05,0);box(g,3,.1,.18,0xffd94a,0,.07,.7);box(g,3,.1,.18,0xffd94a,0,.07,-.7);if(a.st==="spill")box(g,1.2,.1,.9,0x4a2a14,.4,.1,0)}
   else if(K==="cup"){box(g,.6,.7,.6,c,0,.35,0);if(a.st==="spill"){g.rotation.z=1.4;box(g,1.4,.04,1,0x3a86ff,.6,.03,0)}}
   else if(K==="pot"){box(g,1.2,.9,1.2,c,0,.5,0);box(g,1.3,.12,1.3,0x333,0,1,0);box(g,.14,.14,.5,0x333,.9,.9,0)}
   else if(K==="fire_pit"){box(g,2,.3,1.4,c,0,.15,0);a.fx=(a.fx||[]).concat("fire");tf=fxOf(g,a,.5)}
   else if(K==="tree"){box(g,.5,2.4,.5,c,0,1.2,0);box(g,2,1.2,2,0x2f8f3a,0,2.8,0);box(g,1.3,1,1.3,0x3da84a,0,3.6,0)}
   else{box(g,1.1,1.5,1.1,c,0,.75,0);box(g,1.14,.12,1.14,0x222,0,.4,0);box(g,1.14,.12,1.14,0x222,0,1.1,0);if(a.st==="leaking"){a.fx=(a.fx||[]).concat("drip");tf=fxOf(g,a,1.4)}}
   if(a.st==="burning"){a.fx=(a.fx||[]).concat("fire","smoke");tf=fxOf(g,a,1.1)}
   g.scale.setScalar(a.s);return{g,upd:t=>{if(a.st==="burning")g.position.y=Math.sin(t*20)*.02;tf(t)}}};
  const terrain=a=>{const g=grp(),K=a.k,c=col(a,{sand:0xd9b872,asphalt:0x3a3a46,water:0x3a86ff,grass:0x3da84a,carpet_floor:0xb3262e}[K]);box(g,9,.06,5,c,0,.04,0);
   if(K==="sand"&&a.st==="dunes")[[-3,1.6,.7],[0,1.2,1.1],[3.2,2,.6],[-1.5,-1.5,.5]].forEach(d=>{box(g,2.6,d[2],1.8,0xe2c382,d[0],d[2]/2,d[1]);box(g,1.5,d[2]*.6,1.1,0xedd59a,d[0],d[2]+.1,d[1])});
   if(K==="asphalt"){for(let i=0;i<5;i++)box(g,.9,.02,.2,0xf1ece0,-3.6+i*1.8,.08,0)}
   if(a.st==="puddle"||K==="water")[[0,0,2.8,1.8],[1.6,.8,1.4,1]].forEach(p=>box(g,p[2],.05,p[3],0x3a86ff,p[0],.09,p[1]));g.scale.setScalar(a.s);return{g,upd:()=>{}}};
  const custom=a=>{const g=grp();a.parts.forEach(p=>box(g,p.s[0],p.s[1],p.s[2],parseInt(p.c.slice(1),16),p.p[0],p.p[1],p.p[2]));g.scale.setScalar(a.s);const tf=fxOf(g,a,2);
   return{g,upd:t=>{if(a.anim==="bob")g.position.y=Math.abs(Math.sin(t*3))*.3;else if(a.anim==="spin")g.rotation.y=t*2;else if(a.anim==="shake")g.position.x=a.x+Math.sin(t*30)*.06;tf(t)}}};
  const B={person,vehicle,animal,prop,terrain,custom};
  spec.actors.forEach(a=>{const o=B[a.t](a);o.g.position.x=a.x;o.g.position.z=a.z;if(a.t==="terrain")o.g.position.z=0;root.add(o.g);ups.push(o.upd)});
  return t=>ups.forEach(u=>u(t))}
};
