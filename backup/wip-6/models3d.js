"use strict";
/* ===== MD3: real 3D models (Three.js meshes, not sprites) for every kind in SceneSpec v2 =====
   - cached geometries + PBR materials (MeshStandardMaterial), procedural canvas textures (shemagh, sadu, carpet, tiles…)
   - articulated person rig (thobe/abaya/uniform, shemagh/hijab/helmet…, a face with eyes/brows/mouth) with a pose per state
   - quadruped + bird rigs for animals
   - a generic STATE layer that changes any model physically (sinks into a sand mound, lies on its side, spills a puddle,
     burns with real light, floods, freezes in ice, explodes into its own parts…) and can switch state on the result
   - an analytic particle system (instanced; every particle is a pure function of time, so it never drifts or leaks)
   Kinds are registered by models3d-kinds.js, environments by env3d.js. THREE is passed in by init() (loaded lazily). */
const MD3=(()=>{
let T=null;const GC={},MC={},TX={},KB={},ENVB={};
const rnd=s=>{const x=Math.sin(s*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const hex=c=>typeof c==="number"?c:(typeof c==="string"&&c[0]==="#"?parseInt(c.slice(1),16):0xb0a48a);
function shade(c,k){c=hex(c);let r=c>>16&255,g=c>>8&255,b=c&255;const f=k<0?0:255,a=Math.abs(k);r=Math.round(r+(f-r)*a);g=Math.round(g+(f-g)*a);b=Math.round(b+(f-b)*a);return(r<<16)|(g<<8)|b}
/* ---------- procedural textures ---------- */
function tex(name){if(TX[name])return TX[name];const S=128,cv=document.createElement("canvas");cv.width=cv.height=S;const x=cv.getContext("2d"),R=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)},N=(n,a,b,cl)=>{for(let i=0;i<n;i++){x.fillStyle=cl[i%cl.length];x.globalAlpha=a+rnd(i*3.1)*b;x.fillRect(rnd(i)*S,rnd(i+.5)*S,1+rnd(i*7)*3,1+rnd(i*9)*3)}x.globalAlpha=1};
 let rep=1;
 if(name==="shemagh"){R(0,0,S,S,"#f6f3ec");x.fillStyle="#c8162b";for(let i=0;i<S;i+=32)for(let j=0;j<S;j+=32){x.fillRect(i,j,14,14);x.fillRect(i+16,j+16,14,14);x.fillRect(i+14,j+5,4,4);x.fillRect(i+5,j+14,4,4)}rep=1}
 else if(name==="sadu"){const c=["#8e1b1b","#1d1a18","#f0e6d2","#c8892a"];for(let r=0;r<8;r++){R(0,r*16,S,16,c[r%2]);x.fillStyle=c[2+(r%2)];for(let i=0;i<S;i+=16){x.beginPath();x.moveTo(i,r*16+16);x.lineTo(i+8,r*16+3);x.lineTo(i+16,r*16+16);x.fill()}}rep=2}
 else if(name==="carpet"){R(0,0,S,S,"#8d1c24");x.strokeStyle="#1f2f5a";x.lineWidth=10;x.strokeRect(5,5,S-10,S-10);x.strokeStyle="#e0b45a";x.lineWidth=3;x.strokeRect(14,14,S-28,S-28);x.fillStyle="#1f2f5a";x.beginPath();x.moveTo(64,28);x.lineTo(100,64);x.lineTo(64,100);x.lineTo(28,64);x.fill();x.fillStyle="#e0b45a";x.beginPath();x.moveTo(64,44);x.lineTo(84,64);x.lineTo(64,84);x.lineTo(44,64);x.fill();R(60,60,8,8,"#8d1c24")}
 else if(name==="tiles"){R(0,0,S,S,"#e9e6df");x.fillStyle="#cfcac0";for(let i=0;i<=S;i+=32){x.fillRect(i-1,0,2,S);x.fillRect(0,i-1,S,2)}N(200,.05,.08,["#bdb6a8"]);rep=6}
 else if(name==="check"){for(let i=0;i<4;i++)for(let j=0;j<4;j++)R(i*32,j*32,32,32,(i+j)%2?"#2a2a30":"#eeeae2");rep=6}
 else if(name==="marble"){R(0,0,S,S,"#f1ede6");x.strokeStyle="rgba(150,140,130,.35)";for(let i=0;i<9;i++){x.lineWidth=1+rnd(i)*2;x.beginPath();x.moveTo(rnd(i)*S,0);for(let k=1;k<6;k++)x.lineTo(rnd(i+k)*S,k*S/5);x.stroke()}x.fillStyle="rgba(120,110,100,.25)";for(let i=0;i<=S;i+=64){x.fillRect(i-1,0,2,S);x.fillRect(0,i-1,S,2)}rep=5}
 else if(name==="sand"){R(0,0,S,S,"#e2bf86");N(900,.15,.35,["#c99d5e","#f0d6a5","#b98b4e"]);rep=8}
 else if(name==="asphalt"){R(0,0,S,S,"#3b3d43");N(1200,.15,.4,["#2a2c31","#55585f","#6b6e75"]);rep=6}
 else if(name==="wood"){R(0,0,S,S,"#9a6a3c");for(let i=0;i<S;i+=8){x.fillStyle=i%16?"#8a5c31":"#a87645";x.fillRect(0,i,S,7);x.fillStyle="rgba(60,30,10,.35)";x.fillRect(rnd(i)*S,i+2,20+rnd(i+1)*40,1)}rep=3}
 else if(name==="planks"){R(0,0,S,S,"#a8794a");for(let i=0;i<S;i+=32){x.fillStyle=["#9c6d40","#b4854f","#a1733f","#ad7f4d"][i/32|0];x.fillRect(0,i,S,30);x.fillStyle="#6e4826";x.fillRect(0,i+30,S,2);x.fillRect((rnd(i)*S)|0,i,2,30)}rep=5}
 else if(name==="concrete"){R(0,0,S,S,"#9a9892");N(1000,.08,.25,["#85837d","#adaba4","#77756f"]);x.fillStyle="rgba(40,30,20,.25)";x.beginPath();x.ellipse(40,80,22,12,.3,0,7);x.fill();rep=5}
 else if(name==="grass"){R(0,0,S,S,"#5f9a3a");N(1400,.2,.5,["#4c832c","#78b24a","#3f7424"]);rep=8}
 else if(name==="ctile"){R(0,0,S,S,"#5d6b7a");for(let i=0;i<S;i+=32)for(let j=0;j<S;j+=32)R(i+1,j+1,30,30,(i+j)/32%2?"#56636f":"#617080");rep=7}
 else if(name==="brick"){R(0,0,S,S,"#b9a184");x.fillStyle="#a48a6b";for(let j=0;j<S;j+=16)for(let i=(j/16%2)*16;i<S+32;i+=32)x.fillRect(i-31,j+1,30,14);rep=4}
 else if(name==="stone"){R(0,0,S,S,"#d8c7a6");x.fillStyle="#c4b08c";for(let j=0;j<S;j+=32)for(let i=(j/32%2)*24;i<S+48;i+=48)x.fillRect(i-47,j+1,46,30);rep=3}
 else if(name==="metal"){R(0,0,S,S,"#8f969d");for(let i=0;i<S;i+=16){x.fillStyle="#a7aeb5";x.fillRect(i,0,8,S);x.fillStyle="#737a81";x.fillRect(i+14,0,2,S)}rep=4}
 else if(name==="screen"){const g=x.createLinearGradient(0,0,S,S);g.addColorStop(0,"#3d8bff");g.addColorStop(1,"#13306b");x.fillStyle=g;x.fillRect(0,0,S,S);R(10,12,70,10,"#fff");R(10,30,100,6,"#a9c8ff");R(10,42,90,6,"#a9c8ff");R(10,54,60,6,"#a9c8ff");R(84,70,34,44,"#ffcf3d")}
 else if(name==="lattice"){R(0,0,S,S,"#6b4424");x.fillStyle="#f6e7c4";for(let i=0;i<S;i+=16)for(let j=0;j<S;j+=16){x.beginPath();x.moveTo(i+8,j+2);x.lineTo(i+14,j+8);x.lineTo(i+8,j+14);x.lineTo(i+2,j+8);x.fill()}rep=1}
 else{R(0,0,S,S,"#ccc")}
 const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return TX[name]=t}
/* ---------- pixel-art look: every lit material is cel-shaded (MeshToonMaterial, 3 hard light bands; shiny = 4 bands) ---------- */
let GR=null;function grad(){if(GR)return GR;const mk=v=>{const t=new T.DataTexture(new Uint8Array(v),v.length,1,T.RedFormat);t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;t.userData.keep=1;return t};return GR={d:mk([0,0,0,0,105,200,255,255]),s:mk([0,0,0,0,95,175,230,255])}}
function std(p){const q=Object.assign({},p||{}),shiny=(q.metalness||0)>.3||(q.roughness!=null&&q.roughness<.3);["roughness","metalness","flatShading","envMapIntensity"].forEach(k=>delete q[k]);q.gradientMap=shiny?grad().s:grad().d;return new T.MeshToonMaterial(q)}
/* ---------- materials: c colour, v variant ("" matte, s shiny, m metal, g glass, w water, e emissive, b unlit, t:tex) ---------- */
function mat(c,v){v=v||"";const k=c+"|"+v;if(MC[k])return MC[k];const col=hex(c);let m;
 if(v==="b")m=new T.MeshBasicMaterial({color:col,toneMapped:false});
 else if(v==="bt")m=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.55,depthWrite:false,toneMapped:false});
 else if(v==="g")m=std({color:col,roughness:.08,metalness:.2,transparent:true,opacity:.38,depthWrite:false});
 else if(v==="w")m=std({color:col,roughness:.06,metalness:.1,transparent:true,opacity:.78});
 else if(v==="i")m=std({color:col,roughness:.1,metalness:0,transparent:true,opacity:.5,depthWrite:false});
 else if(v==="e")m=std({color:col,emissive:col,emissiveIntensity:1.1,roughness:.4});
 else if(v==="es"){const t=tex("screen");m=std({color:0xffffff,map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.95,roughness:.3})}
 else if(v==="m")m=std({color:col,roughness:.32,metalness:.55});
 else if(v==="s")m=std({color:col,roughness:.28,metalness:.05});
 else if(v.startsWith("t:"))m=std({color:col,map:tex(v.slice(2)),roughness:.85});
 else m=std({color:col,roughness:.72,metalness:0});
 m.userData.keep=1;return MC[k]=m}
/* ---------- cached geometries ---------- */
const gk=(k,f)=>{if(!GC[k]){GC[k]=f();GC[k].userData.keep=1}return GC[k]};
const GEO={
 box:(w,h,d)=>gk("b"+w+","+h+","+d,()=>new T.BoxGeometry(w,h,d)),
 cyl:(a,b,h,s,open,ts,tl)=>gk("c"+[a,b,h,s,open,ts,tl],()=>new T.CylinderGeometry(a,b,h,s||18,1,!!open,ts||0,tl||Math.PI*2)),
 sph:(r,ws,hs,ps,pl,ts,tl)=>gk("s"+[r,ws,hs,ps,pl,ts,tl],()=>new T.SphereGeometry(r,ws||18,hs||12,ps||0,pl||Math.PI*2,ts||0,tl||Math.PI)),
 cone:(r,h,s)=>gk("k"+[r,h,s],()=>new T.ConeGeometry(r,h,s||18)),
 tor:(R,r,arc,rs,ts)=>gk("t"+[R,r,arc,rs,ts],()=>new T.TorusGeometry(R,r,rs||8,ts||24,arc||Math.PI*2)),
 cap:(r,l)=>gk("p"+[r,l],()=>new T.CapsuleGeometry(r,l,6,14)),
 rbox:(w,h,d,r)=>gk("r"+[w,h,d,r],()=>{r=Math.min(r,w/2-.001,h/2-.001);const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  const b=Math.min(r*.6,d*.25),g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b*.8,bevelSegments:2,curveSegments:4});g.translate(0,0,-(d-2*b)/2);g.computeVertexNormals();return g}),
 lathe:(pts,s)=>gk("l"+pts.join(";")+s,()=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[0],p[1])),s||20)),
 shape:(pts,d)=>gk("x"+pts.join(";")+d,()=>{const s=new T.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g}),
 plane:(w,h)=>gk("pl"+w+","+h,()=>new T.PlaneGeometry(w,h))};
/* mesh helper: H.add(parent, geometry, colour, variant, [x,y,z], [rx,ry,rz], [sx,sy,sz]) */
function add(par,geo,c,v,p,r,s){const m=new T.Mesh(geo,mat(c,v));if(p)m.position.set(p[0]||0,p[1]||0,p[2]||0);if(r)m.rotation.set(r[0]||0,r[1]||0,r[2]||0);if(s)typeof s==="number"?m.scale.setScalar(s):m.scale.set(s[0],s[1],s[2]);
 const tr=v==="g"||v==="b"||v==="bt"||v==="i";m.castShadow=!tr;m.receiveShadow=!tr&&v!=="e";par.add(m);return m}
const grp=par=>{const g=new T.Group();if(par)par.add(g);return g};
const H={grp,add,mat,tex,GEO,shade,rnd,hex,
 bx:(par,w,h,d,c,p,r,v)=>add(par,GEO.box(w,h,d),c,v,p,r),
 rb:(par,w,h,d,rad,c,p,r,v)=>add(par,GEO.rbox(w,h,d,rad),c,v,p,r),
 cy:(par,a,b,h,c,p,r,v,s)=>add(par,GEO.cyl(a,b,h,s),c,v,p,r),
 sp:(par,rad,c,p,sc,v)=>add(par,GEO.sph(rad),c,v,p,null,sc),
 cn:(par,rad,h,c,p,r,v,s)=>add(par,GEO.cone(rad,h,s),c,v,p,r),
 to:(par,R,r,c,p,rot,v,arc)=>add(par,GEO.tor(R,r,arc),c,v,p,rot),
 cp:(par,r,l,c,p,rot,v)=>add(par,GEO.cap(r,l),c,v,p,rot),
 la:(par,pts,c,p,v,s)=>add(par,GEO.lathe(pts,s),c,v,p),
 /* a wheel (tyre + rim) on a pivot that spins around its axle (z axis) */
 wheel:(par,r,w,p)=>{const pv=grp(par);pv.position.set(p[0],p[1],p[2]);const t=add(pv,GEO.cyl(r,r,w,18),0x1d1d21,"",null,[Math.PI/2,0,0]);add(pv,GEO.cyl(r*.58,r*.58,w+.02,12),0xc8ccd2,"m",null,[Math.PI/2,0,0]);add(pv,GEO.box(r*.9,r*.16,w+.04),0x8a9098,"m");return pv}};
