"use strict";
/* ===== Real 3D sets for every place (no 2D backdrop): floors, walls, furniture, skies, time-of-day light, 3D weather =====
   env(scene, place, time, weather, fx) -> {sand, indoor, update(t), dispose()}
   Layout contract with the stage: hero at x≈-6.3 z≈1.9, disaster zone x 0..9 z -3..3; dressing stays behind (z<-4.5) or outside |x|>10. */
(()=>{
const PI=Math.PI;
/* pixel-art mood (the neon street reference): cool purple-blue ambient in the shadows, a warm key light, a coloured rim light behind */
const TIMES={day:{hs:0xa8b8ff,hg:0x4a3366,hi:.8,sc:0xffdcae,si:1.35,sp:[-9,15,11],sky:["#2b3488","#6d86d8","#f6c9a2"],rim:0x8fe0ff,ri:.55},
 sunset:{hs:0xc493d8,hg:0x2c1846,hi:.78,sc:0xff8c52,si:1.5,sp:[-14,6,7],sky:["#1d1659","#a33a7a","#ff9a5a"],rim:0xff6ad5,ri:.7},
 night:{hs:0x5a5ac8,hg:0x160c2e,hi:.72,sc:0x8f9fff,si:.45,sp:[9,13,6],sky:["#06062d","#1d1659","#3b2f83"],rim:0xff4bd0,ri:.8}};
function skyTex(c){const cv=document.createElement("canvas");cv.width=4;cv.height=256;const x=cv.getContext("2d"),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,c[0]);g.addColorStop(.55,c[1]);g.addColorStop(1,c[2]);x.fillStyle=g;x.fillRect(0,0,4,256);const t=new MD3.T.CanvasTexture(cv);t.colorSpace=MD3.T.SRGBColorSpace;return t}
MD3.env=function(scene,place,time,weather,fx,dark){const T=MD3.T,H=MD3.H,own=[],root=new T.Group(),E={sand:0xd2b07a,indoor:true,ticks:[],lights:[]};scene.add(root);
 const TM=TIMES[time]||TIMES.day;
 const fmat=(name,rep,col,rough)=>{const base=MD3.tex(name),t=base.clone();t.needsUpdate=true;t.repeat.set(rep[0],rep[1]);own.push(t);const m=MD3.std({map:t,color:col==null?0xffffff:col,roughness:rough==null?.85:rough});own.push(m);return m};
 const mesh=(geo,m,p,r,shadow)=>{const o=new T.Mesh(geo,m);if(p)o.position.set(p[0],p[1],p[2]);if(r)o.rotation.set(r[0],r[1],r[2]);o.receiveShadow=true;o.castShadow=!!shadow;root.add(o);own.push(geo);return o};
 const floor=(name,rep,col,rough)=>mesh(new T.PlaneGeometry(70,34),fmat(name,rep,col,rough),[0,0,-4],[-PI/2,0,0]);
 const wall=(name,rep,col,h,z)=>{z=z==null?-7.2:z;h=h||10;mesh(new T.PlaneGeometry(40,h),name?fmat(name,rep,col):MD3.std({color:col,roughness:.9}),[0,h/2,z]);
  [-1,1].forEach(s=>{const w=mesh(new T.PlaneGeometry(16,h),name?fmat(name,[rep[0]*.4,rep[1]],col):MD3.std({color:H.shade(col||0xffffff,-.12),roughness:.9}),[s*15.5,h/2,z+7],[0,-s*PI/2,0])})};
 const put=(k,x,z,ry,s,opt)=>{const f=MD3.KB[k];if(!f)return null;let R;try{R=f(H,Object.assign({},opt||{}))}catch(e){return null}const g=R.g;g.position.set(x,(opt&&opt.y)||0,z);g.rotation.y=ry||0;if(s)g.scale.setScalar(s);root.add(g);if(R.power)R.power(time==="night"||(opt&&opt.on)?1:0);if(R.tick)E.ticks.push(t=>R.tick(t,"idle"));return R};
 const sky=()=>{const t=skyTex(TM.sky);own.push(t);const m=new T.MeshBasicMaterial({map:t,side:T.BackSide,fog:false,depthWrite:false});own.push(m);const s=mesh(new T.SphereGeometry(70,24,16),m,[0,0,0]);s.receiveShadow=false;E.indoor=false;
  if(time==="night"){fx.emit("starsky",null,[0,0,0]);const moon=mesh(new T.SphereGeometry(1.6,20,14),new T.MeshBasicMaterial({color:0xf4f0d8,fog:false}),[14,17,-40]);moon.receiveShadow=false}
  else if(time==="sunset"){const sun=mesh(new T.SphereGeometry(3,20,14),new T.MeshBasicMaterial({color:0xffc070,fog:false}),[-22,5,-44]);sun.receiveShadow=false}
  else{const sun=mesh(new T.SphereGeometry(2,20,14),new T.MeshBasicMaterial({color:0xfffbe0,fog:false}),[-20,26,-48]);sun.receiveShadow=false}};
 const winRow=(z,y,n,x0,dx,col)=>{for(let i=0;i<n;i++){const lit=time==="night"?(i%3?0xffd98a:0x3a3f58):time==="sunset"?0xffc58a:0x9fd4ff;H.bx(root,1.3,1.6,.1,lit,[x0+i*dx,y,z],null,time==="day"?"s":"e")}};
 const light=(c,i,p,d)=>{const L=new T.PointLight(c,i,d||14,1.6);L.position.set(p[0],p[1],p[2]);root.add(L);E.lights.push(L);return L};
 /* ---------- places ---------- */
 const P={
  majlis(){floor("planks",[10,5],0xd9c4a0);wall("stone",[6,2],0xf1e4c8);mesh(new T.BoxGeometry(40,.5,.3),MD3.std({color:0x8e1b1b}),[0,.25,-7.0]);
   const cr=mesh(new T.BoxGeometry(13,.05,7.5),MD3.std({map:MD3.tex("carpet"),color:0xffffff,roughness:.95}),[3.5,.025,-.3]);cr.castShadow=false;
   for(let i=0;i<7;i++)put("cushion",-12+i*4,-6.3,0,1.05,{c:i%2?"#8e1b1b":"#1f2f5a"});[-1,1].forEach(s=>{for(let i=0;i<3;i++)put("cushion",s*13.2,-3.5+i*3.2,-s*PI/2,1.0,{c:"#8e1b1b"})});
   [-7.5,3,13].forEach(x=>{H.bx(root,2.4,3.2,.15,0xffffff,[x,4.6,-7.05],null,"t:lattice");H.to(root,1.2,.12,0x6b4424,[x,6.2,-7.05],null,"",PI)});
   put("lamp",-11.2,-5.6,0,1,{on:1});put("lamp",11.5,-5.6,0,1,{on:1});put("incense",-9.5,-5.2,0,1.3);put("dallah",9.3,-4.9,0,1.1);put("tray",10.6,-4.9,0,.7);
   for(let i=0;i<6;i++)H.bx(root,.06,4,.06,0xd4a531,[-14+i*5.6,8.6,-7.05],[0,0,PI/2],"m")},
  home(){floor("planks",[10,5],0xc89a6a);wall(null,null,0xe9e0d0);put("sofa",-9,-5.9,0,1.1,{c:"#3a5a8a"});put("tv",9,-6.4,0,1.1,{on:1});put("plant",13,-5.5,0,1.3);put("lamp",-13,-5.6,0,1,{on:1});
   const cr=mesh(new T.BoxGeometry(11,.05,6.5),MD3.std({map:MD3.tex("carpet"),roughness:.95}),[3,.025,-.5]);cr.castShadow=false;put("window",0,-7.0,0,1.1);put("clock",-3.5,-6.9,0,1,{y:4.2})},
  street(){floor("asphalt",[14,7],0x8a8c92);const sw=mesh(new T.BoxGeometry(70,.35,6),fmat("concrete",[18,2],0xc8c4bc),[0,.17,-9]);[-30,-20,-10,0,10,20,30].forEach(x=>H.bx(root,4.2,.02,.35,0xf4f4f4,[x,.015,-2.4],null,"e"));
   H.bx(root,70,.02,.25,0xf5c518,[0,.012,4.8]);sky();
   const B=[[-24,9,0xd8c7a6],[-15,13,0xc8b7a0],[-6,8,0xe3d6c0],[3,15,0xbfc6cc],[12,10,0xd9c09a],[21,12,0xc9b49a],[30,9,0xd8c7a6]];
   B.forEach(([x,h,c],i)=>{mesh(new T.BoxGeometry(8.4,h,5),fmat(i%2?"stone":"brick",[3,h/4],c),[x,h/2,-14.5],null,true);for(let r=0;r<Math.floor(h/2.6);r++)winRow(-11.95,1.8+r*2.6,4,x-3,2,c);H.bx(root,6,.9,.3,[0x2f6fd8,0xd3262b,0x3ddc84,0xf5c518][i%4],[x,3.5,-11.9],null,"e")});
   [-17,-6,8,19].forEach(x=>put("palm",x,-8.2,x,1));[-11,2,14].forEach(x=>put("lamp_post",x,-7.4,0,1));put("traffic_light",-13.5,-6.6,0,1);put("bus_stop",24,-7.5,0,1)},
  office(){floor("ctile",[12,6],0xb8c2cc);wall(null,null,0xc9cfdc);for(let i=0;i<5;i++){H.bx(root,6.4,4.2,.06,0xcfe8ff,[-16+i*8,4.6,-7.0],null,"g");H.bx(root,.2,4.4,.2,0x5a5f68,[-12.9+i*8,4.6,-6.98],null,"m")}H.bx(root,40,.25,.2,0x5a5f68,[0,2.45,-6.95],null,"m");H.bx(root,40,.25,.2,0x5a5f68,[0,6.8,-6.95],null,"m");
   for(let i=0;i<4;i++)H.bx(root,4,.08,1.4,0xf8fbff,[-12+i*8,8.9,-3],null,"e");
   [[-11,-5.4],[10.5,-5.4]].forEach(([x,z])=>{put("desk",x,z,0,1);put("monitor",x-.6,z-.3,0,.8,{y:1.52,on:1});put("chair",x,z+1.4,PI,1)});put("plant",-14,-4.5,0,1.4);put("water_cooler",14,-5.8,0,1);put("printer",6.5,-6.0,0,1,{y:0});
   H.bx(root,.4,9,.4,0xdfe3e8,[-14.4,4.5,-6.5])},
  party(){floor("marble",[8,4],0xb9a4cc,.35);wall(null,null,0x3a1d4c);put("kosha",0,-5.6,0,1.25);
   for(let i=0;i<40;i++){const x=-18+i*.92,y=7.6+Math.sin(i*.8)*.35;H.sp(root,.09,[0xffe6a8,0xff8ad8,0x7ff0ff][i%3],[x,y,-6.9],null,"e")}
   [-12,12].forEach(x=>{put("round_table",x,-3.0,0,1);put("chandelier",x,-3.0,0,1,{y:2.2,on:1})});[-1,1].forEach(s=>{for(let i=0;i<3;i++)H.cy(root,.25,.3,8,0xd4a531,[s*(7.5+i*2.8),4,-6.85],null,"m")});
   light(0xff8ad8,1.1,[-6,6,-1],16);light(0x7ff0ff,.9,[9,6,-1],16)},
  mall(){floor("tiles",[10,5],0xcfc6d8,.25);wall(null,null,0xd9d1df);const S=[[-14,0xd3262b],[-6.5,0x2f6fd8],[1,0x3ddc84],[8.5,0xf5c518],[16,0xff8ad8]];
   S.forEach(([x,c])=>{H.bx(root,6.6,3.4,.08,0xcfe8ff,[x,1.9,-6.95],null,"g");H.bx(root,6.8,.8,.3,c,[x,4.1,-6.9],null,"e");H.bx(root,.25,4.2,.4,0xd8dde3,[x+3.45,2.1,-6.95]);for(let i=0;i<4;i++)H.rb(root,.6,1.2+(i%2)*.4,.5,.1,[0xffffff,c,0x15161a,0xffd23a][i],[x-2.2+i*1.4,.8,-7.6],null,"s")});
   H.bx(root,40,.5,2.2,0xe8e4dc,[0,5.4,-6.2]);for(let i=0;i<20;i++)H.bx(root,.05,1.0,.05,0xc0c4cc,[-19+i*2,6.1,-5.2],null,"m");H.bx(root,40,.08,.08,0xc0c4cc,[0,6.6,-5.2],null,"m");H.bx(root,40,.9,.04,0xbfe8ff,[0,6.1,-5.15],null,"g");
   put("plant",-11,-4.6,0,1.5);put("plant",12,-4.6,0,1.5);put("escalator",-13.8,-2.2,-.4,.7)},
  workshop(){floor("concrete",[10,5],0xb0aca4);wall("metal",[10,2],0xa8aeb4);mesh(new T.BoxGeometry(9,6,.2),fmat("metal",[3,4],0x6b7a88),[8,3,-7.05]);
   H.rb(root,8,1.4,1.6,.05,0x6b4424,[-8,.7,-6.1],null,"t:wood");put("vise",-10.5,-6.1,0,.5,{y:1.4});put("toolbox",-6.5,-6.1,0,.8,{y:1.4});put("drill",-8.5,-6.1,0,.7,{y:1.4});
   put("shelf",13,-6.0,0,1,{});put("barrel",-13.5,-4,0,1,{c:"#d3262b"});put("barrel",-12.2,-5.2,0,1,{c:"#2f6fd8"});put("tire",15,-3.6,PI/2,1);put("bulb",-3,-3.5,0,1,{y:2.6,on:1});put("bulb",9,-3.5,0,1,{y:2.6,on:1});
   for(let i=0;i<7;i++)H.bx(root,.3,.02,.3,0x2a2622,[(i*3.7)%22-9,.012,(i*1.9)%5-1],null,"s")},
  desert(){E.sand=0xe2bf86;floor("sand",[16,8],0xffffff,.95);sky();
   const dn=(x,z,sx,sy,sz)=>{const d=mesh(new T.SphereGeometry(1,28,14,0,PI*2,0,PI/2),fmat("sand",[4,2],0xf0d4a0),[x,0,z],null,false);d.scale.set(sx,sy,sz)};
   dn(-22,-24,16,5,8);dn(4,-30,22,7,9);dn(28,-24,14,6,8);dn(-12,-14,7,1.8,4);dn(16,-13,8,2.2,4);dn(-17,4,5,1.2,3);
   put("bush",-12,-6,0,1);put("bush",13,-7,0,1.2);put("rock",-9,-8.5,0,.9);put("rock",11,-9,1,1.2);put("palm",-16,-11,0,1.1);
   if(time==="night"){const R=put("fire_pit",-12.5,-3.6,0,1,{on:1});fx.emit("fire",null,[-12.5,.3,-3.6],{s:.9});light(0xff8a2a,1.6,[-12.5,1.6,-3.4],12)}},
  kitchen(){floor("check",[10,5],0xd8cfe2,.4);wall("tiles",[12,3],0xdcd5e3);
   const cnt=(x0,n)=>{for(let i=0;i<n;i++){H.rb(root,2.0,1.5,1.3,.03,0x6b8aa0,[x0+i*2.05,.75,-6.4],null,"s");H.bx(root,.06,.5,.05,0xc0c4cc,[x0+i*2.05+.6,1.2,-5.72],null,"m");H.rb(root,2.0,1.3,.8,.03,0x6b8aa0,[x0+i*2.05,5.0,-6.75],null,"s")}H.bx(root,n*2.05,.1,1.4,0xe8e2d6,[x0+(n-1)*1.025,1.55,-6.4],null,"t:marble")};
   cnt(-16,5);cnt(6,5);put("fridge",-4.6,-6.2,0,1);put("window",1.5,-7.0,0,1);put("pot",-12,-6.3,0,.6,{y:1.6});put("kettle",10,-6.3,0,.8,{y:1.6});put("toaster",13,-6.3,0,.8,{y:1.6});put("plant",-14,-6.4,0,.7,{y:1.6});
   for(let i=0;i<3;i++)H.cy(root,.5,.7,.5,0x2a2b30,[-8+i*8,8.2,-2.5],null,"s");for(let i=0;i<3;i++)H.sp(root,.25,0xfff2b0,[-8+i*8,7.9,-2.5],null,"e")},
  park(){floor("grass",[16,8],0xffffff,.95);sky();mesh(new T.PlaneGeometry(70,3),fmat("concrete",[20,1],0xd8d0c0),[0,.01,-5.5],[-PI/2,0,0]);[-15,-8,9,16].forEach((x,i)=>put("tree",x,-9-(i%2)*2,0,1.3));put("bush",-11,-6,0,1);put("bush",12,-6.5,0,1);put("lamp_post",3,-7,0,1)},
  beach(){E.sand=0xecd39e;floor("sand",[16,8],0xfff4dc,.95);sky();const sea=mesh(new T.PlaneGeometry(140,40),MD3.std({color:0x2a8fc8,roughness:.15,metalness:.1}),[0,.05,-30],[-PI/2,0,0]);E.ticks.push(t=>{sea.position.y=.05+Math.sin(t*.8)*.05});
   put("umbrella",-12,-5,0,1.2,{c:"#d3262b"});put("umbrella",12,-6,0,1.2,{c:"#2f6fd8"});put("palm",-16,-8,0,1.1);put("palm",17,-7,0,1)},
  school(){floor("planks",[10,5],0xd8b890);wall(null,null,0xe8efe0);H.bx(root,10,4,.1,0x1f4a32,[0,4.6,-7.0]);H.bx(root,10.4,.3,.3,0x9a6a3c,[0,2.5,-6.9]);for(let i=0;i<5;i++)H.bx(root,1.2-i*.1,.05,.05,0xffffff,[-3+i*1.6,5+(i%2)*.7,-6.93],null,"e");
   [[-11,-4.5],[11,-4.5],[-11,-1.5],[12,-1.2]].forEach(([x,z])=>{put("desk",x,z,0,.7);put("chair",x,z+1.1,PI,.75)});put("clock",-8,-6.9,0,1,{y:5.2})},
  farm(){E.sand=0xb99a6a;floor("sand",[14,7],0xd8b890,.95);sky();for(let i=0;i<14;i++){H.bx(root,.15,1.4,.15,0x9a6a3c,[-20+i*3,.7,-6.5]);}H.bx(root,42,.15,.1,0x9a6a3c,[0,1.1,-6.5]);H.bx(root,42,.15,.1,0x9a6a3c,[0,.6,-6.5]);
   mesh(new T.BoxGeometry(8,5,5),MD3.std({color:0xa83a2a,roughness:.9}),[13,2.5,-12],null,true);for(let i=0;i<5;i++)put("palm",-18+i*5.5,-10-(i%2)*2,i,1);put("firewood",-12,-5,0,1)},
  parking(){floor("asphalt",[14,7],0x9a9ca2);sky();for(let i=0;i<9;i++)H.bx(root,.15,.02,4,0xf4f4f4,[-16+i*4,.012,-6],null,"e");["sedan","suv","sedan","pickup"].forEach((k,i)=>put(k,-12+i*7.5,-7.3,0,.85,{c:["#d3262b","#f4f4f4","#2f6fd8","#c0c4cc"][i]}));mesh(new T.BoxGeometry(70,6,.5),fmat("concrete",[16,2],0xc8c4bc),[0,3,-11])}};
 (P[place]||P.desert)();
 /* ---------- light ---------- */
 const ind=E.indoor;const hemi=new T.HemisphereLight(TM.hs,TM.hg,ind?Math.max(.52,TM.hi*.8):TM.hi);root.add(hemi);
 const sun=new T.DirectionalLight(ind?(time==="night"?0xffc890:0xffe2b4):TM.sc,ind?(time==="night"?.85:1.05):TM.si);sun.position.set(TM.sp[0],ind?14:TM.sp[1],TM.sp[2]);sun.target.position.set(1,0,-1);root.add(sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc=sun.shadow.camera;sc.left=-17;sc.right=17;sc.top=14;sc.bottom=-12;sc.near=1;sc.far=60;sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;root.add(sun);E.sun=sun;
 // a power cut is a dimmer: lit (0) -> dark (1); the intro shows the lights GOING out (E.dim)
 const LB={h:hemi.intensity,s:sun.intensity,c:sun.color.clone()},LD={h:ind?.32:.3,s:ind?.18:sun.intensity*.5,c:new T.Color(0x8090c0)};let wh=1,ws=1;
 if(!dark&&ind&&time==="night"){light(0xffc880,1.2,[-4,7,1],22);light(0xffc880,1.0,[8,7,1],22)}
 if(!ind&&time==="night"){const f=new T.DirectionalLight(0x6070b0,.35);f.position.set(-6,8,12);root.add(f)}
 // (from in front of the stage, no shadow: a face turned away from the sun is still a face)
 const fill=new T.DirectionalLight(0xb4b0e4,ind?.36:.3);fill.position.set(3,5,18);root.add(fill);
 const rim=new T.DirectionalLight(TM.rim,TM.ri);rim.position.set(3,2.6,-14);root.add(rim);
 /* ---------- weather ---------- */
 const fogc={clear:null,rain:0x5a6478,dust:0xc9a06a,fog:0xc8ccd2,wind:null}[weather];
 const bgc=new T.Color(TM.sky[2]);
 if(weather==="rain"){fx.emit("rain",null,[0,0,0],{wind:2});wh=.7;ws=.45}
 if(weather==="dust"){fx.emit("sand",null,[0,0,0]);ws=.6}
 E.dim=k=>{k=Math.max(0,Math.min(1,k));hemi.intensity=(LB.h+(LD.h-LB.h)*k)*wh;sun.intensity=(LB.s+(LD.s-LB.s)*k)*ws;fill.intensity=(ind?.36:.3)*(1-.45*k);rim.intensity=TM.ri*(1-.5*k);sun.color.copy(LB.c).lerp(LD.c,k)};E.dim(dark?1:0);E.dark=!!dark;
 if(weather==="wind"){fx.emit("leaves",null,[0,0,0])}
 scene.fog=fogc?new T.Fog(fogc,weather==="fog"?13:12,weather==="fog"?46:52):new T.Fog(ind?0x000000:bgc.getHex(),ind?60:45,ind?120:110);
 E.update=t=>{E.ticks.forEach(f=>f(t))};
 E.dispose=()=>{scene.remove(root);own.forEach(o=>o.dispose&&o.dispose());scene.fog=null};
 return E};
})();
