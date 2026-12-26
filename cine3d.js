"use strict";
/* ===== CINE3D · THE PLAYER (Three.js r152, loaded lazily from vendor/three.min.js) =====
   V3.make(S, plan, sc, {intro, spec, who, skip}) builds the round's world (cine3d-world.js), compiles its film (cine3d-film.js:
   the disaster, or the 10–50 s movie of a plan) and plays it as a pure function of time: draw(c) renders the frame at the
   current time, tick(dt) moves time on (slow motion included). Arabic text stays in the crisp 2D layer (correct RTL shaping). */
/* ===== PIXEL-ART PIPELINE =====
   The 3D scene is rendered small (≈600 px wide, an exact integer fraction of the screen canvas), then one post pass turns it
   into pixel art: tone curve + cool-shadow/warm-light grade, dark ink outlines from depth edges, 4x4 ordered dithering, and every
   pixel snapped to a fixed palette (taken from the neon street reference: navy/purple shadows, teal, warm lamp yellows, reds…).
   The low-res frame is then blown up with nearest-neighbour (crisp square pixels, all the same size). */
const PIXPAL=[0x1d1659,0x081a3c,0x798ba8,0x543399,0x06062d,0x392d52,0x265a83,0x99bcff,0x763fb4,0x682f40,0x993333,0x53688c,0x6888c5,0x337599,0x3a0505,0x082b37,0x0d2759,0x2a1122,0xaf4ce5,0x3b2f83,0xffa500,0x6c6c6c,0xe4e54c,0x590d4b,0x59270d,0x7075a4,0xab0ec5,0xc50e0e,0xffff99,0xff9999,0x993358,0x0d482f,0x05b4a1,0x3e1650,0xe5af4c,0x851728,0xfff200,0x682f58,0x1f2a69,0xab7183,0x321769,0x3e2728,0x4b5465,0x3b6499,0xed1c24,0x2f193a,0x41112a,0x877bb7,0xab791f,0x889ae5,0x46537f,0x00ffc7,0xe6e6e6,0xd4c226,0xf4efe4,0xd8d2c4,0xa9a2b8,0xe9b98a,0xc98d5e,0x8e5a3a,0x5a3424,0xf0d08a,0xd9a55a,0xa8733a,0x6b4423,0xffffff,0x2e7d32,0x8bc34a,0xff6f3c,0x3ddc84,0x1de9ff,0xff4b9b,0xb0bec5,0x37474f,0xfbe3b8,0x8a5a7a,0xb98a8a,0x6a4a6a,0xf0c8a8,0xd89a7a,0xc8b0c8,0x9a7ab0,0x4a2a4a,0xe8d8c8,0x7a6a8a,0x3d8f4a,0x6fbf4a,0xa0d060,0xf0a070,0xe08850,0xffc890,0xc06a3a];
/* for every colour (32 steps of red, green, blue) the palette's nearest one, as the eye sees it */
function palLut(){const P=PIXPAL.map(h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255]),D=new Uint8Array(1024*32*4);
 for(let b=0;b<32;b++)for(let g=0;g<32;g++)for(let r=0;r<32;r++){const R=r/31,G=g/31,B=b/31;let bd=1e9,k=P[0];for(const p of P){const x=R-p[0],y=G-p[1],z=B-p[2],m=(R+p[0])/2,d=(2+m)*x*x+4*y*y+(3-m)*z*z;if(d<bd){bd=d;k=p}}
  const i=(g*1024+b*32+r)*4;D[i]=Math.round(k[0]*255);D[i+1]=Math.round(k[1]*255);D[i+2]=Math.round(k[2]*255);D[i+3]=255}
 return D}
/* the camera's ways out of a bad picture, smallest first: a turn round the subject (dy°), a rise (dp°), a step back or in (k ×);
   last, the same subject seen from out front, beyond the stage */
const CAMS=(()=>{const L=[];for(const dy of[0,12,-12,24,-24,36,-36,50,-50,65,-65,80,-80])for(const dp of[0,10,20,32,-7])for(const k of[1,1.15,1.3,1.5,1.75,.86,.74]){
  if(!dy&&!dp&&k===1)continue;L.push({dy,dp,k,c:Math.abs(dy)/26+Math.abs(dp)/16+(k>=1?(k-1)*2.4:(1-k)*4.5)})}
 L.sort((a,b)=>a.c-b.c);[[.75,3.4,9.6],[.55,5.6,11.6],[.4,7.6,13.6]].forEach((fr,j)=>L.push({fr,c:90+j}));return L.map(Object.freeze)})();
const PIXVS="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
/* (the samplers must say highp themselves: left out, GLSL gives them the lowest precision there is, and a phone then reads the depth in steps
   a metre and a half apart: every step was inked as if it were an edge, black lines across the floor and the walls) */
const PIXFS=`precision highp float;precision highp sampler2D;
uniform sampler2D tC;uniform sampler2D tD;uniform vec2 uRes;uniform float uN,uF,uMos,uDith,uExp,uFlash,uVig,uSat,uInk,uEdge,uAO,uP;uniform vec4 uTint;uniform sampler2D uLut;
varying vec2 vUv;
float ld(vec2 p){p=clamp(p,vec2(0.),uRes-1.);float d=texture2D(tD,(p+.5)/uRes).r;float z=d*2.-1.;return 2.*uN*uF/(uF+uN-z*(uF-uN));}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
/* where two faces meet, or a thing stands on the floor, less light gets in. 1/depth runs straight across any flat face, so on it the
   mean of two opposite neighbours is exactly the pixel's own: what is left over is a corner. Far things behind an edge do not count */
float crn(vec2 p,vec2 o,float d,float w,float r){float a=ld(p+o),b=ld(p-o);float e=(.5/a+.5/b-w)*d*d;return smoothstep(.16,1.25,e/(r*.42))*(1.-smoothstep(r*1.1,r*2.6,max(abs(a-d),abs(b-d))));}
float shade(vec2 p){float d=ld(p);if(d>60.)return 0.;float w=1./d,s=0.,r=.26,j=.72+.56*b4(p);for(int i=0;i<2;i++){float q=clamp(uP*r*j/d,1.5,22.);
 s+=crn(p,vec2(q,0.),d,w,r)+crn(p,vec2(0.,q),d,w,r)+crn(p,vec2(q,q)*.71,d,w,r)+crn(p,vec2(q,-q)*.71,d,w,r);r=.58;}
 return s/8.*(1.-smoothstep(28.,60.,d));}
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537;vec3 b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));c=I*(c/.6);c=rrt(c);return clamp(O*c,0.,1.);}
void main(){
 vec2 p=floor(vUv*uRes);
 if(uMos>1.)p=min(floor(p/uMos)*uMos+floor(uMos*.5),uRes-1.);
 vec3 c=texture2D(tC,(p+.5)/uRes).rgb;
 c=pow(aces(c*uExp),vec3(1./2.2));
 if(uMos<=1.&&uAO>0.)c*=mix(vec3(1.),vec3(.46,.44,.6),min(.75,shade(p)*1.1)*uAO);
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
 // the nearest colour of the palette, looked up in a 32×32×32 table worked out once (not searched for again at every pixel)
 vec3 g=floor(c*31.+.5);vec3 best=texture2D(uLut,vec2((g.b*32.+g.r+.5)/1024.,(g.g+.5)/32.)).rgb;
 gl_FragColor=vec4(best,1.);
}`;
const V3={T:null,p:null,R:null,gl:null,P:null,
 /* the 3D engine is not part of the first screen: its files are fetched together but run one after another, each only once; if one
    does not arrive the rest wait for it, and it is asked for again next time */
 PACK:["vendor/three.min.js","models3d.js","bake3d.js","people3d.js","animals3d.js","kinds3d-out.js","kinds3d-home.js","kinds3d-tools.js","kinds3d-ways.js","patch3d.js","cast3d.js","odds3d.js","items3d.js","env3d.js","env3d-sides.js","cine3d-world.js","cine3d-cause.js","cine3d-film.js","cine3d-help.js","cine3d-moves.js","cine3d-tools.js","cine3d-rig.js"],got:{},
 url(f){return/^vendor/.test(f)?f:f+"?v="+VERSION},
 load(){if(this.ready)return Promise.resolve(true);if(this.p)return this.p;
  for(const f of this.PACK)if(!this.got[f]){const l=document.createElement("link");l.rel="preload";l.as="script";l.href=this.url(f);document.head.appendChild(l)}
  const run=f=>this.got[f]||new Promise(res=>{const s=document.createElement("script");s.src=this.url(f);s.onload=()=>{this.got[f]=Promise.resolve(true);res(true)};s.onerror=()=>{s.remove();res(false)};document.head.appendChild(s)});
  return this.p=this.PACK.reduce((a,f)=>a.then(ok=>ok&&run(f)),Promise.resolve(true)).then(all=>{this.p=null;this.T=window.THREE;const ok=all&&!!this.T;
   if(ok){if(typeof MD3!=="undefined")MD3.init(this.T);this.ready=true}return ok})},
 renderer(){const T=this.T;if(this.R)return this.R;try{const cv=document.createElement("canvas"),r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:"high-performance",preserveDrawingBuffer:false});r.localClippingEnabled=true;
  r.setPixelRatio(1);r.setSize(320,180,false);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;
  r.setClearColor(0x07070b,1);this.gl=cv;this.R=r;this.pixInit();return r}catch(e){return null}},
 pixInit(){const T=this.T,r=this.R,half=!!(r.capabilities.isWebGL2&&r.extensions.has("EXT_color_buffer_float"));
  const lut=new T.DataTexture(palLut(),1024,32,T.RGBAFormat,T.UnsignedByteType);lut.minFilter=lut.magFilter=T.NearestFilter;lut.generateMipmaps=false;lut.needsUpdate=true;
  const mat=new T.ShaderMaterial({vertexShader:PIXVS,fragmentShader:PIXFS,depthTest:false,depthWrite:false,uniforms:{tC:{value:null},tD:{value:null},uRes:{value:new T.Vector2(320,180)},uN:{value:.1},uF:{value:220},uMos:{value:1},uDith:{value:.024},uExp:{value:.8},uFlash:{value:0},uVig:{value:0},uSat:{value:1.22},uInk:{value:1},uEdge:{value:.045},uAO:{value:1},uP:{value:500},uTint:{value:new T.Vector4(0,0,0,0)},uLut:{value:lut}}});
  const scn=new T.Scene(),q=new T.Mesh(new T.PlaneGeometry(2,2),mat);q.frustumCulled=false;scn.add(q);
  this.P={mat,u:mat.uniforms,scn,cam:new T.OrthographicCamera(-1,1,1,-1,0,1),rt:null,w:0,h:0,type:half?T.HalfFloatType:T.UnsignedByteType}},
 /* size of the low-res frame for a target canvas: integer scale k, ≈600 px wide (fewer when the machine cannot keep up: ql) */
 ql:0,ao:1,QW:[600,460,340],
 fit(cw){const Q=this.QW[this.ql],k=Math.max(1,Math.round(cw/Q)),w=Math.max(160,Math.floor(cw/k)),h=Math.round(w*9/16);return{k,w,h}},
 /* how many pixels the screen canvas gets for a place pw real pixels wide: exactly those, if an even number of them makes one of
    our pixels of the right size; else twice our picture, which the browser fits to the place */
 back(pw){const k=Math.max(1,Math.round(pw/600)),w=Math.floor(pw/k);return w>=500&&w<=760?w*k:1200},
 /* a machine that cannot keep up gets a coarser picture (once per step down, and it stays so) */
 pace(){const n=performance.now(),d=n-(this.ft||n);this.ft=n;if(d<=0||d>400||document.hidden)return;this.fa=(this.fa==null?d:this.fa*.96+d*.04);this.fn=(this.fn||0)+1;if(this.fn>70&&this.fa>36&&this.ql<2){this.ql++;this.fn=0;this.fa=null}},
 resize(w,h){const T=this.T,P=this.P;if(P.w===w&&P.h===h)return;if(P.rt){P.rt.depthTexture&&P.rt.depthTexture.dispose();P.rt.dispose()}
  const rt=new T.WebGLRenderTarget(w,h,{type:P.type,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false,depthBuffer:true});rt.depthTexture=new T.DepthTexture(w,h);rt.depthTexture.type=T.UnsignedIntType;
  P.rt=rt;P.w=w;P.h=h;P.u.uRes.value.set(w,h);P.u.tC.value=rt.texture;P.u.tD.value=rt.depthTexture;this.R.setSize(w,h,false)},
 /* render the scene through the pixel pass into the GL canvas, then nearest-blow it up onto the 2D canvas c */
 frame(scene,cam,c,o){this.pace();const R=this.R,P=this.P,cv=c.canvas,f=this.fit(cv.width);this.resize(f.w,f.h);
  P.u.uN.value=cam.near;P.u.uF.value=cam.far;P.u.uMos.value=o.mos||1;P.u.uFlash.value=o.flash||0;P.u.uP.value=f.h/2/Math.tan(cam.fov*Math.PI/360);P.u.uAO.value=this.ql>1?0:this.ao;P.u.uExp.value=o.exp||.8;P.u.uTint.value.copy(o.tint||P.u.uTint.value.set(0,0,0,0));
  R.setRenderTarget(P.rt);R.render(scene,cam);R.setRenderTarget(null);R.render(P.scn,P.cam);
  const dw=Math.round(f.w*f.k),dh=Math.round(f.h*f.k),ox=Math.floor((cv.width-dw)/2),oy=Math.floor((cv.height-dh)/2);
  c.save();c.setTransform(1,0,0,1,0,0);c.imageSmoothingEnabled=false;if(ox>0||oy>0){c.fillStyle="#06062d";c.fillRect(0,0,cv.width,cv.height)}c.drawImage(this.gl,0,0,f.w,f.h,ox,oy,dw,dh);c.restore()},
 make(S,plan,sc,opt){const T=this.T,R=this.renderer();if(!R||typeof MD3==="undefined"||typeof CW==="undefined")return null;MD3.init(T);
  // (a film that trips over a step is filmed once more from his own words alone, and at the very worst without them: there is always a film)
  const P=plan||{},L=[plan];if(P.steps)L.push(Object.assign({},P,{steps:null,things:null,ai:0}));if(P.text)L.push(Object.assign({},P,{steps:null,things:null,ai:0,text:""}));
  for(const p of L)try{return cine(T,p,sc,opt||{})}catch(e){console.warn("cine3d:",e&&e.stack||e)}return null},
 stub(){return{t:0}}};
