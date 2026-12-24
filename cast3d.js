"use strict";
/* ===== CAST3D: whoever a plan sends for (js/02b-who.js) =====
   «اتصلت على الدفاع المدني وجت سيارة الإطفاء» · «الهليكوبتر شالت السيارة» · «جاء جني وحل المشكلة»
   The outsiders, who are in no scene of their own: fire truck, ambulance, tow truck, crane, loader · helicopter, plane, drone, flying saucer,
   rocket, hot-air balloon · doctor, medic, fireman, robot, genie, superhero, parachutist, giant · horse, cow, lion.
   Vehicles and flyers are built like those of kinds3d-out.js (their front is +x), people are looks of people3d.js, beasts are species of animals3d.js.
   What a machine can do besides standing there:
     R.wheels, R.wr       its wheels, and how big they are (it rolls by the road it covers)
     R.tick(t)            its lights, its rotors, its flame
     R.aim(p, k)          turns its boom, cannon or beam to the point p of its own frame; k: how far out of its rest (0…1)
     R.hook               an object where its rope is tied, or where its water comes out */
(()=>{
const {part,decal,write,kind,mixC,two,wheel,plate,ring,Bake,vmat,ez,cl,mix}=BK3,{grp,shade,hex,rnd,GEO,add}=MD3.H,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,at2=Math.atan2,hyp=Math.hypot;
const D=(k,f)=>MD3.def(k,kind(k,f));
const INK=0x23242c,DARK=0x3a3b45,STEEL=0xc4cad2,CHROME=0xe2e7ee,GLASS=0x35506e,GLINT=0x86acd0,LAMP=0xfff3c4,RED=0xd3262b,GOLD=0xd9a834,WHITE=0xf6f7f9,YEL=0xf6b81f;
const TX=(g,name,s,w,h,col,p,r,o)=>decal(g,name,w,h,(x,W,Q)=>write(x,s,W/2,Q/2,W*.96,Q*.95,col,o),p,r,{a:1});
/* a red crescent, cut out of paper: on both sides of whatever it is on */
const crescent=(g,name,s,p,r,bg)=>decal(g,name,s,s,(x,w)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,w)}x.fillStyle="#d3262b";x.beginPath();x.arc(w*.47,w*.5,w*.37,0,7);x.fill();x.globalCompositeOperation=bg?"source-over":"destination-out";x.fillStyle=bg||"#000";x.beginPath();x.arc(w*.6,w*.5,w*.3,0,7);x.fill();x.globalCompositeOperation="source-over"},p,r,{a:1});
/* a pair of beacons that take turns: at = [[x, y, z, colour], …] */
function beacons(g,at,s,hz){const L=at.map(([x,y,z,c],i)=>[0,1].map(on=>part(g,"bcn"+i+on,B=>B.rb(s[0],s[1],s[2],Math.min(s[0],s[1],s[2])*.35,on?c:shade(c,-.55),[x,y,z],null,on?"e":"s"))));
 const f=t=>{const k=Math.floor(t*(hz||5));L.forEach((q,i)=>{const on=(k+i)%2===0;q[1].visible=on;q[0].visible=!on})};f(0);return f}
/* a side view with real wheel arches cut out of it: the outline from the bottom rear corner over the top to the bottom front one */
const arches=(side,wx,r,yu,m)=>{const ar=r+(m||.1),a=Math.asin(cl((yu-r)/ar,-1,1));return side.concat(wx.slice().sort((p,q)=>q-p).map(x=>["a",x,r,ar,a,PI-a,false]))};
const wells=(B,wx,r,c,W)=>two(s=>wx.forEach(x=>B.to(r+.1,.055,c,[x,r,s*W/2-s*.02],null,PI,"s")));
const lamps=(B,x,y,z,s)=>{B.rb(.14,.28,.5,.07,INK,[x-.05,y,s*z]);B.rb(.14,.18,.38,.06,LAMP,[x-.01,y,s*z],null,"e")},tails=(B,x,y,z,s)=>{B.rb(.12,.34,.3,.05,INK,[x+.05,y,s*z]);B.rb(.1,.14,.22,.04,0xff3a30,[x+.01,y+.08,s*z],null,"e");B.rb(.1,.09,.22,.03,0xffb04a,[x+.01,y-.09,s*z],null,"e")};
const hazard=(B,x0,x1,y,h,z,n)=>{for(let i=0;i<n;i++){const w=(x1-x0)/n;B.pr([[0,0],[w*.55,0],[w*.55+h*.6,h],[h*.6,h]],.035,0,i%2?INK:YEL,[x0+i*w,y,z])}};
/* where a boom has to point: from its foot b to p; -> {yaw, el, d} */
const aimAt=(p,b)=>{const dx=p.x-b[0],dy=p.y-b[1],dz=p.z-b[2],h=hyp(dx,dz);return{yaw:at2(-dz,dx),el:at2(dy,h),h,d:hyp(h,dy)}};
/* =====================================================================================
   ON WHEELS
   ===================================================================================== */
D("firetruck",(H,o)=>{const g=grp(),c=hex(o.c||0xd3262b),dk=shade(c,-.28),r=.62,yu=.6,W=2.54,wx=[-2.35,2.68],Wh=[];
 part(g,"body",B=>{
  B.pr(arches([[-3.95,yu,.05],[-4.0,2.86,.1],[.36,2.86,.04],[.44,3.14,.1],[2.86,3.22,.2],[3.46,2.94,.3],[3.93,1.88,.22],[4.02,.96,.12],[3.94,yu,.06]],wx,r,yu),W,.12,c,null,null,"s");
  B.bx(7.6,.5,W*.76,INK,[0,yu+.3,0]);wells(B,wx,r,dk,W);
  two(s=>{const z=s*W/2;
   // the crew cab: two windows, two doors
   B.pr([[.72,2.06,.05],[.72,2.92,.1],[1.62,2.94,.1],[1.62,2.06,.05]],.05,0,GLASS,[0,0,z],null,"s");B.pr([[1.84,2.06,.05],[1.84,2.95,.1],[2.86,2.96,.16],[3.36,2.06,.06]],.05,0,GLASS,[0,0,z],null,"s");
   B.pr([[.86,2.12],[1.14,2.86],[1.3,2.86],[1.02,2.12]],.07,0,GLINT,[0,0,z],null,"s");B.pr([[2.2,2.12],[2.48,2.88],[2.7,2.88],[2.42,2.12]],.07,0,GLINT,[0,0,z],null,"s");
   [.6,1.73].forEach(x=>B.bx(.03,2.2,.03,INK,[x,1.92,z]));B.bx(.03,1.0,.03,INK,[3.34,1.5,z]);[1.5,2.02].forEach(x=>B.rb(.26,.07,.08,.02,CHROME,[x,1.92,z+s*.02],null,"s"));
   // a white belt between two gold lines all the way round, and the bright chequers under it
   B.bx(7.86,.36,.03,WHITE,[-.02,1.6,z]);B.bx(7.86,.045,.036,GOLD,[-.02,1.8,z],null,"s");B.bx(7.86,.045,.036,GOLD,[-.02,1.4,z],null,"s");
   // roller shutters, a steel step, a coiled hose
   [-3.32,-2.02,-.72].forEach(x=>{B.rb(1.18,.92,.06,.04,DARK,[x,2.34,z]);B.rb(1.08,.82,.08,.03,0xc9ced6,[x,2.34,z],null,"s");for(let i=0;i<6;i++)B.bx(1.06,.02,.09,0x8d949e,[x,2.02+i*.13,z]);B.bx(.34,.05,.1,INK,[x,1.98,z])});
   B.rb(2.6,.08,.22,.03,STEEL,[.1,.62,s*1.24],null,"s");[.27,.19,.11].forEach(q=>B.to(q,.045,0xc9a24a,[-.72,1.06,z+s*.02],null,0));B.sp(.05,CHROME,[-.72,1.06,z+s*.03],null,"s");
   B.rb(.7,.42,.05,.04,dk,[.45,1.08,z]);
   lamps(B,3.98,1.18,.84,s);tails(B,-4.0,1.1,.95,s);B.rb(.1,.09,.22,.03,0xff9a2a,[4.0,.94,s*.84],null,"e");
   B.tu([[3.56,2.86,s*1.12],[3.98,2.8,s*1.44],[3.98,2.2,s*1.44]],.032,INK);B.rb(.1,.5,.24,.05,INK,[3.98,2.42,s*1.46]);B.bx(.02,.4,.18,GLINT,[3.92,2.42,s*1.46],null,"s")});
  // the windscreen lies on the slope of the nose
  B.pr([[3.42,2.86],[3.86,1.96],[3.95,2.0],[3.5,2.9]],2.14,0,GLASS,null,null,"s");B.pr([[3.5,2.72],[3.64,2.42],[3.71,2.46],[3.57,2.76]],1.0,0,GLINT,[0,0,-.4],null,"s");B.bx(.03,.95,.06,INK,[3.71,2.42,0],[0,0,.45]);
  B.rb(.1,.42,1.2,.06,INK,[3.99,1.5,0]);for(let i=0;i<3;i++)B.bx(.05,.05,1.12,CHROME,[4.04,1.38+i*.12,0],null,"s");
  B.rb(.38,.34,2.5,.1,0xe6e9ee,[3.96,.76,0],null,"s");two(s=>B.cy(.08,.08,.05,LAMP,[4.16,.78,s*.7],[0,0,PI/2],"s",10));
  B.rb(.3,.16,2.4,.05,0x8d949e,[-4.0,.62,0],null,"s");
  // the ladder, on its rack
  two(s=>{B.rb(5.3,.1,.09,.03,CHROME,[-1.5,3.22,-.6+s*.3],null,"s");B.rb(3.6,.09,.08,.03,STEEL,[-2.0,3.36,-.6+s*.22],null,"s")});for(let i=0;i<12;i++)B.cy(.032,.032,.6,STEEL,[-3.95+i*.44,3.22,-.6],[PI/2,0,0],"s",7);[-3.4,-1.6,.1].forEach(x=>B.rb(.12,.34,.9,.03,DARK,[x,3.02,-.6]));
  // lockers on the roof, the foot of the cannon
  B.rb(1.5,.3,.7,.06,dk,[-2.9,3.0,.62],null,"s");B.cy(.3,.36,.16,DARK,[-.55,2.94,.45],null,"s",16)});
 two(s=>{TX(g,"dm","الدفاع المدني",2.5,.36,"#8f1418",[-2.0,1.6,s*(W/2+.02)],[0,s>0?0:PI,0]);TX(g,"n998","٩٩٨",.62,.34,"#8f1418",[2.5,1.6,s*(W/2+.02)],[0,s>0?0:PI,0])});
 plate(g,"٩٩٨ د م ن",[4.17,.8,0],PI/2);
 // the water cannon: it turns, and its barrel lifts
 const F=[-.55,3.12,.45],yw=grp(g),bl=grp(yw);yw.position.set(F[0],F[1],F[2]);bl.position.y=.18;
 part(yw,"cn0",B=>{B.cy(.2,.24,.2,RED,[0,.02,0],null,"s",16);two(s=>B.rb(.18,.34,.07,.03,DARK,[0,.18,s*.19],null,"s"))});
 part(bl,"cn1",B=>{const X=[0,0,PI/2];B.cy(.13,.15,.4,STEEL,[-.05,0,0],X,"s",14);B.cy(.09,.12,.95,STEEL,[.55,0,0],X,"s",14);B.cy(.14,.1,.24,RED,[1.06,0,0],X,"s",14);B.to(.14,.03,CHROME,[1.18,0,0],[0,PI/2,0],0,"s");B.to(.17,.03,INK,[-.32,.0,0],[0,PI/2,0],0,"")});
 const hook=grp(bl);hook.position.x=1.2;
 const tick=beacons(g,[[2.0,3.36,.52,0xff2f2f],[2.0,3.36,-.52,0x2f6bff]],[.42,.24,.78]);
 wx.forEach(x=>two(s=>Wh.push(wheel(g,r,.46,[x,r,s*(W/2-.2)],{n:8,rim:0xd8dce2}))));
 return{g,wheels:Wh,wr:r,c,tick,hook,aim(p,k){const a=aimAt(p,[F[0],F[1]+.18,F[2]]);yw.rotation.y=a.yaw*k;bl.rotation.z=(a.el+.16)*k}}});

D("ambulance",(H,o)=>{const g=grp(),c=hex(o.c||WHITE),r=.54,yu=.46,W=2.34,wx=[-1.86,2.06],Wh=[];
 part(g,"body",B=>{
  B.pr(arches([[-3.02,yu,.05],[-3.08,2.94,.16],[1.0,3.0,.26],[1.46,2.7,.28],[2.2,1.74,.24],[2.92,1.48,.26],[3.1,.96,.12],[3.04,yu,.06]],wx,r,yu),W,.12,c,null,null,"s");
  B.bx(5.7,.4,W*.76,INK,[0,yu+.24,0]);wells(B,wx,r,0xb9bfc8,W);
  two(s=>{const z=s*W/2;
   B.pr([[.42,1.76,.05],[.42,2.58,.1],[1.2,2.58,.14],[1.88,1.76,.06]],.05,0,GLASS,[0,0,z],null,"s");B.pr([[.8,1.82],[1.06,2.5],[1.22,2.5],[.96,1.82]],.07,0,GLINT,[0,0,z],null,"s");
   B.rb(1.5,.58,.05,.1,GLASS,[-1.85,2.3,z],null,"s");B.pr([[-2.3,2.08],[-2.08,2.52],[-1.9,2.52],[-2.12,2.08]],.07,0,GLINT,[0,0,z],null,"s");B.bx(.04,.58,.06,0xd6dbe2,[-1.85,2.3,z]);
   // the red belt and its chequers
   B.bx(5.96,.24,.03,RED,[-.02,1.3,z]);for(let i=0;i<11;i++){B.bx(.26,.12,.032,i%2?RED:YEL,[-2.72+i*.52,1.08,z]);B.bx(.26,.12,.032,i%2?YEL:RED,[-2.46+i*.52,1.08,z])}B.bx(5.9,.03,.034,0x2f6bff,[-.02,1.46,z]);
   [.3,-.92].forEach(x=>B.bx(.03,2.0,.03,0x8d949e,[x,1.75,z]));B.bx(.03,1.0,.03,0x8d949e,[1.94,1.24,z]);[.5,-.7].forEach(x=>B.rb(.26,.07,.08,.02,DARK,[x,1.62,z+s*.02]));
   B.rb(.14,.05,.2,.02,INK,[1.72,1.86,s*1.2]);B.rb(.16,.3,.24,.06,c,[1.76,2.02,s*1.38],null,"s");B.bx(.02,.22,.17,GLINT,[1.67,2.02,s*1.38],null,"s");
   lamps(B,2.96,1.14,.78,s);tails(B,-3.06,1.0,.92,s);
   // the back doors
   B.rb(.06,1.9,1.04,.05,0xeceff3,[-3.08,1.72,s*.54],null,"s");B.rb(.08,.62,.76,.08,GLASS,[-3.1,2.28,s*.54],null,"s");B.rb(.1,.26,.06,.02,DARK,[-3.13,1.52,s*.12])});
  B.pr([[1.42,2.62],[2.12,1.8],[2.21,1.86],[1.5,2.68]],1.98,0,GLASS,null,null,"s");B.pr([[1.54,2.48],[1.78,2.2],[1.86,2.25],[1.62,2.53]],.9,0,GLINT,[0,0,-.4],null,"s");
  B.rb(.1,.2,1.0,.05,INK,[3.02,1.12,0]);for(let i=0;i<2;i++)B.bx(.05,.035,.94,CHROME,[3.07,1.07+i*.09,0],null,"s");B.rb(.34,.28,2.28,.1,DARK,[3.02,.66,0]);B.rb(.28,.14,2.2,.05,DARK,[-3.1,.56,0]);
  B.rb(.6,.1,1.9,.04,DARK,[.72,3.0,0]);B.rb(.5,.26,.5,.06,c,[-1.6,3.06,0],null,"s");for(let i=0;i<3;i++)B.bx(.4,.03,.52,0x8d949e,[-1.6,3.0+i*.08,0])});
 two(s=>{const z=s*(W/2+.02),ry=s>0?0:PI;TX(g,"is","إسعاف",1.15,.5,"#d3262b",[-.32,1.92,z],[0,ry,0]);crescent(g,"cr",.52,[-.32,2.46,z],[0,ry,0])});
 TX(g,"isf","إسعاف",1.0,.34,"#d3262b",[2.58,1.625,0]).rotation.set(-1.22,PI/2,0,"YXZ");
 plate(g,"٩٩٧ س ع ف",[3.21,.7,0],PI/2);
 const tick=beacons(g,[[.72,3.14,.56,0xff2f2f],[.72,3.14,-.56,0x2f6bff]],[.42,.22,.72]);
 wx.forEach(x=>two(s=>Wh.push(wheel(g,r,.38,[x,r,s*(W/2-.17)],{rim:0xd8dce2}))));return{g,wheels:Wh,wr:r,c,tick}});

