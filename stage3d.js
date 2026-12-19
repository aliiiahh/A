"use strict";
/* ===== Real 3D stage (Three.js r152, loaded lazily from vendor/three.min.js) =====
   Every disaster is a SceneSpec (scenespec.js) — written live by the AI or taken from the verified bank — built from real
   3D models (models3d*.js) inside a real 3D set (env3d.js): PBR materials, soft shadows, time-of-day light, 3D weather,
   instanced particles, a moving camera (establishing shot -> stage -> push-in on the result). The objects react to the
   result: solved -> the pickup rises out of the sand, the fire dies, the crying boy laughs; failed -> smoke turns into fire,
   the leak becomes a flood and the bystanders film it. The Stage() simulation (S) still drives the hero, the thrown items
   and the timeline; Arabic text stays in the crisp 2D overlay (correct RTL shaping). */
/* ===== PIXEL-ART PIPELINE =====
   The 3D scene is rendered small (≈320-400 px wide, an exact integer fraction of the screen canvas), then one post pass turns it
   into pixel art: tone curve + cool-shadow/warm-light grade, dark ink outlines from depth edges, 4x4 ordered dithering, and every
   pixel snapped to a fixed palette (taken from the neon street reference: navy/purple shadows, teal, warm lamp yellows, reds…).
   The low-res frame is then blown up with nearest-neighbour (crisp square pixels, all the same size). */