/* =====================================================================================
   PERSON RIG — faces +z. Height ~3.45 (adult). look: dress type, colours, headwear.
   ===================================================================================== */
const SKIN=[0xc98f62,0xb47a50,0xd9a273,0x9c6a45];
const LOOK={
 man:{dress:"thobe",body:0xf6f3ec,head:"shemagh",beard:0x2a1d14},
 elder:{dress:"thobe",body:0xe9e2d0,head:"shemagh",beard:0xeeeeee,stoop:.18,cane:1},
 guest:{dress:"thobe",body:0xf2efe8,head:"ghutra",beard:0x2a1d14},
 groom:{dress:"thobe",body:0xf6f3ec,head:"shemagh",beard:0x1a120c,bisht:0x1a1a1c},
 boss:{dress:"thobe",body:0xf2efe8,head:"ghutra",beard:0x3a2a1c,bisht:0x6b4a2a,glasses:1},
 woman:{dress:"abaya",body:0x17161b,head:"hijab",hcol:0x17161b},
 grandma:{dress:"abaya",body:0x2b2630,head:"hijab",hcol:0x3b3540,stoop:.2,glasses:1},
 bride:{dress:"gown",body:0xfbf8f2,head:"veil",hcol:0xffffff},
 boy:{dress:"pants",body:0x2f6fd8,legs:0x2a2f3a,head:"cap",hcol:0xd3262b,scale:.64,hair:0x241812},
 girl:{dress:"gown",body:0xf06aa8,head:"hair",hcol:0x3a2414,scale:.6,pony:1},
 police:{dress:"pants",body:0x55603a,legs:0x3f472b,head:"beret",hcol:0x2d3a1f,belt:1,beard:0x1a120c},
 security:{dress:"pants",body:0x23252b,legs:0x1b1c21,head:"cap",hcol:0x15161a,belt:1},
 worker:{dress:"pants",body:0x2f5fa8,legs:0x2f5fa8,head:"helmet",hcol:0xf5c518,vest:0xff8a1e},
 chef:{dress:"pants",body:0xf7f7f7,legs:0x2a2a30,head:"toque",hcol:0xffffff},
 dj:{dress:"pants",body:0x7a2fd8,legs:0x1b1c21,head:"phones",hcol:0x15161a,hair:0x15161a}};
function person(kind,opt){opt=opt||{};const L=Object.assign({},LOOK[kind]||LOOK.man);if(opt.c)L.body=hex(opt.c);
 const sk=SKIN[(opt.seed|0)%SKIN.length],root=grp(),body=grp(root),spine=grp(body),R={root,body,spine,kind,L,sk};
 const pants=L.dress==="pants",skirtC=L.body;
 body.position.y=1.5;
 // legs (hip pivots) + feet
 const leg=s=>{const pv=grp(body);pv.position.set(s*.22,0,0);add(pv,GEO.cap(.16,.95),pants?L.legs:skirtC,"",[0,-.7,0]);add(pv,GEO.box(.3,.18,.52),pants?0x1d1d22:0x3a2a1c,"",[0,-1.42,.1]);return pv};
 R.legL=leg(1);R.legR=leg(-1);
 if(!pants){const sk2=L.dress==="gown"?GEO.cyl(.47,.95,1.5,22):GEO.cyl(.47,.62,1.47,22);R.skirt=add(body,sk2,skirtC,L.dress==="gown"?"s":"",[0,-.72,0]);R.skirt.scale.z=.8;R.skH=L.dress==="gown"?1.5:1.47;
  if(L.dress==="thobe"){add(spine,GEO.box(.05,.5,.02),0xd6d2c8,"",[0,.65,.43])}}
 // torso
 add(spine,GEO.cyl(.5,.47,1.0,20),L.body,"",[0,.48,0],null).scale.z=.78;
 add(spine,GEO.sph(.5,20,10,0,Math.PI*2,0,Math.PI/2),L.body,"",[0,.96,0],null,[1,.38,.78]);
 if(L.vest){add(spine,GEO.cyl(.53,.5,.8,20,true),L.vest,"",[0,.5,0]).scale.z=.82;add(spine,GEO.box(.9,.06,.84),0xd9ff3a,"e",[0,.62,0])}
 if(L.belt){add(spine,GEO.cyl(.5,.5,.12,20),0x1a1a1a,"",[0,.04,0]).scale.z=.8;add(spine,GEO.box(.14,.1,.05),0xd4a531,"m",[0,.04,.4])}
 if(kind==="police"||kind==="security"){add(spine,GEO.box(.18,.18,.04),kind==="police"?0xd4a531:0xc0c4cc,"m",[.22,.7,.39])}
 if(L.bisht){const bg=grp(spine);bg.position.y=.9;R.bisht=bg;add(bg,GEO.cyl(.56,.78,2.2,22,true,Math.PI*.18,Math.PI*1.64),L.bisht,"",[0,-1.1,0],[0,0,0]).scale.z=.85;
  [-1,1].forEach(s=>add(bg,GEO.box(.05,2.1,.05),0xd4a531,"m",[s*.2,-1.05,.5]))}
 if(kind==="chef"){[0,1,2].forEach(i=>add(spine,GEO.sph(.05),0x333333,"",[.12,.75-i*.2,.4]))}
 if(kind==="groom"||kind==="bride"){}
 // neck + head
 add(spine,GEO.cyl(.13,.15,.2,10),sk,"",[0,1.05,0]);
 const head=grp(spine);head.position.y=1.1;R.head=head;
 add(head,GEO.sph(.42,22,16),sk,"",[0,.42,0],null,[1,1.04,1]);
 add(head,GEO.sph(.06,8,6),shade(sk,-.08),"",[0,.42,.42]);
 [-1,1].forEach(s=>add(head,GEO.sph(.08,8,6),sk,"",[s*.41,.42,0],null,[.5,1,1]));
 // face parts (switched by expression)
 const face=grp(head);R.face=face;const F={};
 const eyes=grp(face);F.eyes=eyes;[-1,1].forEach(s=>{add(eyes,GEO.sph(.085,10,8),0xffffff,"s",[s*.15,.48,.36],null,[1,1.1,.55]);add(eyes,GEO.sph(.048,8,6),0x111111,"",[s*.15,.47,.405])});
 const shut=grp(face);F.shut=shut;[-1,1].forEach(s=>add(shut,GEO.box(.16,.03,.03),0x111111,"",[s*.15,.47,.395]));
 const xe=grp(face);F.xe=xe;[-1,1].forEach(s=>{add(xe,GEO.box(.16,.03,.03),0x111111,"",[s*.15,.47,.395],[0,0,.7]);add(xe,GEO.box(.16,.03,.03),0x111111,"",[s*.15,.47,.395],[0,0,-.7])});
 const happy=grp(face);F.happy=happy;[-1,1].forEach(s=>add(happy,GEO.tor(.06,.018,Math.PI),0x111111,"",[s*.15,.45,.39]));
 F.brows=[-1,1].map(s=>add(face,GEO.box(.17,.035,.03),L.beard||L.hair||0x2a1d14,"",[s*.15,.6,.385]));
 const M={};F.m=M;
 M.n=add(face,GEO.box(.16,.03,.03),0x4a1a1a,"",[0,.25,.405]);
 M.smile=add(face,GEO.tor(.1,.022,Math.PI),0x4a1a1a,"",[0,.29,.4],[0,0,Math.PI]);
 M.frown=add(face,GEO.tor(.09,.022,Math.PI),0x4a1a1a,"",[0,.2,.4]);
 M.o=add(face,GEO.sph(.075,10,8),0x3a0d12,"",[0,.24,.39],null,[1,1.25,.5]);
 M.grin=grp(face);add(M.grin,GEO.sph(.14,12,8,0,Math.PI*2,Math.PI/2,Math.PI/2),0x3a0d12,"",[0,.3,.36],null,[1,.8,.5]);add(M.grin,GEO.box(.2,.04,.03),0xffffff,"",[0,.28,.42]);
 R.F=F;
 // facial hair
 if(L.beard)add(head,GEO.sph(.36,16,10,0,Math.PI*2,Math.PI*.62,Math.PI*.38),L.beard,"",[0,.36,.05],null,[1.02,1,1]);
 if(L.glasses){[-1,1].forEach(s=>add(head,GEO.tor(.08,.014),0x222222,"m",[s*.15,.48,.42]));add(head,GEO.box(.1,.02,.02),0x222222,"",[0,.5,.42])}
 // headwear
 const hw=L.head;
 if(hw==="shemagh"||hw==="ghutra"){const tx=hw==="shemagh"?"t:shemagh":"";const cc=hw==="shemagh"?0xffffff:0xf7f6f2;
  add(head,GEO.sph(.47,20,12,0,Math.PI*2,0,Math.PI*.55),cc,tx,[0,.46,0]);
  add(head,GEO.cyl(.48,.66,1.0,22,true,Math.PI*.32,Math.PI*1.36),cc,tx,[0,.08,-.02],[0,0,0]);
  add(head,GEO.tor(.37,.055,0,8,28),0x111111,"",[0,.78,0],[Math.PI/2,0,0]);add(head,GEO.tor(.37,.05,0,8,28),0x111111,"",[0,.88,0],[Math.PI/2,0,0])}
 else if(hw==="hijab"||hw==="veil"){const c=L.hcol;add(head,GEO.sph(.47,20,12,0,Math.PI*2,0,Math.PI*.6),c,hw==="veil"?"s":"",[0,.44,0]);
  add(head,GEO.cyl(.47,.62,.9,22,true,Math.PI*.22,Math.PI*1.56),c,"",[0,.12,0]);if(hw==="veil"){add(head,GEO.cyl(.5,.9,2.4,22,true,Math.PI*.5,Math.PI),0xffffff,"i",[0,-.6,-.05]);add(head,GEO.tor(.3,.03),0xd4a531,"m",[0,.88,0],[Math.PI/2,0,0])}}
 else if(hw==="hair"){add(head,GEO.sph(.45,20,12,0,Math.PI*2,0,Math.PI*.58),L.hcol,"",[0,.44,-.02]);add(head,GEO.box(.8,.7,.2),L.hcol,"",[0,.25,-.3]);
  if(L.pony)[-1,1].forEach(s=>{add(head,GEO.sph(.16),L.hcol,"",[s*.48,.55,-.1]);add(head,GEO.sph(.06),0xf5c518,"",[s*.42,.62,-.05])})}
 else if(hw==="cap"){add(head,GEO.sph(.45,20,12,0,Math.PI*2,0,Math.PI*.5),L.hcol,"",[0,.5,0]);add(head,GEO.box(.5,.05,.35),L.hcol,"",[0,.56,.45]);if(L.hair)add(head,GEO.box(.7,.2,.1),L.hair,"",[0,.35,-.38])}
 else if(hw==="beret"){add(head,GEO.sph(.46,18,10),L.hcol,"",[.06,.78,0],[0,0,-.25],[1.05,.38,1.02]);add(head,GEO.box(.12,.12,.04),0xd4a531,"m",[-.2,.8,.38])}
 else if(hw==="helmet"){add(head,GEO.sph(.5,20,12,0,Math.PI*2,0,Math.PI*.5),L.hcol,"s",[0,.5,0]);add(head,GEO.cyl(.62,.62,.05,22),L.hcol,"s",[0,.52,.04]);add(head,GEO.box(.1,.3,.9),shade(L.hcol,-.15),"",[0,.82,0])}
 else if(hw==="toque"){add(head,GEO.cyl(.36,.4,.55,18),0xffffff,"",[0,1.05,0]);add(head,GEO.sph(.45,16,10),0xffffff,"",[0,1.35,0],null,[1,.6,1])}
 else if(hw==="phones"){add(head,GEO.sph(.44,20,12,0,Math.PI*2,0,Math.PI*.5),L.hair,"",[0,.46,0]);add(head,GEO.tor(.47,.05,Math.PI),0x15161a,"",[0,.42,0]);[-1,1].forEach(s=>add(head,GEO.cyl(.14,.14,.12,14),0x7a2fd8,"s",[s*.46,.42,0],[0,0,Math.PI/2]))}
 // arms: shoulder pivot -> upper arm -> elbow pivot -> forearm -> hand
 const sleeve=L.bisht&&kind!=="boss"?L.body:L.body;
 const arm=s=>{const sh=grp(spine);sh.position.set(s*.6,.85,0);add(sh,GEO.cap(.15,.42),sleeve,"",[0,-.32,0]);const el=grp(sh);el.position.y=-.66;add(el,GEO.cap(.135,.38),sleeve,"",[0,-.26,0]);add(el,GEO.sph(.15,12,10),sk,"",[0,-.62,0]);const hd=new T.Object3D();hd.position.set(0,-.66,.05);el.add(hd);return{sh,el,hd}};
 const aL=arm(1),aR=arm(-1);R.aL=aL;R.aR=aR;R.hand=aR.hd;R.handL=aL.hd;
 if(L.cane){const c=grp(aL.hd);add(c,GEO.cyl(.035,.035,1.12,8),0x6b4424,"",[0,-.46,.05]);add(c,GEO.tor(.09,.035,Math.PI),0x6b4424,"",[0,.12,.05]);R.cane=c}
 // props for poses
 const ph=grp(aR.hd);add(ph,GEO.rbox(.24,.44,.05,.04),0x1a1a1f,"s",[0,0,.04]);add(ph,GEO.box(.2,.36,.01),0x6fb7ff,"e",[0,0,.075]);add(ph,GEO.sph(.03,6,4),0xff2a2a,"e",[.07,.17,-.0]);ph.rotation.x=-.3;ph.visible=false;R.phone=ph;
 const box=grp(root);add(box,GEO.rbox(.9,.7,.7,.04),0xc89a5b,"",[0,0,0]);add(box,GEO.box(.92,.08,.2),0xe8d6a8,"",[0,.33,0]);box.position.set(0,2.1,.75);box.visible=false;R.box=box;
 const exc=grp(head);add(exc,GEO.cyl(.08,.04,.42,8),0xff2a2a,"e",[0,.32,0]);add(exc,GEO.sph(.07,8,6),0xff2a2a,"e",[0,0,0]);exc.position.set(.1,1.25,0);exc.visible=false;R.exc=exc;
 const sc=(L.scale||1)*(opt.s||1);root.scale.setScalar(sc);R.h=3.5*sc;R.top=3.5*sc;R.w=1.3*sc;R.dep=L.dress==="gown"?.84:L.bisht?.74:.66;R.wid=L.dress==="gown"?1.02:L.bisht?.9:.88;
 R.tw=0;return R}
