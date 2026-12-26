"use strict";
/* ===== MD3: real 3D models (Three.js meshes, not sprites) for every kind in SceneSpec v2 =====
   - cached geometries + PBR materials (MeshStandardMaterial), procedural canvas textures (shemagh, sadu, carpet, tiles…)
   - articulated person rig (thobe/abaya/uniform, shemagh/hijab/helmet…, a face with eyes/brows/mouth) with a pose per state
   - animals live in animals3d.js, people in people3d.js, both built with bake3d.js
   - a generic STATE layer that changes any model physically (sinks into a sand mound, lies on its side, spills a puddle,
     burns with real light, floods, freezes in ice, explodes into its own parts…) and can switch state on the result
   - an analytic particle system (instanced; every particle is a pure function of time, so it never drifts or leaks)
   Kinds are registered by kinds3d-out.js, kinds3d-home.js and kinds3d-tools.js, places by env3d.js. THREE is passed in by init() (loaded lazily). */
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
   PEOPLE live in people3d.js (skeleton, clothes, cloth, poses, faces): it hands itself in with MD3.people()
   ===================================================================================== */
let PP=null;const person=(k,o)=>PP.person(k,o),pose=(R,st,t,ph)=>PP.pose(R,st,t,ph),face=(R,e,m,b,t)=>PP.face(R,e,m,b,t),people=p=>{PP=p};
/* =====================================================================================
   ANIMALS live in animals3d.js (skins, joints, gaits, moods): it hands itself in with MD3.animals()
   ===================================================================================== */
let AN=null;const animal=(k,o)=>AN.make(k,o),animalPose=(R,st,t,ph)=>AN.pose(R,st,t,ph),animals=a=>{AN=a};
/* a pixel heart, row by row: [middle, width, height, colour] */
const HEART=[[-1.5,2,2.5,0xff8aa6],[1.5,2,2.5,0xff5a78],[0,7,1.5,0xff3d5e],[0,7,.5,0xff3d5e],[0,5,-.5,0xf02a50],[0,3,-1.5,0xd81e46],[0,1,-2.5,0xb81438]];
/* =====================================================================================
   FX — analytic particles. emit(kind, anchor Object3D, offset, opt) registers an emitter.
   ===================================================================================== */