let curV3=null;
/* ===== the player: builds the world, compiles the film, then plays it as a pure function of time ===== */
const SPL={};
function sprList(id){if(SPL[id])return SPL[id];const px=buildSprite(SPEC[id]||SPEC.bulb),L=[],N=px.length,DP=Math.max(2,Math.round(5*N/24));px.forEach((row,y)=>row.forEach((c,x)=>{if(!c)return;for(let z=0;z<DP;z++)L.push([(x-(N-1)/2)/N,((N-1)/2-y)/N,(z-(DP-1)/2)/N,1/N,1/N,1/N,z===DP-1?c:hexMix(c,-.14*(DP-1-z))])}));return SPL[id]=L}
/* the picked item's own pixel picture (the one on its bag card): its catalogue icon when it has one */
const icOf=p=>{const ic=String(p.icon||"");/* (a hat, a sword: no picture of it in the bag, but a model for his hand) */if(/^c_/.test(ic)&&!SPEC[ic]&&typeof ITEM3D!=="undefined"&&ITEM3D.has(ic))return ic;let q=/^c_/.test(ic)?ic.slice(2):null;try{if(!q&&window.IC&&IC.idFor)q=IC.idFor(String(p.label||""),ic,p.id)}catch(e){}return q&&SPEC["c_"+q]?"c_"+q:(SPEC[ic]?ic:null)};
function cine(T,plan,sc,opt){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,16/9,.1,220),fx=MD3.FXSys(scene),own=[];
 const spec=opt.spec||(typeof SSPEC!=="undefined"?SSPEC.forScenario(sc):null)||{place:"desert",time:"day",weather:"clear",objects:[{k:"crate",st:"broken",x:0,z:0}],focus:0};
 const W=CW.build(scene,spec,sc,fx,{}),intro=!!opt.intro;
 /* ---- items: their pixel pictures as little voxel blocks ---- */
 const BOXG=new T.BoxGeometry(1,1,1),VMAT=MD3.std({color:0xffffff});own.push(BOXG,VMAT);
 const voxel=(id,size)=>{const L=sprList(id),im=new T.InstancedMesh(BOXG,VMAT,L.length),M=new T.Matrix4(),C=new T.Color(),q=new T.Quaternion();
  // (a black thing is slate, not ink: a phone in a dark room still shows its shape and its keys)
  const lift=new T.Color(0x66709a);L.forEach((b,i)=>{M.compose(new T.Vector3(b[0]*size,b[1]*size,b[2]*size),q,new T.Vector3(b[3]*size,b[4]*size,b[5]*size));im.setMatrixAt(i,M);C.set(b[6]);const l=C.r*.3+C.g*.59+C.b*.11;im.setColorAt(i,l<.09?C.lerp(lift,(1-l/.09)*.42):C)});im.castShadow=true;own.push(im);const g=new T.Group();g.add(im);return g};
 const avg=id=>{const L=sprList(id);let r=0,g=0,b=0,n=0;L.forEach(v=>{const c=parseInt(String(v[6]).slice(1),16);if(isNaN(c))return;r+=c>>16&255;g+=c>>8&255;b+=c&255;n++});return n?((r/n|0)<<16)|((g/n|0)<<8)|(b/n|0):0xb0b0b0};
 /* ---- gear: an item that becomes a real thing of the set while it is used ----
    what he gets up on or sits down on (the ladder, the chair, the box: the real thing at its real size; a brick, a drum: its own picture as
    a solid block), and the flying board (the phone he rises on). It is an actor like any other: it stands somewhere, takes up room,
    and everything that checks who touches whom, and where the camera may stand, sees it. */
 const GMODEL={c_ladder:["ladder",.52],c_chair:["chair",1],c_box:["box",1.12],c_pillow:["cushion",.8]},
  GBLOCK={c_brick:1.7,c_stone:1.7,c_drum:1.7,c_briefcase:1.7,c_book:1.5,c_files:1.5,c_oven:1.7,c_stove:1.7,c_wood:1.7,c_tissue:1.5,c_ice:1.5};
 // (where it is solid: the skin of the drum, not the sticks lying on it)
 const SOLID={c_drum:.34,c_tissue:.22,c_stove:1.6*.42,c_sand:.36};
 const GL=[];
 function gear(p,board){const id=icOf(p)||"bulb",m=!board&&GMODEL[id],z=!board&&GBLOCK[id];let I;
  if(m){I=MD3.inst({k:m[0],st:"idle",seed:11},W.ctx);I.g.scale.setScalar(m[1])}
  else if((board||z)&&typeof ITEM3D!=="undefined"&&ITEM3D.has(id)){// the thing itself, blown up: standing there to be climbed or sat on; to fly on, lying flat (what is taller than it is wide, on its back)
   const M=ITEM3D.make(id),b=M.box,w=b.x1-b.x0,h=b.y1-b.y0,d=b.z1-b.z0,g=new T.Group(),model=new T.Group(),hold=new T.Group();M.g.traverse(o=>{delete o.userData.nb});hold.add(M.g);g.add(model);let H;
   if(board){const un=new T.Group();un.rotation.x=Math.PI/2;un.add(hold);model.add(un);model.rotation.x=-Math.PI/2}else model.add(hold);   // (a board is tipped in the air from lying flat: see evalAt)
   M.g.position.set(-(b.x0+b.x1)/2,-b.y0,-(b.z0+b.z1)/2);
   if(!board){const s=Math.min(1.5/Math.max(w,d),1.15/h);hold.scale.setScalar(s);H=(SOLID[id]||h)*s}
   else if(h>Math.max(w,d)*.62){const s=1.95/Math.max(w,h),q=Math.min(1,.5/(d*s));hold.rotation.x=-Math.PI/2;hold.scale.set(s,s,s*q);hold.position.set(0,d*s*q/2,h*s/2);H=d*s*q}
   else{const s=1.95/Math.max(w,d),q=Math.min(1,.5/(h*s)),n=Math.max(1,.62/(Math.min(w,d)*s));hold.scale.set(w<d?s*n:s,s*q,w<d?s:s*n);H=h*s*q}
   I={o:{},k:"gear",fam:"gear",g,model,layer:new T.Group(),R:{},st:"idle",ph:0,t0:0,h:H,top:H,emit:[],ctx:W.ctx,bs:1,set(){}}}
  else if(board||z){// its picture, blown up: a block standing on the floor, or a slab lying flat (its top toward the back, so we read it the right way up)
   const size=board?1.95:z,L=sprList(id);let x0=1,x1=-1,y0=1,y1=-1;for(const b of L){x0=Math.min(x0,b[0]-b[3]/2);x1=Math.max(x1,b[0]+b[3]/2);y0=Math.min(y0,b[1]-b[4]/2);y1=Math.max(y1,b[1]+b[4]/2)}
   const dep=L.reduce((q,b)=>Math.max(q,b[2]+b[5]/2),0)*2,g=new T.Group(),model=new T.Group(),v=voxel(id,size),w=(x1-x0)*size,h=(y1-y0)*size,thick=board?.2:.95;
   v.scale.z=thick/(dep*size);v.traverse(o=>{o.userData.nb=1});v.position.set(-(x0+x1)/2*size,-(y0+y1)/2*size,0);
   const geo=new T.BoxGeometry(w,h,thick),px=new T.Mesh(geo,new T.MeshBasicMaterial({visible:false}));own.push(geo,px.material);   // (its solid box, for the checks: nothing is drawn)
   model.add(v,px);if(board){model.rotation.x=-Math.PI/2;model.position.y=thick/2}else model.position.y=h/2;g.add(model);
   I={o:{},k:"gear",fam:"gear",g,model,layer:new T.Group(),R:{},st:"idle",ph:0,t0:0,h:board?thick:h,emit:[],ctx:W.ctx,bs:1,set(){}}}
  else return null;
  // where his feet (or his hips) go on it: its top at the middle, where most of its width is solid (not the sticks lying on a drum)
  let top=(I.top||1)*I.g.scale.x;if(z&&!I.top){const L=sprList(id),R=new Map();let zf=-1,y0=1;for(const b of L){zf=Math.max(zf,b[2]);y0=Math.min(y0,b[1]-b[4]/2)}for(const b of L)if(b[2]===zf&&Math.abs(b[0])<.2)R.set(b[1],(R.get(b[1])||0)+1);
   const full=Math.max(...R.values());let ty=-1;R.forEach((n,y)=>{if(n>=full*.7&&y>ty)ty=y});top=(ty+L[0][4]/2-y0)*z}
  const sl=CW.slabsOf(I),fp=sl.reduce((a,b)=>!b?a:!a?Object.assign({},b):{x0:Math.min(a.x0,b.x0),x1:Math.max(a.x1,b.x1),z0:Math.min(a.z0,b.z0),z1:Math.max(a.z1,b.z1),y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1)},null);
  I.g.visible=false;scene.add(I.g);GL.push(I.g);
  return{i:900+(gear.n=(gear.n||0)+1),I,k:"gear",gk:m?m[0]:id,fam:"gear",gear:true,board:!!board,per:false,ani:false,x:0,z:0,y:0,yaw:0,riders:[],sup:null,st0:"idle",o:{},sl,fp,top,s0:I.g.scale.x,stc:new Map([["idle",sl]])}}
 /* ---- what he brings, builds, writes or dives into himself (cine3d-moves.js): real things of the set, at their real size ---- */
 // the measures of an item, for whoever has to find it a place
 function dims(p){const id=icOf(p)||"bulb",M=typeof ITEM3D!=="undefined"?ITEM3D.make(id):null;return M?{key:M.key,box:M.box,hold:M.hold}:{key:"",box:{x0:-.35,x1:.35,y0:0,y1:.6,z0:-.1,z1:.1},hold:"up"}}
 // (any of the items as a thing of its own, standing there as big as a crate: «كبر الساندويتش», «حول السيارة الى دبدوب»)
 function itemI(id){if(typeof ITEM3D==="undefined"||!ITEM3D.has(id))return null;const M=ITEM3D.make(id),b=M.box,w=b.x1-b.x0,h=b.y1-b.y0,d=b.z1-b.z0,g=new T.Group(),model=new T.Group(),hold=new T.Group(),s=Math.min(1.9/Math.max(w,d),1.9/h);M.g.traverse(o=>{delete o.userData.nb});M.g.position.set(-(b.x0+b.x1)/2,-b.y0,-(b.z0+b.z1)/2);hold.add(M.g);hold.scale.setScalar(s);model.add(hold);g.add(model);
  return{o:{},k:"gear",fam:"thing",g,model,layer:new T.Group(),R:{},st:"idle",ph:0,t0:0,h:h*s,top:h*s,emit:[],ctx:W.ctx,bs:1,set(){}}}
 function thing(o){let I=null;if(/^c_/.test(o.k))I=itemI(o.k);else try{I=MD3.inst({k:o.k,st:"idle",seed:o.seed||17,c:o.c,txt:o.txt,parts:o.parts},W.ctx)}catch(e){}if(!I||I.err)return null;if(o.s)I.g.scale.setScalar(I.g.scale.x*o.s);if(I.R.grow)I.R.grow(1);
  const sl=CW.slabsOf(I),fp=sl.reduce((a,b)=>!b?a:!a?Object.assign({},b):{x0:Math.min(a.x0,b.x0),x1:Math.max(a.x1,b.x1),z0:Math.min(a.z0,b.z0),z1:Math.max(a.z1,b.z1),y0:Math.min(a.y0,b.y0),y1:Math.max(a.y1,b.y1)},null)||{x0:-.5,x1:.5,z0:-.5,z1:.5,y0:0,y1:.1};
  I.g.visible=false;scene.add(I.g);GL.push(I.g);
  return{i:900+(gear.n=(gear.n||0)+1),I,k:o.k,fam:typeof SSPEC!=="undefined"&&SSPEC.FAMOF[o.k]||"thing",gear:true,made:true,board:false,per:false,ani:false,x:0,z:0,y:0,yaw:0,riders:[],sup:null,st0:"idle",o:{k:o.k},sl,fp,top:fp.y1,s0:I.g.scale.x,stc:new Map([["idle",sl]])}}
 /* ---- helpers: whoever he sends for (cast3d.js: the fire truck, the helicopter, the genie, the lion…) ----
    built when the film needs one, out of sight until he comes, and measured like everybody of the set: he is an actor like any other */
 const HLP=new Map(),SMALL={helicopter:.6,plane:.42,ufo:.75,rocket:.62,balloon:.5};
 function help(key,n){const id=key+"|"+(n||0);if(!HLP.has(id)){let A=null;try{A=mkHelp(key,n||0)}catch(e){console.warn("cast: "+key+" "+e.message)}HLP.set(id,A)}return HLP.get(id)}
 function mkHelp(key,n){const k={crowd:"man",tanker:"truck",twin:"man",balloon:"airballoon"/* (the party's balloons are "balloon") */}[key]||key,I=MD3.inst(key==="twin"?{k,st:"stand",x:0,z:0,seed:1,hero:opt.col||0x2f7fd6}:{k,st:"idle",x:0,z:0,seed:61+n*37+key.length*13},W.ctx);if(!I||I.err)return null;
  const fam=I.fam||"cast",per=fam==="person",ani=fam==="animal";if(per)I.set("stand");I.ph=n*.4;
  if(W.env.indoor&&SMALL[key])I.g.scale.setScalar(I.g.scale.x*SMALL[key]);   // (a flyer that comes indoors is a small one)
  let sl=null,fp=null;const add=q=>{sl=CW.uniS(sl,q.sl);fp=CW.uni(fp,q.all)};
  if(per)add(CW.poseBox(I,"stand"));else{(ani?["idle","run","angry"]:["idle"]).forEach(s=>add(CW.stateBox(I,s)));I.set("idle")}
  const fat=b=>{if(!b)return;if(b.x1-b.x0<.3){const c=(b.x0+b.x1)/2;b.x0=c-.15;b.x1=c+.15}if(b.z1-b.z0<.3){const c=(b.z0+b.z1)/2;b.z0=c-.15;b.z1=c+.15}};fp=Object.assign({},fp);fat(fp);sl.forEach(fat);
  I.g.visible=false;scene.add(I.g);const A={i:800+HLP.size,I,k,help:key,n,fam,per,ani,x:0,z:0,y:0,yaw:0,w:1,riders:[],sup:null,st0:per?"stand":"idle",o:{k},sl,fp,s0:I.g.scale.x};W.all.push(A);return A}
 let F;
 if(intro)F=CF.intro(W,sc,opt);
 else{// the fix starts where the disaster left everyone (the intro is compiled, never played, to know where that is)
  try{const pre=CF.intro(W,sc,{});(pre.moves||[]).forEach(m=>{m.A.x=m.x;m.A.z=m.z;m.A.yaw=m.yaw;m.A.I.g.position.set(m.x,m.A.y,m.z)})}catch(e){}
  const I=MD3.inst({k:"man",st:"stand",x:0,z:0,seed:1,hero:opt.col||0x2f7fd6},W.ctx);I.ph=0;scene.add(I.g);W.hero={A:{I,k:"man",per:true,ani:false,fam:"person",y:0,riders:[],x:-11,z:W.ST.lane,yaw:0,st0:"stand",o:{k:"man"}}};
  F=CF.fix(W,plan||{},sc,Object.assign({},opt,{gear,help,thing,dims}))}
 if(F.side&&W.env.side)W.env.side.visible=false;   // (a car comes in where the dune beside the set is)
 const DUR=F.dur;if(!intro&&DUR>50)rescale(F,50/DUR);else if(!intro&&DUR<10)rescale(F,10/DUR);
 F.shots.sort((a,b)=>a.t0-b.t0);F.sfx.sort((a,b)=>a.t-b.t);
 // (the real thing, items3d.js, in a holder: the holder is where it is, the pivot which way it is turned, and the model hangs on the pivot by its grip
 //  or stands on it by its foot)
 const ITM=(F.items||[]).map(it=>{const id=icOf(it.p)||"bulb",M=typeof ITEM3D!=="undefined"?ITEM3D.make(id):null,g=M?new T.Group():voxel(id,.78);let pv=null;if(M){pv=new T.Group();pv.add(M.g);g.add(pv)}g.visible=false;scene.add(g);it.p.c=avg(id);return{it,g,id,M,pv,last:new T.Vector3(),lq:new T.Quaternion(),lo:new T.Vector3(),k:null}});
 /* ---- tape / rope / covers left on the target ---- */
 // (each is made on the real shape of the thing, as it stands at that moment, and fastened to it: patch3d.js; the film is compiled by now)
 const patches=(F.patches||[]).map(p=>({p,g:null}));
 /* ---- state changes are morphs, never jumps: the model glides from how it was to how it is (a car sinks, a dallah tips over) ---- */
 const V=()=>new T.Vector3(),TV=V(),TV2=V(),TQ=new T.Quaternion();
 function applyState(c,k,t){const I=c.A.I,m=I.model,p0=m.position.clone(),q0=m.quaternion.clone(),s0=m.scale.clone();I.set(k.v);I.t0=k.t;
  if(k.md>0&&t-k.t<k.md)c.mo={t0:k.t,d:k.md,p0,q0,s0,p1:m.position.clone(),q1:m.quaternion.clone(),s1:m.scale.clone()};else c.mo=null}
 // before the update: the model back at its new state's rest (the update moves it from there if the state moves on its own)
 function premorph(c){const mo=c.mo;if(!mo)return;const m=c.A.I.model;m.position.copy(mo.p1);m.quaternion.copy(mo.q1);m.scale.copy(mo.s1)}
 // after the update: glide from where it was to where the new state has it now
 const MP=new T.Vector3(),MQ=new T.Quaternion(),MS=new T.Vector3();
 function morph(c,t){const mo=c.mo;if(!mo)return;const u=(t-mo.t0)/mo.d;if(u>=1||u<0){c.mo=null;return}const I=c.A.I,m=I.model,e=1-Math.pow(1-u,3);
  MP.copy(m.position);MQ.copy(m.quaternion);MS.copy(m.scale);m.position.lerpVectors(mo.p0,MP,e);m.quaternion.slerpQuaternions(mo.q0,MQ,e);m.scale.lerpVectors(mo.s0,MS,e);if(MD3.ground)MD3.ground(I)}
 /* ---- effects: each lives in its window ---- */
 const FXE=(F.fx||[]).map(e=>({e,em:null}));
 function anchorOf(at){if(!at||at.a==="world")return{o:null,off:at?at.p:[0,0,0]};const c=at.c,I=c&&c.A.I;if(!I)return{o:null,off:[0,0,0]};
  if(at.a==="hand")return{o:I.R.hand||I.g,off:[0,0,0]};if(at.a==="handL")return{o:I.R.handL||I.g,off:[0,0,0]};if(at.a==="feet")return{o:I.g,off:[0,at.dy==null?.05:at.dy,0]};if(at.a==="head")return{o:I.R.head||I.g,off:[0,at.dy==null?.9:at.dy,0]};
  if(at.a==="hook")return{o:I.R.hook||I.g,off:[0,at.dy||0,0]};if(at.a==="at")return{o:I.g,off:at.p};if(at.a==="top")return{o:I.g,off:[0,(c.A.fp?c.A.fp.y1:1)/(I.g.scale.y||1)+(at.dy||.2),0]};return{o:I.g,off:[0,.05,0]}}
 function fxAt(t){for(const x of FXE){const e=x.e,on=t>=e.t0&&t<e.t1;if(on){if(!x.em){const an=anchorOf(e.at),o=Object.assign({},e.opt,{t0:e.t0});if(Array.isArray(o.to))o.to=new T.Vector3(o.to[0],o.to[1],o.to[2]);x.em=fx.emit(e.kind,an.o,an.off.slice(),o)}
   else if(!x.em.on){x.em.on=true;x.em.done=0;if(!fx.em.includes(x.em))fx.em.push(x.em)}
   if(e.opt.toHand&&W.hero){W.hero.A.I.R.hand.getWorldPosition(TV);x.em.to=x.em.to||V();x.em.to.copy(TV)}}
  else if(x.em&&x.em.on)x.em.on=false}}
 /* ---- where an item is at time t ---- */
 /* (no hands: the thing is in its mouth; where that is in its head: at the front, a little below the middle) */
 function jaw(A,out){const o=A.I.R.head||A.I.g;if(!A.jaw){const M=o.matrixWorld.clone().invert(),B=new THREE.Box3(),b=new THREE.Box3();o.updateWorldMatrix(true,true);M.copy(o.matrixWorld).invert();o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();B.union(b.copy(g.boundingBox).applyMatrix4(m.matrixWorld).applyMatrix4(M))});A.jaw=B.isEmpty()?[0,1,0]:A.I.R.head?[B.max.x*.94,B.min.y*.45,0]:[0,(B.min.y+B.max.y)*.5,B.max.z]}return o.localToWorld(out.set(A.jaw[0],A.jaw[1],A.jaw[2]))}
 function handPos(c,h,out){const R=c.A.I.R;if(!R.hand)return jaw(c.A,out);if(h==="L"&&R.handL)return R.handL.getWorldPosition(out);if(h==="B"&&R.handL){R.hand.getWorldPosition(out);R.handL.getWorldPosition(TV2);out.add(TV2).multiplyScalar(.5);return out}return R.hand.getWorldPosition(out)}
 const hcA=W.hero?F.cueOf(W.hero.A):null;