/* expression: eyes (o open, w wide, c closed, x dizzy, h happy), mouth (n, smile, frown, o, grin, talk), brows (n, up, angry, sad) */
function face(R,e,m,b,t){const F=R.F;if(!F)return;F.eyes.visible=e==="o"||e==="w";F.shut.visible=e==="c";F.xe.visible=e==="x";F.happy.visible=e==="h";
 if(F.eyes.visible){const s=e==="w"?1.35:1;F.eyes.scale.set(s,s,1);F.eyes.position.y=e==="w"?-.16:0}
 const M=F.m;const talk=m==="talk";for(const k in M)M[k].visible=false;(M[talk?(Math.sin(t*14)>0?"o":"n"):m]||M.n).visible=true;if(talk&&M.o.visible)M.o.scale.set(1,.7,.5);else M.o.scale.set(1,1.25,.5);
 const by={n:[.6,0],up:[.66,0],angry:[.58,.35],sad:[.6,-.3]}[b]||[.6,0];F.brows.forEach((br,i)=>{br.position.y=by[0];br.rotation.z=(i?-1:1)*by[1]})}
const lerp=(a,b,k)=>a+(b-a)*k;
/* person poses — st: state, t: time, ph: phase offset. Sets every joint every frame (no accumulated drift). */
const PKEYS=["eL","eR","lL","lR","y","rx","rz","lx","ly","lz","sky","skp","skx","bs"],PARR=["sp","hd","L","Rr"];
function poseCopy(P){const o={};PKEYS.forEach(k=>o[k]=P[k]);PARR.forEach(k=>o[k]=P[k].slice());return o}
function poseLerp(P,F,e){PKEYS.forEach(k=>{P[k]=F[k]+(P[k]-F[k])*e});PARR.forEach(k=>{for(let i=0;i<3;i++)P[k][i]=F[k][i]+(P[k][i]-F[k][i])*e})}
function pose(R,st,t,ph){t+=ph||0;const P={sp:[0,0,0],hd:[0,0,0],L:[.08,0,0],Rr:[.08,0,0],eL:0,eR:0,lL:0,lR:0,y:0,rx:0,rz:0,lx:0,ly:0,lz:0,sky:1,skp:-.72,skx:1,bs:1,jit:0};
 const s=Math.sin,a=Math.abs;let ex=["o","n","n"],fx=null,prop=null;
 switch(st){
  case"walk":P.lL=s(t*6)*.5;P.lR=-P.lL;P.L=[.08,-s(t*6)*.45,0];P.Rr=[.08,s(t*6)*.45,0];P.y=a(s(t*12))*.06;ex=["o","smile","n"];break;
  case"run":P.lL=s(t*11)*.95;P.lR=-P.lL;P.L=[.15,-s(t*11)*1.1,0];P.Rr=[.15,s(t*11)*1.1,0];P.eL=P.eR=1.3;P.sp[0]=.28;P.y=a(s(t*11))*.22;ex=["w","o","up"];fx="sweat";break;
  case"panic":P.L=[2.5+s(t*20)*.35,.2,0];P.Rr=[2.5-s(t*20)*.35,.2,0];P.eL=P.eR=.35+s(t*20)*.2;P.hd[1]=s(t*12)*.35;P.y=a(s(t*16))*.12;P.lL=s(t*16)*.25;P.lR=-P.lL;ex=["w","o","up"];fx="sweat";break;
  case"cry":P.L=[.35,2.1,0];P.Rr=[.35,2.1,0];P.eL=P.eR=2.1;P.hd[0]=.38;P.sp[0]=.15;P.sp[2]=s(t*18)*.04;ex=["c","frown","sad"];fx="tears";break;
  case"laugh":P.sp[0]=-.22+s(t*14)*.06;P.hd[0]=-.3;P.L=[.5,.6,0];P.Rr=[.5,.6,0];P.eL=P.eR=1.6;P.y=a(s(t*14))*.08;ex=["h","grin","up"];break;
  case"sit":P.lL=P.lR=1.18;P.y=-.95;P.sky=.55;P.skp=-.45;P.bs=.62;P.L=[.15,.4,0];P.Rr=[.15,.4,0];P.eL=P.eR=.6;ex=["o","n","n"];break;
  case"point":P.Rr=[.25,1.55,0];P.eR=.1;P.L=[.35,.15,0];P.eL=1.4;P.hd[1]=s(t*2)*.1;ex=["w","o","angry"];break;
  case"angry":P.Rr=[.3,2.6+s(t*16)*.25,0];P.eR=1.2;P.L=[.6,.3,0];P.eL=1.7;P.sp[0]=.12;P.y=a(s(t*8))*.1;ex=["o","frown","angry"];fx="steam";break;
  case"faint":P.rz=Math.PI/2;P.ly=R.wid||.76;P.lx=1.5;P.L=[.12,.55,0];P.Rr=[.1,1.1,0];P.eL=.5;P.eR=.3;P.lL=.25;P.lR=-.15;P.hd[2]=.25;ex=["x","o","n"];fx="stars";break;
  case"dance":P.L=[1.2+s(t*8)*1.1,.2,0];P.Rr=[1.2-s(t*8)*1.1,.2,0];P.eL=P.eR=.6;P.sp[2]=s(t*8)*.15;P.y=a(s(t*8))*.3;P.lL=s(t*8)*.4;P.lR=-P.lL;ex=["h","grin","up"];fx="notes";break;
  case"sleep":P.rx=-Math.PI/2;P.rz=Math.PI/2;P.ly=R.dep||.42;P.lx=1.5;P.L=[.2,.15,0];P.Rr=[.25,.3,0];P.eR=.4;P.sp[0]=s(t*1.6)*.025;P.hd[2]=.2;ex=["c","o","n"];fx="zzz";break;
  case"sitf":P.lL=P.lR=1.45;P.lz=.38;P.y=-1.22;P.sky=.26;P.skp=-.14;P.skx=1.3;P.bs=.44;P.L=[.22,.55,0];P.Rr=[.22,.55,0];P.eL=P.eR=.95;P.sp[0]=.06+s(t*1.7)*.015;P.hd[1]=s(t*.8)*.15;ex=["o","n","n"];break;
  case"shocked":P.L=[1.25,.45,0];P.Rr=[1.25,.45,0];P.eL=P.eR=.5;P.sp[0]=-.15;P.y=Math.max(0,s(t*3))*.1;ex=["w","o","up"];prop="exc";break;
  case"clap":{const k=a(s(t*12));P.L=[.15+k*.35,1.25,0];P.Rr=[.15+k*.35,1.25,0];P.eL=P.eR=1.05;P.y=k*.05;ex=["h","smile","up"];break}
  case"phone":P.Rr=[.5,.9,0];P.eR=2.45;P.L=[.15,.1,0];P.hd[2]=.12;P.hd[1]=-.15;ex=["o","talk","up"];prop="phone";break;
  case"film":P.Rr=[-.05,1.45,0];P.eR=.75;P.L=[-.1,1.4,0];P.eL=.85;P.hd[0]=.05;ex=["h","grin","up"];prop="film";break;
  case"cough":P.Rr=[.3,1.9,0];P.eR=2.2;P.sp[0]=.15+a(s(t*9))*.25;P.L=[.1,.2,0];ex=["c","o","sad"];fx="cough";break;
  case"sweat":P.Rr=[.6,2.6,0];P.eR=1.9+s(t*6)*.25;P.L=[.1,0,0];P.hd[0]=-.1;ex=["o","o","sad"];fx="sweat";break;
  case"eat":P.Rr=[.25,1.6+s(t*5)*.4,0];P.eR=1.9;P.L=[.3,.8,0];P.eL=1.6;ex=["h","talk","n"];break;
  case"carry":P.L=[.15,.9,0];P.Rr=[.15,.9,0];P.eL=P.eR=.4;P.lL=s(t*6)*.2;P.lR=-P.lL;ex=["o","n","n"];prop="box";break;
  case"wave":P.Rr=[2.6+s(t*9)*.35,0,0];P.eR=.3;P.L=[.1,0,0];ex=["h","smile","up"];break;
  case"hide":P.L=[.3,2.2,0];P.Rr=[.3,2.2,0];P.eL=P.eR=2.3;P.sp[0]=.45;P.y=-.1;P.lL=P.lR=-.62;P.sky=.78;P.skp=-.57;ex=["c","frown","sad"];break;
  case"shiver":P.L=[-.3,.95,0];P.Rr=[-.3,.95,0];P.eL=P.eR=2.1;P.jit=.05;ex=["w","frown","sad"];fx="breath";break;
  case"stuck":P.Rr=[.4,2.3+s(t*5)*.4,0];P.L=[.4,2.3-s(t*5)*.4,0];P.eL=P.eR=.4;P.sp[0]=.15;P.y=-.9;P.sp[2]=s(t*5)*.1;ex=["w","o","up"];fx="sweat";break;
  // hero action poses (the solution is acted out on the problem itself)
  case"windup":P.Rr=[.3,3.45+s(t*9)*.05,0];P.eR=1.55;P.L=[.25,1.25,0];P.eL=.15;P.sp=[-.16,-.5,0];P.hd[1]=.3;P.lL=.45;P.lR=-.3;ex=["o","grin","angry"];break;
  case"throw":P.Rr=[.12,1.1,0];P.eR=.12;P.L=[.35,-.3,0];P.eL=.4;P.sp=[.4,.5,0];P.hd[0]=-.18;P.lL=-.3;P.lR=.55;ex=["w","o","up"];break;
  case"reach":P.L=[.05,1.5+s(t*7)*.08,0];P.Rr=[.05,1.5-s(t*7)*.08,0];P.eL=P.eR=.12;P.sp[0]=.32;P.lL=.38;P.lR=-.3;ex=["o","grin","n"];break;
  case"pull":P.L=[.02,1.25,0];P.Rr=[.02,1.35,0];P.eL=P.eR=.4;P.sp[0]=-.42+s(t*9)*.05;P.lL=.55+s(t*7)*.25;P.lR=-.45-s(t*7)*.25;P.y=-.15;ex=["c","frown","angry"];fx="sweat";break;
  case"spray":P.Rr=[.05,1.45,0];P.eR=.2;P.L=[.18,1.15,0];P.eL=.75;P.sp[0]=.1;P.lL=.3;P.lR=-.25;P.jit=.014;ex=["o","grin","angry"];break;
  case"spin":P.Rr=[.15,3.05,0];P.eR=.25+s(t*16)*.2;P.L=[.5,.35,0];P.sp[1]=s(t*16)*.22;P.sp[2]=-.1;P.y=a(s(t*16))*.05;ex=["h","grin","up"];break;
  // the plan's verbs, acted out with the body (the item, when there is one, rides in the right hand)
  case"hit":{const k=(t*1.9)%1,up=k<.62,u=up?k/.62:(k-.62)/.38;P.Rr=[.18,up?1.6+u*1.75:Math.max(.85,3.35-u*9),0];P.eR=up?.5+u*.6:.15;P.L=[.35,.75,0];P.eL=1.1;P.sp=[up?-.18*u:.38,up?-.25*u:.12,0];P.hd[0]=up?-.1:.15;P.lL=.4;P.lR=-.25;ex=["o","grin","angry"];break}
  case"hammer":{const k=(t*3.6)%1,up=k<.6,u=up?k/.6:(k-.6)/.4;P.Rr=[.12,up?1.15+u*1.25:Math.max(1.05,2.4-u*5),0];P.eR=1.05;P.L=[.12,1.15,0];P.eL=.85;P.sp[0]=.34;P.hd[0]=.3;P.lL=.25;P.lR=-.2;ex=["o","n","angry"];break}
  case"kick":{const k=(t*1.4)%1;P.lR=k<.38?-.75*(k/.38):k<.55?-.75+(k-.38)/.17*2.4:Math.max(0,1.65-(k-.55)*3.6);P.lL=-.08;P.L=[1.05,.35,0];P.Rr=[1.05,.35,0];P.eL=P.eR=.3;P.sp[0]=k<.38?.15:-.22;P.hd[0]=.15;ex=["w","grin","angry"];break}
  case"push":P.Rr=[.12,1.5,0];P.L=[.12,1.5,0];P.eL=P.eR=.25+s(t*7)*.12;P.sp[0]=.5;P.lL=.55;P.lR=-.65;P.jit=.012;P.hd[0]=-.2;ex=["c","frown","angry"];fx="sweat";break;
  case"lift":P.L=[.22,2.75+s(t*3)*.12,0];P.Rr=[.22,2.75-s(t*3)*.12,0];P.eL=P.eR=.45;P.sp[0]=-.12;P.y=-.06+a(s(t*3))*.06;P.lL=.15;P.lR=-.15;P.hd[0]=-.3;ex=["c","grin","up"];fx="sweat";break;
  case"sweep":P.Rr=[.25+s(t*6)*.55,.75,0];P.L=[.25-s(t*6)*.55,.85,0];P.eL=P.eR=.35;P.sp=[.4,s(t*6)*.32,0];P.hd[0]=.25;P.lL=.3;P.lR=-.2;ex=["o","n","n"];break;
  case"dig":{const k=(t*2.2)%1,dn=k<.45?k/.45:1-(k-.45)/.55;P.Rr=[.12,.55+dn*1.1,0];P.L=[.12,.7+dn*1.1,0];P.eL=P.eR=.5;P.sp[0]=.25+dn*.55;P.lL=.45;P.lR=-.35;P.y=-dn*.08;ex=["c","frown","n"];fx=dn>.8?"sweat":null;break}
  case"wipe":P.Rr=[.25+s(t*8)*.38,1.35+Math.cos(t*8)*.32,0];P.eR=.55;P.L=[.35,.45,0];P.eL=.6;P.sp[0]=.28;P.hd[0]=.2;P.lL=.25;P.lR=-.2;ex=["o","smile","n"];break;
  case"pour":P.Rr=[.18,2.35,0];P.eR=.95+s(t*3)*.05;P.L=[.35,.95,0];P.eL=.5;P.sp[0]=.08;P.hd=[.12,.1,0];P.lL=.2;P.lR=-.15;ex=["o","grin","n"];break;
  case"squeeze":P.L=[.02,1.35,0];P.Rr=[.02,1.35,0];P.eL=P.eR=1.25+s(t*15)*.16;P.sp[0]=.15;P.jit=.022;P.hd[0]=-.1;ex=["c","grin","angry"];fx="sweat";break;
  case"shake":P.L=[.18,2.25+s(t*19)*.28,0];P.Rr=[.18,2.25-s(t*19)*.28,0];P.eL=P.eR=.55;P.y=a(s(t*19))*.06;P.jit=.02;ex=["h","grin","up"];break;
  case"cut":P.Rr=[.1,1.3+s(t*15)*.28,0];P.eR=.6;P.L=[.22,1.05,0];P.eL=.95;P.sp[0]=.32;P.hd[0]=.28;ex=["o","n","angry"];break;
  case"stir":P.Rr=[.22+Math.cos(t*7)*.28,1.2+s(t*7)*.25,0];P.eR=1.1;P.L=[.15,1.0,0];P.eL=1.05;P.sp[0]=.26;P.hd[0]=.25;ex=["o","smile","n"];break;
  case"press":P.Rr=[.05,1.55,0];P.eR=.05+a(s(t*5))*.25;P.L=[.22,.25,0];P.eL=.5;P.sp[0]=.3+a(s(t*5))*.08;P.hd[0]=.1;ex=["o","n","up"];break;
  case"shout":P.L=[.28,1.95,0];P.Rr=[.28,1.95,0];P.eL=P.eR=2.25;P.sp[0]=.32+s(t*11)*.06;P.hd[0]=-.28;P.lL=.4;P.lR=-.3;ex=["w","o","angry"];break;
  case"sing":P.Rr=[.3,1.85,0];P.eR=2.15;P.L=[1.35+s(t*3)*.35,.45,0];P.eL=.3;P.sp[2]=s(t*3)*.14;P.hd=[-.2,0,s(t*3)*.12];P.y=a(s(t*6))*.07;P.lL=s(t*3)*.15;P.lR=-P.lL;ex=["h","talk","up"];fx="notes";break;
  case"pray":P.L=[.5,2.55+s(t*2)*.05,0];P.Rr=[.5,2.55-s(t*2)*.05,0];P.eL=P.eR=.5;P.hd[0]=-.38;P.sp[0]=-.12;P.y=s(t*2)*.03;ex=["c","smile","up"];break;
  case"scare":P.L=[.65,2.6,0];P.Rr=[.65,2.6,0];P.eL=P.eR=1.45+s(t*12)*.12;P.sp[0]=.42+s(t*6)*.05;P.lL=.45;P.lR=-.35;P.hd[0]=-.15;ex=["w","grin","angry"];break;
  case"hop":{const h=Math.max(0,s(t*7));P.y=h*.95;P.L=[.65,2.3,0];P.Rr=[.65,2.3,0];P.eL=P.eR=.3;P.lL=P.lR=h>.15?.65:-.1;P.sp[0]=h>.15?.15:.3;ex=["h","grin","up"];break}
  case"climb":{const k=t*5;P.L=[.15,2.85+s(k)*.32,0];P.Rr=[.15,2.85-s(k)*.32,0];P.eL=P.eR=.5;P.lL=.85+s(k)*.55;P.lR=.85-s(k)*.55;P.y=.25+a(s(k))*.12;P.sp[0]=.2;P.hd[0]=-.35;ex=["c","frown","up"];fx="sweat";break}
  case"tie":P.L=[.3+Math.cos(t*9)*.3,1.3+s(t*9)*.3,0];P.Rr=[.3-Math.cos(t*9)*.3,1.3-s(t*9)*.3,0];P.eL=P.eR=.8;P.sp[0]=.32;P.hd[0]=.25;P.lL=.25;P.lR=-.2;ex=["o","n","angry"];break;
  case"give":P.L=[.08,1.25,0];P.Rr=[.08,1.25,0];P.eL=P.eR=.3;P.sp[0]=.2;P.hd[0]=.08;ex=["h","smile","up"];break;
  case"put":P.Rr=[.1,1.05,0];P.L=[.1,.95,0];P.eL=P.eR=.2;P.sp[0]=.85;P.lL=.35;P.lR=.35;P.y=-.18;P.hd[0]=-.2;ex=["o","n","n"];break;
  case"cheer":P.L=[.55,2.75,0];P.Rr=[.55,2.75,0];P.eL=P.eR=.15;P.y=a(s(t*9))*.24;P.lL=a(s(t*9))*.3;P.lR=P.lL;ex=["h","grin","up"];break;
  // carried by something: at the controls (a pad in both hands before his chest) · balancing on what flies him · hanging from it by one hand
  case"steer":{const k=s(t*2.6);P.L=[-.1,.95+k*.06,0];P.Rr=[-.1,.95-k*.06,0];P.eL=P.eR=.95;P.sp=[.1,0,k*.07];P.hd=[.05,k*.12,0];P.lL=.3;P.lR=-.22;P.y=-.04;ex=["h","grin","up"];break}
  case"surf":{const k=s(t*2.4);P.L=[1.3+k*.16,.15,0];P.Rr=[1.3-k*.16,.15,0];P.eL=P.eR=.2;P.sp=[.12,0,k*.1];P.hd[0]=-.1;P.lL=.36;P.lR=-.28;P.y=-.05;ex=["h","grin","up"];break}
  case"float":{const k=s(t*2);P.Rr=[.1,3+k*.04,0];P.eR=.06;P.L=[.7+k*.2,.2,0];P.eL=.3;P.sp=[-.04,0,k*.08];P.hd[0]=-.15;P.lL=.25+k*.15;P.lR=-.12+k*.15;ex=["h","grin","up"];break}
  case"oops":P.L=[.5,2.6,0];P.Rr=[.5,2.6,0];P.eL=P.eR=2.25;P.sp[0]=.2;P.hd[0]=.25;P.y=-a(s(t*10))*.05;ex=["w","o","sad"];fx="sweat";break;
  default:P.L=[.08+s(t*1.7)*.02,0,0];P.Rr=[.08,0,0];P.hd[1]=s(t*.8)*.15;P.sp[0]=s(t*1.7)*.015;ex=["o","n","n"]}
 if(R.L.stoop&&st!=="faint"&&st!=="sleep")P.sp[0]+=R.L.stoop;
 // a new state blends in over .32s from the last pose shown (no snapping: the fainting man falls over, the crying boy lifts his head)
 if(R._ps!==st){if(R._lp&&R._ps!=null){R._bf=R._lp;R._bt=t;R._bfs=R._ps}R._ps=st}
 if(R._bf){if(t<R._bt)R._bf=null;else{const k=Math.min(1,(t-R._bt)/.32);if(k>=1)R._bf=null;else{const F=R._bf,e=k*k*(3-2*k);
  // an arm swung through a big arc folds at the elbow on the way, the way people move: a fist coming down from overhead
  // passes the shoulder, not a straight arm sweeping out through whoever stands in front
  const dR=Math.abs(P.Rr[1]-F.Rr[1])+Math.abs(P.Rr[0]-F.Rr[0])*.5,dL=Math.abs(P.L[1]-F.L[1])+Math.abs(P.L[0]-F.L[0])*.5;
  poseLerp(P,F,e);const b=Math.sin(Math.PI*e);if(dR>.6)P.eR=Math.min(2.3,P.eR+b*Math.min(1.6,(dR-.4)*.8));if(dL>.6)P.eL=Math.min(2.3,P.eL+b*Math.min(1.6,(dL-.4)*.8))}}}
 if(Math.abs(P.rx)<.4&&Math.abs(P.rz)<.4){const fb=a=>{const c=Math.cos(a),sn=Math.sin(a);return -1.42*Math.cos(P.lz)*c-.1*sn-(.09*Math.abs(c)+.26*Math.abs(sn))},hy=1.5+P.y;
  let mn=hy+Math.min(fb(-P.lL),fb(-P.lR));if(R.skirt)mn=Math.min(mn,hy+P.skp-R.skH*P.sky/2);if(R.bisht)mn=Math.min(mn,hy+.9-2.2*P.bs);if(mn<0)P.ly=Math.max(P.ly,-mn)}
 R._lp=poseCopy(P);
 const j=P.jit?(rnd(Math.floor(t*30))-.5)*P.jit*2:0;
 R.body.position.set(j,1.5+P.y,0);R.root.rotation.x=P.rx;R.root.rotation.z=P.rz;R.spine.rotation.set(P.sp[0],P.sp[1],P.sp[2]);R.head.rotation.set(P.hd[0],P.hd[1],P.hd[2]);
 R.aL.sh.rotation.set(-P.L[1],0,P.L[0]);R.aR.sh.rotation.set(-P.Rr[1],0,-P.Rr[0]);R.aL.el.rotation.x=-P.eL;R.aR.el.rotation.x=-P.eR;
 R.legL.rotation.x=-P.lL;R.legR.rotation.x=-P.lR;R.legL.rotation.z=P.lz;R.legR.rotation.z=-P.lz;
 {const k=R.root.scale.x;R.root.position.set(P.lx*k,P.ly*k,0)}
 if(R.skirt){R.skirt.scale.y=P.sky;R.skirt.position.y=P.skp;R.skirt.scale.x=P.skx}
 if(R.bisht)R.bisht.scale.y=P.bs;
 // the cane: only in the hand of someone standing (and not while still getting up from the floor)
 // (it hangs from the left hand: only while that arm is down — a raised arm would swing a metre of stick through the room)
 if(R.cane){const NC=/^(sit|sitf|sleep|faint|hide|stuck|run|dance|sweep)$/;R.cane.visible=!NC.test(st)&&!(R._bf&&NC.test(R._bfs||""))&&Math.abs(P.L[1])<=.5&&P.L[0]<=.45&&P.eL<=.7}
 R.phone.visible=prop==="phone"||prop==="film";if(prop==="film"){R.phone.rotation.set(-1.25,0,Math.PI/2)}else R.phone.rotation.set(-.3,0,0);
 R.box.visible=prop==="box";R.exc.visible=prop==="exc";if(R.exc.visible)R.exc.position.y=1.25+a(s(t*6))*.12;
 face(R,ex[0],ex[1],ex[2],t);R.fx=fx;return P}