function FXSys(scene){const ico=n=>{const q=new T.IcosahedronGeometry(1,n),a=q.attributes.position;q.setAttribute("normal",new T.Float32BufferAttribute(Array.from(a.array),3));return q};
 // g: little squares (sparks, fire, notes) · p: chips of stone · w: drops · s: big soft puffs (smoke) · c: small soft puffs (dust, steam, breath)
 // t: thin threads (rain, sand on the wind) · v: veils of haze; these two leave no depth, so no ink line is drawn round them
 const N={g:1400,p:400,w:900,s:420,c:640,v:200,t:640},geo={v:new T.SphereGeometry(1,14,10),t:new T.BoxGeometry(1,1,1),g:new T.BoxGeometry(1,1,1),p:new T.IcosahedronGeometry(1,0),w:new T.SphereGeometry(1,8,6),s:ico(2),c:ico(1)};
 const mats={v:new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:.2,depthWrite:false}),t:new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,transparent:true,opacity:.92,depthWrite:false}),g:new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),p:std({color:0xffffff,roughness:1,flatShading:true}),w:std({color:0xffffff,roughness:.12,metalness:.1}),s:std({color:0xffffff,roughness:1,metalness:0,emissive:0x26262c}),c:std({color:0xffffff,roughness:1,metalness:0,emissive:0x2c2a2c})};
 const IM={};for(const k in N){const m=new T.InstancedMesh(geo[k],mats[k],N[k]);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;const C=new T.Color(1,1,1);for(let i=0;i<N[k];i++)m.setColorAt(i,C);m.count=0;scene.add(m);IM[k]=m}
 const em=[],M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),VP=new T.Vector3(),VS=new T.Vector3(),C=new T.Color(),W=new T.Vector3();let n={g:0,p:0,w:0,s:0,c:0,v:0,t:0};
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
  steam:(o,t,x,y,z,s,i)=>{for(let k=0;k<13;k++){const u=(t*.42+k/13)%1,q=u<.15?u/.15:Math.pow(1-u,.7);put("c",x+(rnd(k+i)-.5)*.5*s+Math.sin(t*2+k)*.16*s*u,y+u*1.9*s,z+(rnd(k*3+i)-.5)*.4*s,s*(.07+u*.2)*q,u<.5?0xffffff:0xe6ecf6,k,u,1,.9,1)}},
  cough:(o,t,x,y,z,s,i)=>{for(let k=0;k<8;k++){const u=(t*.8+k/8)%1;put("c",x+u*.35+(rnd(k)-.5)*.2*u,y+u*.45+(rnd(k*3)-.5)*.2*u,z+u*.95,s*(.05+u*.15)*Math.pow(1-u,.6),0xc4c4cc,k,u)}},
  breath:(o,t,x,y,z,s,i)=>{for(let k=0;k<7;k++){const u=(t*.6+k/7)%1;put("c",x+(rnd(k)-.5)*.15*u,y+u*.25,z+u*.75,s*(.04+u*.11)*Math.pow(1-u,.6),0xe8f4ff,k,u)}},
  drip:(o,t,x,y,z,s,i)=>{const h=o.h||1.6;for(let k=0;k<8;k++){const u=(t*1.1+k/8)%1,dx=(rnd(k+i)-.5)*(o.spread||.6);if(u<.85)put("w",x+dx,y-u*u/.72*h,z+(rnd(k*3)-.5)*.2,.07*s,o.col||0x6fc3ff,0,0,1,1.5,1);else{const v=(u-.85)/.15;for(let j=0;j<3;j++)put("w",x+dx+(j-1)*v*.25,y-h+Math.sin(v*Math.PI)*.12,z,.04*s*(1-v),o.col||0x6fc3ff)}}},
  tears:(o,t,x,y,z,s,i)=>{for(let k=0;k<10;k++){const u=(t*1.4+k/10)%1,sd=k%2?1:-1;put("w",x+sd*(.15+u*.5)*s,y+(u*.25-u*u*1.6)*s,z+.1,.06*s,0x7fd6ff)}},
  sweat:(o,t,x,y,z,s,i)=>{for(let k=0;k<6;k++){const u=(t*1.2+k/6)%1,sd=k%2?1:-1;put("w",x+sd*(.3+u*.6)*s,y+(u*.6-u*u*1.4)*s,z+(rnd(k)-.5)*.3,.055*s,0x9fe0ff,0,0,1,1.4,1)}},
  sparks:(o,t,x,y,z,s,i)=>{for(let k=0;k<22;k++){const T0=(t*1.3+rnd(k+i))%1,a=rnd(k*3+i)*6.28,b=rnd(k*5+i)*.8+.4,v=(1+rnd(k*7))*1.4*s;put("g",x+Math.cos(a)*b*v*T0,y+(1.6*T0-2.4*T0*T0)*v*.8,z+Math.sin(a)*b*v*T0*.6,.05*s*(1-T0),T0<.3?0xffffff:0xffd23a)}},
  electric:(o,t,x,y,z,s,i)=>{const on=Math.floor(t*12)%3!==0;if(!on)return;for(let b=0;b<3;b++){let px=x,py=y,pz=z;const a=rnd(Math.floor(t*12)+b*7+i)*6.28;for(let k=0;k<6;k++){px+=Math.cos(a)*.18*s+(rnd(k+b+Math.floor(t*12))-.5)*.2*s;py+=(rnd(k*3+b+Math.floor(t*12))-.3)*.25*s;pz+=Math.sin(a)*.1*s;put("g",px,py,pz,.06*s,k%2?0xbfe8ff:0x4aa8ff)}}},
  dust:(o,t,x,y,z,s,i)=>{const c=o.col||0xd2b07a;for(let k=0;k<18;k++){const u=(t*.85+k/18)%1,a=rnd(k+i)*6.28,r=(.25+u*1.0)*s*(.7+rnd(k*5+i)*.5);put("c",x+Math.cos(a)*r,y+.06+u*.5*s*(.6+rnd(k*7+i)*.7),z+Math.sin(a)*r*.62,s*(.07+u*.17)*(u<.2?u/.2:Math.pow(1-u,.75)),c,k,u,1.1,.85,1.1)}for(let k=0;k<5;k++){const u=(t*1.3+k/5)%1,a=rnd(k*11+i)*6.28;put("p",x+Math.cos(a)*u*1.1*s,y+(1.5*u-1.7*u*u)*.7*s+.03,z+Math.sin(a)*u*.7*s,.035*s,c,u*9+k,u*6)}},
  stars:(o,t,x,y,z,s,i)=>{for(let k=0;k<4;k++){const a=t*4+k*1.57;put("g",x+Math.cos(a)*.55*s,y+Math.sin(a*2)*.08,z+Math.sin(a)*.55*s,.11*s,k%2?0xffe14d:0xffffff,t*3,a)}},
  splash:(o,t,x,y,z,s,i)=>{for(let k=0;k<16;k++){const u=(t*1.2+rnd(k+i))%1,a=rnd(k*3+i)*6.28,v=.8+rnd(k*5)*.8;put("w",x+Math.cos(a)*u*1.2*s,y+(2.2*u-2.8*u*u)*v*s,z+Math.sin(a)*u*.8*s,.07*s*(1-u*.5),o.col||0x6fc3ff)}},
  bubbles:(o,t,x,y,z,s,i)=>{for(let k=0;k<12;k++){const u=(t*.35+k/12)%1;put("w",x+(rnd(k+i)-.5)*1.2*s+Math.sin(t*3+k)*.12,y+u*1.8*s,z+(rnd(k*3+i)-.5)*.8*s,(.05+rnd(k)*.08)*s*(u<.9?1:(1-u)*10),0xd8f2ff)}},
  foam:(o,t,x,y,z,s,i)=>{for(let k=0;k<18;k++){const u=(t*.25+k/18)%1,a=rnd(k+i)*6.28,r=rnd(k*3+i)*.8*s;put("w",x+Math.cos(a)*r,y+u*.5*s+rnd(k*9)*.2,z+Math.sin(a)*r*.7,(.12+rnd(k)*.12)*s*Math.sin(u*Math.PI),0xffffff)}},
  confetti:(o,t,x,y,z,s,i)=>{const CC=[0xff4b5c,0xffd23a,0x3ddc84,0x3a86ff,0xb38bff,0xff8ad8];for(let k=0;k<40;k++){const u=(t*.22+rnd(k+i))%1;put("g",x+(rnd(k*3+i)-.5)*7*s+Math.sin(t*2+k)*.3,y+4.5*s-u*4.8*s,z+(rnd(k*5+i)-.5)*4*s,.09*s,CC[k%6],t*4+k,t*3+k,1.6,.25,1)}},
  zzz:(o,t,x,y,z,s,i)=>{for(let k=0;k<3;k++){const u=(t*.4+k/3)%1,q=s*(.08+u*.12);const bx=x+u*.6+Math.sin(u*6)*.1,by=y+u*1.2,c=u<.5?0x1de9ff:0x99bcff,e=u>.85?(1-u)/.15:1;put("g",bx,by+q*.9*e,z,q*e,c,0,0,1.7,.36,.36);put("g",bx,by-q*.9*e,z,q*e,c,0,0,1.7,.36,.36);for(let j=-1;j<=1;j++)put("g",bx+j*q*.42*e,by+j*q*.46*e,z,q*e,c,0,0,.5,.46,.36)}},
  notes:(o,t,x,y,z,s,i)=>{const CC=[0xff8ad8,0x7ff0ff,0xffe14d];for(let k=0;k<5;k++){const u=(t*.5+k/5)%1,px=x+(rnd(k+i)-.5)*1.2+Math.sin(t*3+k)*.2,py=y+u*1.6;put("g",px,py,z,.09*s*(1-u*.3),CC[k%3]);put("g",px+.07*s,py+.14*s,z,.03*s,CC[k%3],0,0,1,6,1)}},
  paper:(o,t,x,y,z,s,i)=>{for(let k=0;k<12;k++){const u=(t*.3+rnd(k+i))%1;put("g",x+(rnd(k*3+i)-.5)*2*s+u*1.5*s*(o.wind||0),y+Math.sin(u*Math.PI)*2*s+.2,z+(rnd(k*5)-.5)*1.5*s,.2*s,0xf7f7f2,t*2+k,t*3+k,1.4,.05,1)}},
  heat:(o,t,x,y,z,s,i)=>{for(let k=0;k<8;k++){const u=(t*.6+k/8)%1;put("g",x+(rnd(k+i)-.5)*1*s+Math.sin(t*5+k)*.1,y+u*1.5*s,z,.05*s*(1-u),0xff6a2a,0,0,1,3,1)}},
  jet:(o,t,x,y,z,s,i)=>{const d=o.dir||1;for(let k=0;k<24;k++){const u=(t*1.6+k/24)%1;put("w",x+d*u*2.2*s,y+(u*1.2-u*u*2)*s+.0,z+(rnd(k+i)-.5)*.2,.07*s,o.col||0x6fc3ff)}},
  smell:(o,t,x,y,z,s,i)=>{for(let k=0;k<11;k++){const u=(t*.35+k/11)%1;put("c",x+Math.sin(u*8+k)*.32*s,y+u*1.9*s,z+(rnd(k+i)-.5)*.5,s*(.05+u*.13)*Math.pow(1-u,.7),k%2?0x8fc93a:0xb5dc5a,k,u)}},
  bark:(o,t,x,y,z,s,i)=>{for(let k=0;k<3;k++){const u=(t*1.5+k/3)%1;for(let j=0;j<6;j++){const a=-.6+j*.24;put("g",x+Math.cos(a)*u*1.2,y+Math.sin(a)*u*1.2,z,.05*(1-u),0xffffff)}}},
  ring:(o,t,x,y,z,s,i)=>{for(let k=0;k<2;k++){const u=(t*1.2+k/2)%1;for(let j=0;j<10;j++){const a=j/10*6.28;put("g",x+Math.cos(a)*u*1*s,y+Math.sin(a)*u*1*s,z,.05*s*(1-u),0xffe14d)}}},
  // rain: long slanting drops, and where each one lands a little crown of water jumps up
  rain:(o,t,x,y,z,s,i)=>{const w=o.wind||0;for(let k=0;k<230;k++){const u=(t*1.7+rnd(k))%1,X=-16+rnd(k*3)*31,Z=-7+rnd(k*7)*13.5;put("t",X+u*1.5*w,13-u*13,Z,.034,k%3?0xe6f2ff:0xa9ccff,0,0,1,17+rnd(k*5)*10,1);
    if(u<.24&&k<150){const v=u/.24,r=.05+v*.22,q=Math.sin(v*Math.PI)*.22;for(let j=0;j<2;j++){const a=j*3.14+k;put("t",X+1.5*w+Math.cos(a)*r,.04+q,Z+Math.sin(a)*r,.06*(1-v*.5),0xf2f8ff,a,0)}}}},
  /* a dust storm: low clouds of it roll along behind everything, long threads of sand ride the wind, grains hop over the ground.
     In a room (o.ind) it hangs in the air as motes that sink, with slow clouds along the walls */
  sand:(o,t,x,y,z,s,i)=>{const C=[0xe2bc84,0xf0d09c,0xcba068];
   if(o.ind){for(let k=0;k<150;k++){const u=(t*.035*(1+rnd(k))+rnd(k*3))%1;put("t",-12+rnd(k*5)*24+Math.sin(t*.5+k)*.6,7.4-u*7.4,-6.4+rnd(k*7)*9.6+Math.cos(t*.4+k)*.4,.028+rnd(k*11)*.034,k%3?0xf6e2bc:0xd8b27c,t+k,k)}
    for(let k=0;k<8;k++){const u=(t*.03+k/8+rnd(k)*.05)%1,q=Math.min(1,u*7,(1-u)*7);for(let j=0;j<6;j++){const a=j*1.05+t*.35+k;put("v",-14+u*28+(j-2.5)*.8,.5+rnd(k*5+j)*1.5+Math.sin(a)*.1,-6+rnd(k*7+j)*1.2,(.7+rnd(k*9+j)*.8)*q,C[j%3],a*.3,k,1.7,.72,1)}}return}
   for(let k=0;k<13;k++){const u=(t*(.055+rnd(k)*.03)+rnd(k*3))%1,X=-21+u*42,Z=-7.6-rnd(k*7)*3.4,q=Math.min(1,u*8,(1-u)*8);for(let j=0;j<6;j++){const a=j*1.05+t*1.1+k;put("v",X+(j-2.5)*1.1+Math.cos(a)*.3,.5+rnd(k*5+j)*2.2+Math.sin(a)*.2,Z+Math.sin(a*1.3)*.4,(1.1+rnd(k*9+j)*1.2)*q,C[(j+k)%3],a*.3,k,1.8,.66,1)}}
   for(let k=0;k<110;k++){const u=(t*(.5+rnd(k)*.4)+rnd(k*3))%1;put("t",-18+u*36,.12+Math.pow(rnd(k*5),1.5)*6.8+Math.sin(u*8+k)*.25,-7+rnd(k*7)*11,.02+rnd(k*13)*.012,C[k%3],0,0,16+rnd(k*11)*30,1,1)}
   for(let k=0;k<60;k++){const u=(t*(.42+rnd(k)*.2)+rnd(k*3))%1,b=(u*9+rnd(k*5))%1;put("t",-16+u*32,.04+Math.sin(b*Math.PI)*.28,-5+rnd(k*7)*8.5,.035,C[k%3],k,u*20)}},
  leaves:(o,t,x,y,z,s,i)=>{for(let k=0;k<40;k++){const u=(t*.25+rnd(k))%1;put("g",-14+u*30,.3+rnd(k*3)*5+Math.sin(t*3+k)*.5,-6+rnd(k*7)*12,.1,k%3?0x7a9a3a:0xc9a05e,t*5+k,t*3,1.4,.2,1)}},
  // the rain of one small cloud: straight threads from its belly to the floor (h: how far that is, w: how wide it is), a crown where each lands
  shower:(o,t,x,y,z,s,i)=>{const h=o.h||4,w=o.w||1.4;for(let k=0;k<64;k++){const u=(t*1.35+rnd(k))%1,X=x+(rnd(k*3)-.5)*2*w,Z=z+(rnd(k*7)-.5)*w*1.2,Y=y-u*h;put("t",X,Y,Z,.04,k%3?0xdcefff:0x8fc4ff,0,0,1,8+rnd(k*5)*6,1);
    if(u>.86){const v=(u-.86)/.14;for(let j=0;j<3;j++)put("w",X+Math.cos(j*2.1+k)*v*.22,y-h+.06+Math.sin(v*Math.PI)*.16,Z+Math.sin(j*2.1+k)*v*.22,.07*(1-v*.5),0xbfe2ff)}}},
  starsky:(o,t,x,y,z,s,i)=>{for(let k=0;k<120;k++){const tw=.6+.4*Math.sin(t*2+k);put("g",-40+rnd(k)*80,9+rnd(k*3)*18,-34+rnd(k*5)*4,.06*tw+.02,0xffffff)}},
  burst:(o,t,x,y,z,s,i)=>{const u=Math.min(1,(t-(o.t0||0))*1.6);if(u>=1){o.done=1;return}if(u<0)return;for(let k=0;k<30;k++){const a=rnd(k+i)*6.28,b=rnd(k*3+i)*1.2,e=1-Math.pow(1-u,2.4);put("c",x+Math.cos(a)*e*1.7*s,y+.2+b*e*1.1*s,z+Math.sin(a)*e*1.05*s,s*(.14+u*.24)*Math.pow(1-u,.8)*(.7+rnd(k*7)*.6),o.col||0xe6dcc8,k,u)}},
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
   for(let k=0;k<20;k++){const a=rnd(k+i)*6.28,v=(.4+rnd(k*3+i)*1.4)*s;put("c",x+Math.cos(a)*v*e,y+.12+e*(.2+rnd(k*5)*.75)*s,z+Math.sin(a)*v*e*.6,(.1+e*.24)*s*fo*(.7+rnd(k*9)*.5),c,k,a,1,.85,1)}
   if(o.bits!==0)for(let k=0;k<12;k++){const a=rnd(k*7+i)*6.28,v=(1.6+rnd(k*9)*2.2)*s,vy=(1.8+rnd(k*11)*2.4)*s,q=Math.min(u*d,1.05),yy=y+vy*q-4.9*q*q;if(yy<0)continue;put("p",x+Math.cos(a)*v*q,yy,z+Math.sin(a)*v*q*.7,.07*s*(1-u),c,u*9+k,u*6)}},
  wave1:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/1.3;if(u>=1){o.done=1;return}if(u<0)return;for(let w=0;w<3;w++){const uu=u*1.6-w*.25;if(uu<=0||uu>=1)continue;const r=(.35+uu*1.7)*s;for(let j=0;j<22;j++){const a=j/22*6.28;put("g",x+Math.cos(a)*r,y+Math.sin(a)*r*.85,z+.35,.075*s*(1-uu),o.col||0xffe14d)}}},
  fling:(o,t,x,y,z,s,i)=>{const u=(t-o.t0)/.9;if(u>=1){o.done=1;return}if(u<0)return;const c=o.col||0x6fc3ff;for(let k=0;k<16;k++){const a=rnd(k+i)*6.28,v=(1.2+rnd(k*3+i)*1.6)*s,vy=(1.4+rnd(k*5+i)*1.8)*s,q=u*.9,yy=y+vy*q-4.9*q*q;if(yy<0)continue;put("w",x+Math.cos(a)*v*q,yy,z+Math.sin(a)*v*q*.7,.06*s*(1-u*.5),c)}},
  // (pixel hearts that rise and sway; banknotes that flutter down out of a hand; the spark that runs along a fuse to o.to)
  hearts:(o,t,x,y,z,s,i)=>{for(let k=0;k<4;k++){const u=(t*.5+k/4)%1,q=.036*s*(u<.18?u/.18:u>.78?(1-u)/.22:1),X=x+(k%2?.5:-.5)*(.35+rnd(k+i)*.8)*s+Math.sin(u*7+k*2)*.12,Y=y+.1+u*1.35*s;if(q<.004)continue;HEART.forEach(([a,w,j,c])=>put("g",X+a*q,Y+j*q,z,q,c,0,0,w,1,1))}},
  bills:(o,t,x,y,z,s,i)=>{for(let k=0;k<10;k++){const u=(t*.8+k/10)%1,a=rnd(k+i)*6.28,r=(.15+u*.95)*s,Y=y+(1.25*u-2.7*u*u)*s;if(Y<.05)continue;put("g",x+Math.cos(a)*r+Math.sin(t*6+k)*.07,Y,z+Math.sin(a)*r*.6,.21*s,k%3?0x4fbf6a:0xa9e8b2,Math.sin(t*7+k)*.8+.5,t*2+k,1.7,.09,.95)}},
  fuse:(o,t,x,y,z,s,i)=>{const to=o.to,u=(t-o.t0)/(o.d||1.2);if(!to)return;if(u>=1){o.done=1;return}if(u<0)return;const wx=q=>x+(to.x-x)*q+Math.sin(q*9)*.12*(1-q),wz=q=>z+(to.z-z)*q+Math.cos(q*8)*.1*(1-q);for(let k=0;k<26;k++){const q=k/25;if(q>u)put("t",wx(q),y,wz(q),.05,0x3a2a20,0,0,2.4,.6,.8)}
   const X=wx(u),Z=wz(u);for(let k=0;k<12;k++){const v=(t*4+k/12)%1,a=rnd(k*3+Math.floor(t*4+k/12))*6.28;put("g",X+Math.cos(a)*v*.34,y+.05+v*.5-v*v*.3,Z+Math.sin(a)*v*.3,.075*(1-v),v<.4?0xffffff:0xffd23a)}put("g",X,y+.06,Z,.15,0xfff3a0,t*9,t*7)},
  // directed: a spray stream from x,y,z to o.to (a Vector3 the stage moves), a wind spiral (spin) toward o.to
  // a cone of light from his torch to what it falls on, and the bright patch there
  beam:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z,c=o.col||0xfff0a8,f=.9+.1*Math.sin(t*23);for(let k=0;k<16;k++){const u=(k+1)/16;put("v",x+dx*u,y+dy*u,z+dz*u,(.06+u*.62)*s*f,c)}for(let k=0;k<10;k++){const u=(t*.5+k/10)%1,a=k*2.4+t;put("g",x+dx*u+Math.cos(a)*.3*u,y+dy*u+Math.sin(a)*.3*u,z+dz*u,.03*s,0xfffbe0)}},
  // the warm light round a lantern, a candle, a bulb
  halo:(o,t,x,y,z,s,i)=>{const f=1+.07*Math.sin(t*17)+.04*Math.sin(t*29),k=Math.min(1,(t-(o.t0||0))/.4);for(const [r,c] of[[.34,0xfff6cf],[.62,0xffe08a],[1.05,0xffc860]])put("v",x,y+.12,z,r*s*f*k,o.col||c);for(let j=0;j<8;j++){const u=(t*.45+j/8)%1,a=j*2.4;put("g",x+Math.cos(a)*(.25+u*.6)*s,y+u*.9*s,z+Math.sin(a)*(.25+u*.5)*s,.035*s*(1-u),0xfff0b0)}},
  // a gust of air: white streaks from here to there, spreading as they go
  gust:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z,L=Math.hypot(dx,dy,dz)||1,ry=Math.asin(Math.max(-1,Math.min(1,dx/L))),rx=Math.atan2(-dy,dz);for(let k=0;k<15;k++){const u=(t*1.7*(1+rnd(k+i)*.5)+k/15)%1,w=(.1+u*.85)*s,a=rnd(k*3+i)*6.28,r=rnd(k*7+i)*w;put("t",x+dx*u*1.12+Math.cos(a)*r,y+dy*u*1.12+Math.sin(a)*r,z+dz*u*1.12,.035*s*(1-u*.4),0xffffff,rx,ry,1,1,14*Math.sin(Math.PI*Math.min(1,u*1.1+.05)))}for(let k=0;k<5;k++){const u=(t*1.3+k/5)%1;put("c",x+dx*u,y+dy*u+(rnd(k)-.5)*.3*u,z+dz*u,(.05+u*.16)*s*(1-u*.6),0xffffff,k,t)}},
  stream:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z,L=Math.hypot(dx,dy,dz)||1;for(let k=0;k<36;k++){const u=(t*2.3+k/36)%1,sp=(rnd(k+i)-.5)*.4*u;put("w",x+dx*u+sp,y+dy*u+Math.sin(u*Math.PI)*L*.08+(rnd(k*3+i)-.5)*.18*u,z+dz*u+sp*.6,(.07+u*.08)*s,o.col||0x6fc3ff)}
   for(let k=0;k<10;k++){const u=(t*1.5+k/10)%1,a=rnd(k*7+i)*6.28;put("w",to.x+Math.cos(a)*u*.9,to.y+u*.6-u*u*.9,to.z+Math.sin(a)*u*.6,.09*s*(1-u),o.col||0x6fc3ff)}},
  arc:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z,h=o.h||1.4;for(let k=0;k<20;k++){const u=((k+t*4)%20)/20;put("g",x+dx*u,y+dy*u+Math.sin(u*Math.PI)*h,z+dz*u,.1*s*(1-u*.35),u>.9?0xffffff:(o.col||0xffe14d))}
   const p=(t*2)%1;for(let j=0;j<12;j++){const a=j/12*6.28;put("g",to.x+Math.cos(a)*(.25+p*.35),Math.max(.05,to.y-.02),to.z+Math.sin(a)*(.25+p*.35)*.7,.06*s*(1-p),o.col||0xffe14d)}},   // dotted throw arc that marches toward a pulsing target ring
  whirl:(o,t,x,y,z,s,i)=>{const to=o.to;if(!to)return;const dx=to.x-x,dy=to.y-y,dz=to.z-z;for(let k=0;k<32;k++){const u=(t*1.3+k/32)%1,a=u*14+t*7,r=.2+u*.7;put("g",x+dx*u,y+dy*u+Math.sin(a)*r,z+dz*u+Math.cos(a)*r,.07*s*(1-u*.5),k%3?0xe8f8ff:0x9fd8ff,0,a,2.4,.35,.35)}},
  fireworks:(o,t,x,y,z,s,i)=>{const CC=[0xff4b5c,0xffd23a,0x3ddc84,0x7ff0ff,0xff8ad8];for(let b=0;b<3;b++){const u=(t*.45+b/3)%1,cx=x+(rnd(b+Math.floor(t*.45+b/3)*3)-.5)*4,cy=y+3+rnd(b*5)*2;if(u<.25){put("g",cx,y+u/.25*(cy-y),z,.08,0xffffff);continue}const v=(u-.25)/.75;for(let k=0;k<18;k++){const a=k/18*6.28;put("g",cx+Math.cos(a)*v*1.6*s,cy+Math.sin(a)*v*1.6*s-v*v*.8,z,.09*s*(1-v),CC[(k+b)%5])}}}};
 const api={emit(kind,anchor,off,opt){const e=Object.assign({kind,anchor,off:off||[0,0,0],s:1,on:true,i:em.length*13.7},opt||{});em.push(e);return e},
  clear(){em.length=0},
  update(t){n={g:0,p:0,w:0,s:0,c:0,v:0,t:0};for(const e of em){if(!e.on||!D[e.kind])continue;if(e.anchor){if(e.anchor.visible===false&&!e.force)continue;e.anchor.updateWorldMatrix(true,false);W.set(e.off[0],e.off[1],e.off[2]).applyMatrix4(e.anchor.matrixWorld)}else W.set(e.off[0],e.off[1],e.off[2]);
    D[e.kind](e,t,W.x,W.y,W.z,e.s,e.i)}
   if(em.length>160&&em.some(e=>e.done)){for(let j=em.length-1;j>=0;j--)if(em[j].done)em.splice(j,1)}
   /* draw only the live particles and upload only their slice: the pools hold some 4,000 slots, and drawing the empty ones cost ~170k triangles a frame */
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
 const k=o.k,fam=(typeof SSPEC!=="undefined"?SSPEC.FAMOF[k]:null)||(typeof PPL!=="undefined"&&PPL.LOOK[k]?"person":typeof ANI!=="undefined"&&ANI.SP[k]?"animal":null),wrap=grp(),I={o,k,fam,g:wrap,st:o.st,ph:rnd(sd)*10,emit:[],t0:0};
 let R=null,model;const opt={c:o.c,s:1,seed:sd,parts:o.parts,n:o.n,hero:o.hero,txt:o.txt,v:o.v,stain:o.stain,place:ctx.place};
 try{if(fam==="person"){R=person(k,opt);model=R.root}
  else if(fam==="animal"){R=animal(k,opt);model=R.root}
  else{const f=KB[k]||KB.crate;R=f(H,opt)||{};model=R.g;if(!model)throw new Error("no model")}}
 catch(e){R=KB.crate(H,{});model=R.g;I.err=String(e&&e.message||e)}
 if(R.fixed)wrap.add(R.fixed);/* (the wall it hangs on) */
 I.R=R;I.model=model;I.bs=model.scale.x||1;wrap.add(model);// (its own size: a child is .64 of a man, a sparrow half a falcon)
 // measure
 const bb=isP(I)||isA(I)?new T.Box3().setFromObject(model):mbox(model),sz=new T.Vector3();bb.getSize(sz);I.opt=opt;
 I.h=R.h||sz.y;I.top=R.top!=null?R.top:sz.y;I.w=R.w||Math.max(sz.x,sz.z);I.wx=sz.x;I.wz=sz.z;I.bb=bb;
 I.layer=grp(wrap);I.liq=hex(o.c&&(k==="paint_can")?o.c:ctx&&ctx.liq&&!/^(paint_can|gas_cylinder|trash|manhole|barrel)$/.test(k)&&/^(spill|leaking|flooded)$/.test(o.st||"")?ctx.liq:LIQ[k]||0x6fc3ff);if(R.liq!=null)I.liq=R.liq;I.elec=ELEC.has(k);
 if(!isP(I)&&!isA(I)){I.cor=[];model.updateMatrixWorld(true);eachPart(model,(o,q)=>{if(I.cor.length<1200)for(let i=0;i<8;i++)I.cor.push(new T.Vector3(q[i&1],q[i&2?3:2],q[i&4?5:4]).applyMatrix4(o.matrixWorld))})}
 I.ctx=ctx;I.set=st=>setState(I,st);setState(I,o.st);return I}
/* the parts of a model, as boxes: f(mesh, [x0,x1,y0,y1,z0,z1]) (a baked mesh remembers the box of each of its parts), and the box of it all, turned as it is */
function eachPart(root,f){root.traverse(o=>{if(!o.isMesh||!o.geometry||o.userData.nb)return;const g=o.geometry,L=g.userData.pb;if(L){for(const q of L)f(o,q);return}if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox;f(o,[b.min.x,b.max.x,b.min.y,b.max.y,b.min.z,b.max.z])})}
function mbox(m,b){b=(b||new T.Box3()).makeEmpty();const v=new T.Vector3();m.updateMatrixWorld(true);eachPart(m,(o,q)=>{for(let i=0;i<8;i++)b.expandByPoint(v.set(q[i&1],q[i&2?3:2],q[i&4?5:4]).applyMatrix4(o.matrixWorld))});return b}
/* objects: whatever a state does to the model (tilts, shakes, tips open, breaks, falls), it never goes INTO the floor or the table it stands on */
const NOGROUND=/^(stuck|exploded)$/;let GV=null;
function ground(I){if(isP(I)||isA(I)||!I.cor||NOGROUND.test(I.st))return;const m=I.model;if(!GV)GV=new T.Vector3();m.updateMatrix();let mn=1e9;for(const c of I.cor){GV.copy(c).applyMatrix4(m.matrix);if(GV.y<mn)mn=GV.y}if(mn<-.002){m.position.y-=mn;m.updateMatrix()}}
function clearLayer(I){const L=I.layer;while(L.children.length)L.remove(L.children[0]);I.emit.forEach(e=>e.on=false);I.emit=[];I.anim=null}
function em(I,kind,off,opt){if(!I.ctx.fx)return null;const e=I.ctx.fx.emit(kind,opt&&opt.world?null:(opt&&opt.anchor)||I.g,off,opt);I.emit.push(e);return e}
function mound(I,col,r,h){const m=add(I.layer,GEO.sph(1,20,10,0,Math.PI*2,0,Math.PI/2),col,"",[0,0,0],null,[r,h,r*.75]);m.castShadow=false;return m}
function puddle(I,col,r,x,z){const m=add(I.layer,GEO.cyl(1,1,.03,26),col,col===0xf4f4ee?"s":"w",[x||0,.02,z||0],null);m.scale.set(r,1,r*.7);m.castShadow=false;return m}
function qmark(I,col){const q=grp(I.layer);add(q,GEO.tor(.28,.08,Math.PI*1.4),col,"e",[0,.45,0],[0,0,-Math.PI*.3]);add(q,GEO.cyl(.08,.08,.25,8),col,"e",[0,.05,0]);add(q,GEO.sph(.09,8,6),col,"e",[0,-.25,0]);q.position.y=I.h+.9;return q}
function flipOver(I){const m=I.model,par=m.parent;if(par)par.remove(m);m.rotation.set(Math.PI,0,.05);m.position.set(0,0,0);const b=mbox(m);m.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);if(par)par.add(m)}
/* a tall flat thing (curtain, door, wardrobe, shelf) falls FORWARD onto its face, toward whoever is in front of it, and comes to rest leaning on them (about 75 deg) */
function faceDown(I){const m=I.model;m.rotation.set(1.3,0,0);m.position.set(0,0,0);ground(I)}
function lyingRot(I,a){// rotate the model onto its side and lift it so its lowest point stays on the floor (measured detached, in model space)
 // it settles the way a real one would: of four turns about its own axis it takes the one that lies LOWEST (a dallah rests on its belly, not on the tip of its spout)
 const m=I.model,par=m.parent;if(par)par.remove(m);const z=a==null?-Math.PI/2*.97:a,b=new T.Box3();let best=0,bh=1e9;
 [0,Math.PI/2,-Math.PI/2,Math.PI].forEach((y,i)=>{m.rotation.set(0,y,z,"ZYX");m.position.set(0,0,0);mbox(m,b);const hh=b.isEmpty()?0:(b.max.y-b.min.y)*(i?1.12:1);if(hh<bh-1e-6){bh=hh;best=y}});
 m.rotation.set(0,0,0);m.position.set(0,0,0);mbox(m,b);const h0=b.isEmpty()?0:b.max.y-b.min.y;
 const flat=h0>0&&bh>h0*1.25;   // a plate, a tray, a sheet of papers is already lying down: it spills where it is, only tilted, never stood on its rim
 m.rotation.set(0,flat?0:best,flat?Math.sign(z)*.09:z,"ZYX");m.position.set(0,0,0);mbox(m,b);if(!b.isEmpty()&&isFinite(b.min.y))m.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);if(par)par.add(m)}
