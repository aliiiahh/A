"use strict";
/* ===== CHARACTER LOOK DATA (v2.9): new avatars, accessories, movements, effects, frames, backgrounds, titles ===== */
/* Everything with an index >= its «DEV» boundary is a developer exclusive: only a player who unlocked developer mode can pick it
   (the picker hides it, Prof.load() resets it for anyone else), but everybody in the room SEES it on the developer. */
const LK=(()=>{
 const H="1d81b8fc3d84bd2b3543176ab950fa0d3717c70e3c2bc7f35057c31ce0aa968a",isDev=()=>ls("fz_dev")===H;
 /* extra palette letters for the new pictures */
 Object.assign(PAL,{a:"#2f3a5e",e:"#7ee0ff",f:"#ffd9a8",i:"#ff9bd2",j:"#1a1a2e",q:"#fff2a8",v:"#6a2fbf",x:"#00e676",z:"#b7ff3c"});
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
  dev_hacker:"e12,11,10,10,d;e12,13,6,6,k;r7,12,4,2,x;r13,12,4,2,x;r8,12,1,1,z;r14,12,1,1,z;r9,16,6,1,x;r8,16,1,1,x;r15,16,1,1,x;r4,19,16,3,d;r11,19,2,3,x"
 });
 const AVP=["cat","dog","camel","teddy","mask","rocket","granny","cop","cactus","fish","mom","pizza","c_dallah","c_ball","c_flower","c_coffee","c_sandwich","c_balloon","panda","lion","penguin","alien","ghost","ninja","owl","frog","saqr","rajjal"],
  AVD=["dev_robot","dev_crown","dev_terminal","dev_dragon","dev_phoenix","dev_hacker"];
 /* ---- frame colours, backgrounds ---- */
 const FC=["#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff","#ff6a6a","#4aa8ff","#ffffff","#00f5d4","#f15bb5","#c9ff4d"];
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
  "repeating-linear-gradient(0deg,#001a00 0 2px,#003d00 2px 4px)","linear-gradient(120deg,#ffe14d,#ff9a3c,#ff2e93,#b38bff,#1de9ff)","radial-gradient(circle,#5a4200,#120a00 75%)"];
 const BGDEV=BG.length-3;
 /* ---- movements (names; the keyframes live in app.css as mv7..mv15) ---- */
 const MV=["هادي","نطّاط","رقّاص","دوّار","مرعوب","طاير","نعسان","نابض","أرجوحة","راقص","متقلّب","عائم","زنبرك","هولو","تلاشي","ملكي"],MVDEV=13;
 /* ---- name colours (rb / gd are animated; dv is the developer hologram) ---- */
 const NC=["#ffffff","#ffe14d","#1de9ff","#ff2e93","#7cff6b","#ff9a3c","#b38bff","#ff6a6a","rb","gd","#5cf0d0","#ffb3d1","#c9ff4d","#4aa8ff","dv"],NCDEV=14;
 /* ---- titles ---- */
 const TT=["بدون لقب","الفزّاع الأول","أبو الحلول","ملك الكوارث","خبير الدلّة","مستشار الطوارئ","صاحب الخطط الغريبة","المتفرّج المحترف","بطل الكشتات","حلّال المشاكل","سيد الفوضى","اللي ما يفزع","نصّاب الحلول","أسطورة الديوانية",
  "مؤسس القعدة","عقل الربع","خبير القهوة","قايد الفزعة","ما يعرف يخسر","بروفيسور الكوارث","ضحكته تسمع من الجيران","ساكن في الشنطة"];
 /* ---- effects: a few pixel particles around the picture (CSS, see .fxl in app.css) ---- */
 const EF=["بدون","نجوم","قلوب","ثلج","جمر","نغمات","فقاعات","مدار","ماتريكس","برق","هالة نجمية","نبض ملكي"],EFDEV=8;
 /* ---- accessories drawn on a 24x24 canvas over the picture (the first 14 are in 06-ui-party.js) ---- */
 const ACC={
  14:R=>{R(7,0,10,1,"#ffe98d");R(5,1,3,1,"#ffe98d");R(16,1,3,1,"#ffe98d");R(7,2,10,1,"#e2a117");R(5,1,1,1,"#e2a117");R(18,1,1,1,"#e2a117")},   /* halo */
  15:R=>{R(4,0,2,2,"#d3162b");R(5,2,2,2,"#d3162b");R(3,0,1,1,"#ff6a6a");R(18,0,2,2,"#d3162b");R(17,2,2,2,"#d3162b");R(20,0,1,1,"#ff6a6a")},   /* devil horns */
  16:R=>{R(11,0,2,1,"#ffe14d");R(10,1,4,2,"#ff2e93");R(9,3,6,2,"#ffe14d");R(8,5,8,2,"#ff2e93");R(7,7,10,1,"#ffe14d");R(11,0,2,1,"#fff")},   /* party hat */
  17:R=>{R(6,0,3,7,"#f4f4f8");R(15,0,3,7,"#f4f4f8");R(7,1,1,5,"#ffb3d1");R(16,1,1,5,"#ffb3d1");R(6,0,3,1,"#d9d9e3");R(15,0,3,1,"#d9d9e3")},   /* bunny ears */
  18:R=>{R(11,2,2,5,"#59607a");R(10,0,4,3,"#ff2e93");R(10,0,1,1,"#ffb3d1")},   /* antenna */
  19:R=>{R(4,8,16,1,"#151515");R(5,9,6,5,"#151515");R(6,10,2,1,"#3a3a3a")},   /* eye patch */
  20:R=>{[[5,9],[14,9]].forEach(([x,y])=>{R(x,y,2,1,"#ff2e93");R(x+3,y,2,1,"#ff2e93");R(x,y+1,5,1,"#ff2e93");R(x+1,y+2,3,1,"#ff2e93");R(x+2,y+3,1,1,"#ff2e93");R(x+1,y,1,1,"#ff9bd2")})},   /* heart eyes */
  21:R=>{R(1,5,22,2,"#7a4a1e");R(6,0,12,6,"#9a6636");R(6,4,12,1,"#3d2210");R(10,1,2,1,"#c28a4a")},   /* cowboy hat */
  22:R=>{R(3,9,8,6,"#e8404f");R(13,9,8,6,"#26c6ff");R(3,8,18,1,"#151515");R(11,10,2,1,"#151515");R(4,10,2,1,"#ffb3b3");R(14,10,2,1,"#bff0ff")},   /* 3D glasses */
  23:R=>{R(5,1,13,5,"#d3162b");R(3,6,18,3,"#f4f4f4");R(16,0,6,4,"#d3162b");R(20,3,3,3,"#fff");R(6,2,2,1,"#ff6a6a")},   /* santa hat */
  24:R=>{R(11,0,2,1,"#ffe14d");R(10,1,4,1,"#ffe14d");R(5,3,14,1,"#ffe14d");R(8,4,8,1,"#ffe14d");R(9,5,6,1,"#ffe14d");R(8,6,3,1,"#ffe14d");R(13,6,3,1,"#ffe14d");R(11,2,2,2,"#fff6a8")},   /* star */
  /* developer exclusives */
  25:R=>{R(6,0,12,1,"#fff6c2");R(4,1,3,1,"#ffe14d");R(17,1,3,1,"#ffe14d");R(6,2,12,1,"#ffe14d");R(3,1,1,1,"#fff");R(20,1,1,1,"#fff");R(7,3,10,1,"#e2a117");R(11,0,2,1,"#fff")},   /* gold double halo */
  26:R=>{R(4,0,16,5,"#0b1118");R(4,0,16,1,"#2a3b4d");R(4,4,16,1,"#2a3b4d");R(7,1,1,1,"#00ff9c");R(6,2,1,1,"#00ff9c");R(7,3,1,1,"#00ff9c");R(12,1,1,1,"#00ff9c");R(11,2,1,1,"#00ff9c");R(10,3,1,1,"#00ff9c");R(15,1,1,1,"#00ff9c");R(16,2,1,1,"#00ff9c");R(15,3,1,1,"#00ff9c")},   /* </> badge */
  27:R=>{R(2,9,20,3,"#151515");R(4,10,16,1,"#ff2e2e");R(3,10,1,1,"#ff8080");R(20,10,1,1,"#ff8080");R(1,9,1,3,"#3a3a3a");R(22,9,1,3,"#3a3a3a")}   /* laser visor */
 },ACDEV=25,ACN=28;
 return{H,isDev,AV:AVP.concat(AVD),AVP:AVP.length,FC,BG,BGDEV,MV,MVDEV,NC,NCDEV,TT,EF,EFDEV,ACC,ACDEV,ACN};
})();