const PIXPAL=[0x1d1659,0x081a3c,0x798ba8,0x543399,0x06062d,0x392d52,0x265a83,0x99bcff,0x763fb4,0x682f40,0x993333,0x53688c,0x6888c5,0x337599,0x3a0505,0x082b37,0x0d2759,0x2a1122,0xaf4ce5,0x3b2f83,0xffa500,0x6c6c6c,0xe4e54c,0x590d4b,0x59270d,0x7075a4,0xab0ec5,0xc50e0e,0xffff99,0xff9999,0x993358,0x0d482f,0x05b4a1,0x3e1650,0xe5af4c,0x851728,0xfff200,0x682f58,0x1f2a69,0xab7183,0x321769,0x3e2728,0x4b5465,0x3b6499,0xed1c24,0x2f193a,0x41112a,0x877bb7,0xab791f,0x889ae5,0x46537f,0x00ffc7,0xe6e6e6,0xd4c226,0xf4efe4,0xd8d2c4,0xa9a2b8,0xe9b98a,0xc98d5e,0x8e5a3a,0x5a3424,0xf0d08a,0xd9a55a,0xa8733a,0x6b4423,0xffffff,0x2e7d32,0x8bc34a,0xff6f3c,0x3ddc84,0x1de9ff,0xff4b9b,0xb0bec5,0x37474f,0xfbe3b8,0x8a5a7a,0xb98a8a,0x6a4a6a,0xf0c8a8,0xd89a7a,0xc8b0c8,0x9a7ab0,0x4a2a4a,0xe8d8c8,0x7a6a8a,0x3d8f4a,0x6fbf4a,0xa0d060,0xf0a070,0xe08850,0xffc890,0xc06a3a];
const PIXVS="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
const PIXFS=`precision highp float;
uniform sampler2D tC;uniform sampler2D tD;uniform vec2 uRes;uniform float uN,uF,uMos,uDith,uExp,uFlash,uVig,uSat,uInk,uEdge;uniform vec4 uTint;uniform vec3 uPal[96];uniform int uPN;
varying vec2 vUv;
float ld(vec2 p){p=clamp(p,vec2(0.),uRes-1.);float d=texture2D(tD,(p+.5)/uRes).r;float z=d*2.-1.;return 2.*uN*uF/(uF+uN-z*(uF-uN));}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c=I*(c/.6);c=rrt(c);return clamp(O*c,0.,1.);}
void main(){
 vec2 p=floor(vUv*uRes);
 if(uMos>1.)p=min(floor(p/uMos)*uMos+floor(uMos*.5),uRes-1.);
 vec3 c=texture2D(tC,(p+.5)/uRes).rgb;
 c=pow(aces(c*uExp),vec3(1./2.2));
 float l=dot(c,vec3(.299,.587,.114));
 c=mix(vec3(l),c,uSat);
 c=clamp((c-.5)*1.1+.5,0.,1.);
 c+=vec3(-.035,-.045,.075)*(1.-smoothstep(.05,.55,l));
 c+=vec3(.045,.02,-.045)*smoothstep(.6,1.,l);
 vec2 q=vUv-.5;
 c=mix(c,uTint.rgb,uTint.a*max(0.,1.-length(q)*1.6));
 c=mix(c,vec3(1.),uFlash);
 if(uMos<=1.&&uInk>0.){float d=ld(p),th=max(.3,d*uEdge),e=0.;
  e=max(e,step(th,ld(p+vec2(1.,0.))-d));e=max(e,step(th,ld(p-vec2(1.,0.))-d));e=max(e,step(th,ld(p+vec2(0.,1.))-d));e=max(e,step(th,ld(p-vec2(0.,1.))-d));
  c=mix(c,c*.22+vec3(.025,.02,.09),e*uInk);}
 c=clamp(c+(b4(p)-.5)*uDith,0.,1.);
 vec3 best=uPal[0];float bd=1e9;
 for(int i=0;i<96;i++){if(i>=uPN)break;vec3 k=uPal[i];vec3 dd=c-k;float r=(c.r+k.r)*.5;float dist=(2.+r)*dd.r*dd.r+4.*dd.g*dd.g+(3.-r)*dd.b*dd.b;if(dist<bd){bd=dist;best=k;}}
 gl_FragColor=vec4(best,1.);
}`;
const V3={T:null,p:null,R:null,gl:null,P:null,
 load(){if(this.T)return Promise.resolve(true);if(this.p)return this.p;
  this.p=new Promise(res=>{const s=document.createElement("script");s.src="vendor/three.min.js";s.onload=()=>{this.T=window.THREE;if(this.T&&typeof MD3!=="undefined")MD3.init(this.T);res(!!this.T)};s.onerror=()=>res(false);document.head.appendChild(s)}).then(ok=>{if(!ok)this.p=null;return ok});return this.p},
 renderer(){const T=this.T;if(this.R)return this.R;try{const cv=document.createElement("canvas"),r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:false});
  r.setPixelRatio(1);r.setSize(320,180,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;
  r.setClearColor(0x07070b,1);this.gl=cv;this.R=r;this.pixInit();return r}catch(e){return null}},
 pixInit(){const T=this.T,r=this.R,half=!!(r.capabilities.isWebGL2&&r.extensions.has("EXT_color_buffer_float"));
  const pal=PIXPAL.map(h=>new T.Vector3((h>>16&255)/255,(h>>8&255)/255,(h&255)/255));while(pal.length<96)pal.push(pal[0].clone());
  const mat=new T.ShaderMaterial({vertexShader:PIXVS,fragmentShader:PIXFS,depthTest:false,depthWrite:false,uniforms:{tC:{value:null},tD:{value:null},uRes:{value:new T.Vector2(320,180)},uN:{value:.1},uF:{value:220},uMos:{value:1},uDith:{value:.035},uExp:{value:.8},uFlash:{value:0},uVig:{value:0},uSat:{value:1.22},uInk:{value:1},uEdge:{value:.045},uTint:{value:new T.Vector4(0,0,0,0)},uPal:{value:pal},uPN:{value:PIXPAL.length}}});
  const scn=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),mat);q.frustumCulled=false;scn.add(q);
  this.P={mat,u:mat.uniforms,scn,cam:new T.OrthographicCamera(-1,1,1,-1,0,1),rt:null,w:0,h:0,type:half?T.HalfFloatType:T.UnsignedByteType}},
 /* size of the low-res frame for a target canvas: integer scale k, ≈336 px wide */
 fit(cw){const k=Math.max(1,Math.round(cw/336)),w=Math.max(160,Math.floor(cw/k)),h=Math.round(w*9/16);return{k:cw<336?cw/w:k,w,h}},
 resize(w,h){const T=this.T,P=this.P;if(P.w===w&&P.h===h)return;if(P.rt){P.rt.depthTexture&&P.rt.depthTexture.dispose();P.rt.dispose()}
  const rt=new T.WebGLRenderTarget(w,h,{type:P.type,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false,depthBuffer:true});rt.depthTexture=new T.DepthTexture(w,h);rt.depthTexture.type=T.UnsignedIntType;
  P.rt=rt;P.w=w;P.h=h;P.u.uRes.value.set(w,h);P.u.tC.value=rt.texture;P.u.tD.value=rt.depthTexture;this.R.setSize(w,h,false)},
 /* render the scene through the pixel pass into the GL canvas, then nearest-blow it up onto the 2D canvas c */
 frame(scene,cam,c,o){const R=this.R,P=this.P,cv=c.canvas,f=this.fit(cv.width);this.resize(f.w,f.h);
  P.u.uN.value=cam.near;P.u.uF.value=cam.far;P.u.uMos.value=o.mos||1;P.u.uFlash.value=o.flash||0;P.u.uExp.value=o.exp||.8;P.u.uTint.value.copy(o.tint||P.u.uTint.value.set(0,0,0,0));
  R.setRenderTarget(P.rt);R.render(scene,cam);R.setRenderTarget(null);R.render(P.scn,P.cam);
  const dw=Math.round(f.w*f.k),dh=Math.round(f.h*f.k),ox=Math.floor((cv.width-dw)/2),oy=Math.floor((cv.height-dh)/2);
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;if(ox>0||oy>0){c.fillStyle="#06062d";c.fillRect(0,0,cv.width,cv.height)}c.drawImage(this.gl,0,0,f.w,f.h,ox,oy,dw,dh);c.restore()},
 make(S,plan,sc,opt){const T=this.T,R=this.renderer();if(!R||typeof MD3==="undefined")return null;MD3.init(T);return build3d(T,R,this.gl,S,plan||{summary:"",props:[],timeline:[]},sc,opt||{})},
 /* minimal simulation state so build3d can run without a plan (menus, intro) */
 stub(){return{t:0,mood:"idle",props:{},parts:[],shake:0,wob:0,po:{x:0,y:0},res:null,cos:[],stamp:null,flash:0,held:null,i:0,ten:0,tv:0,smoke:0,curStep:()=>null}}};