const isP=I=>I.fam==="person",isA=I=>I.fam==="animal",isV=I=>I.fam==="vehicle";
function setState(I,st){clearLayer(I);const R=I.R,m=I.model,h=I.h,w=I.w,bs=I.bs||1;I.st=st;m.position.set(0,0,0);m.rotation.set(0,0,0,"XYZ");m.scale.setScalar(bs);
 if(I.R.root)I.R.root.position.set(0,0,0);
 if(R.own)for(const k in R.own)R.own[k](0);
 // what it holds (R.full) is gone when it is empty, and what is left of it (R.left) shows
 if(R.full)R.full.visible=st!=="empty";if(R.left)R.left.visible=st==="empty";
 if(R.open)R.open(0);if(R.power)R.power(I.k==="lamp_post"||I.k==="traffic_light"||I.k==="screen"||I.k==="tv"||I.k==="monitor"||I.k==="laptop"||I.k==="phone"||I.k==="atm"||I.k==="cashier"||I.k==="stove"?1:0);
 if(R.wheels)R.wheels.forEach(wv=>wv.scale.set(1,1,1));R.air=null;
 if(I.parts){I.parts.forEach(p=>{p.c.position.copy(p.p);p.c.rotation.copy(p.r)});I.parts=null}
 if(I.xm){m.remove(I.xm.g);I.xm.hid.forEach(c=>c.visible=true);I.xm=null}
 if(isP(I)||isA(I)){const S=I.ctx.sand||0xd2b07a;
  if(st==="stuck"&&I.ctx.soft){mound(I,S,1.1,.5)}
  ofx(I);return}
 const anim={};I.anim=anim;
 // (a look of its own for this state, kinds3d-ways.js: a broken plate is in pieces)
 if(R.own&&R.own[st]){R.own[st](1);if(/^(broken|fallen)$/.test(st)){em(I,"dust",[0,0,0],{col:0xcfc4b0,s:.5});if(I.elec){em(I,"sparks",[0,h*.6,.3],{s:.8});em(I,"smoke",[0,h*.8,0],{s:.35})}}if(st==="melted")em(I,"steam",[0,h*.4,0],{s:.6});if(st==="jammed"){anim.shake=.3;em(I,"smoke",[0,h,0],{s:.4})}if(st==="ringing"){anim.shake=.3;em(I,"ring",[0,h+.4,0],{s:1})}if(st==="off"&&R.power)R.power(0)}
 else switch(st){
  case"stuck":if(!isV(I)&&!I.ctx.soft){anim.shake=.35;qmark(I,0xff4b5c);m.rotation.z=.03;break}{const sink=isV(I)?.3:.28;m.position.y=-h*sink;m.rotation.z=isV(I)?.07:.05;m.rotation.x=isV(I)?-.03:0;mound(I,I.ctx.sand||0xd2b07a,Math.max(I.wx,1.2)*.6,h*.2);if(isV(I))[-1,1].forEach(s=>mound(I,I.ctx.sand||0xd2b07a,1.1,.5).position.set(s*I.wx*.31,0,I.wz*.5));if(isV(I))em(I,"dust",[-I.wx*.3,0,.4],{col:I.ctx.sand});anim.spin=isV(I)?14:0;anim.rock=.02;break}
  // (R.air: how much air is back in it, 0 flat … 1 full: cine3d-tools.js pumps it)
  case"flat":if(R.wheels&&R.wheels.length&&isV(I)){const wv=R.wheels[0];(R.air=v=>{wv.scale.set(1,.55+.45*v,1);m.rotation.z=.07*(1-v);m.position.y=-.08*(1-v)})(0)}else(R.air=v=>m.scale.set((1.15-.15*v)*bs,(.55+.45*v)*bs,(1.15-.15*v)*bs))(0);break;
  case"fallen":if(!isV(I)&&I.h>1.2&&I.wz<Math.min(I.wx,I.h)*.45)faceDown(I);else if(isV(I)||I.wx>I.h*1.25)flipOver(I);else lyingRot(I);em(I,"dust",[0,0,0],{col:0xcfc4b0,s:.6});if(isV(I)&&R.wheels)anim.spin=9;break;
  case"spill":{lyingRot(I,-1.62);const p=puddle(I,I.liq,.4,w*.55,.2);anim.grow={m:p,to:Math.max(1.1,w*.9)};em(I,"drip",[w*.45,h*.35,0],{col:I.liq,h:.3,spread:.15});break}
  case"broken":{m.rotation.z=I.up?.22:.14;m.rotation.x=.07;/* bits of it all round, a splinter here and a chip there (on the floor, if it hangs on a wall) */const k=Math.max(.45,Math.min(1.25,w*.5)),fl=-(I.up||0)/(I.g.scale.y||1)+.05;
   for(let i=0;i<13;i++){const a=i*2.4+1,q=.5+.42*Math.sqrt((i+1)/13),big=i%3===0,c=add(I.layer,big?GEO.cyl(.13*k,.13*k,.05*k,3):GEO.box((.1+rnd(i)*.12)*k,.035*k,(.05+rnd(i+1)*.05)*k),i%4===1?shade(R.c||0x8a8f98,-.2):R.c||0x8a8f98,R.cv||"",[Math.cos(a)*q*(w*.5+.35),fl+rnd(i)*.02,Math.sin(a)*q*(I.wz*.5+.45)+.12],[big?.2:rnd(i)*.3,rnd(i*2)*6,0]);c.castShadow=big}if(I.elec){em(I,"sparks",[0,h*.6,.3],{s:.8});em(I,"smoke",[0,h*.8,0],{s:.35})}break}
  case"burning":{const L=new T.PointLight(0xffa83e,1.9,9,1.6);L.position.set(0,h*.8+.6,.5);I.layer.add(L);anim.flick=L;em(I,"fire",[0,h*.75,0],{s:Math.max(.9,Math.min(2.2,w*.45))});em(I,"smoke",[0,h+1.2,0],{s:Math.max(.8,Math.min(1.8,w*.35))});break}
  case"smoking":em(I,"smoke",[0,h*.9,0],{s:Math.max(.7,Math.min(1.6,w*.35))});anim.rock=.015;break;
  case"leaking":{if(I.under){// (it hangs up there: it drips on whatever is below, I.under: how far down that is, how far out, where the floor is)
    const q=I.under,s=I.g.scale.x||1;em(I,"drip",[q.x/s,q.y0/s,q.z/s],{col:I.liq,h:q.h/s,spread:q.w/s});em(I,"drip",[(q.x+.12)/s,(q.y0-q.h)/s,q.z/s],{col:I.liq,h:Math.max(.2,(q.fl-q.h)*.5)/s,spread:.7/s});const p=puddle(I,I.liq,.3,q.x/s,q.z/s);p.position.y=(q.y0-q.fl+.03)/s;anim.grow={m:p,to:1.5/s};break}
   const p=puddle(I,I.liq,.3,0,.5);anim.grow={m:p,to:Math.max(.9,w*.6)};em(I,"drip",[0,h*.75,.5],{col:I.liq,h:h*.75,spread:Math.min(.8,w*.4)});break}
  case"flooded":{if(I.under){/* (up there: it pours down) */const q=I.under,s=I.g.scale.x||1;for(let i=-1;i<2;i++)em(I,"drip",[q.x/s+i*.5,q.y0/s,q.z/s],{col:I.liq,h:(q.fl-.1)/s,spread:.7/s});const p=puddle(I,I.liq,.5,q.x/s,q.z/s+.2);p.position.y=(q.y0-q.fl+.03)/s;anim.grow={m:p,to:2.3/s};break}
   // water stands round it: a pool with a wavy shore, foam along its edge, and rings that run outward
   const c=I.liq&&I.liq!==0x6fc3ff&&I.liq!==0x9fd8ff?I.liq:0x3a8fd8,rx=Math.max(1.6,w*.82),rz=Math.max(1.15,I.wz*.8+.45),q=I.ph,sh=k=>{const P=[];for(let i=0;i<30;i++){const a=i/30*6.2832,r=k*(1+.09*Math.sin(a*3+q)+.06*Math.sin(a*5+q*2.3)+.04*Math.sin(a*8+q));P.push([+(Math.cos(a)*r*rx).toFixed(3),+(Math.sin(a)*r*rz).toFixed(3)])}return P};
   const fg=grp(I.layer),wv=add(fg,GEO.shape(sh(1),1),c,"w",[0,.5,0],[-Math.PI/2,0,0]),fm=add(fg,GEO.shape(sh(1.06),.3),0xe6f4ff,"",[0,.15,0],[-Math.PI/2,0,0]);wv.castShadow=fm.castShadow=false;
   const rg=[0,1,2].map(i=>{const m=add(I.layer,GEO.tor(1,.022),0xf4faff,"",[0,0,0],[-Math.PI/2,0,0]);m.castShadow=false;return m});anim.flood={m:fg,rg,rx:rx*.86,rz:rz*.86,to:Math.max(.16,Math.min(.95,h*.4))};em(I,"bubbles",[0,.2,0],{s:.9});break}
  case"frozen":{const ice=add(I.layer,GEO.rbox(I.wx*1.15+.3,h*1.1+.2,I.wz*1.15+.3,.12),0xbfe8ff,"i",[0,(h*1.1+.2)/2,0]);ice.castShadow=false;em(I,"breath",[0,h+.2,0],{s:2});break}
  case"floating":anim.float=1;break;
  case"flying":anim.fly=1;break;
  case"shaking":if(R.slip){anim.slip=1;em(I,"dust",[0,.05,.2],{col:0xcfc4b0,s:.45})}else anim.shake=1;break;
  case"spinning":if(!/^(saw|fan|escalator|compass|traffic_light|clock)$/.test(I.k))anim.spinY=1;/* (those turn in their own way: the blade, not the bench) */break;
  case"moving":anim.move=1;anim.spin=10;break;
  case"open":if(R.open)R.open(1);else m.rotation.x=-.25;break;
  case"dirty":for(let i=0;i<8;i++){const sp=add(I.layer,GEO.sph(.18+rnd(i)*.18,10,6),0x5a3a1e,"",[(rnd(i*3)-.5)*I.wx,h*(.2+rnd(i*5)*.7),I.wz/2+.02],null,[1,1,.25]);sp.castShadow=false}em(I,"smell",[0,h,0]);break;
  case"torn":m.rotation.z=.05;add(I.layer,GEO.shape([[-.4,0],[.1,.5],[.4,-.1],[-.1,-.4]],.04),0x2a1a12,"",[0,h*.6,I.wz/2+.03]);em(I,"foam",[0,h*.6,I.wz/2+.1],{s:.6});break;
  case"ringing":anim.shake=.4;em(I,"ring",[0,h+.4,0],{s:1});break;
  case"empty":if(R.bare&&R.open)R.open(1);if(!R.nq)qmark(I,0xffd23a);break;
  case"hot":{const L=new T.PointLight(0xff3a1a,1.6,6,1.6);L.position.set(0,h*.6,.8);I.layer.add(L);em(I,"heat",[0,h,0],{s:1.2});em(I,"steam",[0,h,0],{s:.8});break}
  case"off":if(R.power)R.power(0);break;
  case"on":if(R.power)R.power(1);break;
  case"jammed":anim.shake=.5;qmark(I,0xff4b5c);em(I,"smoke",[0,h,0],{s:.4});break;
  case"exploded":{m.visible=true;if(R.pop){em(I,"confetti",[0,0,0],{s:.55});break}/* (it bursts in its own way: tick) */const kids=[];
   // (a thing baked into one mesh is built once more in loose pieces, and those fly)
   let X=null;if(typeof BK3!=="undefined"&&KB[I.k])try{X=BK3.raw(()=>KB[I.k](H,I.opt))}catch(e){}if(X&&X.g){if(X.left)X.left.visible=false;I.xm={g:X.g,hid:m.children.filter(c=>c.visible)};I.xm.hid.forEach(c=>c.visible=false);m.add(X.g)}
   (I.xm?I.xm.g:m).traverse(c=>{if(c.isMesh)kids.push(c)});I.parts=kids.map((c,i)=>({c,p:c.position.clone(),r:c.rotation.clone(),d:new T.Vector3(rnd(i)-.5,rnd(i+9)*.8+.2,rnd(i+17)-.5).normalize().multiplyScalar(.8+rnd(i*3)*1.6)}));anim.boom=1;em(I,"smoke",[0,h*.5,0],{s:1.2});em(I,"fire",[0,.2,0],{s:.8});em(I,"sparks",[0,h*.5,0],{s:1});break}
  case"melted":m.scale.set(1.25*bs,.42*bs,1.25*bs);puddle(I,R.c||0x8a8f98,w*.6,0,0);em(I,"steam",[0,h*.4,0],{s:.6});break;
  default:break}
 ground(I);/* (its own effects belong to its trouble: none before it happens, none once it is over) */if(st===I.o.st||!I.o.st)ofx(I)}