/* the real thing in his hand: which way it points comes from his arm (a hammer swings with it), how it hangs from what it is */
 const {model3,topUnder}=(()=>{
 const HA=V(),HB=V(),HC=V(),HD=V(),HR=V(),HF=V(),UP=new T.Vector3(0,1,0),MB=new T.Matrix4(),JA=new T.Quaternion(),JB=new T.Quaternion(),JC=new T.Quaternion(),SC=V();
 const basis=(X,Y,Z,q)=>{MB.makeBasis(X,Y,Z);return q.setFromRotationMatrix(MB)},smooth=(a,b,v)=>{const u=Math.max(0,Math.min(1,(v-a)/(b-a)));return u*u*(3-2*u)};
 // turned about the upright by a
 const yawQ=(a,q)=>q.setFromAxisAngle(UP,a);
 // standing up with its face to a (a flat thing lies on its back when it is put down: its face is its top)
 const faceQ=(x,a,q)=>{if(x.M.hold!=="card"||x.M.stand)return yawQ(a,q);HA.set(Math.cos(a),0,-Math.sin(a));HB.set(Math.sin(a),0,Math.cos(a));return basis(HA,HB,HC.set(0,-1,0),q)};
 const lay=(x,mode,out)=>{const b=x.M.box,g=x.M.grip;if(mode==="grip")return out.set(-g[0],-g[1],-g[2]);if(mode==="foot")return out.set(-(b.x0+b.x1)/2,-b.y0,-(b.z0+b.z1)/2);return out.set(-(b.x0+b.x1)/2,-(b.y0+b.y1)/2,-(b.z0+b.z1)/2)};
 function heldQ(x,c,h,q){const M=x.M,R=c.A.I.R,H=h==="L"&&R.handL?R.handL:R.hand||R.head||c.A.I.g,a=c.A.I.g.rotation.y,L=h==="L";H.getWorldQuaternion(JC);HD.set(0,-1,0).applyQuaternion(JC).normalize();HR.set(Math.cos(a),0,-Math.sin(a));HF.set(Math.sin(a),0,Math.cos(a));
  const cam3=Math.atan2(cam.position.x-HF.x-g3.x,cam.position.z-HF.z-g3.z),fwd=HD.dot(HF);
  if(M.hold==="card")return faceQ(x,cam3,q);
  if(M.hold==="tool"||M.hold==="pole"){HA.crossVectors(HD,HR);if(HA.lengthSq()<.05)HA.copy(HF);HA.normalize();HB.copy(HD).addScaledVector(HA,-HD.dot(HA)).normalize();HC.crossVectors(HB,HA);/* x: out of the fist; z: the way it strikes */basis(HA,HC.crossVectors(HB,HA),HB,q);
   if(M.hold==="pole"){const u=smooth(-.55,-.9,HD.y);if(u>0){HA.set(HF.x*.07,1,HF.z*.07).normalize();HB.copy(HF).addScaledVector(HA,-HF.dot(HA)).normalize();HC.crossVectors(HB,HA);basis(HA,HC,HB,JB);q.slerp(JB,u)}}return q}
  if(M.hold==="aim"||M.hold==="mid"||M.hold==="bag"){// level, the way he is going; held out in front of him with a long thing in it: across him
   HC.crossVectors(HF,UP);basis(HF,UP,HC,q);if(M.hold==="mid"){if(M.turn)q.multiply(JB.setFromAxisAngle(UP,Math.PI/2));const u=smooth(.15,.6,fwd);if(u>0){yawQ(M.turn?a+Math.PI/2:a,JB);q.slerp(JB,u)}}return q}
  return yawQ(L?a+Math.PI:a,q)}
 const g3=V();
 // one on each hand, one on each foot, or on his chest: the thing itself and (for a pair) its twin
 function worn(x,c,s){const {g,pv,M}=x,R=c.A.I.R,w=M.wear,ks=c.A.I.g.scale.x;c.A.I.g.updateMatrixWorld(true);const put=(G,V0,j,a)=>{const e=j.matrixWorld.elements;j.getWorldQuaternion(JA);
   if(w==="hands"){/* (cuff at the wrist, the fist on past the hand) */HA.set(0,.07,.02);V0.quaternion.copy(JA).multiply(JB.setFromAxisAngle(HB.set(1,0,0),Math.PI)).multiply(JB.setFromAxisAngle(HB.set(0,1,0),a<0?0:Math.PI));SC.set(0,-M.box.y0,0)}
   else if(w==="feet"){HA.set(0,-.12,.07);V0.quaternion.copy(JA);if(M.key==="sock")V0.quaternion.multiply(JB.setFromAxisAngle(HB.set(0,1,0),-Math.PI/2));SC.set(M.key==="sock"?-.05:-(M.box.x0+M.box.x1)/2,-M.box.y0,M.key==="sock"?0:-(M.box.z0+M.box.z1)/2)}
   else{HA.set(0,.62,.42);V0.quaternion.copy(JA).multiply(JB.setFromAxisAngle(HB.set(1,0,0),Math.PI/2));SC.set(0,-.05,0)}
   HA.applyMatrix4(j.matrixWorld);G.position.copy(HA);G.scale.setScalar(1);V0.position.set(0,0,0);V0.scale.setScalar(s*ks*(w==="hands"?1.15:w==="feet"?(M.key==="shoe"?1.1:1.05):1.2));V0.children[0].position.copy(SC)};
  const J=w==="hands"?[R.aR.wr,R.aL.wr]:w==="feet"?[R.footR,R.footL]:[R.spine];if(J.some(j=>!j))return false;put(g,pv,J[0],-1);
  if(J[1]){if(!x.tw){x.tw=new T.Group();x.tp=pv.clone(true);x.tw.add(x.tp);scene.add(x.tw)}x.tw.visible=true;put(x.tw,x.tp,J[1],1)}
  x.last.copy(g.position);x.lq.copy(pv.quaternion);x.lo.copy(SC);return true}
 function model3(x,k,t){const {g,pv,M}=x,hc=hcA;let s=1;const P=TV,Q=JA,O=SC;if(x.tw)x.tw.visible=false;
  if((k.m==="head"&&k.c||k.m==="pop"&&k.h==="2"&&hc)&&/^(hands|feet|chest)$/.test(M.wear||"")){const u=Math.min(1,(t-k.t)/.28);if(worn(x,k.m==="pop"?hc:k.c,(1-Math.pow(1-u,3))*1.12-.12*Math.max(0,u-.8)*5))return}
  // (it does not jump from the way he held it to the way it lies: it turns on its way there)
  const start=()=>{if(!k.from)k.from=x.last.clone();if(!k.fq){k.fq=x.lq.clone();k.fo=x.lo.clone()}return k.from},glide=e=>{Q.copy(JB.copy(k.fq).slerp(Q,e));O.lerpVectors(k.fo,O,e)};
  if(k.m==="pop"||k.m==="hand"){const c=k.m==="pop"?hc:k.c;if(!c){g.visible=false;return}handPos(c,k.h,P);g3.copy(P);
   if(k.m==="pop"){const u=Math.min(1,(t-k.t)/.28);s=u<1?(1-Math.pow(1-u,3))*1.18:1+.18*Math.max(0,1-(t-k.t-.28)/.25)}
   heldQ(x,c,k.h,Q);lay(x,"grip",O);
   // (a long thing never goes into the floor)
   if(M.hold==="pole"||M.hold==="tool"){HA.set(1,0,0).applyQuaternion(Q);const lo=Math.min((M.box.x0-M.grip[0])*HA.y,(M.box.x1-M.grip[0])*HA.y)*s+P.y,f=(c.A.I.g.position.y||0)+.04;if(lo<f)O.x+=(f-lo)/Math.max(.35,Math.abs(HA.y))*(HA.y<0?-1:1)}
   else{const lo=P.y+(M.box.y0-M.grip[1])*s,f=(c.A.I.g.position.y||0)+.02;if(M.hold!=="card"&&lo<f)P.y+=f-lo}}
  else if(k.m==="fly"){const f=start(),u=Math.min(1,(t-k.t)/((k.t1-k.t)||.5));P.set(f.x+(k.to[0]-f.x)*u,f.y+(k.to[1]-f.y)*u+4*(k.h||1)*u*(1-u),f.z+(k.to[2]-f.z)*u);Q.setFromEuler(EU.set(u*9,u*6,0));lay(x,"mid",O);const e=Math.min(1,u*5);if(e<1)glide(e)}
  else if(k.m==="drop"){const f=k.from&&!k.from.isVector3?{x:k.from[0],y:k.from[1],z:k.from[2]}:(k._f||(k._f=x.last.clone())),u=Math.min(1,(t-k.t)/((k.t1-k.t)||.45)),h=(M.box.y1-M.box.y0)/2;const b=Math.abs(Math.sin(u*Math.PI*1.5))*(1-u)*.6;if(!k.fq){k.fq=x.lq.clone();k.fo=x.lo.clone()}
   P.set(f.x+(k.to[0]-f.x)*u,Math.max(k.to[1]+h*u,f.y+(k.to[1]+h-f.y)*u)+b,f.z+(k.to[2]-f.z)*u);yawQ(.5+u*.4,Q);lay(x,"mid",O);glide(smooth(.1,.9,u))}
  else if(k.m==="at"||k.m==="set"||k.m==="rest"){// out of his hand and into its place: standing (or lying) there, or flat against what it is stuck to
   const n=k.n||[0,0,1],f=start(),d=k.d||.24,u=Math.min(1,(t-k.t)/d),e=u*u*(3-2*u);s=k.s||1;
   if(k.pr){const L=Math.hypot(n[0],n[2])||1,a=Math.atan2(n[0],n[2]),dp=M.hold==="card"&&!M.stand?.02:(M.box.z1-M.box.z0)/2;faceQ(x,a,Q);lay(x,"mid",O);if(M.hold==="card"&&!M.stand)O.y=-M.box.y0;P.set(k.p[0]+n[0]/L*dp,k.p[1],k.p[2]+n[2]/L*dp)}
   else{yawQ(k.a==null?Math.atan2(n[0],n[2]):k.a,Q);if(k.tilt)Q.multiply(JB.setFromEuler(EU.set(k.tilt[0],0,k.tilt[1])));lay(x,"foot",O);P.set(k.p[0],k.p[1],k.p[2]);
    // (on a thing: on its real top, as it stands there now, not on the box round it)
    if(k.rs&&k.T){if(k.ry==null)k.ry=topUnder(k.T,x,k,P);P.y=k.ry}}
   P.set(f.x+(P.x-f.x)*e,f.y+(P.y-f.y)*e+(k.h||0)*4*e*(1-e),f.z+(P.z-f.z)*e);if(e<1)glide(e);
   if(k.T&&(k.rs||k.pr)&&!k.T.per){const m=k.T.I.model;
    // (what lies on a thing, or is stuck to it, goes where the thing goes and leans as it leans: a tent in the wind, a bus rolling to and fro)
    if(k.mi&&m){m.updateWorldMatrix(true,false);MA.multiplyMatrices(m.matrixWorld,k.mi);const w=smooth(0,1,u);HA.copy(P).applyMatrix4(MA);P.lerp(HA,w);MA.decompose(HB,JB,MS);if(MS.x>.3&&w>0){MQ.identity().slerp(JB,w);Q.premultiply(MQ)}}
    else{const c=F.cueOf(k.T);if(c){const q0=CF.posAt(c,k.t),q1=CF.posAt(c,t);P.x+=q1.x-q0.x;P.y+=q1.y-q0.y;P.z+=q1.z-q0.z}}}
   if(k.sink){const v=Math.max(0,Math.min(1,(t-k.t-d)/.34));if(v>=1){g.visible=false;x.last.copy(P);return}P.y-=k.sink*v*v;s*=1-.35*v}}
  // (a balloon at his lips: every breath makes it bigger; its neck to his mouth)
  else if(k.m==="mouth"){const H=k.c.A.I.R.head;H.getWorldPosition(P);H.getWorldQuaternion(Q);const n=5,u=Math.max(0,Math.min(1,(t-k.t)/(k.t1-k.t)))*n,i=Math.min(n-1,Math.floor(u)),f=smooth(0,.6,u-i);s=(.14+.96*(i+f)/n)*(1+.05*Math.sin(t*26)*(u<n?1:0));P.add(HA.set(0,.2,.5).applyQuaternion(Q));Q.multiply(JB.setFromAxisAngle(HA.set(1,0,0),1.25));lay(x,"mid",O);O.y=-.76}
  else if(k.m==="lift"){handPos(hc,k.h,P);const u=Math.min(1,(t-k.t)/.35),big=Math.max(1.05,Math.min(2.2,1.35/Math.max(M.box.y1-M.box.y0,M.box.x1-M.box.x0)));s=.8+(big-.8)*(1-Math.pow(1-u,3));faceQ(x,Math.atan2(cam.position.x-P.x,cam.position.z-P.z),Q);Q.multiply(JB.setFromAxisAngle(HA.set(0,0,1),Math.sin(t*2)*.05));if(M.air)lay(x,"foot",O);else{lay(x,"mid",O);P.y+=.1+(M.hold==="card"&&!M.stand?M.box.z1-M.box.z0:M.box.y1-M.box.y0)/2*s}}
  else if(k.m==="front"){const c=k.c,q=c.A.I.g.position,r=c.A.I.g.rotation.y,u=Math.min(1,(t-k.t)/.3),flat=M.hold==="card"&&!M.stand,h=flat?M.box.z1-M.box.z0:M.box.y1-M.box.y0,w=M.box.x1-M.box.x0,big=Math.min(1.95/Math.max(h,.2),2.2/Math.max(w,.2),4.5);s=.8+(big-.8)*(1-Math.pow(1-u,3));faceQ(x,r,Q);lay(x,"mid",O);P.set(q.x+Math.sin(r)*(k.d||1),q.y+.03+h/2*s,q.z+Math.cos(r)*(k.d||1));P.x+=Math.sin(t*9)*.01}
  else if(k.m==="head"){const c=k.c;if(!c){g.visible=false;return}const H=c.A.I.R.head;H.getWorldPosition(P);H.getWorldQuaternion(Q);
   if(M.wear==="face"){JB.copy(Q);HA.set(0,M.key==="glasses"?.48:M.key==="facemask"?.21:.36,M.key==="glasses"?.37:M.key==="mask"?.42:.43).applyQuaternion(Q);P.add(HA);lay(x,"mid",O);if(!M.stand){Q.multiply(JB.setFromAxisAngle(HA.set(1,0,0),Math.PI/2))}s=M.key==="mask"?1.45:1.15}
   else{HA.set(0,.6,0).applyQuaternion(Q);P.add(HA);lay(x,"foot",O);s=M.wear?1.15:.95}}
  g.position.copy(P);pv.quaternion.copy(Q);pv.scale.setScalar(s);pv.position.set(0,0,0);M.g.position.copy(O);g.scale.setScalar(1);x.last.copy(P);x.lq.copy(Q);x.lo.copy(O)}
 // the real top of a thing under the foot of an item: a ray straight down, at its middle and at four places round it
 const RC=new T.Raycaster(),EU=new T.Euler(),MA=new T.Matrix4(),MS=new T.Vector3(),MQ=new T.Quaternion();
 function topUnder(A,x,k,P){const b=x.M.box,w=Math.min(.3,(b.x1-b.x0)*.3),d=Math.min(.3,(b.z1-b.z0)*.3);let y=-1;A.I.g.updateMatrixWorld(true);for(const [dx,dz] of[[0,0],[w,0],[-w,0],[0,d],[0,-d]]){RC.set(HA.set(P.x+dx,9,P.z+dz),HB.set(0,-1,0));RC.far=10;const L=[];A.I.g.traverse(o=>{if(o.isMesh&&!o.userData.nb&&o.visible)o.raycast(RC,L)});L.forEach(h=>{if(h.point.y>y)y=h.point.y})}return y>.02&&Math.abs(y-k.p[1])<(A.k==="tent"?3:1.2)?y:k.p[1]}
 return{model3,topUnder}})();
 function itemAt(x,t){const k=CF.stepAt(x.it.keys,t),g=x.g;if(x.br)x.br.visible=false;if(x.tw)x.tw.visible=false;if(!k||k.m==="hide"||k.m==="poof"){g.visible=false;return}
  // (the umbrella: folded in his hand, then up over his head and open with a snap, leaning a little over whoever is beside him)
  if(k.m==="shade"&&x.br&&hcA){handPos(hcA,"R",TV);const u=Math.max(0,Math.min(1,(t-k.t-.28)/.34)),e=1+2.6*Math.pow(u-1,3)+1.6*Math.pow(u-1,2),b=x.br;b.visible=true;g.visible=false;b.position.copy(TV);b.rotation.set(.1+Math.sin(t*2.1)*.02,W.hero.A.I.g.rotation.y,.05+Math.sin(t*1.7)*.025,"YXZ");b.userData.open(Math.max(0,e));x.last.copy(TV);return}
  g.visible=true;if(x.M){model3(x,k,t);return}
let s=1;const hc=W.hero&&F.cueOf(W.hero.A);
  if(k.m==="pop"||k.m==="hand"){const c=k.m==="pop"?hc:k.c;if(!c){g.visible=false;return}handPos(c,k.h,TV);
   if(k.m==="pop"){const u=Math.min(1,(t-k.t)/.28);s=u<1?(1-Math.pow(1-u,3))*1.18:1;if(u>=1)s=1+.18*Math.max(0,1-(t-k.t-.28)/.25)}
   g.position.set(TV.x,TV.y-.1,TV.z);g.rotation.set(0,Math.atan2(cam.position.x-TV.x,cam.position.z-TV.z),0)}
  else if(k.m==="fly"){const u=Math.min(1,(t-k.t)/((k.t1-k.t)||.5));if(!k.from)k.from=x.last.clone();const f=k.from;g.position.set(f.x+(k.to[0]-f.x)*u,f.y+(k.to[1]-f.y)*u+4*(k.h||1)*u*(1-u),f.z+(k.to[2]-f.z)*u);g.rotation.set(u*9,u*6,0)}
  else if(k.m==="drop"){const u=Math.min(1,(t-k.t)/((k.t1-k.t)||.45));const f=k.from?{x:k.from[0],y:k.from[1],z:k.from[2]}:(k._f||(k._f=x.last.clone()));const b=Math.abs(Math.sin(u*Math.PI*1.5))*(1-u)*.6;
   g.position.set(f.x+(k.to[0]-f.x)*u,Math.max(.4,f.y+(k.to[1]+.4-f.y)*u)+b,f.z+(k.to[2]-f.z)*u);g.rotation.set(0,u*3,u<1?u*4:0)}
  else if(k.m==="at"){// out of his hand and into its place, its face turned to us (seen from the side it is only a line)
   const n=k.n||[0,0,1],L=Math.hypot(n[0],n[2])||1,u=Math.min(1,(t-k.t)/.2),e=u*u*(3-2*u);if(!k.from)k.from=x.last.clone();const f=k.from,a=k.pr?Math.atan2(n[0],n[2]):Math.max(-.5,Math.min(.5,Math.atan2(n[0]/L,n[2]/L+.9)*.5)),o=k.on||k.pr?0:.25;
   TV.set(k.p[0]+n[0]/L*o,k.p[1]+(k.on?.35:0),k.p[2]+n[2]/L*o);g.position.set(f.x+(TV.x-f.x)*e,f.y+(TV.y-f.y)*e,f.z+(TV.z-f.z)*e);g.rotation.set(0,a,0);s=.85;
   // (what is stuck on a thing, or stands on it, goes where the thing goes)
   if(k.T&&(k.rs||k.pr)&&!k.T.per){const c=F.cueOf(k.T);if(c){const q0=CF.posAt(c,k.t),q1=CF.posAt(c,t);g.position.x+=q1.x-q0.x;g.position.y+=q1.y-q0.y;g.position.z+=q1.z-q0.z}}}
  else if(k.m==="set"){const u=Math.min(1,(t-k.t)/.22),e=u*u*(3-2*u);if(!k.from){k.from=x.last.clone()}const f=k.from;g.position.set(f.x+(k.p[0]-f.x)*e,f.y+(k.p[1]+.38-f.y)*e,f.z+(k.p[2]-f.z)*e);g.rotation.set(0,Math.atan2(cam.position.x-f.x,cam.position.z-f.z)*(1-e),0)}
  else if(k.m==="lift"){handPos(hc,k.h,TV);const u=Math.min(1,(t-k.t)/.35);s=.8+((k.s||1.9)-.8)*(1-Math.pow(1-u,3));g.position.set(TV.x,TV.y-.1+.37*s,TV.z);g.rotation.set(0,Math.atan2(cam.position.x-TV.x,cam.position.z-TV.z),Math.sin(t*2)*.05)}
  else if(k.m==="front"){const c=k.c,q=c.A.I.g.position,r=c.A.I.g.rotation.y,u=Math.min(1,(t-k.t)/.3);s=.8+((k.s||2.4)-.8)*(1-Math.pow(1-u,3));g.position.set(q.x+Math.sin(r)*(k.d||1),q.y+.03+.39*s,q.z+Math.cos(r)*(k.d||1));g.rotation.set(0,r,Math.sin(t*9)*.02)}
  else if(k.m==="head"){const c=k.c;if(!c){g.visible=false;return}c.A.I.R.head.getWorldPosition(TV);g.position.set(TV.x,TV.y+1.05,TV.z);g.rotation.set(0,c.A.I.g.rotation.y,0);s=.9}
  g.scale.setScalar(s);x.last.copy(g.position)}
 /* ---- the camera ---- */
 let shotIx=-1;
 /* the camera's own path: the shot list (eased from its a to its b framing, following an actor, drifting) */
 function camRaw(t){let s=null;for(const q of F.shots){if(q.t0<=t)s=q;else break}if(!s)s=F.shots[0];if(!s)return null;
  const len=s.len||((s.t1>1e8?4:s.t1-s.t0)||1),u=Math.min(1,Math.max(0,(t-s.t0)/len)),e=u*u*(3-2*u);let E=[0,0,0],L=[0,0,0];
  for(let i=0;i<3;i++){E[i]=s.a.e[i]+(s.b.e[i]-s.a.e[i])*e;L[i]=s.a.l[i]+(s.b.l[i]-s.a.l[i])*e}
  const fol=s.fol||s.a.fol;if(fol){const p=CF.posAt(fol,t),dx=p.x-L[0],dz=p.z-L[2];E[0]+=dx;E[2]+=dz;L[0]+=dx;L[2]+=dz}
  if(s.drift){const d=s.drift,a=(d.yaw+Math.sin(t*.13)*7)*Math.PI/180,pp=(d.p+Math.sin(t*.09)*3)*Math.PI/180;L=d.c.slice();E=[L[0]+Math.sin(a)*Math.cos(pp)*d.d,L[1]+Math.sin(pp)*d.d,L[2]+Math.cos(a)*Math.cos(pp)*d.d]}
  if(W.env.indoor){E[0]=Math.max(-14.5,Math.min(14.5,E[0]))}E[1]=Math.max(.6,E[1]);return{E,L,s,e}}
 /* ---- the camera planner ----
    Every shot says what it is about (its subjects) and how it frames them (eased from its a to its b framing, maybe following
    somebody, maybe drifting). Before anything plays, every .1 s of every shot is checked against where everybody really is then,
    in the pose they really have then:
     · the lens stands in nobody and brushes nobody (.45 m all round), and stays inside the set, looking into it;
     · nobody stands right in front of the lens (nothing within 1.8 m of it in its view);
     · nobody stands in the way: whoever is nearer than the subjects covers at most a tenth of the picture;
     · every subject is in the picture (a person's whole head, a thing's middle), and nobody hides it.
    A shot that fails at any moment is moved as a whole, by one fixed turn of its whole path round what it looks at (so it never
    jumps): orbited, raised, pulled back, pushed in: the smallest move that passes every moment wins. */
 const GD=.1,GT=intro?F.acted+50:F.dur+.5,GN=Math.ceil(GT/GD)+1,GFX=new Map(),D2R=Math.PI/180;
 function xf(E,L,tf){if(!tf)return E.slice();
  if(tf.fr){const f=tf.fr;return[Math.max(-7,Math.min(7,L[0]*f[0])),Math.max(f[1],L[1]+2.6),f[2]]}
  if(!tf.dy&&!tf.dp&&tf.k===1)return E.slice();
  const vx=E[0]-L[0],vy=E[1]-L[1],vz=E[2]-L[2],h=Math.hypot(vx,vz),d=Math.hypot(h,vy)*tf.k,yw=Math.atan2(vx,vz)+tf.dy*D2R,pt=Math.max(-6*D2R,Math.min(78*D2R,Math.atan2(vy,h)+tf.dp*D2R));
  return[L[0]+Math.sin(yw)*Math.cos(pt)*d,Math.max(.6,L[1]+Math.sin(pt)*d),L[2]+Math.cos(yw)*Math.cos(pt)*d]}
 const PL=(()=>{const CK=CF.mkCheck(F,W),RW=new Array(GN),SM=new Array(GN),GR=new Uint8Array(144),SG=new Uint8Array(144),TOPY=intro?.93:.8,BOTY=-TOPY;
  const raw=i=>RW[i]||(RW[i]=camRaw(i*GD));
  // everybody at sample i: the boxes of their body in the pose they have then, and the point that must be seen (a head, a middle)
  const sample=i=>{if(SM[i])return SM[i];const t=i*GD,acts=[];
   for(const c of F.cues){const A=c.A;if(W.FLAT.test(A.k))continue;const sl=CK.at(c,t);if(!sl||!sl.length)continue;
    let y0=1e9,y1=-1e9,x=0,z=0;for(const q of sl){y0=Math.min(y0,q.y0);y1=Math.max(y1,q.y1);x+=q.x;z+=q.z}x/=sl.length;z/=sl.length;
    let key,alt=null,top=null,foot=null,lie=0;const st=A.per&&(CF.stepAt(c.Q,t)||{}).v;
    // (somebody lying on the floor: his head is where it lies, at the end of him)
    if(A.per&&W.LYING.test(st)){const p=CF.posAt(c,t),h=W.headP(A,st),a=CF.yawAt(c,t),ca=Math.cos(a),sa=Math.sin(a),hx=p.x+h[0]*ca+h[2]*sa,hz=p.z-h[0]*sa+h[2]*ca,dx=hx-x,dz=hz-z,dl=Math.hypot(dx,dz)||1,y=(p.y||0)+h[1];lie=1;
     key=[hx,y,hz];top=[hx+dx/dl*.5,y+.25,hz+dz/dl*.5];foot=[x-dx/dl*1.6,y,z-dz/dl*1.6]}
    else if(A.per){const p=CF.posAt(c,t),h=A.I.h*A.I.g.scale.x,ty=Math.min(y1,(p.y||0)+h*1.03+lift(c,t));key=[p.x,ty-.4,p.z];top=[p.x,ty+.06,p.z];foot=[p.x,y0,p.z]}else{key=[x,(y0+y1)/2,z];alt=[x,y1-.06,z]}
    acts.push({A,S:sl,key,alt,top,foot,lie,per:!!A.per||!!A.ani})}
   return SM[i]={acts}};
  // how high a pose throws the whole body by itself (a hop bounces a metre, a cheer a quarter), also while it blends out
  const LIFT={hop:.95,cheer:.24},lift=(c,t)=>{let cur=null,prv=null;for(const q of c.Q){if(q.t>t)break;if(cur&&cur.v!==q.v)prv=cur;cur=q}
   const nm=q=>q&&(typeof q.v==="string"?q.v:q.v&&q.v.p)||"";return Math.max(LIFT[nm(cur)]||0,cur&&t-cur.t<.4?LIFT[nm(prv)]||0:0)};
  // a shot's subjects; whoever rides on one or carries one belongs with it (the guest on the dallah is part of the dallah's shot)
  const GS=new Map(),subjOf=sh=>{if(GS.has(sh))return GS.get(sh);const main=new Set(sh.who||[]),fol=sh.fol||sh.a.fol;if(fol)main.add(fol.A);const all=new Set(main);
   main.forEach(A=>{(A.riders||[]).forEach(r=>all.add(r));if(A.sup)all.add(A.sup)});const co=new Set(sh.co||[]);co.forEach(A=>all.add(A));if(W.hero&&main.has(W.hero.A))(F.gear||[]).forEach(A=>all.add(A));
   const g={main,all,co,first:(sh.who&&sh.who[0])||(fol&&fol.A)};GS.set(sh,g);return g};
  // the lens: its axes, and where a point lands on the picture (x, y in -1..1; z: how far ahead)
  const lens=(E,L,fov)=>{let fx=L[0]-E[0],fy=L[1]-E[1],fz=L[2]-E[2];const fl=Math.hypot(fx,fy,fz)||1;fx/=fl;fy/=fl;fz/=fl;let rx=-fz,rz=fx;const rl=Math.hypot(rx,rz);if(rl<1e-4){rx=1;rz=0}else{rx/=rl;rz/=rl}
   const ux=-rz*fy,uy=rz*fx-rx*fz,uz=rx*fy,tv=Math.tan(fov*D2R/2),th=tv*16/9;
   return{E,c:(x,y,z)=>{const dx=x-E[0],dy=y-E[1],dz=z-E[2];return[dx*rx+dz*rz,dx*ux+dy*uy+dz*uz,dx*fx+dy*fy+dz*fz]},tv,th}};
  const NEAR=.08,ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  // how much of the picture a body covers (a 16×9 grid of the frame, each box of the body projected, cut at the lens)
  const cover=(P,S)=>{GR.fill(0);return fill(P,S,GR)/144};
  const fill=(P,S,GR)=>{let n=0;
   for(const q of S){const C=[];for(let k=0;k<8;k++){const u=(k&1?1:-1)*q.hx,v=(k&2?1:-1)*q.hz,wx=q.x+u*q.c+v*q.s,wz=q.z-u*q.s+v*q.c;C.push(P.c(wx,k&4?q.y1:q.y0,wz))}
    let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,any=false;const add=p=>{const X=p[0]/(p[2]*P.th),Y=p[1]/(p[2]*P.tv);x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);any=true};
    for(const p of C)if(p[2]>NEAR)add(p);
    for(const [a,b] of ED){const p=C[a],r=C[b];if((p[2]>NEAR)!==(r[2]>NEAR)){const u=(NEAR-p[2])/(r[2]-p[2]);add([p[0]+(r[0]-p[0])*u,p[1]+(r[1]-p[1])*u,NEAR])}}
    if(!any||x1<-1||x0>1||y1<-1||y0>1)continue;
    const gx0=Math.max(0,Math.floor((x0+1)*8)),gx1=Math.min(15,Math.ceil((x1+1)*8)-1),gy0=Math.max(0,Math.floor((y0+1)*4.5)),gy1=Math.min(8,Math.ceil((y1+1)*4.5)-1);
    for(let gy=gy0;gy<=gy1;gy++)for(let gx=gx0;gx<=gx1;gx++){const k=gy*16+gx;if(!GR[k]){GR[k]=1;n++}}}
   return n};
  const dist=(q,E)=>{const cd=W.cdist(q,E[0],E[2]),vg=Math.max(0,q.y0-E[1],E[1]-q.y1);return Math.hypot(Math.max(0,cd),vg)};
  // does the line from the lens to a point pass through this box (its first and last .3 m aside)?
  const segHit=(q,E,K)=>{const len=Math.hypot(K[0]-E[0],K[1]-E[1],K[2]-E[2]);if(len<.7)return false;
   const ax=E[0]-q.x,az=E[2]-q.z,bx=K[0]-q.x,bz=K[2]-q.z,u0=ax*q.c-az*q.s,v0=ax*q.s+az*q.c,u1=bx*q.c-bz*q.s,v1=bx*q.s+bz*q.c;
   let t0=.3/len,t1=1-.3/len;for(const [o,d,lo,hi] of[[u0,u1-u0,-q.hx,q.hx],[v0,v1-v0,-q.hz,q.hz],[E[1],K[1]-E[1],q.y0,q.y1]]){
    if(Math.abs(d)<1e-9){if(o<lo||o>hi)return false;continue}let a=(lo-o)/d,b=(hi-o)/d;if(a>b){const w=a;a=b;b=w}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false}
   return true};
  // what is wrong with the picture at sample i, if the shot is moved by tf (0: nothing)
  const bad=(i,tf,sh,lv)=>{const r=raw(i);if(!r)return 0;const L=r.L,E=xf(r.E,L,tf);
   if(E[1]<.59)return 1;const hx=E[0]-L[0],hz=E[2]-L[2],hh=Math.hypot(hx,hz);
   if(hh>.5&&hz<-.08*hh)return 2;                                                       // it looks out of the set (its open front)
   if(Math.atan2(E[1]-L[1],hh)>58*D2R)return 9;                                         // straight down on their heads
   if(W.env.indoor&&(Math.abs(E[0])>14.6||E[2]<-6.6||E[1]>9)||W.env.wall!=null&&E[2]<W.env.wall+.5)return 2;
   const sm=sample(i),fov=sh.a.f+(sh.b.f-sh.a.f)*r.e,P=lens(E,L,fov),G=subjOf(sh);
   let dS=Math.hypot(L[0]-E[0],L[1]-E[1],L[2]-E[2]);const keys=[];
   for(const a of sm.acts)if(G.main.has(a.A)){keys.push(a);dS=Math.min(dS,Math.hypot(a.key[0]-E[0],a.key[1]-E[1],a.key[2]-E[2]))}
   let sgn=-1;const subj=()=>{if(sgn<0){SG.fill(0);sgn=0;for(const a of sm.acts)if(G.all.has(a.A))sgn+=fill(P,a.S,SG)}return sgn};
   for(const a of sm.acts){let dm=1e9;for(const q of a.S){const d=dist(q,E);if(d<dm)dm=d}
    if(dm<(lv||!(a.per||a.A.gear)?.45:.9))return 3;                                                                   // in somebody, or brushing him
    if(dm<(sh.place?1.3:1.8)&&cover(P,a.S)>0)return 4;if(sh.place)continue;   // (the picture of a place: legs and wheels round it are just what is round it)
                                                     // right in front of the lens
    if(lv<3&&dm<dS+1.5){const cv=cover(P,a.S);
     if(!G.all.has(a.A)){                                                                 // somebody else taking the picture:
      if(a.per&&cv>(lv>1?.42:sh.cu&&dm>dS?lv?.45:.24:.3))return 5;                                                           //  somebody else filling half of it (a bus behind him is only the background)
      if(dm<dS-.3){if(!G.main.size){if(cv>.25)return 5}                                   //  a wide shot is about everybody: only a big one
       else if(cv>.3||!lv&&sh.ins&&cv>.13)return 5;                                                             //  a big one in front
       else if(!lv&&cv>(a.per?.1:.16)){const n=subj();if(n){let ov=0;for(let k=0;k<144;k++)if(GR[k]&&SG[k])ov++;if(ov>Math.max(3,n*.3))return 5}}}}  //  hiding a third of the subject
     if(a.A.per&&cv>(sh.cu&&G.main.has(a.A)?.97:lv>1?.5:.42))return 8;                    // (a close-up of a face may: that is what it is for)
     if(!lv&&a.A.per&&!G.main.has(a.A)&&!(sh.near&&G.co.has(a.A))&&cv>.07){const u=P.c(a.top[0],a.top[1],a.top[2]),X=u[0]/(u[2]*P.th),Y=u[1]/(u[2]*P.tv);if(u[2]<.5||Math.abs(X)>1.02||Y>TOPY+.1||Y<BOTY+.12)return 10}}                                                         // one person filling the picture
    // nobody is shown as a body without a head, however far behind he stands: if two of his feet, knees, hips and chest are in
    // the picture, so is his whole head (a tiny figure far off may be cut in the last resort)
    if(lv<2&&a.top&&!G.main.has(a.A)&&!(sh.near&&G.co.has(a.A))/* (a close look at what his hands are at) */){const u=P.c(a.top[0],a.top[1],a.top[2]),f=P.c(a.foot[0],a.foot[1],a.foot[2]);if(u[2]>.5&&f[2]>.5){const ux=u[0]/(u[2]*P.th),uy=u[1]/(u[2]*P.tv),wx=f[0]/(f[2]*P.th),wy=f[1]/(f[2]*P.tv);
      // (nor as a head poking up from the bottom of the picture, in front of what it is about)
      if(!a.lie&&dm<dS&&Math.abs(ux)<1.04&&uy>BOTY+.06&&uy<TOPY&&wy+(uy-wy)*.5<BOTY-.02)return 10;
      if(Math.abs(ux-wx)+Math.abs(uy-wy)>(lv?.6:.26)){let n=0;for(const k of[.1,.35,.6,.8])if(Math.abs(wx+(ux-wx)*k)<.97&&Math.abs(wy+(uy-wy)*k)<TOPY+.03)n++;if(n>1&&(Math.abs(ux)>(lv?1:.95)||uy>TOPY+.05||a.lie&&uy<BOTY-.04))return 10}}}}
   if(sh.place){let n=0;for(const p of sh.pts){const k=P.c(p[0],p[1],p[2]);if(k[2]<.5||Math.abs(k[0]/(k[2]*P.th))>.94||Math.abs(k[1]/(k[2]*P.tv))>TOPY-.06||sm.acts.some(b=>b.S.some(q=>segHit(q,E,p))))n++}return n>sh.pts.length*(lv?.8:.55)?7:0}
   for(const a of keys){const k=P.c(a.key[0],a.key[1],a.key[2]);if(k[2]<.5)return 6;const X=k[0]/(k[2]*P.th),Y=k[1]/(k[2]*P.tv);
    if(a.top){const u=P.c(a.top[0],a.top[1],a.top[2]);if(u[2]<.5||u[1]/(u[2]*P.tv)>TOPY-.04||Math.abs(X)>.92||Y<BOTY+.05)return 6}  // a subject's whole head in the picture (clear of the bars)
    else if(Math.abs(X)>.9||Y>TOPY-.05||Y<BOTY+.05)return 6}                                 // a thing's middle in it
   // nobody hides a subject (another subject neither: the hero cheering right in front of the guest hides him too); a thing
   // with somebody on it is seen if its middle, its top or a head on it is (in the last resort only the first subject must be)
   if(lv<3)for(const a of keys){if(lv>=2&&a.A!==G.first)continue;const own=new Set([a.A].concat(a.A.riders||[]));if(a.A.sup)own.add(a.A.sup);
    const hid=K=>{for(const b of sm.acts){if(own.has(b.A)||G.all.has(b.A)&&!G.main.has(b.A)&&!G.co.has(b.A))continue;for(const q of b.S)if(segHit(q,E,K))return true}return false};
    const ks=[a.key];if(a.alt)ks.push(a.alt);(a.A.riders||[]).forEach(r=>{const ra=sm.acts.find(x=>x.A===r);if(ra)ks.push(ra.key)});
    if(ks.every(hid))return 7                                                             // hidden behind somebody
    // (the last picture of the film is about him, all of him: not a face over somebody's shoulder)
    if(sh.full&&a.A===G.first&&a.foot&&!a.lie){const hx2=L[2]-E[2],hz2=E[0]-L[0],hl=Math.hypot(hx2,hz2)||1,sx=hx2/hl*.26,sz=hz2/hl*.26,y0=a.foot[1],hh=a.top[1]-y0;let n=0;
     for(const [h,w] of FULL)if(hid([a.key[0]+sx*w,y0+hh*h,a.key[2]+sz*w]))n++;if(n>(lv>1?5:lv?3:2))return 7}}
   return 0};
  const FULL=[[.76,-1],[.76,1],[.6,0],[.46,-1],[.46,1],[.3,0],[.16,0]],SOFT=new Set([5,7,8,10]),NONE={},groups=new Map();for(let i=0;i<GN;i++){const r=raw(i);if(!r)continue;if(!groups.has(r.s))groups.set(r.s,[]);groups.get(r.s).push(i)}
  const plan=(sh,idx)=>{const G=subjOf(sh),one=G.main.size===1&&!(sh.fol||sh.a.fol)?[...G.main][0]:null,oc=one&&one.per&&F.cueOf(one);
   // (how far round from his face the lens is, in the middle of the shot)
   const im=idx[idx.length>>1],r=raw(im),p=oc&&CF.posAt(oc,im*GD),yw=oc?CF.yawAt(oc,im*GD):0,away=tf=>{if(!oc)return 0;const E=xf(r.E,r.L,tf),dx=E[0]-p.x,dz=E[2]-p.z,dl=Math.hypot(dx,dz)||1;return Math.acos(Math.max(-1,Math.min(1,(dx*Math.sin(yw)+dz*Math.cos(yw))/dl)))};
   const fails=idx.filter(i=>bad(i,null,sh,0));if(!fails.length&&!(sh.cu&&away(null)>1.05))return null;
   const order=fails.concat(idx.filter(i=>!fails.includes(i)));let pick=null,cams=CAMS.map(tf=>[tf,tf.c]);
   const back=tf=>{const df=oc?away(tf):0;return df/Math.PI*.8+(df>1.75?2.5:0)};                        // (what it costs not to see his face)
   if(oc)cams=CAMS.map(tf=>[tf,tf.c+(tf.fr?0:back(tf))]).sort((a,b)=>a[1]-b[1]);
   // the moment the shot is there for (sh.key) must be in plain sight from first to last; on the way to it (and for a blink in any other shot)
   // somebody may pass in front of him or be cut at the edge: that is only life, and better than watching it all from a bad place
   const inKey=i=>sh.key?i*GD>=sh.key[0]-.06&&i*GD<=sh.key[1]+.06:false,most=sh.key?.5:.1,
    rate=(tf,lv,top)=>{let s=0,n=0;for(const i of order){const b=bad(i,tf,sh,lv);if(!b)continue;if(sh.ent&&(b===6||b===10)&&i*GD<sh.key[0]-.06){s+=.3;continue}/* (he drops into the picture) */if(!SOFT.has(b)||inKey(i)||bad(i,tf,sh,3))return 1e9;n++;s+=b===10?4:2.4;if(n>idx.length*most||s/idx.length>=top)return 1e9}return s/idx.length};
   for(const lv of[0,1,2]){let bc=1e9;if(!lv){const c=rate(null,0,1e9)+back(null);if(c<1e9){bc=c;pick=NONE}}
    for(const [tf,c0] of cams){if(c0>=bc)break;const c=c0+rate(tf,lv,bc-c0);if(c<bc){bc=c;pick=Object.assign(lv?{lv}:{},tf)}}if(pick)break}
   if(pick===NONE){if(sh.cu&&away(null)>1.25)return{drop:1};return null}
   if(!pick){let bn=1e9;const go=tf=>{let n=0;for(const i of idx){const b=bad(i,tf,sh,2);if(b)n+=b===6||b===2?2.5:b===3||b===4||b===1?4:1;if(n>=bn)break}if(n<bn){bn=n;pick=Object.assign({},tf,{n})}};for(let j=0;j<cams.length;j+=3)go(cams[j][0]);if(bn>2)for(let j=0;j<cams.length;j++)if(j%3)go(cams[j][0]);
    // (nothing passes: the least bad, and that one from a step or two further back if it is better so)
    if(pick&&pick.n&&!pick.fr){const p0=pick;for(const m of[1.12,1.25,1.4,1.6])for(const dp of[0,8])go(Object.assign({},p0,{k:(p0.k||1)*m,dp:(p0.dp||0)+dp}))}}
   if(sh.cu&&(pick.n||away(pick)>1.25))pick.drop=1;
   return pick};
  for(const [sh,idx] of groups){const pick=plan(sh,idx);if(!pick)continue;
   // a cutaway to a face that cannot be shown from the front is no cutaway at all: the shot before it simply goes on
   if(pick.drop){const j=F.shots.indexOf(sh),pv=F.shots[j-1],pi=groups.get(pv);if(pi){F.shots.splice(j,1);pv.t1=sh.t1;pi.push(...idx);for(const i of pi)RW[i]=null;GFX.delete(pv);const p2=plan(pv,pi);if(p2)GFX.set(pv,p2);continue}}
   if(pick.k||pick.fr)GFX.set(sh,pick)}
  return{sample,bad,raw,subjOf}})();
 function camAt(t){const r=camRaw(t);if(!r)return;const{L,s,e}=r,E=xf(r.E,L,GFX.get(s));
  let sh=0;for(const k of F.shk){const v=t-k[0];if(v>=0&&v<k[2])sh+=k[1]*(1-v/k[2])}
  if(sh>0){E[0]+=Math.sin(t*61)*sh*.25;E[1]+=Math.sin(t*47+1)*sh*.18;L[0]+=Math.sin(t*53+2)*sh*.12}
  E[1]=Math.max(.6,E[1]);
  cam.position.set(E[0],E[1],E[2]);cam.lookAt(L[0],L[1],L[2]);const f=s.a.f+(s.b.f-s.a.f)*e;if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}
  if(s!==shotIx){shotIx=s}}
 /* ---- the whole world at time t ---- */
 const hcue=W.hero?F.cueOf(W.hero.A):null;
 // (what a tug adds to a thing is taken off again before the next picture: it must never add up)
 const WB=[];function unwob(){while(CUT.length){const[m,d]=CUT.pop();m.position.x+=d}while(WB.length){const [m,x,y,z]=WB.pop();m.position.x-=x;m.position.y-=y;m.rotation.z-=z}}
 function wobAt(t){(F.wob||[]).forEach(w=>{if(t<w.t0||t>w.t1)return;const m=w.A.I.model,s=w.s||1,up=w.k==="lift",x=w.k==="pull"?Math.sin(t*18)*.03*s:0,y=up?Math.max(0,Math.sin((t-w.t0)*3))*.06*s:0,z=up?0:Math.sin(t*26)*.035*s;m.position.x+=x;m.position.y+=y;m.rotation.z+=z;WB.push([m,x,y,z])})}
 /* what a helper's machine does: its wheels roll by the road it covers, its boom, its beam, its bucket and its flame go where the film sends them */
 const sm01=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
 function machine(c,t,p){const A=c.A,I=A.I,R=I.R,g=I.g,s=g.scale.x||1;
  if(R.wheels&&R.wr){const a=c.P[0],y=g.rotation.y,d=(p.x-a.x)*Math.cos(y)-(p.z-a.z)*Math.sin(y);R.wheels.forEach(w=>{w.rotation.z=-d/(R.wr*s)})}
  if(R.feet)R.feet(sm01((t-(c.P[1]?c.P[1].t:0)+.1)/.45));                                                    // (a crane puts its feet down once it has stopped)
  if(!c.X)return;for(const kd of["aim","beam","open","flame"]){if(!R[kd])continue;let e=null,k=0;for(const x of c.X){if(x.k!==kd)continue;e=e||x;const d=x.d||.6,q=Math.min(sm01((t-x.t0)/d),sm01((x.t1-t)/d));if(q>k){k=q;e=x}}if(!e)continue;
   if(kd==="aim"){let P=e.p;if(e.c){const q=CF.posAt(e.c,t);P=[q.x+P[0],q.y+P[1],q.z+P[2]]}const dx=P[0]-g.position.x,dz=P[2]-g.position.z,cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y);
    R.aim({x:(dx*cs-dz*sn)/s,y:(P[1]-g.position.y)/s,z:(dx*sn+dz*cs)/s,top:e.top!=null?(e.top-g.position.y)/s:undefined},k)}
   else if(kd==="beam"){let L=e.len;if(e.c)L=Math.max(.2,g.position.y-CF.posAt(e.c,t).y-(e.dy||0));R.beam(k*(e.v||1),L/s,(e.r||1.6)/s)}
   else R[kd]((e.v0||0)+((e.v==null?1:e.v)-(e.v0||0))*k)}}
 // ropes between two places that move: a hook, a hand, or the very point of a thing where it is tied (A, w: there and then, tk). sl: how slack it
 // hangs, [[when, how much], …] (slack enough, it lies on the ground); tw: when it is pulled tight and hums; snap: when it breaks in two
 const RN=26,RM4=new T.Matrix4(),RS=new T.Vector3(),RQ=new T.Quaternion(),RP=Array.from({length:RN+1},()=>new T.Vector3());
 const ROPE=(F.ropes||[]).map(r=>{const ge=r.cloth?new T.BoxGeometry(.34,1,.035):new T.CylinderGeometry(r.hose?.048:.068,r.hose?.048:.068,1,7),mt=MD3.std({color:0xffffff}),m=new T.InstancedMesh(ge,mt,RN),k0=new T.Color(r.cloth?0xf6f3ec:r.col||0x8a5c34),k1=r.cloth?new T.Color(0xc8162b):new T.Color(r.col||0x8a5c34).lerp(new T.Color(0xffe6b8),r.hose?.1:.34);for(let i=0;i<RN;i++)m.setColorAt(i,i%2?k0:k1);own.push(ge,mt,m);m.userData.nb=1;m.frustumCulled=false;m.castShadow=true;m.visible=false;scene.add(m);return{r,m}}),RA=V(),RB=V(),RU=new T.Vector3(0,1,0);
 function endOf(e,t,v){if(e.par){e.par.updateWorldMatrix(true,false);return v.copy(e.lo).applyMatrix4(e.par.matrixWorld)}if(e.w)return v.set(e.w[0],e.w[1],e.w[2]);if(!e.c)return v.set(e.p[0],e.p[1],e.p[2]);const I=e.c.A.I;if(e.a==="hook"&&I.R.hook)return I.R.hook.getWorldPosition(v);if(e.a==="hand"&&I.R.hand)return I.R.hand.getWorldPosition(v);const q=CF.posAt(e.c,t),p=e.p||[0,1,0];return v.set(q.x+p[0],q.y+p[1],q.z+p[2])}
 const slackAt=(r,t)=>{const L=r.sl;if(!L||!L.length)return 0;let v=L[0][1];for(let i=1;i<L.length;i++){if(t>=L[i][0]){v=L[i][1];continue}v=L[i-1][1]+(L[i][1]-L[i-1][1])*sm01((t-L[i-1][0])/(L[i][0]-L[i-1][0]));break}return v};
 // from P to Q, sagging s in the middle, never under the ground; the slack of it wanders a little on the floor
 function line(P,Q,s,n0,n1,hum){const dx=Q.x-P.x,dz=Q.z-P.z,l=Math.hypot(dx,dz)||1,n=n1-n0;for(let i=0;i<=n;i++){const u=i/n,k=4*u*(1-u),w=k*(Math.sin(u*9.4)*Math.min(.34,s*.22)+hum*Math.sin(u*Math.PI));RP[n0+i].set(P.x+dx*u-dz/l*w,Math.max(Math.min(P.y,Q.y,.085),P.y+(Q.y-P.y)*u-k*s+hum*k*.5),P.z+dz*u+dx/l*w)}}
 function ropesAt(t){for(const{r,m}of ROPE){m.visible=t>=r.t0&&t<r.t1;if(!m.visible)continue;[r.a,r.b].forEach(e=>{if(e.c)e.c.A.I.g.updateMatrixWorld(true)});endOf(r.a,t,RA);endOf(r.b,t,RB);const cut=r.snap!=null&&t>=r.snap;let gap=-1;
   if(cut){// (it breaks: each half whips back and falls to the ground beside what it is tied to)
    const u=Math.min(1,(t-r.snap)/.62),d=RA.distanceTo(RB),e=1-(1-u)*(1-u),H2=RN>>1;TV.lerpVectors(RA,RB,.5-.16*e);TV.y=Math.max(.075,(RA.y+RB.y)/2+Math.sin(u*Math.PI)*.55-(RA.y+RB.y)/2*u*u);TV2.lerpVectors(RB,RA,.5-.16*e);TV2.y=TV.y;line(RA,TV,.12*e*Math.min(3,d),0,H2,0);line(TV2,RB,.12*e*Math.min(3,d),H2,RN,0);gap=H2}
   else{const u=r.g0?1:Math.min(1,(t-r.t0)/.3);if(u<1)RB.lerpVectors(RA,RB,u);const q=r.tw!=null&&t>r.tw?t-r.tw:-1;line(RA,RB,slackAt(r,t)*RA.distanceTo(RB),0,RN,q>=0&&q<1.4?.13*Math.exp(-3.6*q)*Math.sin(q*34):0)}
   for(let i=0;i<RN;i++){const a=RP[i],b=RP[i+1],L=a.distanceTo(b);TV.addVectors(a,b).multiplyScalar(.5);if(i===gap||L<1e-4){RM4.makeScale(1e-5,1e-5,1e-5)}else{TV2.subVectors(b,a).normalize();RQ.setFromUnitVectors(RU,TV2);RM4.compose(TV,RQ,RS.set(1,L*1.12,1))}m.setMatrixAt(i,RM4)}m.instanceMatrix.needsUpdate=true}}
 const RID=F.cues.filter(c=>c.A.sup&&!c.supT),YUP=new T.Vector3(0,1,0),QA=new T.Quaternion(),QB=new T.Quaternion();
 const healAt=t=>{const M=F.meter;if(intro||!M.length)return 1;let v=M[0][1],p=v;for(const m of M)if(m[0]<=t){p=v;v=t-m[0]<1.1?p+(m[1]-p)*(k=>k*k*(3-2*k))((t-m[0])/1.1):m[1]}return Math.max(.3,Math.min(1.25,.3+.7*v/9))};
 // how far it has driven by then, round every bend of its way
 function odo(c,t){let s=0;const P=c.P;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],d=Math.hypot(b.x-a.x,b.z-a.z);if(t>=b.t)s+=d;else{s+=d*Math.max(0,(t-a.t)/((b.t-a.t)||1));break}}return s}
 function actAt(t){const hl=healAt(t);
  unwob();
  for(const c of F.cues){const A=c.A,I=A.I,p=CF.posAt(c,t);I.g.position.set(p.x,p.y,p.z);if(A.sup||c.ride||c.tf)I.g.rotation.set(0,CF.yawAt(c,t),0);else I.g.rotation.y=CF.yawAt(c,t);
   if(c.shr){A.s0=A.s0||I.g.scale.x;I.g.scale.setScalar(A.s0*(1-.84*sm01((t-c.shr[0])/(c.shr[1]-c.shr[0]))))}                  // (up the beam it goes, smaller and smaller)
   if(c.bob)I.g.position.y+=Math.sin(t*1.9)*c.bob;                                        // (what hangs in the air is never quite still)
   if(c.hid){I.g.visible=!c.hid.some(h=>t>=h[0]&&t<h[1]);if(!I.g.visible)continue}   // (he is away: at home, at the shop…)
   if(!A.gear&&!c.pop){if(A.help||c.on){I.g.visible=!!c.on&&t>=c.on[0]&&t<=c.on[1];if(!I.g.visible)continue}}
   else if(c.on){const a=(t-c.on[0])/.34,b=(c.on[1]-t)/.2,g=I.g;g.visible=a>0&&b>0;if(!g.visible)continue;
    const k=Math.min(a<1?1+2.7*Math.pow(a-1,3)+1.7*Math.pow(a-1,2):1,b<1?b*b*(3-2*b):1);g.scale.setScalar(A.s0*Math.max(.02,k));
    if(A.board){const up=Math.max(0,Math.min(1,(p.y-.05)/.8));I.model.rotation.set(-Math.PI/2+up*.24,0,Math.sin(t*2.4)*.05*up)}}   // (in the air it tips toward us: we see what he is standing on)
   if(c.grow){const u=Math.max(0,Math.min(1,(t-c.grow[0])/(c.grow[1]-c.grow[0])));if(I.R.grow)I.R.grow(u);else{const n=6,k=Math.min(n,u*n),i=Math.floor(k),f=k-i;I.g.scale.y*=Math.max(.05,Math.min(1,(i+Math.min(1,f*2.6))/n))}}   // (it goes up piece by piece)
   const sk=CF.stepAt(c.S,t);if(sk&&sk!==c._sk){c._sk=sk;if(A.per||A.ani){if(I.st!==sk.v)I.set(sk.v)}else applyState(c,sk,t)}
   if(A.per){// the pose (and the blend into it from the pose before) is a pure function of time: seeking shows the same frame as playing
    const Q=c.Q;let qi=0;for(let i=0;i<Q.length;i++){if(Q[i].t<=t)qi=i;else break}const q=Q[qi],R=I.R,nm=v=>v==="sit"&&I.sitF?"sitf":v;I.mood=q.v;
    // (what the rig is told: how high above the floor he is, and his steps, now and a moment ago: his clothes follow his legs)
    const rig=tt=>{R.seat=W.seatOf(A,CF.posAt(c,tt).y);R.G=CF.gait(c,tt);R.G2=CF.gait(c,tt-.085,1)};
    if(qi>0&&t-q.t<.32&&t>=q.t){c._sn=c._sn||{};let sn=c._sn[qi];if(!sn){rig(q.t-.001);R._ps=nm(Q[qi-1].v);R._bf=null;MD3.pose(R,nm(Q[qi-1].v),q.t,I.ph);sn=c._sn[qi]=R._lp}R._ps=nm(q.v);R._bf=sn;R._bt=q.t+I.ph;R._bfs=nm(Q[qi-1].v)}
    else{R._ps=nm(q.v);R._bf=null}
    rig(t)}
   else if(A.ani){const q=CF.stepAt(c.Q,t);I.mood=q?q.v:I.st;I.R.G=CF.trot(c,t)}
   if(!A.per&&!A.ani){premorph(c);if(!intro&&!A.gear&&!A.help){// what is wrong with it shows as much as the meter says: right steps make a fire, smoke or a leak die down before our eyes, wrong ones feed it
     const hl=healAt(t)*(c.hush&&t>=c.hush[0]&&t<=c.hush[1]?.3:1);I.heal=hl;for(const e of I.emit){if(!e)continue;if(e.s1==null)e.s1=e.s;e.s=e.s1*hl}}}
   if(I.R.can)I.R.air=Math.max(0,Math.min(1,(p.y-.25)/1.1));   // (his parachute, as long as he is in the air)
   MD3.upd(I,t);if(c.noBox&&I.R.box)I.R.box.visible=false;if(!A.per&&!A.ani)morph(c,t);if(A.help)machine(c,t,p);else if(c.roll!=null&&I.R.wheels&&I.R.wr){const a=CF.posAt(c,c.roll),y=I.g.rotation.y,d=c.odo?odo(c,t):(p.x-a.x)*Math.cos(y)-(p.z-a.z)*Math.sin(y);if(t>=c.roll&&(c.rollT==null||t<c.rollT))I.R.wheels.forEach(w=>{w.rotation.z=-d/(I.R.wr*(I.g.scale.x||1))})}if(I.heal!=null&&I.anim&&I.anim.flick)I.anim.flick.intensity*=hl}
  // whoever is up on something that rocks or skids goes with it, tilt and all (the man on the slipping ladder)
  for(const c of RID){const A=c.A,S=A.sup,a=S.I.anim;const kf=c.off?Math.max(0,Math.min(1,1-(t-c.offT+.5)/.2)):1;if(!a||!(a.slip||a.shake)||!kf)continue;/* (he lets go of it as he jumps) */const m=S.I.model,g=A.I.g,sg=S.I.g,ya=g.rotation.y,sy=sg.rotation.y;
   TV.copy(g.position).sub(sg.position).applyAxisAngle(YUP,-sy).applyEuler(m.rotation).add(m.position).applyAxisAngle(YUP,sy).add(sg.position);g.position.lerp(TV,kf);
   QA.setFromAxisAngle(YUP,sy).multiply(QB.setFromEuler(m.rotation)).multiply(QB.setFromAxisAngle(YUP,ya-sy));g.quaternion.slerp(QA,kf)}
  shapeAt(t);if(TIN.length)tintsAt(t);wobAt(t);for(const c of RDS)for(const r of c.ride){const k=Math.min(r.t1>r.t0?sm01((t-r.t0)/(r.t1-r.t0)):t>=r.t0?1:0,r.t3>r.t2?1-sm01((t-r.t2)/(r.t3-r.t2)):t<=r.t3?1:0);if(k>0)onIt(c,r.c,k,t,r.seat)}
  for(const c of HLD){const h=c.held;if(t>=h.t2||!c.A.I.g.visible)continue;const R=h.c.A.I.R,g=c.A.I.g;h.c.A.I.g.updateMatrixWorld(true);R.hand.getWorldPosition(TV);R.handL.getWorldPosition(VP);VP.add(TV).multiplyScalar(.5);VP.y+=h.up;
   if(t<=h.t1)g.position.copy(VP);else{const u=Math.min(1,(t-h.t1)/(h.t2-h.t1)),k=h.g?u:sm01(u),ky=h.g?u*u:k,q=c.P[c.P.length-1];if(h.g){if(!h.at){h.at=VP.clone()}VP.copy(h.at)}g.position.set(VP.x+(q.x-VP.x)*k,VP.y+(q.y-VP.y)*ky,VP.z+(q.z-VP.z)*k)}}
  // (what is pumped, cranked, filled: cine3d-tools.js says how far it is at every moment; the handle is wherever his hands are)
  for(const q of(F.tracks||[])){const R=q.A.I.R,L=q.L;if(!R[q.k]||!q.A.I.g.visible||!L.length)continue;let v=L[0][1];for(let i=1;i<L.length;i++){if(t>=L[i][0]){v=L[i][1];continue}if(t>L[i-1][0])v=L[i-1][1]+(L[i][1]-L[i-1][1])*sm01((t-L[i-1][0])/(L[i][0]-L[i-1][0]));break}if(R[q.k])R[q.k](v)}
  for(const c of GRB){const h=c.grab,R=c.A.I.R,g=c.A.I.g;if(!g.visible||!R[h.f])continue;const k=Math.min(1,(t-h.t0)/.2,(h.t1+.25-t)/.25);if(k<=0){R[h.f](null);continue}const HR=h.c.A.I.R;h.c.A.I.g.updateMatrixWorld(true);HR.hand.getWorldPosition(TV);HR.handL.getWorldPosition(VP);VP.add(TV).multiplyScalar(.5);g.updateMatrixWorld(true);R[h.f](g.worldToLocal(VP))}
  if(ROPE.length)ropesAt(t)}
 /* a thing turned over, blown up, shrunk… (c.tf), turned into another (c.skin) or cut in two (c.cut): done to the whole of it, last of all */
 const TQ1=new T.Quaternion(),TQ2=new T.Quaternion(),XA=new T.Vector3(1,0,0),ZA=new T.Vector3(0,0,1),TO=V();
 const SHP=F.cues.filter(c=>c.tf&&c.tf.length||c.skin||c.cut||c.wk);
 SHP.forEach(c=>{const g=c.A.I.g;if(c.skin){const q=c.skin.A.I.g;scene.remove(q);const k=q.scale.x/(c.A.s0||g.scale.x||1);q.scale.setScalar(k);q.position.set(0,0,0);q.rotation.set(0,0,0);q.visible=false;g.add(q);c.sg=q}
  if(c.cut){const m=c.A.I.model,tw=m.clone(true),pl=[new T.Plane(),new T.Plane()];[m,tw].forEach((M,i)=>M.traverse(o=>{if(!o.isMesh)return;const f=x=>{const y=x.clone();y.onBeforeCompile=x.onBeforeCompile;y.customProgramCacheKey=x.customProgramCacheKey;y.userData.keep=0;y.side=T.DoubleSide;y.clippingPlanes=[pl[i]];y.clipShadows=true;own.push(y);return y};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)}));tw.visible=false;g.add(tw);c.tw=tw;c.pl=pl}});
 function shapeAt(t){for(const c of SHP){const A=c.A,I=A.I,g=I.g;if(!g.visible)continue;
  if(c.sg){const on=t>=c.skin.t;c.sg.visible=on;I.model.visible=!on;if(on){const u=Math.min(1,(t-c.skin.t)/.45),e=1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2);c.sg.scale.setScalar((c.sg.k0=c.sg.k0||c.sg.scale.x)*Math.max(.05,e));for(const x of I.emit)if(x&&x.s1!=null)x.s=0}}
  if(c.wk&&I.R.wheels){const k=1+(c.wk.k-1)*sm01((t-c.wk.t)/c.wk.d);I.R.wheels.forEach(w=>w.scale.setScalar(k));g.position.y+=(I.R.wr||.6)*(k-1)*g.scale.y*.92}
  const v=CF.tfAt(c,t);if(!v&&A.k0)g.scale.setScalar(A.k0);if(v){const S=c.S;let st=A.st0;for(const q of S)if(q.t<=t)st=q.v;const sl=c.skin&&t>=c.skin.t?c.skin.A.sl:A.per?W.poseSl(I,(CF.stepAt(c.Q,t)||{v:"stand"}).v):A.ani?W.stateSl(A,(CF.stepAt(c.Q,t)||{v:A.st0}).v):W.stateSl(A,st),o=CF.tfSl(sl,v).o;
   const k=c.shr||c.on&&(A.gear||c.pop)?g.scale.x:(A.k0=A.k0||g.scale.x);g.scale.set(k*v.s[0],k*v.s[1],k*v.s[2]);g.position.add(TO.set(o[0],o[1],o[2]).applyAxisAngle(YUP,g.rotation.y));
   if(v.rx||v.rz){TQ1.setFromAxisAngle(YUP,CF.yawAt(c,t)).multiply(TQ2.setFromAxisAngle(XA,v.rx)).multiply(TQ2.setFromAxisAngle(ZA,v.rz));g.quaternion.copy(TQ1)}}
  if(c.cut){const u=sm01((t-c.cut.t)/c.cut.d),on=t>=c.cut.t,m=I.model,tw=c.tw;tw.visible=on&&m.visible;if(on){tw.position.copy(m.position);tw.quaternion.copy(m.quaternion);tw.scale.copy(m.scale);const d=c.cut.w*u/(g.scale.x||1);m.position.x-=d;tw.position.x+=d;g.updateMatrixWorld(true);
    TO.set(1,0,0).applyQuaternion(g.quaternion);const e=TO.dot(g.position);c.pl[0].normal.copy(TO).negate();c.pl[0].constant=e-c.cut.w*u;c.pl[1].normal.copy(TO);c.pl[1].constant=-(e+c.cut.w*u);CUT.push([m,d])}else{c.pl[0].normal.set(0,1,0);c.pl[0].constant=99}}}}
 const CUT=[];
 const HLD=F.cues.filter(c=>c.held),GRB=F.cues.filter(c=>c.grab);
 /* a coat of paint that runs over the thing from one end to the other */
 const TIN=(F.tints||[]).map(q=>{const U={uTC:{value:new T.Color(q.col)},uTF:{value:-99},uTD:{value:new T.Vector3(1,0,0)}},g=q.A.I.g;g.traverse(o=>{if(!o.isMesh||o.userData.nt)return;const f=x=>{if(x.transparent&&x.opacity<.5||x.isShaderMaterial)return x;const y=x.clone(),b=x.onBeforeCompile,key=x.customProgramCacheKey&&x.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey?x.customProgramCacheKey():"";y.userData=Object.assign({},x.userData,{keep:0});if(x.clippingPlanes)y.clippingPlanes=x.clippingPlanes;
   y.onBeforeCompile=(s,r)=>{if(b)b.call(x,s,r);Object.assign(s.uniforms,U);s.vertexShader="varying vec3 vTP;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n vTP=(modelMatrix*vec4(position,1.)).xyz;");
    s.fragmentShader="varying vec3 vTP;uniform vec3 uTC;uniform float uTF;uniform vec3 uTD;\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n{float tl=dot(diffuseColor.rgb,vec3(.299,.587,.114)),te=dot(vTP,uTD)+sin(vTP.y*5.)*.12+sin(vTP.x*3.+vTP.z*4.)*.08;diffuseColor.rgb=mix(diffuseColor.rgb,uTC*(.3+.8*tl)+.04*tl,step(te,uTF)*.94);}")};
   y.customProgramCacheKey=()=>"tint"+key;own.push(y);return y};o.material=Array.isArray(o.material)?o.material.map(f):f(o.material)});
  return{q,U}});
 function tintsAt(t){for(const{q,U}of TIN){const g=q.A.I.g;if(t<q.t0){U.uTF.value=-999;continue}const s=q.dir||1,b=q.A.fp?W.box(q.A):{hx:.8,hz:.8},u=Math.min(1,(t-q.t0)/(q.t1-q.t0)),c=g.position.x*s,h=Math.max(b.hx,b.hz)+.6;U.uTD.value.set(s,0,0);U.uTF.value=u>=1?999:c-h+2*h*u}}
 /* somebody riding: however the car leans, sinks, rocks or skids (or the beast's back heaves), he goes with it. The film knows where he sits on it as it
    stands at rest; what the model does on top of that is added here (k: how far he is on it, while he is still leaping) */
 const RDS=F.cues.filter(c=>c.ride&&c.ride.length),EU=new T.Euler(),VP=V();
 function onIt(c,d,k,t,seat){const S=d.A,I=S.I,m=I.model,sg=I.g,g=c.A.I.g,b=CF.posAt(d,t),y0=CF.yawAt(d,t),sy=sg.rotation.y,ya=g.rotation.y;EU.copy(m.rotation);VP.copy(m.position);
  if(S.ani&&I.R.q&&I.R.body){const e=I.R.body.parent.matrixWorld.elements,s=Math.hypot(e[4],e[5],e[6]);VP.y+=(I.R.body.position.y-I.R.q.y)*s;EU.set(0,0,I.R.fr&&I.R.bk?(I.R.fr.rotation.z+I.R.bk.rotation.z)*.4:0)}
  // (seat: where that is on it, for something that turns this way and that as it goes)
  if(seat)TV.set(seat[0],seat[1],0);else TV.set(g.position.x-b.x,g.position.y-b.y,g.position.z-b.z).applyAxisAngle(YUP,-y0);
  TV.applyEuler(EU).add(VP).applyAxisAngle(YUP,sy).add(sg.position);g.position.lerp(TV,k);
  QA.setFromAxisAngle(YUP,sy).multiply(QB.setFromEuler(EU)).multiply(QB.setFromAxisAngle(YUP,seat?Math.PI/2:ya-y0));g.quaternion.slerp(QA,k)}
 function evalAt(t){actAt(t);
  if(hcue){const R=W.hero.A.I.R;if(R.phone&&ITM.some(x=>x.g.visible))R.phone.visible=false;if(R.box)R.box.visible=false}
  camAt(t);
  ITM.forEach(x=>itemAt(x,t));
  patches.forEach(q=>{if(q.g)q.g.visible=t>=q.p.t&&!(F.patchEnd&&t>=F.patchEnd&&!q.p.keep)&&!(q.p.t1&&t>=q.p.t1)});
  fxAt(t);
  if(F.dim&&F.dim.length&&W.env.dim){let k=F.dim[0][1];for(let i=0;i<F.dim.length;i++){const a=F.dim[i],b=F.dim[i+1];if(t>=a[0]){k=b&&t<b[0]?a[1]+(b[1]-a[1])*(t-a[0])/(b[0]-a[0]):a[1]}}W.env.dim(k)}
  W.env.update(t);fx.update(t)}
 const rate=t=>{let r=1;for(const s of F.slow)if(t>=s[0]&&t<s[1])r=Math.min(r,s[2]);return r};
 /* ---- the 2D layer: letterbox, subtitles, the problem meter, pops, speech, the verdict stamp ---- */
 const PV=V();
 function scr(x,y,z){PV.set(x,y,z).project(cam);return{x:(PV.x*.5+.5)*W2,y:(-PV.y*.5+.5)*H2,ok:PV.z<1&&PV.z>-1}}
 const W2=800,H2=450;
 function atPos(at,t){if(!at)return null;if(at.a==="world")return scr(at.p[0],at.p[1],at.p[2]);const c=at.c;if(!c)return null;const I=c.A.I;
  if(at.a==="hand"||at.a==="handL"){(at.a==="handL"&&I.R.handL||I.R.hand).getWorldPosition(TV);return scr(TV.x,TV.y+.4,TV.z)}if(at.a==="head"&&I.R.head){I.R.head.getWorldPosition(TV);return scr(TV.x,TV.y+(at.dy||.9),TV.z)}
  if(at.a==="top"||at.a==="head"){const p=CF.posAt(c,t);return scr(p.x,(p.y||0)+(at.h!=null?at.h:c.A.fp?c.A.fp.y1:2)+(at.dy||.5),p.z)}const p=CF.posAt(c,t);return scr(p.x,p.y+1,p.z)}
 let sfxI=0,lastT=-1;
 // the noises of whoever comes to help (a siren, a horn, rotor blades…), out of the same little beeper as everything else
 const sfxL=(n,d,f)=>{for(let i=0;i<n;i++)setTimeout(()=>{if(!disposed)f(i)},i*d)},SFX={
  drum(){Snd.beep(150,.12,"sine",.2,-60);Snd.beep(240,.05,"triangle",.09,-90)},siren(){sfxL(6,210,i=>Snd.beep(i%2?620:930,.2,"triangle",.07,i%2?300:-300))},horn(){sfxL(2,230,()=>{Snd.beep(330,.17,"square",.05);Snd.beep(415,.17,"square",.04)})},
  chop(){sfxL(12,95,()=>Snd.beep(95,.06,"sawtooth",.07,-45))},whoosh(){Snd.beep(240,.7,"sawtooth",.045,620)},hum(){Snd.beep(170,1.1,"sine",.1,210);Snd.beep(176,1.1,"sine",.08,190)},
  water(){sfxL(9,70,i=>Snd.beep(1500+(i*379)%900,.05,"triangle",.03,-700))},magic(){[660,880,1174,1568].forEach((f,i)=>setTimeout(()=>Snd.beep(f,.2,"sine",.07,60),i*85))},roar(){Snd.beep(190,.8,"sawtooth",.13,-120);Snd.beep(143,.8,"square",.05,-80)},
  tick(){Snd.beep(1250,.035,"square",.05,-300)},scrib(){sfxL(3,45,i=>Snd.beep(420+i*70,.04,"sawtooth",.025,-160))},cash(){[988,1319].forEach((f,i)=>setTimeout(()=>Snd.beep(f,.16,"square",.05,0),i*90))},toot(){Snd.beep(1500,.16,"sine",.07,700);setTimeout(()=>Snd.beep(2100,.24,"sine",.07,-600),170)}};
 function sounds(t){if(t<lastT){sfxI=F.sfx.findIndex(s=>s.t>=t);if(sfxI<0)sfxI=F.sfx.length}while(sfxI<F.sfx.length&&F.sfx[sfxI].t<=t){const s=F.sfx[sfxI++];if(t-s.t<.25&&!opt.mute)try{if(Snd[s.n])Snd[s.n]();else if(SFX[s.n])SFX[s.n]()}catch(e){}}lastT=t}
 const sprite=id=>{try{return sprC(id)}catch(e){return null}};
 /* ---- where words go: a bubble, the name of a thing, the player's name, a pop and the verdict never sit on anybody's face, nor on
    each other. Each gets its place once for every shot it is up in (a label that jumps about is worse), picked by looking at where the
    heads are all the while. ---- */
 const LB=new Map(),NOL={dx:0,dy:0};let NT=null,REC=null;
 const seenAs=(k,b)=>{if(REC)REC.push(Object.assign({k},b))};
 const box2=(x,y,w,h,fx)=>({x:Math.max(w/2+6,Math.min(W2-w/2-6,x)),y:Math.max(h/2+(fx?44:8),Math.min(H2-h/2-(fx?44:8),y)),w,h});
 const labAt=(o,t)=>{const L=LB.get(o);if(!L||!L.length)return NOL;const r=camRaw(t),k=r&&L.find(q=>q.s===r.s);return k||L.reduce((b,q)=>Math.abs(q.t-t)<Math.abs(b.t-t)?q:b,L[0])};
 // the middle of somebody's head on the picture: steady (K: how high above his feet it is in this shot), whatever the bobbing of his pose
 function headAt(A,t,K){const c=F.cueOf(A);if(!c)return null;const p=CF.posAt(c,t);return scr(p.x,(p.y||0)+(K!=null?K:A.per?A.I.h*A.I.g.scale.x*.84:W.box(A).y1-W.box(A).y0-.2),p.z)}
 const MV=V();function mouthOf(A){const R=A.I.R;if(!R||!R.head)return null;R.head.localToWorld(MV.set(0,.45,.3));const p=scr(MV.x,MV.y,MV.z);R.head.localToWorld(MV.set(0,1.1,0));const q=scr(MV.x,MV.y,MV.z);p.r=Math.hypot(p.x-q.x,p.y-q.y);return p.ok?p:null}
 function planLabels(){if(typeof lay!=="function"||typeof document==="undefined")return;const cc=document.createElement("canvas").getContext("2d"),fx=!intro,HC=new Map(),BX=[];
  const heads=tt=>{const i=Math.max(0,Math.min(GN-1,Math.round(tt/GD)));let h=HC.get(i);if(h)return h;camAt(i*GD);cam.updateMatrixWorld();h=[];for(const a of PL.sample(i).acts){if(!a.top)continue;const c=F.cueOf(a.A),y0=(CF.posAt(c,i*GD).y||0),K=a.top[1]-y0-.62;if(K<1)continue;const p=scr(a.top[0],a.top[1]-.62,a.top[2]),q=scr(a.top[0],a.top[1]+.04,a.top[2]);if(p.ok)h.push({A:a.A,x:p.x,y:p.y,r:Math.max(5,Math.hypot(p.x-q.x,p.y-q.y)),K})}HC.set(i,h);return h};
  const med=L=>L.slice().sort((a,b)=>a-b)[L.length>>1];
  // o: the label · anc(q): what it belongs to at time q · cands(r): where it may go, best first
  const put=(o,t0,t1,w,h,anc,cands,fixed)=>{const segs=new Map(),n=Math.max(.12,Math.min(.3,(t1-t0)/6));for(let q=t0+.06;q<t1;q+=n){const r=camRaw(q);if(!r)continue;if(!segs.has(r.s))segs.set(r.s,[]);segs.get(r.s).push(q)}
   const out=[];for(const [s,Q] of segs){const A=Q.map(q=>[q,anc(q)]).filter(q=>q[1]);if(!A.length)continue;const r=med(A.map(q=>q[1].r||0)),K=A[0][1].K!=null?med(A.map(q=>q[1].K)):null;let best=null,bc=1e9;
     for(const [dx,dy,pref] of cands(r)){let cost=pref*A.length;for(const [q,a] of A){const b=fixed?{x:a.x+dx,y:a.y+dy,w,h}:box2(a.x+dx,a.y+dy,w,h,fx);cost+=Math.abs(b.x-a.x-dx)/80+Math.abs(b.y-a.y-dy)/40;
        for(const e of a.item?heads(q).concat({x:a.x,y:a.y+18,r:34}):heads(q)){const d=Math.hypot(Math.max(0,Math.abs(e.x-b.x)-w/2),Math.max(0,Math.abs(e.y-b.y)-h/2));if(d<e.r*1.05)cost+=(1.05-d/e.r)*(e.A===o.who?8:6)}
        for(const B of BX){if(q<B.t0||q>B.t1)continue;const z=B.at(q);if(!z)continue;const ox=Math.min(b.x+w/2,z.x+z.w/2)-Math.max(b.x-w/2,z.x-z.w/2)+6,oy=Math.min(b.y+h/2,z.y+z.h/2)-Math.max(b.y-h/2,z.y-z.h/2)+6;if(ox>0&&oy>0)cost+=1.5+5*Math.min(1,ox*oy/(Math.min(w*h,z.w*z.h)))}
        if(cost>=bc)break}
      if(cost<bc){bc=cost;best=[dx,dy]}}
     out.push({s,t:A[A.length>>1][0],K,dx:best[0],dy:best[1]})}
   LB.set(o,out);BX.push({t0,t1,at:q=>{const a=anc(q),k=labAt(o,q);return a?fixed?{x:a.x+k.dx,y:a.y+k.dy,w,h}:box2(a.x+k.dx,a.y+k.dy,w,h,fx):null}})};
  const hAt=A=>q=>heads(q).find(e=>e.A===A)||(()=>{camAt(q);cam.updateMatrixWorld();const p=headAt(A,q);return p&&p.ok?Object.assign(p,{r:24}):null})(),
   over=(w,h)=>r=>{const u=r+h/2+14;return[[0,-u,0],[-w*.36,-u,.25],[w*.36,-u,.25],[-w/2-r-16,-r*.35,.55],[w/2+r+16,-r*.35,.55],[-w*.62,-u-8,.6],[w*.62,-u-8,.6],[0,-u-h*.9,.7],[-w/2-r-16,r*.6,.8],[w/2+r+16,r*.6,.8],[-w*.36,-u-h,.9],[w*.36,-u-h,.9],[-w/2-r-60,-r*.35,1],[w/2+r+60,-r*.35,1],[-w/2-r-20,-u*1.2,1],[w/2+r+20,-u*1.2,1]]},
   // (for what is up beside a gesture the heads are measured on the bodies themselves: he bends to his bag, he leans)
   live=(at,it)=>{const m=new Map();return q=>{const k=Math.round(q*50);if(!m.has(k)){const i=Math.max(0,Math.min(GN-1,Math.round(q/GD)));actAt(q);camAt(q);cam.updateMatrixWorld();const p=atPos(at,q);if(p)p.item=it;m.set(k,p&&p.ok?p:null);
     HC.set(i,W.A.concat(W.hero?[W.hero.A]:[]).map(A=>{const e=A.per&&mouthOf(A);return e&&e.x>-120&&e.x<W2+120?{A,x:e.x,y:e.y,r:e.r,K:0}:null}).filter(Boolean))}return m.get(k)}};
  if(F.stamp){const w=lay(cc,F.stamp.txt,420,1,42,24).w+52,y=fx?96:92;put(F.stamp,F.stamp.t+.1,Math.min(F.stamp.t+6,intro?F.acted+4:F.dur),w,64,()=>({x:400,y}),()=>[[0,0,0],[0,-14,.15],[-90,0,.4],[90,0,.4],[-170,0,.7],[170,0,.7],[-230,0,1],[230,0,1],[0,236,1.3],[-150,236,1.5],[150,236,1.5]],1)}
  if(!intro&&opt.who&&F.clap&&W.hero){for(let q=F.clap[1]+.15;q<F.clap[1]+12;q+=.1){const e=heads(q).find(e=>e.A===W.hero.A);if(e&&e.x>46&&e.x<W2-46&&e.y>30&&e.y<H2-50){NT={t0:q,t1:q+2.6,who:W.hero.A};break}}}
  (F.cards||[]).forEach(q=>{const w=cardW(cc,q);BX.push({t0:q.t0,t1:q.t1,at:()=>({x:400,y:78,w:w+20,h:62})})});
  F.bubs.slice().sort((a,b)=>a.t0-b.t0).forEach(b=>{const L=lay(cc,b.txt,190,2,16,11),w=Math.min(220,L.w+24),h=L.Ls.length*L.z*1.3+14;put(b,b.t0,b.t1,w,h,hAt(b.who),over(w,h))});
  if(NT){const w=Math.min(230,lay(cc,opt.who,200,1,18,12).w+30);put(NT,NT.t0,NT.t1,w,30,hAt(W.hero.A),over(w,30))}
  (F.tags||[]).forEach(g=>{const w=Math.min(220,lay(cc,g.txt,200,1,16,11).w+26);actAt(g.t0+Math.min(.8,(g.t1-g.t0)*.5));(g.L&&hcue.A.I.R.handL||hcue.A.I.R.hand).getWorldPosition(TV);if(!g.at)g.at={a:"world",p:[TV.x,TV.y+.4,TV.z]};put(g,g.t0,g.t1,w,28,live(g.at,1),()=>[[0,-44,0],[-w/2-20,-20,.3],[w/2+20,-20,.3],[0,44,.35],[-w/2-24,16,.4],[w/2+24,16,.4],[-w*.4,-60,.5],[w*.4,-60,.5],[-w*.4,54,.5],[w*.4,54,.5],[-w/2-70,-10,.6],[w/2+70,-10,.6],[-w/2-60,40,.65],[w/2+60,40,.65],[0,84,.7],[-w/2-120,0,.8],[w/2+120,0,.8],[0,124,.9]])});
  F.pops.forEach(q=>{const w=lay(cc,q.txt,260,1,26,14).w+10;put(q,q.t,q.t+.9,w,34,live(q.at),()=>[[0,0,0],[0,-34,.2],[-70,-10,.3],[70,-10,.3],[-w/2-40,-24,.5],[w/2+40,-24,.5],[0,-70,.5],[0,60,.6]])})}
 // «بعد شوي…»: a card at the top while he is away, its clock racing round
 const cardW=(c,q)=>Math.min(430,Math.max(lay(c,q.txt,330,1,24,16).w,q.sub?lay(c,q.sub,330,1,17,12).w:0)+92);
 function card(c,q,t){const v=t-q.t0,a=Math.max(0,Math.min(1,v/.18,(q.t1-t)/.2)),w=cardW(c,q),h=q.sub?58:44,x=400,y=52+h/2-(1-a)*14,cx=x+w/2-30,r=16;c.save();c.globalAlpha=a;panel(c,x,y,w,h,"rgba(10,10,20,.88)","#7ff0ff");
  c.fillStyle="#f4f1e6";c.strokeStyle="#000";c.lineWidth=3;c.beginPath();c.arc(cx,y,r,0,7);c.fill();c.stroke();c.fillStyle="#8a8f9c";for(let i=0;i<4;i++)c.fillRect(Math.round(cx+Math.cos(i*Math.PI/2)*(r-5)-1),Math.round(y+Math.sin(i*Math.PI/2)*(r-5)-1),3,3);
  const hand=(g,l,k,z)=>{c.strokeStyle=z;c.lineWidth=k;c.lineCap="round";c.beginPath();c.moveTo(cx,y);c.lineTo(cx+Math.sin(g)*l,y-Math.cos(g)*l);c.stroke()};hand(v*1.15,8,4,"#1a1a22");hand(v*13.8,12,3,"#d3262b");
  txt(c,q.txt,x-24,q.sub?y-11:y+1,24,"#fff",null,330,1);if(q.sub)txt(c,q.sub,x-24,y+14,17,"#ffe14d",null,330,1);c.restore();seenAs("card",{x,y,w,h})}
 function hud(c,t){if(typeof txt!=="function")return;const fixm=!intro;
  if(fixm){// letterbox bars slide in, and back out once the verdict is in
   const bin=Math.min(1,t/.6),bout=F.stamp&&t>F.stamp.t+2.4?Math.max(0,1-(t-F.stamp.t-2.4)/.6):1,bh=Math.round(38*bin*bout);c.fillStyle="#000";c.fillRect(0,0,W2,bh);c.fillRect(0,H2-bh,W2,bh)}
  // the problem meter (top right in Arabic reading order)
  if(F.meter.length&&(fixm||t>(F.hit||0))){let v=F.meter[0][1],p=v;for(const m of F.meter){if(m[0]<=t){p=v;v=m[1];if(t-m[0]<.5)v=p+(m[1]-p)*Math.min(1,(t-m[0])/.5)}}
   const x0=W2-16,y0=fixm?20:H2-22;txt(c,"المصيبة",x0-62,y0,13,"#fff","#000",120,1);for(let i=0;i<12;i++){const on=i<Math.round(v),cx=x0-132-i*12;c.fillStyle=on?(i<4?"#ffd23a":i<8?"#ff8a1e":"#ff4b5c"):"rgba(255,255,255,.16)";c.fillRect(cx-5,y0-6,10,12);c.strokeStyle="#000";c.lineWidth=2;c.strokeRect(cx-5,y0-6,10,12)}}
  // the clapper: «فزعة — لقطة»
  if(F.clap&&t<F.clap[1]){const u=t/F.clap[1],sl=u>.75?(u-.75)/.25:0,cy=225+sl*sl*300,arm=t<.55?-.55+t:0;c.save();c.translate(400,cy);c.rotate(-.04);
   c.fillStyle="#1a1a22";c.fillRect(-150,-60,300,130);c.strokeStyle="#fff";c.lineWidth=4;c.strokeRect(-150,-60,300,130);
   c.save();c.translate(-150,-62);c.rotate(Math.min(0,arm));for(let i=0;i<8;i++){c.fillStyle=i%2?"#fff":"#1a1a22";c.beginPath();c.moveTo(i*37.5,0);c.lineTo(i*37.5+37.5,0);c.lineTo(i*37.5+22,-26);c.lineTo(i*37.5-15,-26);c.closePath();c.fill()}c.restore();
   txt(c,"فزعة "+(opt.who?"«"+opt.who+"»":""),0,-10,30,"#fff",null,280,1);txt(c,"لقطة ١ · أكشن!",0,36,18,"#ffe14d",null,280,1);c.restore()}
  (F.cards||[]).forEach(q=>{if(t>=q.t0&&t<q.t1)card(c,q,t)});
  // subtitles: the player's own words for what is happening now
  if(fixm){const cp=F.caps.find(q=>t>=q.t0&&t<q.t1&&q.txt);if(cp){const a=Math.min(1,(t-cp.t0)/.25,(cp.t1-t)/.25),s=cp.txt.length>46?cp.txt.slice(0,44)+"…":cp.txt;c.save();c.globalAlpha=Math.max(0,a);
    const r=txt(c,"«"+s+"»",400,H2-19,19,"#fff","#000",640,1);const ic=cp.ic&&F.items.find(i=>i.p.id===cp.ic),sp=ic&&sprite(icOf(ic.p)||"bulb");if(sp){c.imageSmoothingEnabled=false;c.drawImage(sp,400+r.w/2+10,H2-33,28,28)}c.restore()}}
  // item name tags as it comes out of the bag
  (F.tags||[]).forEach(g=>{if(t<g.t0||t>g.t1)return;const p=atPos(g.at||{a:g.L?"handL":"hand",c:hcue},t);if(!p||!p.ok)return;const a=Math.min(1,(t-g.t0)/.2,(g.t1-t)/.3),w=Math.min(220,lay(c,g.txt,200,1,16,11).w+26),k=labAt(g,t),b=box2(p.x+k.dx,p.y+k.dy-Math.min(1,(t-g.t0)/.3)*10+10,w,28,fixm);c.save();c.globalAlpha=Math.max(0,a);
   panel(c,b.x,b.y,w,28,"rgba(10,10,20,.85)","#ffe14d");txt(c,g.txt,b.x,b.y,16,"#ffe14d",null,200,1);c.restore();seenAs("tag",b)});
  // whose fazaa this is: the name over the hero's head on the way in
  if(NT&&t>NT.t0&&t<NT.t1&&W.hero.A.I.g.visible&&!F.bubs.some(b=>b.who===W.hero.A&&t>=b.t0-.1&&t<=b.t1+.1)){const k=labAt(NT,t),p=headAt(W.hero.A,t,k.K);if(p&&p.ok){const u=t-NT.t0,a=Math.min(1,u/.2,(NT.t1-t)/.35),nc="#"+("00000"+(opt.col||0xffe14d).toString(16)).slice(-6),w=Math.min(230,lay(c,opt.who,200,1,18,12).w+30),b=box2(p.x+k.dx,p.y+k.dy+8-Math.min(1,u/.25)*8,w,30,fixm);
   c.save();c.globalAlpha=Math.max(0,a);panel(c,b.x,b.y,w,30,"rgba(10,10,20,.88)",nc);txt(c,opt.who,b.x,b.y+1,18,"#fff",null,200,1);c.restore();seenAs("name",b)}}
  // speech bubbles: the bubble keeps its place beside the speaker, its tail points at his mouth
  F.bubs.forEach(b=>{if(t<b.t0||t>b.t1)return;const k=labAt(b,t),p=headAt(b.who,t,k.K);if(!p||!p.ok)return;const v=t-b.t0,a=Math.min(1,v/.12,(b.t1-t)/.25),z=v<.2?.6+.4*(1+2.2*Math.pow(v/.2-1,3)+1.2*Math.pow(v/.2-1,2)):1,L=lay(c,b.txt,190,2,16,11),w=Math.min(220,L.w+24),h=L.Ls.length*L.z*1.3+14,q=box2(p.x+k.dx,p.y+k.dy,w,h,fixm),lv=mouthOf(b.who)||p;
   c.save();c.globalAlpha=Math.max(0,a);c.translate(q.x,q.y);c.scale(z,z);c.translate(-q.x,-q.y);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=3;c.beginPath();c.rect(q.x-w/2,q.y-h/2,w,h);c.fill();c.stroke();
   const dx=lv.x-q.x,dy=lv.y-q.y,dl=Math.hypot(dx,dy)||1,ex=Math.max(-w/2+14,Math.min(w/2-14,dx)),ey=Math.max(-h/2+9,Math.min(h/2-9,dy)),sd=Math.abs(dx)-w/2>Math.abs(dy)-h/2&&Math.abs(dx)>w/2,bx=sd?Math.sign(dx)*w/2:ex,by=sd?ey:Math.sign(dy)*h/2,tl=Math.min(30,Math.max(0,Math.hypot(lv.x-q.x-bx,lv.y-q.y-by)-(lv.r||20)*.75));
   if(tl>5){const ux=lv.x-q.x-bx,uy=lv.y-q.y-by,ul=Math.hypot(ux,uy)||1,tx=q.x+bx+ux/ul*tl,ty=q.y+by+uy/ul*tl,X=q.x+bx,Y=q.y+by,g=sd?-Math.sign(dx)*1.5:0,G=sd?0:-Math.sign(dy)*1.5;c.beginPath();if(sd){c.moveTo(X+g,Y-7);c.lineTo(tx,ty);c.lineTo(X+g,Y+7)}else{c.moveTo(X-8,Y+G);c.lineTo(tx,ty);c.lineTo(X+8,Y+G)}c.fill();c.stroke()}
   txt(c,b.txt,q.x,q.y,16,"#111",null,190,2);c.restore();seenAs("bubble",{x:q.x,y:q.y,w,h,who:b.who})});
  // comic pops at the action
  F.pops.forEach(q=>{const v=t-q.t;if(v<0||v>1)return;const p=atPos(q.at,t);if(!p||!p.ok||p.x<-12||p.x>W2+12||p.y>H2+12||p.y<-150)return;const s=v<.15?v/.15*1.25:1.25-.25*Math.min(1,(v-.15)/.2),k=labAt(q,t),w=lay(c,q.txt,260,1,26,14).w,x=Math.max(w/2+8,Math.min(W2-w/2-8,p.x+k.dx)),y=Math.max(fixm?64:26,Math.min(H2-56,p.y+k.dy));c.save();c.globalAlpha=v>.75?(1-v)/.25:1;c.translate(x,y-v*18);c.scale(s,s);c.rotate(-.06);txt(c,q.txt,0,0,26,q.col,"#000",260,1);c.restore();seenAs("pop",{x,y:y-v*18,w,h:26})});
  // the verdict stamp
  if(F.stamp&&t>=F.stamp.t){const v=t-F.stamp.t,s=v<.16?2.4-1.4*(v/.16):1+Math.max(0,.06*Math.sin((v-.16)*14)*Math.exp(-(v-.16)*5)),st=F.stamp,k=labAt(st,t);c.save();c.translate(400+k.dx,(fixm?96:92)+k.dy);c.rotate(-.05);c.scale(s,s);
   const L=lay(c,st.txt,420,1,42,24),w=L.w+52;c.globalAlpha=Math.min(1,v/.1);panel(c,0,0,w,64,st.bg,st.col,st.col);txt(c,st.txt,0,2,42,st.col,"#000",420,1);c.restore();if(v>.16)seenAs("stamp",{x:400+k.dx,y:(fixm?96:92)+k.dy,w,h:64})}
  // tap to speed up
  if(fixm&&opt.skip&&F.stamp&&t<F.stamp.t-.5&&t>1.2){c.save();c.globalAlpha=.75;txt(c,"⏩ اضغط للتسريع",80,20,12,"#fff","#000",150,1);c.restore()}}
 let t=0,disposed=false;
 const api={scene,cam,W,film:F,kind:intro?"intro":"fix",spec,_g:{GFX,GD,camRaw,PL},
  tick(dt){if(disposed)return;t+=dt*rate(t)*(api.ff||1);if(!intro&&t>F.dur)t=F.dur},
  draw(c){if(disposed)return;evalAt(t);sounds(t);let flash=0;for(const f of F.flash){const v=t-f[0];if(v>=0&&v<.3)flash=Math.max(flash,f[1]*(1-v/.3))}
   V3.frame(scene,cam,c,{flash,exp:.8});hud(c,t)},
  time:()=>t,seek(x){t=Math.max(0,x)},at(x){t=Math.max(0,x);evalAt(t)},rate:()=>1,hit:()=>F.hit,acted:()=>t>=F.acted,done:()=>!intro&&F.stamp&&t>=F.stamp.t+.4,dur:()=>intro?F.acted:F.dur,
  skip(){if(intro){t=Math.max(t,F.acted);return}const tc=F.hit-.7;t=t<tc?tc:Math.max(t,F.stamp.t+.4)},
  /* what the 2D layer writes over whom at time x: the boxes of the words and the heads as they really are */
  words2d(c,x){t=Math.max(0,x);evalAt(t);cam.updateMatrixWorld();REC=[];hud(c,t);const r=REC;REC=null;const H=[];F.cues.forEach(q=>{const R=q.A.per&&q.A.I.R;if(!R||!R.head||(q.on||q.hid)&&!q.A.I.g.visible)return;const m=mouthOf(q.A);if(m)H.push({A:q.A,hero:q===hcue,k:q.A.k,x:m.x,y:m.y,r:m.r})});return{words:r,heads:H}},
  objs:()=>W.A.map(A=>A.I),words:()=>F.ops||[],director:()=>F,focusK:()=>W.focus&&W.focus.k,
  /* the glitch audit: plays the whole film in steps and measures the REAL posed models at every step: anything inside anything,
     a camera inside a thing or under the floor, NaN, items left inside things, persons under the floor */
  audit(step){step=step||.2;const bad=[],end=intro?F.acted+1.2:F.dur,hA=W.hero&&W.hero.A,acts=[...new Set(W.A.concat(hA?[hA]:[],F.gear||[],F.cues.map(c=>c.A)))],add=s=>{if(bad.length<60)bad.push(s)};
   const cof=A=>F.cues.find(c=>c.A===A),offd=(A,t)=>{const c=cof(A);return c&&c.off&&t>=c.offT-.12};
   let tt0=0;const skip=(a,b)=>CW.FLAT.test(a.k)||CW.FLAT.test(b.k)||a.sup===b&&!offd(a,tt0)||b.sup===a&&!offd(b,tt0)||!!a.sup&&a.sup===b.sup&&!offd(a,tt0)&&!offd(b,tt0);
   const slb=A=>{const g=A.I.g;if((A.gear||A.help||A===hA||(cof(A)||{}).gone||(cof(A)||{}).on)&&!g.visible)return[];return CW.slabsOf(A.I).map((q,k)=>q?Object.assign(CW.obbR(q,g.position.x,g.position.z,g.rotation.y,0,g.position.y),{k}):null).filter(Boolean)};
   // anyone going somewhere goes head first (an animal is built looking +x, a person +z): no crab-walking, no moonwalking
   const PV=new Map();
   for(let tt=0;tt<=end+1e-6;tt+=step){evalAt(tt);tt0=tt;const at=" @"+tt.toFixed(1),cp=cam.position;
    acts.forEach(A=>{if(!A.per&&!A.ani)return;const g=A.I.g;if(!g.visible){PV.delete(A);return}const cur={x:g.position.x,z:g.position.z,r:g.rotation.y,t:tt},h=PV.get(A)||[];h.push(cur);while(h.length&&tt-h[0].t>.61)h.shift();PV.set(A,h);
     cur.y=g.position.y-(A.y||0);const o=h[0];if(!o||tt-o.t<.55||A.sup||h.some(q=>q.y>.3))return;const dx=cur.x-o.x,dz=cur.z-o.z,d=Math.hypot(dx,dz);if(d<1)return;let dr=cur.r-o.r;dr=Math.atan2(Math.sin(dr),Math.cos(dr));if(Math.abs(dr)>.5)return;
     const r=o.r+dr/2,fx=A.per?Math.sin(r):Math.cos(r),fz=A.per?Math.cos(r):-Math.sin(r),c=(fx*dx+fz*dz)/d;
     if(c<.5)add((A===hA?"hero":A.k)+(c<-.5?" moves backwards":" moves sideways")+" "+c.toFixed(2)+at)});
    if(!isFinite(cp.x+cp.y+cp.z))add("camera NaN"+at);if(cp.y<.3)add("camera under the floor"+at);
    const S=new Map();acts.forEach(A=>S.set(A,slb(A)));
    for(const A of acts){if(!isFinite(A.I.g.position.x+A.I.g.position.y+A.I.g.position.z))add("NaN "+A.k+at);if(A.per&&A.I.g.position.y<-.03&&!acts.some(B=>/^(sea|pool|hole)$/.test(B.k)&&Math.abs(B.I.g.position.x-A.I.g.position.x)<(B.fp?B.fp.x1:3)&&Math.abs(B.I.g.position.z-A.I.g.position.z)<(B.fp?B.fp.z1:3)))add("under the floor "+A.k+at);
     for(const q of S.get(A))if(q.y0<cp.y&&cp.y<q.y1&&W.cdist(q,cp.x,cp.z)<-.02){add("camera inside "+A.k+at);break}}
    for(let i=0;i<acts.length;i++)for(let j=i+1;j<acts.length;j++){const a=acts[i],b=acts[j];if(skip(a,b))continue;{const e=(x,y)=>{const c=cof(x);return!!c&&!!c.eng&&!!c.engT&&tt>=c.eng[0]&&tt<=c.eng[1]&&c.engT.includes(y)||!!c&&!!c.engs&&c.engs.some(q=>tt>=q[0]&&tt<=q[1]&&q[2].includes(y))};if(e(a,b)||e(b,a))continue}
     if(a.gear||b.gear){const G=a.gear?a:b,o=a.gear?b:a,c=cof(G);if(!G.I.g.visible||o===hA&&(G.board||c.eng&&tt>=c.eng[0]&&tt<=c.eng[1]))continue}   // (he is on it)
     if(a===hA||b===hA){const o=a===hA?b:a,hy=hA.I.g.position.y;if(hy>.05&&!o.per&&W.cdist(W.box(o),hA.I.g.position.x,hA.I.g.position.z)<.3)continue}
     const rim=(A,L)=>/umbrella|c_umb|parasol|^(tree|palm)$/.test(A.k)?L.map(q=>q.y0>.9&&Math.max(q.hx,q.hz)>.6?Object.assign({},q,{y0:q.y0+(q.y1-q.y0)*.45}):q):L;/* (a canopy hangs from the upper half of its band: heads and hands go under it) */const sa=rim(a,S.get(a)),sb=rim(b,S.get(b)),fl=x=>x.length>0&&x.every(q=>q.y1<=.16);if(fl(sa)||fl(sb))continue;   // (flat on the floor: stepped on)
     const m=W.sepA(null,null,0,0,sa,sb),inHands=(x,y)=>x===hA&&F.ops&&F.ops.some(o=>o.rig==="bring"&&o.a===y),tol=inHands(a,b)||inHands(b,a)?.15:a.per||b.per||a.ani||b.ani?.1:.06,/* (what he carries he holds to himself) */bst=x=>{const c=cof(x),q=c&&c.S.length?CF.stepAt(c.S,tt):null;return!!q&&/^(exploded|burst|popped)$/.test(q.v)&&tt-q.t<.7};/* (the shreds of a balloon fly past everybody) */if(m&&m.o>tol&&!bst(a)&&!bst(b))add((a===hA?"hero":a.k)+" inside "+(b===hA?"hero":b.k)+" "+m.o.toFixed(2)+at)}
    ITM.forEach(x=>{if(!x.g.visible)return;const k=CF.stepAt(x.it.keys,tt);if(!k||k.m!=="at"||tt<k.t+.2)return;const q=x.g.position;
     for(const A of W.A){if(k.T===A&&(k.sink||k.pr||k.rs&&(tt<k.t+(k.d||.2)+.1||[[0,0],[.2,0],[-.2,0],[0,.2],[0,-.2]].some(([a,b])=>W.topAt(A,q.x+a,q.z+b)<q.y+(A.k==="tent"?.14:.06)))))continue;/* (it stands on it, or is laid on its side: measured on the real surface; the cloth of a tent in the wind gives a little) */for(const s of S.get(A))if(q.y>s.y0+.12&&q.y<s.y1-.12&&W.cdist(s,q.x,q.z)<-.25){add("item inside "+A.k+at);break}}})}
   if(!intro){(F.ops||[]).forEach(o=>{if(CF.VB[o.k]&&CF.VB[o.k].m==="proj"&&!/^(throw|shoot|roll|kick)$/.test(o.k))add("throw without a throw verb: "+o.k)})}
   evalAt(t);return[...new Set(bad)]},
  dispose(){if(disposed)return;disposed=true;try{W.dispose()}catch(e){}ITM.forEach(x=>{scene.remove(x.g);if(x.br)scene.remove(x.br)});patches.forEach(q=>{if(q.g&&q.g.parent)q.g.parent.remove(q.g)});if(W.hero){scene.remove(W.hero.A.I.g);if(W.hero.A.I.R.dispose)W.hero.A.I.R.dispose()}GL.forEach(g=>scene.remove(g));fx.dispose();own.forEach(o=>o&&o.dispose&&o.dispose());
   scene.traverse(o=>{if(o.isMesh&&o.geometry&&!o.geometry.userData.keep)o.geometry.dispose()})}};
 if(typeof PATCH!=="undefined")ITM.forEach(x=>{if(!x.it.keys.some(k=>k.m==="shade"))return;try{const c=x.it.p.c;x.br=PATCH.brolly(c&&BK3.gy?BK3.mixC(c,0xd3262b,.45):0xd3262b,own);x.br.visible=false;scene.add(x.br)}catch(e){console.warn("patch: "+e.message)}});
 if(patches.length){patches.sort((a,b)=>a.p.t-b.p.t);patches.forEach(q=>{try{const p=q.p,it=ITM.find(x=>x.it.p.id===p.id),c=F.cueOf(p.A);patches.forEach(o=>{if(o.g)o.g.visible=true});actAt(p.t+(p.md||0)+.02);
   const col=it&&it.it.p.c!=null?it.it.p.c:null;p.col=p.kind==="sew"?0xe8423f:p.kind==="tape"?(col!=null?BK3.mixC(col,0xaab4c8,.6):0xaab4c8):p.kind==="cover"?(col!=null?col:p.tint!=null?p.tint:0xa83232):col!=null&&!/rope/.test(it.id)?BK3.mixC(col,0xb88a4c,.25):0xa8743c;
   if(p.kind==="cover"){const w=p.A.per?p.A:(p.A.riders||[]).find(r=>r.per);if(w){const z=CF.posAt(F.cueOf(w),p.t);p.slim=W.A.some(B=>B!==w&&B!==w.sup&&!CW.FLAT.test(B.k)&&W.box(B).y0<1.2&&W.cdist(W.box(B),z.x,z.z)<.95)}}
   q.g=PATCH.make(p,p.A,CF.yawAt(c,p.t),own)}catch(e){console.warn("patch: "+e.message)}});patches.forEach(o=>{if(o.g)o.g.visible=false})}
 // (where a rope is tied: that very point of the thing, as it stands when the knot is made)
 (F.ropes||[]).forEach(r=>[r.a,r.b].forEach(e=>{if(e.on==="head"){e.par=e.A.I.R.head;e.lo=new T.Vector3(e.lo[0],e.lo[1],e.lo[2]);return}if(!e.A||!e.w)return;try{actAt(e.tk+.02);const I=e.A.I,par=e.A.per?I.R.spine:I.model;par.updateWorldMatrix(true,false);e.lo=par.worldToLocal(new T.Vector3(e.w[0],e.w[1],e.w[2]));e.par=par}catch(q){console.warn("rope: "+q.message)}}));
 // (what is put on a thing: its real top just when it lands there, whatever moment is looked at first)
 ITM.forEach(x=>{if(x.M)x.it.keys.forEach(k=>{if(k.m!=="at"||!k.T||!(k.rs||k.pr)||k.T.per||k.t>1e8)return;try{actAt(k.t+(k.d||.24));if(k.T.I.model){k.T.I.model.updateWorldMatrix(true,false);k.mi=k.T.I.model.matrixWorld.clone().invert()}if(k.rs&&k.p)k.ry=topUnder(k.T,x,k,new T.Vector3(k.p[0],k.p[1],k.p[2]))}catch(e){console.warn("top: "+e.message)}})});
 try{planLabels()}catch(e){console.warn("labels: "+e.message)}
 evalAt(0);return api}
