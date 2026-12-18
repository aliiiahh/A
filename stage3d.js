/* ===== 3D voxel stage (Three.js, loaded lazily with vendor/three.min.js) =====
   Reads the same Stage() simulation state (S) as the 2D stage and renders it as a real 3D scene:
   perspective camera, lights + crisp pixel shadows, voxel hero with moving arms that hold the chosen item,
   voxel props extruded from their pixel sprites, a Scene Composer that builds the disaster from its meaning,
   Z-aware voxel particles. Rendered at 400x225 and upscaled with nearest-neighbour. Arabic text/labels stay
   in the 2D overlay (so RTL shaping is never broken). Everything is built once per round and disposed after. */
const V3={T:null,p:null,R:null,gl:null,prev:null,
 load(){if(this.T)return Promise.resolve(true);if(this.p)return this.p;
  this.p=new Promise(res=>{const s=document.createElement("script");s.src="vendor/three.min.js";s.onload=()=>{this.T=window.THREE;res(!!this.T)};s.onerror=()=>res(false);document.head.appendChild(s)}).then(ok=>{if(!ok)this.p=null;return ok});return this.p},
 renderer(){const T=this.T;if(this.R)return this.R;try{const cv=document.createElement("canvas"),r=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:false,powerPreference:"high-performance"});
  r.setPixelRatio(1);r.setSize(400,225,false);r.shadowMap.enabled=true;r.shadowMap.type=T.BasicShadowMap;r.setClearColor(0x07070b,1);this.gl=cv;this.R=r;this.prev=document.createElement("canvas");this.prev.width=400;this.prev.height=225;return r}catch(e){return null}},
 make(S,plan,sc,opt){const T=this.T,R=this.renderer();if(!R)return null;return build3d(T,R,this.gl,this.prev,S,plan,sc,opt||{})}};
const SPL={};
function sprList(id){if(SPL[id])return SPL[id];const px=buildSprite(SPEC[id]||SPEC.bulb),L=[],DP=5;px.forEach((row,y)=>row.forEach((c,x)=>{if(!c)return;for(let z=0;z<DP;z++)L.push([(x-11.5)/24,(11.5-y)/24,(z-(DP-1)/2)/24,1/24,1/24,1/24,z===DP-1?c:hexMix(c,-.14*(DP-1-z))])}));return SPL[id]=L}
let curV3=null;
Object.assign(V3,{
 ic:{},ir:null,
 /* a real 3D render of an item's voxel model (3/4 view, lit), cached as a data URL: used for the grid, the inspector, avatars */
 icon(id){if(!this.T)return null;if(this.ic[id])return this.ic[id];const T=this.T;try{
  if(!this.ir){const cv=document.createElement("canvas");this.ir=new T.WebGLRenderer({canvas:cv,antialias:false,alpha:true,preserveDrawingBuffer:true});this.ir.setSize(96,96,false);this.ir.setPixelRatio(1);this.ir.setClearColor(0x000000,0)}
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,20),B=new T.BoxGeometry(1,1,1),M=new T.MeshLambertMaterial({color:0xffffff}),L=sprList(id),im=new T.InstancedMesh(B,M,L.length),m4=new T.Matrix4(),q=new T.Quaternion(),C=new T.Color();
  L.forEach((b,i)=>{m4.compose(new T.Vector3(b[0],b[1],b[2]),q,new T.Vector3(b[3],b[4],b[5]));im.setMatrixAt(i,m4);im.setColorAt(i,C.set(b[6]))});im.rotation.set(.32,-.6,0);sc.add(im);
  sc.add(new T.HemisphereLight(0xffffff,0x8070a8,1.05));const d=new T.DirectionalLight(0xfff4e0,.7);d.position.set(-2,3,4);sc.add(d);cam.position.set(0,0,3.1);cam.lookAt(0,0,0);
  this.ir.render(sc,cam);const url=this.ir.domElement.toDataURL("image/png");im.dispose();B.dispose();M.dispose();return this.ic[id]=url}catch(e){return null}},
 /* minimal simulation state so build3d can run without a plan (menus, intro) */
 stub(){return{t:0,mood:"idle",props:{},parts:[],shake:0,wob:0,po:{x:0,y:0},res:null,cos:[],stamp:null,flash:0,held:null,i:0,ten:0,tv:0,smoke:0,curStep:()=>null}},
 bgOn:0,bgTok:0,bgRaf:0,bgv:null,
 bgStart(){if(this.bgOn)return;this.bgOn=1;const tok=++this.bgTok;this.load().then(ok=>{if(!ok||tok!==this.bgTok||!this.bgOn)return;const cv=document.getElementById("bg3d");if(!cv)return;
  const S=this.stub(),sc=D.sc[Math.floor(Math.random()*8)],plan={summary:"",props:[],timeline:[]};if(this.bgv){this.bgv.dispose();this.bgv=null}
  const v=this.make(S,plan,sc,{bare:1});if(!v)return;this.bgv=v;cv.width=W;cv.height=H;const c=cv.getContext("2d");c.imageSmoothingEnabled=false;let last=performance.now();
  const still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches,moods=["idle","idle","joy","idle","panic","sad"];
  const f=n=>{if(!this.bgOn||tok!==this.bgTok)return;if(n-last>=33){S.t+=Math.min(.1,(n-last)/1000);last=n;S.mood=moods[Math.floor(S.t/3)%moods.length];v.draw(c)}if(still&&S.t>.5)return;this.bgRaf=requestAnimationFrame(f)};this.bgRaf=requestAnimationFrame(f)})},
 bgStop(){this.bgOn=0;this.bgTok++;cancelAnimationFrame(this.bgRaf);if(this.bgv){try{this.bgv.dispose()}catch(e){}this.bgv=null}}});