/* a tow truck: it backs up to what it pulls; the hook hangs from the boom behind it */
D("towtruck",(H,o)=>{const g=grp(),c=hex(o.c||0x1f7a52),dk=shade(c,-.28),r=.58,yu=.56,W=2.36,wx=[-1.75,2.32],Wh=[];
 part(g,"body",B=>{
  B.pr(arches([[.42,yu,.05],[.42,2.6,.16],[1.36,2.66,.26],[1.86,1.74,.2],[3.06,1.56,.3],[3.3,1.0,.14],[3.24,yu,.06]],[2.32],r,yu),W,.12,c,null,null,"s");
  B.pr(arches([[-3.1,yu+.1,.05],[-3.14,1.16,.06],[.44,1.16,.04],[.44,yu+.1,.04]],[-1.75],r,yu+.1),W,.08,c,null,null,"s");B.bx(6.1,.36,W*.72,INK,[0,yu+.28,0]);wells(B,wx,r,dk,W);
  two(s=>{const z=s*W/2;B.pr([[.6,1.74,.05],[.6,2.44,.1],[1.24,2.46,.14],[1.62,1.74,.06]],.05,0,GLASS,[0,0,z],null,"s");B.pr([[.82,1.8],[1.02,2.38],[1.16,2.38],[.96,1.8]],.07,0,GLINT,[0,0,z],null,"s");
   B.bx(.03,1.7,.03,INK,[.5,1.6,z]);B.bx(.03,1.1,.03,INK,[1.72,1.3,z]);B.rb(.26,.07,.08,.02,CHROME,[.72,1.58,z+s*.02],null,"s");B.bx(2.6,.1,.03,GOLD,[1.8,1.36,z],null,"s");hazard(B,-3.0,.36,.92,.16,z,10);
   B.rb(.16,.3,.24,.06,c,[1.52,1.94,s*1.34],null,"s");B.rb(.14,.05,.2,.02,INK,[1.52,1.8,s*1.2]);lamps(B,3.22,1.22,.8,s);tails(B,-3.14,.9,.95,s);
   // tool lockers on the deck
   B.rb(1.0,.5,.4,.05,0xd8dce2,[-.2,1.42,s*.92],null,"s");B.bx(.9,.03,.42,0x8d949e,[-.2,1.42,s*.92]);B.bx(.16,.05,.44,INK,[-.2,1.52,s*.92])});
  B.pr([[1.32,2.58],[1.76,1.8],[1.85,1.84],[1.4,2.62]],1.98,0,GLASS,null,null,"s");B.pr([[1.42,2.46],[1.6,2.14],[1.68,2.18],[1.5,2.5]],.8,0,GLINT,[0,0,-.4],null,"s");
  B.rb(.1,.3,1.1,.05,INK,[3.22,1.24,0]);for(let i=0;i<3;i++)B.bx(.05,.04,1.02,CHROME,[3.27,1.14+i*.09,0],null,"s");B.rb(.36,.3,2.36,.1,0x9aa1ab,[3.2,.74,0],null,"s");
  B.bx(3.3,.05,2.1,0x6d727c,[-1.36,1.19,0]);for(let i=0;i<7;i++)B.bx(.06,.03,2.0,0x8d949e,[-2.8+i*.46,1.225,0]);
  B.rb(.4,.1,1.9,.04,DARK,[1.0,2.68,0]);
  // the mast, the boom, the winch
  two(s=>{B.tu([[-.55,1.2,s*.62],[-1.0,2.3,s*.34],[-1.3,3.0,s*.16]],.075,YEL,null,null,"s");B.tu([[-2.1,1.2,s*.5],[-1.6,2.2,s*.3],[-1.3,3.0,s*.16]],.06,YEL,null,null,"s");B.tu([[-1.3,2.96,s*.14],[-3.5,3.26,s*.1]],.085,YEL,null,null,"s",3,8)});
  B.cy(.19,.19,.3,DARK,[-3.52,3.28,0],[PI/2,0,0],"s",16);B.cy(.08,.08,.36,CHROME,[-3.52,3.28,0],[PI/2,0,0],"s",10);B.cy(.24,.24,.74,0x5d636e,[-1.0,1.46,0],[PI/2,0,0],"s",16);two(s=>B.cy(.32,.32,.05,YEL,[-1.0,1.46,s*.4],[PI/2,0,0],"s",18));B.tu([[-1.1,1.66,0],[-1.32,3.06,0],[-3.5,3.46,0]],.028,INK);
  // the wheel lift, folded up behind
  B.rb(.7,.12,.3,.03,DARK,[-3.4,.6,0]);B.rb(.12,.12,1.9,.03,DARK,[-3.75,.6,0]);two(s=>B.rb(.34,.1,.1,.03,YEL,[-3.9,.6,s*.85]))});
 two(s=>TX(g,"wn","سطحة فزعة",1.12,.3,"#ffffff",[1.08,1.14,s*(W/2+.02)],[0,s>0?0:PI,0]));plate(g,"١١٢ و ن ش",[3.4,.78,0],PI/2);
 const hook=grp(g);hook.position.set(-3.71,3.26,0);
 const hk=part(g,"hk",B=>{B.cy(.022,.022,.74,INK,[0,-.37,0],null,"",6);B.sp(.09,YEL,[0,-.8,0],[1,1.2,1],"s");B.to(.13,.038,CHROME,[0,-1.02,0],[0,0,-PI*.72],PI*1.45,"s")},[-3.71,3.28,0]);
 const tick=beacons(g,[[1.0,2.82,.56,0xffa81f],[1.0,2.82,-.56,0xffa81f]],[.3,.2,.5],4);
 wx.forEach(x=>two(s=>Wh.push(wheel(g,r,x<0?.6:.42,[x,r,s*(W/2-(x<0?.28:.19))],{n:6,rim:0xd8dce2}))));return{g,wheels:Wh,wr:r,c,tick,hook,hk}});

/* a crane on wheels: its boom swings round, lifts and slides out to whatever hangs under it */
D("crane",(H,o)=>{const g=grp(),c=hex(o.c||YEL),dk=shade(c,-.3),r=.6,yu=.6,W=2.44,wx=[-2.4,-1.05,2.2],Wh=[];
 part(g,"car",B=>{
  B.pr(arches([[-3.3,yu,.05],[-3.34,1.42,.06],[1.7,1.42,.06],[1.8,2.62,.14],[2.7,2.66,.22],[3.24,1.72,.2],[3.36,1.0,.12],[3.3,yu,.06]],wx,r,yu),W,.12,c,null,null,"s");B.bx(6.3,.4,W*.74,INK,[0,yu+.26,0]);wells(B,wx,r,dk,W);
  two(s=>{const z=s*W/2;B.pr([[1.92,1.72,.05],[1.92,2.46,.1],[2.58,2.48,.14],[2.98,1.72,.06]],.05,0,GLASS,[0,0,z],null,"s");B.pr([[2.12,1.78],[2.32,2.4],[2.46,2.4],[2.26,1.78]],.07,0,GLINT,[0,0,z],null,"s");hazard(B,-3.2,1.6,1.2,.17,z,14);
   B.bx(.03,1.0,.03,INK,[3.04,1.3,z]);lamps(B,3.3,1.2,.82,s);tails(B,-3.34,1.0,.95,s);
   });
  B.pr([[2.66,2.56],[3.1,1.78],[3.19,1.82],[2.74,2.6]],2.04,0,GLASS,null,null,"s");B.rb(.1,.28,1.1,.05,INK,[3.3,1.44,0]);B.rb(.34,.3,2.4,.1,DARK,[3.28,.74,0]);B.cy(.86,.94,.18,DARK,[-.9,1.5,0],null,"s",24)});
 two(s=>TX(g,"krn","فزعة للرافعات",1.56,.24,"#23242c",[.37,.98,s*(W/2+.02)],[0,s>0?0:PI,0]));
 // the feet it stands on, out at the sides (in and up as it drives)
 const FT=[1,-1].map(s=>{const q=grp(g);part(q,s>0?"fta":"ftb",B=>[-3.0,1.3].forEach(x=>{B.rb(.24,.2,.5,.04,DARK,[x,.98,s*1.36]);B.rb(.16,.86,.16,.03,CHROME,[x,.52,s*1.5],null,"s");B.rb(.52,.08,.42,.03,DARK,[x,.05,s*1.5])}));return[q,s]}),feet=k=>FT.forEach(([q,s])=>q.position.set(0,(1-k)*.36,-s*(1-k)*.44));
 const F=[-.9,1.6,0],P0=[0,1.0],L0=4.3,yw=grp(g),arm=grp(yw),e1=grp(arm),e2=grp(e1);yw.position.set(F[0],F[1],F[2]);arm.position.set(P0[0],P0[1],0);
 part(yw,"house",B=>{B.rb(2.2,.8,1.5,.1,c,[-.55,.4,0],null,"s");B.rb(.7,.9,1.8,.08,dk,[-1.5,.46,0],null,"s");hazard(B,-1.8,-1.2,.1,.2,.91,2);two(s=>B.rb(.62,.76,.12,.05,DARK,[0,.86,s*.36],null,"s"));
  // the driver's box beside the boom
  B.rb(1.0,1.2,.62,.08,c,[.35,.62,.96],null,"s");B.rb(.86,.62,.66,.06,GLASS,[.44,.82,.96],null,"s");B.pr([[.2,.56],[.42,1.08],[.56,1.08],[.34,.56]],.68,0,GLINT,[0,0,.96],null,"s")});
 const bm=[part(arm,"b0",B=>{B.rb(L0,.56,.5,.06,c,[L0/2-.5,0,0],null,"s");for(let i=0;i<6;i++)B.bx(.05,.6,.54,dk,[i*.68-.2,0,0]);B.cy(.14,.14,.9,DARK,[0,0,0],[PI/2,0,0],"s",12)}),
 part(e1,"b1",B=>{B.rb(L0-.2,.44,.38,.05,shade(c,.12),[L0/2-.5,0,0],null,"s")}),
 part(e2,"b2",B=>{B.rb(L0-.3,.33,.28,.04,shade(c,.24),[L0/2-.5,0,0],null,"s");B.rb(.4,.5,.36,.06,DARK,[L0-.65,.02,0],null,"s");B.cy(.17,.17,.42,CHROME,[L0-.5,.06,0],[PI/2,0,0],"s",14)})];
 const cable=part(g,"cab",B=>B.cy(.026,.026,1,INK,[0,-.5,0],null,"",6)),hk=part(g,"khk",B=>{B.rb(.34,.36,.26,.06,YEL,[0,-.1,0],null,"s");B.bx(.36,.1,.27,INK,[0,-.1,0]);B.to(.17,.05,CHROME,[0,-.44,0],[0,0,-PI*.72],PI*1.45,"s")}),hook=grp(hk);hook.position.y=-.6;bm.push(cable,hk);const bmM=[];bm.forEach(q=>q.traverse(m=>{if(m.isMesh)bmM.push(m)}));
 // the ram that lifts the boom
 const ram=part(yw,"ram",B=>{B.cy(.09,.09,1,CHROME,[0,.5,0],null,"s",10)});
 const tick=beacons(g,[[2.25,2.76,.5,0xffa81f],[2.25,2.76,-.5,0xffa81f]],[.26,.18,.36],4),T=MD3.T,v=new T.Vector3(),RX=[1.95,.62];
 /* the tip comes right over p; the hook hangs down to it. at rest the boom lies forward over the cab */
 const aim=(p,k)=>{k=ez(k==null?1:k);bmM.forEach(m=>{m.userData.nb=k>.02?1:0});/* (out over everybody's heads the boom is not a thing to bump into) */const top=(p.top!=null?p.top:p.y+2.6),a=aimAt({x:p.x,y:top,z:p.z},[F[0],F[1]+P0[1],F[2]]),ya=a.yaw*k,el=mix(.12,cl(a.el,.05,1.35),k),d=mix(L0-.2,Math.max(L0-.2,a.d),k),x=cl(d-(L0-.5),0,2*(L0-.9))/2;
  yw.rotation.y=ya;arm.rotation.z=el;e1.position.x=x;e2.position.x=x;
  const L=1.7,q=[RX[0]*cos(el)-0*sin(el),P0[1]+RX[0]*sin(el)-.25*cos(el)],b=[.9,.1],dx=q[0]-b[0],dy=q[1]-b[1];ram.position.set(b[0],b[1],0);ram.rotation.z=at2(-dx,dy);ram.scale.y=hyp(dx,dy);
  const tip=L0-.5+2*x;v.set(tip*cos(el)*cos(ya),F[1]+P0[1]+tip*sin(el),-tip*cos(el)*sin(ya));v.x+=F[0];v.z+=F[2];const hy=mix(v.y-.55,p.y+.62,k);cable.position.copy(v);cable.scale.y=Math.max(.1,v.y-hy);hk.position.set(v.x,hy,v.z)};
 aim({x:4,y:2,z:0},0);
 wx.forEach(x=>two(s=>Wh.push(wheel(g,r,.44,[x,r,s*(W/2-.2)],{off:1,n:8,rim:0xd8dce2}))));return{g,wheels:Wh,wr:r,c,tick,hook,aim,feet}});

/* a wheel loader: its bucket comes up (open) */
D("bulldozer",(H,o)=>{const g=grp(),c=hex(o.c||0xf5b41c),dk=shade(c,-.3),r=.82,Wh=[];
 part(g,"hull",B=>{
  // the engine behind, the driver in the middle, the arms in front
  B.pr([[-3.0,1.0,.1],[-2.96,2.1,.24],[-1.0,2.3,.12],[-.96,1.0,.05]],1.7,.1,c,null,null,"s");B.rb(.12,.8,1.3,.05,INK,[-3.0,1.55,0]);for(let i=0;i<4;i++)B.bx(.05,.05,1.2,0x8d949e,[-3.06,1.3+i*.17,0],null,"s");
  B.rb(4.4,.5,1.1,.08,DARK,[-.75,1.0,0]);B.rb(1.6,.6,1.3,.08,dk,[.35,1.2,0],null,"s");two(s=>{for(let i=0;i<5;i++)B.bx(.05,.4,.03,INK,[-2.5+i*.2,1.36,s*.86]);B.rb(1.9,.12,.5,.03,DARK,[-1.7,1.66+.06,s*1.06]);B.rb(.12,.12,.5,.03,DARK,[-2.6,1.6,s*1.06]);B.rb(1.2,.07,.34,.02,STEEL,[-.2,.95,s*.98],null,"s")});
  B.cy(.09,.09,.7,INK,[-2.1,2.55,.45],null,"",10);B.cy(.12,.12,.1,STEEL,[-2.1,2.9,.45],null,"s",10);
  // the glass box
  B.rb(1.36,.5,1.5,.06,c,[-.25,1.75,0],null,"s");B.pr([[-.9,1.95,.05],[-.86,3.3,.08],[.3,3.3,.1],[.48,1.95,.05]],1.4,0,GLASS,null,null,"s");two(s=>{B.pr([[-.5,2.05],[-.2,3.1],[0,3.1],[-.3,2.05]],.04,0,GLINT,[0,0,s*.71],null,"s");[[-.88,.1],[.38,-.16]].forEach(([x,l])=>B.tu([[x,1.95,s*.7],[x+(x>0?-.08:.03),3.3,s*.7]],.055,c,null,null,"s",2,6))});B.rb(1.62,.14,1.62,.06,c,[-.28,3.36,0],null,"s");
  two(s=>{B.rb(.16,.2,.26,.05,LAMP,[.52,3.24,s*.58],null,"e");B.rb(.1,.3,.24,.05,0xff3a30,[-3.0,1.9,s*.68],null,"e")});B.cy(.12,.14,.16,0xffa81f,[-.5,3.5,0],null,"e",10)});
 two(s=>TX(g,"shy","شيول فزعة",1.3,.34,"#23242c",[-1.95,1.95,s*.875],[0,s>0?0:PI,0]));
 // the arms and the bucket, on one pivot
 const arm=grp(g);arm.position.set(.7,1.95,0);const bk=grp(arm);bk.position.set(2.1,-1.35,0);
 part(arm,"arms",B=>{two(s=>{B.pr([[-.14,-.12,.08],[-.1,.16,.08],[1.0,-.1,.2],[2.16,-1.2,.08],[2.06,-1.44,.08],[.9,-.42,.2]],.16,.03,c,[0,0,s*.58],null,"s");B.cy(.05,.05,1.1,CHROME,[.75,-.42,s*.32],[0,0,1.05],"s",8)});B.cy(.09,.09,1.4,DARK,[0,0,0],[PI/2,0,0],"s",10);B.rb(.2,.16,1.1,.04,dk,[1.35,-.56,0],[0,0,-.75],"s")});
 part(bk,"bkt",B=>{B.pr([[-.1,.42,.1],[-.22,-.1,.2],[.0,-.42,.12],[.98,-.5,.02],[1.0,-.43,.02],[.12,-.3,.14],[-.02,-.06,.16],[.04,.42,.05]],2.7,.02,dk,null,null,"s");two(s=>B.pr([[-.08,.42,.04],[-.2,-.1,.2],[.0,-.42,.12],[.98,-.48,.02],[.5,.12,.1]],.07,0,c,[0,0,s*1.34],null,"s"));for(let i=0;i<8;i++)B.pr([[0,-.05],[.22,0],[0,.05]],.12,0,CHROME,[.96,-.46,-1.19+i*.34],null,"s");B.bx(.03,.12,2.72,YEL,[-.12,.34,0])});
 const lft=k=>{arm.rotation.z=k*.62;bk.rotation.z=-k*.2};lft(.05);const fl=part(g,"blk",B=>B.sp(.16,0xffd88a,[-.5,3.52,0],null,"e")),tick=t=>{fl.visible=Math.floor(t*3)%2===0};
 [-1.75,1.25].forEach(x=>two(s=>Wh.push(wheel(g,r,.62,[x,r,s*.98],{off:1,n:6,rim:c}))));return{g,wheels:Wh,wr:r,c,tick,open:lft,bucket:bk}});
/* =====================================================================================
   IN THE AIR
   ===================================================================================== */