/* =====================================================================================
   ANIMALS — side view, head toward +x. Quadrupeds + birds + an ant line.
   ===================================================================================== */
const QD={camel:{c:0xc9a26b,leg:1.85,lr:.12,bl:1.9,br:.55,neck:1.25,na:.65,hr:.3,hl:.55,hump:1,tail:"thin",ears:"small",s:1},
 goat:{c:0xe9e4da,c2:0x6b5a4a,leg:.62,lr:.07,bl:.95,br:.34,neck:.4,na:.9,hr:.2,hl:.36,horns:1,beard:1,tail:"stub",ears:"flop"},
 sheep:{c:0xf2eee4,c2:0x2a2622,leg:.55,lr:.07,bl:.95,br:.42,neck:.25,na:.8,hr:.2,hl:.3,wool:1,tail:"stub",ears:"flop"},
 cat:{c:0xe08a3a,c2:0xfff2dc,leg:.35,lr:.06,bl:.75,br:.22,neck:.18,na:1,hr:.22,hl:.24,tail:"up",ears:"tri",whisk:1},
 dog:{c:0xb07a48,c2:0xf0e2c8,leg:.62,lr:.08,bl:.95,br:.28,neck:.32,na:.9,hr:.22,hl:.42,tail:"wag",ears:"flop"},
 fox:{c:0xe06a20,c2:0xffffff,leg:.42,lr:.06,bl:.85,br:.24,neck:.25,na:.9,hr:.2,hl:.38,tail:"bush",ears:"tri"}};
function quad(kind,opt){const q=QD[kind]||QD.dog,root=grp(),body=grp(root),R={root,body,kind,legs:[]};const c=opt&&opt.c?hex(opt.c):q.c;
 const y0=q.leg+q.br*.6;body.position.y=y0;
 add(body,GEO.cap(q.br,q.bl),c,"",[0,0,0],[0,0,Math.PI/2],[1,1,.85]);
 if(q.wool)for(let i=0;i<14;i++)add(body,GEO.sph(q.br*.55,10,8),0xf6f2e8,"",[(rnd(i)-.5)*q.bl*1.2,(rnd(i+3)-.3)*q.br*1.1,(rnd(i+7)-.5)*q.br*1.4]);
 if(q.hump){add(body,GEO.sph(.55,16,10),c,"",[-.1,.45,0],null,[1.1,.95,.8])}
 if(q.c2&&kind!=="sheep")add(body,GEO.cap(q.br*.75,q.bl*.8),q.c2,"",[0,-q.br*.3,0],[0,0,Math.PI/2],[1,1,.9]);
 const Lw=q.leg+q.br*.3;[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([fx,fz],i)=>{const pv=grp(body);pv.position.set(fx*q.bl*.42,-q.br*.3,fz*q.br*.5);add(pv,GEO.cap(q.lr,Math.max(.05,Lw-2*q.lr-.04)),kind==="sheep"?q.c2:c,"",[0,-Lw/2,0]);add(pv,GEO.cyl(q.lr*1.1,q.lr*1.25,.09,8),0x2a221c,"",[0,-Lw+.045,0]);R.legs.push(pv)});
 const nk=grp(body);nk.position.set(q.bl*.55,q.br*.25,0);nk.rotation.z=-(Math.PI/2-q.na);R.neck=nk;
 add(nk,GEO.cap(Math.max(.09,q.br*.42),q.neck),c,"",[0,q.neck*.5,0]);
 const hd=grp(nk);hd.position.y=q.neck+.05;hd.rotation.z=Math.PI/2-q.na;R.head=hd;
 add(hd,GEO.sph(q.hr,16,12),kind==="sheep"?q.c2:c,"",[q.hl*.2,0,0],null,[1.15,1,.9]);
 add(hd,GEO.cap(q.hr*.6,q.hl*.6),kind==="sheep"?q.c2:(q.c2&&kind!=="goat"?q.c2:shade(c,-.08)),"",[q.hl*.65,-q.hr*.3,0],[0,0,Math.PI/2]);
 add(hd,GEO.sph(q.hr*.18,8,6),0x111111,"",[q.hl*1.02,-q.hr*.2,0]);
 [-1,1].forEach(s=>{add(hd,GEO.sph(q.hr*.2,8,6),0xffffff,"s",[q.hl*.35,q.hr*.35,s*q.hr*.62]);add(hd,GEO.sph(q.hr*.11,6,6),0x111111,"",[q.hl*.42,q.hr*.37,s*q.hr*.74])});
 R.mouth=add(hd,GEO.box(q.hl*.5,q.hr*.12,q.hr*.6),0x3a0d12,"",[q.hl*.7,-q.hr*.62,0]);R.mouth.visible=false;
 if(q.ears==="tri")[-1,1].forEach(s=>add(hd,GEO.cone(q.hr*.35,q.hr*.8,4),c,"",[0,q.hr*.85,s*q.hr*.45]));
 else if(q.ears==="flop")[-1,1].forEach(s=>add(hd,GEO.box(q.hr*.3,q.hr*.9,q.hr*.15),q.c2&&kind==="dog"?shade(c,-.2):c,"",[-q.hr*.1,q.hr*.1,s*q.hr*.95],[s*.25,0,0]));
 else [-1,1].forEach(s=>add(hd,GEO.sph(q.hr*.22,8,6),c,"",[-q.hr*.2,q.hr*.7,s*q.hr*.5]));
 if(q.horns)[-1,1].forEach(s=>add(hd,GEO.tor(q.hr*.6,q.hr*.13,Math.PI*1.1),0x8a7a66,"",[-q.hr*.5,q.hr*.85,s*q.hr*.35],[0,0,.4]));
 if(q.beard)add(hd,GEO.cone(q.hr*.25,q.hr*.8,6),0xd8d0c0,"",[q.hl*.4,-q.hr*1.1,0],[Math.PI,0,0]);
 if(q.whisk)[-1,1].forEach(s=>add(hd,GEO.box(.02,.02,.5),0x222222,"",[q.hl*.8,-q.hr*.25,0],[0,s*.3,0]));
 const tl=grp(body);tl.position.set(-q.bl*.55,q.br*.25,0);R.tail=tl;
 if(q.tail==="bush"){add(tl,GEO.cap(.16,.6),c,"",[-.3,0,0],[0,0,1.2]);add(tl,GEO.sph(.15,10,8),0xffffff,"",[-.65,-.2,0])}
 else if(q.tail==="up")add(tl,GEO.cap(.05,.65),c,"",[-.15,.35,0],[0,0,.4]);
 else if(q.tail==="stub")add(tl,GEO.sph(.12,8,6),c,"",[-.05,0,0]);
 else add(tl,GEO.cap(kind==="camel"?.05:.06,kind==="camel"?.7:.5),c,"",[-.12,-.25,0],[0,0,-.5]);
 const sc=(q.s||1)*(opt&&opt.s||1);root.scale.setScalar(sc);R.h=(y0+q.br+q.neck*.8+q.hr)*sc;R.top=(y0+q.br)*sc;R.w=(q.bl+q.hl+.6)*sc;R.q=q;R.y0=y0;R.Lw=Lw;return R}