const SPL={};
function sprList(id){if(SPL[id])return SPL[id];const px=buildSprite(SPEC[id]||SPEC.bulb),L=[],N=px.length,DP=Math.round(5*N/24);px.forEach((row,y)=>row.forEach((c,x)=>{if(!c)return;for(let z=0;z<DP;z++)L.push([(x-(N-1)/2)/N,((N-1)/2-y)/N,(z-(DP-1)/2)/N,1/N,1/N,1/N,z===DP-1?c:hexMix(c,-.14*(DP-1-z))])}));return SPL[id]=L}
let curV3=null;
const DX=4.6;   // world x of the disaster zone centre (the 2D stage puts the disaster at x=600 -> (600-400)/40 = 5)
/* what a state turns into when the plan worked / failed */
const RESOLVE={ok:{stuck:"idle",flat:"idle",fallen:"idle",spill:"idle",broken:"idle",burning:"idle",smoking:"idle",leaking:"idle",flooded:"idle",frozen:"idle",floating:"idle",flying:"idle",shaking:"idle",spinning:"idle",moving:"idle",dirty:"idle",torn:"idle",ringing:"idle",empty:"idle",hot:"idle",off:"on",jammed:"on",
  cry:"laugh",panic:"clap",angry:"clap",shocked:"laugh",hide:"wave",sweat:"laugh",stuck:"dance",shiver:"laugh",cough:"laugh",faint:"sit",point:"clap",run:"idle",sleep:"sleep",film:"clap",phone:"wave",stand:"clap",walk:"wave"},
 bad:{stuck:"stuck",flat:"smoking",fallen:"broken",spill:"flooded",broken:"burning",burning:"exploded",smoking:"burning",leaking:"flooded",flooded:"flooded",frozen:"broken",floating:"flying",shaking:"fallen",spinning:"exploded",moving:"fallen",ringing:"broken",jammed:"smoking",off:"broken",hot:"burning",idle:"broken",on:"broken",open:"broken",empty:"empty",dirty:"dirty",torn:"torn",exploded:"exploded",melted:"melted",flying:"flying",
  stand:"panic",walk:"run",sit:"shocked",laugh:"shocked",clap:"panic",wave:"panic",point:"panic",phone:"panic",eat:"cough",carry:"panic",dance:"faint"}};
