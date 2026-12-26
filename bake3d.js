"use strict";
/* ===== BAKE3D: the workshop where every 3D thing and person is put together =====
   A thing is drawn as dozens of small parts, each with its own colour; BAKING them makes one mesh out of all of them, so detail costs
   nothing on a phone (one draw instead of fifty). It also keeps what the film needs to know: the box of every part (what is where, for
   "nothing inside anything"), and which triangles belong to it (so a ray finds the real surface fast).
   · Bake        collects parts: B.bx box, rb rounded box, cy cylinder, sp ball, cp capsule, cn cone, to ring, la lathe, tu tube,
                 pr rounded cut-out, lo skin over ellipses. Each takes colour (or f(x,y,z)), place, turn and a variant:
                 "" matte · "s" shiny · "d" both sides · "e" its own light · "g" glass · "w" water · "t:wood:2" a texture, 2 tiles a metre
   · part        a baked piece of a thing on its own pivot (a lid, a wheel, a door), made once and kept
   · decal       a drawing on a thing (a screen, a label, a number plate), made once and kept
   · loft/mantle/tube/prof   the shapes; label: writing (the browser joins the Arabic letters)
   Loaded right after models3d.js; people3d.js and the kinds files are built with it. */
const BK3=(()=>{
const H=MD3.H,{GEO,grp,hex}=H,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,max=Math.max,min=Math.min;
let T=null;const need=()=>T||(T=MD3.T);
const cl=(v,a,b)=>v<a?a:v>b?b:v,ez=u=>u<=0?0:u>=1?1:u*u*(3-2*u),mix=(a,b,k)=>a+(b-a)*k;
const mixC=(a,b,k)=>{a=hex(a);b=hex(b);const f=s=>Math.round(mix(a>>s&255,b>>s&255,k));return f(16)<<16|f(8)<<8|f(0)};
/* a colour that changes with height, from a at y0 to b at y1 */
const gy=(a,b,y0,y1)=>(x,y)=>mixC(a,b,cl((y-y0)/(y1-y0),0,1));
/* ---------- materials for baked parts ---------- */
const VM={},OM={},LC={};
const lc=h=>LC[h]||(LC[h]=(()=>{const c=new T.Color(hex(h));return[c.r,c.g,c.b]})());
const glow=(m,k,key)=>{m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*"+k+";")};m.customProgramCacheKey=()=>key};
/* people (they keep a little light of their own: a face turned from the sun, or in a power cut, is still a face) */
function vmat(v){need();if(!VM[v]){const m=v==="e"?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):MD3.std({color:0xffffff,vertexColors:true,roughness:/s/.test(v)?.2:.8});if(/d/.test(v))m.side=T.DoubleSide;if(v!=="e")glow(m,".11","ppl");m.userData.keep=1;VM[v]=m}return VM[v]}
/* things ("i": the side walls and the ceiling of a room stand in the shade of the sun, so they get light of their own; a power cut takes it away) */
const IN={value:.36};
function omat(v){need();if(OM[v])return OM[v];const tx=v.startsWith("t:")?v.split(":")[1]:null;let m;
 if(v==="e")m=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 else if(v==="g")m=MD3.std({color:0xffffff,vertexColors:true,roughness:.1,transparent:true,opacity:.42,depthWrite:false});
 else if(v==="w")m=MD3.std({color:0xffffff,vertexColors:true,roughness:.1,transparent:true,opacity:.82});
 else m=MD3.std(Object.assign({color:0xffffff,vertexColors:true,roughness:!tx&&/s/.test(v)?.2:.8},tx?{map:MD3.tex(tx)}:{}));
 if(!tx&&/d/.test(v))m.side=T.DoubleSide;if(v==="i"){m.onBeforeCompile=q=>{q.uniforms.uIn=IN;q.fragmentShader="uniform float uIn;\n"+q.fragmentShader.replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\n totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.08,.93,.74)*uIn;")};m.customProgramCacheKey=()=>"objIn"}else if(v!=="e")glow(m,".045","obj");m.userData.keep=1;return OM[v]=m}
/* ---------- the baker ---------- */
let bM,bN,bQ,bE,bP,bS,bV;
class Bake{
 constructor(){need();this.v={};if(!bM){bM=new T.Matrix4();bN=new T.Matrix3();bQ=new T.Quaternion();bE=new T.Euler();bP=new T.Vector3();bS=new T.Vector3();bV=new T.Vector3()}}
 /* g: any geometry; c: a colour, or a function of the finished point (x,y,z) */
 add(g,c,p,r,s,v){v=v||"";let us=0;if(v[0]==="t"){const q=v.split(":");us=+q[2]||1;v="t:"+q[1]}
  const B=this.v[v]||(this.v[v]={p:[],n:[],c:[],i:[],u:us?[]:null,b:[]});bE.set(r?r[0]||0:0,r?r[1]||0:0,r?r[2]||0:0,r&&r[3]||"XYZ");bQ.setFromEuler(bE);bP.set(p?p[0]||0:0,p?p[1]||0:0,p?p[2]||0:0);
  if(s==null)bS.set(1,1,1);else if(typeof s==="number")bS.set(s,s,s);else bS.set(s[0],s[1],s[2]);bM.compose(bP,bQ,bS);bN.getNormalMatrix(bM);
  const a=g.attributes.position,n=g.attributes.normal,o=B.p.length/3,fn=typeof c==="function"?c:null,k=fn?null:lc(c),flip=bM.determinant()<0,q0=B.i.length,b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];
  for(let i=0;i<a.count;i++){bV.fromBufferAttribute(a,i).applyMatrix4(bM);const x=bV.x,y=bV.y,z=bV.z;B.p.push(x,y,z);if(x<b[0])b[0]=x;if(x>b[1])b[1]=x;if(y<b[2])b[2]=y;if(y>b[3])b[3]=y;if(z<b[4])b[4]=z;if(z>b[5])b[5]=z;
   const q=k||lc(fn(x,y,z));B.c.push(q[0],q[1],q[2]);bV.fromBufferAttribute(n,i).applyMatrix3(bN).normalize();B.n.push(bV.x,bV.y,bV.z);
   if(us){const ax=abs(bV.x),ay=abs(bV.y),az=abs(bV.z);if(ay>=ax&&ay>=az)B.u.push(x*us,z*us);else if(ax>az)B.u.push(z*us,y*us);else B.u.push(x*us,y*us)}}   // (textures are laid on from the side each face looks to: the same grain everywhere)
  const I=g.index,m=I?I.count:a.count,at=i=>o+(I?I.getX(i):i);for(let i=0;i<m;i+=3)flip?B.i.push(at(i),at(i+2),at(i+1)):B.i.push(at(i),at(i+1),at(i+2));
  b.push(q0,B.i.length);B.b.push(b);return this}
 bx(w,h,d,c,p,r,v){return this.add(GEO.box(w,h,d),c,p,r,null,v)}
 rb(w,h,d,q,c,p,r,v){return this.add(rbox(w,h,d,q),c,p,r,null,v)}
 cy(a,b,h,c,p,r,v,n){return this.add(GEO.cyl(a,b,h,n||12),c,p,r,null,v)}
 sp(q,c,p,s,v,r){return this.add(GEO.sph(1,q>.2?18:q>.07?12:8,q>.2?12:q>.07?8:6),c,p,r,s?[q*s[0],q*s[1],q*s[2]]:q,v)}
 cp(q,l,c,p,r,v){return this.add(cap(q,l),c,p,r,null,v)}
 cn(q,h,c,p,r,v,n){return this.add(GEO.cone(q,h,n||12),c,p,r,null,v)}
 to(R,q,c,p,r,arc,v,s){return this.add(GEO.tor(R,q,arc,6,18),c,p,r,s,v)}
 la(pts,c,p,v,n,r,s){return this.add(GEO.lathe(pts,n||20),c,p,r,s,v)}
 tu(pts,q,c,p,r,v,n,m){return this.add(tube(pts,q,n,m),c,p,r,null,v)}
 pr(pts,d,b,c,p,r,v,o){return this.add(prof(pts,d,b,o),c,p,r,null,v)}
 lu(seed,k,c,p,s,r,v,smooth){return this.add(lump(seed,k,smooth),c,p,r,s,v)}
 lf(l,w,b,c,p,r,v){return this.add(leaf(l,w,b),c,p,r,null,v||"d")}
 sh(w,h,n,d,k,c,p,r,v){return this.add(sheet(w,h,n,d,k),c,p,r,null,v||"d")}
 lo(rings,seg,c,o,p,r,v){const g=loft(rings,seg,o);this.add(g,c,p,r,null,v);if(!this.loose)g.dispose();return this}
 geos(){const out={};for(const v in this.v){const B=this.v[v],g=new T.BufferGeometry(),A=(k,n,a)=>g.setAttribute(k,new T.Float32BufferAttribute(a,n));A("position",3,B.p);A("normal",3,B.n);A("color",3,B.c);if(B.u)A("uv",2,B.u);g.setIndex(B.i);g.computeBoundingBox();g.computeBoundingSphere();const U=g.userData;U.keep=1;U.rg=B.b;U.pb=prune(B.b);out[v]=g}return out}}
/* the boxes that matter: a part wholly inside another one's box tells nothing new */
function prune(L){const S=L.slice().sort((a,b)=>(b[1]-b[0])*(b[3]-b[2])*(b[5]-b[4])-(a[1]-a[0])*(a[3]-a[2])*(a[5]-a[4])),o=[];
 for(const q of S)if(!o.some(b=>q[0]>=b[0]-.004&&q[1]<=b[1]+.004&&q[2]>=b[2]-.004&&q[3]<=b[3]+.004&&q[4]>=b[4]-.004&&q[5]<=b[5]+.004))o.push(q.slice(0,6));return o}
/* the same parts, each left a mesh of its own (a thing about to fly to pieces) */
class Loose extends Bake{constructor(q){super();this.q=q;this.loose=1}
 add(g,c,p,r,s,v){v=v||"";if(typeof c==="function"){const q=p||[0,0,0];c=c(q[0]||0,q[1]||0,q[2]||0)}const m=H.add(this.q,g,c,v[0]==="t"?v.split(":").slice(0,2).join(":"):v==="d"||v==="ds"?"":v,p,null,s);if(r)m.rotation.set(r[0]||0,r[1]||0,r[2]||0,r[3]||"XYZ");return this}}
/* a ray against a baked mesh: only the parts whose box it crosses */
let rI,rR,rA,rB,rC,rP,rX;
function rayParts(rc,out){const g=this.geometry,L=g.userData.rg;if(!L||!this.material)return;if(!rI){rI=new T.Matrix4();rR=new T.Ray();rA=new T.Vector3();rB=new T.Vector3();rC=new T.Vector3();rP=new T.Vector3();rX=new T.Box3()}
 rI.copy(this.matrixWorld).invert();rR.copy(rc.ray).applyMatrix4(rI);const P=g.attributes.position,I=g.index,cull=this.material.side!==T.DoubleSide;
 for(const q of L){rX.min.set(q[0]-1e-4,q[2]-1e-4,q[4]-1e-4);rX.max.set(q[1]+1e-4,q[3]+1e-4,q[5]+1e-4);if(!rR.intersectsBox(rX))continue;
  for(let i=q[6];i<q[7];i+=3){rA.fromBufferAttribute(P,I.getX(i));rB.fromBufferAttribute(P,I.getX(i+1));rC.fromBufferAttribute(P,I.getX(i+2));if(!rR.intersectTriangle(rA,rB,rC,cull,rP))continue;
   const p=rP.clone().applyMatrix4(this.matrixWorld),d=rc.ray.origin.distanceTo(p);if(d<rc.near||d>rc.far)continue;out.push({distance:d,point:p,object:this})}}}
/* ---------- a piece of a thing ---------- */
let RAW=false,CUR="";const PG={};
/* a kind's builder: what it bakes is remembered under its name and colour */
const kind=(k,f)=>(h,o)=>{o=o||{};const keep=CUR;CUR=k+"|"+(o.c==null?"":o.c);try{return f(h,o)}finally{CUR=keep}};
function part(par,name,f,p,r){need();const q=grp(par);if(p)q.position.set(p[0],p[1],p[2]);if(r)q.rotation.set(r[0]||0,r[1]||0,r[2]||0);
 if(RAW){f(new Loose(q));return q}
 const k=CUR+"|"+name;let G=PG[k];if(!G){const B=new Bake();f(B);G=PG[k]=B.geos()}
 for(const v in G){const m=new T.Mesh(G[v],omat(v)),see=v==="g"||v==="e";m.castShadow=!see&&v!=="w";m.receiveShadow=!see;m.raycast=rayParts;q.add(m)}return q}
/* two versions of a piece, one lit and one not: returns f(on) */
const lit=(par,name,on,off,p,r)=>{const a=part(par,name+"1",on,p,r),b=part(par,name+"0",off,p,r),f=k=>{a.visible=!!k;b.visible=!k};f(0);f.on=a;f.off=b;return f};
/* build it in loose pieces (for "exploded") */
const raw=f=>{const k=RAW;RAW=true;try{return f()}finally{RAW=k}};
/* a drawing on a thing: draw(x, w, h) on a canvas of px dots a metre · o.e: it glows · o.a: see-through where nothing is drawn */
const DC={};
function decal(par,name,w,h,draw,p,r,o){need();o=o||{};const k=(o.key||CUR)+"|"+name;let M=DC[k];if(!M){const px=o.px||110,c=document.createElement("canvas");c.width=max(8,Math.round(w*px));c.height=max(8,Math.round(h*px));const x=c.getContext("2d");draw(x,c.width,c.height);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;M=o.e?new T.MeshBasicMaterial({map:t,toneMapped:false,transparent:!!o.a,alphaTest:o.a?.4:0}):MD3.std({color:0xffffff,map:t,transparent:!!o.a,alphaTest:o.a?.4:0});if(!o.e)glow(M,".06","dcl");M.userData.keep=1;DC[k]=M}
 const q=new T.Mesh(GEO.plane(w,h),M);if(p)q.position.set(p[0],p[1],p[2]);if(r)q.rotation.set(r[0]||0,r[1]||0,r[2]||0);q.receiveShadow=!o.e;q.castShadow=false;q.userData.nb=1;par.add(q);return q}
/* a screen: draw(x, w, h) is what it shows; returns power(on) (dark glass when off) */
const scr=(par,name,w,h,draw,p,r,o)=>{const a=decal(par,name,w,h,draw,p,r,Object.assign({e:1,px:170},o||{})),b=decal(par,name+"off",w,h,(x,W,Q)=>{const q=x.createLinearGradient(0,0,W,Q);q.addColorStop(0,"#39436a");q.addColorStop(.5,"#20253d");q.addColorStop(1,"#171a2c");x.fillStyle=q;x.fillRect(0,0,W,Q);x.fillStyle="rgba(170,190,240,.25)";x.beginPath();x.moveTo(W*.12,0);x.lineTo(W*.4,0);x.lineTo(W*.05,Q);x.lineTo(-W*.23,Q);x.fill()},p,r,Object.assign({},o||{},{px:60,e:0}));b.visible=false;const f=k=>{a.visible=!!k;b.visible=!k};f.on=a;return f};
/* what is written on the sets and the things, in English. It is kept here and not in the game's shared dictionary: words this short ("STOP", "OFF")
   would turn up in the middle of its sentences there */
const SIGN={"عائلة فزعة":"THE FAZ3AH FAMILY","مواقف السيارات":"PARKING","حط بطاقتك":"INSERT CARD","مهرجان":"FESTIVAL","فزعة":"FAZ3AH","هدايا للكل":"GIFTS FOR ALL","مول الفزعة":"FAZ3AH MALL","سينما فزعة":"FAZ3AH CINEMA","المطاعم فوق":"FOOD UPSTAIRS","عودة القطو":"THE CAT RETURNS","فزعة ٢":"FAZ3AH 2","مبروك":"CONGRATS","يا هلا":"YA HALA","ومرحبا":"& WELCOME","كهرباء وسباكة":"SPARKS & PIPES","بنشر ٢٤ ساعة":"TIRES 24/7","مخبز التميس":"TAMEES BAKERY","بقالة السعادة":"HAPPY MART",
 "حلاق فزعة":"FAZ3AH CUTS","جوالات الذوق":"COOL PHONES","شاورما الزاوية":"CORNER SHAWARMA","صيدلية الشفاء":"GET WELL RX","قهوة الحارة":"HOOD COFFEE","مهام اليوم":"TO DO","فزعة قبل القهوة":"Rescue, then coffee",
 "قهوة بعد الفزعة":"Coffee, then rescue","اجتماع عن الاجتماع":"Meeting about the meeting","شركة فزعة":"FAZ3AH INC.","خطة الفزعة":"THE PLAN","١- نفزع":"1. Show up","٢- نضبطها":"2. Fix it","٣- نتقهوى":"3. Coffee",
 "موظف الشهر":"EMPLOYEE OF THE MONTH","أبو سند":"Abu Sanad","ليلة العمر":"BEST NIGHT EVER","ثياب الفخامة":"FANCY THOBES","عطور العود":"OUD PERFUMES","عالم الجوالات":"PHONE WORLD","ألعاب المرح":"FUN TOYS",
 "قهوة الكيف":"GOOD MOOD CAFE","قهوة ٥":"COFFEE 5","كرك ٣":"KARAK 3","حلى ٩":"CAKE 9","تخفيضات":"SALE","خصم":"OFF","اليوم بس":"TODAY ONLY","السلامة أول":"SAFETY FIRST","البس الكمامة":"Wear your mask",
 "لا تلمس السلك":"Don't touch the wire","اسأل أبو ناصر":"Ask Abu Nasser","تصليح كل شيء":"WE FIX EVERYTHING","ورشة أبو ناصر":"ABU NASSER'S GARAGE","تقويم":"CALENDAR","أكل الأسبوع":"THIS WEEK'S MENU","السبت: كبسة":"Sat: kabsa",
 "الأحد: كبسة":"Sun: kabsa","الاثنين: مندي":"Mon: mandi","الثلاثاء: كبسة":"Tue: kabsa","لا تاكل":"HANDS OFF","الحلى!":"THE CAKE!","قوانين الفصل":"CLASS RULES","ارفع يدك":"Raise your hand","لا تنام بالحصة":"No napping",
 "افزع لزميلك":"Help a classmate","نجوم الفصل":"STAR STUDENTS","درس اليوم: الفزعة":"Today: how to rescue","أ ب ت ث ج":"A B C D E","أ":"A","ب":"B","ت":"C","ث":"D","ج":"E","ح":"F","كوكبنا":"OUR PLANET","سوق الفزعة مول":"FAZ3AH MALL",
 "ح ص ب":"H S B","٧٣٥١ ح ك م":"7351 HKM","٩٩٩ ش ر ط":"999 SRT","شرطة":"POLICE","٤٤٠ ر م ل":"440 RML","٢٠٣٠ د د س":"2030 DDS","٧ · وسط البلد":"7 · DOWNTOWN","حافلة المدينة":"CITY BUS","٥٥٠ ب ا ص":"550 BUS","٨٠٨ و ي ت":"808 WYT",
 "قف":"STOP","صرف":"SEWER","كرك":"KARAK","بريالين":"2 RIYALS","موقف الحافلات":"BUS STOP","فزعة ٢ - ٢ النشامى":"FAZ3AH 2 - 2 CHAMPS","مباشر":"LIVE","❄ برّاد":"❄ FRIDGE","ألعاب":"TOYS","ألعاب نارية":"FIREWORKS",
 "دي جي فزعة":"DJ FAZ3AH","أم العيال":"Wifey","وينك؟؟":"where r u??","بالطريق":"omw","من ساعة!!":"an hour ago!!","زحمة":"traffic","كذاب 😤":"LIAR 😤","الميزانية":"BUDGET","جاهزة":"READY","مستعجل":"URGENT","عطلان":"BROKEN",
 "صراف":"ATM","مغلق":"CLOSED","بلعت بطاقتك!":"I ATE YOUR CARD!","إلى: الكل (٣١٢)":"To: EVERYONE (312)","تم الإرسال ✓":"Sent ✓","فاتورة":"BILL","٩٩٩٬٩٩٩":"999,999","ريال!!":"RIYALS!!","١٪":"1%","١ ⇅ ٢":"1 ⇅ 2","صرّاف":"ATM","اختر المبلغ":"PICK AMOUNT","الكاشير":"CASHIER","المجموع":"TOTAL","عروض":"DEALS","عروض نهاية الشهر":"MONTH-END DEALS","الملف مو موجود!":"FILE NOT FOUND!","الدور الأول":"FLOOR 1","ف":"F","نظافة":"TRASH",
 "٢٠ فولت":"20 VOLT","عدة":"TOOLS","العدّة":"TOOLS","خطر":"DANGER","قابل للكسر":"FRAGILE","بنك الفزعة":"FAZ3AH BANK","أبو سعد":"Abu Saad","دليل":"RESCUE","الفزعة":"GUIDE","ش":"S","ق":"Q","غ":"G","أمن":"SECURITY","الدفاع المدني":"FIRE DEPT","٩٩٨ د م ن":"998 FIRE","٩٩٨":"998","٩٩٧":"997","إسعاف":"AMBULANCE","٩٩٧ س ع ف":"997 EMS","سطحة فزعة":"FAZ3AH TOWING","١١٢ و ن ش":"112 TOW","فزعة للرافعات":"FAZ3AH CRANES","شيول فزعة":"FAZ3AH DIGGERS","إنقاذ":"RESCUE","فزعة وصلت!":"FAZ3AH IS HERE!","تاكسي":"TAXI","المطلوب":"WANTED","جدار":"WALL","تنبيه: فزعة شغّالة!":"CAUTION: FAZ3AH AT WORK!","٩:٤١":"9:41",
 "ديوانية أبو سعود":"ABU SAUD'S PLACE","يا هلا ومرحبا":"COME ON IN","الرياض":"RIYADH","الدمام":"DAMMAM","النشامى ٣ - ٢":"CHAMPS 3 - 2","حافلات":"BUS","لا يفوتك":"DON'T MISS","الباص!":"THE BUS!","مكتبة الحي":"HOOD BOOKS","عصيرات الفزعة":"FAZ3AH JUICE","برج المدينة":"CITY TOWER","مغسلة الثياب":"THOBE LAUNDRY","بوفية ٢٤ ساعة":"24H SNACKS","دولار":"USD","لا تقدر بثمن":"PRICELESS","قرارات الاجتماع":"MEETING NOTES","نجتمع مرة ثانية":"Meet again","القهوة أولاً":"Coffee first","الفزعة للجميع":"Help everyone","ندرس الموضوع":"Study it","نأجل الموضوع":"Delay it","ننسى الموضوع":"Forget it","أفكار":"IDEAS","قهوة":"COFFEE","غداء":"LUNCH","نوم":"NAP","الوقت":"TIME IS","من ذهب":"MONEY","دليل المبنى":"DIRECTORY","المدير":"BOSS","الموظفين":"STAFF","القهوة":"COFFEE","النوم":"NAPS","١٢ ▲":"12 ▲","قائمة القهوة":"COFFEE MENU","سعودية":"Saudi","تركية":"Turkish","موية":"Water","استراحة ٥ دقايق":"5 MIN BREAK","اغسل":"WASH","كوبك!":"YOUR CUP!","بالعافية يا ضيوفنا":"DIG IN, EVERYBODY","البوفيه":"BUFFET","مندي":"Mandi","جريش":"Jareesh","مرقوق":"Marqooq","كنافة":"Kunafa","حفلة الفزعة":"FAZ3AH PARTY","سوق الفزعة":"FAZ3AH MARKET","ألبان":"DAIRY","خضار":"VEGGIES","معلبات":"CANS","حلويات":"SWEETS","٥٠٪":"50%","كنافة وبس":"JUST KUNAFA","كان هنا باب":"A DOOR WAS HERE","سكر المحبس":"Shut the valve","خطر · كهرباء":"DANGER · POWER","البيت: بعيد":"HOME: FAR","الفزعة: قريبة":"HELP: CLOSE","دور الصحون":"DISH DUTY","السبت: أنت":"Sat: you","الأحد: أنت":"Sun: you","الاثنين: أنت":"Mon: you","بعده: أنت":"After: you","صحنك؟":"YOUR PLATE?","غسّله أنت!":"WASH IT!","كلوا":"EAT","من طيبات":"THE GOOD STUFF"},sg=s=>typeof I18N!=="undefined"&&I18N.en()?(SIGN[s]||s).replace("٪","%"):s;
/* writing in a drawing, as big as fits */
function write(x,s,cx,cy,w,h,col,o){o=o||{};s=sg(s);let z=Math.floor(h);x.direction=/[\u0600-\u06ff]/.test(s)?"rtl":"ltr";x.textAlign="center";x.textBaseline="middle";const f=()=>x.font=(o.b||"900")+" "+z+"px "+(o.f||"sans-serif");f();while(z>6&&x.measureText(s).width>w){z--;f()}if(o.o){x.lineWidth=max(2,z*.16);x.strokeStyle=o.o;x.lineJoin="round";x.strokeText(s,cx,cy+z*.04)}x.fillStyle=col;x.fillText(s,cx,cy+z*.04)}
/* writing on a thing (a patch, a shirt number) */
const LB={};
function label(par,s,w,h,bg,fg,p,r){need();s=sg(s);const k=[s,bg,fg,w/h].join("|");if(!LB[k]){const c=document.createElement("canvas");c.width=128;c.height=max(16,Math.round(128*h/w));const x=c.getContext("2d");if(bg){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height)}x.fillStyle=fg;x.textAlign="center";x.textBaseline="middle";let z=c.height*.8;x.font="900 "+z+"px sans-serif";while(z>8&&x.measureText(s).width>116){z-=2;x.font="900 "+z+"px sans-serif"}x.fillText(s,64,c.height*.54);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=MD3.std({color:0xffffff,map:t,transparent:!bg,alphaTest:bg?0:.4});m.userData.keep=1;LB[k]=m}
 const q=new T.Mesh(GEO.plane(w,h),LB[k]);q.position.set(p[0],p[1],p[2]);if(r)q.rotation.set(r[0],r[1],r[2]);q.receiveShadow=true;par.add(q);return q}
/* ---------- shapes ---------- */
const GS={};
/* a rounded cut-out: an outline [x,y,corner radius?] (or an arc ["a",cx,cy,r,from,to,clockwise]) d thick with edges rounded by b.
   o.taper [y0,y1,k]: k narrower at y1 than at y0 · o.nose [x0,x1,k]: k narrower at |x|=x1 than at x0 · o.hole: outlines cut out of it */
function prof(pts,d,b,o){need();o=o||{};b=b||0;const k=JSON.stringify([pts,d,b,o]);if(GS[k])return GS[k];
 // (next to an arc, a corner looks at the arc's nearer end)
 const at=(p,k)=>p[0]==="a"?[p[1]+cos(p[k?5:4])*p[3],p[2]+sin(p[k?5:4])*p[3]]:p;
 const draw=(s,L)=>{const n=L.length,P=i=>at(L[(i+n)%n],0),Q0=i=>at(L[(i+n)%n],1);L.forEach((p,i)=>{if(p[0]==="a"){s.absarc(p[1],p[2],p[3],p[4],p[5],!!p[6]);return}const r=p[2]||0,to=(x,y)=>i?s.lineTo(x,y):s.moveTo(x,y);
   if(!r){to(p[0],p[1]);return}const A=Q0(i-1),C=P(i+1),e=(Q,R)=>{const dx=Q[0]-p[0],dy=Q[1]-p[1],l=hyp(dx,dy)||1,m=min(R,l*.49);return[p[0]+dx/l*m,p[1]+dy/l*m]},u=e(A,r),v=e(C,r);to(u[0],u[1]);s.quadraticCurveTo(p[0],p[1],v[0],v[1])});return s};
 const s=draw(new T.Shape(),pts);(o.hole||[]).forEach(h=>s.holes.push(draw(new T.Path(),h)));b=min(b,d*.49);
 const g=new T.ExtrudeGeometry(s,{depth:max(.001,d-2*b),bevelEnabled:b>0,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:2,curveSegments:o.seg||6});g.translate(0,0,-(d-2*b)/2);
 if(o.taper||o.nose){const q=g.attributes.position;for(let i=0;i<q.count;i++){let z=q.getZ(i);if(o.taper)z*=1-o.taper[2]*cl((q.getY(i)-o.taper[0])/(o.taper[1]-o.taper[0]),0,1);if(o.nose){const u=cl((abs(q.getX(i))-o.nose[0])/(o.nose[1]-o.nose[0]),0,1);z*=1-o.nose[2]*u*u}q.setZ(i,z)}}
 g.computeVertexNormals();g.userData.keep=1;return GS[k]=g}
/* a box with round edges: a cube cut three (or five) times each way, its rim laid on the round: 108 triangles (or 300) */
function rbox(w,h,d,r){need();r=min(r,w*.499,h*.499,d*.499);const n=r>.13?2:1,k="b"+[w,h,d,r];if(GS[k])return GS[k];const P=[],N=[],I=[],S=[w/2,h/2,d/2],m=2*n+2,
  // along one side: round, flat, round
  U=(L,i)=>i<=n?-L+r-r*Math.tan((n-i)/n*PI/4):L-r+r*Math.tan((i-n-1)/n*PI/4);
 for(let ax=0;ax<3;ax++)for(const sg of[1,-1]){const u=(ax+1)%3,v=(ax+2)%3,o=P.length/3;for(let i=0;i<m;i++)for(let j=0;j<m;j++){const q=[0,0,0],e=[0,0,0];q[ax]=sg*S[ax];q[u]=U(S[u],i);q[v]=U(S[v],j);
   let l=0;for(let a=0;a<3;a++){const c=cl(q[a],-S[a]+r,S[a]-r);e[a]=q[a]-c;q[a]=c;l+=e[a]*e[a]}l=Math.sqrt(l)||1;for(let a=0;a<3;a++){e[a]/=l;q[a]+=e[a]*r}P.push(...q);N.push(...e)}
  for(let i=0;i<m-1;i++)for(let j=0;j<m-1;j++){const a=o+i*m+j,b=a+m,c=a+1,f=b+1;sg>0?I.push(a,b,c,b,f,c):I.push(a,c,b,b,c,f)}}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("normal",new T.Float32BufferAttribute(N,3));g.setIndex(I);g.userData.keep=1;return GS[k]=g}
/* a lump (a stone, a clump of leaves): a ball of 80 facets, each corner pushed in or out by its own share (k), sharp or smooth */
function lump(seed,k,smooth){need();const n="m"+[seed,k,smooth?1:0];if(GS[n])return GS[n];const g=new T.IcosahedronGeometry(1,1),a=g.attributes.position,no=[];
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),h=sin(x*12.9+y*78.2+z*37.7+seed*4.1)*43758.5,q=1+((h-Math.floor(h))-.5)*2*k;a.setXYZ(i,x*q,y*q,z*q);no.push(x,y,z)}
 if(smooth)g.setAttribute("normal",new T.Float32BufferAttribute(no,3));else g.computeVertexNormals();g.userData.keep=1;return GS[n]=g}