function bird(kind,opt){const root=grp(),body=grp(root),R={root,body,kind,legs:[]};const C={falcon:[0x7a5a3a,0xe8dcc6,0xf5c518,.8],chicken:[0xf4efe6,0xd3262b,0xf5a623,.75],bird:[0x8a93a3,0x5a6373,0xf0b050,.5]}[kind]||[0x8a93a3,0x5a6373,0xf0b050,.5];
 const c=opt&&opt.c?hex(opt.c):C[0],s=C[3];body.position.y=.9;
 add(body,GEO.sph(.5,16,12),c,"",[0,0,0],null,[1.3,1,.9]);add(body,GEO.sph(.38,14,10),C[1],"",[.18,-.1,0],null,[1,1,.95]);
 const hd=grp(body);hd.position.set(.55,.45,0);R.head=hd;add(hd,GEO.sph(.3,14,10),kind==="chicken"?c:shade(c,-.1),"",[0,0,0]);add(hd,GEO.cone(.1,.32,8),C[2],"",[.33,-.04,0],[0,0,-Math.PI/2]);
 [-1,1].forEach(z=>{add(hd,GEO.sph(.07,8,6),0xffffff,"s",[.15,.08,z*.22]);add(hd,GEO.sph(.04,6,6),0x111111,"",[.18,.08,z*.26])});
 if(kind==="chicken"){add(hd,GEO.box(.25,.22,.06),0xd3262b,"",[0,.3,0]);add(hd,GEO.sph(.07,8,6),0xd3262b,"",[.28,-.22,0])}
 R.wings=[-1,1].map(z=>{const pv=grp(body);pv.position.set(0,.2,z*.38);add(pv,GEO.box(.8,.08,.6),shade(c,-.15),"",[-.1,0,z*.3]);return pv});
 add(body,GEO.box(.55,.08,.35),shade(c,-.2),"",[-.7,.1,0],[0,0,.35]);
 [-1,1].forEach(z=>{const l=grp(body);l.position.set(.05,-.45,z*.16);add(l,GEO.cyl(.03,.03,.45,6),C[2],"",[0,-.2,0]);R.legs.push(l)});
 root.scale.setScalar(s*(opt&&opt.s||1));R.h=1.8*s;R.top=1.4*s;R.w=1.4*s;R.bird=1;return R}
function ants(){const root=grp(),R={root,kind:"ants",list:[]};for(let i=0;i<14;i++){const a=grp(root);[[.12,0],[0,.09],[-.13,.11]].forEach((p,j)=>add(a,GEO.sph(j===1?.05:.07,8,6),0x1a0f0a,"",[p[0],.07,0]));R.list.push(a)}R.h=.2;R.top=.2;R.w=3;return R}
function animalPose(R,st,t,ph){t+=ph||0;const s=Math.sin,a=Math.abs;let fx=null;
 if(R.kind==="ants"){R.list.forEach((n,i)=>{const u=((t*.18+i/14)%1);n.position.set(-1.6+u*3.2,0,s(u*9+i)*.35+(i%2)*.15);n.rotation.y=-Math.cos(u*9+i)*.3;n.visible=st!=="sleep"||i<5});return null}
 if(R.bird){const flap=st==="fly"||st==="run"||st==="angry",fly=st==="fly"||(flap&&R.kind!=="chicken");const f=flap?s(t*22):s(t*2)*.1;R.wings.forEach((w,i)=>w.rotation.x=(i?1:-1)*(flap?f*.9:.05));R.body.position.y=fly?2.2+s(t*3)*.4:flap?.9+a(s(t*11))*.28:.9;
  R.head.rotation.z=st==="eat"?-.6+a(s(t*8))*.4:s(t*3)*.15;R.body.rotation.z=st==="sleep"?0:fly?.15:0;if(st==="sleep")fx="zzz";if(st==="angry")fx="dust";return fx}
 const q=R.q,run=st==="run",gal=run?s(t*13):0;
 R.legs.forEach((l,i)=>{l.rotation.z=run?(i%2?1:-1)*gal*.75*(i<2?1:-1):st==="sleep"||st==="sit"?0:st==="angry"?(i<2?.25:-.1):0});
 let by=q.leg+q.br*.6;if(run)by+=a(gal)*.18*q.leg;if(st==="sleep"){by=q.br*.9;R.legs.forEach(l=>l.rotation.x=1.4)}else R.legs.forEach(l=>l.rotation.x=0);
 if(st==="sleep")by=q.br*1.05;
 if(st==="sit"){const kneel=/^(camel|sheep|goat)$/.test(R.kind),rz=kneel?0:.35,c=Math.cos(rz),sn=Math.sin(rz),Lw=R.Lw,fp=R.legs[0].position,bp=R.legs[2].position;R.body.rotation.z=rz;
  if(kneel){by=q.br*1.28;const hb=Math.max(.05,by+fp.y),th=Math.acos(Math.max(-1,Math.min(1,hb/Lw)));R.legs.forEach((l,i)=>l.rotation.z=i<2?-th:th)}
  else{by=Lw-(fp.x*sn+fp.y*c);R.legs[0].rotation.z=R.legs[1].rotation.z=-rz;const hb=by+bp.x*sn+bp.y*c,th=Math.acos(Math.max(-1,Math.min(1,hb/Lw)));R.legs[2].rotation.z=R.legs[3].rotation.z=th-rz}}
 else R.body.rotation.z=st==="angry"?-.1+s(t*20)*.03:run?s(t*13)*.04:0;
 R.body.position.y=by;
 R.neck.rotation.z=-(Math.PI/2-q.na)+(st==="eat"?-.9+a(s(t*5))*.2:st==="angry"?-.35:st==="sleep"?-.5:s(t*1.5)*.08);
 R.mouth.visible=st==="angry"||(st==="eat"&&s(t*10)>0);
 R.tail.rotation.z=(st==="sit"?.75:0)+(q.tail==="wag"?s(t*(st==="angry"?6:14))*.5:s(t*2)*.15);
 if(st==="sleep")fx="zzz";else if(st==="angry")fx=R.kind==="dog"||R.kind==="fox"?"bark":"steam";else if(run)fx="dust";return fx}
/* =====================================================================================
   FX — analytic particles. emit(kind, anchor Object3D, offset, opt) registers an emitter.
   ===================================================================================== */