/* stretch or squeeze a compiled film in time (it must last 10–50 s) */
function rescale(F,k){const s=x=>x>1e8?x:x*k;F.cues.forEach(c=>{c.P.forEach(p=>p.t=s(p.t));c.Y.forEach(y=>{y.t=s(y.t);y.d*=Math.min(1,k)});c.Q.forEach(q=>q.t=s(q.t));c.S.forEach(q=>{q.t=s(q.t)});if(c.on)c.on=c.on.map(s);if(c.eng)c.eng=c.eng.map(s);if(c.engs)c.engs=c.engs.map(q=>[s(q[0]),s(q[1]),q[2]]);if(c.offT!=null)c.offT=s(c.offT);if(c.shr)c.shr=c.shr.map(s);if(c.hid)c.hid=c.hid.map(h=>h.map(s));if(c.grow)c.grow=c.grow.map(s);if(c.roll!=null)c.roll=s(c.roll);if(c.held){c.held.t1=s(c.held.t1);c.held.t2=s(c.held.t2)}if(c.hush)c.hush=c.hush.map(s);if(c.supT)c.supT=s(c.supT);if(c.grab){c.grab.t0=s(c.grab.t0);c.grab.t1=s(c.grab.t1)}if(c.tf)c.tf.forEach(q=>{q.t=s(q.t);q.d*=k});for(const q of[c.skin,c.cut,c.wk])if(q){q.t=s(q.t);if(q.d)q.d*=k}if(c.ride)c.ride.forEach(r=>{for(const k of['t0','t1','t2','t3'])r[k]=s(r[k])});if(c.X)c.X.forEach(x=>{x.t0=s(x.t0);x.t1=s(x.t1)})});(F.ropes||[]).forEach(r=>{r.t0=s(r.t0);r.t1=s(r.t1);if(r.tw!=null)r.tw=s(r.tw);if(r.snap!=null)r.snap=s(r.snap);if(r.sl)r.sl=r.sl.map(q=>[s(q[0]),q[1]]);[r.a,r.b].forEach(e=>{if(e.tk!=null&&!e.done)e.tk=s(e.tk)})});
 (F.items||[]).forEach(it=>it.keys.forEach(q=>{q.t=s(q.t);if(q.t1!=null)q.t1=s(q.t1)}));F.fx.forEach(e=>{e.t0=s(e.t0);e.t1=s(e.t1)});F.shots.forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1);if(q.len)q.len*=k;if(q.key)q.key=q.key.map(s)});(F.cards||[]).forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1)});
 F.caps.forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1)});F.pops.forEach(q=>q.t=s(q.t));F.bubs.forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1)});(F.tags||[]).forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1)});
 F.meter.forEach(q=>q[0]=s(q[0]));F.sfx.forEach(q=>q.t=s(q.t));F.slow.forEach(q=>{q[0]=s(q[0]);q[1]=s(q[1])});(F.dim||[]).forEach(q=>q[0]=s(q[0]));F.flash.forEach(q=>q[0]=s(q[0]));F.shk.forEach(q=>q[0]=s(q[0]));
 (F.tracks||[]).forEach(q=>q.L.forEach(p=>p[0]=s(p[0])));
 (F.tints||[]).forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1)});(F.patches||[]).forEach(q=>{q.t=s(q.t);if(q.t1)q.t1=s(q.t1)});(F.wob||[]).forEach(q=>{q.t0=s(q.t0);q.t1=s(q.t1)});if(F.stamp)F.stamp.t=s(F.stamp.t);if(F.clap)F.clap=[0,F.clap[1]];if(F.patchEnd)F.patchEnd=s(F.patchEnd);
 F.hit=s(F.hit);F.acted=s(F.acted);F.dur=s(F.dur)}