/* a capsule, with as many sides as its thickness needs */
const cap=(r,l)=>{need();const k="q"+r+","+l;if(GS[k])return GS[k];const n=r<.05?[2,6]:r<.12?[3,9]:[4,14],g=new T.CapsuleGeometry(r,l,n[0],n[1]);g.userData.keep=1;return GS[k]=g};
/* a leaf (a petal, a feather): l long along +x, w wide, bent down by b at its tip, folded along the middle */
function leaf(l,w,b){need();const n="f"+[l,w,b];if(GS[n])return GS[n];const P=[],I=[],m=6;for(let i=0;i<=m;i++){const u=i/m,x=l*u*(1-.15*abs(b)*u),y=-b*l*u*u,q=w/2*sin(PI*Math.pow(u,.72))*(1-.12*u)+(i===m?0:.004);P.push(x,y,0,x,y+q*.34,q,x,y+q*.34,-q)}
 for(let i=0;i<m;i++){const a=i*3,c=a+3;I.push(a,a+1,c,a+1,c+1,c,a,c,a+2,a+2,c,c+2)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.userData.keep=1;return GS[n]=g}
/* a sheet hanging in folds: w wide, h high, n folds d deep, gathered to the share k of its width at the height u (0 top, 1 bottom) */
function sheet(w,h,n,d,k){need();const q="h"+[w,h,n,d,k];if(GS[q])return GS[q];const P=[],I=[],N=n*6,M=k?8:1,z=u=>k?1-(1-k)*Math.pow(sin(PI*min(1,u*1.25)*.5+(u>.6?(u-.6)*.9:0)),2):1;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const v=i/N,u=j/M;P.push(-w/2+w*v*z(u),-h*u,d*sin(v*n*2*PI)*(.55+.45*u)/(k?.6+.4*z(u):1))}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.userData.keep=1;return GS[q]=g}
/* a pipe, a handle, a cable: round, r thick, through the points */
function tube(pts,r,n,m){need();const k="u"+JSON.stringify([pts,r,n,m]);if(GS[k])return GS[k];const closed=pts.closed,g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p[0],p[1],p[2]||0)),!!closed,"catmullrom",.5),n||max(6,pts.length*4),r,m||7,!!closed);g.userData.keep=1;return GS[k]=g}
const two=f=>{f(1);f(-1)};
/* a skin over a stack of ellipses: rings [y, rx, rz, cx, cz] from the bottom up (or from the top down), all round or from angle a0 to a1
   (0 = +x, π/2 = +z), with folds (fold(angle, u) pushes a point out by that share of its radius) and a hem that dips (dy) */