D("helicopter",(H,o)=>{const g=grp(),c=hex(o.c||0xffc020),nv=0x1f3a6b,Q=[0,0,-PI/2];
 // the hull: rounds along x (a ring's own x is down)
 const HU=[[-1.75,.3,.3,-1.86],[-1.35,.56,.56,-1.74],[-.7,.84,.84,-1.6],[.1,.96,.95,-1.5],[.9,.93,.92,-1.44],[1.5,.76,.78,-1.36],[1.95,.52,.54,-1.28],[2.2,.26,.28,-1.22],[2.28,.05,.05,-1.2]];
 part(g,"hull",B=>{B.lo(HU,26,(x,y)=>y<1.02+.06*x?nv:c,null,null,Q,"s");B.lo(HU.map(q=>[q[0],q[1]+.012,q[2]+.012,q[3]]).slice(1,8),26,WHITE,{a0:-.62,a1:-.5},null,Q,"ds");B.lo(HU.map(q=>[q[0],q[1]+.012,q[2]+.012,q[3]]).slice(1,8),26,WHITE,{a0:.5,a1:.62},null,Q,"ds");
  // the glass nose, in panes
  const gl=HU.slice(3).map(q=>[q[0]+.02,q[1]+.02,q[2]+.02,q[3]]);[[PI-1.32,PI-.74],[PI-.68,PI-.05],[PI+.05,PI+.68],[PI+.74,PI+1.32]].forEach(([a0,a1])=>B.lo([[.96,.93,.93,-1.44]].concat(gl.slice(2,5)),12,GLASS,{a0,a1},null,Q,"ds"));B.lo([[1.28,.86,.86,-1.41],[1.42,.8,.81,-1.385]],4,GLINT,{a0:PI-.62,a1:PI-.18},null,Q,"ds");
  // doors with their windows
  two(s=>{B.rb(.92,1.0,.06,.12,shade(c,-.07),[.22,1.52,s*.93],null,"s");B.rb(.72,.5,.09,.1,GLASS,[.24,1.76,s*.92],null,"s");B.pr([[0,0],[.16,.4],[.28,.4],[.12,0]],.11,0,GLINT,[0,1.56,s*.92],null,"s");B.rb(.2,.06,.1,.02,DARK,[-.06,1.4,s*.95]);B.rb(.44,.36,.08,.08,GLASS,[-.68,1.8,s*.8],[0,s*.12,0],"s");
   // skids on their legs
   B.tu([[1.75,.36,s*.98],[1.5,.1,s*1.0],[1.1,.06,s*1.0],[-1.2,.06,s*1.0]],.06,DARK,null,null,"s",16,8);[.75,-.55].forEach(x=>B.tu([[x,.08,s*1.0],[x,.5,s*.84],[x,.86,s*.5]],.05,DARK,null,null,"s"));B.bx(.7,.03,.2,STEEL,[.3,.42,s*.98])});
  // the engine and its exhausts, the tail
  B.rb(2.0,.52,.98,.2,shade(c,-.1),[-.4,2.52,0],null,"s");two(s=>{B.cy(.12,.14,.5,STEEL,[-1.4,2.6,s*.34],[0,0,PI/2],"s",12);B.cy(.09,.09,.52,INK,[-1.42,2.6,s*.34],[0,0,PI/2],"",10);for(let i=0;i<4;i++)B.bx(.05,.26,.02,INK,[.1+i*.14,2.52,s*.5])});
  B.cy(.13,.36,3.3,c,[-3.0,2.04,0],[0,0,PI/2-.07],"s",16);B.cy(.137,.36,.5,nv,[-1.6,1.94,0],[0,0,PI/2-.07],"s",16);
  B.pr([[-4.3,2.0,.05],[-5.05,3.2,.1],[-4.62,3.24,.06],[-3.95,2.2,.1]],.12,.03,nv,null,null,"s");B.pr([[-4.46,2.02,.05],[-4.86,1.5,.06],[-4.56,1.48,.05],[-4.12,1.98,.05]],.1,.02,nv,null,null,"s");B.rb(.5,.07,1.9,.03,c,[-3.75,2.18,0],null,"s");two(s=>B.pr([[-.22,-.2],[-.3,.34],[.06,.34],[.22,-.2]],.06,0,nv,[-3.78,2.24,s*.95],null,"s"));
  B.cy(.16,.2,.42,DARK,[0,2.94,0],null,"s",14);B.sp(.1,0xff3a30,[-4.9,3.3,0],null,"e");B.sp(.09,0xff3a30,[-.2,.58,0],null,"e");
  // the winch arm over the right door, the lamp under the nose
  B.rb(.12,.12,.7,.03,DARK,[.3,2.3,.9]);B.cy(.12,.12,.16,YEL,[.3,2.22,1.2],[PI/2,0,0],"s",12);B.cy(.16,.13,.18,DARK,[1.42,.62,0],[0,0,-.5],"s",12);B.cy(.13,.13,.03,LAMP,[1.47,.52,0],[0,0,-.5],"e",12)});
 two(s=>TX(g,"res","إنقاذ",.72,.3,"#1f3a6b",[.22,1.25,s*.975],[0,s>0?0:PI,0]));two(s=>TX(g,"tl","فزعة",1.1,.26,"#1f3a6b",[-2.6,2.06,s*.315],[0,s>0?-.07:PI+.07,-.07*s]));
 const rot=grp(g),tr=grp(g);rot.position.set(0,3.2,0);tr.position.set(-4.72,2.72,.16);
 part(rot,"blades",B=>{B.cy(.2,.24,.16,DARK,null,null,"s",12);for(let i=0;i<4;i++){const a=i*PI/2;B.rb(3.1,.045,.25,.02,0x33353f,[cos(a)*1.78,.03,-sin(a)*1.78],[0,a,0],"s");B.rb(.36,.05,.255,.02,YEL,[cos(a)*3.14,.03,-sin(a)*3.14],[0,a,0],"s");B.rb(.5,.08,.12,.03,STEEL,[cos(a)*.32,.03,-sin(a)*.32],[0,a,0],"s")}});
 const bl=part(rot,"blur",B=>B.cy(3.3,3.3,.012,0xe8eef4,[0,.03,0],null,"g",40));bl.children.forEach(m=>{m.castShadow=false;m.userData.nb=1});
 part(tr,"tr",B=>{B.cy(.07,.07,.14,DARK,null,[PI/2,0,0],"s",10);for(let i=0;i<3;i++){const a=i*2*PI/3;B.rb(.5,.09,.03,.012,0xe8ebf0,[cos(a)*.3,sin(a)*.3,.05],[0,0,a],"s")}});
 const hook=grp(g);hook.position.set(0,.5,0);
 return{g,c,hook,h:3.3,tick(t){rot.rotation.y=t*16.4;tr.rotation.z=t*23}}});

/* a little propeller plane that tows a banner */
D("plane",(H,o)=>{const g=grp(),c=hex(o.c||0xd3262b),Q=[0,0,-PI/2];
 const HU=[[-3.3,.12,.1,-1.36],[-2.4,.28,.24,-1.28],[-1.2,.5,.42,-1.16],[0,.66,.54,-1.06],[1.0,.62,.54,-1.02],[1.8,.5,.48,-1.0],[2.06,.42,.42,-1.0]];
 part(g,"hull",B=>{B.lo(HU,22,(x,y)=>y>1.12+x*-.06?WHITE:c,null,null,Q,"s");B.cy(.4,.42,.34,DARK,[2.1,1.0,0],[0,0,PI/2],"s",18);two(s=>B.cy(.06,.06,.3,STEEL,[1.9,.62,s*.24],[0,0,.5],"s",8));
  // the glass over the seats, under the high wing
  B.pr([[1.16,1.46,.05],[.62,2.02,.1],[-.72,2.02,.12],[-1.3,1.5,.05]],.86,.05,GLASS,null,null,"s");B.pr([[.7,1.56],[.48,1.94],[.3,1.94],[.5,1.56]],.9,0,GLINT,null,null,"s");[.2,-.5].forEach(x=>B.bx(.07,.56,.9,WHITE,[x,1.76,0],null,"s"));
  // wings, struts, tail
  B.pr([[-.85,-.06,.05],[-.8,.05,.05],[.5,.1,.05],[.68,.02,.05],[.5,-.07,.05]],6.8,.03,WHITE,[0,2.08,0],null,"s");two(s=>{B.pr([[-.85,-.065,.05],[-.8,.055,.05],[.5,.105,.05],[.68,.025,.05],[.5,-.075,.05]],.8,.03,c,[0,2.08,s*3.02],null,"s");B.tu([[.15,1.0,s*.48],[0,2.04,s*2.1]],.045,STEEL,null,null,"s",2,6);B.sp(.07,s>0?0x3ddc84:0xff3a30,[.1,2.1,s*3.44],null,"e")});
  B.pr([[-3.5,1.4,.05],[-3.7,2.5,.1],[-3.2,2.5,.14],[-2.4,1.52,.1]],.1,.02,c,null,null,"s");B.pr([[-.4,-.04],[-.36,.04],[.36,.04],[.42,-.02]],2.3,.02,WHITE,[-3.05,1.46,0],null,"s");
  // wheels
  two(s=>{B.tu([[.7,.6,s*.3],[.8,.28,s*.85]],.05,STEEL,null,null,"s",2,6);B.cy(.26,.26,.16,INK,[.8,.26,s*.88],[PI/2,0,0],"",16);B.cy(.12,.12,.18,STEEL,[.8,.26,s*.88],[PI/2,0,0],"s",10);B.pr([[-.38,-.02,.1],[-.2,.22,.12],[.26,.2,.12],[.42,-.02,.1]],.22,.04,c,[.8,.3,s*.88],null,"s")});B.cy(.12,.12,.08,INK,[-3.1,1.12,0],[PI/2,0,0],"",10)});
 two(s=>TX(g,"pfz","فزعة",1.0,.36,"#ffffff",[-1.5,1.1,s*.435],[0,s>0?-.15:PI+.15,-.06*s]));
 const pr=grp(g);pr.position.set(2.34,1.0,0);part(pr,"prop",B=>{B.sp(.17,CHROME,[.04,0,0],[1.4,1,1],"s");two(s=>B.rb(.05,.98,.16,.02,0x33353f,[0,s*.58,0],[0,.35*s,0],"s"))});
 const bl=part(pr,"blur",B=>B.cy(1.06,1.06,.012,0xe8eef4,null,[0,0,PI/2],"g",30));bl.children.forEach(m=>{m.castShadow=false;m.userData.nb=1});
 // the banner waves behind it
 const T=MD3.T,N=14,L=3.6,ge=new T.PlaneGeometry(L,.86,N,1),bn=decal(g,"ban",1,.24,(x,w,h)=>{x.fillStyle="#fff6dc";x.fillRect(0,0,w,h);x.strokeStyle="#d3262b";x.lineWidth=5;x.strokeRect(3,3,w-6,h-6);write(x,"فزعة وصلت!",w/2,h/2,w*.9,h*.8,"#b11e22")},[0,0,0],null,{px:300}),m1=bn.material,A=ge.attributes.position,x0=[];
 for(let i=0;i<A.count;i++)x0.push(A.getX(i),A.getY(i));g.remove(bn);const F=[0,PI].map(ry=>{const q=new T.Mesh(ge,m1),w=grp(g);w.position.set(-6.4,1.4,0);w.rotation.y=ry;w.add(q);q.userData.nb=1;return q});F[1].geometry=ge.clone();
 part(g,"rope",B=>two(s=>B.tu([[-3.6,1.5,0],[-4.6,1.4+s*.36,0]],.018,INK,null,null,"",2,5)));
 return{g,c,h:2.6,tick(t){pr.rotation.x=t*19;F.forEach((q,k)=>{const P=q.geometry.attributes.position;for(let i=0;i<P.count;i++){const x=(k?-1:1)*x0[i*2],u=(L/2-x)/L;P.setZ(i,(k?-1:1)*(sin(t*7+x*2.1)*.2*u+.003));P.setY(i,x0[i*2+1]+sin(t*5+x*1.6)*.08*u)}P.needsUpdate=true;q.geometry.computeVertexNormals()})},dispose(){F.forEach(q=>q.geometry.dispose())}}});

D("drone",(H,o)=>{const g=grp(),c=hex(o.c||0x2f333f);
 part(g,"body",B=>{B.rb(.62,.2,.42,.08,c,[0,.34,0],null,"s");B.rb(.4,.09,.28,.04,0xe8ebf0,[-.02,.45,0],null,"s");B.rb(.06,.05,.3,.02,0x3ddc84,[-.31,.36,0],null,"e");
  two(s=>two(q=>{B.rb(.66,.08,.1,.03,c,[q*.36,.36,s*.3],[0,-s*q*.72,0],"s");B.cy(.09,.09,.16,DARK,[q*.62,.42,s*.52],null,"s",12);B.sp(.045,q>0?0xff3a30:0x3ddc84,[q*.62,.3,s*.52],null,"e")}));
  two(s=>{B.tu([[.2,.26,s*.18],[.24,.04,s*.3],[-.24,.04,s*.3],[-.2,.26,s*.18]],.025,DARK,null,null,"s",18,6)});
  B.sp(.12,DARK,[.26,.2,0],null,"s");B.cy(.075,.085,.12,INK,[.36,.18,0],[0,0,PI/2+.25],"s",14);B.sp(.05,0x7fc8ff,[.42,.165,0],null,"e")});
 const P=[];two(s=>two(q=>{const r=grp(g);r.position.set(q*.62,.52,s*.52);part(r,"rt",B=>{B.rb(.74,.02,.07,.008,0xe8ebf0,null,null,"s");B.cy(.04,.04,.05,DARK,null,null,"s",8)});const b=part(r,"bl",B=>B.cy(.38,.38,.008,0xe8eef4,null,null,"g",20));b.children.forEach(m=>{m.castShadow=false;m.userData.nb=1});P.push([r,s*q])}));
 const hook=grp(g);hook.position.set(0,.05,0);return{g,c,hook,h:.6,tick(t){P.forEach(([r,d],i)=>r.rotation.y=d*t*27+i)}}});

/* a flying saucer, somebody green at the window, and the beam under it (R.beam(k, length)) */
D("ufo",(H,o)=>{const g=grp(),c=hex(o.c||0xaab4c4),T=MD3.T;
 const sp=grp(g);part(sp,"disc",B=>{B.la([[.02,.06],[.7,.0],[.86,.12],[1.5,.26],[2.36,.56],[2.44,.66],[2.34,.76],[1.6,.98],[1.0,1.16],[.96,1.2]],(x,y,z)=>{const a=at2(z,x);return y>.7?(Math.floor((a+PI)/(PI/6))%2?c:shade(c,.13)):shade(c,-.2)},null,"s",48);
  B.to(2.4,.075,0x6a7488,[0,.66,0],[PI/2,0,0],0,"s");B.to(1.0,.06,GOLD,[0,1.18,0],[PI/2,0,0],0,"s");B.to(1.62,.03,DARK,[0,.975,0],[PI/2,0,0],0,"s");for(let i=0;i<8;i++){const a=i*PI/4+.2;B.rb(.36,.04,.1,.015,DARK,[cos(a)*1.3,1.08,-sin(a)*1.3],[0,a,-.36],"s")}
  B.cy(.62,.72,.12,0x4a5268,[0,.02,0],null,"s",28);B.cy(.5,.5,.03,0xa8ffc0,[0,-.05,0],null,"e",24)});
 const L=[0,1,2].map(k=>part(sp,"lt"+k,B=>{for(let i=k;i<15;i+=3){const a=i/15*2*PI;B.sp(.1,[0xff5a6a,0xffe14d,0x5ad8ff][k],[cos(a)*2.02,.8,-sin(a)*2.02],[1,.7,1],"e")}})),L0=[0,1,2].map(k=>part(sp,"ld"+k,B=>{for(let i=k;i<15;i+=3){const a=i/15*2*PI;B.sp(.1,[0x7a2f3c,0x7a6a2c,0x2f6478][k],[cos(a)*2.02,.8,-sin(a)*2.02],[1,.7,1],"s")}}));
 // the pilot, under his glass dome
 const al=grp(g);al.position.set(0,1.16,0);part(al,"al",B=>{const gr=0x7fd858;B.sp(.26,0x5a4a9a,[0,.06,0],[1,1,.8]);B.sp(.3,gr,[0,.5,0],[.92,1.0,.86],"s");B.sp(.18,gr,[.06,.36,0],[1,.7,.8],"s");two(s=>{B.sp(.115,INK,[.2,.52,s*.13],[.55,1.15,.8],"s",[s*.35,0,0]);B.sp(.03,0xffffff,[.265,.57,s*.115],null,"e");B.tu([[0,.76,s*.08],[.02,.9,s*.16],[.05,.96,s*.2]],.018,gr,null,null,"",8,5);B.sp(.05,0xffe14d,[.05,.98,s*.2],null,"e")});B.to(.05,.012,INK,[.27,.36,0],[0,PI/2,PI],PI,"")});
 const arm=grp(al);arm.position.set(.05,.2,.26);part(arm,"aw",B=>{B.cp(.04,.22,0x7fd858,[0,.14,0],null,"s");[-.4,0,.4].forEach(a=>B.cp(.02,.07,0x7fd858,[sin(a)*.06,.3,0],[0,0,-a],"s"))});
 const dm=part(g,"dome",B=>B.add(GEO.sph(1,26,12,0,PI*2,0,PI*.5),0xbfe8ff,[0,1.16,0],null,[.94,.98,.94],"g"));dm.children.forEach(m=>m.castShadow=false);
 // the beam: a cone of light down to the ground
 const bm=grp(g),bmat=new T.MeshBasicMaterial({color:0x9dffb8,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide,toneMapped:false}),bg=new T.CylinderGeometry(.55,1,1,28,1,true);bg.translate(0,-.5,0);const cone=new T.Mesh(bg,bmat),cone2=new T.Mesh(bg,bmat);cone2.scale.set(.6,1,.6);bm.add(cone,cone2);bm.position.y=-.06;bm.visible=false;[cone,cone2].forEach(m=>{m.userData.nb=1;m.renderOrder=3});
 const rgs=[0,1,2].map(()=>{const m=new T.Mesh(new T.TorusGeometry(1,.03,6,30),bmat);m.rotation.x=PI/2;m.userData.nb=1;bm.add(m);return m});
 const hook=grp(g);hook.position.y=-.06;let bk=0,bl=1,br=1.6;
 return{g,c,hook,h:2.1,beam(k,len,r){bk=k;bl=len||bl;br=r||br;bm.visible=k>.01},tick(t){sp.rotation.y=t*1.3;const k=Math.floor(t*6)%3;L.forEach((q,i)=>q.visible=i===k);L0.forEach((q,i)=>q.visible=i!==k);al.rotation.y=sin(t*.9)*.5;arm.rotation.x=.5+sin(t*9)*.45;
   if(bm.visible){const w=br*(.55+.45*bk);cone.scale.set(w,bl*bk,w);cone2.scale.set(w*.62,bl*bk,w*.62);bmat.opacity=.24+.08*sin(t*11);rgs.forEach((m,i)=>{const u=1-((t*.8+i/3)%1),q=w*mix(.55,1,u);m.position.y=-u*bl*bk;m.scale.set(q,q,1);m.visible=u<.98})}},
  dispose(){bmat.dispose();bg.dispose();rgs.forEach(m=>m.geometry.dispose())}}});