function FXSys(scene){const N={g:1400,p:700,w:900,s:420},geo={g:new T.BoxGeometry(1,1,1),p:new T.IcosahedronGeometry(1,0),w:new T.SphereGeometry(1,8,6),s:new T.IcosahedronGeometry(1,2)};
 const mats={g:new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),p:std({color:0xffffff,roughness:1,flatShading:true}),w:std({color:0xffffff,roughness:.12,metalness:.1}),s:std({color:0xffffff,roughness:1,metalness:0,emissive:0x26262c})};
 const IM={};for(const k in N){const m=new T.InstancedMesh(geo[k],mats[k],N[k]);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;const C=new T.Color(1,1,1);for(let i=0;i<N[k];i++)m.setColorAt(i,C);m.count=0;scene.add(m);IM[k]=m}
 const em=[],M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),VP=new T.Vector3(),VS=new T.Vector3(),C=new T.Color(),W=new T.Vector3();let n={g:0,p:0,w:0,s:0};
 const put=(k,x,y,z,s,col,rx,ry,sx,sy,sz)=>{if(n[k]>=N[k]||s<=.001)return;VP.set(x,y,z);E.set(rx||0,ry||0,0);Q.setFromEuler(E);VS.set(s*(sx||1),s*(sy||1),s*(sz||1));M4.compose(VP,Q,VS);IM[k].setMatrixAt(n[k],M4);IM[k].setColorAt(n[k],C.set(col));n[k]++};
 const FIRE=[0xfff3a0,0xffd23a,0xff8a1e,0xff4b1e,0xb8200e],lerpC=(L,u)=>L[Math.min(L.length-1,Math.floor(u*L.length))];
 const D={
  fire:(o,t,x,y,z,s,i)=>{for(let k=0;k<26;k++){const u=(t*1.6*(1+rnd(k+i)*.6)+rnd(k*3+i))%1,r1=rnd(k*7+i)-.5,r2=rnd(k*11+i)-.5;put("g",x+r1*.9*s*(1-u*.6)+Math.sin(t*6+k)*.08*s,y+u*u*1.9*s+u*.3*s,z+r2*.7*s*(1-u*.6),s*.32*Math.pow(1-u,.8),lerpC(FIRE,u),t*3+k,k)}},
  // smoke: many soft round puffs that billow up, swell, drift with the wind and thin out (capped, so a big fire never fills the frame)
  // (a plume about as tall as a person, that spreads into a soft cloud as it rises and leans with the wind: it never hides the scene)
  smoke:(o,t,x,y,z,s,i)=>{s=Math.min(s,1.2);for(let k=0;k<22;k++){const u=(t*.28+k/22+rnd(k+i)*.04)%1,r1=rnd(k+i*3)-.5,r2=rnd(k*5+i)-.5,sw=Math.sin(t*1.3+k*1.7)*.14*s*u,sp=.35+u*1.25,g=(.14+u*.42)*s*(u<.12?u/.12:u>.7?Math.max(0,(1-u)/.3):1);
   put("s",x+r1*sp*s+u*1.0*s*(o.wind||1)+sw,y+u*2.5*s+r2*.2*s,z+r2*sp*.7*s,g,u<.2?0x6a6a73:u<.5?0x8f8f98:u<.78?0xb2b2ba:0xcfcfd6,k,u*2,1+r1*.3,.86,1-r1*.2)}},
  /* a little personal rain cloud over someone's head (the hero after a failed fix): grey puffs, rain, a lightning blink */
  gloom:(o,t,x,y,z,s,i)=>{const k0=o.t0!=null?Math.min(1,Math.max(0,(t-o.t0)/.5)):1;if(k0<=0)return;const sc=s*(k0<1?k0*(2-k0):1),bob=Math.sin(t*1.7)*.06;
   for(let k=0;k<11;k++){const a=k/11*6.28+t*.25,r=(.38+rnd(k+i)*.3)*sc;put("s",x+Math.cos(a)*r*1.25,y+bob+Math.sin(a*3)*.06*sc+rnd(k*3)*.12*sc,z+Math.sin(a)*r*.5,(.24+rnd(k*7+i)*.12)*sc,k%3?0x8d90a8:0x6d7088,k,a,1.25,.62,1)}
   put("s",x,y+bob+.16*sc,z,.36*sc,0xa2a5bc,0,0,1.5,.7,1);
   for(let k=0;k<14;k++){const u=(t*1.4+k/14)%1;put("w",x+(rnd(k*5+i)-.5)*.95*sc,y+bob-.2-u*1.35,z+(rnd(k*11)-.5)*.4*sc,.055*sc,0x7fd0ff,0,0,.8,2.6,.8)}
   if(Math.sin(t*2.3+i)>.97)for(let k=0;k<5;k++)put("g",x+(k%2?.09:-.09)+.1,y-.22-k*.17,z+.1,.09*sc,0xfff35a,0,k*.5)},
  steam:(o,t,x,y,z,s,i)=>{for(let k=0;k<10;k++){const u=(t*.45+k/10)%1;put("p",x+(rnd(k+i)-.5)*.5*s+Math.sin(t*2+k)*.15*s,y+u*2*s,z+(rnd(k*3+i)-.5)*.4*s,s*(.12+u*.4)*(1-u),0xf2f4f8,k,u)}},
  cough:(o,t,x,y,z,s,i)=>{for(let k=0;k<6;k++){const u=(t*.8+k/6)%1;put("p",x+u*.3,y+u*.6,z+u*.9,s*(.08+u*.2)*(1-u),0xa4a4aa,k,u)}},
  breath:(o,t,x,y,z,s,i)=>{for(let k=0;k<5;k++){const u=(t*.6+k/5)%1;put("p",x,y+u*.3,z+u*.7,s*(.06+u*.14)*(1-u),0xe8f4ff,k,u)}},
  drip:(o,t,x,y,z,s,i)=>{const h=o.h||1.6;for(let k=0;k<8;k++){const u=(t*1.1+k/8)%1,dx=(rnd(k+i)-.5)*(o.spread||.6);if(u<.85)put("w",x+dx,y-u*u/.72*h,z+(rnd(k*3)-.5)*.2,.07*s,o.col||0x6fc3ff,0,0,1,1.5,1);else{const v=(u-.85)/.15;for(let j=0;j<3;j++)put("w",x+dx+(j-1)*v*.25,y-h+Math.sin(v*Math.PI)*.12,z,.04*s*(1-v),o.col||0x6fc3ff)}}},
  tears:(o,t,x,y,z,s,i)=>{for(let k=0;k<10;k++){const u=(t*1.4+k/10)%1,sd=k%2?1:-1;put("w",x+sd*(.15+u*.5)*s,y+(u*.25-u*u*1.6)*s,z+.1,.06*s,0x7fd6ff)}},
  sweat:(o,t,x,y,z,s,i)=>{for(let k=0;k<6;k++){const u=(t*1.2+k/6)%1,sd=k%2?1:-1;put("w",x+sd*(.3+u*.6)*s,y+(u*.6-u*u*1.4)*s,z+(rnd(k)-.5)*.3,.055*s,0x9fe0ff,0,0,1,1.4,1)}},
  sparks:(o,t,x,y,z,s,i)=>{for(let k=0;k<22;k++){const T0=(t*1.3+rnd(k+i))%1,a=rnd(k*3+i)*6.28,b=rnd(k*5+i)*.8+.4,v=(1+rnd(k*7))*1.4*s;put("g",x+Math.cos(a)*b*v*T0,y+(1.6*T0-2.4*T0*T0)*v*.8,z+Math.sin(a)*b*v*T0*.6,.05*s*(1-T0),T0<.3?0xffffff:0xffd23a)}},
  electric:(o,t,x,y,z,s,i)=>{const on=Math.floor(t*12)%3!==0;if(!on)return;for(let b=0;b<3;b++){let px=x,py=y,pz=z;const a=rnd(Math.floor(t*12)+b*7+i)*6.28;for(let k=0;k<6;k++){px+=Math.cos(a)*.18*s+(rnd(k+b+Math.floor(t*12))-.5)*.2*s;py+=(rnd(k*3+b+Math.floor(t*12))-.3)*.25*s;pz+=Math.sin(a)*.1*s;put("g",px,py,pz,.06*s,k%2?0xbfe8ff:0x4aa8ff)}}},
  dust:(o,t,x,y,z,s,i)=>{for(let k=0;k<14;k++){const u=(t*.7+k/14)%1,a=rnd(k+i)*6.28;put("p",x+Math.cos(a)*u*1.6*s,y+.15+u*.7*s,z+Math.sin(a)*u*.9*s,s*(.15+u*.35)*(1-u),o.col||0xd2b07a,k,u)}},
  stars:(o,t,x,y,z,s,i)=>{for(let k=0;k<4;k++){const a=t*4+k*1.57;put("g",x+Math.cos(a)*.55*s,y+Math.sin(a*2)*.08,z+Math.sin(a)*.55*s,.11*s,k%2?0xffe14d:0xffffff,t*3,a)}},
  splash:(o,t,x,y,z,s,i)=>{for(let k=0;k<16;k++){const u=(t*1.2+rnd(k+i))%1,a=rnd(k*3+i)*6.28,v=.8+rnd(k*5)*.8;put("w",x+Math.cos(a)*u*1.2*s,y+(2.2*u-2.8*u*u)*v*s,z+Math.sin(a)*u*.8*s,.07*s*(1-u*.5),o.col||0x6fc3ff)}},
  bubbles:(o,t,x,y,z,s,i)=>{for(let k=0;k<12;k++){const u=(t*.35+k/12)%1;put("w",x+(rnd(k+i)-.5)*1.2*s+Math.sin(t*3+k)*.12,y+u*1.8*s,z+(rnd(k*3+i)-.5)*.8*s,(.05+rnd(k)*.08)*s*(u<.9?1:(1-u)*10),0xd8f2ff)}},
  foam:(o,t,x,y,z,s,i)=>{for(let k=0;k<18;k++){const u=(t*.25+k/18)%1,a=rnd(k+i)*6.28,r=rnd(k*3+i)*.8*s;put("w",x+Math.cos(a)*r,y+u*.5*s+rnd(k*9)*.2,z+Math.sin(a)*r*.7,(.12+rnd(k)*.12)*s*Math.sin(u*Math.PI),0xffffff)}},
  confetti:(o,t,x,y,z,s,i)=>{const CC=[0xff4b5c,0xffd23a,0x3ddc84,0x3a86ff,0xb38bff,0xff8ad8];for(let k=0;k<40;k++){const u=(t*.22+rnd(k+i))%1;put("g",x+(rnd(k*3+i)-.5)*7*s+Math.sin(t*2+k)*.3,y+4.5*s-u*4.8*s,z+(rnd(k*5+i)-.5)*4*s,.09*s,CC[k%6],t*4+k,t*3+k,1.6,.25,1)}},
  zzz:(o,t,x,y,z,s,i)=>{for(let k=0;k<3;k++){const u=(t*.4+k/3)%1,q=s*(.08+u*.12);const bx=x+u*.6+Math.sin(u*6)*.1,by=y+u*1.2;put("g",bx,by+q*.9,z,q,0x9fd0ff,0,0,1.6,.3,.3);put("g",bx,by-q*.9,z,q,0x9fd0ff,0,0,1.6,.3,.3);put("g",bx,by,z,q,0x9fd0ff,0,0,.3,1.8,.3,)}},
  notes:(o,t,x,y,z,s,i)=>{const CC=[0xff8ad8,0x7ff0ff,0xffe14d];for(let k=0;k<5;k++){const u=(t*.5+k/5)%1,px=x+(rnd(k+i)-.5)*1.2+Math.sin(t*3+k)*.2,py=y+u*1.6;put("g",px,py,z,.09*s*(1-u*.3),CC[k%3]);put("g",px+.07*s,py+.14*s,z,.03*s,CC[k%3],0,0,1,6,1)}},
  paper:(o,t,x,y,z,s,i)=>{for(let k=0;k<12;k++){const u=(t*.3+rnd(k+i))%1;put("g",x+(rnd(k*3+i)-.5)*2*s+u*1.5*s*(o.wind||0),y+Math.sin(u*Math.PI)*2*s+.2,z+(rnd(k*5)-.5)*1.5*s,.2*s,0xf7f7f2,t*2+k,t*3+k,1.4,.05,1)}},
  heat:(o,t,x,y,z,s,i)=>{for(let k=0;k<8;k++){const u=(t*.6+k/8)%1;put("g",x+(rnd(k+i)-.5)*1*s+Math.sin(t*5+k)*.1,y+u*1.5*s,z,.05*s*(1-u),0xff6a2a,0,0,1,3,1)}},
  jet:(o,t,x,y,z,s,i)=>{const d=o.dir||1;for(let k=0;k<24;k++){const u=(t*1.6+k/24)%1;put("w",x+d*u*2.2*s,y+(u*1.2-u*u*2)*s+.0,z+(rnd(k+i)-.5)*.2,.07*s,o.col||0x6fc3ff)}},
  smell:(o,t,x,y,z,s,i)=>{for(let k=0;k<9;k++){const u=(t*.35+k/9)%1;put("p",x+Math.sin(u*8+k)*.35*s,y+u*2*s,z+(rnd(k+i)-.5)*.5,s*(.08+u*.18)*(1-u),0x8fc93a,k,u)}},
  bark:(o,t,x,y,z,s,i)=>{for(let k=0;k<3;k++){const u=(t*1.5+k/3)%1;for(let j=0;j<6;j++){const a=-.6+j*.24;put("g",x+Math.cos(a)*u*1.2,y+Math.sin(a)*u*1.2,z,.05*(1-u),0xffffff)}}},
  ring:(o,t,x,y,z,s,i)=>{for(let k=0;k<2;k++){const u=(t*1.2+k/2)%1;for(let j=0;j<10;j++){const a=j/10*6.28;put("g",x+Math.cos(a)*u*1*s,y+Math.sin(a)*u*1*s,z,.05*s*(1-u),0xffe14d)}}},
  rain:(o,t,x,y,z,s,i)=>{for(let k=0;k<260;k++){const u=(t*1.6+rnd(k))%1;put("g",-13+rnd(k*3)*28+u*1.2*(o.wind||0),15-u*16,-7+rnd(k*7)*14,.035,0xbfe0ff,0,0,1,14,1)}},
  sand:(o,t,x,y,z,s,i)=>{for(let k=0;k<160;k++){const u=(t*.35+rnd(k))%1;put("p",-14+u*30,.2+rnd(k*3)*6+Math.sin(t*2+k)*.3,-7+rnd(k*7)*14,.06+rnd(k*9)*.08,0xc9a05e,k,u*9)}},
  leaves:(o,t,x,y,z,s,i)=>{for(let k=0;k<40;k++){const u=(t*.25+rnd(k))%1;put("g",-14+u*30,.3+rnd(k*3)*5+Math.sin(t*3+k)*.5,-6+rnd(k*7)*12,.1,k%3?0x7a9a3a:0xc9a05e,t*5+k,t*3,1.4,.2,1)}},
  starsky:(o,t,x,y,z,s,i)=>{for(let k=0;k<120;k++){const tw=.6+.4*Math.sin(t*2+k);put("g",-40+rnd(k)*80,9+rnd(k*3)*18,-34+rnd(k*5)*4,.06*tw+.02,0xffffff)}},
  burst:(o,t,x,y,z,s,i)=>{const u=Math.min(1,(t-(o.t0||0))*1.6);if(u>=1){o.done=1;return}if(u<0)return;for(let k=0;k<26;k++){const a=rnd(k+i)*6.28,b=rnd(k*3+i)*1.2;put("p",x+Math.cos(a)*u*1.8*s,y+.3+b*u*1.2*s,z+Math.sin(a)*u*1.1*s,s*(.25+u*.4)*(1-u),o.col||0xe6dcc8,k,u)}},
  // one-shots (o.t0): impact sparks, success twinkles, a ground shock ring, flying debris
  spark1:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/.7;if(u>=1){o.done=1;return}if(u<0)return;for(let k=0;k<22;k++){const a=rnd(k+i)*6.28,b=rnd(k*3+i)*.9+.3,v=(1.2+rnd(k*7+i))*2*s;put("g",x+Math.cos(a)*v*u*b,y+(1.3*u-1.7*u*u)*v*.7+.1,z+Math.sin(a)*v*u*.6,.08*s*(1-u),u<.2?0xffffff:(o.col||0xffd23a))}},
  sparkle:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/1.2;if(u>=1){o.done=1;return}if(u<0)return;const CC=o.cols||[0xffffff,0x3ddc84,0xffe14d,0x7ff0ff];for(let k=0;k<20;k++){const a=rnd(k+i)*6.28+u*2.5,r=(.4+rnd(k*3+i)*1.1)*s*(.5+u*.8),tw=.5+.5*Math.sin(t*22+k);put("g",x+Math.cos(a)*r,y+rnd(k*5+i)*1.4*s+u*1.3*s,z+Math.sin(a)*r*.6,(.13*tw+.03)*s*(1-u),CC[k%CC.length],0,.785)}},
  shock:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/.6;if(u>=1){o.done=1;return}if(u<0)return;const r=(.3+u*2.6)*s;for(let j=0;j<30;j++){const a=j/30*6.28;put("g",x+Math.cos(a)*r,y+.06,z+Math.sin(a)*r*.75,.13*s*(1-u),o.col||0xffffff)}},
  debris:(o,t,x,y,z,s,i)=>{const u=t-o.t0;if(u>=1.5){o.done=1;return}if(u<0)return;for(let k=0;k<16;k++){const a=rnd(k+i)*6.28,v=(1.4+rnd(k*3+i)*2.4)*s,vy=(2.2+rnd(k*5+i)*3)*s,q=Math.min(u,.95),yy=y+vy*q-4.9*q*q;put("p",x+Math.cos(a)*v*q,Math.max(.06,yy),z+Math.sin(a)*v*q*.6,(.1+rnd(k*9)*.12)*s*(u>1.1?(1.5-u)/.4:1),o.col||0x8a8f98,u*9+k,u*7)}},
  // one-shots that say WHAT happened (the disaster's own nature): a liquid splash with a crown and a ripple, an electric zap,
  // a flame flare, a cloud of sand/dust/steam, sound waves, and drops of liquid flung off a wet thing
  splash1:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/1.3;if(u>=1){o.done=1;return}if(u<0)return;const c=o.col||0x6fc3ff,q=Math.min(u*1.25,1);
   for(let k=0;k<26;k++){const a=k/26*6.28+rnd(k+i)*.4,v=(.7+rnd(k*3+i)*1.3)*s,vy=(2.4+rnd(k*5+i)*2.4)*s,yy=y+vy*q-4.9*q*q;if(yy<y&&q>.2)continue;put("w",x+Math.cos(a)*v*q,yy,z+Math.sin(a)*v*q*.75,(.06+rnd(k*7)*.06)*s*(1-u*.4),c,0,0,1,1.35,1)}
   const cr=Math.sin(Math.min(1,u*2.4)*Math.PI);if(u<.45)for(let j=0;j<18;j++){const a=j/18*6.28,r=(.22+u*1.1)*s;put("w",x+Math.cos(a)*r,y+cr*(.32+.14*Math.sin(j*2.3))*s,z+Math.sin(a)*r*.75,.07*s,c,0,0,.8,1.9,.8)}
   for(let j=0;j<26;j++){const a=j/26*6.28,r=(.3+u*1.9)*s;put("w",x+Math.cos(a)*r,y+.03,z+Math.sin(a)*r*.75,.06*s*(1-u),c,0,0,1.6,.3,1.6)}},
  zap1:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/1;if(u>=1){o.done=1;return}if(u<0)return;const fr=Math.floor(t*24);if(fr%4===3)return;
   for(let b=0;b<6;b++){let px=x,py=y,pz=z;const a=rnd(b*7+i+fr*.37)*6.28,el=(rnd(b*3+fr)-.35)*1.6;for(let k=0;k<7;k++){px+=Math.cos(a)*.2*s*(1+u)+(rnd(k+b*5+fr)-.5)*.2*s;py+=Math.sin(el)*.19*s+(rnd(k*3+b+fr)-.5)*.16*s;pz+=Math.sin(a)*.13*s;put("g",px,py,pz,.075*s*(1-u*.5),k<2?0xffffff:k%2?0xbfe8ff:0x4aa8ff)}}
   for(let k=0;k<8;k++)put("g",x+(rnd(k+fr)-.5)*.3*s,y+(rnd(k*3+fr)-.5)*.3*s,z,.12*s*(1-u),0xe8f8ff)},
  flare:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/1.15;if(u>=1){o.done=1;return}if(u<0)return;
   for(let k=0;k<34;k++){const r0=rnd(k+i),uu=Math.min(1,u*1.5+r0*.3),a=rnd(k*3+i)*6.28,rr=(.12+rnd(k*5+i)*.45)*s*(1+uu*.6);put("g",x+Math.cos(a)*rr,y+uu*2.4*s*(.55+r0*.6),z+Math.sin(a)*rr*.7,s*.34*(1-uu)*(1-u*.35),lerpC(FIRE,uu),k+t*4,k)}
   for(let k=0;k<16;k++){const a=rnd(k*11+i)*6.28,v=(1.2+rnd(k*13)*1.8)*s,q=Math.min(u,.95)*1.1,yy=y+(2.4+rnd(k*17)*2)*s*q-4.9*q*q;put("g",x+Math.cos(a)*v*q,Math.max(.05,yy),z+Math.sin(a)*v*q*.7,.06*s*(1-u),u<.35?0xfff3a0:0xff6a1e)}},
  puff1:(o,t,x,y,z,s,i)=>{const d=o.d||1.6,u=(t-o.t0)/d;if(u>=1){o.done=1;return}if(u<0)return;const c=o.col||0xd2b07a,e=1-Math.pow(1-Math.min(1,u*1.5),3),fo=u>.5?Math.max(0,(1-u)/.5):1;
   for(let k=0;k<14;k++){const a=rnd(k+i)*6.28,v=(.55+rnd(k*3+i)*1.25)*s;put("s",x+Math.cos(a)*v*e,y+.12+e*(.2+rnd(k*5)*.75)*s,z+Math.sin(a)*v*e*.6,(.1+e*.26)*s*fo*(.7+rnd(k*9)*.5),c,k,a,1,.85,1)}
   if(o.bits!==0)for(let k=0;k<12;k++){const a=rnd(k*7+i)*6.28,v=(1.6+rnd(k*9)*2.2)*s,vy=(1.8+rnd(k*11)*2.4)*s,q=Math.min(u*d,1.05),yy=y+vy*q-4.9*q*q;if(yy<0)continue;put("p",x+Math.cos(a)*v*q,yy,z+Math.sin(a)*v*q*.7,.07*s*(1-u),c,u*9+k,u*6)}},
  wave1:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/1.3;if(u>=1){o.done=1;return}if(u<0)return;for(let w=0;w<3;w++){const uu=u*1.6-w*.25;if(uu<=0||uu>=1)continue;const r=(.35+uu*1.7)*s;for(let j=0;j<22;j++){const a=j/22*6.28;put("g",x+Math.cos(a)*r,y+Math.sin(a)*r*.85,z+.35,.075*s*(1-uu),o.col||0xffe14d)}}},
  fling:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/.9;if(u>=1){o.done=1;return}if(u<0)return;const c=o.col||0x6fc3ff;for(let k=0;k<16;k++){const a=rnd(k+i)*6.28,v=(1.2+rnd(k*3+i)*1.6)*s,vy=(1.4+rnd(k*5+i)*1.8)*s,q=u*.9,yy=y+vy*q-4.9*q*q;if(yy<0)continue;put("w",x+Math.cos(a)*v*q,yy,z+Math.sin(a)*v*q*.7,.06*s*(1-u*.5),c)}},
  // directed: a spray stream from x,y,z to o.to (a Vector3 the stage moves), a wind spiral (spin) toward o.to
  stream:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z,L=Math.hypot(dx,dy,dz)||1;for(let k=0;k<36;k++){const u=(t*2.3+k/36)%1,sp=(rnd(k+i)-.5)*.4*u;put("w",x+dx*u+sp,y+dy*u+Math.sin(u*Math.PI)*L*.08+(rnd(k*3+i)-.5)*.18*u,z+dz*u+sp*.6,(.07+u*.08)*s,o.col||0x6fc3ff)}
   for(let k=0;k<10;k++){const u=(t*1.5+k/10)%1,a=rnd(k*7+i)*6.28;put("w",to.x+Math.cos(a)*u*.9,to.y+u*.6-u*u*.9,to.z+Math.sin(a)*u*.6,.09*s*(1-u),o.col||0x6fc3ff)}},
  arc:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z,h=o.h||1.4;for(let k=0;k<20;k++){const u=((k+t*4)%20)/20;put("g",x+dx*u,y+dy*u+Math.sin(u*Math.PI)*h,z+dz*u,.1*s*(1-u*.35),u>.9?0xffffff:(o.col||0xffe14d))}
   const p=(t*2)%1;for(let j=0;j<12;j++){const a=j/12*6.28;put("g",to.x+Math.cos(a)*(.25+p*.35),Math.max(.05,to.y-.02),to.z+Math.sin(a)*(.25+p*.35)*.7,.06*s*(1-p),o.col||0xffe14d)}},   // dotted throw arc that marches toward a pulsing target ring
  whirl:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z;for(let k=0;k<32;k++){const u=(t*1.3+k/32)%1,a=u*14+t*7,r=.2+u*.7;put("g",x+dx*u,y+dy*u+Math.sin(a)*r,z+dz*u+Math.cos(a)*r,.07*s*(1-u*.5),k%3?0xe8f8ff:0x9fd8ff,0,a,2.4,.35,.35)}},
  fireworks:(o,t,x,y,z,s,i)=>{const CC=[0xff4b5c,0xffd23a,0x3ddc84,0x7ff0ff,0xff8ad8];for(let b=0;b<3;b++){const u=(t*.45+b/3)%1,cx=x+(rnd(b+Math.floor(t*.45+b/3)*3)-.5)*4,cy=y+3+rnd(b*5)*2;if(u<.25){put("g",cx,y+u/.25*(cy-y),z,.08,0xffffff);continue}const v=(u-.25)/.75;for(let k=0;k<18;k++){const a=k/18*6.28;put("g",cx+Math.cos(a)*v*1.6*s,cy+Math.sin(a)*v*1.6*s-v*v*.8,z,.09*s*(1-v),CC[(k+b)%5])}}}};
 const api={emit(kind,anchor,off,opt){const e=Object.assign({kind,anchor,off:off||[0,0,0],s:1,on:true,i:em.length*13.7},opt||{});em.push(e);return e},
  clear(){em.length=0},
  update(t){n={g:0,p:0,w:0,s:0};for(const e of em){if(!e.on||!D[e.kind])continue;if(e.anchor){if(e.anchor.visible===false&&!e.force)continue;e.anchor.updateWorldMatrix(true,false);W.set(e.off[0],e.off[1],e.off[2]).applyMatrix4(e.anchor.matrixWorld)}else W.set(e.off[0],e.off[1],e.off[2]);
    D[e.kind](e,t,W.x,W.y,W.z,e.s,e.i)}
   if(em.length>160&&em.some(e=>e.done)){for(let j=em.length-1;j>=0;j--)if(em[j].done)em.splice(j,1)}
   /* draw only the live particles and upload only their slice: the pools hold 3,420 slots, and drawing the empty ones cost ~170k triangles a frame */
   for(const k in IM){const m=IM[k],c=n[k];m.count=c;if(!c)continue;const A=m.instanceMatrix;A.updateRange.offset=0;A.updateRange.count=c*16;A.needsUpdate=true;const B=m.instanceColor;if(B){B.updateRange.offset=0;B.updateRange.count=c*3;B.needsUpdate=true}}},
  dispose(){for(const k in IM){scene.remove(IM[k]);IM[k].dispose()}for(const k in geo)geo[k].dispose();for(const k in mats)mats[k].dispose()},
  em,kinds:Object.keys(D)};
 return api}