function ofx(I){const h=I.h,w=I.w;(I.o.fx||[]).forEach(f=>{const off=f==="tears"||f==="sweat"?[0,h*.85,.3]:f==="confetti"||f==="fireworks"?[0,0,0]:f==="drip"?[0,h*.8,.4]:f==="dust"?[0,0,0]:[0,h*.8,0];em(I,f,off,{col:I.liq,h:h*.8,s:f==="fire"||f==="smoke"?Math.max(.8,Math.min(2,w*.4)):1})})}
/* per-frame */
function upd(I,t){const R=I.R,a=I.anim||{},m=I.model,u=t+I.ph;
 if(isP(I)){const ps=I.mood||I.st,P=pose(R,ps==="sit"&&I.sitF?"sitf":ps,t,I.ph);if(R.fx!==I._fx){(I._fe||[]).forEach(e=>e&&(e.on=false));I._fe=[];I._fx=R.fx;
   if(R.fx==="tears"||R.fx==="sweat"||R.fx==="steam"||R.fx==="notes"||R.fx==="stars"||R.fx==="zzz")I._fe.push(em(I,R.fx,R.fx==="tears"?[0,.47,.4]:R.fx==="steam"||R.fx==="stars"?[0,1.1,0]:R.fx==="notes"||R.fx==="zzz"?[.3,1.2,0]:[0,.6,.2],{anchor:R.head}));
   else if(R.fx==="cough"||R.fx==="breath")I._fe.push(em(I,R.fx,[0,.25,.45],{anchor:R.head}))}
  I._fe&&I._fe.forEach(e=>{if(e)e.s=R.root.scale.x});
  return}
 if(isA(I)){const f=animalPose(R,I.mood||I.st,t,I.ph);if(f!==I._fx){(I._fe||[]).forEach(e=>e&&(e.on=false));I._fe=[];I._fx=f;if(f)I._fe.push(em(I,f,f==="dust"?[0,0,0]:R.muz||[.3,0,0],{anchor:f==="dust"?I.g:R.head||I.g,col:f==="dust"?I.ctx.dust||I.ctx.sand:null,s:f==="dust"?Math.min(1,.3+.55*(R.sc||1)*(R.q&&R.q.y||1)):f==="steam"?.55*(R.sc||1):Math.min(1.2,.5+.5*(R.sc||1))}))}
  if(I.st==="fly"&&!R.bird){m.position.y=1.2+Math.sin(u*2)*.4;m.rotation.z=Math.sin(u*1.5)*.2}return}
 if(a.spin&&R.wheels)R.wheels.forEach(w=>w.rotation.z=-u*a.spin);
 if(a.rock){m.rotation.z=(I.st==="stuck"?.06:0)+Math.sin(u*14)*a.rock}
 if(a.grow){const k=Math.min(1,(t-I.t0)/4+.25);a.grow.m.scale.set(a.grow.to*k,1,a.grow.to*k*.7)}
 if(a.flood){const f=a.flood,k=Math.min(1,(t-I.t0)/5+.2)*(I.heal==null?1:.35+.65*Math.min(1,I.heal)),y=Math.max(.03,f.to*k);f.m.scale.set(.8+.2*k,y,.8+.2*k);f.rg.forEach((m,i)=>{const v=(u*.45+i/3)%1;m.position.y=y+.012;m.scale.set(f.rx*(.25+.7*v)*(.8+.2*k),f.rz*(.25+.7*v)*(.8+.2*k),1);m.visible=v<.94})}
 if(a.flick)a.flick.intensity=2+Math.sin(u*23)*.5+Math.sin(u*37)*.4;
 // self-motion counts from the moment the state began and eases in from rest (no jump when a thing starts to float, fly or drive)
 const v=Math.max(0,t-(I.t0||0)),ramp=d=>{const r=Math.min(1,v/d);return r*r*(3-2*r)};
 if(a.float){const r=ramp(.8);m.position.y=r*(1+Math.sin(v*2)*.35);m.rotation.z=r*Math.sin(v*1.3)*.15}
 // flying: what is lighter than air floats up and stays there; the wind heaves a big thing up, tipping it one way and the other; a small one is whirled about
 if(a.fly){const S=Math.sin;if(R.fly==="up"){const r=ramp(2.2);m.position.set(S(v*.7)*.35*r,1.7*r+S(v*1.1)*.16*r,0);m.rotation.set(0,S(v*.5)*.3*r,S(v*.9)*.08*r)}
  else if(I.w>3){const r=ramp(1.4);m.position.set(S(v*.8)*.45*r,r*(1.55+S(v*1.15-1)*.55),0);m.rotation.set(S(v*.9+.6)*.16*r,S(v*.55)*.28*r,S(v*1.05)*.24*r)}
  else{const r=ramp(1.2);m.position.set(S(v*.9)*.8*r,r*(1.45-Math.cos(v*.8)*.85),S(v*.6)*.25*r);m.rotation.set(S(v*1.3)*.7*r,v*.7,S(v)*.55*r)}}
 if(a.shake){m.position.x=(rnd(Math.floor(u*40))-.5)*.12*a.shake;m.rotation.z=Math.sin(u*40)*.04*a.shake}
 // (a ladder that is slipping: it rocks from foot to foot and skids a little to the side with each jerk)
 if(a.slip){const r=ramp(.4),w=Math.sin(v*2.7),j=Math.sin(v*2.7-.9);m.position.x=r*(j*.17+Math.sin(v*21)*.012);m.rotation.z=r*(-w*.085+Math.sin(v*31)*.006)}
 if(a.spinY)m.rotation.y=v*5;
 if(a.move){m.position.x=Math.sin(v*.9)*.34*ramp(1);m.position.y=Math.abs(Math.sin(v*9))*.035;m.rotation.z=Math.sin(v*9)*.008-Math.cos(v*.9)*.012;if(R.wheels)R.wheels.forEach(w=>w.rotation.z=-v*7)}
 if(a.boom&&I.parts){const k=Math.min(1,(t-I.t0)*2.5),e=1-Math.pow(1-k,3);if(!GV)GV=new T.Vector3();I.g.updateWorldMatrix(true,false);const fy=I.g.matrixWorld.elements[13]+.04;
  I.parts.forEach(p=>{p.c.position.set(p.p.x+p.d.x*e,p.p.y+p.d.y*e*1.2-(k>.5?(k-.5)*.4:0),p.p.z+p.d.z*e);p.c.rotation.set(p.r.x+p.d.x*e*2,p.r.y+p.d.z*e*2,p.r.z+p.d.y*e*2);
   if(p.c.parent){p.c.updateWorldMatrix(true,false);GV.setFromMatrixPosition(p.c.matrixWorld);if(GV.y<fy){GV.y=fy;p.c.parent.worldToLocal(GV);p.c.position.copy(GV)}}})}
 if(R.tick)R.tick(u,I.st,t-(I.t0||0));ground(I)}
return{init(t){T=t},get T(){return T},ground,mbox,eachPart,std,H,def(k,f){KB[k]=f},defEnv(k,f){ENVB[k]=f},KB,ENVB,people,person,animals,animal,pose,face,animalPose,FXSys,inst,setState,upd,tex,mat,rnd,shade,hex}})();
if(typeof module!=="undefined")module.exports=MD3;