D("rocket",(H,o)=>{const g=grp(),c=hex(o.c||RED);
 part(g,"hull",B=>{B.la([[.02,3.98],[.12,3.8],[.34,3.3],[.52,2.7],[.6,2.1],[.6,1.3],[.52,.7],[.4,.52],[.02,.5]].reverse(),(x,y)=>y>2.86?c:y<.78?DARK:WHITE,null,"s",30);
  [1.02,2.62].forEach(y=>B.to(y>2?.555:.59,.035,c,[0,y,0],[PI/2,0,0],0,"s"));B.cn(.05,.34,STEEL,[0,4.12,0],null,"s",8);
  B.cy(.34,.46,.2,STEEL,[0,.42,0],null,"s",22);B.cy(.3,.4,.06,INK,[0,.3,0],null,"",20);
  for(let i=0;i<3;i++){const a=i*2*PI/3+PI/2;B.pr([[.5,1.5,.05],[.56,.62,.05],[1.1,.02,.06],[1.12,.5,.14],[.86,1.06,.2]],.1,.02,c,null,[0,a,0],"s")}
  // portholes front and back
  two(s=>{B.to(.25,.055,GOLD,[0,2.12,s*.58],null,0,"s");B.cy(.23,.23,.05,GLASS,[0,2.12,s*.57],[PI/2,0,0],"s",22);B.sp(.06,0xffffff,[-.09,2.22,s*.6],null,"e")});for(let i=0;i<10;i++){const a=i*PI/5;B.sp(.025,0x8d949e,[cos(a)*.6,1.2,sin(a)*.6],null,"s")}});
 two(s=>TX(g,"rf","فزعة",.8,.32,"#b11e22",[0,1.62,s*.612],[0,s>0?0:PI,0]));
 const fl=grp(g);fl.position.y=.3;const F=[0,1].map(k=>part(fl,"fl"+k,B=>{B.cn(.34,1.1+k*.3,0xff7a1e,[0,-.55-k*.15,0],[PI,0,0],"e",14);B.cn(.22,.76+k*.2,0xffd23a,[0,-.38-k*.1,0],[PI,0,0],"e",12);B.cn(.12,.4,0xffffff,[0,-.2,0],[PI,0,0],"e",10)}));fl.traverse(m=>{m.castShadow=false;m.userData.nb=1});
 const hook=grp(g);hook.position.y=.3;let on=1;return{g,c,hook,h:4.2,flame(k){on=k},tick(t){fl.visible=on>.02;const k=Math.floor(t*14)%2;F[0].visible=!k;F[1].visible=!!k;fl.scale.set(.6+on*.4,on,.6+on*.4)}}});

/* a hot-air balloon with a basket; its burner flares now and then */
D("airballoon",(H,o)=>{const g=grp(),C=[0xd3262b,0xffc020,0x2f7fd6,0xfaf6ec];
 part(g,"bag",B=>{const P=[[.42,2.5],[.6,2.7],[1.2,3.5],[1.72,4.4],[1.92,5.2],[1.82,6.0],[1.4,6.7],[.76,7.12],[.02,7.24]];B.la(P,(x,y,z)=>{const k=Math.floor((at2(z,x)+PI)/(PI/8)+.02);return y<2.62?DARK:C[((k%4)+4)%4]},null,"",64);B.to(1.93,.06,0xfaf6ec,[0,5.2,0],[PI/2,0,0],0);B.to(.46,.05,DARK,[0,2.5,0],[PI/2,0,0],0);B.sp(.14,GOLD,[0,7.26,0],[1,.6,1],"s")});
 part(g,"basket",B=>{const c=0xb5813f,d=0x8a5a2a;B.rb(1.24,.12,1.1,.04,d,[0,.06,0]);[[0,.55,.62,0],[0,-.55,.62,0],[.62,0,0,1],[-.62,0,0,1]].forEach(([x,z,,v])=>{for(let i=0;i<4;i++)B.rb(v?.1:1.24,.17,v?1.1:.1,.05,i%2?c:shade(c,-.1),[x,.2+i*.17,z])});
  two(s=>{B.cp(.075,1.2,d,[0,.86,s*.55],[0,0,PI/2]);B.cp(.075,1.06,d,[s*.62,.86,0],[PI/2,0,0]);two(q=>{B.tu([[s*.6,.86,q*.53],[s*.42,2.5,q*.38]],.024,INK,null,null,"",2,5);B.rb(.3,.36,.12,.05,0xe0b46a,[s*.3,.5,q*.62])})});
  B.rb(.5,.08,.5,.03,DARK,[0,1.72,0]);two(s=>B.cy(.09,.12,.26,STEEL,[s*.12,1.84,0],null,"s",12));two(s=>B.tu([[s*.24,1.7,0],[s*.52,.9,0]],.03,STEEL,null,null,"s",2,6))});
 two(s=>TX(g,"bf","فزعة",1.7,.62,"#23242c",[0,5.32,s*1.95],[0,s>0?0:PI,0],{o:"#ffffff"}));
 const f=part(g,"flame",B=>{B.cn(.16,.72,0xff8a1e,[0,2.26,0],null,"e",12);B.cn(.09,.46,0xffe87a,[0,2.14,0],null,"e",10)});f.children.forEach(m=>{m.castShadow=false;m.userData.nb=1});
 const hook=grp(g);hook.position.y=.02;return{g,hook,h:7.3,tick(t){const u=(t*.45)%1;f.visible=u<.42;f.scale.set(1,.7+.3*sin(t*31),1);f.position.y=2*(.3-.3*f.scale.y)}}});
/* =====================================================================================
   A TAXI, AND WHAT HE BUILDS, WRITES OR DIVES INTO HIMSELF (cine3d-moves.js)
     R.grow(u)   how much of it is there by now (0…1): a wall goes up course by course, writing appears word by word
   ===================================================================================== */
D("taxi",(H,o)=>{const q=MD3.KB.sedan(H,{c:o.c||0xf7c32c,seed:o.seed}),g=q.g;
 part(g,"txs",B=>{B.rb(.72,.1,.6,.03,INK,[-1.12,2.13,0]);B.rb(.56,.34,.42,.08,0xfffbe8,[-1.12,2.33,0],null,"s");
  two(s=>{for(let i=0;i<10;i++)for(let j=0;j<2;j++)B.bx(.24,.12,.03,(i+j)%2?INK:WHITE,[-1.2+i*.24,1.02+j*.12,s*1.165])})});
 two(s=>TX(g,"txt","تاكسي",.54,.3,"#d3262b",[-1.12,2.33,s*.215],[0,s>0?0:PI,0]));q.wr=.56;return q});
/* bricks in mortar, seven courses: each drops onto the one under it */
D("bricks",(H,o)=>{const g=grp(),C=[0xb9603f,0xa9502f,0xc67a52,0x9c4a30],N=7,h=.29,W=2.7,L=[];
 for(let r=0;r<N;r++)L.push(part(g,"course"+r,B=>{B.bx(W-.06,h-.02,.44,0xd8cbb4,[0,r*h+h/2,0]);const w=W/5;
  for(let i=r%2?-1:0;i<5;i++){const x0=Math.max(-W/2,-W/2+(i+(r%2?.5:0))*w),x1=Math.min(W/2,-W/2+(i+(r%2?.5:0)+1)*w);if(x1-x0<.1)continue;B.rb(x1-x0-.05,h-.05,.54,.035,C[(r*5+i*3+7)%4],[(x0+x1)/2,r*h+h/2,0])}
  if(r===N-1)B.rb(W+.08,.07,.6,.03,0xcfc2ab,[0,N*h+.03,0])}));
 return{g,h:N*h+.07,c:C[0],grow(u){const k=u*N;L.forEach((q,i)=>{const v=cl(k-i,0,1);q.visible=v>.02;q.position.y=(1-v)*(1-v)*Math.min(.7,(N-1-i)*h+.06)})}}});
/* a wooden bridge: the beams, plank after plank from end to end, then the rails. R.deck(x): how high one walks at x; R.len: half its length */
D("bridge",(H,o)=>{const g=grp(),C=[0xb9824a,0xa87240,0xc48f57,0x9c6836],DK=0x7a5530,HL=2.3,Z=.88,H0=.86,N=15,w=2*HL/N,dk=x=>.1+H0*(1+cos(PI*cl(x/HL,-1,1)))/2,L=[];
 const bm=part(g,"beams",B=>{two(s=>{const P=[];for(let i=0;i<=14;i++){const x=-HL+.1+i*(2*HL-.2)/14;P.push([x,dk(x)-.15,s*(Z-.2)])}B.tu(P,.085,DK,null,null,"",3,8);[-.52,0,.52].forEach(k=>{const y=dk(k*HL)-.14;B.rb(.17,y,.17,.04,DK,[k*HL,y/2,s*(Z-.2)])})});[-.52,0,.52].forEach(k=>B.rb(.1,.12,Z*2-.3,.03,0x6b4926,[k*HL,(dk(k*HL)-.14)*.45,0]))});
 for(let i=0;i<N;i++){const x=-HL+(i+.5)*w,a=at2(dk(x+.04)-dk(x-.04),.08);L.push(part(g,"plank"+i,B=>{B.rb(w/cos(a)-.035,.1,Z*2,.03,C[(i*3+1)%4],[x,dk(x)-.05,0],[0,0,a]);two(s=>B.sp(.03,DK,[x,dk(x)+.004,s*(Z-.2)],[1,.4,1]))}))}
 const RL=[-1,1].map(s=>part(g,"rail"+s,B=>{const f=u=>{const P=[];for(let i=0;i<=14;i++){const x=(-HL+.2)+i*(2*HL-.4)/14;P.push([x,dk(x)+u,s*(Z-.07)])}return P};B.tu(f(.8),.055,0xc48f57,null,null,"",3,8);B.tu(f(.42),.035,0xa87240,null,null,"",3,6);[-.91,-.46,0,.46,.91].forEach(k=>{const x=k*HL;B.rb(.13,.94,.13,.03,DK,[x,dk(x)+.4,s*(Z-.07)]);B.sp(.09,0xd9a834,[x,dk(x)+.93,s*(Z-.07)],null,"s")})}));
 return{g,h:H0+1.06,c:C[0],deck:dk,len:HL,grow(u){bm.visible=u>.01;bm.position.y=.5*Math.pow(1-cl(u*8,0,1),2);const k=cl((u-.08)/.72,0,1)*N;L.forEach((q,i)=>{const v=cl(k-i,0,1);q.visible=v>.02;q.position.y=(1-v)*(1-v)*.45});RL.forEach((q,i)=>{const v=cl((u-.76-i*.1)/.13,0,1);q.visible=v>.02;q.scale.y=Math.max(.02,ez(v))})}}});
/* the player's own words on a board on a post: written line by line, from the side his language starts on */
D("placard",(H,o)=>{const g=grp(),s=String(o.txt||"فزعة").slice(0,60),rtl=/[\u0600-\u06ff]/.test(s),w=2.5,h=1.5,y=2.35,W=500,Q=300,lay=[];
 part(g,"post",B=>{B.rb(.16,2.7,.12,.03,0x94683c,[0,1.35,-.08]);two(q=>B.rb(.12,.1,.7,.03,0x7a5530,[q*.32,.06,-.08]));B.rb(.86,.1,.14,.03,0x7a5530,[0,.13,-.08]);B.rb(w,h,.09,.06,0xa87844,[0,y,0]);B.rb(w-.16,h-.16,.05,.04,0xfff9ea,[0,y,.035]);two(q=>two(r=>B.sp(.045,STEEL,[q*(w/2-.13),y+r*(h/2-.13),.065],[1,1,.6],"s")))});
 // as big as it fits, in one, two or three lines
 const c=document.createElement("canvas").getContext("2d"),ws=s.split(/\s+/).filter(Boolean),font=z=>"900 "+z+"px sans-serif";let best=null;
 for(let n=1;n<=Math.min(3,ws.length);n++){const len=ws.join(" ").length/n,L=[];let cur="";ws.forEach((q,i)=>{if(cur&&L.length<n-1&&(cur+" "+q).length>len+2.5){L.push(cur);cur=q}else cur=cur?cur+" "+q:q});if(cur)L.push(cur);
  let z=Math.min(150,(Q-70)/L.length/1.18);c.font=font(z);const m=Math.max(...L.map(q=>c.measureText(q).width));z=Math.floor(Math.min(z,z*(W-70)/m));if(!best||z>best.z)best={z,L}}
 const z=best.z,L=best.L,lh=Math.min(z*1.2,(Q-50)/L.length),y0=Q/2-(L.length-1)*lh/2,px=(w-.2)/W;
 decal(g,"pl|"+s,w-.2,h-.2,(x,CW2,CH2)=>{const k=CW2/W;x.fillStyle="#fff9ea";x.fillRect(0,0,CW2,CH2);x.save();x.scale(k,k);x.strokeStyle="#d3262b";x.lineWidth=8;x.strokeRect(13,13,W-26,CH2/k-26);x.direction=rtl?"rtl":"ltr";x.textAlign="center";x.textBaseline="middle";x.font=font(z);x.fillStyle="#1d2036";L.forEach((q,i)=>x.fillText(q,W/2,y0+i*lh+z*.05));x.restore()},[0,y,.066],null,{px:W/(w-.2)});
 // what is not written yet is under a strip of blank paper, a line each
 const sg=rtl?1:-1,cw=w-.36;L.forEach((q,i)=>{const m=part(g,"blank"+L.length+"_"+i,B=>B.bx(cw,(L.length>1?lh:Math.min(Q-60,z*1.4))*px,.012,0xfff9ea,[0,0,0]));m.position.set(0,y+(Q/2-(y0+i*lh))*px*(h-.2)/(Q*px),.076);m.traverse(e=>{e.userData.nb=1;e.castShadow=false});lay.push(m);m.visible=false});
 return{g,h:3.1,c:0xfff9ea,grow(u){lay.forEach((m,i)=>{const v=cl(u*lay.length-i,0,1);m.visible=v<.995;m.scale.x=Math.max(.001,1-v);m.position.x=-sg*cw/2*v})}}});
/* a pool that was not there a moment ago */
D("pool",(H,o)=>{const g=grp(),c=0x39a7e6,q=part(g,"pool",B=>{const P=[];ring(20,(a,i)=>{const r=1+.05*sin(i*2.3)+.04*sin(i*5.1);P.push([cos(a)*r*3.3,sin(a)*r*1.12,.4])});const S=P.map(q=>[q[0]*1.05,q[1]*1.12,.4]);
  B.pr(S,.014,0,0xdff4ff,[0,.012,0],[-PI/2,0,0],"s");B.pr(P,.02,0,c,[0,.026,0],[-PI/2,0,0],"w");[[-1.9,-.35,.9],[1.4,.3,1.1],[.1,-.5,.7],[-.7,.45,.8],[2.2,-.3,.5]].forEach(k=>B.cp(.035,k[2],mixC(c,0xffffff,.65),[k[0],.042,k[1]],[0,0,PI/2],"s"))});q.traverse(m=>{m.castShadow=false});return{g,c,h:.05,top:.05}});
/* the way out through the roof of a car: its frame, and the lid leaning open behind it */
D("hatch",(H,o)=>{const g=grp();part(g,"hatch",B=>{const a=1.02,b=1.12;two(s=>{B.rb(a+.12,.1,.1,.03,INK,[0,.03,s*b/2]);B.rb(.1,.1,b,.03,INK,[s*a/2,.03,0])});B.bx(a,.02,b,0x14151c,[0,.012,0]);if(o.lid!==0)B.rb(.07,.62,b-.06,.03,GLASS,[-a/2-.16,.32,0],[0,0,.42],"s")});g.traverse(m=>{m.userData.nb=1});return{g}});
/* =====================================================================================
   PEOPLE: looks for people3d.js. A look may bring: wear(j, L) more clothes on any joint, hat(B, L, hair), skull(B, L) a whole head of its own,
   mask(L) a face of its own, rig(R, put, px) moving parts, anim(R, t), coat (cloth), hbox the box of its head
   ===================================================================================== */