/* =====================================================================================
   OBJECT INSTANCE: model + state layer. inst(o, ctx) -> {g, set(st), update(t,dt), st, h, top, w}
   ===================================================================================== */
const LIQ={dallah:0x6b3e1a,finjan:0x8a5a2a,teapot:0x8a3a12,kettle:0x9fd8ff,cup:0x8a3a12,milk:0xf4f4ee,juice:0xff9a2a,paint_can:0x2f6fd8,barrel:0x2a2a2a,bucket:0x6fc3ff,pot:0xd9b45a,pan:0xd9b45a,sink:0x6fc3ff,pipe:0x6fc3ff,water_cooler:0x6fc3ff,ac:0x9fd8ff,fridge:0x9fd8ff,bowl:0xd9b45a,rice_tray:0xe8d29a,egg:0xffd23a,cake:0xf5d0e0,gas_cylinder:0xccccff,trash:0x6b5a3a,manhole:0x5a4a3a,plate:0xd9b45a,food:0xd9b45a};
const ELEC=new Set("tv ac lamp chandelier fan phone laptop printer keyboard monitor water_cooler elevator escalator atm cashier screen fridge stove oven toaster drill fuse_box bulb cable traffic_light lamp_post speaker mic camera dj_booth clock flashlight".split(" "));
let SEED=0;
function inst(o,ctx){ctx=ctx||{};const sd=o.seed!=null?o.seed|0:++SEED;// a caller's seed makes the same scene look and move the same on every build and every device
 const k=o.k,fam=typeof SSPEC!=="undefined"?SSPEC.FAMOF[k]:null,wrap=grp(),I={o,k,fam,g:wrap,st:o.st,ph:rnd(sd)*10,emit:[],t0:0};
 let R=null,model;const opt={c:o.c,s:1,seed:sd,parts:o.parts,n:o.n};
 try{if(fam==="person"){R=person(k,opt);model=R.root}
  else if(fam==="animal"){R=k==="ants"?ants():(k==="falcon"||k==="chicken"||k==="bird")?bird(k,opt):quad(k,opt);model=R.root}
  else{const f=KB[k]||KB.crate;R=f(H,opt)||{};model=R.g;if(!model)throw new Error("no model")}}
 catch(e){R=KB.crate(H,{});model=R.g;I.err=String(e&&e.message||e)}
 I.R=R;I.model=model;I.bs=model.scale.x||1;wrap.add(model);// (its own size: a child is .64 of a man, a sparrow half a falcon)
 // measure
 const bb=new T.Box3().setFromObject(model),sz=new T.Vector3();bb.getSize(sz);
 I.h=R.h||sz.y;I.top=R.top!=null?R.top:sz.y;I.w=R.w||Math.max(sz.x,sz.z);I.wx=sz.x;I.wz=sz.z;I.bb=bb;
 I.layer=grp(wrap);I.liq=hex(o.c&&(k==="paint_can")?o.c:ctx&&ctx.liq&&!/^(paint_can|gas_cylinder|trash|manhole|barrel)$/.test(k)&&/^(spill|leaking|flooded)$/.test(o.st||"")?ctx.liq:LIQ[k]||0x6fc3ff);I.elec=ELEC.has(k);
 if(!isP(I)&&!isA(I)){I.cor=[];model.updateMatrixWorld(true);const hb=new T.Box3();model.traverse(o=>{if(!o.isMesh||!o.geometry||I.cor.length>720)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();hb.copy(g.boundingBox);
  for(let i=0;i<8;i++)I.cor.push(new T.Vector3(i&1?hb.max.x:hb.min.x,i&2?hb.max.y:hb.min.y,i&4?hb.max.z:hb.min.z).applyMatrix4(o.matrixWorld))})}
 I.ctx=ctx;I.set=st=>setState(I,st);setState(I,o.st);return I}
/* objects: whatever a state does to the model (tilts, shakes, tips open, breaks, falls), it never goes INTO the floor or the table it stands on */
const NOGROUND=/^(stuck|exploded)$/;let GV=null;
function ground(I){if(isP(I)||isA(I)||!I.cor||NOGROUND.test(I.st))return;const m=I.model;if(!GV)GV=new T.Vector3();m.updateMatrix();let mn=1e9;for(const c of I.cor){GV.copy(c).applyMatrix4(m.matrix);if(GV.y<mn)mn=GV.y}if(mn<-.002){m.position.y-=mn;m.updateMatrix()}}
function clearLayer(I){const L=I.layer;while(L.children.length)L.remove(L.children[0]);I.emit.forEach(e=>e.on=false);I.emit=[];I.anim=null}
function em(I,kind,off,opt){if(!I.ctx.fx)return null;const e=I.ctx.fx.emit(kind,opt&&opt.world?null:(opt&&opt.anchor)||I.g,off,opt);I.emit.push(e);return e}
function mound(I,col,r,h){const m=add(I.layer,GEO.sph(1,20,10,0,Math.PI*2,0,Math.PI/2),col,"",[0,0,0],null,[r,h,r*.75]);m.castShadow=false;return m}
function puddle(I,col,r,x,z){const m=add(I.layer,GEO.cyl(1,1,.03,26),col,col===0xf4f4ee?"s":"w",[x||0,.02,z||0],null);m.scale.set(r,1,r*.7);m.castShadow=false;return m}
function qmark(I,col){const q=grp(I.layer);add(q,GEO.tor(.28,.08,Math.PI*1.4),col,"e",[0,.45,0],[0,0,-Math.PI*.3]);add(q,GEO.cyl(.08,.08,.25,8),col,"e",[0,.05,0]);add(q,GEO.sph(.09,8,6),col,"e",[0,-.25,0]);q.position.y=I.h+.9;return q}
function flipOver(I){const m=I.model,par=m.parent;if(par)par.remove(m);m.rotation.set(Math.PI,0,.05);m.position.set(0,0,0);m.updateMatrixWorld(true);const b=new T.Box3().setFromObject(m);m.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);if(par)par.add(m)}
/* a tall flat thing (curtain, door, wardrobe, shelf) falls FORWARD onto its face, toward whoever is in front of it, and comes to rest leaning on them (about 75 deg) */
function faceDown(I){const m=I.model;m.rotation.set(1.3,0,0);m.position.set(0,0,0);ground(I)}
function lyingRot(I,a){// rotate the model onto its side and lift it so its lowest point stays on the floor (measured detached, in model space)
 // it settles the way a real one would: of four turns about its own axis it takes the one that lies LOWEST (a dallah rests on its belly, not on the tip of its spout)
 const m=I.model,par=m.parent;if(par)par.remove(m);const z=a==null?-Math.PI/2*.97:a,b=new T.Box3();let best=0,bh=1e9;
 [0,Math.PI/2,-Math.PI/2,Math.PI].forEach((y,i)=>{m.rotation.set(0,y,z,"ZYX");m.position.set(0,0,0);m.updateMatrixWorld(true);b.setFromObject(m);const hh=b.isEmpty()?0:(b.max.y-b.min.y)*(i?1.12:1);if(hh<bh-1e-6){bh=hh;best=y}});
 m.rotation.set(0,0,0);m.position.set(0,0,0);m.updateMatrixWorld(true);b.setFromObject(m);const h0=b.isEmpty()?0:b.max.y-b.min.y;
 const flat=h0>0&&bh>h0*1.05;   // a plate, a tray, a sheet of papers is already lying down: it spills where it is, only tilted, never stood on its rim
 m.rotation.set(0,flat?0:best,flat?Math.sign(z)*.09:z,"ZYX");m.position.set(0,0,0);m.updateMatrixWorld(true);b.setFromObject(m);if(!b.isEmpty()&&isFinite(b.min.y))m.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);if(par)par.add(m)}