function loft(rings,seg,o){need();o=o||{};const a0=o.a0||0,a1=o.a1==null?a0+PI*2:o.a1,open=a1-a0<PI*2-1e-4,nc=open||o.uv?seg+1:seg,P=[],U=[],I=[],n=rings.length;
 rings.forEach((q,i)=>{const u=i/(n-1);for(let j=0;j<nc;j++){const a=a0+(a1-a0)*j/seg,k=1+(o.fold?o.fold(a,u):0);P.push((q[3]||0)+cos(a)*q[1]*k,q[0]+(o.dy?o.dy(a,u):0),(q[4]||0)+sin(a)*q[2]*k);if(o.uv)U.push(j/seg*o.uv[0],u*o.uv[1])}});
 const up=rings[n-1][0]>rings[0][0];for(let i=0;i<n-1;i++)for(let j=0;j<seg;j++){const a=i*nc+j,b=i*nc+(j+1)%nc,c=a+nc,d=b+nc;up?I.push(a,c,b,b,c,d):I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));if(o.uv)g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
/* cloth laid over the head and shoulders: columns [degrees from the front, [[radius, height], ...]] from the crown down, the same on both sides
   (one: only that column's side), smooth between the columns, from phi0 round the back to phi0 on the other side */
function mantle(tab,o){need();o=o||{};const edge=o.edge?w=>o.edge(w)*PI/180:()=>(o.phi0||0)*PI/180,nc=o.cols||40,nr=tab[0][1].length,P=[],U=[],I=[],D=tab.map(q=>q[0]*PI/180);
 const col=(f,sd)=>{const a=abs(f);let i=0;while(i<D.length-2&&D[i+1]<a)i++;const u=ez((a-D[i])/(D[i+1]-D[i])),A=tab[i][1],B=tab[i+1][1];return A.map((q,k)=>{let r=mix(q[0],B[k][0],u),y=mix(q[1],B[k][1],u);if(o.mod){const m=o.mod(sd,a,k/(nr-1),r,y);r=m[0];y=m[1]}return[r,y]})};
 for(let j=0;j<=nc;j++)for(let k=0;k<nr;k++){const w=k/(nr-1),f0=edge(w),f=mix(f0,2*PI-f0,j/nc),g=f>PI?f-2*PI:f,C=col(g,g>=0?1:-1),fo=(o.fold||0)*w*(.5+.5*cos((o.nf||11)*f+w*1.5)),r=C[k][0]*(1+fo);P.push(sin(g)*r*(o.sx||1),C[k][1],cos(g)*r*(o.sz||1)+(o.cz||0));U.push(j/nc*(o.uu||4),w*(o.vv||2))}
 for(let j=0;j<nc;j++)for(let k=0;k<nr-1;k++){const a=j*nr+k,b=a+1,c=a+nr,d=c+1;I.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("uv",new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
/* a dune: a sharp crest winding up from the front, one long slope the wind climbs, one steep side the sand slides down (1 wide each way, 1 high) */
const duneLine=seed=>{const q=seed*1.7;return v=>.2*sin(2.7*v+q)+.12*sin(5.1*v+q*2.3)*(1-v*v)+.08*v};
/* its colours: the side the sun is on, and the side in the shade */
const duneC=(seed,a,b)=>{const cr=duneLine(seed);return(x,y,z)=>{const s=x-cr(z)*(1-x*x-z*z);return mixC(a,b,cl(s*9+.5,0,1)*cl(y*5,.25,1))}};
function dune(seed){need();const k="d"+seed;if(GS[k])return GS[k];const N=34,M=22,P=[],I=[],q=seed*1.7,cr=duneLine(seed);
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=-1+2*i/N,b=-1+2*j/M,x=a*Math.sqrt(1-b*b/2),z=b*Math.sqrt(1-a*a/2),r=x*x+z*z,e=Math.pow(max(0,1-r),.85),s=x-cr(z)*(1-r),h=e*(s<0?1-.42*Math.pow(-s,1.5):max(.04,1-1.55*Math.pow(s,.85)));P.push(x,h+.03*sin(z*19+x*5+q)*e*(s<0?1:.2)-.015,z)}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;I.push(a,b,a+1,a+1,b,b+1)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();g.userData.keep=1;return GS[k]=g}
return{IN,lc,Bake,Loose,vmat,omat,part,lit,scr,lump,leaf,sheet,raw,kind,decal,write,label,prof,tube,rbox,loft,mantle,dune,duneC,mixC,gy,ez,mix,cl,two}})();