const LO=PPL.LOOK,TR=[[-.13,.47,.38],[.1,.465,.372],[.35,.472,.378],[.58,.488,.385],[.74,.5,.378],[.85,.488,.36],[.93,.43,.31],[1.0,.31,.25],[1.05,.21,.19],[1.1,.16,.16]];
/* a point on the front (or the back) of the trunk, lifted off it */
const on=(x,y,off,back)=>{let i=0;while(i<TR.length-2&&TR[i+1][0]<y)i++;const u=cl((y-TR[i][0])/(TR[i+1][0]-TR[i][0]),0,1),rx=mix(TR[i][1],TR[i+1][1],u),rz=mix(TR[i][2],TR[i+1][2],u),z=rz*Math.sqrt(Math.max(.02,1-x*x/(rx*rx))),nx=x/(rx*rx),nz=z/(rz*rz),l=hyp(nx,nz)||1,o=off||0,s=back?-1:1;return{p:[x+nx/l*o,y,s*(z+nz/l*o)],r:[0,s*at2(nx,nz)+(back?PI:0),0]}};
const band=(B,y0,y1,c,d,v,back)=>B.lo([y0,y1].map(y=>{let i=0;while(i<TR.length-2&&TR[i+1][0]<y)i++;const u=cl((y-TR[i][0])/(TR[i+1][0]-TR[i][0]),0,1);return[y,mix(TR[i][1],TR[i+1][1],u)+(d||.012),mix(TR[i][2],TR[i+1][2],u)+(d||.012)]}),24,c,null,null,null,v);
/* reflecting stripes round the arms and the legs */
const stripes=(j,c)=>{const ua=j("ua"),fa=j("fa"),sh=j("sh");ua.lo([[-.42,.166,.172],[-.32,.17,.176]],14,c,null,null,null,"s");fa.lo([[-.4,.155,.16],[-.3,.156,.161]],14,c,null,null,null,"s");sh.lo([[-.42,.152,.158],[-.3,.155,.161]],14,c,null,null,null,"s")};
const hairCut=(B,c,o)=>{o=o||{};const a=shade(c,.1),b=shade(c,-.05),f=(x,y,z)=>rnd(Math.round(at2(x,z)*7.1)*3.7)>.5?a:b;B.add(GEO.sph(1,30,12,0,PI*2,0,PI*.52),f,[0,.45,-.04],[-.5,0,0],[.452,.462,.445]);B.sp(.4,b,[0,.38,-.1],[1.04,1,.86]);two(s=>B.sp(.07,b,[s*.405,.44,.08],[.45,1.6,.8]))};   // (the hairline runs back over the brow)
/* a crown round a head: a band, its points, its stones */
const crownOn=(B,r,y,c,jw,k)=>{B.la([[r-.02,0],[r+.02,.02],[r+.03,.15*k],[r+.005,.17*k]],c,[0,y,-.03],"d",28);for(let i=0;i<9;i++){const a=i/9*PI*2+PI/2,h=(i%2?.2:.27)*k;B.cn(.095*k+.01,h,c,[cos(a)*(r+.015),y+.15*k+h/2,-.03+sin(a)*(r+.015)],null,"s",5);B.sp(.034,i%2?0xffffff:jw,[cos(a)*(r+.018),y+.17*k+h,-.03+sin(a)*(r+.018)],null,"s");B.sp(.036*k+.006,i%2?jw:0x3a86ff,[cos(a)*(r+.035),y+.08*k,-.03+sin(a)*(r+.035)],null,"s")}if(k>=1)B.sp(.4,jw,[0,y+.1,-.03],[1,.55,1])};
Object.assign(LO,{
 doctor:{dress:"pants",body:0x35a0a4,legs:0x35a0a4,head:"own",hair:0x2f2622,beard:0x2f2622,bt:"tash",glasses:1,feet:"shoe",coat:0xfafbfd,hbox:[-.5,.5,-.02,.98,-.5,.52],
  hat(B,L){hairCut(B,L.hair);for(let i=0;i<5;i++)B.sp(.12,i%2?0x3a302b:L.hair,[-.22+i*.11,.85-abs(i-1)*.02,.2-abs(i-2)*.03],[1,.6,.9]);B.to(.45,.028,0x23242c,[0,.68,-.02],[PI/2-.12,0,0],0,"s");B.cy(.13,.13,.04,CHROME,[0,.8,.44],[PI/2-.3,0,0],"s",18);B.cy(.05,.05,.05,0x23242c,[0,.8,.45],[PI/2-.3,0,0],"",12)},
  wear(j,L){const sp=j("sp"),c=L.coat,dk=shade(c,-.12),jf=j("faL");
   // the coat over the scrubs, open in front; collar, pockets, badge
   sp.lo([[-.12,.49,.4],[.1,.484,.392],[.35,.49,.398],[.58,.506,.405],[.74,.518,.398],[.85,.505,.38],[.93,.446,.328],[1.0,.33,.27]],26,c,{a0:PI/2+.3,a1:PI*2.5-.3},null,null,"d");two(s=>{sp.sp(.176,c,[s*.5,.79,0],[1.05,.98,1]);[[.12,.92],[.17,.78],[.17,.64]].forEach(([x,y],i)=>{const q=on(s*x,y,.045);sp.rb(.13,.17,.022,.01,i?c:dk,q.p,[0,q.r[1],-s*.24])});const q=on(s*.3,.2,.03);sp.rb(.2,.2,.02,.012,c,q.p,q.r);sp.bx(.2,.03,.03,dk,[q.p[0],q.p[1]+.09,q.p[2]],q.r)});
   j("ua").lo([[-.7,.156,.162],[-.45,.163,.169],[-.2,.174,.18],[-.04,.18,.186],[.04,.164,.172],[.095,.12,.13],[.12,.02,.02]],14,c);j("fa").lo([[-.5,.156,.162],[-.3,.154,.158],[-.02,.156,.16]],14,c);j("fa").lo([[-.51,.16,.166],[-.45,.162,.168]],14,dk);
   const b=on(-.27,.72,.05);sp.rb(.15,.19,.02,.01,0xffffff,b.p,b.r,"s");sp.bx(.15,.05,.024,RED,[b.p[0],b.p[1]+.06,b.p[2]],b.r);const p=on(.29,.7,.045);[-.04,.02].forEach((x,i)=>sp.cy(.012,.012,.13,i?0x2f4fb0:RED,[p.p[0]+x,p.p[1]+.05,p.p[2]],null,"s"));
   // the stethoscope round his neck
   const a=[on(-.2,1.0,.1,1).p,on(-.24,.98,.06).p,on(-.17,.78,.07).p,on(-.1,.58,.07).p,on(-.02,.5,.07).p,on(.1,.58,.07).p,on(.17,.78,.07).p,on(.24,.98,.06).p,on(.2,1.0,.1,1).p];sp.tu(a,.024,0x2b2f3a,null,null,"s",40,7);const m=on(-.02,.42,.07);sp.cy(.075,.075,.035,CHROME,m.p,[PI/2,0,0],"s",16);sp.tu([on(-.02,.5,.07).p,m.p],.02,0x2b2f3a,null,null,"s",3,6);
   jf.to(.1,.02,0x2a2a30,[0,-.52,0],[PI/2,0,0],0,"s")}},
 medic:{dress:"pants",body:0xd9322f,legs:0x24345c,head:"cap",hcol:0xd9322f,hair:0x38291f,belt:1,beard:0x38291f,bt:"stubble",feet:"boot",fcol:0x1d1d22,glove:0x6fc0ee,
  wear(j){const sp=j("sp");band(sp,.22,.32,0xe8f1ff,.014,"s");band(sp,.33,.36,YEL,.014,"s");stripes(j,0xe8f1ff);sp.lo([[1.0,.21,.2],[1.1,.18,.176]],16,0xa81f1f);for(let y=.4;y<1;y+=.12){const o=on(0,y,.012);sp.bx(.03,.13,.02,0x8f1418,o.p)}
   const b=on(-.25,.76,.04);sp.rb(.2,.2,.03,.02,0xffffff,b.p,b.r,"s");sp.to(.055,.022,RED,[b.p[0],b.p[1],b.p[2]+.02],[0,b.r[1],.9],PI*1.35,"");const k=on(.02,.62,.03,1);sp.rb(.44,.44,.04,.02,0xffffff,k.p,k.r,"s");sp.to(.13,.045,RED,[k.p[0],k.p[1],k.p[2]-.02],[0,PI,.9],PI*1.35,"");
   // a strap across, the kit on his hip
   sp.tu([on(.3,.96,.05).p,on(.05,.62,.05).p,on(-.2,.3,.05).p,on(-.42,.08,.09).p],.03,0x23242c,null,null,"",14,6);sp.tu([on(-.3,.96,.05,1).p,on(-.05,.62,.05,1).p,on(.2,.3,.05,1).p,on(.42,.08,.09,1).p].map((p,i)=>[-p[0],p[1],p[2]]),.03,0x23242c,null,null,"",14,6)}},
 firefighter:{rig(R,put,px){px(R.spine,[-.29,.29,.12,.98,-.78,-.36])},dress:"pants",body:0xcf9a45,legs:0xcf9a45,head:"own",hair:0x38291f,beard:0x2f221a,bt:"tash",feet:"boot",fcol:0x1f1f25,glove:0x3a3b45,hbox:[-.56,.56,-.02,1.12,-.72,.66],
  hat(B,L){B.add(GEO.sph(1,30,8,0,PI*2,PI*.3,PI*.34),L.hair,[0,.42,-.035],null,[.443,.45,.43]);const c=0xd3262b;B.add(GEO.sph(1,26,12,0,PI*2,0,PI*.5),c,[0,.6,-.02],null,[.5,.44,.53],"s");B.lo([[.57,.5,.54,0,-.02],[.6,.55,.64,0,-.06],[.625,.52,.6,0,-.05],[.63,.48,.52,0,-.02]],28,shade(c,-.18),null,null,null,"s");
   // the comb, the badge, the tilted visor, the neck flap
   B.pr([[-.5,.0,.05],[-.3,.36,.2],[.1,.5,.25],[.42,.3,.2],[.52,.0,.05]],.07,.02,GOLD,[0,.62,-.02],[0,-PI/2,0],"s");B.pr([[-.13,-.16,.04],[-.13,.1,.04],[0,.2,.02],[.13,.1,.04],[.13,-.16,.04]],.04,.01,GOLD,[0,.76,.5],[-.3,0,0],"s");B.sp(.05,RED,[0,.76,.53],[1,1,.4]);B.lo([[.16,.44,.42],[.36,.49,.47],[.56,.5,.5]],18,0x8a5a2c,{a0:PI+.35,a1:PI*2-.35},null,null,"d");two(s=>B.cy(.014,.014,.42,INK,[s*.36,.38,.12],[0,0,-s*.3]))},
  wear(j){const sp=j("sp"),st=0xf1f56a,gr=0xdfe6ee;band(sp,.24,.38,st,.014,"s");band(sp,.285,.335,gr,.018,"s");band(sp,.66,.78,st,.014,"s");band(sp,.7,.745,gr,.018,"s");stripes(j,st);j("fa").lo([[-.54,.16,.166],[-.44,.163,.169]],14,0x3a3b45);
   sp.lo([[.96,.33,.29,0,-.02],[1.06,.25,.24,0,-.03],[1.16,.23,.23,0,-.03]],20,0xa87a34);const f=on(0,.55,.012);sp.bx(.1,.95,.03,0xa87a34,[0,.5,f.p[2]]);[.18,.5,.86].forEach(y=>{const o=on(0,y,.04);sp.rb(.14,.05,.03,.01,0x3a3b45,o.p,null,"s")});
   // straps in front, the air bottle behind
   two(s=>{sp.tu([on(s*.3,.98,.03).p,on(s*.29,.7,.05).p,on(s*.33,.4,.05).p,on(s*.42,.18,.05).p],.035,0x23242c,null,null,"",12,6);sp.tu([on(s*.3,.98,.03,1).p,on(s*.22,.8,.09,1).p].map(p=>[-p[0],p[1],p[2]]),.035,0x23242c,null,null,"",4,6)});
   sp.rb(.46,.7,.08,.04,0x3a3b45,[0,.5,-.45]);two(s=>{sp.cp(.125,.5,0xf5c518,[s*.14,.5,-.6],null,"s");sp.cy(.05,.06,.12,CHROME,[s*.14,.86,-.6],null,"s",10);sp.to(.13,.02,0x23242c,[s*.14,.38,-.6],[PI/2,0,0],0)});sp.tu([[.14,.92,-.6],[.42,.98,-.4],[.46,.86,.1],[.24,.72,.46]],.03,0x23242c,null,null,"",14,6);
   const r=on(-.27,.9,.05);sp.rb(.1,.2,.07,.02,INK,r.p,r.r);sp.cy(.012,.012,.18,INK,[r.p[0]-.03,r.p[1]+.17,r.p[2]])}},
 superhero:{dress:"pants",body:0x2a5fd8,legs:0x2a5fd8,head:"own",hair:0x1c1a22,feet:"boot",fcol:0xd3262b,cape:0xd3262b,beard:0,glove:0xd3262b,hbox:[-.5,.5,-.02,1.08,-.5,.56],
  hat(B,L){hairCut(B,L.hair);const c=0x2c2934;[[-.2,.86,.22,.17],[-.02,.9,.27,.2],[.17,.87,.24,.17],[.0,.98,.12,.18],[.1,.9,.38,.1],[.17,.83,.43,.075],[.13,.76,.45,.05]].forEach((q,i)=>B.sp(q[3],i%2?c:L.hair,[q[0],q[1],q[2]],[1.15,.85,1],"s"));
   // a mask round his eyes
   two(s=>{B.sp(.16,0xb01e24,[s*.16,.485,.315],[1.05,.86,.5],"s");B.sp(.1,0xb01e24,[s*.33,.53,.23],[.8,.5,.8],"s",[0,s*.7,s*.35])});B.sp(.08,0xb01e24,[0,.5,.37],[1.2,.7,.6],"s")},
  wear(j,L){const sp=j("sp"),pv=j("pv"),fa=j("fa"),sh=j("sh"),R1=0xd3262b;pv.lo([[-.22,.31,.27],[-.12,.4,.322],[-.02,.426,.342],[.09,.44,.352]],24,R1,null,null,null,"s");band(sp,-.02,.12,GOLD,.016,"s");const b=on(0,.05,.03);sp.cy(.09,.09,.04,GOLD,b.p,[PI/2,0,0],"s",6);
   // muscles, and a star on his chest
   two(s=>{const o=on(s*.2,.74,-.07);sp.sp(.19,shade(L.body,.08),o.p,[1.1,.8,.62],"s");[.2,.34,.48].forEach(y=>{const q=on(s*.1,y,-.035);sp.sp(.085,shade(L.body,.07),q.p,[1.1,.75,.7],"s")})});
   const st=on(0,.68,.0),P=[];for(let i=0;i<10;i++){const a=PI/2+i*PI/5,q=i%2?.085:.19;P.push([cos(a)*q,sin(a)*q])}sp.pr(P,.05,.01,0xffd23a,[0,.7,.455],null,"s");sp.cy(.23,.23,.03,R1,[0,.7,.43],[PI/2,0,0],"s",24);
   fa.lo([[-.54,.15,.156],[-.34,.142,.148],[-.18,.158,.164],[-.16,.12,.126]],14,R1,null,null,null,"s");j("ua").sp(.17,L.body,[0,-.22,0],[1.08,1.25,1.08],"s")}},
 robot:{rig(R,put,px){px(R.spine,[-.27,.27,.3,1.08,-.56,-.36]);px(R.spine,[-.76,.76,.58,1.02,-.24,.24])},dress:"pants",body:0x9fb1c6,legs:0x71839a,skc:0xb4c0ce,head:"own",feet:"boot",fcol:0x4a566a,hbox:[-.6,.6,-.02,1.3,-.46,.5],
  skull(B,L){const c=0xc3cfdd,d=0x71839a;B.cy(.16,.18,.2,d,[0,.06,0],null,"s",14);[.02,.08].forEach(y=>B.to(.175,.02,INK,[0,y,0],[PI/2,0,0],0));
   B.rb(.92,.72,.72,.12,c,[0,.5,-.04],null,"s");B.rb(.78,.52,.06,.08,0x101a2c,[0,.47,.325],null,"s");B.rb(.86,.6,.05,.1,d,[0,.47,.3],null,"s");two(s=>{B.cy(.15,.15,.12,d,[s*.5,.5,-.04],[0,0,PI/2],"s",16);B.cy(.07,.07,.16,0xffb02e,[s*.52,.5,-.04],[0,0,PI/2],"e",12);B.sp(.03,INK,[s*.36,.8,.3])});
   B.cy(.03,.04,.3,d,[0,1.0,-.04],null,"s",8);B.sp(.09,0xff4b5c,[0,1.18,-.04],null,"e");B.rb(.5,.05,.4,.02,d,[0,.875,-.04],null,"s")},
  /* a face of lights on a dark screen */
  mask(){if(this._f)return this._f;const mk=f=>{const b=new Bake();f(b);return b.geos()},C=0x6ff2ff,z=.365,F={};
   F.eyes=mk(b=>two(s=>b.rb(.17,.2,.03,.06,C,[s*.18,.52,z],null,"e")));F.iris=mk(b=>two(s=>b.rb(.06,.08,.03,.02,0x101a2c,[s*.18+.02,.52,z+.012],null,"")));F.shut=mk(b=>two(s=>b.rb(.18,.035,.03,.012,C,[s*.18,.5,z],null,"e")));F.happy=mk(b=>two(s=>b.to(.08,.024,C,[s*.18,.48,z],null,PI,"e")));
   F.xe=mk(b=>two(s=>[.78,-.78].forEach(a=>b.rb(.2,.036,.03,.012,0xff5a6a,[s*.18,.52,z],[0,0,a],"e"))));F.brow=mk(b=>b.rb(.16,.026,.02,.01,C,[0,0,-.03],null,"e"));
   F.n=mk(b=>b.rb(.2,.03,.03,.012,C,[0,.31,z],null,"e"));F.smile=mk(b=>b.to(.12,.018,C,[0,.37,z],[0,0,PI+.3],PI-.6,"e"));F.frown=mk(b=>b.to(.1,.018,C,[0,.25,z],[0,0,.3],PI-.6,"e"));F.o=mk(b=>b.to(.055,.02,C,[0,.31,z],null,0,"e"));
   F.grin=mk(b=>{b.rb(.28,.1,.03,.03,C,[0,.32,z],null,"e");[-.07,0,.07].forEach(x=>b.bx(.012,.1,.04,0x101a2c,[x,.32,z+.004]))});return this._f=F},
  wear(j,L){const sp=j("sp"),d=0x71839a,k=0x3f4a5c;
   // plates, a panel with its dial and lamps, rings at the joints
   const o=on(0,.62,.02);sp.rb(.5,.42,.06,.04,0xdbe3ec,o.p,null,"s");sp.cy(.1,.1,.05,0x101a2c,[-.11,.68,o.p[2]+.03],[PI/2,0,0],"s",18);sp.bx(.012,.075,.02,RED,[-.1,.71,o.p[2]+.06],[0,0,-.5],"e");sp.to(.1,.014,CHROME,[-.11,.68,o.p[2]+.055],null,0,"s");[0x3ddc84,0xffd23a,0xff4b5c].forEach((c,i)=>sp.sp(.034,c,[.05+i*.08,.74,o.p[2]+.04],null,"e"));for(let i=0;i<3;i++)sp.bx(.2,.022,.02,k,[.13,.6-i*.05,o.p[2]+.04]);
   band(sp,.0,.12,k,.02,"s");band(sp,.94,1.0,d,.03,"s");two(s=>{sp.sp(.215,d,[s*.52,.8,0],[1,1,1],"s");sp.sp(.05,CHROME,[s*.72,.8,0],[.5,1,1],"s")});
   const ua=j("ua"),fa=j("fa"),th=j("th"),sh=j("sh");[-.3,-.42,-.54].forEach(y=>ua.to(.15,.022,k,[0,y,0],[PI/2,0,0],0,"s"));fa.sp(.17,d,[0,0,0],null,"s");fa.cy(.075,.075,.36,CHROME,[0,0,0],[0,0,PI/2],"s",14);fa.lo([[-.5,.165,.17],[-.3,.16,.165],[-.2,.13,.135]],14,0xdbe3ec,null,null,null,"s");
   [-.3,-.44,-.58].forEach(y=>th.to(.18,.024,k,[0,y,0],[PI/2,0,0],0,"s"));sh.sp(.18,d,[0,0,0],null,"s");sh.cy(.08,.08,.38,CHROME,[0,0,0],[0,0,PI/2],"s",14);const bk=on(0,.6,.05,1);sp.rb(.5,.5,.16,.05,d,bk.p,null,"s");two(s=>sp.cy(.05,.05,.3,k,[s*.14,.9,bk.p[2]-.02],null,"s",10))}},
 genie:{dress:"pants",body:0x3f8fe6,legs:0x3f8fe6,skc:0x4a9cf0,head:"own",hair:0x1c1a2a,beard:0x1c1a2a,bt:"curl",feet:"flat",fcol:0xf5c518,hbox:[-.58,.58,-.02,1.24,-.56,.6],
  hat(B,L){const w=0xfaf3e2,p=0x8a3fd0;B.add(GEO.sph(1,30,8,0,PI*2,PI*.3,PI*.34),L.hair,[0,.42,-.035],null,[.443,.45,.43]);
   // a turban of rolled cloth, a ruby and its feather; earrings
   for(let i=0;i<4;i++)B.to(.4-i*.035,.105,i%2?p:w,[0,.68+i*.09,-.03-i*.01],[PI/2+(i%2?.12:-.1),i%2?.1:-.1,0],0);B.sp(.32,w,[0,.96,-.05],[1,.55,1]);B.sp(.12,p,[0,1.12,-.05],[1,.8,1]);B.cy(.12,.12,.05,GOLD,[0,.78,.43],[PI/2-.1,0,0],"s",18);B.sp(.075,0xe0213a,[0,.78,.47],[1,1,.6],"s");B.lf(.46,.2,.35,0xffffff,[0,.84,.42],[0,-PI/2,1.4]);B.lf(.34,.13,.3,0x8fd0ff,[0,.86,.44],[0,-PI/2,1.4]);two(s=>B.to(.06,.018,GOLD,[s*.44,.27,.0],[0,PI/2,0],0,"s"))},
  wear(j,L){const sp=j("sp"),ua=j("ua"),fa=j("fa"),sk=L.sk;ua.v={};ua.lo([[-.7,.125,.13],[-.45,.138,.144],[-.2,.158,.164],[-.04,.168,.172],[.04,.156,.162],[.095,.11,.12],[.12,.02,.02]],14,sk,null,null,null,"");ua.lo([[-.3,.166,.172],[-.2,.172,.178]],16,GOLD,null,null,null,"s");
   // his waistcoat, his sash, gold on his wrists
   sp.lo([[-.02,.5,.41],[.35,.49,.396],[.58,.506,.404],[.74,.518,.396],[.85,.506,.378],[.93,.448,.33],[1.0,.33,.27]],24,0x7a2fc0,{a0:PI/2+.62,a1:PI*2.5-.62},null,null,"d");two(s=>{for(let y=.02;y<.95;y+=.1){const o=on(s*.27,y,.045);sp.bx(.045,.115,.025,GOLD,o.p,o.r,"s")}const o=on(s*.18,.74,-.08);sp.sp(.17,shade(sk,.08),o.p,[1.1,.75,.6])});
   band(sp,-.13,.12,RED,.03,"");[-.06,.03].forEach(y=>band(sp,y,y+.02,GOLD,.036,"s"));const k=on(.2,-.02,.06);sp.sp(.085,RED,k.p);two(s=>sp.pr([[-.05,0],[.05,0],[.09,-.34],[-.04,-.32]],.04,.01,s>0?RED:0xb01e24,[k.p[0]+s*.05,k.p[1],k.p[2]],[0,.4,s*.18]));
   fa.lo([[-.54,.105,.11],[-.38,.118,.123]],16,GOLD,null,null,null,"s");fa.sp(.03,0xe0213a,[0,-.46,.12],null,"s")},
  /* no legs: a tail of blue smoke that curls down to a point */
  rig(R,put,px){const L=R.L,N=13;R.gL.h.visible=R.gR.h.visible=false;R.px=R.px.filter(q=>![R.gL.h,R.gL.k,R.gL.a,R.gR.h,R.gR.k,R.gR.a].includes(q.o));R.body.children.forEach(m=>{if(m.isMesh)m.visible=false});
   R.tl=[];for(let i=0;i<N;i++){const u=i/(N-1),r=.46*(1-u)*(1-u*.15)+.06,m=part(R.body,"gt"+i,B=>B.lu(i+3,.06,i%2?shade(L.sk,.1):L.sk,[0,0,0],[r,.2,r*.86],null,"",1));R.tl.push([m,u])}
   R.puffs=[];px(R.body,[-.52,.52,-.72,.14,-.52,.46]);px(R.body,[-.44,.44,-1.5,-.7,-.46,.42])},
  anim(R,t){R.tl.forEach(([m,u])=>{const k=u*u*.26+u*.05;m.position.set(sin(t*2.4-u*5)*k,.04-u*1.4,cos(t*1.9-u*4.4)*k*.7-u*.05);m.rotation.y=t*1.2+u*3});R.body.position.y+=.12+sin(t*2.1)*.07}},
 parachutist:{dress:"pants",body:0xf0781e,legs:0xf0781e,head:"own",hair:0x38291f,beard:0x38291f,bt:"stubble",feet:"boot",fcol:0x23242c,glove:0x3a3b45,hbox:[-.52,.52,-.02,1.04,-.52,.52],
  hat(B,L){const c=0xf6f7f9;B.add(GEO.sph(1,30,12,0,PI*2,0,PI*.52),c,[0,.47,-.035],[-.44,0,0],[.485,.49,.475],"s");B.sp(.42,c,[0,.38,-.11],[1.12,1.02,.9],"s");B.add(new (MD3.T.TorusGeometry)(1,.1,6,16,PI*.5).rotateZ(.8),0xd3262b,[0,.47,-.035],[0,-PI/2,0],[.475,.49,1.2],"s");two(s=>{B.cy(.12,.12,.08,DARK,[s*.47,.42,-.02],[0,0,PI/2],"s",14);B.cy(.014,.014,.34,INK,[s*.36,.24,.14],[.2,0,-s*.34])});
   // goggles pushed up on his brow
   B.to(.485,.03,INK,[0,.7,-.03],[PI/2-.18,0,0],0);two(s=>{B.rb(.24,.17,.08,.06,INK,[s*.14,.78,.41],[-.35,s*.25,0]);B.rb(.18,.115,.09,.04,0xffb02e,[s*.14,.785,.425],[-.35,s*.25,0],"s")})},
  wear(j){const sp=j("sp"),th=j("th"),k=0x2b2f3a;for(let y=-.02;y<1;y+=.12){const o=on(0,y,.012);sp.bx(.035,.13,.02,0xb85410,o.p)}two(s=>{sp.tu([on(s*.27,1.0,.02).p,on(s*.27,.75,.05).p,on(s*.24,.5,.05).p,on(s*.3,.1,.05).p],.042,k,null,null,"",14,6);const o=on(s*.25,.6,.09);sp.rb(.11,.08,.04,.015,CHROME,o.p,o.r,"s")});const c=on(0,.62,.05);sp.rb(.5,.07,.05,.015,k,c.p);sp.rb(.12,.1,.06,.02,CHROME,[0,.62,c.p[2]+.02],null,"s");band(sp,.0,.08,k,.02);
   sp.rb(.62,.74,.26,.1,0x3a6b4a,[0,.52,-.5]);sp.rb(.5,.08,.28,.03,k,[0,.42,-.5]);sp.rb(.5,.08,.28,.03,k,[0,.66,-.5]);th.to(.2,.03,k,[0,-.1,0],[PI/2,0,0],0);const b=on(-.28,.8,.04);sp.rb(.17,.1,.02,.01,0x0d6b3a,b.p,b.r)},
  /* his canopy: open while he comes down, gone when he stands (cine3d.js sets R.air, 0…1) */
  rig(R,put,px){px(R.spine,[-.34,.34,.12,.92,-.68,-.36]);const g=grp(R.root),C=[0xf0781e,0xfaf6ec,0x2f7fd6,0xfaf6ec];g.position.y=2.45;part(g,"can",B=>{const q=GEO.sph(1,48,9,0,PI*2,0,PI*.42);B.add(q,(x,y,z)=>C[((Math.floor((at2(z,x)+PI)/(PI/8)+.02)%4)+4)%4],[0,2.0,0],null,[2.3,1.75,2.3],"d");B.sp(.14,DARK,[0,3.74,0],[1.4,.4,1.4]);
    for(let i=0;i<12;i++){const a=(i+.5)*PI/6;B.tu([[cos(a)*2.2,2.42,sin(a)*2.2],[cos(a)>0?.26:-.26,-.1,-.02]],.014,INK,null,null,"",2,4)}});g.children.forEach(m=>m.children.forEach(q=>{q.userData.nb=1}));g.visible=false;R.can=g;R.air=0},
  anim(R,t){const k=R.air||0;R.can.visible=k>.02;if(R.can.visible){R.can.scale.set(.3+.7*k,.15+.85*k,.3+.7*k);R.can.rotation.set(sin(t*1.7)*.05,t*.12,sin(t*1.3)*.06+(1-k)*.9)}}},
 giant:{dress:"thobe",body:0xe2cfa4,head:"shemagh",beard:0x2a1d14,bt:"long",feet:"sandal",scale:1.5,vest:0x7a4a26,watch:1},
 /* ---- out of the tales: whoever else a plan may call for ---- */
 king:{dress:"thobe",body:0xfaf6ea,head:"own",hair:0xe9e6de,beard:0xf0ede6,bt:"long",bisht:0x9c1f2e,feet:"shoe",hbox:[-.52,.52,-.02,1.24,-.52,.54],
  hat(B,L){hairCut(B,L.hair);crownOn(B,.47,.68,GOLD,RED,1)}},
 princess:{dress:"gown",body:0xf59ac0,trim:0xffe2f0,head:"own",hair:0x5a3318,lash:1,blush:1,feet:"flat",fcol:0xffe2f0,hbox:[-.54,.54,-.3,1.16,-.6,.52],
  hat(B,L){hairCut(B,L.hair);const c=L.hair,b=shade(c,.12);for(let i=0;i<5;i++)B.sp(.24-i*.012,i%2?b:c,[(i-2)*.03,.42-i*.15,-.36+abs(i-2)*.01],[1.5,1,.72]);two(s=>{for(let i=0;i<4;i++)B.sp(.13-i*.012,i%2?c:b,[s*(.42+i*.012),.36-i*.14,-.04],[.75,1,.9])});crownOn(B,.4,.76,0xffe27a,0xff5fa8,.7);two(s=>B.sp(.035,0xffe27a,[s*.45,.24,.08],null,"s"))}},
 knight:{dress:"pants",body:0xa9b4c2,legs:0x97a3b2,head:"own",hair:0x2f2622,beard:0x2f2622,bt:"stubble",feet:"boot",fcol:0x6f7a8a,glove:0x7f8b9c,cape:0x2b4fa8,hbox:[-.54,.54,-.02,1.34,-.72,.6],
  hat(B,L){const c=0xc3cedb,d=0x7f8b9c;B.add(GEO.sph(1,30,14,0,PI*2,0,PI*.55),c,[0,.5,-.03],[-.34,0,0],[.5,.5,.5],"s");B.lo([[.02,.45,.43,0,-.05],[.3,.49,.47,0,-.04],[.52,.5,.49,0,-.03]],24,c,{a0:PI+.02-.5,a1:PI*2+.5-.02},null,null,"ds");B.to(.5,.03,GOLD,[0,.66,-.05],[PI/2-.3,0,0],0,"s");
   // the visor pushed up, the plume
   B.lo([[.72,.51,.5,0,-.02],[.88,.44,.44,0,-.02],[.98,.3,.3,0,-.03]],22,d,{a0:.35,a1:PI-.35},null,null,"ds");for(let i=-2;i<3;i++)B.bx(.1,.025,.03,INK,[i*.13,.86,.44-abs(i)*.04],[-.5,i*.28,0]);for(let i=0;i<6;i++)B.sp(.13-i*.008,i%2?0xe04848:RED,[0,1.12-i*.07-(i>3?(i-3)*.08:0),-.02-i*.12],[.6,1,1.15]);B.cy(.05,.07,.14,GOLD,[0,1.02,-.02],null,"s",10)},
  wear(j){const sp=j("sp"),ua=j("ua"),fa=j("fa"),th=j("th"),sh=j("sh"),c=0xc3cedb,d=0x7f8b9c;const o=on(0,.62,.015);band(sp,.4,.92,c,.03,"s");band(sp,.94,1.02,GOLD,.02,"s");band(sp,.0,.1,0x6b3f1f,.03,"");sp.rb(.16,.14,.05,.03,GOLD,on(0,.05,.06).p,null,"s");two(s=>{sp.sp(.225,c,[s*.52,.82,0],[1.05,.9,1.05],"s");sp.to(.2,.025,GOLD,[s*.54,.74,0],[PI/2,0,s*.5],0,"s")});
   // a lion's shield of a badge on his chest
   sp.pr([[-.16,.16],[.16,.16],[.16,-.02,.05],[0,-.2,.03],[-.16,-.02,.05]],.05,.015,0x2b4fa8,[0,.68,o.p[2]+.035],null,"s");sp.sp(.055,GOLD,[0,.7,o.p[2]+.07],[1,1.2,.5],"s");[-.24,-.4,-.56].forEach(y=>{ua.to(.16,.02,d,[0,y,0],[PI/2,0,0],0,"s");th.to(.185,.02,d,[0,y,0],[PI/2,0,0],0,"s")});fa.sp(.165,c,[0,0,0],null,"s");sh.sp(.175,c,[0,0,.02],null,"s");fa.lo([[-.5,.158,.163],[-.2,.15,.155]],14,c,null,null,null,"s");sh.lo([[-.6,.15,.155],[-.2,.152,.158]],14,c,null,null,null,"s")}},
 pirate:{dress:"pants",body:0xf3eee2,legs:0x2b2f3a,head:"own",hair:0x1f1a18,beard:0x1f1a18,bt:"full",vest:0x7a1f2a,belt:1,feet:"boot",fcol:0x3a2416,hbox:[-.72,.72,-.02,1.16,-.56,.6],
  hat(B,L){hairCut(B,L.hair);const k=0x20222b;B.add(GEO.sph(1,26,10,0,PI*2,0,PI*.5),RED,[0,.6,-.03],null,[.475,.32,.485]);B.pr([[-.72,0],[-.5,-.06,.1],[.5,-.06,.1],[.72,0],[.56,.2,.15],[.24,.42,.15],[0,.48,.1],[-.24,.42,.15],[-.56,.2,.15]],.1,.03,k,[0,.72,.36],[-.16,0,0]);B.pr([[-.6,0],[.6,0],[.42,.22,.12],[0,.38,.12],[-.42,.22,.12]],.1,.03,k,[0,.72,-.42],[.12,0,0]);B.sp(.42,k,[0,.86,-.04],[1.1,.55,1]);B.tu([[-.7,.74,.4],[-.24,1.13,.35],[0,1.19,.35],[.24,1.13,.35],[.7,.74,.4]],.022,GOLD,null,null,"s",18,5);
   // a skull on the hat, the patch, an earring
   B.sp(.1,WHITE,[0,.96,.44],[1,1,.45]);B.rb(.1,.07,.05,.02,WHITE,[0,.87,.455]);two(s=>{B.sp(.026,INK,[s*.036,.965,.485]);B.cp(.018,.26,WHITE,[0,.86,.45],[0,0,s*.9])});B.sp(.115,INK,[-.17,.51,.36],[1,1,.5]);B.tu([[-.46,.6,.08],[-.2,.62,.38],[.1,.72,.41],[.42,.74,.1]],.018,INK,null,null,"",12,4);B.to(.055,.016,GOLD,[.45,.26,0],[0,PI/2,0],0,"s")},
  wear(j){const sp=j("sp");[.18,.34,.5,.66].forEach(y=>band(sp,y,y+.07,0x2f6fd8,.004,""));band(sp,-.06,.08,RED,.03,"")}},
 ninja:{dress:"pants",body:0x23252f,legs:0x23252f,head:"own",hair:0x15161c,feet:"boot",fcol:0x15161c,glove:0x15161c,hbox:[-.52,.52,-.02,1.0,-.82,.54],
  hat(B,L){const c=0x23252f,d=0x343743;B.add(GEO.sph(1,30,14,0,PI*2,0,PI*.5),c,[0,.5,-.03],[-.3,0,0],[.475,.49,.475]);B.lo([[-.04,.3,.3,0,-.02],[.1,.42,.42,0,-.01],[.28,.475,.475,0,0],[.41,.475,.47,0,-.01]],28,c,null,null,null,"d");B.sp(.42,c,[0,.4,-.1],[1.1,1.05,.92]);B.to(.482,.045,RED,[0,.68,-.03],[PI/2-.12,0,0],0);B.rb(.24,.13,.04,.03,0xb9c4d2,[0,.72,.44],[-.2,0,0],"s");B.sp(.03,INK,[0,.72,.465]);two(s=>B.lf(.5,.11,.2,RED,[s*.05,.62,-.5],[s*.5,PI/2+s*.2,-.7]));B.to(.476,.02,d,[0,.41,0],[PI/2,0,0],0)},
  wear(j){const sp=j("sp"),fa=j("fa"),sh=j("sh"),d=0x3a3e4c;band(sp,-.04,.1,RED,.03,"");two(s=>sp.tu([on(s*.3,.98,.03).p,on(s*.1,.7,.04).p,on(-s*.12,.4,.04).p,on(-s*.26,.12,.04).p],.04,d,null,null,"",12,6));[-.18,-.28,-.38,-.48].forEach(y=>{fa.to(.148,.022,d,[0,y,0],[PI/2,0,0]);sh.to(.15,.022,d,[0,y,0],[PI/2,0,0])});
   // the sword on his back
   const q=on(0,.6,.09,1).p[2];sp.cy(.04,.04,1.2,0x15161c,[.02,.62,q],[0,0,.72],"s",8);sp.cy(.075,.075,.03,GOLD,[-.4,1.05,q],[0,0,.72],"s",12);sp.cy(.04,.04,.3,RED,[-.5,1.17,q],[0,0,.72],"",8)}},
 // the thief: a cap, a mask, a striped shirt, and the sack over his shoulder
 thief:{rig(R,put,px){px(R.spine,[-.34,.4,.22,1.2,-1.02,-.4])},dress:"pants",body:0xf0f1f4,legs:0x2b2f3a,head:"own",hair:0x1c1a22,beard:0x2f2622,bt:"stubble",feet:"shoe",glove:0x1b1c24,hbox:[-.52,.52,-.02,1.12,-.54,.54],
  hat(B,L){const c=0x23252f,d=0x3c4152;hairCut(B,L.hair);B.add(GEO.sph(1,30,14,0,PI*2,0,PI*.5),c,[0,.62,-.03],[-.1,0,0],[.482,.46,.482]);B.to(.478,.062,d,[0,.655,-.03],[PI/2-.1,0,0],0);for(let i=0;i<14;i++){const a=i/14*PI*2;B.rb(.03,.12,.03,.012,c,[Math.sin(a)*.515,.655+Math.cos(a)*.05,-.03+Math.cos(a)*.515],[0,a,0])}B.sp(.075,d,[0,1.07,-.07]);
   // a mask round his eyes, tied at the back
   two(s=>{B.sp(.165,0x15161c,[s*.16,.485,.315],[1.08,.8,.5],"s");B.sp(.1,0x15161c,[s*.33,.52,.23],[.85,.5,.8],"s",[0,s*.7,s*.3]);B.lf(.26,.09,.1,0x15161c,[s*.05,.5,-.47],[s*.5,PI/2+s*.3,-.7])});B.sp(.08,0x15161c,[0,.5,.37],[1.2,.6,.6],"s")},
  wear(j){const sp=j("sp"),ua=j("ua"),fa=j("fa"),k=0x20222b;[.12,.3,.48,.66,.84].forEach(y=>band(sp,y,y+.09,k,.005,""));band(sp,-.06,.06,0x7a4a26,.03,"");sp.rb(.13,.12,.05,.02,GOLD,[0,.0,on(0,.0,.04).p[2]+.02],null,"s");[-.12,-.28,-.44].forEach(y=>{ua.to(.16,.035,k,[0,y,0],[PI/2,0,0],0);fa.to(.142,.034,k,[0,y*.8,0],[PI/2,0,0],0)});
   // the sack: patched, knotted, and something in it already
   const z=on(0,.6,.09,1).p[2],b=0xb98a4e,b2=0x9a6f3a;sp.sp(.34,b,[.03,.56,z-.27],[1,1.02,.82]);sp.sp(.2,b,[-.12,.42,z-.3],[1.1,.9,.8]);sp.sp(.15,b,[.2,.44,z-.33],[1,1,.8]);sp.cy(.1,.17,.16,b,[.05,.92,z-.2],[.2,0,-.05],"",14);sp.to(.105,.03,0x6b4a24,[.055,.96,z-.19],[PI/2+.2,0,0],0,"s");sp.cy(.17,.1,.14,b,[.06,1.05,z-.17],[.2,0,-.05],"",12);sp.rb(.17,.15,.03,.02,b2,[-.06,.6,z-.555],[.1,.1,.2]);sp.rb(.12,.11,.03,.02,0x7f8b9c,[.16,.46,z-.53],[-.2,-.3,-.15]);
   sp.tu([on(.2,.97,.03).p,on(.12,.72,.04).p,on(-.04,.48,.04).p],.028,0x6b4a24,null,null,"s",12,6)}},
 astronaut:{rig(R,put,px){px(R.spine,[-.36,.36,.1,1.04,-.78,-.36])},dress:"pants",body:0xf2f4f8,legs:0xf2f4f8,head:"own",hair:0x2f2622,beard:0x2f2622,bt:"tash",feet:"boot",fcol:0xd9dee6,glove:0xf0781e,hbox:[-.64,.64,-.06,1.12,-.64,.64],
  hat(B,L){hairCut(B,L.hair);B.add(GEO.sph(1,30,16,PI*.94,PI*1.12,0,PI),0xf2f4f8,[0,.46,-.01],null,[.64,.64,.64],"ds");B.to(.605,.045,0xffb02e,[0,.46,.1],null,0,"s");B.tu([[-.36,.86,.36],[-.5,.66,.34],[-.54,.44,.3]],.016,0xffffff,null,null,"e",10,5);B.to(.5,.07,0xd9dee6,[0,.0,0],[PI/2,0,0],0,"s");two(s=>B.cy(.13,.13,.1,0xf0781e,[s*.63,.46,-.04],[0,0,PI/2],"s",16));B.cy(.02,.02,.3,0x8a94a4,[.5,1.02,-.1],[0,0,-.2],"s",6);B.sp(.05,RED,[.53,1.18,-.1],null,"e")},
  wear(j){const sp=j("sp"),ua=j("ua"),fa=j("fa"),th=j("th"),sh=j("sh"),o=0xf0781e,d=0xcfd6e0;const q=on(0,.62,.04);sp.rb(.46,.34,.12,.05,d,[0,.6,q.p[2]+.02],null,"s");[RED,0x3ddc84,0x3a86ff].forEach((c,i)=>sp.sp(.04,c,[-.14+i*.14,.68,q.p[2]+.09],null,"e"));sp.cy(.055,.055,.05,INK,[-.12,.53,q.p[2]+.08],[PI/2,0,0],"s",14);sp.rb(.18,.05,.04,.01,INK,[.1,.53,q.p[2]+.08]);band(sp,.02,.12,o,.03,"");
   [-.18,-.32,-.46].forEach(y=>{ua.to(.168,.03,d,[0,y,0],[PI/2,0,0]);th.to(.19,.03,d,[0,y,0],[PI/2,0,0]);sh.to(.155,.03,d,[0,y+.06,0],[PI/2,0,0])});fa.to(.155,.035,o,[0,-.42,0],[PI/2,0,0]);ua.lo([[-.3,.172,.178],[-.2,.176,.182]],14,o);
   sp.rb(.7,.92,.32,.1,0xe4e8ee,[0,.55,-.56],null,"s");two(s=>{sp.cy(.1,.1,.6,d,[s*.2,.5,-.74],null,"s",12);sp.sp(.1,o,[s*.2,.8,-.74],null,"s")});const p=on(-.26,.86,.03);sp.rb(.17,.1,.02,.01,0x0d6b3a,p.p,p.r)}},
 clown:{dress:"pants",body:0xffd23f,legs:0x2f7fd6,skc:0xfbe9dc,head:"own",hair:0xff4b6a,blush:1,feet:"boot",fcol:0xd3262b,glove:0xffffff,hbox:[-.82,.82,-.08,1.36,-.6,.66],
  hat(B,L){B.add(GEO.sph(1,30,8,0,PI*2,PI*.3,PI*.3),L.skc,[0,.42,-.035],null,[.44,.45,.43]);const H=[0xff4b6a,0xff9d2e,0x3ddc84,0x3a86ff,0xb060ff];two(s=>[[.5,.62,-.05,.22],[.56,.42,-.1,.2],[.46,.78,-.14,.19],[.5,.26,-.12,.15],[.34,.6,-.32,.22]].forEach((q,i)=>B.sp(q[3],H[i],[s*q[0],q[1],q[2]])));B.sp(.115,0xff2f45,[0,.4,.47],null,"s");
   // the small hat, white round his eyes, the ruff
   B.cn(.26,.46,0x3a86ff,[.06,1.06,-.02],[0,0,-.14],"",20);[[.02,1.0,.2],[.14,1.12,.12],[-.03,1.16,.1]].forEach(q=>B.sp(.04,0xffd23f,q));B.sp(.085,0xffffff,[.095,1.3,-.02]);two(s=>{B.pr([[-.03,-.17],[.03,-.17],[0,.17]],.02,.005,0x3a86ff,[s*.18,.52,.352],[0,s*.35,0]);B.sp(.05,0xff7a90,[s*.29,.33,.335],[1,.8,.4])});for(let i=0;i<12;i++){const a=i/12*PI*2;B.sp(.12,i%2?0xffffff:0xff9d2e,[cos(a)*.3,.0,sin(a)*.28],[1,.6,1])}},
  wear(j){const sp=j("sp"),ua=j("ua"),th=j("th"),H=[0xff4b6a,0x3ddc84,0x3a86ff,0xb060ff];[[-.25,.7],[.2,.8],[.02,.55],[-.28,.38],[.28,.44],[.0,.25]].forEach((q,i)=>{const o=on(q[0],q[1],.002);sp.cy(.08,.08,.02,H[i%4],o.p,[PI/2,0,-o.r[1]],"",16);const b=on(q[0],q[1],.002,1);sp.cy(.08,.08,.02,H[(i+1)%4],b.p,[PI/2,0,o.r[1]],"",16)});ua.to(.16,.04,0xffffff,[0,-.62,0],[PI/2,0,0]);[-.2,-.45].forEach((y,i)=>th.to(.182,.035,i?0xffd23f:0xffffff,[0,y,0],[PI/2,0,0]));band(sp,-.05,.05,0x2f7fd6,.03,"")}},
 zombie:{dress:"pants",body:0x6d6a55,legs:0x4a4c55,skc:0x8fb873,head:"own",hair:0x2a2a22,beard:0,stoop:.16,feet:"shoe",hbox:[-.5,.5,-.02,.98,-.5,.52],
  hat(B,L){hairCut(B,L.hair);for(let i=0;i<7;i++)B.lf(.3,.09,.3,i%2?L.hair:0x3a3a2e,[-.24+i*.08,.86,.04+(i%3)*.1],[.6-(i%3)*.4,i*.9,1.1]);
   // a stitched scar, dark round the eyes
   B.tu([[.1,.74,.37],[.24,.7,.33],[.36,.6,.24]],.014,0x7a2f2f,null,null,"",8,4);[[.14,.735,.365],[.22,.71,.345],[.3,.66,.3]].forEach(q=>B.cp(.009,.07,0x4a2020,q,[0,0,.5]));two(s=>B.sp(.12,0x5f7f4c,[s*.17,.49,.325],[1,.9,.5]));B.rb(.05,.06,.03,.01,0xe8e0b8,[.05,.265,.4])},
  wear(j,L){const sp=j("sp"),ua=j("ua"),sk=L.sk,c=0x54513f;[[-.2,.62,.09],[.24,.34,.08],[.05,.86,.06]].forEach(q=>{const o=on(q[0],q[1],-.035);sp.sp(q[2]+.03,sk,o.p,[1.2,.9,.7]);[-1,1].forEach(k=>sp.lf(.18,.07,.2,c,[o.p[0]+k*q[2],o.p[1]-.03,o.p[2]+.04],[.4,o.r[1],-1.2]))});for(let i=0;i<8;i++){const a=i/8*PI*2;ua.lf(.16,.09,.1,c,[cos(a)*.14,-.62,sin(a)*.14],[0,-a,-1.4])}band(sp,-.06,.02,0x2a2a2e,.02,"");const t=on(0,.93,.03);sp.pr([[-.05,.1],[.05,.1],[.08,-.34],[-.02,-.42],[-.08,-.3]],.02,.005,0x8a2f2f,[.02,.78,t.p[2]+.06],[-.06,0,.1])}}});