const isP=I=>I.fam==="person",isA=I=>I.fam==="animal",isV=I=>I.fam==="vehicle";
function setState(I,st){clearLayer(I);const R=I.R,m=I.model,h=I.h,w=I.w,bs=I.bs||1;I.st=st;m.position.set(0,0,0);m.rotation.set(0,0,0,"XYZ");m.scale.setScalar(bs);
 if(I.R.root)I.R.root.position.set(0,0,0);
 if(R.open)R.open(0);if(R.power)R.power(I.k==="lamp_post"||I.k==="traffic_light"||I.k==="screen"||I.k==="tv"||I.k==="monitor"||I.k==="laptop"||I.k==="phone"||I.k==="atm"?1:0);
 if(R.wheels)R.wheels.forEach(wv=>wv.scale.set(1,1,1));
 if(I.parts){I.parts.forEach(p=>{p.c.position.copy(p.p);p.c.rotation.copy(p.r)});I.parts=null}
 if(isP(I)||isA(I)){const S=I.ctx.sand||0xd2b07a;
  if(st==="stuck"&&I.ctx.soft){mound(I,S,1.1,.5)}
  ofx(I);return}
 const anim={};I.anim=anim;
 switch(st){
  case"stuck":if(!isV(I)&&!I.ctx.soft){anim.shake=.35;qmark(I,0xff4b5c);m.rotation.z=.03;break}{const sink=isV(I)?.3:.28;m.position.y=-h*sink;m.rotation.z=isV(I)?.07:.05;m.rotation.x=isV(I)?-.03:0;mound(I,I.ctx.sand||0xd2b07a,Math.max(I.wx,1.2)*.6,h*.2);if(isV(I))[-1,1].forEach(s=>mound(I,I.ctx.sand||0xd2b07a,1.1,.5).position.set(s*I.wx*.31,0,I.wz*.5));if(isV(I))em(I,"dust",[-I.wx*.3,0,.4],{col:I.ctx.sand});anim.spin=isV(I)?14:0;anim.rock=.02;break}
  case"flat":if(R.wheels&&R.wheels.length&&isV(I)){const wv=R.wheels[0];wv.scale.set(1,.55,1);m.rotation.z=.07;m.position.y=-.08}else{m.scale.set(1.15*bs,.55*bs,1.15*bs)}break;
  case"fallen":if(!isV(I)&&I.h>1.2&&I.wz<Math.min(I.wx,I.h)*.45)faceDown(I);else if(isV(I)||I.wx>I.h*1.25)flipOver(I);else lyingRot(I);em(I,"dust",[0,0,0],{col:0xcfc4b0,s:.6});if(isV(I)&&R.wheels)anim.spin=9;break;
  case"spill":{lyingRot(I,-1.62);const p=puddle(I,I.liq,.4,w*.55,.2);anim.grow={m:p,to:Math.max(1.1,w*.9)};em(I,"drip",[w*.45,h*.35,0],{col:I.liq,h:.3,spread:.15});break}
  case"broken":m.rotation.z=.18;m.rotation.x=.08;for(let i=0;i<7;i++)add(I.layer,GEO.box(.16+rnd(i)*.2,.08+rnd(i+1)*.12,.14+rnd(i+2)*.2),R.c||0x8a8f98,R.cv||"",[(rnd(i*3)-.5)*w*1.4,.06,(rnd(i*5)-.5)*1.4+.4],[rnd(i)*3,rnd(i*2)*3,rnd(i*4)*3]);if(I.elec){em(I,"sparks",[0,h*.6,.3],{s:.8});em(I,"smoke",[0,h*.8,0],{s:.35})}break;
  case"burning":{const L=new T.PointLight(0xff8a2a,2.2,9,1.6);L.position.set(0,h*.8+.6,.5);I.layer.add(L);anim.flick=L;em(I,"fire",[0,h*.75,0],{s:Math.max(.9,Math.min(2.2,w*.45))});em(I,"smoke",[0,h+1.2,0],{s:Math.max(.8,Math.min(1.8,w*.35))});break}
  case"smoking":em(I,"smoke",[0,h*.9,0],{s:Math.max(.7,Math.min(1.6,w*.35))});anim.rock=.015;break;
  case"leaking":{const p=puddle(I,I.liq,.3,0,.5);anim.grow={m:p,to:Math.max(.9,w*.6)};em(I,"drip",[0,h*.75,.5],{col:I.liq,h:h*.75,spread:Math.min(.8,w*.4)});break}
  case"flooded":{const wv=add(I.layer,GEO.box(Math.max(3,w*1.6),1,Math.max(2.4,I.wz*1.6+1)),I.liq&&I.liq!==0x6fc3ff&&I.liq!==0x9fd8ff?I.liq:0x3a8fd8,"w",[0,0,0]);wv.castShadow=false;anim.flood={m:wv,to:Math.max(.6,h*.45)};em(I,"bubbles",[0,.2,0],{s:1.2});break}
  case"frozen":{const ice=add(I.layer,GEO.rbox(I.wx*1.15+.3,h*1.1+.2,I.wz*1.15+.3,.12),0xbfe8ff,"i",[0,(h*1.1+.2)/2,0]);ice.castShadow=false;em(I,"breath",[0,h+.2,0],{s:2});break}
  case"floating":anim.float=1;break;
  case"flying":anim.fly=1;break;
  case"shaking":anim.shake=1;break;
  case"spinning":anim.spinY=1;break;
  case"moving":anim.move=1;anim.spin=10;break;
  case"open":if(R.open)R.open(1);else m.rotation.x=-.25;break;
  case"dirty":for(let i=0;i<8;i++){const sp=add(I.layer,GEO.sph(.18+rnd(i)*.18,10,6),0x5a3a1e,"",[(rnd(i*3)-.5)*I.wx,h*(.2+rnd(i*5)*.7),I.wz/2+.02],null,[1,1,.25]);sp.castShadow=false}em(I,"smell",[0,h,0]);break;
  case"torn":m.rotation.z=.05;add(I.layer,GEO.shape([[-.4,0],[.1,.5],[.4,-.1],[-.1,-.4]],.04),0x2a1a12,"",[0,h*.6,I.wz/2+.03]);em(I,"foam",[0,h*.6,I.wz/2+.1],{s:.6});break;
  case"ringing":anim.shake=.4;em(I,"ring",[0,h+.4,0],{s:1});break;
  case"empty":qmark(I,0xffd23a);break;
  case"hot":{const L=new T.PointLight(0xff3a1a,1.6,6,1.6);L.position.set(0,h*.6,.8);I.layer.add(L);em(I,"heat",[0,h,0],{s:1.2});em(I,"steam",[0,h,0],{s:.8});break}
  case"off":if(R.power)R.power(0);break;
  case"on":if(R.power)R.power(1);break;
  case"jammed":anim.shake=.5;qmark(I,0xff4b5c);em(I,"smoke",[0,h,0],{s:.4});break;
  case"exploded":{m.visible=true;const kids=[];m.traverse(c=>{if(c.isMesh)kids.push(c)});I.parts=kids.map((c,i)=>({c,p:c.position.clone(),r:c.rotation.clone(),d:new T.Vector3(rnd(i)-.5,rnd(i+9)*.8+.2,rnd(i+17)-.5).normalize().multiplyScalar(.8+rnd(i*3)*1.6)}));anim.boom=1;em(I,"smoke",[0,h*.5,0],{s:1.2});em(I,"fire",[0,.2,0],{s:.8});em(I,"sparks",[0,h*.5,0],{s:1});break}
  case"melted":m.scale.set(1.25*bs,.42*bs,1.25*bs);puddle(I,R.c||0x8a8f98,w*.6,0,0);em(I,"steam",[0,h*.4,0],{s:.6});break;
  default:break}
 ground(I);ofx(I)}
function ofx(I){const h=I.h,w=I.w;(I.o.fx||[]).forEach(f=>{const off=f==="tears"||f==="sweat"?[0,h*.85,.3]:f==="confetti"||f==="fireworks"?[0,0,0]:f==="drip"?[0,h*.8,.4]:f==="dust"?[0,0,0]:[0,h*.8,0];em(I,f,off,{col:I.liq,h:h*.8,s:f==="fire"||f==="smoke"?Math.max(.8,Math.min(2,w*.4)):1})})}
/* per-frame */
function upd(I,t){const R=I.R,a=I.anim||{},m=I.model,u=t+I.ph;
 if(isP(I)){const ps=I.mood||I.st,P=pose(R,ps==="sit"&&I.sitF?"sitf":ps,t,I.ph);if(R.fx!==I._fx){(I._fe||[]).forEach(e=>e&&(e.on=false));I._fe=[];I._fx=R.fx;
   if(R.fx==="tears"||R.fx==="sweat"||R.fx==="steam"||R.fx==="notes"||R.fx==="stars"||R.fx==="zzz")I._fe.push(em(I,R.fx,R.fx==="tears"?[0,.47,.4]:R.fx==="steam"||R.fx==="stars"?[0,1.1,0]:R.fx==="notes"||R.fx==="zzz"?[.3,1.2,0]:[0,.6,.2],{anchor:R.head}));
   else if(R.fx==="cough"||R.fx==="breath")I._fe.push(em(I,R.fx,[0,.25,.45],{anchor:R.head}))}
  I._fe&&I._fe.forEach(e=>{if(e)e.s=R.root.scale.x});
  return}
 if(isA(I)){const f=animalPose(R,I.mood||I.st,t,I.ph);if(f!==I._fx){(I._fe||[]).forEach(e=>e&&(e.on=false));I._fe=[];I._fx=f;if(f)I._fe.push(em(I,f,f==="dust"?[0,0,0]:[R.q?R.q.hl*.8:.3,0,0],{anchor:f==="dust"?I.g:R.head||I.g,col:I.ctx.sand}))}
  if(I.st==="fly"&&!R.bird){m.position.y=1.2+Math.sin(u*2)*.4;m.rotation.z=Math.sin(u*1.5)*.2}return}
 if(a.spin&&R.wheels)R.wheels.forEach(w=>w.rotation.z=-u*a.spin);
 if(a.rock){m.rotation.z=(I.st==="stuck"?.06:0)+Math.sin(u*14)*a.rock}
 if(a.grow){const k=Math.min(1,(t-I.t0)/4+.25);a.grow.m.scale.set(a.grow.to*k,1,a.grow.to*k*.7)}
 if(a.flood){const k=Math.min(1,(t-I.t0)/5+.2);a.flood.m.scale.y=Math.max(.01,a.flood.to*k);a.flood.m.position.y=a.flood.to*k/2}
 if(a.flick)a.flick.intensity=2+Math.sin(u*23)*.5+Math.sin(u*37)*.4;
 // self-motion counts from the moment the state began and eases in from rest (no jump when a thing starts to float, fly or drive)
 const v=Math.max(0,t-(I.t0||0)),ramp=d=>{const r=Math.min(1,v/d);return r*r*(3-2*r)};
 if(a.float){const r=ramp(.8);m.position.y=r*(1+Math.sin(v*2)*.35);m.rotation.z=r*Math.sin(v*1.3)*.15}
 if(a.fly){const r=ramp(1.2);m.position.set(Math.sin(v*.9)*1.2,.5*r+(1-Math.cos(v*.7))*1.7,Math.sin(v*.6)*.3);m.rotation.set(Math.sin(v*1.3)*.8*r,v*.7,Math.sin(v)*.6*r)}
 if(a.shake){m.position.x=(rnd(Math.floor(u*40))-.5)*.12*a.shake;m.rotation.z=Math.sin(u*40)*.04*a.shake}
 if(a.spinY)m.rotation.y=v*5;
 if(a.move){m.position.x=Math.sin(v*.8)*1.4;if(R.wheels)R.wheels.forEach(w=>w.rotation.z=-m.position.x/.42)}
 if(a.boom&&I.parts){const k=Math.min(1,(t-I.t0)*2.5),e=1-Math.pow(1-k,3);if(!GV)GV=new T.Vector3();I.g.updateWorldMatrix(true,false);const fy=I.g.matrixWorld.elements[13]+.04;
  I.parts.forEach(p=>{p.c.position.set(p.p.x+p.d.x*e,p.p.y+p.d.y*e*1.2-(k>.5?(k-.5)*.4:0),p.p.z+p.d.z*e);p.c.rotation.set(p.r.x+p.d.x*e*2,p.r.y+p.d.z*e*2,p.r.z+p.d.y*e*2);
   if(p.c.parent){p.c.updateWorldMatrix(true,false);GV.setFromMatrixPosition(p.c.matrixWorld);if(GV.y<fy){GV.y=fy;p.c.parent.worldToLocal(GV);p.c.position.copy(GV)}}})}
 if(R.tick)R.tick(u,I.st);ground(I)}
return{init(t){T=t},get T(){return T},ground,std,H,def(k,f){KB[k]=f},defEnv(k,f){ENVB[k]=f},KB,ENVB,person,quad,bird,pose,face,animalPose,FXSys,inst,setState,upd,tex,mat,rnd,shade,hex,LOOK,QD}})();
if(typeof module!=="undefined")module.exports=MD3;