function build3d(T,R,GL,PREV,S,plan,sc,opt){
 const disp=[],scene=new T.Scene(),cam=new T.PerspectiveCamera(36,16/9,.1,80),BOX=new T.BoxGeometry(1,1,1),MAT=new T.MeshLambertMaterial({color:0xffffff});
 cam.position.set(0,4.6,20.5);cam.lookAt(0,2.6,0);
 scene.add(new T.HemisphereLight(0xe6ecff,0x8070a8,1.0));
 const sun=new T.DirectionalLight(0xfff0d8,.7);sun.position.set(-7,13,11);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sc2=sun.shadow.camera;sc2.left=-14;sc2.right=14;sc2.top=10;sc2.bottom=-10;sc2.near=1;sc2.far=40;scene.add(sun);
 const glow=new T.PointLight(0xffffff,0,14);glow.position.set(5,3,3);scene.add(glow);
 // ---- room: back wall + floor from the cached pixel background, nearest-filtered ----
 const key=(sc.x!=null?sc.x:D.sc.indexOf(sc))+"|"+(sc.t||"");if(!BGC[key]){const t=document.createElement("canvas").getContext("2d");bg(t,sc)}
 const src=BGC[key],crop=(y0,h)=>{const c=document.createElement("canvas");c.width=W;c.height=h;c.getContext("2d").drawImage(src,0,y0,W,h,0,0,W,h);const t=new T.CanvasTexture(c);t.magFilter=t.minFilter=T.NearestFilter;t.generateMipmaps=false;t.colorSpace=T.SRGBColorSpace;disp.push(t);return t};
 const wall=new T.Mesh(new T.PlaneGeometry(38,17),new T.MeshBasicMaterial({map:crop(0,322)}));wall.position.set(0,8.5,-3.6);scene.add(wall);
 const floor=new T.Mesh(new T.PlaneGeometry(38,17),new T.MeshLambertMaterial({map:crop(322,128)}));floor.rotation.x=-Math.PI/2;floor.position.set(0,0,4.9);floor.receiveShadow=true;scene.add(floor);
 [-1,1].forEach(sd=>{const w=new T.Mesh(new T.PlaneGeometry(10,13),new T.MeshLambertMaterial({color:0x14121f}));w.position.set(sd*15.6,6.5,2.6);w.rotation.y=-sd*1.25;scene.add(w)});
 // ---- voxel helpers ----
 const inst=(list,shadow)=>{const im=new T.InstancedMesh(BOX,MAT,list.length),M=new T.Matrix4(),C=new T.Color(),q=new T.Quaternion();
  list.forEach((b,i)=>{M.compose(new T.Vector3(b[0],b[1],b[2]),q,new T.Vector3(b[3],b[4],b[5]));im.setMatrixAt(i,M);im.setColorAt(i,C.set(b[6]))});im.castShadow=shadow!==false;im.receiveShadow=true;im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;disp.push(im);return im};
 const grp=()=>new T.Group(),bx=(w,h,d,col,x,y,z)=>inst([[x||0,y||0,z||0,w,h,d,col]]);
 const sprite=(id,size)=>{const L=sprList(id).map(b=>[b[0]*size,b[1]*size,b[2]*size,b[3]*size,b[4]*size,b[5]*size,b[6]]),g=grp();g.add(inst(L));return g};
 // ---- the hero: voxel Saudi character ----
 const hero=grp(),SK=0xd9a273,WH=0xf6f3ec;hero.position.set((HERO.x-400)/40,0,1.9);scene.add(hero);
 const body=grp();hero.add(body);
 body.add(inst([[-.42,.12,.05,.55,.24,.85,0x1b1b22],[.42,.12,.05,.55,.24,.85,0x1b1b22],[0,.8,0,1.75,1.1,1.05,WH],[0,1.85,0,1.4,1.1,.95,WH],[0,1.3,.5,.12,2.3,.05,0xcfcfd8],[0,2.15,.5,.14,.14,.05,0x9aa3b5],[0,1.7,.5,.14,.14,.05,0x9aa3b5]]));
 const head=grp();head.position.set(0,3,0);body.add(head);
 head.add(inst([[0,0,0,.95,.95,.95,SK],[0,.52,0,1.12,.34,1.12,0xffffff],[-.58,-.05,0,.18,1,1.05,0xffffff],[.58,-.05,0,.18,1,1.05,0xffffff],[0,.22,0,1.16,.12,1.16,0x111111],[0,-.4,.2,.55,.2,.5,SK]].concat([0,1,2,3,4].map(i=>[-.45+i*.225,.74,.1+(i%2)*.3,.13,.06,.13,0xd3162b]))));
 let face=null,faceMood="";
 const setFace=m=>{if(face){head.remove(face);face.children.forEach(c=>c.dispose&&c.dispose())}faceMood=m;face=grp();const Z=.5,K=0x111111,L=[];
  if(m==="panic"){[-.22,.22].forEach(x=>{L.push([x,.05,Z,.28,.28,.05,0xffffff],[x,.05,Z+.03,.1,.1,.05,K])});L.push([0,-.22,Z,.22,.3,.05,0x5a1520])}
  else if(m==="joy"){[-.22,.22].forEach(x=>{L.push([x-.06,.04,Z,.1,.08,.05,K],[x,.1,Z,.1,.08,.05,K],[x+.06,.04,Z,.1,.08,.05,K])});L.push([0,-.2,Z,.44,.22,.05,0x5a1520],[0,-.12,Z+.03,.34,.07,.05,0xffffff])}
  else if(m==="sad"){[-.22,.22].forEach((x,i)=>{L.push([x,.03,Z,.16,.16,.05,K,]);L.push([x,.22,Z,.28,.06,.05,K])});L.push([0,-.22,Z,.3,.06,.05,K],[-.18,-.28,Z,.07,.07,.05,K],[.18,-.28,Z,.07,.07,.05,K])}
  else if(m==="dizzy"){[-.22,.22].forEach(x=>{[[-.07,.07],[.07,.07],[0,0],[-.07,-.07],[.07,-.07]].forEach(p=>L.push([x+p[0],.05+p[1],Z,.07,.07,.05,K]))});[-.2,-.07,.07,.2].forEach((x,i)=>L.push([x,-.22+(i%2)*.06,Z,.1,.06,.05,K]))}
  else{[-.22,.22].forEach(x=>L.push([x,.05,Z,.15,.15,.05,K]));L.push([0,-.2,Z,.3,.06,.05,K],[-.18,-.15,Z,.07,.07,.05,K],[.18,-.15,Z,.07,.07,.05,K])}
  face.add(inst(L,false));head.add(face)};
 const arm=sx=>{const a=grp();a.position.set(sx*.95,2.45,0);a.add(inst([[0,-.45,0,.34,.95,.34,WH],[0,-1.05,0,.32,.32,.32,SK]]));body.add(a);return a},aL=arm(-1),aR=arm(1);
 const hand=new T.Object3D();hand.position.set(0,-1.1,0);aR.add(hand);
 const stars=grp();[0,1,2].forEach(i=>stars.add(bx(.2,.2,.2,0xffcb33,0,0,0)));stars.position.set(0,1,0);head.add(stars);stars.visible=false;
 const tearsH=grp();for(let i=0;i<6;i++)tearsH.add(bx(.1,.14,.08,0x7fd6ff,0,0,0));head.add(tearsH);tearsH.visible=false;
 // ---- props: voxel sprites; the held one rides in the right hand ----
 const props={};Object.values(S.props).forEach(p=>{const g=sprite(p.icon,1.8);g.visible=false;scene.add(g);props[p.id]=g});
 // ---- Scene Composer: the disaster is built from its meaning (title + situation + chosen items + summary) ----
 const ctx=[sc.t,sc.s,plan.summary].concat(plan.props.map(p=>p.label)).join(" ");
 const KIND0=[["child",/ولد|طفل|بنت|ضاع|ضايع|تايه|ابني|الصغير|أطفال/],["fire",/حريق|نار|دخان|شواء|فرن|يحترق|احترق|مشوي|شوي/],["spill",/انسكب|سكب|مويه|ماء|فاض|تسرب|يقطر|قهوة|شاي|دلة|عصير|مطر|غرق/],["chase",/كلب|(^|\s)قط(ة)?(\s|$)|جمل|هرب|مطارد|يطارد|يلاحق|ثور|خروف|حيوان/],["crowd",/إحراج|احراج|ضيوف|عريس|عزيمة|فضيحة|عرس|حفلة|الكل يشوف|يصوّر|ينظرون|الناس/],["fall",/سقط|وقع|انهار|ينهار|سقف|انزلق|ينزلق|يميل|سلم|ينقلب|انقلب/],["fix",/عطل|خرب|فصل|كهرب|مكيف|غسال|انطفأ|ينطفي|سيارة|عطلان|لابتوب|جهاز|تعطل|معلق|مصعد/]];
 const hit=txt=>{for(const [k,re] of KIND0)if(re.test(txt))return k;return null};let kind=hit(" "+[sc.t,sc.s].join(" ")+" ")||hit(" "+ctx+" ")||"obj";
 const dis=grp();dis.position.set(5,0,0);scene.add(dis);let dupd=()=>{};
 const mkPerson=(shirt,pants,hair,scale)=>{const g=grp(),b=grp();g.add(b);b.add(inst([[-.2,.15,0,.3,.3,.4,0x222233],[.2,.15,0,.3,.3,.4,0x222233],[0,.55,0,.7,.5,.45,pants],[0,1.1,0,.75,.7,.45,shirt],[0,1.85,0,.62,.62,.6,SK],[0,2.2,0,.68,.2,.64,hair]]));
  const ar=s=>{const a=grp();a.position.set(s*.5,1.35,0);a.add(inst([[0,-.3,0,.2,.65,.2,shirt],[0,-.7,0,.2,.2,.2,SK]]));b.add(a);return a};g.add(b);g.scale.setScalar(scale||1);return{g,b,l:ar(-1),r:ar(1)}};
 const spawnSprite=(id,sz)=>{const g=sprite(id,sz);g.position.y=sz/2;dis.add(g);return g};
 if(kind==="child"){const k=mkPerson(0xd3162b,0x3a86ff,0x2a1a10,1.15);dis.add(k.g);const tr=grp();for(let i=0;i<10;i++)tr.add(bx(.09,.14,.08,0x7fd6ff,0,0,0));dis.add(tr);
  const chaos=[];for(let i=0;i<4;i++){const c=bx(.6,.5,.5,[0x9a6636,0xe8404f,0x3a86ff,0xffcb33][i],-2.2+i*1.5,.25,-1.3+(i%2)*2.4);dis.add(c);chaos.push(c)}
  const q=grp();q.add(inst([[0,.55,0,.2,.6,.2,0xff4b5c],[0,.1,0,.2,.2,.2,0xff4b5c]]));q.position.set(0,3.7,0);dis.add(q);
  dupd=(t)=>{const w=Math.sin(t*1.4)*1.3;k.g.position.x=w;k.g.rotation.y=Math.cos(t*1.4)*.7;k.l.rotation.z=-(2.3+Math.sin(t*9)*.5);k.r.rotation.z=2.3+Math.sin(t*9+1)*.5;k.b.rotation.z=Math.sin(t*8)*.04;
   tr.children.forEach((d,i)=>{const ph=(t*1.6+i/10)%1,sd=i%2?1:-1;d.position.set(w+sd*.18,2.35-ph*ph*1.9,.32+Math.sin(i)*.05);d.scale.setScalar(ph<.95?1:0)});
   chaos.forEach((c,i)=>{c.rotation.y=t*(.6+i*.3);c.position.y=.25+Math.abs(Math.sin(t*2+i))*.35});q.position.y=3.6+Math.sin(t*4)*.15;q.rotation.y=t*2}}
 else if(kind==="fire"){const base=bx(2.4,.4,1.4,0x55341a,0,.2,0),cols=[0xd3162b,0xf28a2a,0xffcb33,0xfff2a8],fl=[];dis.add(base);
  for(let i=0;i<9;i++){const l=Math.floor(i/3),m=bx(.9-l*.18,.9-l*.1,.9-l*.18,cols[Math.min(3,l+(i%2))],(i%3-1)*.7,.8+l*.6,0);dis.add(m);fl.push(m)}
  const sp=[];for(let i=0;i<8;i++){const s=bx(.1,.1,.1,0xffe14d,0,0,0);dis.add(s);sp.push(s)}
  dupd=(t)=>{fl.forEach((m,i)=>{const l=Math.floor(i/3);m.scale.y=1+Math.sin(t*9+i*1.7)*.28;m.position.y=.8+l*.6+Math.sin(t*7+i)*.05;m.rotation.y=t*.5+i});sp.forEach((s,i)=>{const ph=(t*.9+i/8)%1;s.position.set(Math.sin(i*2.3)*.9,.8+ph*3.2,Math.cos(i*1.7)*.5);s.scale.setScalar(1-ph)})}}
 else if(kind==="spill"){const pud=[],cs=[0x3a86ff,0x53d3e6,0x2e6fd8];for(let i=0;i<6;i++){const p=bx(1.2+i*.2,.06,.9+(i%3)*.3,cs[i%3],(i-2.5)*.55,.04+i*.004,(i%2?.5:-.3));dis.add(p);pud.push(p)}
  const cup=sprite("water",1.7);cup.position.set(-1.8,.9,0);cup.rotation.z=1.3;dis.add(cup);const dr=[];for(let i=0;i<6;i++){const d=bx(.12,.2,.12,0x7fd6ff,0,0,0);dis.add(d);dr.push(d)}
  dupd=(t)=>{pud.forEach((p,i)=>{const g=.6+Math.min(.5,(t%6)*.12)+Math.sin(t*2+i)*.04;p.scale.set(g,1,g)});dr.forEach((d,i)=>{const ph=(t*1.3+i/6)%1;d.position.set(-1.6+ph*.4,1.6-ph*ph*1.5,(i%3-1)*.3);d.scale.setScalar(ph<.92?1:0)})}}
 else if(kind==="crowd"){const ppl=[],cl=[0xd3162b,0x3a86ff,0x3ddc84,0xffcb33,0xb38bff];for(let i=0;i<5;i++){const k=mkPerson(cl[i],0x222233,0x111118,.85);k.g.position.set(-3.2+i*1.7,0,-2.2+(i%2)*.7);dis.add(k.g);ppl.push(k)}
  const o=spawnSprite(sc.q,2.6);o.position.set(0,1.3,.8);
  dupd=(t)=>{ppl.forEach((k,i)=>{k.b.position.y=Math.abs(Math.sin(t*5+i))*.18;k.r.rotation.z=i%2?2.4+Math.sin(t*6+i)*.3:.2;k.l.rotation.z=-(.3+Math.abs(Math.sin(t*3+i))*.6);k.g.rotation.y=Math.sin(t*1.5+i)*.3});o.rotation.y=Math.sin(t*1.2)*.3}}
 else if(kind==="chase"){const d=grp(),BR=0x9a6636,legs=[];d.add(inst([[0,.95,0,1.5,.7,.7,BR],[.95,1.3,0,.7,.7,.7,BR],[1.35,1.2,0,.3,.25,.45,0x222233],[.8,1.75,.2,.22,.4,.2,0x55341a],[1.1,1.75,-.2,.22,.4,.2,0x55341a]]));
  [[-.55,.3],[.55,.3],[-.55,-.3],[.55,-.3]].forEach(p=>{const l=bx(.2,.6,.2,0x55341a,p[0],.3,p[1]);d.add(l);legs.push(l)});const tail=bx(.2,.2,.7,BR,-.9,1.3,0);d.add(tail);dis.add(d);
  const dust=[];for(let i=0;i<8;i++){const s=bx(.2,.2,.2,0xb9a47a,0,0,0);dis.add(s);dust.push(s)}
  dupd=(t)=>{d.position.x=Math.sin(t*1.8)*2.6;d.rotation.y=Math.cos(t*1.8)>0?0:Math.PI;d.position.y=Math.abs(Math.sin(t*11))*.18;legs.forEach((l,i)=>{l.position.y=.3+Math.max(0,Math.sin(t*14+i*1.6))*.2});tail.rotation.z=Math.sin(t*16)*.5;
   dust.forEach((s,i)=>{const ph=(t*1.4+i/8)%1;s.position.set(d.position.x-Math.sign(Math.cos(t*1.8)||1)*ph*1.5,.2+ph*.6,(i%3-1)*.4);s.scale.setScalar(1-ph)})}}
 else if(kind==="fall"){const st=grp(),cs=[0x9a6636,0xe8404f,0x3a86ff];cs.forEach((c,i)=>st.add(bx(1.8-i*.25,1.1,1.3,c,0,.55+i*1.1,0)));dis.add(st);const dust=[];for(let i=0;i<6;i++){const s=bx(.25,.25,.25,0xb9a47a,0,0,0);dis.add(s);dust.push(s)}
  dupd=(t)=>{const a=Math.sin(t*2)*.25+Math.sin(t*5)*.05;st.rotation.z=a;st.position.x=a*2;dust.forEach((s,i)=>{const ph=(t*1.2+i/6)%1;s.position.set((i-2.5)*.5,.2+ph*1.4,.6);s.scale.setScalar(1-ph)})}}
 else{const o=spawnSprite(sc.q,3.6);const sk=[];if(kind==="fix")for(let i=0;i<8;i++){const s=bx(.14,.14,.14,i%2?0xffe14d:0x53d3e6,0,0,0);dis.add(s);sk.push(s)}
  dupd=(t)=>{o.rotation.y=Math.sin(t*1.1)*.35;sk.forEach((s,i)=>{const ph=(t*2+i/8)%1;s.position.set(Math.sin(i*2.1)*1.2*ph,2.6+ph*1.2*Math.cos(i),.8);s.scale.setScalar(ph<.9?1:0)})}}
 const good=sprite("check",1.8),boom=sprite("boom",3.4);good.visible=boom.visible=false;scene.add(good,boom);
 // ---- particles (voxel, with Z) ----
 const PN=300,pm=new T.InstancedMesh(BOX,MAT,PN),M4=new T.Matrix4(),Q=new T.Quaternion(),VP=new T.Vector3(),VS=new T.Vector3(),CC=new T.Color();pm.castShadow=false;pm.frustumCulled=false;disp.push(pm);scene.add(pm);
 for(let i=0;i<PN;i++){pm.setColorAt(i,CC.set(0xffffff))}
 const wp=new T.Vector3(),pr=new T.Vector3(),P2={};
 const lerpSet=(m,t)=>{};
 let t0=0;
 const draw=c=>{const t=S.t,m=S.mood||"idle";if(m!==faceMood)setFace(m);
  // hero pose
  const cur=S.curStep&&S.curStep(),sw=m==="dizzy"?Math.sin(t*5)*.25:m==="panic"?Math.sin(t*40)*.07:Math.sin(t*2.2)*.04,jump=m==="joy"?Math.abs(Math.sin(t*7))*.45:0;
  hero.position.y=jump;body.rotation.z=sw*.1;body.position.x=sw;hero.rotation.y=Math.sin(t*(m==="panic"?9:1.1))*(m==="panic"?.5:.28);
  const holding=!!(S.held&&S.props[S.held]&&S.props[S.held].vis);
  let la=.22,ra=.22,rx=0;if(m==="panic"){la=ra=2.75+Math.sin(t*30)*.45}else if(m==="joy"){la=ra=2.9}else if(m==="sad"){la=ra=.08}else if(m==="dizzy"){la=1.2+Math.sin(t*6)*.5;ra=1.2-Math.sin(t*6)*.5}else if(holding){ra=1.15;rx=-1.25}
  aL.rotation.z=-la;aR.rotation.z=ra;aR.rotation.x=rx;
  stars.visible=m==="dizzy";if(stars.visible)stars.children.forEach((s,i)=>{const a=t*4+i*2.1;s.position.set(Math.cos(a)*.7,.95+Math.sin(a*.7)*.12,Math.sin(a)*.7);s.rotation.y=a});
  tearsH.visible=m==="sad";if(tearsH.visible)tearsH.children.forEach((d,i)=>{const ph=(t*1.5+i/6)%1,sd=i%2?1:-1;d.position.set(sd*.22,-.02-ph*ph*1.2,.52);d.scale.setScalar(ph<.9?1:0)});
  hero.updateMatrixWorld(true);hand.getWorldPosition(wp);
  // props
  Object.values(S.props).forEach(p=>{const g=props[p.id];if(!g)return;g.visible=!!p.vis;if(!p.vis)return;const held=S.held===p.id&&!(cur&&cur.prop===p.id&&cur.type==="enter"),z=p.z||0;
   if(held){g.position.set(wp.x,wp.y+.35+Math.sin(t*3)*.04,wp.z+.15);g.rotation.set(0,hero.rotation.y*.5,0);g.scale.setScalar(.8)}
   else{g.position.set((p.x-400)/40,Math.max(.05,(366-p.y)/40),1.1+z*2.4);g.rotation.set(Math.sin(t*3+p.x)*.05+(z>.1?z*.6:0),(p.r||0)*.4+t*(z>.1?4:.6)*(z>.1?1:.15),-(p.r||0));g.scale.setScalar(1+z*.3)}});
  // disaster
  dis.position.set(5+(S.po.x/40)+Math.sin(S.t*55)*S.wob*.18,Math.max(0,-S.po.y/40),0);dupd(t,S);
  const res=S.res,ok=res&&(res.o==="saved"||res.o==="absurd_win");good.visible=!!(res&&ok);boom.visible=!!(res&&!ok&&Math.floor(t*8)%2);
  if(good.visible){good.position.set(6.9+S.po.x/40,4.6+Math.sin(t*4)*.15,1);good.rotation.y=t*2}if(boom.visible)boom.position.set(5+S.po.x/40,2.4,1.4);
  glow.intensity=res?1.4+Math.sin(t*8)*.35:0;glow.color.set(res?(ok?0x3ddc84:0xff4b5c):0xffffff);
  // particles
  let n=0;S.parts.forEach(q=>{if(n>=PN)return;const sm=q.k==="s",z=(q.z==null?.5:q.z)*2.4;VP.set((q.x-400)/40,Math.max(.03,(366-q.y)/40),1+z);const s=Math.max(.06,(sm?q.s*(1+(1.5-q.l)*.9):q.s*(.8+(q.z||.5)*.7))/40*(sm?Math.min(1,q.l):1));VS.set(s,s,s);M4.compose(VP,Q,VS);pm.setMatrixAt(n,M4);pm.setColorAt(n,CC.set(q.c));n++});
  VS.set(0,0,0);for(;n<PN;n++){M4.compose(VP,Q,VS);pm.setMatrixAt(n,M4)}pm.instanceMatrix.needsUpdate=true;pm.instanceColor.needsUpdate=true;
  // camera (gentle parallax + shake), render
  cam.position.set(Math.sin(t*.4)*.5+(Math.random()-.5)*S.shake*.03,4.6+(Math.random()-.5)*S.shake*.03,20.5);cam.lookAt(0,2.6,0);
  R.render(scene,cam);
  // ---- compose on the 2D canvas: motion blur ghost on fast motion, the 3D frame, glow, vignette, then crisp RTL overlays ----
  const fast=S.shake>6||Object.values(S.props).some(p=>p.tr&&p.tr.length>4);
  if(fast&&PREV._ok){c.globalAlpha=.3;c.drawImage(PREV,0,0,W,H);c.globalAlpha=1}
  c.drawImage(GL,0,0,W,H);const pc=PREV.getContext("2d");pc.drawImage(GL,0,0);PREV._ok=1;
  if(res){c.save();c.globalCompositeOperation="lighter";const g=c.createRadialGradient(600,250,10,600,250,380);g.addColorStop(0,ok?"rgba(61,220,132,.18)":"rgba(255,75,92,"+(.15+Math.sin(t*8)*.05)+")");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H);c.restore()}
  {const wt=(sc.t||"")+" "+(sc.s||""),rain=/مطر|غيم|سيل|عاصف|رعد|ماطر/.test(wt),dust=/غبار|عجاج|هبوب|رمال/.test(wt),dark=/ظلام|انقطع|كهرب|ليل|عتمة/.test(wt);
   if(rain||dust||dark){c.save();c.fillStyle=rain?"rgba(20,32,60,.38)":dust?"rgba(170,130,70,.28)":"rgba(0,0,10,.5)";c.fillRect(0,0,W,H);
    if(rain){c.fillStyle="rgba(10,14,28,.55)";for(let i=0;i<7;i++){const cx=(i*140+((t*14)%140))%(W+120)-60;c.fillRect(cx,0,110,34+(i%3)*10);c.fillRect(cx+20,24,80,22)}
     c.strokeStyle="rgba(190,225,255,.75)";c.lineWidth=2;c.beginPath();for(let i=0;i<70;i++){const ph=(t*1.6+i*.137)%1,x0=(i*97)%W+ph*26,y0=ph*H*1.1-20;c.moveTo(x0,y0);c.lineTo(x0-7,y0+20)}c.stroke()}
    c.restore()}}
  vig(c);
  if(opt.bare)return;
  // labels (projected from 3D positions)
  Object.values(S.props).forEach(p=>{const g=props[p.id];if(!g||!g.visible||!String(p.label||"").trim())return;pr.copy(g.position);pr.y-=.95;pr.project(cam);const lx=(pr.x*.5+.5)*W,ly=(-pr.y*.5+.5)*H,lb=lay(c,p.label,120,2,15,11),ph=lb.Ls.length*lb.z*1.3+12;panel(c,lx,ly+ph/2,Math.min(126,lb.w+18),ph,"rgba(5,5,10,.8)","#1de9ff");txt(c,p.label,lx,ly+ph/2,15,"#fff",null,116,2)});
  S.cos.forEach(o=>{const s=Math.min(1,o.a*7)*(1+Math.sin(o.a*30)*.04);c.save();c.translate(o.x,o.y);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=5;burst(c,0,0,84,o.a*.6,10);c.fill();c.stroke();txt(c,o.t,0,0,26,"#d3162b","#fff",118,2);c.restore()});
  if(S.stamp){const y=Math.min(210,-100+S.stamp.a*900);c.save();c.translate(400,y);c.rotate(-.14);c.fillStyle="#d3162b";c.strokeStyle="#000";c.lineWidth=6;c.fillRect(-230,-50,460,100);c.strokeRect(-230,-50,460,100);txt(c,"ممنوع!",0,0,48,"#fff","#000",420,1);c.restore()}
  if(S.flash>0&&res){c.fillStyle="rgba(255,255,255,"+(S.flash*.35)+")";c.fillRect(0,0,W,H)}
  {const nn=plan.timeline?plan.timeline.length:8,tg=res?S.ten:Math.min(.92,.12+S.i/Math.max(4,nn)*.8+S.shake/40);S.tv=(S.tv||0)+(tg-(S.tv||0))*.12;const v=Math.max(0,Math.min(1,S.tv+Math.sin(t*9)*.012));c.save();c.globalAlpha=.9;c.fillStyle="rgba(5,5,10,.7)";c.fillRect(20,H-34,260,12);c.fillStyle="hsl("+Math.round(120-120*v)+",90%,55%)";c.fillRect(22,H-32,256*v,8);c.strokeStyle="rgba(255,255,255,.35)";c.lineWidth=1;c.strokeRect(20.5,H-33.5,260,12);c.restore()}
  if(res){const k=Math.min(1,res.a*4),col={saved:"#3ddc84",absurd_win:"#ffc933",backfire:"#ff8a2a",chaotic_fail:"#ff4b5c"}[res.o],m2=lay(c,res.t,640,2,26,16);c.save();c.translate(400,62);c.scale(k,k);panel(c,0,0,680,Math.max(60,m2.Ls.length*m2.z*1.3+22),col,"#000",col);txt(c,res.t,0,0,26,"#0a0a0f",null,640,2);c.restore()}};
 const dispose=()=>{try{scene.traverse(o=>{if(o.isMesh&&o.geometry!==BOX&&o.geometry.dispose)o.geometry.dispose()});disp.forEach(d=>d.dispose&&d.dispose());MAT.dispose();BOX.dispose();PREV._ok=0}catch(e){}};
 return{draw,dispose,kind}}