/* =====================================================================================
   BEASTS: species for animals3d.js
   ===================================================================================== */
const {SP,skin}=ANI,PINK=0xf08a9a,sk=(B,P,seg,c,v,o,p,r)=>B.add(skin(P,seg,o),c,p,r,null,v);
const eye=(B,x,y,z,r,s,iris,o)=>{o=o||{};B.sp(r,0xffffff,[x,y,s*z],[.8,1,.55],"s");B.sp(r*.72,iris||0x4a2a14,[x+r*.26,y,s*(z+r*.26)],[.7,1,.5],"s");B.sp(r*.46,INK,[x+r*.42,y,s*(z+r*.36)],o.h?[1.2,.5,.45]:[.7,1,.5],"s");B.sp(r*.22,0xffffff,[x+r*.62,y+r*.4,s*(z+r*.5)],null,"e")};
const lash=(B,x,y,z,r,s)=>B.tu([[x-r*.7,y,s*(z+r*.3)],[x,y-r*.45,s*(z+r*.62)],[x+r*.9,y,s*(z+r*.35)]],r*.17,INK,null,null,"",7,4),brow=(B,x,y,z,r,s)=>B.cp(r*.3,r*1.7,INK,[x+r*.2,y+r*1.05,s*(z+r*.25)],[0,s*.35,PI/2-.62],"");
/* an Arabian horse: bay, a black mane, a red halter with tassels, a sadu cloth and saddle */
SP.horse={s:1,y:2.04,f:[.7,-.2,.21],b:[-.8,-.06,.22],F:[.68,.62,.42],B:[.68,.74,.56],ff:0,bf:-.05,fa:.03,ba:.2,ph:.12,nk:[.86,.2],nl:1.0,na:.62,hp:-.62,tl:[-1.12,.2],ta:.35,tn:[.3,.34,.34],lam:[2.0,3.6],flex:.1,lift:.34,muz:[.72,-.1,0],eat:[-.16,2.3],kneel:1,bl:.4,tp:.55,col:0x785839,
 parts(B,c){const dk=shade(c,-.22),lt=shade(c,.12),bk=0x231a18,wh=0xf4efe6,R1=0xb01e24,R2=0x1f1c1e,R3=0xf0e6d2,R4=0xd8913a;
  return{
   fr:B=>{sk(B,[[-.3,.02,.42,.38],[.1,-.04,.46,.41],[.46,-.02,.47,.38],[.78,.06,.39,.3],[1.0,.14,.24,.18]],20,(x,y)=>y<-.34?dk:c,"",{sub:4});two(s=>B.sp(.24,lt,[.6,-.16,s*.2],[1.1,1.2,.7]));B.to(.4,.035,R1,[.62,.0,0],[0,PI/2,0],0,"s",[.95,1.1,1]);for(let i=0;i<7;i++){const a=PI+.5+i*.36;B.cp(.022,.1,[R3,R4,R2][i%3],[.66,.0+sin(a)*.47,cos(a)*.4]);B.sp(.03,[R4,R1,R3][i%3],[.66,.04+sin(a)*.44,cos(a)*.38])}},
   bk:B=>{sk(B,[[.3,.02,.42,.38],[-.1,.0,.4,.38],[-.5,.05,.42,.38],[-.86,.08,.4,.35],[-1.08,.1,.26,.22]],20,(x,y)=>y<-.32?dk:c,"",{sub:4});two(s=>B.sp(.26,lt,[-.72,.0,s*.2],[1.1,1.1,.7]));
    // the cloth and the saddle
    const N=16,M=9,A0=1.75,x0=-.5,x1=.34,P=[],I=[],G=new (MD3.T.BufferGeometry)();for(let i=0;i<=M;i++)for(let k=0;k<=N;k++){const x=mix(x0,x1,i/M),a=mix(-A0,A0,k/N);P.push(x,.02+cos(a)*(cos(a)>0?.455:.44),sin(a)*.415)}for(let i=0;i<M;i++)for(let k=0;k<N;k++){const a=i*(N+1)+k,b=a+N+1;I.push(a,a+1,b,a+1,b+1,b)}G.setAttribute("position",new (MD3.T.Float32BufferAttribute)(P,3));G.setIndex(I);G.computeVertexNormals();
    B.add(G,x=>[R1,R2,R3,R1,R1,R1,R1,R3,R2,R1][cl(Math.round((x-x0)/((x1-x0)/M)),0,9)],null,null,null,"d");for(let i=0;i<=7;i++)two(s=>B.cp(.022,.12,[R1,R3,R4][i%3],[mix(x0,x1,i/7),-.12,s*.42]));
    sk(B,[[-.36,.47,.07,.24],[-.12,.45,.05,.22],[.12,.5,.08,.16]],12,0x6b3f1f,"s",{sub:3});B.sp(.08,0x6b3f1f,[.16,.6,0],[.8,1.1,.9],"s");two(s=>{B.tu([[-.1,.42,s*.24],[-.08,.1,s*.45],[-.06,-.2,s*.46]],.028,0x4a2a14,null,null,"",10,5);B.to(.09,.02,CHROME,[-.06,-.3,s*.47],[0,0,0],0,"s")})},
   nk:B=>{sk(B,[[-.04,-.14,.36,.26],[.02,.16,.31,.2],[.04,.5,.245,.16],[.02,.82,.19,.14],[.0,1.0,.17,.135]],16,c,"",{sub:4});
    // the mane falls to one side
    for(let i=0;i<11;i++){const y=.0+i*.1,x=-.3+y*.14;B.lf(.4,.2,.35,i%2?bk:shade(bk,.14),[x+.02,y+.02,.02],[1.05,0,PI+.35]);B.lf(.26,.17,.2,bk,[x+.03,y+.05,-.02],[-.6,0,PI-.2])}},
   hd:B=>{sk(B,[[-.2,.02,.17,.13],[-.02,.06,.215,.17],[.2,.0,.18,.145],[.44,-.06,.13,.11],[.62,-.1,.115,.1],[.74,-.12,.09,.085]],16,(x,y,z)=>x>.6?0x5a3a30:y>.02&&abs(z)<.075&&x>.06?wh:c,"",{sub:4});two(s=>{B.sp(.032,INK,[.74,-.07,s*.055],[.7,1,1]);B.sp(.05,dk,[.1,.2,s*.09],[1.6,.5,.8])});
    // forelock, halter
    for(let i=0;i<4;i++)B.lf(.32,.14,.2,i%2?bk:shade(bk,.14),[-.06,.25,(i-1.5)*.05],[0,(i-1.5)*.18,-.42-i*.04]);B.to(.155,.02,R1,[.42,-.05,0],[0,PI/2,0],0,"s",[.85,1,1]);two(s=>{B.tu([[.42,.0,s*.13],[.18,.04,s*.17],[-.1,.1,s*.165]],.02,R1,null,null,"s",8,5);B.sp(.034,GOLD,[.42,-.04,s*.135],null,"s");B.cp(.02,.12,R4,[-.06,-.05,s*.17]);B.sp(.03,R1,[-.06,.03,s*.17])})},
   jw:B=>{sk(B,[[-.02,0,.075,.09],[.18,-.01,.06,.075],[.34,.0,.05,.065],[.4,.0,.035,.05]],11,c,"",{sub:2});B.sp(.035,PINK,[.26,.05,0],[2,.35,1.1],"s");two(s=>B.bx(.05,.04,.025,0xffffff,[.37,.055,s*.02]))},
   er:(B,s)=>{sk(B,[[0,-.02,.06,.05],[.0,.1,.062,.045],[.02,.22,.03,.024],[.03,.28,.008,.008]],9,c,"",{sub:2});B.sp(.034,0x5a3222,[.03,.1,s*.018],[.6,2,.8])},
   eo:B=>two(s=>eye(B,.14,.1,.13,.06,s,0x4a2612)),ec:B=>two(s=>lash(B,.14,.1,.13,.06,s)),bw:B=>two(s=>brow(B,.14,.1,.135,.058,s)),ears:[-.1,.23,.09],jaw:[.3,-.2],
   tl:(B,i)=>{const r=[.075,.1,.09][i];sk(B,[[.02,0,r*.8,r*.8],[-.16,0,r,r],[-.32,0,i>1?.03:r*.95,i>1?.03:r*.95]],10,bk,"",{sub:2});for(let k=0;k<4;k++)B.lf(.34,.12,.12,k%2?bk:shade(bk,.14),[-.05-k*.03,0,(k-1.5)*.04],[k*1.1,0,PI+(k-1.5)*.12])},
   f0:B=>sk(B,[[0,.2,.24,.15],[0,-.12,.2,.14],[0,-.42,.125,.105],[0,-.68,.092,.085]],13,c,"",{sub:3}),f1:B=>{sk(B,[[0,0,.095,.088],[0,-.12,.08,.074],[0,-.42,.062,.058],[0,-.62,.072,.068]],11,(x,y)=>y<-.22?bk:c,"",{sub:2})},f2:B=>{sk(B,[[0,0,.072,.068],[0,-.16,.052,.05],[0,-.32,.06,.056],[0,-.42,.078,.072]],11,(x,y)=>y<-.2?wh:bk,"",{sub:2})},
   b0:B=>sk(B,[[-.02,.22,.3,.16],[.02,-.08,.28,.17],[.05,-.36,.17,.125],[0,-.68,.098,.09]],14,c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.11,.095],[0,-.26,.088,.076],[0,-.6,.062,.06],[0,-.74,.068,.064]],11,(x,y)=>y<-.34?bk:c,"",{sub:2}),b2:B=>sk(B,[[0,0,.07,.066],[0,-.24,.055,.052],[0,-.44,.06,.056],[0,-.56,.078,.072]],11,(x,y)=>y<-.32?wh:bk,"",{sub:2}),
   pw:B=>B.la([[.02,-.115],[.125,-.12],[.09,-.0],[.02,.01]],INK,[.02,0,0],"s",14)}}};
