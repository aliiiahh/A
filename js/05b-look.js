"use strict";
/* ===== CHARACTER LOOK DATA (v3): pictures, picture colours, frames (colour / shape / style), backgrounds, accessories,
   movements, effects, name colours + styles, titles ===== */
/* Indices never move (they travel in presence and older pages read them), so new items are appended. Developer exclusives are
   listed in LK.DEV per kind: only a player who unlocked developer mode can pick them (the studio shows them in its own
   developer menu, Prof.fix() resets them for anyone else), but everybody in the room SEES them on the developer. */
const LK=(()=>{
 const H="1d81b8fc3d84bd2b3543176ab950fa0d3717c70e3c2bc7f35057c31ce0aa968a",isDev=()=>ls("fz_dev")===H;
 /* extra palette letters for the new pictures */
 Object.assign(PAL,{a:"#2f3a5e",e:"#7ee0ff",f:"#ffd9a8",i:"#ff9bd2",j:"#1a1a2e",q:"#fff2a8",v:"#6a2fbf",x:"#00e676",z:"#b7ff3c",
  E:"#7fa36b",K:"#8a8fa3",L:"#ff4fa3",O:"#ff7f11",R:"#8b0f24",S:"#e6ebf5",T:"#1b3a6b"});
 /* ---- avatars (24x24 sprite strings: r rect, e ellipse, l line, t triangle, x erase) ---- */
 Object.assign(SPEC,{
  panda:"e5,6,3,3,k;e19,6,3,3,k;e12,13,9,8,w;e8,12,2,3,k;e16,12,2,3,k;r8,11,1,2,w;r15,11,1,2,w;e12,16,2,1,k;r11,18,2,1,k;e6,17,2,1,p;e18,17,2,1,p;e5,21,3,2,k;e19,21,3,2,k",
  lion:"e12,12,10,10,n;e5,4,3,3,n;e19,4,3,3,n;e12,13,7,7,y;r8,11,2,2,k;r14,11,2,2,k;e12,17,3,2,h;r11,14,2,2,N;r11,19,2,1,k;r2,11,2,3,N;r20,11,2,3,N",
  penguin:"e5,14,2,5,B;e19,14,2,5,B;e12,13,7,9,B;e12,15,5,7,w;e9,9,2,2,w;e15,9,2,2,w;r9,10,1,1,k;r14,10,1,1,k;t10,12,14,12,12,15,o;r7,21,4,2,o;r13,21,4,2,o",
  alien:"l9,6,7,2,G;l15,6,17,2,G;e7,2,2,2,y;e17,2,2,2,y;e12,12,8,9,g;e8,12,3,2,k;e16,12,3,2,k;r7,11,1,1,w;r15,11,1,1,w;r11,17,2,1,k;e12,16,1,1,G",
  ghost:"e12,11,8,9,l;r4,11,16,9,l;x7,18,3,3,k;x14,18,3,3,k;e9,10,2,3,k;e15,10,2,3,k;e12,15,2,2,k;r6,13,2,1,p;r16,13,2,1,p;r8,9,1,1,w;r14,9,1,1,w",
  ninja:"e12,12,9,9,k;r4,9,16,5,t;r8,10,2,2,w;r14,10,2,2,w;r9,11,1,1,k;r15,11,1,1,k;r3,6,18,2,r;r20,7,3,2,r;r21,9,2,2,r;r11,6,2,2,y",
  owl:"t4,3,10,7,4,10,n;t20,3,14,7,20,10,n;e12,13,9,9,n;e12,17,5,4,t;e8,11,3,3,y;e16,11,3,3,y;r8,10,2,2,k;r15,10,2,2,k;t11,13,13,13,12,16,o;r8,21,3,2,o;r13,21,3,2,o",
  frog:"e12,15,10,7,g;e7,7,4,4,g;e17,7,4,4,g;e7,7,2,2,w;e17,7,2,2,w;r7,7,2,2,k;r16,7,2,2,k;l5,16,12,19,G;l12,19,19,16,G;e5,16,2,1,p;e19,16,2,1,p;r10,12,1,1,G;r13,12,1,1,G",
  saqr:"e6,15,4,7,N;e18,15,4,7,N;e12,14,8,9,n;e12,17,5,6,h;r10,15,1,3,n;r13,15,1,3,n;r11,19,1,2,n;r12,19,1,2,n;e12,9,6,6,N;e12,10,4,4,h;r8,8,3,3,y;r13,8,3,3,y;r9,9,1,1,k;r14,9,1,1,k;t10,11,14,11,12,15,y;r8,21,3,2,y;r13,21,3,2,y",
  rajjal:"r3,10,4,11,w;r17,10,4,11,w;e12,13,6,7,f;e12,8,9,6,w;r4,6,16,2,k;r5,8,14,1,k;r8,12,2,2,k;r14,12,2,2,k;r10,16,5,1,k;r11,19,2,1,N;l6,9,18,9,r;e8,10,1,1,r;e16,10,1,1,r",
  /* ---- developer exclusives ---- */
  dev_robot:"r11,2,2,4,s;e12,2,2,2,r;r2,10,2,6,d;r20,10,2,6,d;r4,6,16,13,s;r4,6,16,2,w;r6,10,12,5,k;r8,11,3,3,c;r14,11,3,3,c;r8,11,1,1,w;r14,11,1,1,w;r9,17,6,1,d;r9,18,1,1,d;r11,18,1,1,d;r13,18,1,1,d;r5,19,14,3,d;e6,8,1,1,d;e18,8,1,1,d",
  dev_crown:"r4,12,16,9,y;t4,12,4,4,9,12,y;t10,12,12,3,14,12,y;t15,12,20,4,20,12,y;r4,18,16,3,o;e4,4,1,1,r;e12,3,1,1,c;e20,4,1,1,r;r6,14,2,2,r;r11,14,2,2,c;r16,14,2,2,g;r6,14,1,1,w;r11,14,1,1,w;r16,14,1,1,w;r5,21,14,1,N",
  dev_terminal:"r2,3,20,15,d;r4,5,16,11,k;l6,8,10,11,x;l10,11,6,14,x;r12,14,5,2,x;r5,6,14,1,a;r10,18,4,2,d;r7,20,10,2,d;e4,4,1,1,r;e7,4,1,1,y;e10,4,1,1,g",
  dev_dragon:"t5,9,9,7,3,3,y;t19,9,15,7,21,3,y;t10,7,14,7,12,3,o;e12,14,8,7,g;e12,18,5,4,G;r7,11,3,2,y;r8,11,1,2,k;r14,11,3,2,y;r15,11,1,2,k;r10,17,1,1,k;r13,17,1,1,k;r9,20,1,2,w;r14,20,1,2,w;t5,20,8,20,6,23,G;t18,20,16,20,18,23,G",
  dev_phoenix:"t8,11,0,6,3,20,r;t16,11,24,6,21,20,r;t8,12,3,10,6,19,o;t16,12,21,10,18,19,o;t8,14,5,13,6,18,y;t16,14,19,13,18,18,y;t10,18,14,18,12,23,r;t11,18,13,18,12,22,y;e12,14,4,6,o;e12,15,2,4,y;e12,8,3,3,y;t10,5,14,5,12,0,r;r10,7,1,1,k;r13,7,1,1,k;t11,9,13,9,12,11,w",
  dev_hacker:"e12,11,10,10,d;e12,13,6,6,k;r7,12,4,2,x;r13,12,4,2,x;r8,12,1,1,z;r14,12,1,1,z;r9,16,6,1,x;r8,16,1,1,x;r15,16,1,1,x;r4,19,16,3,d;r11,19,2,3,x",
  /* v3 */
  astro:"e3,12,2,3,K;e21,12,2,3,K;e12,11,10,10,w;e12,11,7,6,T;r7,8,3,2,l;r8,10,1,1,w;r15,13,2,1,e;r5,19,14,5,w;r9,20,6,2,b;r10,20,2,1,r;r19,1,1,3,d;e19,1,1,1,r",
  pirate:"e12,13,8,8,t;t2,8,22,8,12,0,k;r3,7,18,2,k;r11,3,2,2,w;r10,5,4,1,w;r6,11,12,1,k;e9,12,2,2,k;r15,11,2,2,k;e12,19,6,4,N;r10,17,4,1,m;r20,15,1,2,y",
  chef:"e8,3,4,3,w;e12,2,4,3,w;e16,3,4,3,w;r7,4,10,5,w;r7,8,10,1,s;e12,15,7,7,t;r9,13,2,2,k;r13,13,2,2,k;e8,17,1,1,p;e16,17,1,1,p;r8,17,8,2,N;r7,18,2,1,N;r15,18,2,1,N;r7,21,10,2,r",
  zombie:"e12,12,9,10,E;r4,2,16,3,G;x6,4,2,1;x12,4,2,1;x17,4,1,1;e8,11,3,3,w;r8,11,1,1,k;e16,11,2,2,w;r16,11,1,1,r;r14,6,5,1,k;r15,5,1,3,k;r17,5,1,3,k;r8,17,8,2,k;r9,17,1,1,w;r12,18,1,1,w;r14,17,1,1,w",
  vampire:"t2,23,8,10,8,23,R;t22,23,16,10,16,23,R;e12,12,7,9,S;r5,3,14,4,k;t9,6,15,6,12,9,k;r8,11,2,2,r;r14,11,2,2,r;r10,17,4,1,k;r10,18,1,1,w;r13,18,1,1,w;r8,20,8,4,k",
  clown:"e4,9,4,5,L;e20,9,4,5,b;e12,12,8,9,w;r8,8,2,1,b;r14,8,2,1,b;r8,10,2,3,k;r14,10,2,3,k;e12,18,5,2,r;r8,17,8,1,w;e12,14,2,2,r;t9,4,15,4,12,0,y",
  wizard:"t4,9,20,9,13,0,v;r5,8,14,2,y;r10,4,1,1,y;r14,6,1,1,y;e12,13,6,5,t;r8,10,3,1,w;r13,10,3,1,w;r9,12,2,1,k;r13,12,2,1,k;t6,15,18,15,12,23,w;e12,16,6,3,w",
  unicorn:"t7,6,10,5,8,2,w;t17,6,14,5,16,2,w;e12,13,7,9,w;e12,19,5,3,i;t10,5,14,5,12,0,y;r11,3,2,1,O;e5,10,2,6,L;e6,15,2,3,v;e19,9,2,4,b;r9,12,2,2,k;r14,12,2,2,k;r10,19,1,1,k;r13,19,1,1,k",
  shark:"t10,4,16,4,14,0,b;e12,12,10,9,b;e12,16,7,5,w;r7,9,2,2,k;r15,9,2,2,k;r7,15,10,3,m;r7,15,1,1,w;r9,15,1,1,w;r11,15,1,1,w;r13,15,1,1,w;r15,15,1,1,w;r8,17,1,1,w;r10,17,1,1,w;r12,17,1,1,w;r14,17,1,1,w;r3,12,1,3,B;r5,12,1,3,B",
  bee:"e6,6,4,4,l;e18,6,4,4,l;e12,14,8,8,y;r4,13,16,2,k;r5,17,14,2,k;e9,10,2,2,k;e15,10,2,2,k;r9,9,1,1,w;r15,9,1,1,w;l9,5,7,1,k;l15,5,17,1,k;r11,21,2,2,k",
  octopus:"e12,9,9,8,u;r4,15,3,7,u;r8,16,3,7,u;r13,16,3,7,u;r17,15,3,7,u;r3,21,2,1,u;r19,21,2,1,u;e9,10,2,2,w;e15,10,2,2,w;r9,10,1,1,k;r15,10,1,1,k;r7,5,1,1,v;r15,4,2,1,v;r11,14,2,1,k",
  dino:"t13,3,17,3,15,0,G;t17,4,21,6,20,1,G;e12,10,9,7,g;r4,13,17,5,g;r6,13,1,1,w;r9,13,1,1,w;r12,13,1,1,w;r15,13,1,1,w;r18,13,1,1,w;r15,7,3,3,w;r16,8,1,1,k;r5,9,1,1,G;r8,18,8,6,g;r9,19,2,2,G;r14,19,2,2,G",
  gamer:"e12,6,8,4,r;r3,6,4,2,r;e12,13,7,8,t;l4,10,8,4,k;l20,10,16,4,k;r3,10,3,6,k;r18,10,3,6,k;r4,12,1,2,x;r19,12,1,2,x;l6,16,10,19,d;r10,18,2,2,k;r9,12,2,2,k;r14,12,2,2,k;r10,17,4,1,k",
  tamr:"e12,3,3,1,y;e12,13,7,10,N;e10,9,2,3,n;e9,12,2,2,w;e15,12,2,2,w;r9,12,1,1,k;r15,12,1,1,k;r10,17,4,1,h;e8,15,1,1,p;e16,15,1,1,p;r11,7,1,1,n;r14,20,1,1,n",
  sun:"t12,0,10,5,14,5,y;t12,23,10,18,14,18,y;t0,12,5,10,5,14,y;t23,12,18,10,18,14,y;t3,3,8,6,6,8,O;t20,3,16,6,18,8,O;t3,20,6,15,8,18,O;t20,20,18,15,16,18,O;e12,12,7,7,y;r7,10,4,2,k;r13,10,4,2,k;r11,10,2,1,k;r9,15,6,1,r;r10,16,4,1,r",
  monkey:"e4,11,3,3,n;e20,11,3,3,n;e4,11,1,1,t;e20,11,1,1,t;e12,11,8,9,n;e12,14,6,6,t;e9,9,3,3,t;e15,9,3,3,t;r9,9,1,2,k;r14,9,1,2,k;r11,13,1,1,N;r13,13,1,1,N;r9,16,6,1,N",
  /* v3 developer exclusives */
  dev_glitch:"e12,12,9,9,c;r2,8,20,2,L;r4,15,18,1,y;x3,12,3,1;r8,10,2,3,k;r14,10,2,3,k;r7,10,1,3,r;r16,10,1,3,b;r9,17,7,1,k;r19,4,3,1,x;r1,18,4,1,x",
  dev_ai:"e12,12,9,8,L;l6,9,10,7,i;l12,5,12,19,R;l15,9,18,12,i;l7,14,10,16,i;r9,10,6,5,k;r10,11,4,3,x;r8,11,1,1,s;r8,13,1,1,s;r15,11,1,1,s;r15,13,1,1,s;r11,20,2,3,d",
  dev_king:"r3,10,4,11,w;r17,10,4,11,w;e12,13,6,7,f;e12,8,9,6,w;r4,8,16,1,r;r6,2,12,3,y;r6,0,2,2,y;r11,0,2,2,y;r16,0,2,2,y;r11,3,2,1,r;r8,12,2,2,k;r14,12,2,2,k;r9,16,6,1,k;e12,19,4,2,k",
  dev_neon:"e12,11,8,9,x;r4,11,16,9,x;x7,18,3,3;x14,18,3,3;e9,10,2,3,j;e15,10,2,3,j;e12,15,2,2,j;r3,3,1,1,z;r20,5,1,1,z;r2,15,1,1,z"
 });
 /* the first 28 are also the pool for players who never picked one (every page must agree on it, so it never grows) */
 const AVP=["cat","dog","camel","teddy","mask","rocket","granny","cop","cactus","fish","mom","pizza","c_dallah","c_ball","c_flower","c_coffee","c_sandwich","c_balloon","panda","lion","penguin","alien","ghost","ninja","owl","frog","saqr","rajjal"],
  AVD=["dev_robot","dev_crown","dev_terminal","dev_dragon","dev_phoenix","dev_hacker"],
  AV3=["astro","pirate","chef","zombie","vampire","clown","wizard","unicorn","shark","bee","octopus","dino","gamer","tamr","sun","monkey"],
  AVD3=["dev_glitch","dev_ai","dev_king","dev_neon"],AV=AVP.concat(AVD,AV3,AVD3);
 /* ---- frame colours, backgrounds ---- */
 const FC=["#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff","#ff6a6a","#4aa8ff","#ffffff","#00f5d4","#f15bb5","#c9ff4d",
  "#ff4fa3","#7fffd4","#ffd700","#c0c7d6","#ff6f61","#6c5ce7","#00b894","#2b2b36"];
 const BG=["#15151f","#3a1d5c","#12385a","#124a2c","#5a1d2b","#5a4210","#2b2b2b","#0a5a5a",
  "repeating-linear-gradient(45deg,#3a1d5c 0 4px,#6a2d9c 4px 8px)","conic-gradient(#12385a 25%,#1f5f96 0 50%,#12385a 0 75%,#1f5f96 0) 0 0/8px 8px",
  "linear-gradient(#ff2e93 0 34%,#ff9a3c 0 67%,#ffd84a 0)","linear-gradient(#06062d 0 55%,#2b1a5c 0 80%,#ff2e93 0)",
  "linear-gradient(135deg,#0a5a5a 0 50%,#22e6ff 0)","repeating-linear-gradient(0deg,#5a1d2b 0 3px,#8a2d3b 3px 6px)",
  /* new */
  "linear-gradient(#1a2a6c,#b21f1f 62%,#fdbb2d)","radial-gradient(circle at 50% 120%,#ff9a3c,#5a1d2b 58%,#15151f)",
  "radial-gradient(#fff 0 1px,transparent 1.6px) 0 0/9px 9px,#0b1030","linear-gradient(135deg,#ff9a9e,#fad0c4)",
  "conic-gradient(from 90deg,#22e6ff,#b38bff,#ff2e93,#22e6ff)","repeating-linear-gradient(90deg,#0a3a2a 0 3px,#0f5a3f 3px 6px)",
  "linear-gradient(160deg,#134e5e,#71b280)","linear-gradient(#000 0 50%,#2b2b36 0) 0 0/8px 8px",
  /* developer exclusives */
  "repeating-linear-gradient(0deg,#001a00 0 2px,#003d00 2px 4px)","linear-gradient(120deg,#ffe14d,#ff9a3c,#ff2e93,#b38bff,#1de9ff)","radial-gradient(circle,#5a4200,#120a00 75%)",
  /* v3 */
  "linear-gradient(135deg,#a18cd1,#fbc2eb)","linear-gradient(160deg,#0f2027,#203a43,#2c5364)","linear-gradient(180deg,#ff512f,#dd2476)",
  "radial-gradient(circle at 30% 30%,#fff7ae,#f9d423 40%,#e65c00)","repeating-linear-gradient(45deg,#1b1b2f 0 6px,#e94560 6px 12px)","repeating-radial-gradient(circle,#162447 0 4px,#1f4068 4px 8px)",
  "conic-gradient(from 0deg,#ff0080,#ff8c00,#40e0d0,#7b68ee,#ff0080)","linear-gradient(#87ceeb 0 60%,#3cb371 0)","linear-gradient(#0b0b2b 0 68%,#c2b280 0)",
  "radial-gradient(circle at 50% 120%,#ff8c00,#3d0c02 70%)","repeating-conic-gradient(#222 0 25%,#ddd 0 50%) 0 0/8px 8px","linear-gradient(120deg,#d4fc79,#96e6a1)",
  "linear-gradient(to top,#30cfd0,#330867)","radial-gradient(#ffffff33 1px,transparent 1.6px) 0 0/6px 6px,#3a1c71","linear-gradient(45deg,#c79081,#dfa579)",
  "linear-gradient(#141e30,#243b55)","repeating-linear-gradient(0deg,#2d3436 0 2px,#636e72 2px 3px)","linear-gradient(90deg,#ff9966,#ff5e62)",
  /* v3 developer exclusives */
  "linear-gradient(90deg,#00ff9c,#00b8ff,#b400ff,#00ff9c)","radial-gradient(circle,#ffe14d 0 10%,#ff2e93 32%,#120020 70%)","repeating-linear-gradient(135deg,#000 0 3px,#ffe14d 3px 6px)"];
 /* ---- movements (names; the keyframes live in app.css as mv7..mv15) ---- */
 const MV=["هادي","نطّاط","رقّاص","دوّار","مرعوب","طاير","نعسان","نابض","أرجوحة","راقص","متقلّب","عائم","زنبرك","هولو","تلاشي","ملكي",
  "يتمايل","قلب","زحلقة","قفزة عالية","دوخة","جيلي","يلوّح","توهّج","انتقال","عاصفة"];
 /* ---- name colours (rb / gd are animated; dv is the developer hologram) ---- */
 const NC=["#ffffff","#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff","#ff6a6a","rb","gd","#5cf0d0","#ffb3d1","#c9ff4d","#4aa8ff","dv",
  "#ff4fa3","#7fffd4","#ffd700","#ff6f61","#a29bfe","#55efc4","#fab1a0","#74b9ff","fr","ic","mx","gl"];
 /* ---- titles ---- */
 const TT=["بدون لقب","الفزّاع الأول","أبو الحلول","ملك الكوارث","خبير الدلّة","مستشار الطوارئ","صاحب الخطط الغريبة","المتفرّج المحترف","بطل الكشتات","حلّال المشاكل","سيد الفوضى","اللي ما يفزع","نصّاب الحلول","أسطورة الديوانية",
  "مؤسس القعدة","عقل الربع","خبير القهوة","قايد الفزعة","ما يعرف يخسر","بروفيسور الكوارث","ضحكته تسمع من الجيران","ساكن في الشنطة",
  "نجم السهرة","ملك الطقطقة","حارس الثلاجة","مدير الفوضى","خبير المشاوي","سفير الكبسة","عمدة الحارة","صاحب الفكرة الخطيرة","ما عنده سالفة","مؤرّخ الكوارث",
  "وزير الضحك","عبقري آخر لحظة","مطفّي الحرايق","كابتن الكشتة","ملك الأعذار","أبو فكرة","حبيب الكل","النوم هوايته","يحب المغامرات","بطل بدون مجهود",
  "مهندس الكوارث","سيد السيرفر","مبرمج الفزعات","مفتاح المطوّر","صانع فزعة",
  /* 47+: earned with achievements (locked until then) */
  "منقذ الحي","ابن الحظ","أبو بومرنغ","القنّاص","قلب الأسد","البرق","البركان","مضحك الحفلة","أسطورة الفزعات","صاحب الديوانية","نفسه طويل","مدمن فزعة","مخضرم","خبير المفاجآت"];
 /* ---- effects: a few pixel particles around the picture (CSS, see .fxl in app.css) ---- */
 const EF=["بدون","نجوم","قلوب","ثلج","جمر","نغمات","فقاعات","مدار","ماتريكس","برق","هالة نجمية","نبض ملكي",
  "قصاصات","ورد","أوراق","لمعة","دخان","عملات","نوم","يراعات","رموز","مدار ذهبي"];
 /* ---- v3: picture colour (a filter on the picture only), frame shape, frame style, name style ---- */
 const HU=["الأصلي","دافي","غابة","بحري","ليلكي","وردي","رمادي","ذهبي قديم","معكوس","فاقع","باهت","ليلي","قوس قزح","ذهب خالص"];
 const SH=["مربّع","ناعم","دائري","ورقة","قطرة","درع","فقاعة","باب"];
 const FS=["عادي","مزدوج","متقطّع","منقّط","مضيء","قوس قزح","نابض","ظل","ماتريكس","ذهب ملكي"];
 const NS=["عادي","محدّد","ثلاثي الأبعاد","مضيء","بكسل","مائل","مموّج","قليتش"];
 /* ---- accessories drawn on a 24x24 canvas over the picture (the first 14 are in 06-ui-party.js) ---- */
 const ACC={
  14:R=>{const c="#8a5a2b",l="#b07a3e";R(4,0,1,6,c);R(2,2,2,1,c);R(2,1,1,1,l);R(5,1,2,1,l);R(5,5,3,1,c);R(19,0,1,6,c);R(20,2,2,1,c);R(21,1,1,1,l);R(17,1,2,1,l);R(16,5,3,1,c)},   /* antlers (was a second halo, the same as 7) */
  15:R=>{R(4,0,2,2,"#d3162b");R(5,2,2,2,"#d3162b");R(3,0,1,1,"#ff6a6a");R(18,0,2,2,"#d3162b");R(17,2,2,2,"#d3162b");R(20,0,1,1,"#ff6a6a")},   /* devil horns */
  16:R=>{R(11,0,2,1,"#ffe14d");R(10,1,4,2,"#ff2e93");R(9,3,6,2,"#ffe14d");R(8,5,8,2,"#ff2e93");R(7,7,10,1,"#ffe14d");R(11,0,2,1,"#fff")},   /* party hat */
  17:R=>{R(6,0,3,7,"#f4f4f8");R(15,0,3,7,"#f4f4f8");R(7,1,1,5,"#ffb3d1");R(16,1,1,5,"#ffb3d1");R(6,0,3,1,"#d9d9e3");R(15,0,3,1,"#d9d9e3")},   /* bunny ears */
  18:R=>{R(11,2,2,5,"#59607a");R(10,0,4,3,"#ff2e93");R(10,0,1,1,"#ffb3d1")},   /* antenna */
  19:R=>{const k="#151515";R(3,9,3,4,k);R(9,9,6,4,k);R(18,9,3,4,k);R(6,9,3,1,k);R(6,12,3,1,k);R(15,9,3,1,k);R(15,12,3,1,k);R(1,10,2,1,k);R(21,10,2,1,k)},   /* masked-hero eye mask (was a second eye patch, the same as 13) */
  20:R=>{[[5,9],[14,9]].forEach(([x,y])=>{R(x,y,2,1,"#ff2e93");R(x+3,y,2,1,"#ff2e93");R(x,y+1,5,1,"#ff2e93");R(x+1,y+2,3,1,"#ff2e93");R(x+2,y+3,1,1,"#ff2e93");R(x+1,y,1,1,"#ff9bd2")})},   /* heart eyes */
  21:R=>{R(1,5,22,2,"#7a4a1e");R(6,0,12,6,"#9a6636");R(6,4,12,1,"#3d2210");R(10,1,2,1,"#c28a4a")},   /* cowboy hat */
  22:R=>{R(3,9,8,6,"#e8404f");R(13,9,8,6,"#26c6ff");R(3,8,18,1,"#151515");R(11,10,2,1,"#151515");R(4,10,2,1,"#ffb3b3");R(14,10,2,1,"#bff0ff")},   /* 3D glasses */
  23:R=>{R(5,1,13,5,"#d3162b");R(3,6,18,3,"#f4f4f4");R(16,0,6,4,"#d3162b");R(20,3,3,3,"#fff");R(6,2,2,1,"#ff6a6a")},   /* santa hat */
  24:R=>{R(11,0,2,1,"#ffe14d");R(10,1,4,1,"#ffe14d");R(5,3,14,1,"#ffe14d");R(8,4,8,1,"#ffe14d");R(9,5,6,1,"#ffe14d");R(8,6,3,1,"#ffe14d");R(13,6,3,1,"#ffe14d");R(11,2,2,2,"#fff6a8")},   /* star */
  /* developer exclusives */
  25:R=>{R(6,0,12,1,"#fff6c2");R(4,1,3,1,"#ffe14d");R(17,1,3,1,"#ffe14d");R(6,2,12,1,"#ffe14d");R(3,1,1,1,"#fff");R(20,1,1,1,"#fff");R(7,3,10,1,"#e2a117");R(11,0,2,1,"#fff")},   /* gold double halo */
  26:R=>{R(4,0,16,5,"#0b1118");R(4,0,16,1,"#2a3b4d");R(4,4,16,1,"#2a3b4d");R(7,1,1,1,"#00ff9c");R(6,2,1,1,"#00ff9c");R(7,3,1,1,"#00ff9c");R(12,1,1,1,"#00ff9c");R(11,2,1,1,"#00ff9c");R(10,3,1,1,"#00ff9c");R(15,1,1,1,"#00ff9c");R(16,2,1,1,"#00ff9c");R(15,3,1,1,"#00ff9c")},   /* </> badge */
  27:R=>{R(2,9,20,3,"#151515");R(4,10,16,1,"#ff2e2e");R(3,10,1,1,"#ff8080");R(20,10,1,1,"#ff8080");R(1,9,1,3,"#3a3a3a");R(22,9,1,3,"#3a3a3a")},   /* laser visor */
  /* ---- v3 ---- */
  28:R=>{R(4,9,7,3,"#151515");R(13,9,7,3,"#151515");R(11,9,2,1,"#151515");R(5,9,2,1,"#6a7fa8");R(14,9,2,1,"#6a7fa8");R(3,9,1,1,"#151515");R(20,9,1,1,"#151515")},   /* cool shades */
  29:R=>{R(13,17,6,1,"#f4f4f8");R(19,14,4,4,"#ff4fa3");R(20,13,2,6,"#ff4fa3");R(18,15,6,2,"#ff4fa3");R(20,15,2,1,"#fff");R(21,16,1,1,"#ffd6ea")},   /* lollipop (was a second moustache) */
  30:R=>{R(7,20,4,3,"#e8404f");R(13,20,4,3,"#e8404f");R(11,21,2,1,"#a8182a");R(8,21,1,1,"#ff8a95");R(14,21,1,1,"#ff8a95")},   /* bow tie */
  31:R=>{const w="#f4f4f8",g="#d9d9e3";R(6,1,12,4,w);R(5,3,14,2,w);R(5,5,14,1,g);[7,10,13,16].forEach(x=>R(x,2,1,1,g));[8,11,14].forEach(x=>R(x,4,1,1,g))},   /* taqiyah cap (was a second flower crown) */
  32:R=>{R(5,1,14,5,"#ffd23a");R(3,5,18,2,"#ffd23a");R(11,0,2,6,"#e2a117");R(6,2,2,1,"#fff6a8");R(3,6,18,1,"#e2a117")},   /* hard hat (was a second cap) */
  33:R=>{const c="#e8c66a",d="#c9a24a";R(7,0,10,5,c);R(1,5,22,2,c);R(7,4,10,1,"#d3162b");R(1,6,22,1,d);R(9,1,1,1,d);R(13,2,1,1,d);R(15,1,1,1,d)},   /* straw hat (was a second graduation cap) */
  34:R=>{const c="#6a2fbf";R(11,0,2,1,c);R(10,1,4,2,c);R(9,3,6,2,c);R(8,5,8,2,c);R(4,7,16,2,c);R(11,3,1,1,"#ffe14d");R(13,5,1,1,"#ffe14d");R(9,6,1,1,"#ffe14d")},   /* wizard hat */
  35:R=>{R(3,4,18,4,"#151515");R(1,6,22,2,"#151515");R(7,1,10,3,"#151515");R(11,3,2,2,"#fff");R(10,5,4,1,"#fff");R(3,7,18,1,"#e2a117")},   /* pirate hat */
  36:R=>{const g="#e2a117";R(14,8,5,1,g);R(14,13,5,1,g);R(14,8,1,6,g);R(18,8,1,6,g);R(15,9,3,4,"rgba(200,240,255,.45)");R(18,14,1,5,g)},   /* monocle */
  37:R=>{R(6,14,12,6,"#bfe6ff");R(4,15,2,1,"#fff");R(18,15,2,1,"#fff");R(6,16,12,1,"#9cc9e8");R(6,18,12,1,"#9cc9e8")},   /* face mask */
  38:R=>{R(4,3,16,4,"#e8404f");R(19,5,3,2,"#e8404f");R(21,7,2,2,"#e8404f");[[6,4],[10,5],[14,4],[17,5]].forEach(([x,y])=>R(x,y,1,1,"#fff"))},   /* bandana */
  39:R=>{const g="#3d8f4a",l="#7cd67f";for(let i=0;i<5;i++){R(2+i,9-i*2,2,2,i%2?l:g);R(20-i,9-i*2,2,2,i%2?l:g)}R(10,0,4,1,g)},   /* laurel wreath */
  40:R=>{const c="#3d2210";R(5,15,14,4,c);R(7,19,10,2,c);R(9,21,6,1,c);R(10,16,4,1,"#1a0e06");R(4,12,2,4,c);R(18,12,2,4,c)},   /* full beard */
  41:R=>{const k="#151515";[[4,9],[14,9]].forEach(([x,y])=>{R(x+1,y,4,1,k);R(x+1,y+5,4,1,k);R(x,y+1,1,4,k);R(x+5,y+1,1,4,k);R(x+1,y+1,4,4,"rgba(190,230,255,.28)")});R(10,11,4,1,k)},   /* round glasses */
  42:R=>{R(5,2,14,5,"#9aa3b5");R(4,6,16,2,"#59607a");R(11,2,2,6,"#59607a");R(1,1,3,2,"#f4ecd8");R(2,3,3,2,"#f4ecd8");R(20,1,3,2,"#f4ecd8");R(19,3,3,2,"#f4ecd8");R(7,3,2,1,"#c9d0de")},   /* viking helmet */
  43:R=>{R(17,3,5,5,"#ff7eb6");R(18,4,3,3,"#ffb3d1");R(19,5,1,1,"#ffe14d");R(15,8,3,1,"#3d8f4a");R(16,7,1,1,"#5cc46a")},   /* flower pin */
  /* v3 developer exclusives */
  44:R=>{const c="#22e6ff";R(5,6,14,1,c);R(5,2,1,4,c);R(18,2,1,4,c);R(11,0,2,6,c);R(8,3,1,3,c);R(15,3,1,3,c);R(4,1,3,1,"#bff8ff");R(17,1,3,1,"#bff8ff");R(11,0,2,1,"#fff")},   /* neon crown */
  45:R=>{const g="#00e676",d="#0b3d22";R(3,0,18,4,d);"10110100101101001".split("").forEach((b,i)=>R(3+i,b==="1"?1:2,1,1,g));R(3,0,18,1,"#1f6f4a")},   /* binary halo */
  46:R=>{const w="#fff6c2",g="#ffd84a";R(0,9,3,7,w);R(1,7,2,2,w);R(21,9,3,7,w);R(21,7,2,2,w);R(0,12,2,1,g);R(22,12,2,1,g);R(1,15,2,2,g);R(21,15,2,2,g)}   /* golden wings */
 },ACN=47;
 /* developer exclusives, per kind (indices) */
 const rng=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const DEV={av:new Set(rng(28,33).concat(rng(50,53))),bg:new Set([22,23,24,43,44,45]),ac:new Set([25,26,27,44,45,46]),mv:new Set([13,14,15,24,25]),ef:new Set([8,9,10,11,20,21]),
  nc:new Set([14,25,26]),tt:new Set([42,43,44,45,46]),hu:new Set([12,13]),sh:new Set(),fs:new Set([8,9]),ns:new Set([7]),fc:new Set()};
 const N={av:AV.length,bg:BG.length,ac:ACN,mv:MV.length,ef:EF.length,nc:NC.length,tt:TT.length,hu:HU.length,sh:SH.length,fs:FS.length,ns:NS.length,fc:FC.length};
 /* indices a player may pick: everyone gets the public ones, a developer also the exclusives */
 const pub=k=>rng(0,N[k]-1).filter(i=>!DEV[k].has(i)),dev=k=>[...DEV[k]].sort((a,b)=>a-b),isDv=(k,i)=>DEV[k].has(i);
 /* achievement rewards: an option stays locked until its achievement is unlocked on this device (the developer has everything) */
 const ACHL={tt:{47:"sv50",48:"aw10",49:"bf5",50:"one5",51:"hard3",52:"fast5",53:"stk6",54:"vt10",55:"win5",56:"host4",57:"run10",58:"day7",59:"r100",60:"tw8"}};
 let achC=null,achS="";const achGot=()=>{const r=ls("fz_ach")||"{}";if(r!==achS){achS=r;try{achC=JSON.parse(r)||{}}catch(e){achC={}}}return achC||{}};
 const lockOf=(k,i)=>ACHL[k]&&ACHL[k][i]||"",locked=(k,i)=>{const a=lockOf(k,i);return !!a&&!isDev()&&!achGot()[a]};
 /* ---- accessory names (Arabic, English): the studio labels its tiles with them ---- */
 const ACNM=[["بدون","None"],["تاج","Crown"],["كاب","Cap"],["قبعة سيرك","Circus hat"],["عصابة راس","Headband"],["نظارة شمسية","Sunglasses"],["شنب","Moustache"],
  ["هالة","Halo"],["شماغ","Shemagh"],["سماعات","Headphones"],["قبعة شيف","Chef hat"],["قبعة تخرّج","Grad cap"],["إكليل ورد","Flower crown"],["رقعة عين","Eye patch"],
  ["قرون غزال","Antlers"],["قرون شيطان","Devil horns"],["قبعة حفلة","Party hat"],["أذان أرنب","Bunny ears"],["هوائي","Antenna"],["قناع بطل","Hero mask"],
  ["عيون قلوب","Heart eyes"],["قبعة كاوبوي","Cowboy hat"],["نظارة ثلاثية","3D glasses"],["قبعة بابا نويل","Santa hat"],["نجمة","Star"],
  ["هالة ذهبية","Gold halo"],["شارة كود","Code badge"],["فايزر ليزر","Laser visor"],
  ["نظارة كول","Cool shades"],["مصاصة","Lollipop"],["ببيونة","Bow tie"],["طاقية","Taqiyah"],["خوذة بناء","Hard hat"],["قبعة قش","Straw hat"],["قبعة ساحر","Wizard hat"],
  ["قبعة قرصان","Pirate hat"],["مونوكل","Monocle"],["كمامة","Face mask"],["باندانا","Bandana"],["إكليل غار","Laurel"],["لحية","Beard"],["نظارة دائرية","Round glasses"],
  ["خوذة فايكنج","Viking helmet"],["وردة","Flower pin"],["تاج نيون","Neon crown"],["هالة ثنائية","Binary halo"],["أجنحة ذهبية","Golden wings"]];
 /* ---- how the studio lists each kind: groups with a heading, in a sensible order (indices never change, only the order shown) ---- */
 const hsl=c=>{const m=/^#([0-9a-f]{6})$/i.exec(c);if(!m)return null;const n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn,l=(mx+mn)/2;
  let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return{h,s:d?d/(1-Math.abs(2*l-1)):0,l}};
 /* colours: by hue (red → orange → yellow → green → blue → purple → pink), greys and white last, animated ones in their own group */
 const byHue=(list,k)=>{const col=[],gr=[],an=[];pub(k).forEach(i=>{const x=hsl(list[i]);if(!x)an.push(i);else if(x.s<.18)gr.push(i);else col.push([((x.h+20)%360),i])});
  col.sort((a,b)=>a[0]-b[0]);return[["ألوان",col.map(x=>x[1])]].concat(gr.length?[["فاتح وغامق",gr]]:[],an.length?[["متحرّكة",an]]:[])};
 const GRP={
  av:[["حيوانات",[0,1,2,3,9,18,19,20,24,25,26,41,42,43,44,45,49]],["ناس",[6,7,10,23,27,34,35,36,39,40,46]],["خيال ورعب",[4,21,22,37,38]],["أشياء وأكل",[5,8,11,12,13,14,15,16,17,47,48]]],
  ac:[["",[0]],["قبعات",[2,3,4,8,10,11,16,21,23,31,32,33,34,35,38,42]],["فوق الراس",[1,7,9,12,14,15,17,18,24,39,43]],["عيون ونظارات",[5,13,19,20,22,28,36,41]],["الوجه",[6,29,30,37,40]]],
  bg:[["سادة",[0,1,2,3,4,5,6,7]],["تدرّجات",[12,17,18,20,25,26,27,31,36,37,39,40,42]],["مشاهد",[10,11,14,15,16,28,32,33,34]],["نقوش",[8,9,13,19,21,29,30,35,38,41]]],
  mv:[["",[0]],["هادئة",[6,7,8,11,16,23]],["مرحة",[1,2,5,9,12,21,22]],["مجنونة",[3,4,10,17,18,19,20]]],
  ef:[["",[0]],["لطيفة",[1,2,5,13,15,18,19]],["طبيعة",[3,4,6,14,16]],["احتفال",[7,12,17]]],
  hu:[["",[0]],["دافئة",[1,7,9,5]],["باردة",[2,3,11,4]],["خاصة",[6,10,8]]],
  tt:[["",rng(0,41)],["🏆 ألقاب الإنجازات",rng(47,60)]]};
 /* every public index exactly once: anything a group forgot lands in a last group, so nothing can disappear from the studio */
 const ord=k=>{const P=new Set(pub(k));let g=k==="fc"?byHue(FC,k):k==="nc"?byHue(NC,k):GRP[k]?GRP[k].map(([h,a])=>[h,a.filter(i=>P.has(i))]):[["",pub(k)]];
  const seen=new Set(g.flatMap(x=>x[1])),rest=pub(k).filter(i=>!seen.has(i));if(rest.length)g.push(["المزيد",rest]);return g.filter(x=>x[1].length)};
 return{H,isDev,AV,AVP:AVP.length,FC,BG,MV,NC,TT,EF,HU,SH,FS,NS,ACC,ACN,DEV,N,pub,dev,isDv,ACNM,ord,ACHL,lockOf,locked,
  /* kept for older code paths: the v2.9 boundaries */
  BGDEV:22,ACDEV:25,NCDEV:14,MVDEV:13,EFDEV:8};
})();