function build3d(T,R,GL,S,plan,sc,opt){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,16/9,.1,220),fx=MD3.FXSys(scene),own=[];
 let spec=opt.spec||(typeof SSPEC!=="undefined"?SSPEC.forScenario(sc):null)||{place:"desert",time:"day",weather:"clear",objects:[],focus:0,src:"none"};
 let env=null,envKey="",objs=[],resDone=null,born=0;
 const dis=new T.Group();dis.position.set(DX,0,0);scene.add(dis);
 /* ---- hero: the same rig as every person (white thobe, shemagh + agal) ---- */
 const hero=MD3.inst({k:"man",st:"stand",x:0,z:0,s:1},{fx,sand:0xd2b07a});hero.g.position.set((HERO.x-400)/40+.45,0,1.9);hero.g.rotation.y=.62;scene.add(hero.g);
 const HM={idle:"stand",panic:"panic",joy:"dance",sad:"cry",dizzy:"faint"};
 /* ---- player items: a real model when the icon names a kind, else the voxel extrusion of its pixel sprite ---- */
 const BOXG=new T.BoxGeometry(1,1,1),VMAT=MD3.std({color:0xffffff});own.push(BOXG,VMAT);
 const voxel=(id,size)=>{const L=sprList(id),im=new T.InstancedMesh(BOXG,VMAT,L.length),M=new T.Matrix4(),C=new T.Color(),q=new T.Quaternion();L.forEach((b,i)=>{M.compose(new T.Vector3(b[0]*size,b[1]*size,b[2]*size),q,new T.Vector3(b[3]*size,b[4]*size,b[5]*size));im.setMatrixAt(i,M);im.setColorAt(i,C.set(b[6]))});im.castShadow=true;own.push(im);const g=new T.Group();g.add(im);return g};
 const props={};Object.values(S.props).forEach(p=>{let g=null;const k=typeof SSPEC!=="undefined"&&(SSPEC.kindOf(p.icon)||SSPEC.kindOf(p.label));
  if(k&&SSPEC.FAMOF[k]!=="person"&&MD3.KB[k]){try{const I=MD3.inst({k,st:"idle"},{fx:null}),bb=new T.Box3().setFromObject(I.g),c=new T.Vector3(),z=new T.Vector3();bb.getCenter(c);bb.getSize(z);const s=1.5/Math.max(z.x,z.y,z.z,.01);I.g.position.set(-c.x*s,-c.y*s,-c.z*s);I.g.scale.setScalar(s);g=new T.Group();g.add(I.g)}catch(e){g=null}}
  if(!g)g=voxel(p.icon,1.8);g.visible=false;scene.add(g);props[p.id]=g});
 /* ---- result markers: a spinning 3D check / an explosion shell ---- */
 const boomM=new T.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.85,toneMapped:false}),boom=new T.Mesh(new T.IcosahedronGeometry(1,1),boomM);own.push(boomM,boom.geometry);boom.visible=false;scene.add(boom);
 const glow=new T.PointLight(0xffffff,0,22,1.5);glow.position.set(DX,4,3);scene.add(glow);
 /* ---- 2D-sim particles (hits, sparks) as glowing instanced boxes with depth ---- */
 const PN=300,pm=new T.InstancedMesh(BOXG,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),PN),M4=new T.Matrix4(),Q=new T.Quaternion(),VP=new T.Vector3(),VS=new T.Vector3(),CC=new T.Color();own.push(pm.material);pm.frustumCulled=false;scene.add(pm);for(let i=0;i<PN;i++)pm.setColorAt(i,CC.set(0xffffff));
 /* ---- build / rebuild the disaster from a spec ---- */
 const SX=1.0,SZ=.95;
 function setSpec(sp,animate){if(!sp||!Array.isArray(sp.objects))return;spec=sp;const key=sp.place+"|"+sp.time+"|"+sp.weather+"|"+sp.objects.filter(o=>o.st==="off").map(o=>o.k).join();
  objs.forEach(I=>{dis.remove(I.g);I.emit.forEach(e=>e.on=false);(I._fe||[]).forEach(e=>e&&(e.on=false))});objs=[];
  if(key!==envKey){if(env)env.dispose();fx.clear();hero._fx=null;hero._fe=[];env=MD3.env(scene,sp.place,sp.time,sp.weather,fx,sp.objects.some(o=>/^(chandelier|lamp|bulb|fuse_box|lamp_post)$/.test(o.k)&&(o.st==="off"||o.st==="broken")));envKey=key}
  else fx.em.forEach(e=>{if(e.anchor&&e.anchor!==null&&!hero.g.getObjectById(e.anchor.id)&&e.anchor!==hero.g)e.on=false});
  const ctx={fx,sand:env.sand,soft:/^(desert|beach|farm|park)$/.test(sp.place)};
  sp.objects.forEach((o,i)=>{let I;try{I=MD3.inst(o,ctx)}catch(e){return}I.i=i;I.by=!!o.by;I.base=new T.Vector3(o.x*SX,0,o.z*SZ);
   const fam=I.fam;let ry=(o.rot||0)*Math.PI/180;if(fam==="person"&&!o.rot)ry=I.by?(o.x>0?-.5:.5):Math.max(-.6,Math.min(.6,-o.x*.12));I.ry=ry;
   I.g.scale.setScalar(o.s||1);I.g.position.copy(I.base);I.g.rotation.y=ry;dis.add(I.g);objs[i]=I});
  // declutter: people never stand inside a car/table/shelf (pushed sideways, as the camera sees it) nor inside each other
  {const fr=objs.map((I,i)=>I&&sp.objects[i].on==null?I:null).filter(Boolean),ppl=fr.filter(I=>I.fam==="person"&&!I.by),big=fr.filter(I=>I.fam!=="person"&&I.h*(I.o.s||1)>.9);
   const ext=I=>{const s=I.o.s||1,c=Math.abs(Math.cos(I.ry)),n=Math.abs(Math.sin(I.ry));return[(I.wx*c+I.wz*n)*s/2,(I.wx*n+I.wz*c)*s/2]};
   for(let it=0;it<30;it++){let mv=0;
    ppl.forEach(P=>big.forEach(O=>{const[hw,hd]=ext(O),dx=P.base.x-O.base.x,dz=P.base.z-O.base.z;if(Math.abs(dx)>=hw+.42||Math.abs(dz)>=hd+.9)return;
     let side=dx>=0?1:-1;if(Math.abs(O.base.x+side*(hw+.45))>4.8)side=-side;P.base.x=O.base.x+side*(hw+.45);mv=1}));
    for(let a=0;a<ppl.length;a++)for(let b=a+1;b<ppl.length;b++){const A=ppl[a],B=ppl[b],dx=B.base.x-A.base.x,dz=B.base.z-A.base.z;if(Math.abs(dx)>=1.25||Math.abs(dz)>=1.5)continue;
     const sg=dx>=0?1:-1,push=(1.25-Math.abs(dx))/2;A.base.x-=sg*push;B.base.x+=sg*push;mv=1}
    ppl.forEach(I=>{I.base.x=Math.max(-4.9,Math.min(4.9,I.base.x))});if(!mv)break}
   fr.forEach(I=>{I.base.z=Math.max(-3,Math.min(3,I.base.z));I.g.position.copy(I.base)})}
  objs.forEach((I,i)=>{const o=sp.objects[i];if(!I)return;if(o.on!=null&&objs[o.on]){const P=objs[o.on],s=P.o.s||1;I.base.set(P.base.x+Math.max(-P.wx*s*.35,Math.min(P.wx*s*.35,o.x*SX-P.base.x)),I.fam==="person"?Math.min(P.top*s,1.25):P.top*s,P.base.z+Math.max(-P.wz*s*.3,Math.min(P.wz*s*.3,o.z*SZ-P.base.z)));I.g.position.copy(I.base)}
   if(o.to!=null&&objs[o.to]){I.tgt=objs[o.to];if(!o.rot){const d=new T.Vector3().subVectors(I.tgt.base,I.base);I.ry=I.fam==="person"?Math.atan2(d.x,d.z):Math.atan2(-d.z,d.x);I.g.rotation.y=I.ry}}});
  objs=objs.filter(Boolean);objs.forEach(I=>{if(I.tgt&&I.tgt!==I&&/^(run|walk|moving|fly|angry)$/.test(I.st))I.tgt.flee=I});born=S.t;resDone=null;if(animate)objs.forEach(I=>I.drop=1);objs.forEach(I=>I.t0=S.t)}
 setSpec(spec,!!opt.intro);
 const focusObj=()=>objs.find(I=>I.i===(spec.focus||0))||objs[0];
 /* ---- result: every object changes state physically ---- */
 function resolve(ok){const F=focusObj();objs.forEach((I,n)=>{const st=I.st,map=ok?RESOLVE.ok:RESOLVE.bad;let nx;
   if(I.fam==="person"){nx=I.by?(ok?(n%2?"clap":"laugh"):(n%2?"film":"laugh")):(map[st]||(ok?"laugh":"panic"))}
   else if(I.fam==="animal"){nx=ok?(st==="angry"||st==="run"?"sit":st):(st==="sleep"?"run":"angry")}
   else{nx=map[st]||st;if(!ok&&st==="idle"&&I!==F)nx="idle";if(ok&&I.st==="exploded")nx="exploded"}
   if(nx===st)return;I.t0=S.t;I.set(nx);if(I.fam!=="person"&&I.fam!=="animal")fx.emit("burst",I.g,[0,.2,0],{t0:S.t,col:ok?0xe8f4ff:0x6e6e76,s:Math.min(2,Math.max(.8,I.w*.35))})})}
 /* ---- camera ---- */
 const CAM0=new T.Vector3(.5,5.2,15.6),LOOK0=new T.Vector3(.8,2.0,-.6),cp=new T.Vector3(),lp=new T.Vector3(),tv=new T.Vector3();
 const pr=new T.Vector3(),wp=new T.Vector3(),TINT=new T.Vector4(),FT=new T.Vector3(),lblT={};let resT=null,lastT=0,pend=null,mosT=-9;
 // facing changes turn smoothly (no instant 180° flips when a runner or a chaser turns around)
 const turn=(I,a,dt)=>{let d=a-I.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));I.g.rotation.y+=d*Math.min(1,dt*9)};
 const draw=c=>{const t=S.t,m=S.mood||"idle",dt=Math.max(0,Math.min(.1,t-lastT));lastT=t;
  // a new scene (the AI director's version arriving mid-intro) swaps in behind a pixel-mosaic transition, never a hard cut
  let mos=1;if(pend||t-mosT<.5){const k=(t-mosT)/.5;if(pend&&k>=.5){const sp=pend;pend=null;setSpec(sp,true)}mos=1+Math.round(14*Math.max(0,1-Math.abs(k-.5)*2))}
  // hero
  hero.mood=HM[m]||"stand";MD3.upd(hero,t);
  const holding=!!(S.held&&S.props[S.held]&&S.props[S.held].vis),cur=S.curStep&&S.curStep();
  if(holding&&hero.mood==="stand"){hero.R.aR.sh.rotation.set(-1.15,0,-.12);hero.R.aR.el.rotation.x=-.5}
  hero.g.updateMatrixWorld(true);hero.R.hand.getWorldPosition(wp);
  // items
  Object.values(S.props).forEach(p=>{const g=props[p.id];if(!g)return;g.visible=!!p.vis;if(!p.vis)return;const held=S.held===p.id&&!(cur&&cur.prop===p.id&&cur.type==="enter"),z=p.z||0;
   if(held){g.position.set(wp.x+.1,wp.y+.35,wp.z+.25);g.rotation.set(0,hero.g.rotation.y*.5,0);g.scale.setScalar(.75)}
   else{g.position.set((p.x-400)/40,Math.max(.6,(366-p.y)/40+.4),1.1+z*2.4);g.rotation.set(Math.sin(t*3+p.x)*.05+(z>.1?z*.6:0),(p.r||0)*.4+t*(z>.1?4:.6)*(z>.1?1:.15),-(p.r||0));g.scale.setScalar(1+z*.3)}});
  // disaster
  dis.position.set(DX+(S.po.x/40)+Math.sin(t*55)*S.wob*.15,Math.max(0,-S.po.y/40),0);
  objs.forEach(I=>{if(I.drop){const k=Math.min(1,Math.max(0,(t-born-I.i*.14)/.55));I.g.visible=k>0;const b=k<1?(1-k)*(1-k)*7:0;I.g.position.y=I.base.y+b;if(k>=1){I.drop=0;fx.emit("burst",I.g,[0,.1,0],{t0:t,col:env.sand,s:.7})}}
   if(I.tgt&&(I.st==="run"||I.st==="walk"||I.st==="moving"||I.st==="fly"||I.st==="angry")){const k=(.5-.5*Math.cos((t+I.ph)*.9)),tp=I.tgt.base,dir=Math.sin((t+I.ph)*.9)>=0?1:-1,gap=Math.hypot(tp.x-I.base.x,tp.z-I.base.z)||1,f=Math.max(0,Math.min(.55,(gap-1.5)/gap));I.g.position.x=I.base.x+(tp.x-I.base.x)*k*f;I.g.position.z=I.base.z+(tp.z-I.base.z)*k*f;
    const dx=(tp.x-I.base.x)*dir,dz=(tp.z-I.base.z)*dir;turn(I,I.fam==="person"?Math.atan2(dx,dz):Math.atan2(-dz,dx),dt)}
   else if(I.flee&&(I.st==="run"||I.st==="walk"||I.st==="fly")){const C=I.flee,k=(.5-.5*Math.cos((t+C.ph)*.9)),d=Math.sign(I.base.x-C.base.x)||1;I.g.position.x=Math.max(-5.2,Math.min(5.2,I.base.x+d*k*.9));turn(I,I.fam==="person"?d*1.2:(d>0?0:Math.PI),dt)}
   else if(!I.tgt&&(I.st==="run")&&I.fam){const u=Math.sin(t*.8);I.g.position.x=I.base.x+u*.9;const d=Math.cos(t*.8)>=0?1:-1;turn(I,I.fam==="person"?(d>0?1.2:-1.2):(d>0?0:Math.PI),dt)}
   MD3.upd(I,t)});
  // result
  const res=S.res,ok=res&&(res.o==="saved"||res.o==="absurd_win");
  if(res&&resDone==null){resDone=ok?1:0;resT=t;resolve(ok);if(ok)fx.emit("confetti",null,[DX,0,0],{s:1});else{fx.emit("smoke",dis,[0,1,0],{s:1.6})}}
  const F=focusObj(),fp=F?F.g.getWorldPosition(tv):tv.set(DX,0,0);
  boom.visible=!!(res&&!ok&&t-resT<1.1);if(boom.visible){const k=(t-resT)/1.1;boom.position.set(fp.x,1.6,fp.z+.8);boom.scale.setScalar(1+k*4.5);boomM.opacity=.9*(1-k);boom.rotation.set(t,t*1.3,0)}
  glow.intensity=res?1.3+Math.sin(t*8)*.3:0;glow.color.set(res?(ok?0x3ddc84:0xff4b5c):0xffffff);glow.position.set(fp.x,4,fp.z+3);
  // 2D-sim particles
  let n=0;S.parts.forEach(q=>{if(n>=PN)return;const sm=q.k==="s",z=(q.z==null?.5:q.z)*2.4;VP.set((q.x-400)/40,Math.max(.03,(366-q.y)/40),1+z);const s=Math.min(sm?.32:.13,Math.max(.06,(sm?q.s*(1+(1.5-q.l)*.9):q.s*(.8+(q.z||.5)*.7))/40*(sm?Math.min(1,q.l):1)));VS.set(s,s,s);M4.compose(VP,Q,VS);pm.setMatrixAt(n,M4);pm.setColorAt(n,CC.set(q.c));n++});
  VS.set(0,0,0);for(;n<PN;n++){M4.compose(VP,Q,VS);pm.setMatrixAt(n,M4)}pm.instanceMatrix.needsUpdate=true;pm.instanceColor.needsUpdate=true;
  fx.update(t);if(env)env.update(t);
  // camera: establishing move (intro) -> stage framing -> push-in on the result; plus shake
  const ft=F?FT.set(DX+F.base.x,0,F.base.z):FT.set(DX,0,0);
  if(opt.intro){const k=Math.min(1,Math.max(0,(t-.2)/3.2)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;cp.set(ft.x+6.5,3.4,ft.z+9.5).lerp(CAM0,e);lp.set(ft.x,1.8,ft.z).lerp(LOOK0,e*.85);cp.x+=Math.sin(t*.35)*.4}
  else{cp.copy(CAM0);lp.copy(LOOK0)}
  if(res){const k=Math.min(1,(t-resT)/1.8),e=k*k*(3-2*k);cp.lerp(tv.set(ft.x-1.2,5.2,ft.z+12.5),e*.75);lp.lerp(tv.set(ft.x,2.0,ft.z),e*.8)}
  const sh=S.shake*.025,sk=Math.floor(t*24);cam.position.set(cp.x+(MD3.rnd(sk)-.5)*sh,cp.y+(MD3.rnd(sk+7)-.5)*sh,cp.z);cam.lookAt(lp);
  // pixel-art frame (the result glow and the flash are graded inside the palette pass, so they stay pixel art too)
  if(res)TINT.set(ok?.24:1,ok?.86:.3,ok?.52:.36,ok?.06:.06+Math.sin(t*8)*.02);else TINT.set(0,0,0,0);
  V3.frame(scene,cam,c,{mos,tint:TINT,flash:res&&S.flash>0?S.flash*.12:0});
  if(opt.bare)return;
  const proj=(v)=>{pr.copy(v).project(cam);return[(pr.x*.5+.5)*W,(-pr.y*.5+.5)*H]};
  // names the AI gave to objects ("سيارة أبو فهد")
  objs.forEach(I=>{if(!I.o.n||I.by)return;I.g.getWorldPosition(pr);pr.y+=I.h*(I.o.s||1)+.5;const [lx,ly]=proj(pr);if(lx<0||lx>W||ly<0||ly>H)return;const lb=lay(c,I.o.n,140,1,14,10);panel(c,lx,ly,Math.min(150,lb.w+16),lb.z*1.3+8,"rgba(5,5,10,.72)","#ffc933");txt(c,I.o.n,lx,ly,14,"#fff",null,140,1)});
  Object.values(S.props).forEach(p=>{const g=props[p.id];if(!g||!g.visible||!String(p.label||"").trim())return;if(lblT[p.id]==null)lblT[p.id]=t;const la=1-Math.max(0,Math.min(1,(t-lblT[p.id]-1.6)/.4));if(la<=0)return;c.save();c.globalAlpha=la;pr.copy(g.position);pr.y-=1.05;const [lx,ly]=proj(pr),lb=lay(c,p.label,120,2,15,11),ph=lb.Ls.length*lb.z*1.3+12;panel(c,lx,ly+ph/2,Math.min(126,lb.w+18),ph,"rgba(5,5,10,.8)","#1de9ff");txt(c,p.label,lx,ly+ph/2,15,"#fff",null,116,2);c.restore()});
  S.cos.forEach(o=>{const s=Math.min(1,o.a*7)*(1+Math.sin(o.a*30)*.04);c.save();c.translate(o.x,o.y);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=5;burst(c,0,0,84,o.a*.6,10);c.fill();c.stroke();txt(c,o.t,0,0,26,"#d3162b","#fff",118,2);c.restore()});
  if(S.stamp){const y=Math.min(210,-100+S.stamp.a*900);c.save();c.translate(400,y);c.rotate(-.14);c.fillStyle="#d3162b";c.strokeStyle="#000";c.lineWidth=6;c.fillRect(-230,-50,460,100);c.strokeRect(-230,-50,460,100);txt(c,"ممنوع!",0,0,48,"#fff","#000",420,1);c.restore()}
  if(res){const k=Math.min(1,res.a*4),col={saved:"#3ddc84",absurd_win:"#ffc933",backfire:"#ff8a2a",chaotic_fail:"#ff4b5c"}[res.o],m2=lay(c,res.t,640,2,26,16);c.save();c.translate(400,62);c.scale(k,k);panel(c,0,0,680,Math.max(60,m2.Ls.length*m2.z*1.3+22),col,"#000",col);txt(c,res.t,0,0,26,"#0a0a0f",null,640,2);c.restore()}};
 const dispose=()=>{try{if(env)env.dispose();fx.dispose();const seen=new Set();scene.traverse(o=>{if(o.isMesh||o.isInstancedMesh){const g=o.geometry;if(g&&!(g.userData&&g.userData.keep)&&!seen.has(g)){seen.add(g);g.dispose()}const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m&&!(m.userData&&m.userData.keep)&&!seen.has(m)){seen.add(m);m.dispose()}})}});own.forEach(d=>{if(!seen.has(d)&&d.dispose)d.dispose()})}catch(e){}};
 return{draw,dispose,setSpec:sp=>{if(!sp)return;pend=sp;mosT=S.t},get spec(){return spec},get kind(){return spec.src||"bank"},objs:()=>objs,scene,cam}}