/* a cow: white with big black patches, a bell, an ear tag */
SP.cow={s:1,y:1.78,f:[.74,-.24,.24],b:[-.82,-.1,.25],F:[.56,.5,.4],B:[.56,.62,.5],ff:0,bf:-.03,fa:.03,ba:.18,ph:.12,nk:[.98,.18],nl:.62,na:.95,hp:-.42,tl:[-1.2,.3],ta:-1.35,tn:[.34,.34,.24],lam:[1.7,2.7],flex:.08,lift:.26,muz:[.66,-.12,0],eat:[-.16,2.2],kneel:1,bl:.44,tp:.5,col:0xfaf6ee,
 parts(B,c){const bk=0x26242c,pk=0xe8a898,hn=0xe6d6b0,P=[[.42,.2,.4],[-.5,.26,.44],[-.98,-.05,.26],[.86,-.2,.24],[-.12,-.34,.2]],pt=(x,y,z)=>P.some((q,i)=>hyp(x-q[0],(y-q[1])*1.05,(abs(z)-.28-(i%2)*.06)*.7)<q[2]*(1+.12*sin(at2(y-q[1],x-q[0])*4+i)))?bk:c;
  return{
   fr:B=>{sk(B,[[-.32,.0,.52,.46],[.1,-.06,.56,.5],[.5,-.04,.54,.46],[.88,.06,.44,.36],[1.08,.14,.26,.22]],22,pt,"",{sub:5});sk(B,[[.5,-.52,.1,.06],[.8,-.46,.15,.06],[1.08,-.24,.13,.06]],10,c,"",{sub:3})},
   bk:B=>{sk(B,[[.32,.0,.52,.46],[-.1,-.02,.52,.47],[-.55,.0,.52,.46],[-.98,.08,.46,.4],[-1.18,.14,.3,.26]],22,pt,"",{sub:5});two(s=>B.sp(.12,c,[-1.02,.46,s*.2],[1.2,.6,.9]));B.sp(.24,pk,[-.62,-.5,0],[1.1,.75,.95]);two(s=>two(q=>B.cp(.034,.07,shade(pk,-.12),[-.62+q*.1,-.68,s*.09])))},
   nk:B=>{sk(B,[[-.04,-.12,.36,.28],[.02,.16,.3,.22],[.04,.42,.23,.18],[.02,.62,.2,.17]],15,(x,y)=>y>.34?bk:c,"",{sub:4});B.to(.27,.032,0xb01e24,[.03,.26,0],[PI/2-.15,0,0],0,"s");B.la([[.02,.1],[.07,.09],[.09,.0],[.13,-.09],[.11,-.1]],GOLD,[.33,.1,0],"ds",16);B.sp(.035,DARK,[.33,0,0])},
   hd:B=>{sk(B,[[-.2,.03,.17,.16],[-.02,.06,.22,.2],[.2,.0,.18,.165],[.42,-.06,.145,.14],[.58,-.09,.14,.14],[.68,-.1,.1,.11]],16,(x,y,z)=>x>.46?pk:abs(z)<.08&&y>-.02?c:bk,"",{sub:4});two(s=>{B.sp(.034,0x7a3a34,[.68,-.05,s*.06],[.7,1,1]);
     sk(B,[[-.1,.2,.055,.05,s*.12],[-.1,.3,.05,.045,s*.2],[-.08,.42,.036,.034,s*.26],[-.03,.52,.01,.01,s*.25]],9,hn,"s",{sub:3})});for(let i=0;i<4;i++)B.lf(.2,.12,.2,i%2?c:0xe8e2d4,[-.08,.25,(i-1.5)*.05],[0,(i-1.5)*.3,-.5])},
   jw:B=>{sk(B,[[-.02,0,.065,.1],[.16,-.01,.055,.09],[.32,.0,.045,.08],[.38,.0,.03,.055]],11,0xe9dccd,"",{sub:2});B.sp(.045,PINK,[.26,.04,0],[1.8,.35,1.1],"s")},
   er:(B,s)=>{sk(B,[[0,.02,.045,.06],[-.01,-.12,.05,.095],[.0,-.26,.03,.075],[.01,-.32,.012,.03]],10,bk,"",{sub:2});if(s>0)B.rb(.02,.1,.09,.012,0xffd23a,[.05,-.18,0],null,"s")},
   eo:B=>two(s=>eye(B,.13,.1,.155,.062,s,0x3a2214)),ec:B=>two(s=>lash(B,.13,.1,.155,.062,s)),bw:B=>two(s=>brow(B,.13,.1,.16,.058,s)),ears:[-.08,.16,.18],jaw:[.26,-.19],
   tl:(B,i)=>{const r=[.05,.04,.035][i];sk(B,[[0,0,r,r],[-.17,0,r*.9,r*.9],[-.33+(i>1?.1:0),0,r*.85,r*.85]],8,c,"",{sub:2});if(i===2)for(let k=0;k<5;k++)B.lf(.3,.11,.05,bk,[-.18,0,(k-2)*.02],[(k-2)*.5,0,PI+(k-2)*.1])},
   f0:B=>sk(B,[[0,.18,.22,.15],[0,-.1,.19,.14],[0,-.36,.12,.105],[0,-.56,.095,.09]],12,c,"",{sub:3}),f1:B=>sk(B,[[0,0,.1,.092],[0,-.12,.085,.08],[0,-.34,.07,.068],[0,-.5,.08,.076]],10,c,"",{sub:2}),f2:B=>sk(B,[[0,0,.08,.076],[0,-.16,.062,.06],[0,-.3,.068,.066],[0,-.4,.086,.082]],10,c,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.2,.28,.16],[.02,-.06,.26,.17],[.05,-.3,.16,.125],[0,-.56,.1,.092]],13,(x,y)=>y>.06?bk:c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.112,.098],[0,-.22,.09,.08],[0,-.5,.07,.068],[0,-.62,.076,.072]],10,c,"",{sub:2}),b2:B=>sk(B,[[0,0,.078,.074],[0,-.2,.06,.058],[0,-.38,.068,.066],[0,-.5,.086,.082]],10,c,"",{sub:2}),
   pw:B=>two(s=>B.pr([[-.09,-.12],[.13,-.12,.03],[.07,0],[-.07,0]],.09,.012,INK,[.01,0,s*.05],null,"s"))}}};
