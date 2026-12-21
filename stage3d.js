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
 let env=null,envKey="",objs=[],resDone=null,born=0,incT=1e9,incN=0,incDone=1,tell=0,BUW=.9,acted=0;
 // the liquid the scenario talks about (water spilled on the keyboard is WATER, not the cup's tea) and a seed every player shares
 const SCT=String(sc&&sc.t||"")+" "+String(sc&&sc.s||""),LQ=/الماء|ماء|مويه|موية|المطر|ماطر|غرق|المغسلة|الأنبوب|يقطر/.test(SCT)?0x6fc3ff:/الحليب|حليب/.test(SCT)?0xf4f4ee:/الشاي|شاي|كرك/.test(SCT)?0x9a3c12:/القهوة|قهوة|الدلة/.test(SCT)?0x6b3e1a:/عصير/.test(SCT)?0xff9a2a:/الزيت|زيت/.test(SCT)?0xe8b830:null;
 const SEED=(()=>{let x=7;for(const c of String(sc&&sc.t||""))x=(x*31+c.charCodeAt(0))>>>0;return x})();
 const POW=[],LATER=[],at=(tt,f)=>LATER.push({t:tt,f});   // comic sound-words over the 3D action · small timed follow-ups
 const dis=new T.Group();dis.position.set(DX,0,0);scene.add(dis);
 const V=()=>new T.Vector3(),TV=V(),TV2=V(),TV3=V(),TV4=V(),TV5=V(),TV6=V(),UP=new T.Vector3(0,1,0);
 // whoever SITS on a thing (the guest on the dallah) sits on its real surface as it is NOW: perched on it upright, dropped with it into the coffee when it tips over
 const RC=new T.Raycaster(),RO=V(),RDN=new T.Vector3(0,-1,0);
 function supY(I){const P=I.onP;if(!P||!P.model||!P.g.visible)return null;P.g.updateMatrixWorld(true);let y=-1;
  for(const [ox,oz] of [[0,0],[.22,0],[-.22,0],[0,.18],[0,-.18]]){RO.set(DX+I.base.x+ox,9,I.base.z+oz);RC.set(RO,RDN);const h=RC.intersectObject(P.model,true).find(q=>q.object.isMesh&&q.object.visible);if(h&&h.point.y>y)y=h.point.y}
  return y<0?null:Math.max(0,Math.min(1.8,y-.04))}
 /* ---- hero: the same rig as every person (white thobe, shemagh + agal); he walks over and acts the plan out on the problem ---- */
 const H0=new T.Vector3(-4.3,0,1.7);
 const hero=MD3.inst({k:"man",st:"stand",x:0,z:0,s:1},{fx,sand:0xd2b07a});hero.g.position.copy(H0);hero.g.rotation.y=.62;scene.add(hero.g);
 const HM={idle:"stand",panic:"panic",joy:"dance",sad:"cry",dizzy:"faint"},hp=hero.g.position;
 /* ---- player items: a real model when the icon names a kind, else the voxel extrusion of its pixel sprite ---- */
 const BOXG=new T.BoxGeometry(1,1,1),VMAT=MD3.std({color:0xffffff});own.push(BOXG,VMAT);
 const voxel=(id,size)=>{const L=sprList(id),im=new T.InstancedMesh(BOXG,VMAT,L.length),M=new T.Matrix4(),C=new T.Color(),q=new T.Quaternion();L.forEach((b,i)=>{M.compose(new T.Vector3(b[0]*size,b[1]*size,b[2]*size),q,new T.Vector3(b[3]*size,b[4]*size,b[5]*size));im.setMatrixAt(i,M);im.setColorAt(i,C.set(b[6]))});im.castShadow=true;own.push(im);const g=new T.Group();g.add(im);return g};
 /* the hero holds exactly the item the player picked: its own (reworked) pixel picture, the same one the bag card shows; a 3D model only when there is no such picture */
 const icOf=p=>{const ic=String(p.icon||"");let q=/^c_/.test(ic)?ic.slice(2):null;try{if(!q&&window.IC&&IC.idFor)q=IC.idFor(String(p.label||""),ic,p.id)}catch(e){}return q&&SPEC["c_"+q]?"c_"+q:null};
 const props={};Object.values(S.props).forEach(p=>{let g=null;const own=icOf(p),k=!own&&typeof SSPEC!=="undefined"&&(SSPEC.kindOf(p.icon)||SSPEC.kindOf(p.label));
  if(k&&SSPEC.FAMOF[k]!=="person"&&MD3.KB[k]){try{const I=MD3.inst({k,st:"idle"},{fx:null}),bb=new T.Box3().setFromObject(I.g),c=new T.Vector3(),z=new T.Vector3();bb.getCenter(c);bb.getSize(z);const s=1.5/Math.max(z.x,z.y,z.z,.01);I.g.position.set(-c.x*s,-c.y*s,-c.z*s);I.g.scale.setScalar(s);g=new T.Group();g.add(I.g)}catch(e){g=null}}
  if(!g)g=voxel(own||p.icon,own?1.5:1.8);g.visible=false;scene.add(g);props[p.id]=g});
 /* ---- result markers: an explosion shell, a pixel check / cross, and the red "this is the problem" arrow + floor ring ---- */
 const boomM=new T.MeshBasicMaterial({color:0xff7a1a,transparent:true,opacity:.85,depthWrite:false,toneMapped:false}),boom=new T.Mesh(new T.IcosahedronGeometry(1,1),boomM);own.push(boomM,boom.geometry);boom.visible=false;scene.add(boom);
 const glow=new T.PointLight(0xffffff,0,22,1.5);glow.position.set(DX,4,3);scene.add(glow);
 const MKM=new T.MeshBasicMaterial({color:0xff2a3a,toneMapped:false}),okM=new T.MeshBasicMaterial({color:0x3ddc84,toneMapped:false}),ringM=new T.MeshBasicMaterial({color:0xffe14d,toneMapped:false});own.push(MKM,okM,ringM);
 const blocks=(mat,L)=>{const g=new T.Group();L.forEach(b=>{const m=new T.Mesh(BOXG,mat);m.position.set(b[0],b[1],0);m.scale.set(b[2],b[3],.3);m.rotation.z=b[4]||0;g.add(m)});g.visible=false;scene.add(g);return g};
 const mk=blocks(MKM,[[0,1.1,.3,.8],[0,.56,1.02,.22],[0,.35,.66,.22],[0,.15,.3,.22]]);   // a chunky pixel arrow pointing down
 const chk=blocks(okM,[[-.36,-.06,.62,.28,-.8],[.2,.18,1.2,.28,.88]]),crs=blocks(MKM,[[0,0,1.3,.3,.785],[0,0,1.3,.3,-.785]]);
 const ring=new T.Group();for(let i=0;i<14;i++){const a=i/14*Math.PI*2,m=new T.Mesh(BOXG,ringM);m.position.set(Math.cos(a),0,Math.sin(a));m.rotation.y=-a;m.scale.set(.12,.06,.26);ring.add(m)}ring.visible=false;scene.add(ring);   // a dashed pixel ring that turns on the floor
 const youM=new T.MeshBasicMaterial({color:0x1de9ff,toneMapped:false});own.push(youM);const you=blocks(youM,[[0,.3,.7,.16],[0,.14,.42,.16],[0,0,.16,.14]]);   // "this is you": a cyan pixel chevron over the hero
 const ropeM=MD3.std({color:0xb8864a,roughness:.9}),rope=new T.Mesh(new T.CylinderGeometry(.05,.05,1,6),ropeM);rope.visible=false;rope.castShadow=true;scene.add(rope);own.push(ropeM,rope.geometry);
 /* ---- build / rebuild the disaster from a spec ---- */
 const SX=1.0,SZ=.95;
 const CALMP=/^(sit|sleep|eat|phone|carry|walk|stand|laugh|dance|wave|clap|film|point)$/;
 // what every object looks like a second BEFORE the disaster (intro): calm people, lights on, nothing broken yet
 const calmOf=I=>I.fam==="person"?(CALMP.test(I.st)?I.st:"stand"):I.fam==="animal"?(/^(run|angry|fly)$/.test(I.st)?"sit":I.st):(I.st==="off"?"on":/^(idle|on)$/.test(I.st)?I.st:"idle");
 // the object the disaster is ABOUT (the verified scenes list furniture first: a cushion before the spilled dallah, an oven before the burning cake)
 const CALMST=/^(idle|on|open|closed|stand|sit|sleep|eat|phone|carry|walk|laugh|dance|wave|clap|film|point)?$/;let fI=0;
 function pickFocus(sp){const core=(sp.core||[]).map(c=>{const a=String(c).split("@");return{K:a[0].split("/"),S:a[1]?a[1].split("/"):null}}),F=(typeof SSPEC!=="undefined"&&SSPEC.FAMOF)||{};let best=null,bs=-1e9;
  objs.forEach(I=>{const st=I.o.st||"",m=core.find(c=>c.K.some(k=>k===I.k||F[I.k]===k));let v=(m?4+(m.S&&m.S.includes(st)?1:0):0)+(I.fam!=="person"?1:0)+(CALMST.test(st)?0:2)+(I.o.fx&&I.o.fx.length?1:0)-(I.by?3:0)+(I.i===(sp.focus||0)?.5:0);
   if(v>bs){bs=v;best=I}});return best?best.i:(sp.focus||0)}
 function setSpec(sp,animate){if(!sp||!Array.isArray(sp.objects))return;spec=sp;const key=sp.place+"|"+sp.time+"|"+sp.weather+"|"+sp.objects.filter(o=>o.st==="off").map(o=>o.k).join();
  objs.forEach(I=>{dis.remove(I.g);I.emit.forEach(e=>e.on=false);(I._fe||[]).forEach(e=>e&&(e.on=false));(I._bu||[]).forEach(e=>e&&(e.on=false));if(I.mo)I.mo.oe.forEach(e=>e&&(e.on=false))});objs=[];LATER.length=0;
  if(key!==envKey){if(env)env.dispose();fx.clear();hero._fx=null;hero._fe=[];env=MD3.env(scene,sp.place,sp.time,sp.weather,fx,sp.objects.some(o=>/^(chandelier|lamp|bulb|fuse_box|lamp_post)$/.test(o.k)&&(o.st==="off"||o.st==="broken")));envKey=key}
  else fx.em.forEach(e=>{if(e.anchor&&e.anchor!==null&&!hero.g.getObjectById(e.anchor.id)&&e.anchor!==hero.g)e.on=false});
  const ctx={fx,sand:env.sand,soft:/^(desert|beach|farm|park)$/.test(sp.place),liq:LQ};
  sp.objects.forEach((o,i)=>{let I;try{I=MD3.inst(o,ctx)}catch(e){return}I.i=i;I.by=!!o.by;I.base=new T.Vector3(o.x*SX,0,o.z*SZ);
   const fam=I.fam;let ry=(o.rot||0)*Math.PI/180;if(fam==="person"&&!o.rot)ry=I.by?(o.x>0?-.5:.5):Math.max(-.6,Math.min(.6,-o.x*.12));I.ry=ry;
   I.g.scale.setScalar(o.s||1);I.g.position.copy(I.base);I.g.rotation.y=ry;dis.add(I.g);objs[i]=I});
  // people named in the scene's core ("ac@leaking elder") are part of the disaster: they stay where the story put them
  {const core=(sp.core||[]).map(c=>String(c).split("@")[0].split("/"));objs.forEach(I=>{I.core=core.some(ks=>ks.some(k=>k===I.k||(SSPEC.FAMOF&&SSPEC.FAMOF[I.k]===k)))})}
  fI=pickFocus(sp);
  // declutter (an AI scene puts things anywhere): nothing stands INSIDE something else.
  //  - a small thing that lands in a table/desk/counter is put ON it (a fallen/broken one lies on the floor in front of it instead)
  //  - furniture never interpenetrates; people and animals step out of sofas, tables, cars and each other; a sitting person inside a seat sits ON it
  {const SURF=/^(table|desk|round_table|stove|cashier|podium|dj_booth|kosha)$/,SEAT={sofa:.46,chair:.5,cushion:.2,bed:.55},
    TOPK=/^(dallah|finjan|tray|dates|incense|tv|lamp|clock|fan|mirror|rice_tray|teapot|kettle|cup|plate|bowl|cake|bread|milk|juice|egg|onion|food|sweets|gift|mic|camera|phone|laptop|printer|papers|keyboard|monitor|screen|pot|pan|toaster|knife|cutting_board|drill|toolbox|hammer|saw|vise|paint_can|nail|bulb|wrench|money|card|ball|toy|book|flashlight|lantern|candle|compass|rope|bag|box|speaker|fuse_box|plant)$/,
    DOWN=/^(fallen|broken|exploded|flat|melted)$/,cl=(v,a)=>Math.max(-Math.max(0,a),Math.min(Math.max(0,a),v));
   const fr=objs.filter((I,i)=>I&&sp.objects[i].on==null);
   fr.forEach(I=>{const k=I.o.s||1,c=Math.abs(Math.cos(I.ry)),n=Math.abs(Math.sin(I.ry));I.ex={hw:(I.wx*c+I.wz*n)*k/2,hd:(I.wx*n+I.wz*c)*k/2,h:I.h*k,top:I.top*k};I.up=0;
    if(I.fam!=="person"&&I.fam!=="animal"&&I.fam!=="vehicle"&&I.wx<=I.h*1.25&&/^(fallen|spill)$/.test(I.o.st||""))I.ex.hw=Math.max(I.ex.hw,I.ex.h*.5)});
   const solid=fr.filter(I=>I.fam!=="person"&&I.fam!=="animal"&&I.ex.h>=.22&&Math.max(I.ex.hw,I.ex.hd)>=.2),surf=solid.filter(I=>SURF.test(I.k)&&I.ex.top>.5&&!/^(fallen|broken|exploded|flat|melted|spill)$/.test(I.o.st||""));
   const inFoot=(A,O,m)=>Math.abs(A.base.x-O.base.x)<O.ex.hw+A.ex.hw*m&&Math.abs(A.base.z-O.base.z)<O.ex.hd+A.ex.hd*m;
   const COOK=/^(pot|pan|kettle|teapot)$/;
   solid.forEach(A=>{if(!TOPK.test(A.k))return;let S=null,bs=1e9;surf.forEach(Q=>{if(Q===A||!inFoot(A,Q,.35)||A.ex.hw>=Q.ex.hw*1.2)return;const d=Math.hypot(A.base.x-Q.base.x,A.base.z-Q.base.z)-(COOK.test(A.k)&&Q.k==="stove"?9:0);if(d<bs){bs=d;S=Q}});if(!S)return;
    if(DOWN.test(A.o.st||""))A.base.z=S.base.z+S.ex.hd+A.ex.hd+.12;
    else{A.onS=S;A.off={x:cl(A.base.x-S.base.x,S.ex.hw-A.ex.hw*.7),z:cl(A.base.z-S.base.z,S.ex.hd-A.ex.hd*.7)};A.up=1}});
   const ground=solid.filter(I=>!I.up),movers=fr.filter(I=>I.fam==="person"||I.fam==="animal");
   const sideOut=(A,O,pad)=>{const dx=A.base.x-O.base.x;let sd=dx>=0?1:-1;const nx=O.base.x+sd*(O.ex.hw+A.ex.hw+pad);if(Math.abs(nx)>5.2)sd=-sd;
    const x2=O.base.x+sd*(O.ex.hw+A.ex.hw+pad);if(Math.abs(x2)>5.4)A.base.z=O.base.z+O.ex.hd+A.ex.hd+pad;else A.base.x=x2};
   for(let it=0;it<40;it++){let mv=0;
    // the hero's spot (front left) stays free: furniture there slides right
    ground.forEach(O=>{if(Math.abs(O.base.x-H0.x)<O.ex.hw+.55&&Math.abs(O.base.z-H0.z)<O.ex.hd+.5){O.base.x=H0.x+O.ex.hw+.6;mv=1}});
    movers.forEach(P=>{if(!P.seat&&Math.abs(P.base.x-H0.x)<1.1&&Math.abs(P.base.z-H0.z)<1){P.base.x=H0.x+1.15;mv=1}});
    // furniture vs furniture: the smaller one makes way
    for(let a=0;a<ground.length;a++)for(let b=a+1;b<ground.length;b++){const A=ground[a],B=ground[b];if(Math.abs(A.base.x-B.base.x)>=A.ex.hw+B.ex.hw+.04||Math.abs(A.base.z-B.base.z)>=A.ex.hd+B.ex.hd+.04)continue;
     const sm=A.ex.hw*A.ex.hd<=B.ex.hw*B.ex.hd?A:B,bg=sm===A?B:A;sideOut(sm,bg,.06);mv=1}
    movers.forEach(P=>{if(P.seat)return;const pr=P.fam==="person"?.4:Math.max(.3,P.ex.hw*.8);ground.forEach(O=>{if(P.seat)return;const dx=P.base.x-O.base.x,dz=P.base.z-O.base.z;
      if(Math.abs(dx)>=O.ex.hw+pr||dz<=-(O.ex.hd+.4)||dz>=O.ex.hd+(P.fam==="person"?.55:.4))return;
      const sh=SEAT[O.k];if(sh!=null&&P.fam==="person"&&/^(sit|sleep)$/.test(P.o.st||"")){P.seat=O;P.base.set(O.base.x+cl(dx,O.ex.hw-.45),sh*(O.o.s||1),O.base.z+O.ex.hd*.15);P.up=1;return}
      sideOut(P,O,P.fam==="person"?.12:.1);mv=1})});
    // nobody stands right in front of the problem (between it and the camera): they shuffle aside so the disaster is SEEN
    {const Fo=objs[fI];if(Fo&&Fo.ex)movers.forEach(P=>{if(P===Fo||P.seat||P.core||P.fam!=="person")return;const dx=P.base.x-Fo.base.x,dz=P.base.z-Fo.base.z;
      if(dz<=Fo.ex.hd*.3||dz>5||Math.abs(dx)>=Fo.ex.hw+.85)return;sideOut(P,{base:Fo.base,ex:{hw:Fo.ex.hw+.45,hd:Fo.ex.hd}},.05);mv=1})}
    const ps=movers.filter(I=>!I.seat),pw=I=>I.fam==="person"?(/^(sleep|faint)$/.test(I.o.st||"")?1.1:.82):I.ex.hw+.15;   // the camera looks from the front: two people one behind the other still read as one body
    for(let a=0;a<ps.length;a++)for(let b=a+1;b<ps.length;b++){const A=ps[a],B=ps[b],dx=B.base.x-A.base.x,dz=B.base.z-A.base.z,need=pw(A)+pw(B)+(A.fam==="person"&&B.fam==="person"?Math.abs(dz)*.45:0);
     if(Math.abs(dx)>=need||Math.abs(dz)>=2.5)continue;const sg=dx>=0?1:-1,push=(need-Math.abs(dx))/2;A.base.x-=sg*push;B.base.x+=sg*push;mv=1}
    movers.forEach(I=>{if(!I.seat)I.base.x=Math.max(-5.2,Math.min(5.2,I.base.x))});if(!mv)break}
   fr.forEach(I=>{if(!I.onS)I.base.z=Math.max(-3,Math.min(3.2,I.base.z))});
   fr.forEach(I=>{if(I.onS){const S=I.onS;I.base.set(S.base.x+I.off.x,S.ex.top,S.base.z+I.off.z)}else if(I.seat){const O=I.seat;I.base.set(O.base.x+cl(I.base.x-O.base.x,O.ex.hw-.45),SEAT[O.k]*(O.o.s||1),O.base.z+O.ex.hd*.15)}I.g.position.copy(I.base)})}
  objs.forEach((I,i)=>{const o=sp.objects[i];if(!I)return;if(o.on!=null&&objs[o.on]){const P=objs[o.on],s=P.o.s||1;I.up=1;I.base.set(P.base.x+Math.max(-P.wx*s*.35,Math.min(P.wx*s*.35,o.x*SX-P.base.x)),I.fam==="person"?Math.min(P.top*s,1.25):P.top*s,P.base.z+Math.max(-P.wz*s*.3,Math.min(P.wz*s*.3,o.z*SZ-P.base.z)));I.g.position.copy(I.base);if(I.fam==="person"&&!/^(sofa|chair|cushion|bed|ladder)$/.test(P.k)&&/^(sit|sleep)$/.test(I.o.st||""))I.onP=P}
   if(o.to!=null&&objs[o.to]){I.tgt=objs[o.to];if(!o.rot){const d=new T.Vector3().subVectors(I.tgt.base,I.base);I.ry=I.fam==="person"?Math.atan2(d.x,d.z):Math.atan2(-d.z,d.x);I.g.rotation.y=I.ry}}});
  {const on={};objs.forEach((I,i)=>{const o=sp.objects[i];if(I&&I.fam==="person"&&o.on!=null&&objs[o.on]&&objs[o.on]!==I)(on[o.on]=on[o.on]||[]).push(I)});
   for(const k in on){const P=objs[k],L=on[k],s=P.o.s||1,hw=P.wx*s/2,cap=/^(sofa|bed|kosha|carpet|bench)$/.test(P.k)?Math.max(1,Math.floor(hw*2/1.15)):1,
     down=/^(broken|fallen|exploded|flat|melted)$/.test(P.o.st||"");const n=Math.min(L.length,cap);
    L.forEach((I,j)=>{if(down){I.up=0;I.base.set(P.base.x+(j-(L.length-1)/2)*1.1,0,P.base.z+Math.max(.35,P.wz*s*.5));if(!/^(sit|faint|sleep|cry)$/.test(I.st))try{I.set("sit")}catch(e){}}
     else if(j<cap){I.base.x=P.base.x+(n>1?(j-(n-1)/2)*Math.min(1.15,hw*2/n):0)}
     else{const sd=(j-cap)%2?-1:1;I.up=0;I.base.set(P.base.x+sd*(hw+.6+Math.floor((j-cap)/2)*1.15),0,P.base.z+.35)}I.g.position.copy(I.base)})}}
  objs=objs.filter(Boolean);
  objs.forEach(I=>{if(I.fam==="person")I.sitF=!I.seat&&I.base.y<.36});
  objs.forEach(I=>{if(I.tgt&&I.tgt!==I&&/^(run|walk|moving|fly|angry)$/.test(I.st))I.tgt.flee=I});born=S.t;resDone=null;if(animate)objs.forEach(I=>I.drop=1);objs.forEach(I=>I.t0=S.t);
  // intro: the set starts calm, then the disaster HAPPENS (see incident) — the first time after 1.1s, after a scene swap almost at once
  if(opt.intro){incT=S.t+(incN++?1.1:1.7);BUW=incN>1?.6:.9;incDone=0;tell=0;objs.forEach(I=>{I.spSt=I.st;const c=calmOf(I);if(c!==I.st){const f=I.o.fx;I.o.fx=null;I.set(c);I.o.fx=f;I.calm=1}else I.calm=0})}}
 setSpec(spec,false);
 const focusObj=()=>objs.find(I=>I.i===fI)||objs[0];
 // the problem object's real size and centre, measured from its model as it stands NOW (a spilled dallah lies flat, a chandelier hangs high)
 const DM0={hw:1,hd:1,h:2,by:0,cy:1,cx:0,cz:0},BB=new T.Box3();
 const MOVST=/^(flying|fly|run|moving|spinning|rolling|falling)$/;
 const fdim=F=>{if(!F)return DM0;const key=F.st+"|"+(F.o.s||1)+(MOVST.test(F.st)||F.mo?"|"+Math.floor(S.t*10):"");if(F._dk===key&&F._dm)return F._dm;F.g.updateWorldMatrix(true,true);BB.setFromObject(F.model);const p=F.g.getWorldPosition(new T.Vector3());
  if(BB.isEmpty()){const s=F.o.s||1;F._dm={hw:Math.max(.35,F.wx*s/2),hd:Math.max(.3,F.wz*s/2),h:Math.max(.45,F.h*s),by:0,cx:0,cz:0}}
  else F._dm={hw:Math.max(.35,(BB.max.x-BB.min.x)/2),hd:Math.max(.3,(BB.max.z-BB.min.z)/2),h:Math.max(.45,BB.max.y-p.y),by:Math.max(0,BB.min.y-p.y),cx:(BB.min.x+BB.max.x)/2-p.x,cz:(BB.min.z+BB.max.z)/2-p.z};
  F._dm.cy=Math.max(.3,(F._dm.by+F._dm.h)/2);F._dk=key;return F._dm};
 const fpos=(F,out)=>F?F.g.getWorldPosition(out):out.set(DX,0,0);
 const fctr=(F,out)=>{fpos(F,out);const d=fdim(F);return out.set(out.x+d.cx,out.y,out.z+d.cz)};   // floor point under the object's visual centre
 const stCol=I=>/^(burning|hot|exploded)$/.test(I.st)?0xff8a2a:/^(leaking|flooded|spill)$/.test(I.st)?(I.liq||0x6fc3ff):/^(smoking)$/.test(I.st)?0x9c9ca4:/^(off|broken|jammed)$/.test(I.st)?0xffe14d:0xffd23a;
 /* ---- animated state change (the disaster happening, the fix undoing it): the model eases from how it stands NOW into the new state's
    pose (a fall accelerates and bounces, a car sinks into the sand, a fixed one stands back up), the new layer (puddle, sand mound, ice,
    debris) grows in while the old one shrinks away, and the old fire/smoke/drips fade out instead of vanishing ---- */
 const fwdFall=I=>I.fam!=="vehicle"&&I.fam!=="person"&&I.fam!=="animal"&&I.h>1.2&&I.wz<Math.min(I.wx,I.h)*.45;   // same rule as MD3 faceDown
 const MDUR={fallen:.62,spill:.62,stuck:.95,flat:.3,burning:.6,hot:.5,smoking:.5,leaking:.7,flooded:1.2,frozen:.7,melted:1.2,exploded:.2,broken:.3,flying:.9,floating:.9,off:.12,torn:.3,dirty:.5};
 function morph(I,st,t,dur,lean,leanX){if(I.fam==="person"||I.fam==="animal"){I.t0=t;I.set(st);return null}
  if(I.mo){I.g.remove(I.mo.old);I.mo.oe.forEach(x=>x&&(x.on=false));I.mo=null}
  const m=I.model,p0=m.position.clone(),r0=m.rotation.clone(),s0=m.scale.clone();if(lean)r0.z+=lean;if(leanX)r0.x+=leanX;
  const old=new T.Group();while(I.layer.children.length)old.add(I.layer.children[0]);I.g.add(old);const oe=I.emit.slice();
  I.t0=t;I.set(st);oe.forEach(x=>{if(x){x.on=true;if(x.s0==null)x.s0=x.s}});
  const M=I.mo={t0:t,dur:dur||MDUR[st]||.45,fall:/^(fallen|spill)$/.test(st),p0,r0,s0,p1:m.position.clone(),r1:m.rotation.clone(),s1:m.scale.clone(),old,oe,lights:[]};if(M.r0.order!==M.r1.order)M.r0=new T.Euler().setFromQuaternion(new T.Quaternion().setFromEuler(M.r0),M.r1.order);   // a thing that lay down its own way stands back up without a jump
 
  old.traverse(o=>{if(o.isLight)M.lights.push([o,o.intensity])});return M}
 function morphUpd(I,t){const M=I.mo,m=I.model,k=Math.min(1,Math.max(0,(t-M.t0)/M.dur));
  const e=M.fall?(k<.75?(k/.75)*(k/.75):1-Math.sin((k-.75)/.25*Math.PI)*.08):1+2.70158*Math.pow(k-1,3)+1.70158*Math.pow(k-1,2);
  if(k<1){m.position.set(M.p0.x+(m.position.x-M.p0.x)*e,M.p0.y+(m.position.y-M.p0.y)*e,M.p0.z+(m.position.z-M.p0.z)*e);
   m.rotation.set(M.r0.x+(m.rotation.x-M.r0.x)*e,M.r0.y+(m.rotation.y-M.r0.y)*e,M.r0.z+(m.rotation.z-M.r0.z)*e);
   m.scale.set(M.s0.x+(m.scale.x-M.s0.x)*e,M.s0.y+(m.scale.y-M.s0.y)*e,M.s0.z+(m.scale.z-M.s0.z)*e)}
  I.layer.scale.setScalar(Math.max(.001,Math.min(1.12,k<1?e:1)));M.old.scale.setScalar(Math.max(.001,1-k));M.lights.forEach(L=>L[0].intensity=L[1]*(1-k));
  M.oe.forEach(x=>{if(x)x.s=(x.s0!=null?x.s0:x.s)*Math.max(0,1-k)});const ge=Math.max(.05,Math.min(1,e));I.emit.forEach(x=>{if(x)x.s*=ge});if(I.anim&&I.anim.flick)I.anim.flick.intensity*=ge;
  if(k>=1){I.g.remove(M.old);M.oe.forEach(x=>{if(x)x.on=false});I.layer.scale.setScalar(1);I.mo=null}}
 /* comic sound-words (Saudi onomatopoeia) that pop over the action: the disaster's own sound, every hit of the fix, the verdict */
 const PW={fallen:"طاااخ!",broken:"كراااش!",spill:"طشششش!",leaking:"طق.. طق..",flooded:"بلبببب!",burning:"فوووش!",hot:"حرّ نار!",smoking:"كحّ كحّ!",exploded:"بوووووم!",stuck:"غرزت!",flat:"بُففف!",off:"طق! ظلام",frozen:"تجمّد!",melted:"ذاااب!",flying:"طاااار!",floating:"طاااار!",fly:"طاااار!",jammed:"علّق!",ringing:"ترررررن!",torn:"شررررخ!",dirty:"يععععع!",empty:"خلّص!",moving:"شرد!",run:"شرد!",spinning:"يدوّر!",shaking:"يرجف!",
  cry:"وااااع!",panic:"الحقووا!",angry:"معصّب!",faint:"طاح!",shocked:"يا ساتر!",sweat:"حرّ!",shiver:"برررد!",cough:"كحّ كحّ!",hide:"خايف!"};
 const OKW={burning:"انطفت!",hot:"بردت!",smoking:"صفت!",fallen:"وقفت!",spill:"انشالت!",stuck:"طلعت!",flat:"انفخت!",leaking:"انسدّت!",flooded:"نشفت!",off:"نوّرت!",broken:"تصلّحت!",jammed:"مشت!",frozen:"ذابت!",flying:"نزلت!",floating:"نزلت!",ringing:"سكتت!",dirty:"تنظّفت!",torn:"تخيّطت!",empty:"تعبّت!",moving:"وقفت!",run:"وقف!",spinning:"وقفت!",shaking:"هدت!",melted:"رجعت!",
  cry:"ضحك!",panic:"ارتاح!",angry:"رضي!",faint:"صحى!",shocked:"ارتاح!",sweat:"ارتاح!",shiver:"دفى!",cough:"ارتاح!",hide:"طلع!"};
 const COMIC=false;   // comic words over the action (طااخ، بوووف…): off
 const pow=(w,p,t,o)=>{if(!COMIC)return;o=o||{};POW.push({w,at:p.clone(),t,r:(MD3.rnd(POW.length*7.3+t)-.5)*.34,big:o.big?1.28:1,bg:o.bg||"#ffe14d",col:o.col||"#d3162b",F:o.F||null});if(POW.length>14)POW.shift()};
 const above=(F,y)=>{const a=aimPt(F),d=fdim(F);a.y=Math.min(4.3,Math.max(a.y,fpos(F,TV).y+d.h)+(y||.7));return a};
 /* ---- the disaster happens (intro): impact, flash, debris; the problem object squashes; everyone turns and reacts ---- */
 function incident(t){incDone=1;const F=focusObj();if(incN>1&&typeof Snd!=="undefined")try{Snd.snap()}catch(e){}
  if(F){(F._bu||[]).forEach(e=>e&&(e.on=false));F._bu=null;F.lean=F.g.rotation.z;F.g.rotation.z=0;F.leanX=F.g.rotation.x;F.g.rotation.x=0;F.g.scale.setScalar(F.o.s||1)}
  // everyone ACTS it: the nearest flinch first, calm people get startled then point at it, people right next to it jump back
  objs.forEach(I=>{if(I.fam==="person"){const d=F?Math.hypot(I.base.x-F.base.x,I.base.z-F.base.z):2;I.react=t+(I===F?0:.1+Math.min(.5,d*.07));I.calm=I.calm||(I!==F?2:0)}
   else if(I.calm){I.calm=0;if(I===F)morph(I,I.spSt,t,0,F.lean,F.leanX);else at(t+.1+(I.i%5)*.08,tt=>{morph(I,I.spSt,tt,.45);fx.emit("burst",I.g,[0,.2,0],{t0:tt,col:0xe6dcc8,s:.6})})}});
  if(F&&opt.intro){const d=fdim(F);makeRoom(aimPt(F),Math.max(2.3,d.hw+1.25),F,t+.12);clearFront(F,t+.12)}   // whoever stands right next to it jumps back (a small thing never hides between two bodies)
  if(F){const fl=F.mo&&F.mo.fall;F.sq=t+(fl?F.mo.dur*.75:0);pow(PW[F.spSt||F.st]||"يا ساتر!",above(F),t+(fl?.3:.04),{big:1,F});if((F.spSt||F.st)==="exploded"){const q=fdim(F);D3.boomT=t;D3.boomAt.copy(aimPt(F));D3.boomS=Math.min(1,.3+Math.max(q.hw,q.h*.5)*.35)}
   const kick=natFx(F,t);aliveFx(F);
   objs.forEach(I=>{if(I.fam==="person"&&I!==F&&!I.tgt&&!I.flee)I.lookA=Math.atan2(F.base.x-I.base.x,F.base.z-I.base.z)});D3.flash=kick[0];D3.shake=kick[1]}
  else{D3.flash=1;D3.shake=1}
  D3.mkT=t+.12;D3.cl=null;D3.st0=null;D3.heat=Math.max(D3.heat,1.9);D3.heatT=1;D3.rollT=t}
 /* ---- what KIND of disaster it is: the burst, the flash and what keeps going afterwards all follow it ---- */
 const ELK=/^(chandelier|lamp|bulb|fuse_box|lamp_post|tv|ac|screen|monitor|laptop|phone|camera|mic|dj_booth|cashier|escalator|elevator|drill|clock|keyboard|printer|atm|speaker|fan|traffic_light|cable|toaster|oven|fridge|water_cooler)$/;
 function natOf(F){if(!F)return"pop";const st=F.spSt||F.st,k=F.k,fs=(F.o.fx||[]).join(" ");
  if(k==="fireworks")return"fireworks";if(/^(burning|exploded)$/.test(st))return"fire";
  if(/electric/.test(fs)||/كهرب|التيار|الشاحن|بطاري/.test(SCT)&&ELK.test(k))return"power";
  if(/^(leaking|flooded|spill)$/.test(st)||LQ&&/انسكب|انكب|يقطر|غرق|فار |فار$|ماطر|المطر|انسدت|يطرطش|طرطش/.test(SCT))return"liquid";
  if(st==="off"&&ELK.test(k))return"power";if(/^(smoking|hot)$/.test(st))return"heat";
  if(st==="stuck"&&(F.fam==="vehicle"||F.ctx&&F.ctx.soft))return"sand";if(st==="flat")return"pop";
  if(/^(broken|fallen|torn)$/.test(st))return"break";if(/^(flying|floating)$/.test(st))return"wind";
  if(st==="ringing"||/notes/.test(fs))return"noise";if(st==="frozen")return"cold";if(st==="melted")return"melt";
  if(/smell/.test(fs)||st==="dirty")return"smell";if(/^(jammed|stuck)$/.test(st))return"jam";
  if(/^(moving|run|spinning|shaking)$/.test(st))return"motion";if(st==="empty")return"empty";if(F.fam==="person")return"person";return"pop"}
 const lite=c=>{const C=new T.Color(c),h={};C.getHSL(h);if(h.l<.45)C.setHSL(h.h,h.s,.45+h.l*.25);return C.getHex()};   // flying bits never read as black blobs
 // the moment it happens: a splash for a spill, a zap for a short circuit, a flare for a fire, a sand cloud for a stuck car...
 // returns [flash, shake]: a splash is not an explosion
 function natFx(F,t){const N=natOf(F),fp=fctr(F,V()),d=fdim(F),y0=F.up?fp.y:0,top=fp.y+Math.max(d.by+.25,d.h*.85),mid=Math.min(fp.y+d.cy,3.6),fz=fp.z+d.hd*.45,sz=Math.max(.8,Math.min(2,d.hw*.8)),
   E=(k,x,y,z,o)=>fx.emit(k,null,[x,y,z],Object.assign({t0:t},o));
  const wet=objs.find(I=>I!==F&&I.fam!=="person"&&/^(spill|leaking|flooded)$/.test(I.spSt||I.st)&&Math.hypot(I.base.x-F.base.x,I.base.z-F.base.z)<2.6);
  switch(N){
   case"liquid":{const lc=/^(spill|leaking|flooded)$/.test(F.spSt||F.st)?F.liq:(wet&&wet.liq)||LQ||F.liq||0x6fc3ff,hot=/^(hot|burning)$/.test(F.spSt||F.st);
    E("splash1",fp.x,F.up?top-.15:.05,fz,{col:lc,s:Math.min(1.5,Math.max(.8,d.hw*.7))});E("shock",fp.x,y0+.02,fp.z,{col:lc,s:sz*.9});
    if(wet){const w=fctr(wet,V());E("splash1",w.x,wet.up?w.y+.1:.05,w.z+.2,{col:wet.liq,s:.8,t0:t+.08})}
    if(F.elec)E("zap1",fp.x,mid,fz,{s:1.1,t0:t+.18});
    if(hot)E("puff1",fp.x,top,fp.z,{col:0xf2f4f8,s:.8,bits:0,d:2});return[.45,.55]}
   case"fire":E("flare",fp.x,top-.35,fz,{s:sz*.85});E("spark1",fp.x,mid,fz,{col:0xff8a2a,s:1.3});E("shock",fp.x,y0,fp.z,{col:0xff8a2a,s:sz});E("puff1",fp.x,top+.3,fp.z,{col:0x55555c,s:.9,bits:0,d:2.2,t0:t+.15});return[1,1]
   case"fireworks":{E("flare",fp.x,top-.2,fz,{s:1});E("spark1",fp.x,top,fz,{col:0xff4b5c,s:1.5});E("spark1",fp.x,top,fz,{col:0x7ff0ff,s:1.2,t0:t+.12});E("shock",fp.x,y0,fp.z,{col:0xffd23a,s:1.4});
    const fw=fx.emit("fireworks",null,[fp.x,top-1.6,fp.z-.6],{s:.75});at(t+4.5,()=>{fw.on=false;fw.done=1});return[1,.9]}
   case"power":E("zap1",fp.x,mid,fz,{s:1.25});E("spark1",fp.x,mid,fz,{col:0xbfe8ff,s:1});E("shock",fp.x,y0,fp.z,{col:0x7fd0ff,s:sz*.8});if(F.up||d.by>1)E("zap1",fp.x,top,fp.z,{s:.8,t0:t+.35});return[.9,.6]
   case"heat":E("puff1",fp.x,top,fp.z,{col:(F.spSt||F.st)==="smoking"?0x8a8a92:0xf2f4f8,s:.95,bits:0,d:2});E("spark1",fp.x,top,fz,{col:0xff8a2a,s:.75});E("shock",fp.x,y0,fp.z,{col:0xff8a2a,s:sz*.7});return[.55,.5]
   case"sand":{const sd=env?env.sand:0xd2b07a,s0=F.o.s||1;E("puff1",fp.x-F.wx*s0*.32,.05,fp.z+.5,{col:sd,s:1.05,d:1.7});E("puff1",fp.x+F.wx*s0*.3,.05,fp.z+.5,{col:sd,s:.8,d:1.7,t0:t+.12});E("shock",fp.x,0,fp.z,{col:sd,s:sz*1.2});return[.3,1]}
   case"break":E("shock",fp.x,y0,fp.z,{col:0xffffff,s:sz});E("debris",fp.x,mid,fp.z,{col:lite(F.R.c||0x9a9fa8),s:.9});E("puff1",fp.x,y0+.1,fp.z,{col:0xd8cdb8,s:1,bits:0});E("spark1",fp.x,mid,fz,{col:0xffffff,s:.8});return[.8,1]
   case"pop":E("wave1",fp.x,mid,fz,{col:0xffffff,s:1.1});E("puff1",fp.x,y0+.2,fp.z+.3,{col:0x9a9aa2,s:.9,bits:0});E("debris",fp.x,mid,fp.z,{col:lite(F.R.c||0x9a9fa8),s:.6});E("shock",fp.x,y0,fp.z,{col:0xffffff,s:sz});return[.8,.9]
   case"wind":E("puff1",fp.x,y0+.2,fp.z,{col:0xe8e4d8,s:1.3,bits:0,d:1.4});E("shock",fp.x,y0,fp.z,{col:0xffffff,s:sz});E("sparkle",fp.x,mid,fz,{s:1,cols:[0xffffff,0xe8f8ff]});return[.4,.5]
   case"noise":E("wave1",fp.x,mid,fz,{col:0xffe14d,s:1.2});E("wave1",fp.x,mid,fz,{col:0xffffff,s:.8,t0:t+.3});E("spark1",fp.x,mid,fz,{col:0xffe14d,s:.7});return[.35,.7]
   case"cold":E("sparkle",fp.x,mid-.4,fz,{s:1.4,cols:[0xffffff,0xbfe8ff,0x7fd0ff]});E("puff1",fp.x,y0+.2,fp.z,{col:0xeaf6ff,s:1,bits:0});return[.5,.4]
   case"melt":E("puff1",fp.x,y0+.2,fp.z,{col:0xf2f4f8,s:1,bits:0});E("splash1",fp.x,.05,fz,{col:lite(F.R.c||0x8a8f98),s:.7});return[.4,.5]
   case"smell":E("puff1",fp.x,top-.3,fp.z,{col:0x9fd060,s:1.1,bits:0,d:2.2});E("wave1",fp.x,mid,fz,{col:0x8fc93a,s:.9});return[.3,.4]
   case"jam":E("spark1",fp.x,mid,fz,{col:0xffe14d,s:1});E("puff1",fp.x,top,fp.z,{col:0x77777f,s:.7,bits:0});E("shock",fp.x,y0,fp.z,{col:0xffffff,s:sz*.8});if(F.elec)E("zap1",fp.x,mid,fz,{s:.8});return[.6,.8]
   case"motion":E("puff1",fp.x,.05,fp.z+.3,{col:0xd8cdb8,s:1.1});E("shock",fp.x,0,fp.z,{col:0xffffff,s:sz});return[.4,.8]
   case"empty":E("puff1",fp.x,top,fp.z,{col:0xe6dcc8,s:.6,bits:0});E("wave1",fp.x,mid,fz,{col:0xb0b0c0,s:.8});return[.3,.4]
   case"person":E("wave1",fp.x,Math.min(2.2,mid+.6),fz,{col:0xff8a2a,s:1});E("spark1",fp.x,mid+.4,fz,{col:0xffffff,s:.7});return[.4,.5]}
  E("shock",fp.x,y0,fp.z,{col:0xffffff,s:sz});E("spark1",fp.x,mid,fz,{col:stCol(F),s:1.1});E("burst",fp.x,Math.max(0,mid-.6),fp.z,{col:0xe6dcc8,s:Math.min(2,Math.max(.9,d.hw*.7))});return[1,1]}
 // ... and what keeps going until somebody fixes it (it grows and shrinks with the plan like the state's own effects)
 function aliveFx(F){if(!F||F.fam==="person"||F.fam==="animal"||F.emit.some(e=>e&&e.alive))return;const N=natOf(F),s0=F.o.s||1,h=F.h*s0,A=(k,o,op)=>{const e=fx.emit(k,F.g,o,op);e.alive=1;F.emit.push(e)};
  if(N==="liquid"){if(F.elec&&!/^(broken)$/.test(F.st))A("electric",[0,h*.6,.2],{s:.55});
   if(F.up&&!/^(spill|leaking|flooded)$/.test(F.st)&&F.base.y>.4){const d=fdim(F),w=objs.find(I=>I!==F&&/^(spill|leaking|flooded)$/.test(I.st)&&Math.hypot(I.base.x-F.base.x,I.base.z-F.base.z)<2.6);A("drip",[Math.min(d.hw,.6),0,Math.min(d.hd+.15,.7)],{col:(w&&w.liq)||LQ||0x6fc3ff,h:F.base.y,spread:.2,s:.8})}}
  else if(N==="fireworks")A("sparks",[0,h*.9,0],{s:1.1});
  else if(N==="power"&&/^(off|broken)$/.test(F.st)&&!/^(chandelier|lamp|lamp_post|bulb)$/.test(F.k))A("electric",[0,h*.55,.2],{s:.5});
  else if(N==="sand")A("dust",[-F.wx*s0*.36,.05,.55],{col:env?env.sand:0xd2b07a,s:1.35});}   // flames/smoke/water flare up, then settle
 /* ---- result: every object changes state physically ---- */
 function resolve(ok){const F=focusObj();objs.forEach((I,n)=>{const st=I.st,map=ok?RESOLVE.ok:RESOLVE.bad;let nx;
   if(I.fam==="person"){nx=I.by?(ok?(n%2?"clap":"laugh"):(n%2?"film":"laugh")):(map[st]||(ok?"laugh":"panic"))}
   else if(I.fam==="animal"){nx=ok?(st==="angry"||st==="run"?"sit":st):(st==="sleep"?"run":"angry")}
   else{nx=map[st]||st;if(!ok&&st==="idle"&&I!==F)nx="idle";if(ok&&I.st==="exploded")nx="exploded"}
   if(I.fam==="person"&&I!==F&&!I.core){if(ok){I.lookA=Math.atan2(hp.x-(DX+I.base.x),hp.z-I.base.z);I.tgt=null;I.flee=null;if(!I.seat&&!I.up){at(S.t+.25+n*.09,()=>{I.hop=S.t});at(S.t+.85+n*.09,()=>{I.hop=S.t})}}}
   if(ok&&I.onP){const P=I.onP,w=(P.ex?P.ex.hw:.6)+.8,others=objs.filter(J=>J!==I&&J.fam==="person").map(J=>[J.base.x+(J.asT||0),J.base.z]).concat([[hp.x-DX,hp.z]]);let best=null,bs=-1;[[w,.45],[-w,.45],[w+.75,.2],[-w-.75,.2],[w+.3,-.6],[-w-.3,-.6]].forEach(([dx,dz])=>{const x=Math.max(-5.4,Math.min(5.4,P.base.x+dx)),z=Math.min(3,P.base.z+dz),m=Math.min(...others.map(([ox,oz])=>Math.hypot(ox-x,(oz-z)*.8)));if(m>bs+.05){bs=m;best=[x,z]}});I.stepOff={t0:S.t+.15,x0:I.base.x,y0:I.g.position.y,z0:I.base.z,x1:best[0],z1:best[1]};I.onP=null}
   if(nx===st)return;if(I.fam==="person"||I.fam==="animal"){I.t0=S.t;I.set(nx);return}
   const t0=S.t+(I===F?0:.18+(n%4)*.1);morph(I,nx,t0,ok?(I===F?1.1:.7):.5);at(t0,tt=>fx.emit("burst",I.g,[0,.2,0],{t0:tt,col:ok?0xe8f4ff:0x6e6e76,s:Math.min(2,Math.max(.8,I.w*.35))}))})
  // a failed fix makes it WORSE: the fire jumps to the next thing, people scatter
  if(!ok&&F){const bad=/^(burning|exploded|hot)$/.test(F.st);F.g.getWorldPosition(TV5);const d=fdim(F);makeRoom(aimPt(F),d.hw+1.6,F,S.t+.1);
   if(bad){let nb=null,bd=4.2;objs.forEach(I=>{if(I===F||I.fam==="person"||I.fam==="animal"||I.up||/^(burning|exploded)$/.test(I.st))return;I.g.getWorldPosition(TV6);const q=Math.hypot(TV6.x-TV5.x,TV6.z-TV5.z);if(q<bd){bd=q;nb=I}});
    if(nb)at(S.t+.8,tt=>{morph(nb,"burning",tt,.6);nb.g.getWorldPosition(TV6);pow("ولّعت!",TV6.clone().setY(Math.min(4,nb.h*(nb.o.s||1)+1)),tt,{bg:"#ff8a2a",col:"#fff"})})}}}
 /* ======== DIRECTOR: every step of the plan is acted out ON the problem object ========
    enter: the items fly out of the bag and hover by the hero · aim/launch: wind-up, a real throw arc, impact · move_to: he runs over
    attach: he presses it onto the object (it stays stuck) · pull: a rope, he leans back and drags · spray: a stream that shrinks the fire/puddle
    spin: whirling wind · then the problem visibly shrinks after every step (or grows, when the plan is going to fail) */
 const TL=plan.timeline||[],OUT=plan.outcome||"",GOOD=OUT==="saved"||OUT==="absurd_win",ACTS={launch:1,jump:1,attach:1,pull:1,spray:1,spin:1};
 const isBF=s=>!!s&&s.type==="launch"&&s.x<330;   // backfire: the item comes back at the hero
 const NA=Math.max(1,TL.filter(s=>ACTS[s.type]&&!isBF(s)).length);
 /* every item is judged on its own as it lands: the right one shrinks the problem (✓), a useless one does nothing (✗), a wrong one
    makes it worse (💥) — so the scene shows WHICH of your items worked, not only how the round ended */
 const FIT=id=>{if(!id||!sc||/^k\d/.test(id))return"k";try{return fits(sc,id)?"g":(sc.bad||[]).includes(id)?"b":"n"}catch(e){return"k"}};
 const NG=Math.max(1,TL.filter(s=>ACTS[s.type]&&!isBF(s)&&FIT(s.prop)==="g").length);
 const dHeat=id=>{const f=FIT(id);return GOOD?(f==="g"?-.62/NG:f==="b"?.12:-.1):(f==="g"?-.2:f==="b"?.38:.5/NA)};
 const stick=id=>{const f=FIT(id);return f==="g"||(f==="k"&&GOOD)};
 const nextHeat=id=>Math.max(.12,Math.min(2.2,D3.hv+dHeat(id)));
 const D3={i:-1,hand:null,acts:0,hv:1,heat:1,heatT:1,mv:null,dir:0,pose:null,poseU:0,idle:null,flash:0,shake:0,punch:0,mkT:opt.intro?1e9:0,mkOut:1e9,cap:null,capT:0,rope:null,jet:null,wind:null,cont:null,drag:0,dg:null,boomT:-9,boomAt:V(),resT:-9,rollT:-9,arc:null};
 const IT={};let slotN=0;
 const slotPos=(i,t,out)=>out.set(H0.x-1.7+i*1.2,4.15+(i%2)*.32+Math.sin(t*2.2+i)*.12,H0.z-.9);
 const handPos=out=>{hero.g.updateWorldMatrix(true,true);hero.R.hand.getWorldPosition(out);return out.set(out.x+.06,out.y+.3,out.z+.22)};
 const aimPt=F=>{const fw=fctr(F,V()),d=fdim(F);return fw.set(fw.x-d.hw*.25,Math.min(fw.y+d.cy,3.6),fw.z+d.hd*.5)};
 const hitPt=(F,ai,kind)=>{const fw=fctr(F,V()),d=fdim(F),j=((ai%3)-1);
  if(kind==="top")return fw.set(fw.x+j*Math.min(.5,d.hw*.4),Math.min(fw.y+d.h,3.8)+.25,fw.z);
  if(kind==="side")return fw.set(fw.x-d.hw-.05,fw.y+Math.min(Math.max(d.by+.3,d.cy*.85),2.2),fw.z+d.hd*.3);
  return fw.set(fw.x-d.hw*.25+j*Math.min(.5,d.hw*.45),Math.min(fw.y+d.cy+.1,3.4)+((ai>>1)%2)*.3,fw.z+d.hd+.12)};
 // where the hero stands to do it: left of the object, a step in front, never inside another person or object
 const spotFor=(ty,F)=>{const d=fdim(F),fw=fctr(F,V()),gap={attach:.75,pull:1.15,spray:2.3,spin:2.4,launch:3.6,jump:3.6}[ty]||2,x0=Math.max(-6,fw.x-(F.ex&&/^(flying|floating)$/.test(F.st)?Math.max(d.hw,F.ex.hw):d.hw)-gap-(F.anim&&F.anim.move?Math.max(0,1.45+F.model.position.x):0)),z0=Math.min(3.2,Math.max(-1.2,fw.z+Math.min(.6,d.hd*.3+.2)));
  const still=I=>I.fam==="person"&&(I.up||I.seat||I.onP||I.core&&/^(sit|sleep|faint|cry|hide)$/.test(I.st||"")),clear=(x,z)=>objs.every(I=>{if(still(I)&&I!==F){I.g.getWorldPosition(TV6);const lie=/^(sleep|faint)$/.test(I.st||"");return Math.hypot(TV6.x-x,(TV6.z+(lie?0:.3)-z)*1.15)>=(lie?1.6:1.6)}if(I===F||I.fam==="person"||I.up)return true;if(I.ex&&I.ex.h>=.22)return!inBox(x,z,I,.48);I.g.getWorldPosition(TV6);const r=Math.max(.5,I.w*(I.o.s||1)*.45);return Math.hypot(TV6.x-x,(TV6.z-z)*1.3)>=r+.45});
  for(const [dx,dz] of [[0,0],[-.6,0],[0,.55],[-.6,.55],[-1.2,0],[0,1.1],[-1.2,.9],[.4,1.3],[-1.8,.4],[0,1.7],[-.8,1.8],[.5,2.1]])if(clear(x0+dx,z0+dz))return V().set(Math.max(-6.2,x0+dx),0,Math.min(3.7,z0+dz));
  return V().set(x0,0,Math.min(3.7,z0+1.4))};
 // bystanders make way: whoever stands where the hero acts (or in front of the spot that gets hit) steps sideways out of the shot
 // a person stepping aside never walks INTO a table, a sofa or a car: the step goes on past it (or the other way)
 function furn(){return objs.filter(O=>O.ex&&!O.up&&O.fam!=="person"&&O.fam!=="animal"&&O.ex.h>=.22&&Math.max(O.ex.hw,O.ex.hd)>=.2)}
 function clearX(I,x,sg){const L=furn();for(let k=0;k<6;k++){const O=L.find(O=>O!==I&&Math.abs(x-O.base.x)<O.ex.hw+.42&&I.base.z-O.base.z>-(O.ex.hd+.4)&&I.base.z-O.base.z<O.ex.hd+.55);if(!O)return x;x=O.base.x+sg*(O.ex.hw+.5)}return x}
 // a sideways step (to clear the lens or the problem) never ends inside a table, a sofa or a parked car
 const XB=new T.Vector3();function freeX(I,x){return!furn().some(O=>{if(O===I.onP||O===I.seat||O===I.onS||!O.g.visible)return false;O.g.getWorldPosition(XB);return Math.abs(DX+x-XB.x)<O.ex.hw+.38&&Math.abs(I.base.z-XB.z)<O.ex.hd+.32})}
 // whoever storms toward something stops short of anyone standing in the way (worked out once: the queue does not walk through itself)
 function walkCap(I,tp,f){if(I.fmax==null){let g=f;const blk=q=>objs.some(J=>J!==I&&J.fam==="person"&&J.g.visible&&Math.hypot(J.base.x+(J.asT||0)-(I.base.x+(tp.x-I.base.x)*q),J.base.z-(I.base.z+(tp.z-I.base.z)*q))<.95);
  for(let q=.05;q<=g+1e-6;q+=.05)if(blk(q)){g=Math.max(0,q-.08);break}I.fmax=g}return Math.min(f,I.fmax)}
 function freeP(I,x){return freeX(I,x)&&!objs.some(J=>J!==I&&J.fam==="person"&&J.g.visible&&!J.up&&Math.hypot(J.base.x+(J.asT||0)-x,(J.base.z-I.base.z)*1.4)<.9)}   // ... nor into the man next to him
 function makeRoom(pt,r,F,hop){objs.forEach(I=>{if(I===F||I.fam!=="person"||I.up||I.core||I.seat)return;I.g.getWorldPosition(TV6);const dx=TV6.x-pt.x,dz=TV6.z-pt.z;if(Math.abs(dx)>=r||dz<-1.2||dz>2.6)return;
  const fx0=fctr(F,TV5).x,away=Math.abs(TV6.x-fx0)>.3?Math.sign(TV6.x-fx0):(dx>=0?1:-1);let sg=away,need=sg*((sg===(dx>=0?1:-1)?r-Math.abs(dx):r+Math.abs(dx))+.3);
  let wx=DX+I.base.x+(I.asT||0)+need;if(wx>8.4||wx<-5.6){sg=-sg;need=sg*((sg===(dx>=0?1:-1)?r-Math.abs(dx):r+Math.abs(dx))+.3)}
  const lx=clearX(I,I.base.x+(I.asT||0)+need,sg);wx=DX+lx;if(wx<=8.6&&wx>=-5.8)need=lx-I.base.x-(I.asT||0);I.asT=(I.asT||0)+need;if(hop)I.hop=hop});spreadPeople()}
 // a story person (coughing, phoning, shouting) may stay next to a small thing on the floor, but never right in front of it: one sidestep to its edge
 function clearFront(F,hop){const d=fdim(F),q=fctr(F,V());if(q.y+d.by>.9)return;let mv=0;
  objs.forEach(I=>{if(I===F||I.fam!=="person"||!I.core||I.up||I.seat||I.by||/^(sit|sleep|faint)$/.test(I.st||""))return;I.g.getWorldPosition(TV6);TV6.x+=(I.asT||0)-(I.as||0);
   const dx=TV6.x-q.x,dz=TV6.z-q.z;if(dz<d.hd+.45||dz>3.4||Math.abs(dx)>=d.hw+.62)return;
   let sg=dx>=0?1:-1,need=sg*(d.hw+.85)-dx;if(DX+I.base.x+(I.asT||0)+need>8.1){sg=-1;need=-(d.hw+.85)-dx}
   const lx=clearX(I,I.base.x+(I.asT||0)+need,sg);I.asT=lx-I.base.x;if(hop)I.hop=hop;mv=1});if(mv)spreadPeople()}
 // after anyone steps aside: two people never end up on the same spot (they used to merge into one body); the pinned ones stay, the others share the step
 function spreadPeople(){const P=objs.filter(I=>I.fam==="person"&&!I.up&&!I.seat),X=I=>I.base.x+(I.asT||0);
  for(let it=0;it<16;it++){let mv=0;for(let a=0;a<P.length;a++)for(let b=a+1;b<P.length;b++){const A=P[a],B=P[b];if(Math.abs(A.base.z-B.base.z)>=2.5)continue;const lie=I=>/^(sleep|faint)$/.test(I.st||"")?1.05:.8,d=X(B)-X(A),need=lie(A)+lie(B)+Math.abs(A.base.z-B.base.z)*.45-Math.abs(d);if(need<=.01)continue;
    const sg=d>=0?1:-1;let ma=A.core?0:1,mb=B.core?0:1;if(!ma&&!mb)ma=mb=1;
    const wa=DX+X(A)-sg*need,wb=DX+X(B)+sg*need;if(wa<-5.8||wa>8.1)ma=0;if(wb<-5.8||wb>8.1)mb=0;if(!ma&&!mb){if(wa>=-5.8&&wa<=8.1)ma=1;else mb=1}
    if(ma&&!freeX(A,X(A)-sg*need/(ma+mb)))ma=0;if(mb&&!freeX(B,X(B)+sg*need/(ma+mb||1)))mb=0;if(!ma&&!mb)continue;   // nobody is shoved into a table to make room
    const st=need/(ma+mb);if(ma)A.asT=(A.asT||0)-sg*st;if(mb)B.asT=(B.asT||0)+sg*st;mv=1}if(!mv)break}}
 const flyTo=(o,from,toF,t0,dur,arc,then,to,land)=>{o.st="fly";o.from=from;o.toF=toF||null;o.to=to||null;o.t0=t0;o.dur=Math.max(.05,dur);o.arc=arc||0;o.then=then;o.land=land||null;o.fromF=null;o.spin=o.spin||0};
 // the hero walks AROUND a table/sofa in the way (through a point in front of it), never through it
 const inBox=(x,z,O,m)=>{O.g.getWorldPosition(TV6);return Math.abs(x-TV6.x)<O.ex.hw+m&&Math.abs(z-TV6.z)<O.ex.hd+m};
 const moveHero=(to,t0,dur)=>{const from=hp.clone();let via=null;
  for(const O of furn()){let hit=0;for(let k=1;k<14;k++){const u=k/14;if(inBox(from.x+(to.x-from.x)*u,from.z+(to.z-from.z)*u,O,.38)){hit=1;break}}
   if(hit&&!inBox(to.x,to.z,O,.3)){O.g.getWorldPosition(TV6);via=new T.Vector3(TV6.x,0,Math.min(3.9,TV6.z+O.ex.hd+.8));break}}
  D3.mv={from,to:to.clone(),via,t0,dur:Math.max(.2,dur*(via?1.2:1))}};
 function take(id,t,dur){const o=IT[id],g=props[id];if(!o||!g||o.st==="hand"||(o.st==="fly"&&o.then==="hand"))return;
  if(D3.hand&&D3.hand!==id&&IT[D3.hand]&&IT[D3.hand].st==="hand"){const h=IT[D3.hand];flyTo(h,props[D3.hand].position.clone(),null,t,.3,.4,"slot",slotPos(h.slot,t,V()));h.spin=0}
  flyTo(o,g.position.clone(),()=>handPos(TV2),t,Math.max(.12,dur),.5,"hand");o.spin=0;D3.hand=id}
 const AR=n=>String(n).replace(/\d/g,d=>"٠١٢٣٤٥٦٧٨٩"[d]),VERB={launch:"يرمي ",jump:"ينطّط ",attach:"يلزّق ",pull:"يسحب بـ",spray:"يرش بـ",spin:"يدوّر "};
 /* the action the plan said (LEX.byK, carried on the step as v): its caption, pop word, pose and its own effect on the problem */
 const VK={},vb=id=>{const k=VK[id];return k&&typeof LEX!=="undefined"&&LEX.byK[k]||null};
 const DIRECT=new Set("throw kick roll insert hang give put lift remove open bury climb pour squeeze fill spin switch unplug shake jump shoot".split(" "));
 const vcap=a=>a?a.l.replace(/^ت/,"ي")+(DIRECT.has(a.k)?" ":" بـ"):"";
 const vword=(a,n)=>a?a.w[(n+D3.acts)%a.w.length]:null;
 function vfx(k,at,t){if(!k||!at)return;const E=(n,o,dy)=>fx.emit(n,null,[at.x,at.y+(dy||0),at.z],Object.assign({t0:t},o)),tmp=(n,o,dur,dy)=>{const f=E(n,o,dy);if(f)(D3.tmp=D3.tmp||[]).push([f,t+dur])};
  switch(k){
   case"hit":E("shock",{col:0xffe14d,s:.9});E("spark1",{col:0xffffff,s:.8});D3.shake=Math.max(D3.shake,1);break;
   case"kick":E("puff1",{col:env?env.sand:0xd2b07a,s:.9},-.6);E("shock",{col:0xffffff,s:.7},-.3);break;
   case"smash":E("debris",{col:0x8a8a96,s:1.1});E("spark1",{col:0xffd23a,s:1});D3.shake=Math.max(D3.shake,1.1);break;
   case"shoot":E("flare",{col:0xff8a2a,s:.8});E("spark1",{col:0xffe14d,s:1.1});break;
   case"roll":E("puff1",{col:0xd8cdb8,s:.8,bits:0},-.7);break;
   case"tie":case"wrap":E("wave1",{col:0xd8cdb8,s:.8});E("sparkle",{s:.6,cols:[0xd8cdb8,0xffffff]});break;
   case"cover":E("puff1",{col:0xd8d2c4,s:1.1,bits:0});break;
   case"plug":case"close":E("shock",{col:0x3a86ff,s:.6});E("wave1",{col:0xbfe8ff,s:.6});break;
   case"insert":case"put":E("wave1",{col:0xffffff,s:.5});E("sparkle",{s:.6});break;
   case"repair":case"hammer":for(let q=0;q<3;q++){fx.emit("spark1",null,[at.x,at.y,at.z],{t0:t+q*.18,col:0xfff3a0,s:.7})}E("wave1",{col:0xffffff,s:.6});D3.shake=Math.max(D3.shake,.6);break;
   case"hold":case"hang":E("wave1",{col:0xffe14d,s:.6});break;
   case"bury":case"dig":case"sweep":E("puff1",{col:env?env.sand:0xd2b07a,s:1.2},-.5);E("debris",{col:0xb08a5a,s:.6},-.4);break;
   case"give":E("sparkle",{s:.9,cols:[0xff8ad8,0xffffff,0xffe14d]});break;
   case"push":case"lift":case"remove":case"open":E("puff1",{col:0xe8f2f8,s:.7,bits:0},-.5);E("shock",{col:0xffffff,s:.5},-.2);break;
   case"run":case"jump":case"climb":E("puff1",{col:env?env.sand:0xd2b07a,s:.8},-1);break;
   case"dance":tmp("confetti",{s:.55},1.6,-1);E("sparkle",{s:1,cols:[0xff8ad8,0x7ff0ff,0xffe14d]});break;
   case"hide":E("puff1",{col:0xb8b0c8,s:1,bits:0});break;
   case"scare":case"shout":case"call":for(let q=0;q<3;q++)fx.emit("wave1",null,[at.x,at.y,at.z],{t0:t+q*.16,col:k==="call"?0x7ff0ff:0xffe14d,s:.5+q*.25});break;
   case"sing":tmp("notes",{s:1.2},1.8,.3);for(let q=0;q<2;q++)fx.emit("wave1",null,[at.x,at.y,at.z],{t0:t+q*.2,col:0xff8ad8,s:.6+q*.3});break;
   case"pray":E("sparkle",{s:1.4,cols:[0xffe14d,0xffffff,0xfff3a0]});E("flare",{col:0xffe14d,s:.6},.6);break;
   case"pour":case"fill":E("splash1",{col:0x6fc3ff,s:1.1});break;
   case"paint":E("splash1",{col:[0xff4b5c,0x3a86ff,0x3ddc84,0xffd23a][(D3.acts+at.x*7|0)&3],s:1});break;
   case"squeeze":E("splash1",{col:0xffe14d,s:.8});break;
   case"wash":tmp("bubbles",{s:1},1.6);E("splash1",{col:0xbfe8ff,s:.8});break;
   case"dry":E("fling",{col:0x6fc3ff,s:.8});E("sparkle",{s:.7,cols:[0xffffff,0xbfe8ff]});break;
   case"cool":E("sparkle",{s:1.2,cols:[0xffffff,0xbfe8ff,0x7fd0ff]});E("puff1",{col:0xe8f8ff,s:.8,bits:0});break;
   case"blow":case"suck":E("puff1",{col:0xe8f2f8,s:1.1,bits:0,d:1.2});E("wave1",{col:0xffffff,s:.7});break;
   case"extinguish":E("puff1",{col:0xf4f4f4,s:1.3,bits:0,d:1.6});break;
   case"switch":D3.flash=Math.max(D3.flash||0,.6);E("sparkle",{s:1.2,cols:[0xfff3a0,0xffffff]});E("flare",{col:0xfff3a0,s:.6});break;
   case"unplug":E("zap1",{col:0x7ff0ff,s:.9});break;
   case"heat":E("flare",{col:0xff8a2a,s:.9});break;
   case"cut":E("spark1",{col:0xffffff,s:.8});E("debris",{col:0xd8d2c4,s:.5});break;
   case"mix":case"spin":case"shake":E("wave1",{col:0x7ff0ff,s:.7});E("sparkle",{s:.6});break}}
 const nextAct=j=>{for(let k=j+1;k<TL.length;k++){const s=TL[k];if(ACTS[s.type])return s.type;if(s.type!=="aim"&&s.type!=="move_to")break}return null};
 const lab=id=>{const p=S.props[id];return p?String(p.label||"").trim():""};
  // tiny sound cues on the 3D moments (the engine already plays its own on each step's start)
 const sfx=k=>{if(opt.intro||typeof Snd==="undefined"||!Snd.on)return;try{if(k==="whoosh")Snd.beep(720,.2,"triangle",.035,-480);
  else if(k==="good"){Snd.beep(660,.07,"square",.05,200);setTimeout(()=>Snd.beep(990,.12,"triangle",.05),70)}else if(k==="bad")Snd.beep(150,.22,"sawtooth",.05,-40)}catch(e){}};
 /* what the item itself does when it lands (on top of the ✓ / ✗ / 💥 judgement): water splashes, a towel soaks the drops up,
    an extinguisher or a blanket smothers, a plank throws wood chips, a tool clangs, a fan blows the smoke away */
 const ITK=[[/طفاي|exting|رغو|foam/i,"foam"],[/ماء|موي|قارور|دلو|خرطوم|رشاش|water|bottle|bucket|hose/i,"water"],[/منشف|منديل|مناديل|قماش|اسفنج|إسفنج|خرق|ممسح|towel|tissue|sponge|cloth|mop/i,"soak"],
  [/بطاني|غطا|لحاف|سجاد|blanket|lid|cover/i,"smother"],[/رمل|تراب|sand/i,"sand"],[/مروح|منفاخ|مهفّ|مهف|fan|blow/i,"wind"],[/لزق|شريط|غرا|صمغ|tape|glue/i,"stick"],[/حبل|سلسل|سلك|rope|chain|cable/i,"rope"],
  [/لوح|خشب|plank|board|wood/i,"wood"],[/مطرق|مفتاح|مفك|عدة|عدّة|hammer|wrench|tool|screw/i,"metal"],[/ثلج|ice|cold/i,"cold"],[/جوال|كشاف|ولاع|phone|torch|light/i,"light"]];
 const itemKind=id=>{const p=S.props[id]||{},s=(p.label||"")+" "+(p.icon||"");for(const [re,k] of ITK)if(re.test(s))return k;return""};
 function itemFx(id,at,t){if(!at||!id)return;const k=itemKind(id),E=(n,o)=>fx.emit(n,null,[at.x,at.y,at.z],Object.assign({t0:t},o));
  if(k==="water")E("splash1",{col:0x6fc3ff,s:1});else if(k==="foam")E("puff1",{col:0xf4f4f4,s:1.2,bits:0,d:1.8});else if(k==="soak"){E("fling",{col:LQ||0x6fc3ff,s:.8});E("sparkle",{s:.8,cols:[0xffffff,0xbfe8ff]})}
  else if(k==="smother")E("puff1",{col:0xd8d2c4,s:1,bits:0});else if(k==="sand")E("puff1",{col:env?env.sand:0xd2b07a,s:1.1});else if(k==="wind")E("puff1",{col:0xe8f2f8,s:1,bits:0,d:1.2});
  else if(k==="stick")E("wave1",{col:0xd8d8e0,s:.6});else if(k==="rope")E("puff1",{col:0xd8cdb8,s:.7,bits:0,d:1.1});else if(k==="wood")E("debris",{col:0xc8965a,s:.7});
  else if(k==="metal"){E("spark1",{col:0xfff3a0,s:.9});E("wave1",{col:0xffffff,s:.6})}else if(k==="cold")E("sparkle",{s:1.1,cols:[0xffffff,0xbfe8ff,0x7fd0ff]});else if(k==="light")E("sparkle",{s:1,cols:[0xfff3a0,0xffffff]})}
 function actDone(t,at,id){const a0=vb(id);vfx(a0&&a0.k,at||aimPt(focusObj()),t);D3.acts++;itemFx(id,at,t);if(D3.acts>=NA&&!opt.intro)D3.slowT=t;D3.hv=nextHeat(id);D3.heatT=D3.hv;D3.mkOut=Math.min(D3.mkOut,t);const f=FIT(id),ok=f==="g"||(f==="k"&&GOOD);sfx(ok?"good":"bad");
  if(at){if(ok)fx.emit("sparkle",null,[at.x,at.y-.4,at.z],{t0:t+.08,s:f==="g"?1.15:.8,cols:f==="g"?[0x3ddc84,0xffffff,0x9dffc6]:undefined});
   else if(f==="b"){fx.emit("burst",null,[at.x,at.y-.3,at.z],{t0:t+.05,col:0xff7a1a,s:1.3});fx.emit("spark1",null,[at.x,at.y,at.z],{t0:t+.05,col:0xff4b1e,s:1.1});D3.shake=Math.max(D3.shake,.9);D3.rollT=t;D3.heat=Math.max(D3.heat,D3.hv+.25)}
   else fx.emit("burst",null,[at.x,at.y-.3,at.z],{t0:t+.05,col:0x6e6e76,s:1})}
  // the item's own little verdict, over the problem: ✓ / ✗ / 💥
  const F=focusObj();if(f!=="k"&&F){const L=f==="g"?(GOOD?["✓ زين!","✓ صح!","✓ ضبطت!"]:["✓ نص الحل!","✓ صح… بس"]):f==="b"?["زادها!","يا ساتر!","خرّبها!"]:["ما سوّى شي!","ولا فرق!","✗ ما نفع"],w=L[(D3.acts+(id||"").length)%L.length];
   pow(w,above(F,1.25),t+.32,{bg:f==="g"?"#3ddc84":f==="b"?"#ff4b5c":"#8a86a0",col:f==="g"?"#06210f":"#fff"})}
  D3.idle=ok?"cheer":"oops";D3.pose=D3.idle;D3.poseU=t+.8}
 function hit(F,t,id){const o=id&&IT[id],at=o&&o.to?o.to.clone():aimPt(F);if(F)F.sq=t;D3.punch=1;D3.shake=Math.max(D3.shake,.7);
  fx.emit("spark1",null,[at.x,at.y,at.z],{t0:t,col:GOOD?0xffe14d:0xff6a3a,s:1});fx.emit("shock",null,[at.x,Math.max(0,at.y-.2),at.z],{t0:t,col:0xffffff,s:.5});pow({g:vword(vb(id),0)||"طااخ!",b:"بوووف!",n:"بوينغ!"}[FIT(id)]||(GOOD?vword(vb(id),0)||"طااخ!":"بوينغ!"),TV.copy(at).setY(Math.min(4.2,at.y+.8)),t);actDone(t,at,id)}
 const sprayCol=id=>{const p=S.props[id]||{},s=(p.icon||"")+" "+(p.label||"");return /طفاي|exting|foam|رغو|ثلج|snow/i.test(s)?0xf4f4f4:/عطر|بخاخ|perfume|معطر/i.test(s)?0xd8b0ff:/زيت|oil|صلصة|sauce|عصير|juice/i.test(s)?0xffb02a:0x6fc3ff};
 /* ---- the hero ACTS the plan's verb (LEX: m = how, pose = his pose) instead of every item flying at the problem ----
    melee: he walks up and works on it with the item in his hand (hit, hammer, cut, wipe, press…), place: he presses the item on,
    drag: he pushes / lifts / yanks it, body: his own body does it (dance, hop, climb, pray, shout, phone, run…), kick: he kicks the item */
 const OWN=new Set(["melee","place","drag","body","kick"]),FREE=new Set(["run","hide","scare","shout","pray"]);   // FREE: done with empty hands
 const footPt=out=>{const fw=fpos(focusObj(),TV6),a=Math.atan2(fw.x-hp.x,fw.z-hp.z);return out.set(hp.x+Math.sin(a)*.6,.28,hp.z+Math.cos(a)*.6)};
 const spotOf=(av,F)=>av.m==="body"?(av.k==="hide"||av.k==="climb"?spotFor("attach",F):spotFor("spray",F)):av.m==="kick"?spotFor("pull",F):av.k==="pull"?spotFor("pull",F):spotFor("attach",F);
 function approach(av,id,t,d,F){if(D3.arc){D3.arc.on=false;D3.arc.done=1;D3.arc=null}
  if(av.m!=="kick"&&!FREE.has(av.k))take(id,t,Math.min(.35,d*.4));
  const sp=spotOf(av,F);makeRoom(sp,1.3,F);makeRoom(hitPt(F,D3.acts,"front"),1.1,F);if(hp.distanceTo(sp)>.25)moveHero(sp,t,Math.max(.3,d*.95))}
 function perform(av,st,t,d,F){const id=st.prop,o=IT[id],g=props[id];if(!o||!g)return;const k=av.k,m=av.m,base=st.type,landsLater=base==="launch"||base==="jump";
  const sp=spotOf(av,F);if(hp.distanceTo(sp)>1.1){makeRoom(sp,1.3,F);moveHero(sp,t,Math.min(.45,d*.35))}
  const held=!(m==="kick"||FREE.has(k));if(held)take(id,t,.15);
  else if(FREE.has(k)&&o.st==="hand"){flyTo(o,g.position.clone(),null,t,.3,.4,"slot",slotPos(o.slot,t,V()));o.spin=0;if(D3.hand===id)D3.hand=null}   // empty hands to pray, shout, run, hide
  D3.pose=av.pose||"reach";D3.poseU=t+d;st._perf=landsLater?1:"hold";const w=vword(av,0),hitAt=()=>aimPt(F);
  const bump=(tt,s0)=>{if(F)F.sq=tt;D3.punch=Math.max(D3.punch,s0);D3.shake=Math.max(D3.shake,s0*.8)};
  if(m==="melee"){   // the strokes land on the problem while he works
   const n={hit:2,smash:2,hammer:4,repair:3,cut:4,dig:3,sweep:3,dry:3,wash:3,shake:3,mix:3,squeeze:2,switch:1,unplug:1,heat:2}[k]||2;
   for(let q=0;q<n;q++){const tt=t+d*(n>1?.26+.6*q/(n-1):.5),c=q===n-1;LATER.push({t:tt,f:T0=>{const a=hitAt();
    if(/^(hit|smash|hammer|repair|cut)$/.test(k)){fx.emit("spark1",null,[a.x,a.y,a.z],{t0:T0,col:k==="cut"?0xffffff:0xfff3a0,s:.55+(c?.3:0)});fx.emit("shock",null,[a.x,Math.max(0,a.y-.2),a.z],{t0:T0,col:0xffffff,s:.35});bump(T0,k==="smash"||k==="hit"?.9:.5);if(k==="smash"&&c)fx.emit("debris",null,[a.x,a.y,a.z],{t0:T0,col:0x8a8a96,s:.9})}
    else if(k==="dig"||k==="sweep"){const f=footPt(V());fx.emit("puff1",null,[f.x+.3,.2,f.z],{t0:T0,col:env?env.sand:0xd2b07a,s:.7})}
    else if(k==="dry"||k==="wash"){fx.emit(k==="wash"?"splash1":"fling",null,[a.x,a.y,a.z],{t0:T0,col:0xbfe8ff,s:.5})}
    else if(k==="switch"||k==="unplug"){fx.emit(k==="switch"?"sparkle":"zap1",null,[a.x,a.y,a.z],{t0:T0,s:.9,col:0x7ff0ff,cols:[0xfff3a0,0xffffff]});if(k==="switch")D3.flash=Math.max(D3.flash,.5)}
    else{fx.emit("wave1",null,[a.x,a.y,a.z],{t0:T0,col:0xffffff,s:.4});bump(T0,.3)}
    if(q===0&&w&&!landsLater)pow(w,TV.copy(a).setY(Math.min(4.2,a.y+.8)),T0)}})}
  }else if(m==="place"){   // he holds it, then presses it onto the problem
   LATER.push({t:t+d*.55,f:T0=>{const to=hitPt(F,D3.acts,"front");flyTo(o,g.position.clone(),null,T0,d*.22,.12,"stuck",to,tt=>{bump(tt,.5);fx.emit("wave1",null,[to.x,to.y,to.z],{t0:tt,col:0xffffff,s:.45});if(w)pow(w,TV.copy(to).setY(Math.min(4.2,to.y+.8)),tt)});o.fromF=()=>handPos(TV4);o.spin=0;o.lin=0;o.F=F;if(D3.hand===id)D3.hand=null}});
  }else if(m==="drag"){   // push: it slides away; lift / open / yank: it jolts up and settles
   if(k==="push"){D3.dg={from:D3.drag,to:GOOD?D3.drag+1.3:D3.drag+.3,t0:t+d*.2,dur:d*.75,bad:!GOOD};moveHero(V().set(Math.min(7,hp.x+(GOOD?1.1:.3)),0,hp.z),t+d*.2,d*.75)}
   for(let q=0;q<2;q++)LATER.push({t:t+d*(.35+q*.35),f:T0=>{bump(T0,.45);const a=hitAt();fx.emit("puff1",null,[a.x,.25,a.z],{t0:T0,col:0xe8f2f8,s:.6,bits:0})}});
   if(w)pow(w,TV.copy(hp).setY(3.9),t+d*.25,{bg:"#7ff0ff"});
  }else if(m==="kick"){   // the item drops at his feet, then he boots it
   const f=footPt(V());flyTo(o,g.position.clone(),null,t,d*.3,.5,"ground",f.clone());o.spin=0;if(D3.hand===id)D3.hand=null;
   LATER.push({t:t+d*.5,f:T0=>{const to=hitPt(F,D3.acts,"front");sfx("whoosh");flyTo(o,footPt(V()),null,T0,d*.45,.9+hp.distanceTo(to)*.08,stick(id)?"stuck":"bounce",to);o.spin=2;o.lin=1;o.F=F;fx.emit("puff1",null,[f.x,.2,f.z],{t0:T0,col:env?env.sand:0xd2b07a,s:.6})}});
  }else{   // body
   if(k==="run"){D3.pose=null;const fw=fctr(F,V()),dm=fdim(F),a=V().set(Math.min(7.2,fw.x+dm.hw+1.4),0,Math.min(3.6,fw.z+dm.hd+1.4)),b=hp.clone();moveHero(a,t,d*.48);LATER.push({t:t+d*.5,f:T0=>moveHero(b,T0,d*.48)});
    LATER.push({t:t+d*.3,f:T0=>fx.emit("puff1",null,[hp.x,.2,hp.z],{t0:T0,col:env?env.sand:0xd2b07a,s:.6})})}
   else if(k==="scare"||k==="shout"||k==="call"||k==="sing"||k==="pray"){for(let q=0;q<3;q++)LATER.push({t:t+d*(.25+q*.22),f:T0=>{const h=handPos(V());fx.emit("wave1",null,[h.x,h.y,h.z],{t0:T0,col:k==="pray"?0xffe14d:k==="sing"?0xff8ad8:0x7ff0ff,s:.45+q*.2})}});if(k==="scare")LATER.push({t:t+d*.55,f:T0=>{bump(T0,.7);objs.forEach(I=>{if(I.fam==="person"&&I!==F)I.hop=T0})}})}
   else if(k==="dance")D3.tmp=(D3.tmp||[]).concat([[fx.emit("confetti",null,[hp.x,0,hp.z],{t0:t,s:.5}),t+d]]);
   else if(k==="hop"||k==="jump"||k==="climb")LATER.push({t:t+d*.4,f:T0=>{fx.emit("puff1",null,[hp.x,.15,hp.z],{t0:T0,col:env?env.sand:0xd2b07a,s:.6});bump(T0,.35)}});
   if(w&&!landsLater)pow(w,TV.copy(hp).setY(3.9),t+d*.3,{bg:"#ffe14d"})}}
 function beginStep(st,j,t,F){if(st.type==="act"){st._t0=t;st._j=j;if(DR&&st._act)DR.start(st._act,t);if(st._act&&st._act.cap)D3.cap={s:"«"+st._act.cap+"»",t};return}
  const ty=st.type,d=st.dur||.5,id=st.prop,g=id&&props[id],dm=fdim(F);st._t0=t;st._j=j;if(id&&st.v)VK[id]=st.v;const av=id&&vb(id);
  if(g&&!IT[id]&&ty!=="enter")IT[id]={slot:slotN++,st:"slot",spin:0,pop:t};   // a plan without an "enter" for this item: it pops into the bag row
  const own=!!(g&&av&&OWN.has(av.m)&&!isBF(st)&&(ACTS[ty]||ty==="aim"||ty==="move_to"));   // the hero acts this verb out with his own body
  if(!own&&/^(attach|pull|spray|spin)$/.test(ty)&&g){const sp=spotFor(ty,F);if(hp.distanceTo(sp)>1.3){makeRoom(sp,1.3,F);moveHero(sp,t,Math.min(.6,d*.5))}}
  if(ACTS[ty]||ty==="aim"||ty==="move_to"){const a=ty==="aim"?"launch":ty==="move_to"?nextAct(j):ty,l=lab(id);
   if(isBF(st))D3.cap={s:"ارتدّت عليه!",t};else if(a&&l&&(ty!=="launch"||!TL[j-1]||TL[j-1].type!=="aim")&&!(ACTS[ty]&&TL[j-1]&&TL[j-1].type==="move_to"))D3.cap={s:AR(Math.min(NA,D3.acts+1))+"/"+AR(NA)+"  "+(av&&FREE.has(av.k)?av.l.replace(/^ت/,"ي")+"!":(av&&(ACTS[av.t]&&av.t===a||OWN.has(av.m))?vcap(av):VERB[a])+"«"+l+"»"),t}}
  else if(ty==="enter"&&lab(id))D3.cap={s:"من الشنطة: «"+lab(id)+"»",t};
  if(own){if(ty==="aim"||ty==="move_to")approach(av,id,t,d,F);else perform(av,st,t,d,F);return}
  switch(ty){
   case"enter":{if(!g)break;const sl=slotN++,toHand=!D3.hand;const from=sl%2?V().set(-9.5,3.8,H0.z-.9):slotPos(sl,t,V()).setY(9.5);
    const o=IT[id]={slot:sl,spin:1};flyTo(o,from,toHand?()=>handPos(TV2):null,t,Math.max(.3,d*.9),sl%2?1.2:0,toHand?"hand":"slot",toHand?null:slotPos(sl,t,V()),tt=>{o.pop=tt;fx.emit("burst",null,[g.position.x,g.position.y-.6,g.position.z],{t0:tt,col:0xffffff,s:.35})});
    if(toHand)D3.hand=id;break}
   case"aim":{take(id,t,d*.4);if(D3.arc){D3.arc.on=false;D3.arc.done=1}const ht=hitPt(F,D3.acts,"front");D3.arc=fx.emit("arc",null,[0,0,0],{to:ht,h:1.3+hp.distanceTo(ht)*.12,col:stick(id)?0xffe14d:0xff8a6a,s:1});makeRoom(hitPt(F,D3.acts,"front"),1.4,F);const fw=fctr(F,V()),sx=fw.x-dm.hw-3.4;if(hp.x>sx-.2)moveHero(V().set(Math.max(-6,sx),0,Math.min(3.4,fw.z+dm.hd+1.2)),t,d*.8);D3.pose="windup";D3.poseU=t+d+.05;break}
   case"launch":{if(D3.arc){D3.arc.on=false;D3.arc.done=1;D3.arc=null}const o=IT[id];if(!o||!g)break;sfx("whoosh");const from=g.position.clone(),bf=isBF(st);let to;
    if(bf){to=V();hero.g.updateMatrixWorld(true);hero.R.head.getWorldPosition(to)}else to=hitPt(F,D3.acts,"front");
    flyTo(o,from,null,t,d,1.3+from.distanceTo(to)*.12,bf?"ground":stick(id)?"stuck":"bounce",to,bf?tt=>{pow("آآآخ!",TV.copy(to).setY(to.y+.7),tt,{bg:"#ff8a2a",col:"#fff",big:1});D3.rollT=tt;D3.shake=Math.max(D3.shake,.9)}:null);o.spin=1;o.lin=1;o.F=F;if(D3.hand===id)D3.hand=null;
    if(!bf){D3.pose="throw";D3.poseU=t+Math.min(.45,d*.7)}else{D3.pose="oops";D3.poseU=t+d}break}
   case"collide":{const pv=TL[j-1];if(pv&&(pv.type==="launch"||pv.type==="jump")&&!isBF(pv))hit(F,t,pv.prop);
    else if(GOOD&&j>=TL.length-4){const at=aimPt(F);if(F)F.sq=t;D3.punch=1;fx.emit("sparkle",null,[at.x,at.y-.5,at.z],{t0:t,s:1.5,cols:[0x3ddc84,0xffffff,0xffe14d]});fx.emit("shock",null,[at.x,0,at.z],{t0:t,col:0x3ddc84,s:1.2})}break}
   case"jump":{const o=IT[id];if(!o||!g)break;makeRoom(hitPt(F,D3.acts,"top"),1.2,F);flyTo(o,g.position.clone(),null,t,d,2.6,stick(id)?"stuck":"bounce",hitPt(F,D3.acts,"top"));o.spin=2;o.lin=1;o.F=F;if(D3.hand===id)D3.hand=null;D3.pose=av&&/^(dance|scare)$/.test(av.k)?"cheer":"point";D3.poseU=t+d;break}
   case"move_to":{take(id,t,Math.min(.35,d*.4));const sp=spotFor(nextAct(j)||"attach",F);makeRoom(sp,1.3,F);makeRoom(hitPt(F,D3.acts,"front"),1.1,F);moveHero(sp,t,d*.95);break}
   case"attach":{const o=IT[id];if(!o||!g)break;const to=hitPt(F,D3.acts,"front");flyTo(o,g.position.clone(),null,t+d*.15,d*.45,.15,"stuck",to,tt=>{actDone(tt,to,id);pow(FIT(id)==="g"||(FIT(id)==="k"&&GOOD)?vword(av,0)||"لزّق!":av&&av.k!=="tape"?"ما ضبطت!":"ما لزّق!",TV.copy(to).setY(Math.min(4.2,to.y+.8)),tt)});o.fromF=()=>handPos(TV4);o.spin=0;o.lin=0;o.F=F;if(D3.hand===id)D3.hand=null;D3.pose="reach";D3.poseU=t+d;break}
   case"pull":{const o=IT[id];if(!o||!g)break;const to=hitPt(F,D3.acts,"side");flyTo(o,g.position.clone(),null,t,d*.2,.3,"stuck",to);o.fromF=()=>handPos(TV4);o.spin=0;o.F=F;if(D3.hand===id)D3.hand=null;
    D3.rope={id,t0:t+d*.2,t1:t+d};pow(vword(av,0)||"هيييلا!",TV.copy(hp).setY(3.9),t+d*.25,{bg:"#7ff0ff"});D3.pose="pull";D3.poseU=t+d;moveHero(V().set(Math.max(-6.2,hp.x-2.1),0,hp.z),t+d*.2,d*.8);
    D3.dg={from:D3.drag,to:GOOD?Math.max(F&&F.up?-.6:-3.4,D3.drag-1.6):D3.drag-.35,t0:t+d*.2,dur:d*.8,bad:!GOOD};if(F&&F.st==="stuck"&&F.model)F.sink0=F.model.position.y;D3.cont={ty,t0:t,dur:d,h0:D3.heat,F,id};break}
   case"spray":{const o=IT[id];if(!o||!g)break;take(id,t,.15);D3.pose=av&&av.pose||"spray";D3.poseU=t+d;D3.jet=fx.emit("stream",null,[0,0,0],{to:V(),col:sprayCol(id),s:1});pow(vword(av,0)||"فششششش!",above(F,.5),t+.25,{bg:"#bfe8ff",col:"#0a3a6a"});D3.cont={ty,t0:t,dur:d,h0:D3.heat,id};break}
   case"spin":{const o=IT[id];if(!o||!g)break;take(id,t,.15);o.orbit=t+.16;D3.pose=av&&/^(dance|sing|pray)$/.test(av.k)?"cheer":av&&/^(shout|call|scare)$/.test(av.k)?"point":"spin";D3.poseU=t+d;D3.wind=fx.emit("whirl",null,[0,0,0],{to:V(),s:1});pow(vword(av,0)||"ووووووش!",above(F,.5),t+.3,{bg:"#e8f8ff",col:"#123a6a"});D3.cont={ty,t0:t,dur:d,h0:D3.heat,id};break}
   case"explode":{const atH=st.x<330,fw=fctr(F,V()),at=atH?V().set(hp.x,1.8,hp.z):V().set(fw.x,Math.min(dm.cy,2.6),fw.z);
    fx.emit("burst",null,[at.x,at.y-.3,at.z],{t0:t,col:0xff7a1a,s:1.8});fx.emit("spark1",null,[at.x,at.y,at.z],{t0:t,col:0xff4b1e,s:1.4});fx.emit("debris",null,[at.x,at.y,at.z],{t0:t,col:0x3e3e44,s:1});fx.emit("shock",null,[at.x,0,at.z],{t0:t,col:0xff8a2a,s:1.4});
    D3.boomT=t;D3.boomS=1;D3.boomAt.copy(at);D3.flash=1;D3.shake=1.3;D3.punch=1;D3.heatT=1.6;D3.rollT=t;pow("بوووووم!",TV.copy(at).setY(at.y+1),t,{big:1,bg:"#ff8a2a",col:"#fff"});if(atH){D3.pose="faint";D3.poseU=t+99}else if(F)F.sq=t;break}}}
 function endStep(st,t,F){if(!st)return;const o=st.prop&&IT[st.prop],g=st.prop&&props[st.prop];
  if(st._perf){D3.perf=null;if(st._perf==="hold"){st._perf=1;actDone(t,aimPt(F),st.prop)}if(st._run)D3.run=null;return}   // launch/jump verbs land on the collide step that follows (hit)if(st.type==="aim"&&D3.arc&&(!TL[st._j+1]||TL[st._j+1].type!=="launch")){D3.arc.on=false;D3.arc.done=1;D3.arc=null}
  if(st.type==="spray"&&D3.jet){D3.jet.on=false;D3.jet.done=1;D3.jet=null;actDone(t,aimPt(F),st.prop)}
  else if(st.type==="spin"&&D3.wind){D3.wind.on=false;D3.wind.done=1;D3.wind=null;if(o&&g){o.orbit=0;flyTo(o,g.position.clone(),null,t,.45,.9,stick(st.prop)?"stuck":"bounce",hitPt(F,D3.acts,"front"));o.spin=1;o.lin=1;o.F=F}actDone(t,null,st.prop)}
  else if(st.type==="pull"&&D3.cont&&D3.cont.ty==="pull"){D3.rope=null;if(!GOOD){D3.dg={from:D3.drag,to:0,t0:t,dur:.25};if(o&&g){flyTo(o,g.position.clone(),null,t,.5,.8,"ground",V().set(hp.x+1.2,.3,hp.z+.4));o.spin=1.4}}actDone(t,aimPt(F),st.prop)}
  if(D3.cont&&D3.cont.ty===st.type)D3.cont=null}
 function syncSteps(t,F){if(S.i===D3.i)return;const to=Math.min(S.i,TL.length);for(let j=Math.max(0,D3.i);j<=to;j++){if(j>D3.i){if(j>0)endStep(TL[j-1],t,F);if(TL[j])beginStep(TL[j],j,t,F)}}D3.i=S.i}
 function itemsUpd(t,F){Object.keys(IT).forEach(id=>{const o=IT[id],g=props[id];if(!g)return;g.visible=true;let s=.62;
   if(o.st==="fly"){const k=Math.max(0,Math.min(1,(t-o.t0)/o.dur)),e=o.lin?k:k*k*(3-2*k),a=o.fromF?o.fromF():o.from,b=o.toF?o.toF():o.to;
    g.position.lerpVectors(a,b,e);g.position.y+=Math.sin(k*Math.PI)*o.arc;g.rotation.set(o.spin*k*7,o.spin*k*5,0);s=.62+.14*Math.sin(k*Math.PI);
    if(k>=1){const th=o.then,L=o.land;o.land=null;o.lin=0;o.st=th;
     if(th==="stuck"){o.off=g.position.clone().sub(fpos(o.F,TV));o.rx=g.rotation.x*.2;o.ry=0;o.rz=.3;o.pop=t;fx.emit("shock",null,[g.position.x,g.position.y-.2,g.position.z],{t0:t,col:0xffffff,s:.35})}
     else if(th==="bounce"){flyTo(o,g.position.clone(),null,t,.55,.9,"ground",V().set(g.position.x-1-(o.slot%3)*.35,.32,Math.min(3.6,g.position.z+.8)));o.spin=1.5}
     else if(th==="ground"){o.at=g.position.clone();o.at.y=.32;o.pop=t;fx.emit("burst",null,[o.at.x,0,o.at.z],{t0:t,col:env?env.sand:0xd2b07a,s:.4})}
     else if(th==="hand"||th==="slot")o.pop=t;
     if(L)L(t)}}
   if(o.st==="hand"&&o.orbit&&t>=o.orbit)o.st="orbit";
   if(o.st==="slot"){slotPos(o.slot,t,g.position);g.rotation.set(0,Math.sin(t*1.3+o.slot)*.45,Math.sin(t*2+o.slot)*.1)}   // bobbing, always showing its face
   else if(o.st==="hand"){handPos(g.position);g.rotation.set(0,hero.g.rotation.y*.5,0);s=.72}
   else if(o.st==="orbit"){handPos(TV3);const a=t*16;g.position.set(TV3.x+Math.cos(a)*.75,TV3.y+.35,TV3.z+Math.sin(a)*.75);g.rotation.set(0,a,.5);s=.7}
   else if(o.st==="stuck"){fpos(o.F,g.position).add(o.off);g.rotation.set(o.rx||0,o.ry||0,o.rz||0);s=.66}
   else if(o.st==="ground"&&o.at){g.position.copy(o.at);g.rotation.set(0,o.slot,1.25);s=.6}
   const pk=o.pop?Math.max(0,1-(t-o.pop)/.35):0;g.scale.set(s*(1+pk*.45),s*(1-pk*.35),s*(1+pk*.45))})}
 /* ---- framing: a scratch camera tries spots and asks two questions: does everything that matters fit in the FREE part of the
    frame (the title banner sits on top, the caption and the meter at the bottom), and is anybody's back between the lens and the problem ---- */
 const FC=new T.PerspectiveCamera(34,16/9,.1,220),FV=V(),FW=V(),FL=V();
 function aim(p,l){FC.aspect=cam.aspect||16/9;FC.fov=34;FC.updateProjectionMatrix();FC.position.copy(p);FC.lookAt(l);FC.updateMatrixWorld()}
 function sbox(c,hw,y0,y1,hd){let x0=9,x1=-9,v0=9,v1=-9;for(let i=0;i<8;i++){FV.set(c.x+(i&1?hw:-hw),i&2?y1:y0,c.z+(i&4?hd:-hd)).project(FC);x0=Math.min(x0,FV.x);x1=Math.max(x1,FV.x);v0=Math.min(v0,FV.y);v1=Math.max(v1,FV.y)}return[x0,x1,v0,v1]}
 const ovl=(a,b)=>Math.max(0,Math.min(a[1],b[1])-Math.max(a[0],b[0]))*Math.max(0,Math.min(a[3],b[3])-Math.max(a[2],b[2]));
 // how much the people/things NEARER than the problem cover it (and how much they clutter the middle of the frame)
 function occl(p,l,F,hero){aim(p,l);const fq=fctr(F,V()),d=fdim(F),fd=p.distanceTo(FW.set(fq.x,fq.y+d.cy,fq.z)),fb=sbox(fq,d.hw,fq.y+d.by,fq.y+d.h,d.hd),fa=Math.max(.02,(fb[1]-fb[0])*(fb[3]-fb[2]));let sc=0;
  objs.forEach(I=>{if(I===F||!I.g.visible)return;const ip=I.g.getWorldPosition(FL);if(I.fam==="person")ip.x+=(I.asT||0)-(I.as||0);if(p.distanceTo(ip)>=fd-.45)return;
   const pe=I.fam==="person",lie=pe&&/^(sit|sleep|faint)$/.test(I.st),tall=pe?(lie?1.25:2.15):I.h*(I.o.s||1);if(tall<.3)return;
   const b=sbox(ip,pe?(lie?.7:.36):Math.max(.2,I.wx*(I.o.s||1)/2),ip.y,ip.y+tall,pe?.3:Math.max(.2,I.wz*(I.o.s||1)/2));const fr=ovl(b,[-1,1,-1,1]);sc+=ovl(b,[fb[0]-.12,fb[1]+.12,fb[2]-.1,fb[3]+.1])/fa*3+fr*.45+(fr>.5?fr-.5:0)+Math.max(0,b[3]-b[2]-1.1)*.8+(pe&&fr>.02&&b[2]<-1.04&&b[3]>-.7?.3:0)});   // a near body cut off at the waist by the frame's bottom
  if(hero){const hb=sbox(hp,.34,0,2.1,.3),ha=Math.max(.02,(hb[1]-hb[0])*(hb[3]-hb[2])),hd=p.distanceTo(FW.set(hp.x,1,hp.z));   // ... and nobody stands between the lens and the hero
   objs.forEach(I=>{if(I.fam!=="person"||!I.g.visible)return;const ip=I.g.getWorldPosition(FL);ip.x+=(I.asT||0)-(I.as||0);if(p.distanceTo(FV.set(ip.x,1,ip.z))>=hd-.45)return;const lie=/^(sit|sleep|faint)$/.test(I.st);sc+=ovl(sbox(ip,lie?.7:.36,ip.y,ip.y+(lie?1.25:2.15),.3),hb)/ha*1.8})}
  return sc}
 // the distance along `dir` from `look` at which every point sits inside the free band: x in ±mx, y in [y0,y1]; the look point is lowered/raised so the band's centre is the frame's centre
 function fitShot(P,look,dir,mx,y0,y1,dmin,dmax){const ty=Math.tan(17*Math.PI/180),yc=(y0+y1)/2,L=V();let lo=dmin,hi=dmax;
  const ok=dd=>{L.copy(look);L.y-=yc*ty*dd;aim(FW.copy(L).addScaledVector(dir,dd),L);for(const q of P){FV.copy(q).project(FC);if(FV.z>1||Math.abs(FV.x)>mx||FV.y<y0||FV.y>y1)return false}return true};
  if(!ok(hi))lo=hi;else for(let it=0;it<13;it++){const m=(lo+hi)/2;if(ok(m))hi=m;else lo=m}
  const dd=Math.max(dmin,Math.min(dmax,hi));L.copy(look);L.y-=yc*ty*dd;return{p:L.clone().addScaledVector(dir,dd),l:L.clone()}}
 const boxPts=(F,P)=>{const fq=fctr(F,V()),d=fdim(F);for(let i=0;i<8;i++)P.push(V().set(fq.x+(i&1?d.hw:-d.hw),fq.y+(i&2?d.h:d.by),fq.z+(i&4?d.hd:-d.hd)));return P};
 const ctrOf=P=>{const B=new T.Box3().setFromPoints(P),c=B.getCenter(V());c.y=Math.min(Math.max(1.2,c.y),3.4);return c};
 // intro close-up: the side and height with the clearest view of the problem; ties go to a side picked by the scenario (every player sees the same shot)
 function closeShot(F,ft,dm){const fy=fpos(F,V()).y,fcy=fy+dm.cy,sz=Math.max(dm.h-dm.by,dm.hw*1.3,dm.hd),cl=Math.min(11.5,Math.max(6.6,sz*1.55+3.7)),L=V().set(ft.x,Math.min(fcy,dm.by>1.2?4.9:3.6),ft.z),C=[];
  for(const hy of[.3,.52,.8])for(const sx of[.32,-.32,0,.6,-.6,.9,-.9])for(const ds of[1,1.22,1.45]){const r=cl*ds,p=V().set(ft.x+r*sx,Math.max(1.6,fcy*.9)+r*hy,ft.z+r);C.push({sx,hy,r,s:occl(p,L,F)+Math.abs(Math.abs(sx)-.32)*.1+(hy-.3)*.3+(ds-1)*.45})}
  C.sort((a,b)=>a.s-b.s);const ok=C.filter(c=>c.s<=C[0].s+.1);return ok[SEED%ok.length]}
 const DIR0=new T.Vector3(-.3,3.2,16.2).normalize(),DIRF=new T.Vector3(-.3,4.2,16.2).normalize(),DIRR=new T.Vector3(-.3,5.6,16.2).normalize(),DIRH=new T.Vector3(-.3,7.4,16.2).normalize();   // intro / fix / result: a little higher each time, so the people in front never cover the problem
 // the story shot: the problem and the people right around it (intro), the hero, the problem and whatever is in the air (the fix)
 function storyShot(F,live,band,az){const P=boxPts(F,[]),fq=fctr(F,V());
  if(live){P.push(V().set(hp.x-.45,0,hp.z),V().set(hp.x+.45,2.35,hp.z));if(DR)DR.shotPts(P,S.t);Object.keys(IT).forEach(id=>{const o=IT[id],g=props[id];if(g&&g.visible&&(o.st==="fly"||o.st==="hand"||o.st==="orbit"))P.push(g.position.clone())})}
  if(!live||band){const d=fdim(F);if(!live)P.push(V().set(fq.x,Math.min(fq.y+d.h+1.5,6.2),fq.z));   // the red arrow over it stays in the shot
   // the people right around it come in whole (the intro's group, the result's tableau), never cut off at the waist by the frame
   objs.forEach(I=>{if(I===F||I.fam!=="person"||I.by||!I.g.visible)return;const q=I.g.getWorldPosition(V());q.x+=(I.asT||0)-(I.as||0);if(Math.hypot(q.x-fq.x,q.z-fq.z)<Math.max(d.hw,d.hd)+(live?3.4:2.6))P.push(q.clone().set(q.x-.42,0,q.z),q.clone().set(q.x+.42,2.2,q.z))})}
  const b=band||(live?[-.52,.8]:[-.8,.58]),c=ctrOf(P);if(!live){c.x=fq.x;c.z=(c.z+fq.z)/2}   // the intro keeps the problem in the middle
  if(live||band)return fitShot(P,c,az?(band?DIRR:DIRF).clone().applyAxisAngle(UP,az):band?DIRR:DIRF,live?.8:.64,b[0],b[1],band?11:9.5,22);
  // the intro's settle shot: straight on unless somebody's back is in the way, then a quarter turn or a higher look over the heads
  let best=null,d0=10.5;for(const[a,e]of[[0,0],[.22,0],[-.22,0],[.42,0],[-.42,0],[0,1],[.3,1],[-.3,1]]){const S=fitShot(P,c,(e?DIRH:DIR0).clone().applyAxisAngle(UP,a),.64,b[0],b[1],d0,22);
   if(!a&&!e)d0=Math.max(10.5,S.p.distanceTo(S.l)*.96);   // a turned shot never comes in closer than the straight one
   S.s=occl(S.p,S.l,F)+Math.abs(a)*.32+e*.28+Math.max(0,S.p.distanceTo(S.l)-16)*.03;if(!best||S.s<best.s-.001)best=S}
  return best}
 // the fix: straight on, or a slow quarter turn when bodies stand between the lens and the problem; it only turns for a clearly better view, so the shot never hunts
 function fixAz(F,cur){const sc=a=>{const S=storyShot(F,true,null,a);return occl(S.p,S.l,F,1)+Math.abs(a)*.3};let best=cur,bs=sc(cur)-.3;for(const a of[0,.24,-.24,.42,-.42]){if(a===cur)continue;const v=sc(a);if(v<bs){bs=v;best=a}}return best}
 // the result: hero + problem, a little closer, and a slow orbit to whichever side nobody blocks
 function resultShot(F,ok){let best=null;for(const a of ok?[.42,-.42,.25,-.25,0]:[-.42,.42,-.25,.25,0]){const S=storyShot(F,true,[-.62,.4],-a);S.a=a;   // fitted AT the angle it ends on, so whoever is near the lens stays whole
  S.s=occl(S.p,S.l,F,1)+(.42-Math.abs(a))*.25+(a*(ok?1:-1)<0?.05:0);if(!best||S.s<best.s)best=S}return best}
 /* ---- camera ---- */
 const CAM0=new T.Vector3(.5,5.2,15.6),LOOK0=new T.Vector3(.8,2.0,-.6),cp=new T.Vector3(),lp=new T.Vector3(),tv=new T.Vector3();
 const pr=new T.Vector3(),TINT=new T.Vector4(),FT=new T.Vector3(),lblT={};let resT=null,lastT=0,pend=null,mosT=-9;
 // facing changes turn smoothly (no instant 180° flips when a runner or a chaser turns around)
 const turn=(I,a,dt)=>{let d=a-I.g.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));I.g.rotation.y+=d*Math.min(1,dt*9)};
 const sm=k=>k*k*(3-2*k),eo=k=>1-Math.pow(1-k,3);
 /* ======== the DIRECTOR (dir3d.js): everything the player's sentence (or the level) makes happen beyond the picked items ========
    W3 is the world as the director sees it: its actors are the hero, every object of the scene and whatever a script summons. */
 const CAST3=[],SAY=[];let DR=null;
 const OBST=/^(fallen|spill|flat|broken|exploded|melted)$/;
 const W3={T,DX,get sand(){return env?env.sand:0xd2b07a},get fx(){return fx},good:GOOD,
  objs:()=>objs,focus:()=>focusObj(),focusP:()=>{const F=focusObj();return F?fctr(F,V()):V().set(DX,0,0)},
  hero:{pos:()=>hp,go:(to,t0,dur)=>moveHero(V().set(Math.max(-7,Math.min(10,to.x)),0,Math.max(-2.8,Math.min(3.8,to.z))),t0,dur),pose:(p,u)=>{D3.pose=p;D3.poseU=u},hand:out=>handPos(out)},
  inst:o=>{const I=MD3.inst(o,{fx,sand:env?env.sand:0xd2b07a,soft:false,liq:LQ});I.i=900+CAST3.length;return I},
  addCast:A=>{CAST3.push(A);dis.add(A.I.g)},
  morph:(I,st,t)=>{if(I.st!==st)morph(I,st,t,.6)},morphUpd:(I,t)=>{morphUpd(I,t);MD3.ground(I)},upd:(I,t)=>MD3.upd(I,t),
  pow:(w,p,t,o)=>pow(w,p,t,o),say:(s,at,t,d)=>{SAY.push({s,at,t,d});if(SAY.length>6)SAY.shift()},sfx:k=>sfx(k),
  shake:s=>{D3.shake=Math.max(D3.shake,s)},flash:s=>{D3.flash=Math.max(D3.flash,s)},
  boom:(at,t,s)=>{fx.emit("burst",null,[at.x,at.y-.3,at.z],{t0:t,col:0xff7a1a,s:1.5*s});fx.emit("debris",null,[at.x,at.y,at.z],{t0:t,col:0x3e3e44,s});fx.emit("shock",null,[at.x,0,at.z],{t0:t,col:0xff8a2a,s:1.2*s});
   D3.boomT=t;D3.boomS=.8*s;D3.boomAt.copy(at);D3.flash=Math.max(D3.flash,.8);D3.shake=Math.max(D3.shake,1);D3.punch=1;sfx("boom")},
  // a helper's beat that works: the problem's fire/leak shrinks (the full fix lands at the verdict), anybody else is fixed for real
  calm:(A,t)=>{if(!A||A.hero)return;const I=A.I,F=focusObj();if(I===F){D3.heatT=Math.max(.3,D3.heatT-.4);F.sq=t;const a=aimPt(F);fx.emit("sparkle",null,[a.x,a.y,a.z],{t0:t,s:1.1,cols:[0x3ddc84,0xffffff,0x7ff0ff]});return}
   if(I.fam==="person"||I.fam==="animal"){A.rest=I.fam==="person"?"laugh":"idle";return}const nx=RESOLVE.ok[I.st];if(nx&&nx!==I.st)morph(I,nx,t,.6)},
  worse:(A,t)=>{if(!A||A.hero)return;const I=A.I,F=focusObj();if(I===F){D3.heatT=Math.min(1.9,D3.heatT+.35);F.sq=t;const a=aimPt(F);fx.emit("puff1",null,[a.x,a.y,a.z],{t0:t,col:0x55566a,s:.9});return}
   if(I.fam==="person"||I.fam==="animal"){A.rest=I.fam==="person"?"panic":"angry";return}if(/^(idle|on|open)$/.test(I.st))morph(I,"broken",t,.5)},
  unstick:(A,t)=>{const p=DR.pos(A);fx.emit("burst",null,[p.x,.1,p.z],{t0:t,col:env?env.sand:0xd2b07a,s:.9})},
  hand:(A,out)=>{if(A.hero)return handPos(out);const I=A.I;if(I.R&&I.R.hand){I.g.updateWorldMatrix(true,true);I.R.hand.getWorldPosition(out);return out.setY(out.y+.15)}const b=DR.box(A),p=DR.pos(A,out),yaw=I.g.rotation.y;return out.set(p.x+Math.cos(yaw)*b.hw*.6,p.y+b.h*.85+(I.g.position.y-I.base.y),p.z-Math.sin(yaw)*b.hw*.6)},
  grip:(A,out)=>{if(A.hero)return handPos(out);const p=DR.pos(A,out),b=DR.box(A);return out.set(p.x,p.y+Math.min(1.1,b.h*.5)+(A.I.g.position.y-A.I.base.y),p.z)},
  rope:()=>{const m=new T.Mesh(rope.geometry,ropeM);m.castShadow=true;m.visible=false;scene.add(m);return m},
  // the furniture and machines a walker goes around (flat litter is stepped over)
  boxes:()=>{const L=[];objs.concat(CAST3.map(A=>A.I)).forEach(I=>{if(!I.g.visible||I.fam==="person"||I.fam==="animal"||I.base.y>.35||OBST.test(I.st)&&I.h<.6)return;const s=(I.o.s||1)*(I.g.scale.x/(I.o.s||1)||1),ry=I.g.rotation.y,c=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry));
   if(I.h*s<.25&&Math.max(I.wx,I.wz)*s<1.2)return;L.push({x:I.base.x+DX+(I.sumd?0:0),z:I.base.z,hw:(c*I.wx+sn*I.wz)/2*s,hd:(sn*I.wx+c*I.wz)/2*s,h:I.h*s,I,A:DR&&DR.actors.find(A=>A.I===I)})});return L},
  free:(x,z,r,X,Y)=>{if(x<-7.2||x>11||z<-3.2||z>4)return false;for(const b of W3.boxes()){if(X&&b.I===X.I||Y&&b.I===Y.I)continue;if(Math.abs(x-b.x)<b.hw+r*.8&&Math.abs(z-b.z)<b.hd+r*.8)return false}
   const P=objs.filter(I=>I.fam==="person"&&I.g.visible).map(I=>[I.base.x+DX,I.base.z,I]).concat(CAST3.filter(A=>A.I.g.visible&&(A.fam==="person"||A.fam==="animal")).map(A=>[A.I.base.x+DX,A.I.base.z,A.I]),[[hp.x,hp.z,null]]);
   for(const [px,pz,I] of P){if(X&&(I===X.I||!I&&X.hero))continue;if(Math.hypot(px-x,pz-z)<r+.45)return false}return true},
  freeNear:(p,r,X)=>{for(let k=1;k<=10;k++)for(let i=0;i<8;i++){const a=i/8*Math.PI*2+k,x=p.x+Math.sin(a)*k*.45,z=p.z+Math.cos(a)*k*.35;if(W3.free(x,z,r,X))return V().set(x,0,z)}return p.clone()}};
 function mkDir(){CAST3.forEach(A=>dis.remove(A.I.g));CAST3.length=0;SAY.length=0;D3.lvl=0;if(typeof DIR3==="undefined"){DR=null;return}try{DR=DIR3.Director(W3)}catch(e){DR=null;if(window.FZ_D3)console.warn("director:",e.message)}}
 mkDir();
 // the player's own sentence, told around the picked items in the order it says things: beats said before an item play right before the hero uses it
 (function story(){if(opt.intro||!DR||!plan||typeof STORY==="undefined")return;for(let j=TL.length;j--;)if(TL[j]._act)TL.splice(j,1);const txt=String(plan.text||"");if(!txt.trim())return;
  let L=[];try{const F=focusObj();L=STORY.compile(txt,{cast:objs.map(I=>({k:I.k})),items:(plan.props||[]).map(p=>p.label),used:TL.map(s=>s.v).filter(Boolean),good:GOOD,focus:F&&F.k,people:[...new Set(objs.filter(I=>I.fam==="person"&&!I.by).map(I=>I.k))]})}catch(e){if(window.FZ_D3)console.warn("story:",e.message)}
  if(!L.length)return;const low=LEX.norm(txt),anc=[];
  (plan.props||[]).forEach(p=>{const a=LEX.item(txt,{n:p.label},low),j=TL.findIndex(s=>s.prop===p.id&&!/^(enter|comic_callout)$/.test(s.type));if(j>0)anc.push({at:a<0?1e9:a,j})});anc.sort((a,b)=>a.at-b.at||a.j-b.j);
  let endJ=TL.length-1;for(let j=TL.length-1;j>=0;j--){if(/^(explode|collide|launch)$/.test(TL[j].type)&&!anc.some(a=>a.j>j)){endJ=j;if(TL[j].type!=="collide"||!TL[j-1]||TL[j-1].type!=="launch")break}}
  if(TL[endJ]&&TL[endJ].type==="explode"&&TL[endJ-1]&&TL[endJ-1].type==="launch")endJ--;
  const G=new Map();L.forEach(x=>{const a=anc.find(a=>a.at>x.at),j=a?a.j:endJ;if(!G.has(j))G.set(j,[]);G.get(j).push(x)});
  [...G.keys()].sort((a,b)=>b-a).forEach(j=>{if(j<=S.i)return;const xs=G.get(j);let blk;try{blk=DR.compile(xs.map(x=>x.b),{max:11})}catch(e){if(window.FZ_D3)console.warn("dir compile:",e.message);return}if(!blk||blk.len<.3)return;
   const a=xs[0].at,cap=txt.slice(Math.max(0,txt.lastIndexOf(" ",Math.max(0,a-1))),a+40).replace(/^[\s،,]+/,"").split(/[،,.!؟?؛\n]/)[0].trim().slice(0,34);blk.cap=cap;
   TL.splice(j,0,{type:"act",prop:null,x:400,y:250,dur:+blk.len.toFixed(2),text:"",_act:blk})})})();
 const draw=c=>{const t=S.t,m=S.mood||"idle",dt=Math.max(0,Math.min(.1,t-lastT));lastT=t;
  // a new scene (the AI director's version arriving mid-intro) swaps in behind a pixel-mosaic transition, never a hard cut
  let mos=1;if(pend||t-mosT<.5){const k=(t-mosT)/.5;if(pend&&k>=.5){const sp=pend;pend=null;setSpec(sp,false);mkDir()}mos=1+Math.round(14*Math.max(0,1-Math.abs(k-.5)*2))}
  const F=focusObj(),dm=fdim(F);
  if(opt.intro&&!incDone&&!tell&&t>=incT-BUW){tell=1;try{if(typeof Snd!=="undefined"&&Snd.on)Snd.beep(240,BUW,"triangle",.035,560)}catch(e){}}   // rising 'uh-oh' while it teeters
  if(opt.intro&&!incDone&&t>=incT)incident(t);
  for(let j=LATER.length-1;j>=0;j--)if(t>=LATER[j].t){const L=LATER[j];LATER.splice(j,1);try{L.f(t)}catch(e){if(window.FZ_D3)console.warn("3D later:",e.message)}}
  if(!opt.intro&&!D3.alive&&F){D3.alive=1;aliveFx(F)}   // the fix film starts mid-disaster: the keyboard still sparks, the water still drips
  if(!opt.intro&&TL.length&&!D3.room&&t>.25){D3.room=1;if(F){const d=fdim(F);makeRoom(aimPt(F),d.hw+.55,F);clearFront(F)}}
  syncSteps(t,F);
  // the level's own beats (the camel wanders off with the tent…) play once the disaster has happened
  if(DR&&opt.intro&&spec.beats&&!D3.lvl&&incDone&&incT<1e8&&t>=incT+1.3){D3.lvl=1;try{const b=DR.compile(spec.beats,{max:9});DR.start(b,t)}catch(e){if(window.FZ_D3)console.warn("level beats:",e.message)}}
  if(DR)DR.pre(t,dt);
  // continuous steps: the problem shrinks/grows WHILE it is being sprayed, whirled or pulled
  if(D3.cont){const C=D3.cont,k=Math.max(0,Math.min(1,(t-C.t0)/C.dur));D3.heatT=C.h0+(nextHeat(C.id)-C.h0)*k}
  D3.heat+=(D3.heatT-D3.heat)*Math.min(1,dt*3);
  D3.flash=Math.max(0,D3.flash-dt*3);D3.shake=Math.max(0,D3.shake-dt*2.5);D3.punch=Math.max(0,D3.punch-dt*3);
  // ---- hero: walks/runs to his spot, faces the problem, takes the pose of the step ----
  let moving=0;if(D3.mv){const M=D3.mv,k=Math.max(0,Math.min(1,(t-M.t0)/M.dur)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,px=hp.x,pz=hp.z;if(M.via){const a=M.from.distanceTo(M.via),b=M.via.distanceTo(M.to),d=e*(a+b);if(d<a)hp.lerpVectors(M.from,M.via,a?d/a:1);else hp.lerpVectors(M.via,M.to,b?(d-a)/b:1)}else hp.lerpVectors(M.from,M.to,e);const sp=Math.hypot(hp.x-px,hp.z-pz)/Math.max(dt,1e-3);if(dt>0&&sp>.4){moving=sp;D3.dir=Math.atan2(hp.x-px,hp.z-pz)}if(k>=1)D3.mv=null}
  const act=D3.pose&&t<D3.poseU;let hm;
  if(S.res)hm=HM[m]||"stand";else if(act)hm=D3.pose;else if(moving)hm=moving>3.2?"run":"walk";
  else if(opt.intro){const u=t-incT,hv=HM[m];hm=u<0?"stand":u<.8?"shocked":hv&&!/^(panic|stand)$/.test(hv)?hv:u<2.4?"panic":["point","shocked","point","panic"][Math.floor((u-2.4)/1.6)%4]}   // startled, frantic, then he points it out to everyone
  else hm=HM[m]==="faint"?"faint":"stand";
  hero.mood=hm;MD3.upd(hero,t);
  const fw=fpos(F,TV5);turn(hero,moving&&!act?D3.dir*.85:Math.atan2(fw.x-hp.x,fw.z-hp.z+(opt.intro?3:1.2))*.85,dt);
  const holding=D3.hand&&IT[D3.hand]&&IT[D3.hand].st==="hand";
  if(holding&&/^(stand|walk|run)$/.test(hm)){hero.R.aR.sh.rotation.set(-1.15,0,-.12);hero.R.aR.el.rotation.x=-.5}
  hero.g.updateMatrixWorld(true);hero.R.head.getWorldPosition(TV3);you.visible=!S.res;if(you.visible){you.position.set(TV3.x,TV3.y+1.25+Math.abs(Math.sin(t*4))*.18,TV3.z);you.rotation.y=t*2;you.scale.setScalar(.9)}
  itemsUpd(t,F);
  // rope (pull): hand -> the hook on the object
  if(D3.rope&&t>=D3.rope.t0&&props[D3.rope.id]){handPos(TV3);const b=props[D3.rope.id].position,L=TV3.distanceTo(b);rope.visible=L>.1;rope.position.lerpVectors(TV3,b,.5);rope.scale.set(1,L,1);rope.quaternion.setFromUnitVectors(UP,TV4.subVectors(b,TV3).normalize())}else rope.visible=false;
  // spray stream / whirlwind follow the item and the object
  if(D3.tmp&&D3.tmp.length)D3.tmp=D3.tmp.filter(([o,e])=>t<e||(o.on=false,o.done=1,false));   // looping effects (confetti, notes, bubbles) a verb lit for a moment
  if(D3.jet&&D3.cont){const g=props[D3.cont.id];if(g){D3.jet.off=[g.position.x+.35,g.position.y+.05,g.position.z+.1];const a=aimPt(F);if(!GOOD){a.x+=Math.sin(t*7)*1.8;a.y+=Math.sin(t*5.3)*1.1}D3.jet.to.copy(a);if(GOOD&&F&&/^(burning|hot|smoking)$/.test(F.st)&&Math.floor(t*6)!==Math.floor((t-dt)*6))fx.emit("burst",null,[a.x,a.y,a.z],{t0:t,col:0xf2f4f8,s:.5})}}
  if(D3.arc){handPos(TV3);D3.arc.off=[TV3.x,TV3.y,TV3.z]}
  if(D3.wind){handPos(TV3);D3.wind.off=[TV3.x,TV3.y+.3,TV3.z];D3.wind.to.copy(aimPt(F))}
  // ---- the disaster ----
  if(D3.dg){const g=D3.dg,k=Math.max(0,Math.min(1,(t-g.t0)/g.dur));D3.drag=g.from+(g.to-g.from)*(g.bad?k*(.6+.4*Math.sin(k*30)):sm(k));if(k>=1&&!g.bad)D3.dg=null;
   if(F&&F.sink0!=null&&GOOD&&F.st==="stuck"&&F.model)F.model.position.y=F.sink0*(1-sm(k)*.85)}
  const heat=D3.heat;
  objs.forEach(I=>{if(I.drop){const k=Math.min(1,Math.max(0,(t-born-I.i*.14)/.55));I.g.visible=k>0;const b=k<1?(1-k)*(1-k)*7:0;I.g.position.y=I.base.y+b;if(k>=1){I.drop=0;fx.emit("burst",I.g,[0,.1,0],{t0:t,col:env.sand,s:.7})}}else I.g.position.copy(I.base);
   if(I.stepOff){const O=I.stepOff,k=Math.min(1,Math.max(0,(t-O.t0)/.6)),e=k*k*(3-2*k);I.base.set(O.x0+(O.x1-O.x0)*e,O.y0*(1-e)+Math.sin(k*Math.PI)*.45,O.z0+(O.z1-O.z0)*e);if(k>=1){I.base.y=0;I.stepOff=null;I.up=0}I.g.position.copy(I.base)}
   else if(I.onP){const y=supY(I);if(y!=null){I.base.y=y;I.g.position.y=y}}
   if(I.react&&t>=I.react&&!I.dv){const s0=I.spSt||I.st;I.react=0;I.calm=0;I.t0=t;
    if(I===F||s0==="shocked")I.set(s0);else if(!CALMP.test(s0)){I.set("shocked");I.react2=t+.6}
    else if(/^(sit|sleep)$/.test(s0)){I.set("shocked");I.react2=t+.7}else{I.set("shocked");I.react3=t+.65}}
   if(I.react3&&t>=I.react3){I.react3=0;I.t0=t;I.set("point");I.react2=t+1.4}
   if(I.react2&&t>=I.react2){I.react2=0;I.t0=t;I.set(I.spSt||I.st)}
   if(I.dv){}
   else if(I.tgt&&(I.st==="run"||I.st==="walk"||I.st==="moving"||I.st==="fly"||I.st==="angry")){const k=(.5-.5*Math.cos((t+I.ph)*.9)),tp=I.tgt.base,dir=Math.sin((t+I.ph)*.9)>=0?1:-1,gap=Math.hypot(tp.x-I.base.x,tp.z-I.base.z)||1,tx=I.tgt.ex?Math.abs(tp.x-I.base.x)/gap*I.tgt.ex.hw+Math.abs(tp.z-I.base.z)/gap*I.tgt.ex.hd:0,f=walkCap(I,tp,Math.max(0,Math.min(.55,(gap-Math.max(1.5,tx+.75))/gap)));I.g.position.x=I.base.x+(tp.x-I.base.x)*k*f;I.g.position.z=I.base.z+(tp.z-I.base.z)*k*f;
    const dx=(tp.x-I.base.x)*dir,dz=(tp.z-I.base.z)*dir;turn(I,I.fam==="person"?Math.atan2(dx,dz):Math.atan2(-dz,dx),dt)}
   else if(I.flee&&(I.st==="run"||I.st==="walk"||I.st==="fly")){const C=I.flee,k=(.5-.5*Math.cos((t+C.ph)*.9)),d=Math.sign(I.base.x-C.base.x)||1;I.g.position.x=Math.max(-5.2,Math.min(5.2,I.base.x+d*k*.9));turn(I,I.fam==="person"?d*1.2:(d>0?0:Math.PI),dt)}
   else if(!I.tgt&&(I.st==="run")&&I.fam){const u=Math.sin(t*.8);I.g.position.x=I.base.x+u*.9;const d=Math.cos(t*.8)>=0?1:-1;turn(I,I.fam==="person"?(d>0?1.2:-1.2):(d>0?0:Math.PI),dt)}
   else if(I.fam==="person"&&/^(faint|sleep)$/.test(I.mood||I.st))turn(I,0,dt);   // whoever lies down lies across the shot (in profile), never feet-first at the lens
   else if(I.lookA!=null)turn(I,I.lookA,dt);
   if(I.hop&&t>=I.hop){const k=(t-I.hop)/.42;if(k<1)I.g.position.y+=Math.sin(k*Math.PI)*.55;else I.hop=0}
   if(I.asT!=null&&!I.dv){const v=I.asT-(I.as||0);I.as=(I.as||0)+v*Math.min(1,dt*5);I.g.position.x+=I.as;I.mood=Math.abs(v)>.12?"walk":undefined;if(Math.abs(v)>.12)turn(I,v>0?1.3:-1.3,dt)}
   // the problem object: dragged by the rope, wobbles on hits, squashes when something lands on it
   // the disaster's BUILD-UP (intro, half a second before it happens): what will fall drops in from above, what will spill tips over, anything else trembles
   if(I===F&&opt.intro&&I.fam!=="person"&&!incDone){const ss=I.spSt||I.st,a=Math.max(0,Math.min(1,(t-(incT-BUW))/BUW)),s0=I.o.s||1;I.g.rotation.z=0;
    // a car DRIVES IN (wheels turning, kicking up sand) and gets stuck / blows a tyre right in front of you
    if(I.fam==="vehicle"&&/^(stuck|flat)$/.test(ss)){const k=Math.max(0,Math.min(1,(t-born)/Math.max(.3,incT-born-.05))),e=1-(1-k)*(1-k),dx=-6.5*(1-e);I.g.position.x+=dx;I.g.position.y+=Math.abs(Math.sin(t*19))*.04*(1-k);
     if(I.R.wheels)I.R.wheels.forEach(w=>w.rotation.z=dx/.42);if(k<1&&Math.floor(t*7)!==Math.floor((t-dt)*7))fx.emit("burst",null,[DX+I.base.x+dx-I.wx*.4*s0,0,I.base.z+.3],{t0:t,col:env?env.sand:0xd2b07a,s:.35})}
    else if(a>0){const tr=Math.min(1,a*1.6);
     // tell-tale signs first: a wisp of smoke, sparks, a drip, frost, a heat shimmer
     if(!I._bu){I._bu=[];const h=I.h*s0,B=(k,o,op)=>I._bu.push(fx.emit(k,I.g,o,op));
      if(/^(burning|hot|exploded)$/.test(ss)){B("smoke",[0,h*.85,0],{s:.3});B("sparks",[0,h*.7,.2],{s:.45})}
      else if(ss==="smoking")B("smoke",[0,h*.85,0],{s:.25});
      else if(/^(leaking|flooded)$/.test(ss))B("drip",[0,h*.7,.3],{col:I.liq,h:h*.7,spread:.2,s:.8});
      else if(/^(broken|jammed|off)$/.test(ss)&&I.elec)B("electric",[0,h*.6,.2],{s:.8});
      else if(ss==="frozen")B("breath",[0,h+.1,0],{s:1.6});
      else if(ss==="melted")B("heat",[0,h,0],{s:1})}
     if(ss==="fallen"&&fwdFall(I))I.g.rotation.x=.24*a*a+Math.abs(Math.sin(t*(9+a*10)))*.07*tr;   // a tall flat thing rocks on its base, tipping toward the people in front
     else if(/^(fallen|spill)$/.test(ss))I.g.rotation.z=-.26*a*a+Math.sin(t*(9+a*10))*.09*tr;   // wobbles... leans... (the fall itself is the morph)
     else if(ss==="exploded"){I.g.scale.setScalar(s0*(1+.24*a*(.55+.45*Math.sin(t*38))));I.g.position.x+=Math.sin(t*61)*.05*tr}   // swells up, throbbing, before it pops
     else{I.g.rotation.z=Math.sin(t*44)*.06*tr;I.g.position.y+=Math.abs(Math.sin(t*33))*.07*tr;I.g.position.x+=Math.sin(t*51)*.05*tr}
     I.g.position.y+=Math.abs(Math.sin(I.g.rotation.z))*I.wx*s0*.5}}
   if(I===F){I.g.position.x+=D3.drag+Math.sin(t*55)*(S.wob||0)*.15;const k=I.sq!=null?(t-I.sq)/.5:1,s0=I.o.s||1;if(k<1){const w=Math.sin(k*Math.PI*2.5)*(1-k);I.g.scale.set(s0*(1+w*.14),s0*(1-w*.2),s0*(1+w*.14))}else if(I.sq!=null){I.g.scale.setScalar(s0);I.sq=null}}
   if(I.mo){I.model.position.copy(I.mo.p1);I.model.rotation.copy(I.mo.r1);I.model.scale.copy(I.mo.s1)}
   const h=I===F?heat:1+(heat-1)*.45,a=I.anim;
   if(a&&a.shake!=null){if(a.sh0==null)a.sh0=a.shake;a.shake=a.sh0*Math.max(.2,h)}
   MD3.upd(I,t);
   // ... and its fire / smoke / leak / flood grow or shrink with how the plan is going
   if(I.fam!=="person"&&I.fam!=="animal"){I.emit.forEach(e=>{if(!e)return;if(e.s0==null)e.s0=e.s;e.s=Math.max(.12,e.s0*h)});if(a){if(a.flick)a.flick.intensity*=Math.max(.2,h);if(a.grow)a.grow.m.scale.set(a.grow.m.scale.x*h,1,a.grow.m.scale.z*h);if(a.flood){a.flood.m.scale.y*=Math.max(.15,h);a.flood.m.position.y*=Math.max(.15,h)}}}if(I.mo){morphUpd(I,t);MD3.ground(I)}});
  if(DR)DR.post(t,dt);
  // result
  const res=S.res,ok=res&&GOOD;
  if(res&&resDone==null){resDone=ok?1:0;resT=t;D3.resT=t;D3.heatT=ok?0:1.7;D3.cont=null;const st0=F?F.st:"";resolve(ok);if(DR)DR.result(ok,t);if(!ok)D3.rollT=t;
   if(F)pow(ok?(OKW[st0]||"تمّت!"):(PW[F.st]&&F.st!==st0?PW[F.st]:"يا خراااب!"),above(F,1),t+.15,{F,big:1,bg:ok?"#3ddc84":"#ff4b5c",col:ok?"#06210f":"#fff"});if(ok){fx.emit("confetti",null,[DX,0,0],{s:1});const fq=F?fctr(F,V()):V().set(DX,0,0),fw=fx.emit("fireworks",null,[fq.x+.4,-1.1,fq.z-.8],{s:1.7});at(t+4.2,()=>{fw.on=false;fw.done=1})}
   else{if(OUT==="backfire")fx.emit("stars",hero.g,[0,2.25,0],{s:1});else at(t+.5,tt=>{hero.g.updateWorldMatrix(true,true);const hh=hero.R.head.getWorldPosition(V());fx.emit("gloom",null,[hh.x,hh.y+1.55,hh.z+.2],{t0:tt,s:1.15});pow(["يا نحسي!","ليش كذا؟","خلاص… استسلمت","وش ذا الحظ!"][(D3.acts+NA)%4],TV.copy(hh).setY(hh.y+1.7),tt+.35,{bg:"#55566a",col:"#fff"})});
    if(F&&!F.emit.some(e=>e&&e.kind==="smoke"&&e.on!==false)){const q=fdim(F);fx.emit("smoke",F.g,[0,Math.min(3,q.h*.8),0],{s:Math.max(.55,Math.min(.95,q.hw*.6))})}}
   const a=aimPt(F);if(ok)fx.emit("sparkle",null,[a.x,a.y-.4,a.z],{t0:t,s:1.8,cols:[0x3ddc84,0xffffff,0xffe14d,0x7ff0ff]});fx.emit("shock",null,[a.x,0,a.z],{t0:t,col:ok?0x3ddc84:0xff4b5c,s:1.6})}
  const fp=fctr(F,tv);
  {const bt=res&&!ok&&t-resT<1.1?resT:t-D3.boomT<.9?D3.boomT:null;boom.visible=bt!=null&&(t-bt)/(bt===resT?1.1:.9)<.8;if(boom.visible){const k=(t-bt)/(bt===resT?1.1:.9),at=bt===resT?TV3.set(fp.x,Math.min(fp.y+dm.cy,2.8),fp.z+.8):D3.boomAt;boom.position.copy(at);boom.scale.setScalar((1+eo(k)*2.9)*(bt===resT?1:D3.boomS||1));boomM.opacity=.82*Math.pow(1-k,1.6);boom.rotation.set(t,t*1.3,0)}}
  glow.intensity=res?1.3+Math.sin(t*8)*.3:0;glow.color.set(res?(ok?0x3ddc84:0xff4b5c):0xffffff);glow.position.set(fp.x,4,fp.z+3);
  // red arrow + floor ring over the problem (from the moment it happens until the first step lands); a check / cross at the result
  {const on=t>=D3.mkT&&!res,k=on?Math.min(1,(t-D3.mkT)/.3):0,out=Math.max(0,Math.min(1,(t-D3.mkOut)/.45)),s=on?(k<1?eo(k)*(1+.25*Math.sin(k*Math.PI)):1)*(1-out):0,fy=fp.y,top=Math.min(fy+dm.h+.55,5.6);
   mk.visible=ring.visible=s>.01;if(mk.visible){mk.position.set(fp.x,top+Math.abs(Math.sin(t*5))*.4,fp.z);mk.rotation.y=Math.sin(t*1.6)*.5;mk.scale.setScalar(s*Math.max(.8,Math.min(1.4,dm.h*.35)));
    const rr=s*Math.max(.9,Math.max(dm.hw,dm.hd)*1.12)*(1+.06*Math.sin(t*7));ring.position.set(fp.x,(F&&F.up?fy:0)+.06,fp.z);ring.scale.set(rr,1,rr*.8);ring.rotation.y=t*.9;ring.children.forEach(b=>b.scale.set(.12/rr*1.6,.06,.26/rr*1.6))}
   const rk=res?Math.min(1,(t-resT-.25)/.35):0,M=ok?chk:crs;chk.visible=!!(ok&&rk>0);crs.visible=!!res&&!ok&&rk>0;if(M.visible){M.position.set(fp.x,Math.min(fp.y+dm.cy+.9,3.8)+Math.sin(t*3)*.12,fp.z+dm.hd+.7);M.rotation.y=ok?Math.sin(t*2)*.6:0;M.rotation.z=ok?0:Math.sin(t*9)*.08;M.scale.setScalar(Math.max(.8,Math.min(1.6,dm.h*.4))*eo(rk)*(1+.3*Math.sin(rk*Math.PI)))}}
  fx.update(t);if(env)env.update(t);
  // power cut (intro): lit until it happens, then the lights stutter... and die
  if(env&&env.dark&&env.dim){const u=t-incT;env.dim(!opt.intro?1:!incDone||u<0?(t>incT-BUW&&Math.floor(t*13)%4===0?.4:0):u<.55?([1,.15,1,.4,1,.1,1][Math.floor(u/.08)]||1):1)}
  // ---- camera ----
  // intro: calm establishing push -> whip close-up on the problem the instant it happens -> back out to the stage framing
  // stage: wide, drifting toward the action, punch-in on every impact, push-in on the result
  const ft=FT.set(fp.x,0,fp.z);
  // intro: calm establishing push -> a held close-up on the problem from the clearest side -> the story shot (the problem and the people around it, big)
  if(opt.intro){const CPa=TV3.set(CAM0.x-1.6,CAM0.y+2.4,CAM0.z+3.2),kb=Math.min(1,Math.max(0,(t-born)/Math.max(.3,incT-born))),HOLD=2.7;
   // the calm before: one of three establishing moves (a push-in from high left, a slow truck across, a crane down), picked by the scenario
   if(t<incT){const e=sm(kb),M=SEED%3;if(M===0)cp.copy(CAM0).lerp(CPa,1-e*.75);else if(M===1)cp.copy(CAM0).add(tv.set(3.4*(1-e)-.7,1.1*(1-e)+.5,1.2*(1-e)+.6));else cp.copy(CAM0).add(tv.set(-.6,4.2*(1-e)+.4,2.4*(1-e)-.2));lp.copy(LOOK0);D3.e0=(D3.e0||V()).copy(cp)}
   else{const u=t-incT;if(!D3.cl)D3.cl=closeShot(F,ft,dm);const c=D3.cl,r=c.r*(1-Math.min(.08,u*.03)),fcy=fp.y+dm.cy,C1=TV4.set(ft.x+r*c.sx,Math.max(1.6,fcy*.9)+r*c.hy,ft.z+r),L1=TV6.set(ft.x,Math.min(fcy,dm.by>1.2?4.9:3.6),ft.z);
    if(u<HOLD){const e=eo(Math.min(1,u/.42));cp.copy(D3.e0||CAM0).lerp(C1,e);lp.copy(LOOK0).lerp(L1,e);cp.x+=Math.sin(u*.8)*.25}
    else{if(!D3.st0)D3.st0=storyShot(F,false);const e=sm(Math.min(1,(u-HOLD)/1.6));cp.copy(C1).lerp(D3.st0.p,e);lp.copy(L1).lerp(D3.st0.l,e);cp.x+=Math.sin(t*.35)*.3*e;cp.y+=Math.sin(t*.27)*.12*e}}}
  // the fix: the hero and the problem share the shot, so it tightens when he walks up to it and breathes out while something is in the air
  else{if(F&&Math.abs(t-(D3.faC??-9))>1.1){D3.faC=t;D3.faT=fixAz(F,D3.faT||0)}D3.fa=(D3.fa||0)+((D3.faT||0)-(D3.fa||0))*Math.min(1,dt*1.3);const S0=storyShot(F,true,null,D3.fa);cp.copy(S0.p);lp.copy(S0.l)}
  if(res){if(!D3.rc)D3.rc=resultShot(F,ok);const k=Math.min(1,(t-resT)/1.8),e=k*k*(3-2*k);
   // a slow orbit to the side picked at the whistle, fitted afresh every frame: whoever moves around the hero stays whole in the shot
   const S1=storyShot(F,true,[-.62,.4],-D3.rc.a*sm(Math.min(1,(t-resT)/5.5)));cp.lerp(S1.p,e);lp.lerp(S1.l,e)}
  const fov=34-D3.punch*2.6;if(Math.abs(cam.fov-fov)>.01){cam.fov=fov;cam.updateProjectionMatrix()}
  if(!D3.cs||mos>8||t<D3.cs.t){D3.cs={p:cp.clone(),l:lp.clone(),t}}else{const k=1-Math.exp(-dt*(opt.intro?(t>=incT&&t<incT+.6?13:8):res?6:3.2));D3.cs.p.lerp(cp,k);D3.cs.l.lerp(lp,k);D3.cs.t=t}
  const sh=S.shake*.025+D3.shake*.3,wx=Math.sin(t*37)*.62+Math.sin(t*23.3+1.7)*.38,wy=Math.sin(t*31+.6)*.6+Math.sin(t*19.7+2.4)*.4;cam.position.set(D3.cs.p.x+wx*sh*.5,D3.cs.p.y+wy*sh*.5,D3.cs.p.z);cam.lookAt(D3.cs.l);if(opt.cam){cam.position.fromArray(opt.cam.p);cam.lookAt(TV.fromArray(opt.cam.l))}   /* opt.cam: a fixed debug viewpoint (close-up checks) */{const rk=t-D3.rollT;if(rk>=0&&rk<1.5)cam.rotateZ(.085*Math.sin(Math.min(1,rk/.12)*Math.PI/2)*(1-sm(Math.max(0,Math.min(1,(rk-.6)/.9)))))}
  // what the camera SEES: two people one behind the other read as one merged body, so the nearer one takes a small side-step (smoothed by I.as)
  if(t-(D3.ssT||-9)>.3){D3.ssT=t;cam.updateMatrixWorld();const L=objs.filter(I=>I.fam==="person"&&I.g.visible&&!I.dv).concat([{g:hero.g,fix:1}]).map(I=>{I.g.getWorldPosition(TV6);const lie=/^(sleep|faint)$/.test(I.o&&I.o.st||""),c0=TV6.clone().setY(lie?.4:1).project(cam),r=TV6.clone().set(TV6.x+(lie?1.4:.62),lie?.4:1,TV6.z).project(cam);return{I,k:lie?1.35:1.6,fix:!!(I.fix||I.seat||I.up),sx:c0.x,hw:Math.abs(r.x-c0.x),d:TV6.distanceTo(cam.position),wx:TV6.x,on:Math.abs(c0.x)<1.1}});
   // ... and nobody's body hides the problem itself
   let fcx=null;if(F&&F.g.visible){F.g.getWorldPosition(TV6);const fc=TV6.clone().setY(Math.min(1.2,(F.h||1)*.5)).project(cam);fcx=fc.x;const fd=TV6.distanceTo(cam.position),fw=Math.abs(TV6.clone().set(TV6.x+Math.max(.3,(F.wx||1)*.4),fc.y,TV6.z).project(cam).x-fc.x);
    // ... and nobody right by the lens fills half the frame: they edge out of the shot (away from the middle)
    if(!res)L.forEach(P=>{if(P.fix||P.I.core||P.d>=fd-.3||!P.on)return;const ht=P.hw*5.2;if(ht<1.05)return;let dir=P.sx>=0?1:-1;if(P.wx+dir*.5>8.1||P.wx+dir*.5<-5.8)dir=-dir;const tot=(P.I.asT||0)+dir*.5;if(Math.abs(tot)<=4.6&&freeP(P.I,P.I.base.x+tot))P.I.asT=tot});
    L.forEach(P=>{if(P.fix||P.I.core||P.d>=fd-.3)return;const gap=Math.abs(P.sx-fc.x),lim=P.hw*1.2+Math.max(fw,.05);if(gap>=lim)return;let dir=P.sx>=fc.x?1:-1;const st=Math.min(.7,(lim-gap)/Math.max(.05,P.hw)*.5+.2);if(P.wx+dir*st>8.1||P.wx+dir*st<-5.8)dir=-dir;const tot=(P.I.asT||0)+dir*st;if(Math.abs(tot)<=4.6&&freeP(P.I,P.I.base.x+tot))P.I.asT=tot})}
   for(let a=0;a<L.length;a++)for(let b=a+1;b<L.length;b++){const A=L[a],B=L[b];if(!A.on||!B.on)continue;const gap=Math.abs(A.sx-B.sx),lim=A.hw*A.k+B.hw*B.k;if(gap>=lim)continue;
    if(A.fix&&B.fix)continue;let N=A.d<B.d?A:B,Fr=N===A?B:A;if(N.fix||N.I.core&&!Fr.I.core&&!Fr.fix){const q=N;N=Fr;Fr=q}let dir=N.sx>=Fr.sx?1:-1;
    if(fcx!=null&&(fcx-N.sx)*dir>0&&Math.abs(fcx-N.sx)<N.hw*2.5+.35&&!Fr.fix&&!(Fr.I.core&&!N.I.core)){const q=N;N=Fr;Fr=q;dir=-dir}   // never side-step INTO the problem: the other one moves instead
    const st=Math.min(.6,(lim-gap)/Math.max(.05,N.hw)*.5+.15);
    if(N.wx+dir*st>8.1||N.wx+dir*st<-5.8)dir=-dir;let tot=(N.I.asT||0)+dir*st;if(Math.abs(tot)>(N.I.core?1.5:4.6)||!freeP(N.I,N.I.base.x+tot)){tot=(N.I.asT||0)-dir*st;if(Math.abs(tot)>(N.I.core?1.5:4.6)||N.wx-dir*st>8.1||N.wx-dir*st<-5.8||!freeP(N.I,N.I.base.x+tot))continue}N.I.asT=tot}}   // at the end of its leash it goes round the other way
  // pixel-art frame (the result glow and the flash are graded inside the palette pass, so they stay pixel art too)
  if(res)TINT.set(ok?.24:1,ok?.86:.3,ok?.52:.36,ok?.06:.06+Math.sin(t*8)*.02);else if(D3.heat>1.05&&!opt.intro)TINT.set(1,.3,.2,Math.min(.12,(D3.heat-1)*.18)*(.7+.3*Math.sin(t*6)));else TINT.set(0,0,0,0);
  V3.frame(scene,cam,c,{mos,tint:TINT,flash:Math.min(.6,(res&&S.flash>0?S.flash*.12:0)+D3.flash*.42)});
  if(opt.bare)return;
  const proj=(v)=>{pr.copy(v).project(cam);return[(pr.x*.5+.5)*W,(-pr.y*.5+.5)*H]};
  // names the AI gave to objects ("سيارة أبو فهد")
  objs.forEach(I=>{if(!I.o.n||I.by)return;I.g.getWorldPosition(pr);pr.y+=I.h*(I.o.s||1)+.5;const [lx,ly]=proj(pr);if(lx<0||lx>W||ly<0||ly>H)return;const lb=lay(c,I.o.n,140,1,14,10);panel(c,lx,ly,Math.min(150,lb.w+16),lb.z*1.3+8,"rgba(5,5,10,.72)","#ffc933");txt(c,I.o.n,lx,ly,14,"#fff",null,140,1)});
  Object.values(S.props).forEach(p=>{const g=props[p.id];if(!g||!g.visible||!String(p.label||"").trim())return;if(lblT[p.id]==null)lblT[p.id]=t;const la=1-Math.max(0,Math.min(1,(t-lblT[p.id]-1.6)/.4));if(la<=0)return;c.save();c.globalAlpha=la;pr.copy(g.position);pr.y-=1.05;const [lx,ly]=proj(pr),lb=lay(c,p.label,120,2,15,11),ph=lb.Ls.length*lb.z*1.3+12;panel(c,lx,ly+ph/2,Math.min(126,lb.w+18),ph,"rgba(5,5,10,.8)","#1de9ff");txt(c,p.label,lx,ly+ph/2,15,"#fff",null,116,2);c.restore()});
  const srect={},sr=F=>{if(srect[F.i])return srect[F.i];BB.setFromObject(F.model);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let i=0;i<8;i++){pr.set(i&1?BB.max.x:BB.min.x,i&2?BB.max.y:BB.min.y,i&4?BB.max.z:BB.min.z).project(cam);const X=(pr.x*.5+.5)*W,Y=(-pr.y*.5+.5)*H;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}return srect[F.i]={x0,x1,y0,y1}};
  POW.forEach(p=>{const u=t-p.t;if(u<0||u>1.5)return;const [x,y]=proj(p.at);if(x<-80||x>W+80||y<-60||y>H+60)return;const k=(u<.16?eo(u/.16)*1.3:1.3-.3*Math.min(1,(u-.16)/.2))*p.big,a=u>1.15?Math.max(0,1-(u-1.15)/.35):1,top=opt.intro||res?128:56,hw=62*k;
   let X=Math.max(74,Math.min(W-74,x)),Y=Math.max(top,Math.min(H-70,y-u*16));
   if(p.F&&p.F.model){const R=sr(p.F),cx=(R.x0+R.x1)/2,cy=(R.y0+R.y1)/2,iw=(R.x1-R.x0)*.32,ih=(R.y1-R.y0)*.32;
    if(X+hw>cx-iw&&X-hw<cx+iw&&Y+hw>cy-ih&&Y-hw<cy+ih){const L=R.x0-hw-10,Rt=R.x1+hw+10,okL=L>=74,okR=Rt<=W-74;p.sd=p.sd||(okR&&(!okL||p.r>=0)?1:okL?-1:1);X=Math.max(74,Math.min(W-74,p.sd>0?Rt:L));Y=Math.max(top,Math.min(H-70,R.y0+hw*.6-u*16))}}
   c.save();c.globalAlpha=a;c.translate(X,Y);c.rotate(p.r);c.scale(k,k);c.fillStyle="rgba(0,0,0,.55)";burst(c,4,5,62,p.r*4,11);c.fill();c.fillStyle=p.bg;c.strokeStyle="#000";c.lineWidth=5;burst(c,0,0,62,p.r*4,11);c.fill();c.stroke();txt(c,p.w,0,1,24,p.col,p.col==="#fff"?"#000":"#fff",108,1);c.restore()});
  // speech bubbles: whoever a beat makes talk ("say guest «يا سلام!»")
  SAY.forEach(q=>{const u=t-q.t;if(u<0||u>q.d)return;let p;try{p=q.at()}catch(e){return}const [x,y]=proj(p);if(x<-60||x>W+60||y<-40||y>H+40)return;const a=Math.min(1,u*6)*Math.min(1,(q.d-u)*4),m=lay(c,q.s,220,2,17,11),w=Math.min(250,m.w+28),h=m.Ls.length*m.z*1.3+16,X=Math.max(w/2+8,Math.min(W-w/2-8,x)),Y=Math.max(h/2+64,Math.min(H-90,y-h/2-22));
   c.save();c.globalAlpha=Math.max(0,a);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=4;c.beginPath();c.moveTo(X-11,Y+h/2-3);c.lineTo(Math.max(X-34,Math.min(X+34,x)),Math.min(y-6,Y+h/2+20));c.lineTo(X+11,Y+h/2-3);c.closePath();c.fill();c.stroke();panel(c,X,Y,w,h,"#fff","#000");c.beginPath();c.moveTo(X-9,Y+h/2-4);c.lineTo(X+9,Y+h/2-4);c.strokeStyle="#fff";c.lineWidth=5;c.stroke();txt(c,q.s,X,Y,17,"#111",null,220,2);c.restore()});
  S.cos.forEach(o=>{const s=Math.min(1,o.a*7)*(1+Math.sin(o.a*30)*.04);c.save();c.translate(o.x,o.y);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=5;burst(c,0,0,84,o.a*.6,10);c.fill();c.stroke();txt(c,o.t,0,0,26,"#d3162b","#fff",118,2);c.restore()});
  if(S.stamp){const y=Math.min(210,-100+S.stamp.a*900);c.save();c.translate(400,y);c.rotate(-.14);c.fillStyle="#d3162b";c.strokeStyle="#000";c.lineWidth=6;c.fillRect(-230,-50,460,100);c.strokeRect(-230,-50,460,100);txt(c,"ممنوع!",0,0,48,"#fff","#000",420,1);c.restore()}
  if(res){const k=Math.min(1,res.a*4),col={saved:"#3ddc84",absurd_win:"#ffc933",backfire:"#ff8a2a",chaotic_fail:"#ff4b5c"}[res.o],m2=lay(c,res.t,640,2,26,16);c.save();c.translate(400,62);c.scale(k,k);panel(c,0,0,680,Math.max(60,m2.Ls.length*m2.z*1.3+22),col,"#000",col);txt(c,res.t,0,0,26,"#0a0a0f",null,640,2);c.restore()}
  hud(c,t,res,ok)};
 /* ---- HUD: the size of the disaster (a pixel meter that drains as the plan works / fills as it goes wrong) + the step being acted out ---- */
 function hud(c,t,res,ok){if(opt.intro||!TL.length||TL.some(s=>s.type==="stamp"))return;
  const fr=Math.max(0,Math.min(1,D3.heat/1.7)),n=Math.round(fr*12),x0=400,y0=H-24,w=300,blink=Math.floor(t*8)%2;
  c.save();panel(c,x0,y0,w,34,"rgba(5,5,10,.84)",res?(ok?"#3ddc84":"#ff4b5c"):"#ffc933");
  txt(c,res?(ok?"انحلّت!":"تفاقمت!"):"المصيبة",x0+w/2-46,y0,16,res?(ok?"#3ddc84":"#ff4b5c"):"#fff",null,78,1);
  for(let i=0;i<12;i++){const X=x0+w/2-104-i*15;c.fillStyle=i<n?(res&&ok?"#3ddc84":fr>.72?(res&&blink?"#fff":"#ff4b5c"):fr>.45?"#ff8a2a":"#ffc933"):"rgba(255,255,255,.13)";c.fillRect(X,y0-8,11,16)}
  if(D3.cap&&!res&&t-D3.cap.t<2.6){const a=Math.min(1,(t-D3.cap.t)*6)*Math.min(1,(2.6-(t-D3.cap.t))*4),m=lay(c,D3.cap.s,300,1,18,11);c.globalAlpha=Math.max(0,a);c.translate(x0,y0-38);c.scale(.85+.15*a,.85+.15*a);panel(c,0,0,Math.min(340,m.w+34),32,"rgba(29,233,255,.94)","#000");txt(c,D3.cap.s,0,0,18,"#06062d",null,300,1)}
  c.restore()}
 const dispose=()=>{try{if(env)env.dispose();fx.dispose();const seen=new Set();scene.traverse(o=>{if(o.isMesh||o.isInstancedMesh){const g=o.geometry;if(g&&!(g.userData&&g.userData.keep)&&!seen.has(g)){seen.add(g);g.dispose()}const ms=Array.isArray(o.material)?o.material:[o.material];ms.forEach(m=>{if(m&&!(m.userData&&m.userData.keep)&&!seen.has(m)){seen.add(m);m.dispose()}})}});own.forEach(d=>{if(!seen.has(d)&&d.dispose)d.dispose()})}catch(e){}};
 return{draw,dispose,setSpec:sp=>{if(!sp)return;pend=sp;mosT=S.t},get spec(){return spec},get kind(){return spec.src||"bank"},objs:()=>objs,focusK:()=>{const F=focusObj();return F?F.k+"@"+(F.o.st||""):""},scene,cam,dir:D3,
  // slow motion right when the disaster hits / the verdict lands (the caller scales its clock with it)
  director:()=>DR,
  dbg:()=>({dir:DR?{b:DR.blocks.map(b=>b.src),cast:CAST3.map(A=>A.name+(A.I.g.visible?"":"-")),own:DR.actors.filter(A=>A.own).map(A=>A.name)}:null,mood:hero.mood,hand:D3.hand,it:Object.fromEntries(Object.entries(IT).map(([k,o])=>[k,o.st])),em:fx.em.filter(e=>e.on).map(e=>e.kind+(e.anchor?"@":"")+":"+e.off.map(v=>(+v).toFixed(1)).join(",")),hp:hp.toArray().map(v=>+v.toFixed(2)),cam:[cam.position.y.toFixed(2),cam.fov],ppl:objs.filter(I=>I.fam==="person").map(I=>{const q=I.g.getWorldPosition(V());return[I.k,I.st,+q.x.toFixed(2),+q.z.toFixed(2),+(I.asT||0).toFixed(2),I.core?1:0]}),cp:cam.position.toArray().map(v=>+v.toFixed(2)),rc:D3.rc?{p:D3.rc.p.toArray().map(v=>+v.toFixed(2)),l:D3.rc.l.toArray().map(v=>+v.toFixed(2)),a:D3.rc.a}:null}),
  rate:()=>{const t=S.t;if(opt.intro)return incDone&&incT<1e8&&t>=incT&&t<incT+.5?.32:1;return D3.resT>-9&&t>=D3.resT&&t<D3.resT+.6?.35:D3.slowT!=null&&t>=D3.slowT&&t<D3.slowT+.42?.42:1},
  hit:()=>incDone&&incT<1e8?incT:null,
  acted:()=>{if(!acted&&incDone&&incT<1e8&&S.t-incT>2.6)acted=1;return!!acted},
  words:()=>POW.map(p=>p.w)}}