/* a lion with his mane */
SP.lion={s:1.1,y:1.3,f:[.56,-.1,.2],b:[-.62,-.02,.2],F:[.5,.45,.24],B:[.5,.52,.38],ff:-.02,bf:-.04,fa:.1,ba:.28,ph:.095,nk:[.72,.14],nl:.42,na:.66,hp:-.02,tl:[-.86,.14],ta:.3,tn:[.34,.34,.3],lam:[1.5,2.6],flex:.26,lift:.24,muz:[.56,-.1,0],eat:[-.3,1.95],col:0xe0a24a,
 parts(B,c){const mn=0x7a3f1c,m2=0x9a5626,wh=0xfbeccb,co=(x,y)=>y<-.2?wh:c,tuft=(B,L)=>L.forEach((q,i)=>B.lf(q[3],q[4]||.2,.3,i%2?mn:m2,[q[0],q[1],q[2]],[q[5]||0,q[6]||0,q[7]||0]));
  return{
   fr:B=>{sk(B,[[-.2,.0,.28,.24],[.14,-.02,.33,.29],[.44,-.02,.37,.31],[.68,.04,.31,.26],[.82,.1,.2,.18]],18,co,"",{sub:4});for(let r=0;r<3;r++)for(let i=0;i<9;i++){const a=i/9*2*PI+r*.3,q=.3+r*.02;B.lf(.3,.2,.35,(i+r)%2?mn:m2,[.78-r*.13,.06+cos(a)*q,sin(a)*q*.9],[a,0,PI-.5])}},
   bk:B=>sk(B,[[.2,.0,.28,.24],[-.18,.02,.25,.225],[-.55,.03,.29,.255],[-.76,.02,.26,.225],[-.88,.06,.15,.14]],18,co,"",{sub:4}),
   nk:B=>{sk(B,[[-.02,-.14,.36,.31],[-.02,.06,.42,.36],[-.02,.26,.4,.35],[-.02,.42,.33,.31],[-.02,.5,.24,.24]],17,(x,y,z)=>rnd(Math.round(at2(z,x)*5)*3.1+Math.round(y*7))>.5?mn:shade(mn,.08),"",{sub:3});for(let r=0;r<4;r++)for(let i=0;i<13;i++){const a=i/13*2*PI+r*.25,q=[.33,.38,.36,.29][r];B.lf(.3,.2,.3,(i+r)%2?mn:m2,[cos(a)*q,.0+r*.14,sin(a)*q*.88],[0,-a,-1.15])}},
   hd:B=>{sk(B,[[-.18,.05,.16,.17],[-.02,.07,.23,.235],[.14,.03,.21,.215],[.28,-.02,.155,.155],[.42,-.05,.135,.14],[.5,-.06,.1,.11]],17,(x,y,z)=>x>.3&&y<-.02?wh:c,"",{sub:4});
     // the mane frames his face
     B.sp(.36,mn,[-.16,.04,0],[.62,1.06,1.02]);for(let r=0;r<3;r++)for(let i=0;i<15;i++){const a=i/15*2*PI+r*.2,q=[.2,.27,.3][r];B.lf([.3,.32,.3][r],.2,.3,(i+r)%2?mn:m2,[[.0,-.1,-.22][r],.05+cos(a)*q,sin(a)*q],[a,0,[1.75,2.1,2.5][r]])}
     two(s=>B.sp(.095,wh,[.44,-.1,s*.065],[1,.8,1]));B.sp(.07,wh,[.4,-.18,0],[1,.8,1.2]);B.pr([[-.06,.035],[.06,.035],[0,-.05]],.06,.015,0x5a2a24,[.545,-.025,0],[0,PI/2,0],"s");B.tu([[.5,-.15,.09],[.54,-.12,.045],[.55,-.07,0],[.54,-.12,-.045],[.5,-.15,-.09]],.011,INK,null,null,"",12,4);two(s=>{for(let i=0;i<3;i++)B.sp(.012,INK,[.5-i*.03,-.07-i*.02,s*(.1+i*.012)])})},
   jw:B=>{sk(B,[[-.02,0,.055,.09],[.12,-.005,.05,.075],[.2,0,.035,.05]],11,wh,"",{sub:2});B.sp(.045,PINK,[.12,.04,0],[1.7,.35,1.1],"s");two(s=>B.cn(.018,.07,0xffffff,[.185,.06,s*.045],null,"s",6));tuft(B,[[.1,-.04,0,.24,.16,0,0,-1.7],[.06,-.04,.05,.2,.14,.2,0,-1.6],[.06,-.04,-.05,.2,.14,-.2,0,-1.6]])},
   er:(B,s)=>{B.sp(.095,c,[0,.02,0],[.55,1,1]);B.sp(.06,mn,[.035,.02,0],[.5,1,1])},
   eo:B=>two(s=>eye(B,.2,.085,.15,.056,s,0xe08a1e)),ec:B=>two(s=>lash(B,.2,.085,.15,.056,s)),bw:B=>two(s=>brow(B,.2,.085,.155,.058,s)),ears:[-.02,.25,.17],jaw:[.27,-.15],
   tl:(B,i)=>{const r=[.055,.045,.04][i];sk(B,[[0,0,r,r],[-.17,0,r*.92,r*.92],[-.33+(i>1?.06:0),0,r*.88,r*.88]],9,c,"",{sub:2});if(i===2)for(let k=0;k<6;k++)B.lf(.26,.14,.15,k%2?mn:m2,[-.2,0,0],[k*1.05,0,PI])},
   f0:B=>sk(B,[[0,.12,.17,.12],[0,-.08,.155,.115],[-.01,-.28,.105,.09],[0,-.5,.08,.075]],12,c,"",{sub:2}),f1:B=>sk(B,[[0,0,.082,.076],[0,-.24,.068,.064],[0,-.45,.064,.062]],11,c,"",{sub:2}),f2:B=>sk(B,[[0,0,.066,.062],[0,-.12,.06,.058],[0,-.24,.07,.068]],10,c,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.14,.2,.12],[0,-.05,.215,.135],[.02,-.28,.135,.1],[0,-.5,.08,.074]],13,c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.084,.075],[0,-.2,.08,.068],[0,-.4,.056,.052],[0,-.52,.052,.05]],11,c,"",{sub:2}),b2:B=>sk(B,[[0,.01,.06,.055],[0,-.18,.052,.05],[0,-.38,.064,.062]],10,c,"",{sub:2}),
   pw:B=>{B.sp(.105,c,[.03,-.04,0],[1.2,.6,.95]);[-1,0,1].forEach(k=>B.sp(.05,wh,[.105-abs(k)*.02,-.062,k*.055],[1.15,.7,.9]));[-1,0,1].forEach(k=>B.sp(.014,INK,[.16-abs(k)*.02,-.07,k*.055]))}}}};
if(typeof window!=="undefined")window.CAST3D={looks:["doctor","medic","firefighter","superhero","robot","genie","parachutist","giant","king","princess","knight","pirate","ninja","astronaut","clown","zombie","thief"],beasts:["horse","cow","lion"],cars:["firetruck","ambulance","towtruck","crane","bulldozer","taxi"],flyers:["helicopter","plane","drone","ufo","rocket","balloon"]};
})();
