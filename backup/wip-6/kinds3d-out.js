"use strict";
/* ===== KINDS (1/3): what stands outdoors: vehicles, the street, the desert, plants =====
   One builder per SceneSpec kind: D(kind, (H,o) => ({g, wheels?, power?(on), open?(k), tick?(t,st), c?, h?, top?, w?, elec?})).
   Units: an adult is 3.45 tall. Things face +z (the viewer); vehicles and animals are seen from the side (their front is +x).
   Everything is baked (bake3d.js): part(g, name, B => …) is one piece on its own pivot. */
(()=>{const {part,lit,decal,write,kind,prof,tube,mixC,gy,two}=BK3,{grp,shade,hex,rnd}=MD3.H,PI=Math.PI,sin=Math.sin,cos=Math.cos;
const D=(k,f)=>MD3.def(k,kind(k,f)),ring=(n,f,a0)=>{for(let i=0;i<n;i++)f((a0||0)+i*2*PI/n,i)};
const INK=0x23242c,DARK=0x3a3b45,STEEL=0xc4cad2,CHROME=0xe2e7ee,GLASS=0x35506e,GLINT=0x86acd0,RUBBER=0x34343d,LAMP=0xfff3c4,RED=0xd3262b,GOLD=0xd9a834;
/* a wheel on a pivot that turns round its axle (z): tyre, rim, spokes, nuts */
function wheel(par,r,w,p,o){o=o||{};const n=o.n||5,q=part(par,["wheel",r,w,n,o.off||0,o.rim||0].join("_"),B=>{const X=[PI/2,0,0],rim=o.rim||CHROME;
  B.la([[r*.6,-w/2+.02],[r*.84,-w/2],[r*.95,-w*.42],[r,-w*.26],[r,w*.26],[r*.95,w*.42],[r*.84,w/2],[r*.6,w/2-.02]],RUBBER,null,"",24,X);
  if(o.off)ring(14,a=>B.bx(.1,.07,w*.98,0x25252d,[cos(a)*r*.985,sin(a)*r*.985,0],[0,0,a+PI/2]));
  B.cy(r*.61,r*.61,w*.62,0x5b626d,null,X,"s",20);
  two(s=>{const z=s*(w/2-.03);B.to(r*.58,r*.05,rim,[0,0,z],null,0,"s");ring(n,a=>B.bx(r*.5,r*(n>5?.09:.17),.05,rim,[cos(a)*r*.32,sin(a)*r*.32,z-s*.03],[0,0,a],"s"),PI/2);B.cy(r*.17,r*.17,.09,DARK,[0,0,z],X,"s",10);B.cy(r*.1,r*.1,.12,rim,[0,0,z],X,"s",10);
   ring(n,a=>B.cy(r*.035,r*.035,.09,INK,[cos(a)*r*.24,sin(a)*r*.24,z],X,"",6),PI/2+PI/n)})});q.position.set(p[0],p[1],p[2]);return q}
/* a Saudi number plate */
const plate=(par,s,p,ry)=>decal(par,"plate"+s,.78,.27,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.strokeStyle="#111";x.lineWidth=4;x.strokeRect(2,2,w-4,h-4);x.fillStyle="#0d6b3a";x.fillRect(w*.88,2,w*.12-2,h-4);x.fillStyle="#111";x.fillRect(w*.42,3,2,h-6);write(x,s.split(" ")[0],w*.21,h*.52,w*.34,h*.7,"#111");write(x,s.split(" ")[1]||"ح ص ب",w*.65,h*.52,w*.4,h*.62,"#111")},p,[0,ry,0],{key:"plate"});
/* a car: the body is its own side view cut out and rounded, with real wheel arches; the cabin leans in toward the roof */
function car(o,S){const g=grp(),c=hex(o.c||S.c),dk=shade(c,-.3),{r,W,L}=S,Wh=[],G=S.cab,zc=S.cabW,yu=S.yu,tp=[S.belt,S.roof,.15];
 part(g,"body",B=>{const ar=r+.1,a=Math.asin((yu-r)/ar),out=S.side.slice();[S.wx[1],S.wx[0]].forEach(x=>out.push(["a",x,r,ar,a,PI-a,false]));
  B.pr(out,W,.13,c,null,null,"s",{nose:[L*.3,L/2,.1]});B.bx(L*.9,.42,W*.76,INK,[0,yu+.24,0]);                                   // the body, and the dark of the wheel wells
  B.pr(G,zc,.07,GLASS,null,null,"s",{taper:tp});                                                                                 // the glass
  S.glint.forEach(q=>B.pr(q,zc+.02,0,GLINT,null,null,"s",{taper:tp}));S.pillars.forEach(q=>B.pr(q,zc+.05,.02,c,null,null,"s",{taper:tp}));
  B.pr(S.top,zc+.05,.06,c,null,null,"s",{taper:tp});B.bx(S.trim[1]-S.trim[0],.045,zc+.09,STEEL,[(S.trim[0]+S.trim[1])/2,S.belt+.03,0],null,"s");
  two(s=>{const z=s*W/2;S.wx.forEach(x=>B.to(ar,.05,S.clad||dk,[x,r,z-s*.02],null,PI,S.clad?"":"s"));
   S.doors.forEach(x=>B.bx(.03,S.belt-yu-.42,.02,INK,[x,(S.belt+yu)/2+.02,z]));S.handles.forEach(x=>{B.rb(.26,.06,.08,.02,CHROME,[x,S.belt-.2,z+s*.02],null,"s")});
   B.rb(S.wx[1]-S.wx[0]-2*ar-.08,.12,.1,.04,S.clad||DARK,[(S.wx[0]+S.wx[1])/2,yu+.06,z-s*.02]);
   const mx=S.mirror;B.rb(.14,.05,.2,.02,dk,[mx,S.belt+.06,z*.92]);B.rb(.17,.24,.24,.06,c,[mx+.02,S.belt+.17,z+s*.08],null,"s");B.bx(.02,.17,.17,GLINT,[mx-.075,S.belt+.17,z+s*.08],null,"s");
   // lamps
   B.rb(.16,.26,.56,.07,INK,[S.fx-.07,S.fy,s*W*.335]);B.rb(.14,.17,.44,.06,LAMP,[S.fx-.035,S.fy+.01,s*W*.335],null,"e");B.rb(.1,.08,.18,.03,0xff9a2a,[S.fx-.02,S.fy-.14,s*W*.4],null,"e");
   B.rb(.12,.34,.36,.06,INK,[-S.rx+.05,S.ry,s*W*.36]);B.rb(.1,.14,.28,.04,0xff3a30,[-S.rx+.02,S.ry+.08,s*W*.36],null,"e");B.rb(.1,.09,.28,.03,0xffb04a,[-S.rx+.02,S.ry-.08,s*W*.36],null,"e")});
  // grille, badge, bumpers
  B.rb(.1,.3,W*.4,.05,INK,[S.fx-.01,S.fy-.03,0]);for(let i=0;i<3;i++)B.bx(.05,.035,W*.38,CHROME,[S.fx+.035,S.fy-.12+i*.09,0],null,"s");B.sp(.075,GOLD,[S.fx+.06,S.fy+.02,0],[.5,1,1],"s");
  B.rb(.34,.24,W*.96,.09,S.bump||DARK,[S.fx-.1,yu+.13,0]);B.rb(.34,.24,W*.96,.09,S.bump||DARK,[-S.rx+.12,yu+.13,0]);two(s=>B.cy(.07,.07,.05,LAMP,[S.fx+.08,yu+.15,s*W*.3],[0,0,PI/2],"s",10));
  B.cy(.06,.06,.3,STEEL,[-S.rx-.02,yu+.02,W*.28],[0,0,PI/2],"s",10);
  // wipers on the windscreen
  const w0=G[G.length-1],w1=G[G.length-2],wa=Math.atan2(w1[1]-w0[1],w1[0]-w0[0]);two(s=>B.bx(.62,.03,.03,INK,[w0[0]-.32,w0[1]+.27,s*zc*.17-.12],[0,s*.18,wa]))});
 plate(g,S.pl,[S.fx+.09,yu+.33,0],PI/2);plate(g,S.pl,[-S.rx-.07,yu+.42,0],-PI/2);
 S.wx.forEach(x=>two(s=>Wh.push(wheel(g,r,S.ww,[x,r,s*(W/2-S.ww/2+.03)],S.wo))));return{g,wheels:Wh,wr:r,c}}
const SEDAN={c:0xd9dde3,L:5.6,W:2.3,r:.56,ww:.4,yu:.4,wx:[-1.75,1.75],belt:1.42,roof:2.08,cabW:1.98,fx:2.74,fy:.97,rx:2.74,ry:1.08,pl:"٧٣٥١ ح ك م",
 side:[[-2.7,.4,.06],[-2.8,.68,.1],[-2.76,1.22,.14],[-2.45,1.42,.16],[.95,1.46,.1],[2.05,1.28,.4],[2.68,1.06,.18],[2.8,.72,.1],[2.7,.4,.05]],
 cab:[[-2.05,1.36],[-1.2,2.04,.24],[.2,2.08,.34],[1.3,1.36]],top:[[-1.42,1.93],[-1.2,2.09,.1],[.2,2.14,.2],[.52,1.95]],
 pillars:[[[1.1,1.4],[.2,2.0],[.05,2.0],[.9,1.4]],[[-.5,1.4],[-.46,2.0],[-.34,2.0],[-.36,1.4]],[[-1.95,1.4],[-1.26,2.0],[-1.0,2.0],[-1.36,1.4]]],
 glint:[[[.42,1.45],[-.05,1.95],[-.16,1.95],[.26,1.45]],[[.16,1.45],[-.24,1.95],[-.28,1.95],[.08,1.45]],[[-.62,1.45],[-.9,1.95],[-.98,1.95],[-.76,1.45]]],trim:[-1.9,1.1],doors:[1.0,-.42,-1.28],handles:[-.12,-1.0],mirror:.98};
D("sedan",(H,o)=>car(o,SEDAN));
D("police_car",(H,o)=>{const R=car(o,Object.assign({},SEDAN,{c:0xf6f7f9,pl:"٩٩٩ ش ر ط",wo:{rim:0x8a929e}})),g=R.g;
 part(g,"livery",B=>{two(s=>{const z=s*1.15;B.bx(4.7,.2,.03,0x0f7a3a,[-.05,1.08,z]);B.bx(4.7,.05,.035,GOLD,[-.05,.95,z]);B.bx(4.7,.05,.035,GOLD,[-.05,1.21,z])});B.rb(2.0,.1,.7,.04,DARK,[-.45,2.17,0]);B.rb(.5,.2,.5,.05,CHROME,[-.45,2.26,0],null,"s")});
 two(s=>decal(g,"شرطة",1.0,.3,(x,w,h)=>write(x,"شرطة",w/2,h/2,w*.95,h*.95,"#fff",{o:"#0a5a2a"}),[.3,1.08,s*1.17],[0,s>0?0:PI,0],{a:1}));
 const L=[0xff2f2f,0x2f6bff].map((c,i)=>[0xff2f2f,0x2f6bff].map((_,on)=>{const q=part(g,"beacon"+i+on,B=>B.rb(.66,.24,.52,.08,on?c:shade(c,-.55),[-.45+(i?.6:-.6),2.28,0],null,on?"e":"s"));return q}));
 R.tick=t=>{const k=Math.floor(t*5)%2;L.forEach((q,i)=>{q[1].visible=k===i;q[0].visible=k!==i})};R.tick(0);return R});
D("suv",(H,o)=>{const S={c:0xf6f5f1,L:6.2,W:2.6,r:.64,ww:.46,yu:.56,wx:[-1.9,1.95],belt:1.7,roof:2.78,cabW:2.32,fx:3.04,fy:1.28,rx:3.0,ry:1.4,pl:"٤٤٠ ر م ل",clad:0x3d3e48,bump:0x4a4c57,wo:{off:1,n:6,rim:0xb9bfc8},
  side:[[-2.95,.56,.05],[-3.04,.86,.08],[-3.0,1.68,.1],[1.15,1.76,.1],[2.6,1.62,.2],[3.0,1.42,.16],[3.08,.95,.1],[3.0,.56,.05]],
  cab:[[-2.94,1.64],[-2.78,2.74,.2],[.3,2.78,.28],[1.3,1.64]],top:[[-2.86,2.6],[-2.8,2.8,.12],[.3,2.84,.2],[.52,2.62]],
  pillars:[[[1.1,1.7],[.28,2.68],[.1,2.68],[.88,1.7]],[[-.62,1.7],[-.58,2.68],[-.42,2.68],[-.42,1.7]],[[-1.95,1.7],[-1.9,2.68],[-1.72,2.68],[-1.72,1.7]],[[-2.86,1.7],[-2.76,2.68],[-2.6,2.68],[-2.6,1.7]]],
  glint:[[[.5,1.78],[-.02,2.6],[-.16,2.6],[.32,1.78]],[[-.9,1.78],[-1.3,2.6],[-1.44,2.6],[-1.08,1.78]],[[-1.14,1.78],[-1.5,2.6],[-1.55,2.6],[-1.2,1.78]]],trim:[-2.8,1.05],doors:[1.0,-.52,-1.84],handles:[-.24,-1.52],mirror:1.0};
 const R=car(o,S),g=R.g;part(g,"kit",B=>{two(s=>{const z=s*1.3;B.pr([[-2.7,1.28],[-2.7,1.44],[2.0,1.44],[2.45,1.28]],.03,0,0xc97a2c,[0,0,z]);B.pr([[-2.7,1.16],[-2.7,1.24],[2.3,1.24],[2.5,1.16]],.03,0,0x7a4322,[0,0,z]);
   B.bx(2.3,.08,.26,0x2f3038,[0,.52,s*1.36]);[-1.0,1.0].forEach(x=>B.bx(.08,.12,.2,0x2f3038,[x,.58,s*1.26]));S.wx.forEach(x=>B.bx(.05,.4,.4,0x2a2b33,[x-.8,.56,s*1.06]));
   B.cp(.045,2.6,0x5a5f6b,[-1.1,2.98,s*.92],[0,0,PI/2],"s");[-2.2,-1.1,0].forEach(x=>B.bx(.07,.14,.07,0x5a5f6b,[x,2.9,s*.92]))});
  for(let i=0;i<5;i++)B.cy(.035,.035,1.8,0x5a5f6b,[-2.1+i*.5,2.98,0],[PI/2,0,0],"s",8);                                          // the roof rack
  B.rb(.12,.9,.9,.1,0x3d3e48,[-3.04,1.5,0]);B.cy(.05,.05,.9,DARK,[2.0,2.1,1.24],[0,0,0],"",8);B.rb(.12,.5,.12,.04,0x3d3e48,[2.0,2.6,1.24])});
 const sp=wheel(g,.56,.34,[-3.26,1.52,0],{off:1,n:6,rim:0xb9bfc8});sp.rotation.y=PI/2;return R});
D("pickup",(H,o)=>{const S={c:0xf4f3ef,L:6.4,W:2.4,r:.6,ww:.42,yu:.56,wx:[-2.05,1.95],belt:1.62,roof:2.5,cabW:2.12,fx:3.14,fy:1.2,rx:3.1,ry:1.22,pl:"٢٠٣٠ د د س",clad:0x4a4c57,bump:0xaab0ba,wo:{off:1,rim:0xc4cad2},
  side:[[-3.05,.56,.05],[-3.14,.84,.08],[-3.12,1.6,.06],[-.45,1.62,.05],[1.2,1.66,.1],[2.65,1.5,.24],[3.08,1.3,.16],[3.18,.9,.1],[3.08,.56,.05]],
  cab:[[-.5,1.56],[-.42,2.46,.16],[.55,2.5,.26],[1.42,1.56]],top:[[-.5,2.34],[-.44,2.52,.1],[.55,2.56,.2],[.76,2.36]],
  pillars:[[[1.24,1.62],[.5,2.42],[.34,2.42],[1.04,1.62]],[[-.48,1.62],[-.4,2.42],[-.12,2.42],[-.12,1.62]]],glint:[[[.74,1.7],[.24,2.34],[.1,2.34],[.54,1.7]],[[.46,1.7],[.02,2.34],[-.02,2.34],[.38,1.7]]],trim:[-.4,1.2],doors:[1.1,-.36],handles:[-.06],mirror:1.12};
 const R=car(o,S),g=R.g,c=R.c;part(g,"bed",B=>{// an open bed: its walls stand on the body
   two(s=>{const z=s*1.1;B.rb(2.6,.5,.12,.04,c,[-1.78,1.83,z],null,"s");B.rb(2.64,.08,.18,.03,DARK,[-1.78,2.1,z]);for(let i=0;i<4;i++)B.bx(.05,.36,.03,shade(c,-.16),[-2.75+i*.62,1.8,z+s*.06]);B.pr([[-3.0,1.2],[-3.0,1.34],[2.0,1.34],[2.4,1.2]],.03,0,0x2f6fb8,[0,0,s*1.2]);B.pr([[-3.0,1.1],[-3.0,1.15],[2.2,1.15],[2.4,1.1]],.03,0,RED,[0,0,s*1.2])});
   B.rb(.12,.5,2.1,.04,c,[-3.04,1.83,0],null,"s");B.rb(.18,.08,2.2,.03,DARK,[-3.04,2.1,0]);B.bx(.04,.1,.4,INK,[-3.12,1.9,0]);B.bx(2.5,.05,2.1,0x4a4c57,[-1.78,1.64,0]);for(let i=0;i<7;i++)B.bx(2.45,.03,.08,0x5d606d,[-1.78,1.675,-.84+i*.28]);
   // the roll bar and a rope hook
   two(s=>B.tu([[-.62,1.7,s*.95],[-.62,2.3,s*.95],[-.62,2.62,s*.8]],.06,CHROME,null,null,"s"));B.cy(.06,.06,1.62,CHROME,[-.62,2.62,0],[PI/2,0,0],"s",10);two(s=>B.sp(.14,LAMP,[-.52,2.74,s*.4],[.6,1,1],"s"))});return R});
D("bus",(H,o)=>{const g=grp(),c=hex(o.c||0xf5c02a),dk=shade(c,-.28),L=9.5,W=2.8,r=.62,Wh=[],yu=.5;
 part(g,"body",B=>{const ar=r+.1,a=Math.asin((yu-r)/ar),out=[[-4.7,yu,.08],[-4.75,3.2,.4],[-4.3,3.62,.3],[4.1,3.66,.4],[4.62,3.3,.35],[4.75,1.5,.15],[4.72,yu,.1]];[3.05,-2.9].forEach(x=>out.push(["a",x,r,ar,a,PI-a,false]));
  B.pr(out,W,.18,c,null,null,"s");B.bx(L*.92,.5,W*.76,INK,[0,yu+.28,0]);
  two(s=>{const z=s*W/2;B.rb(7.0,.98,.05,.1,INK,[-1.0,2.62,z]);for(let i=0;i<6;i++){B.rb(1.04,.82,.06,.08,GLASS,[-3.94+i*1.16,2.62,z+s*.01],null,"s");B.pr([[0,0],[.2,.62],[.32,.62],[.12,0]],.07,0,GLINT,[-4.2+i*1.16,2.32,z+s*.01],null,"s");B.bx(1.04,.03,.075,STEEL,[-3.94+i*1.16,2.8,z+s*.01])}
   B.bx(8.7,.16,.04,0xf6f3ea,[-.2,1.94,z]);B.bx(8.7,.06,.045,RED,[-.2,1.78,z]);B.bx(8.7,.05,.045,dk,[-.2,1.2,z]);[3.05,-2.9].forEach(x=>B.to(ar,.06,dk,[x,r,z-s*.02],null,PI,"s"));
   B.tu([[4.5,3.3,s*1.2],[4.95,3.25,s*1.45],[4.98,2.75,s*1.5]],.04,INK);B.rb(.1,.56,.26,.05,INK,[4.98,2.6,s*1.5]);
   B.rb(.12,.32,.5,.08,INK,[4.72,1.0,s*.95]);B.rb(.12,.2,.38,.06,LAMP,[4.76,1.02,s*.95],null,"e");B.rb(.1,.1,.2,.04,0xff9a2a,[4.76,.8,s*1.05],null,"e");B.rb(.1,.5,.26,.06,0xff3a30,[-4.74,1.2,s*1.12],null,"e")});
  // the door on our side, the windscreen, the roof air conditioner, bumpers
  B.rb(1.16,2.36,.06,.08,INK,[4.02,1.98,W/2+.0]);two(s=>B.rb(.5,2.16,.06,.06,GLASS,[4.02+s*.27,1.98,W/2+.02],null,"s"));B.pr([[0,0],[.3,.9],[.4,.9],[.1,0]],.07,0,GLINT,[3.6,2.0,W/2+.02],null,"s");two(s=>B.bx(.03,.7,.04,CHROME,[4.02+s*.06,1.9,W/2+.07]));
  B.rb(.1,1.36,W*.86,.12,INK,[4.69,2.5,0],[0,0,.075]);B.rb(.1,1.2,W*.8,.1,GLASS,[4.72,2.48,0],[0,0,.075],"s");B.bx(.12,1.2,.04,INK,[4.725,2.48,0],[0,0,.075]);two(s=>B.bx(.05,.62,.04,INK,[4.8,2.2,s*.5],[.6*s,0,.075]));
  B.rb(2.4,.3,1.9,.12,0xf2f3f5,[-1.4,3.76,0],null,"s");for(let i=0;i<6;i++)B.bx(.06,.05,1.6,0x9aa1ac,[-2.3+i*.36,3.92,0]);B.rb(1.0,.16,1.0,.06,0xe6e8ec,[2.2,3.7,0],null,"s");
  B.rb(.34,.36,W*.98,.12,DARK,[4.66,.62,0]);B.rb(.34,.36,W*.98,.12,DARK,[-4.66,.62,0]);B.rb(.08,1.0,2.0,.1,GLASS,[-4.74,2.7,0],null,"s")});
 decal(g,"to",1.9,.34,(x,w,h)=>{x.fillStyle="#12131a";x.fillRect(0,0,w,h);write(x,"٧ · وسط البلد",w/2,h/2,w*.92,h*.8,"#ffb02a")},[4.74,3.34,0],[0,PI/2,0],{e:1});
 two(s=>decal(g,"name",2.6,.5,(x,w,h)=>write(x,"حافلة المدينة",w/2,h/2,w*.95,h*.9,"#8a1f1f"),[-1.0,1.5,s*(W/2+.03)],[0,s>0?0:PI,0],{a:1}));plate(g,"٥٥٠ ب ا ص",[4.84,.95,0],PI/2);
 [3.05,-2.9].forEach(x=>two(s=>Wh.push(wheel(g,r,.46,[x,r,s*(W/2-.2)],{n:8,rim:0xc4cad2}))));return{g,wheels:Wh,wr:r,c}});
D("truck",(H,o)=>{const g=grp(),c=hex(o.c||0x2f7fb8),dk=shade(c,-.3),r=.62,Wh=[];                                                       // a water tanker
 part(g,"cab",B=>{B.pr([[1.55,.62,.05],[1.55,3.25,.18],[2.1,3.4,.2],[3.35,3.36,.3],[3.86,2.1,.16],[3.95,1.0,.12],[3.9,.62,.06]],2.6,.14,c,null,null,"s");
  B.pr([[1.7,2.12,.06],[1.7,3.05,.1],[3.12,3.05,.14],[3.55,2.12,.06]],2.62,0,GLASS,null,null,"s");B.pr([[2.6,2.2],[2.9,2.95],[3.02,2.95],[2.74,2.2]],2.63,0,GLINT,null,null,"s");B.bx(.1,.95,2.63,c,[2.3,2.6,0],null,"s");
  B.pr([[3.45,2.16],[3.12,3.04],[3.2,3.08],[3.6,2.16]],2.2,0,GLASS,null,null,"s");two(s=>{B.bx(.03,1.3,.03,INK,[2.3,1.4,s*1.3]);B.rb(.28,.07,.08,.02,CHROME,[2.5,1.75,s*1.33],null,"s");B.tu([[3.5,3.0,s*1.2],[3.85,2.95,s*1.5],[3.85,2.3,s*1.5]],.035,INK);B.rb(.1,.56,.26,.05,INK,[3.85,2.55,s*1.5]);
   B.rb(.12,.3,.52,.08,INK,[3.93,1.12,s*.86]);B.rb(.12,.2,.4,.06,LAMP,[3.97,1.13,s*.86],null,"e");B.bx(.6,.1,.3,DARK,[2.6,.62,s*1.2]);B.cy(.05,.05,1.1,CHROME,[1.45,3.0,s*1.1],null,"s",10);B.sp(.09,0xff9a2a,[3.1,3.44,s*.8],null,"e")});
  B.rb(.1,.7,1.3,.06,INK,[3.94,1.5,0]);for(let i=0;i<5;i++)B.bx(.05,.05,1.22,CHROME,[4.0,1.25+i*.13,0],null,"s");B.rb(.36,.34,2.6,.1,0xb9bfc8,[3.86,.72,0],null,"s")});
 const tk=part(g,"tank",B=>{B.bx(7.4,.3,1.5,INK,[-.1,.92,0]);B.cy(1.12,1.12,4.9,0xe9edf1,[-1.15,2.3,0],[0,0,PI/2],"s",26);two(s=>B.sp(1.12,0xe9edf1,[-1.15+s*2.45,2.3,0],[.22,1,1],"s"));[-3.3,-1.9,-.4,1.0].forEach(x=>B.to(1.13,.05,dk,[x,2.3,0],[0,PI/2,0],0,"s"));
  two(s=>{B.bx(4.8,.1,.16,DARK,[-1.15,1.36,s*.92]);B.bx(4.7,.22,.03,0x3aa0d8,[-1.15,2.02,s*1.09]);for(let i=0;i<3;i++)B.bx(.06,.03,.5,STEEL,[-3.7,1.5+i*.4,0])});B.cy(.36,.36,.2,DARK,[-1.15,3.44,0],null,"s",16);B.cy(.3,.3,.06,STEEL,[-1.15,3.56,0],null,"s",16);
  B.cy(.13,.13,.4,STEEL,[-3.8,1.35,0],[0,0,PI/2],"s",10);B.to(.16,.04,RED,[-3.98,1.6,0],[0,PI/2,0],0,"s");B.tu([[-3.6,1.2,.95],[-2.4,.95,1.12],[-1.0,1.05,1.12],[.4,.95,1.12]],.09,0x2f9a5a,null,null,"",24);two(s=>B.rb(.1,.3,.3,.05,0xff3a30,[-3.84,.95,s*.95],null,"e"))});
 two(s=>decal(g,"ماء",1.3,.8,(x,w,h)=>write(x,"ماء",w/2,h/2,w*.96,h*.95,"#1f6fa8"),[-1.15,2.6,s*1.11],[s*-.26,s>0?0:PI,0],{a:1}));plate(g,"٨٠٨ و ي ت",[4.06,.72,0],PI/2);
 [[2.95,1],[2.95,-1],[-1.5,1],[-1.5,-1],[-2.85,1],[-2.85,-1]].forEach(([x,z])=>Wh.push(wheel(g,r,.5,[x,r,z*1.08],{n:8,rim:0xc4cad2})));return{g,wheels:Wh,wr:r,c,tank:tk}});
/* two wheels */
const spoke=(par,r,p,col,n)=>{const q=part(par,"spoked"+r+(col||""),B=>{B.to(r,.065,RUBBER,null,null,0,"");B.to(r-.075,.03,col||CHROME,null,null,0,"s");ring(n||12,(a,i)=>B.cy(.01,.01,r-.1,STEEL,[cos(a)*(r-.08)/2,sin(a)*(r-.08)/2,(i%2?.03:-.03)],[0,0,a-PI/2],"s",4));B.cy(.06,.06,.2,STEEL,null,[PI/2,0,0],"s",10)});q.position.set(p[0],p[1],p[2]||0);return q};
D("bike",(H,o)=>{const g=grp(),c=hex(o.c||RED),Wh=[spoke(g,.62,[-1.1,.7]),spoke(g,.62,[1.1,.7])];
 part(g,"frame",B=>{const bar=(a,b,q,col,v)=>B.tu([a,b],q,col||c,null,null,v||"s",2,8);bar([-1.1,.7,0],[-.12,.72,0],.045);bar([-.12,.72,0],[-.34,1.55,0],.055);bar([-1.1,.7,0],[-.32,1.5,0],.04);bar([-.34,1.5,0],[.8,1.56,0],.055);bar([-.12,.72,0],[.84,1.42,0],.065);
  two(s=>B.tu([[1.1,.7,s*.1],[.96,1.2,s*.1],[.88,1.42,s*.05]],.032,CHROME,null,null,"s"));bar([.9,1.36,0],[.76,1.98,0],.045);
  B.tu([[.6,1.98,-.5],[.78,2.02,-.3],[.8,1.98,0],[.78,2.02,.3],[.6,1.98,.5]],.035,CHROME,null,null,"s",20);two(s=>B.cp(.05,.16,INK,[.56,1.97,s*.48],[0,0,PI/2]));two(s=>B.tu([[.68,1.98,s*.4],[.86,1.88,s*.42]],.014,STEEL,null,null,"s"));B.sp(.07,GOLD,[.78,2.06,.16],[1,.7,1],"s");
  B.cy(.03,.03,.3,STEEL,[-.37,1.66,0],[0,0,.26],"s",8);B.rb(.52,.12,.3,.06,INK,[-.42,1.8,0],[0,0,.05]);B.rb(.24,.1,.36,.05,INK,[-.58,1.82,0]);
  // the chain ring, the chain, the pedals, mudguards, lamp and reflector
  B.to(.17,.03,STEEL,[-.12,.72,.09],null,0,"s");B.cy(.05,.05,.24,DARK,[-.12,.72,0],[PI/2,0,0],"",10);B.cy(.07,.07,.05,DARK,[-1.1,.7,.09],[PI/2,0,0],"",10);two(s=>B.bx(1.0,.025,.02,INK,[-.61,.71+s*(s>0?.15:.08),.09],[0,0,s*.05]));
  two(s=>{B.bx(.05,.3,.04,STEEL,[-.12+s*.06,.72-s*.14,s*.14],[0,0,s*.4],"s");B.rb(.2,.05,.16,.02,INK,[-.12+s*.14,.72-s*.28,s*.24])});two(s=>B.to(.7,.03,c,[s*1.1,.7,0],[0,0,s>0?.4:.5],PI*.72,"s",[1,1,2.4]));
  B.sp(.1,LAMP,[1.02,1.72,0],[.8,1,1],"e");B.bx(.05,.1,.14,0xff3a30,[-1.72,1.12,0],null,"e");B.bx(.05,.4,.03,STEEL,[-.75,.42,-.14],[0,0,.5])});return{g,wheels:Wh,wr:.62,c}});
D("motorbike",(H,o)=>{const g=grp(),c=hex(o.c||0x2456a8),Wh=[wheel(g,.6,.28,[-1.35,.6,0],{n:7}),wheel(g,.6,.24,[1.35,.6,0],{n:7})];
 part(g,"frame",B=>{two(s=>{B.tu([[1.35,.6,s*.2],[1.05,1.25,s*.2],[.88,1.72,s*.16]],.055,CHROME,null,null,"s");B.tu([[-1.35,.6,s*.2],[-.7,.72,s*.2],[-.2,.78,s*.2]],.05,DARK);B.tu([[-1.2,1.3,s*.24],[-1.05,.8,s*.24]],.05,RED,null,null,"s")});
  B.lo([[-.2,.02,.02,.32,0],[-.1,.36,.2,.32,0],[.12,.52,.28,.32,0],[.3,.42,.24,.36,0],[.4,.06,.06,.42,0]],18,c,null,[0,1.4,0],null,"s");two(s=>B.pr([[-.02,1.36],[.1,1.6],[.6,1.6],[.7,1.42]],.03,0,0xf2f3f5,[0,0,s*.27]));B.cy(.07,.07,.05,CHROME,[.32,1.8,0],null,"s",10);
  B.pr([[-1.3,1.5,.08],[-1.36,1.72,.1],[-.6,1.66,.16],[-.12,1.72,.1],[-.08,1.48,.06]],.44,.08,INK);B.pr([[-1.75,1.42,.06],[-1.5,1.66,.1],[-1.0,1.52],[-1.2,1.3]],.3,.05,c,null,null,"s");
  B.rb(.62,.5,.36,.1,DARK,[.06,.82,0]);for(let i=0;i<5;i++)B.rb(.42,.04,.46,.02,0x9aa1ac,[.2,.98+i*.075,0],[0,0,-.3],"s");B.cy(.18,.18,.5,0x9aa1ac,[-.1,.74,0],[PI/2,0,0],"s",14);
  B.tu([[.34,1.0,.24],[.62,.7,.28],[.2,.42,.3],[-.7,.45,.34]],.065,CHROME,null,null,"s",18);B.cy(.11,.09,.9,CHROME,[-1.15,.52,.36],[0,0,PI/2+.08],"s",12);
  B.tu([[.7,2.02,-.55],[.86,2.0,-.3],[.9,1.82,0],[.86,2.0,.3],[.7,2.02,.55]],.035,CHROME,null,null,"s",18);two(s=>{B.cp(.055,.18,INK,[.66,2.02,s*.52],[0,0,PI/2]);B.tu([[.8,2.0,s*.36],[.86,2.24,s*.42]],.016,INK);B.cy(.1,.1,.03,INK,[.86,2.32,s*.44],[0,0,PI/2],"",10)});
  B.sp(.2,INK,[1.08,1.66,0],[.8,1,1]);B.sp(.16,LAMP,[1.16,1.66,0],[.7,1,1],"e");B.rb(.1,.2,.3,.04,GLASS,[1.02,1.98,0],[0,0,-.5],"s");B.to(.72,.04,c,[1.35,.6,0],[0,0,.7],PI*.55,"s",[1,1,3]);B.rb(.08,.1,.22,.03,0xff3a30,[-1.76,1.46,0],null,"e");B.bx(.04,.5,.04,STEEL,[-.4,.3,-.25],[.3,0,.3])});return{g,wheels:Wh,wr:.6,c}});
D("cart",(H,o)=>{const g=grp(),c=0xbfc7d0,Wh=[];part(g,"basket",B=>{const X=[-.95,.95],P=(x,y,z)=>[x*(.86+.14*(y-1)),y,z*(.84+.16*(y-1))],bar=(a,b,q,col)=>B.tu([P(...a),P(...b)],q||.018,col||c,null,null,"s",1,5);
  for(let i=0;i<=9;i++){const x=-.95+i*1.9/9;two(s=>bar([x,1,s*.6],[x,2.05,s*.6]));bar([x,1,-.6],[x,1,.6])}for(let i=0;i<=6;i++){const z=-.6+i*.2;X.forEach(x=>bar([x,1,z],[x,2.05,z]))}
  [1,1.35,1.7].forEach(y=>{two(s=>bar([-.95,y,s*.6],[.95,y,s*.6]));X.forEach(x=>bar([x,y,-.6],[x,y,.6]))});two(s=>bar([-.95,2.05,s*.6],[.95,2.05,s*.6],.045));bar([.95,2.05,-.6],[.95,2.05,.6],.045);bar([-.95,2.05,-.6],[-.95,2.05,.6],.045);
  // the handle with its red grip, the frame, the tray below, the little seat
  two(s=>{B.tu([[-.92,2.05,s*.58],[-1.18,2.16,s*.58],[-1.26,2.22,s*.56]],.04,c,null,null,"s");B.tu([[-.85,1.0,s*.5],[-.95,.6,s*.5],[-.86,.3,s*.5],[.8,.3,s*.42],[.86,.18,s*.42]],.04,c,null,null,"s",18)});B.cy(.06,.06,1.14,RED,[-1.26,2.22,0],[PI/2,0,0],"s",12);two(s=>B.cy(.065,.065,.1,INK,[-1.26,2.22,s*.5],[PI/2,0,0],"",12));
  for(let i=0;i<5;i++)B.bx(1.6,.03,.03,c,[0,.34,-.36+i*.18],null,"s");B.rb(.4,.05,.9,.02,0x2f7fb8,[-.62,1.62,0],[0,0,-.1],"s");B.rb(.05,.44,.9,.02,0x2f7fb8,[-.42,1.82,0],[0,0,-.12],"s")});
 decal(g,"ad",.8,.3,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);x.strokeStyle="#d3262b";x.lineWidth=5;x.strokeRect(2,2,w-4,h-4);write(x,"تخفيضات",w/2,h/2,w*.85,h*.7,"#d3262b")},[1.0,1.55,0],[0,PI/2,0]);
 [[.78,.42],[.78,-.42],[-.84,.5],[-.84,-.5]].forEach(([x,z])=>{const q=part(g,"castor",B=>{B.cy(.14,.14,.08,RUBBER,null,[PI/2,0,0],"",14);B.cy(.07,.07,.1,STEEL,null,[PI/2,0,0],"s",10)});q.position.set(x,.14,z);Wh.push(q)});return{g,wheels:Wh,c}});
/* ---------------- the street ---------------- */
D("traffic_light",(H,o)=>{const g=grp(),C=[0xff2f2f,0xffb52a,0x35e07a];
 part(g,"post",B=>{B.cy(.3,.34,.14,0x6d727c,[0,.07,0],null,"",12);B.cy(.1,.13,4.3,0x4d525e,[0,2.2,0],null,"s",12);for(let i=0;i<5;i++)B.cy(.135,.135,.17,i%2?0x24252d:0xf5c518,[0,.4+i*.17,0],null,"",12);
  B.rb(.3,.46,.24,.05,0xf5c518,[0,1.62,.12]);B.cy(.075,.075,.08,0xd8dde4,[0,1.66,.26],[PI/2,0,0],"s",12);B.bx(.16,.05,.02,0x24252d,[0,1.5,.25]);
  B.rb(.98,2.16,.1,.1,0xf3f4f6,[0,4.9,-.1]);B.rb(.86,2.04,.12,.08,0x2b2d36,[0,4.9,-.07]);B.rb(.66,1.86,.44,.1,0x363844,[0,4.9,.06]);
  C.forEach((c,i)=>{const y=5.5-i*.6;B.to(.23,.035,0x1f2027,[0,y,.29]);B.add(MD3.H.GEO.cyl(.25,.25,.3,14,true,-PI*.62+PI/2+PI/2,PI*1.24),0x2b2d36,[0,y,.42],[PI/2,0,0],null,"d")});B.cy(.05,.05,.2,0x4d525e,[0,4.0,0],null,"s")});
 const L=C.map((c,i)=>lit(g,"lamp"+i,B=>{B.sp(.205,c,[0,5.5-i*.6,.27],[1,1,.45],"e");B.sp(.07,0xffffff,[-.06,5.56-i*.6,.35],[1,1,.4],"e")},B=>B.sp(.205,shade(c,-.62),[0,5.5-i*.6,.27],[1,1,.45],"s")));
 return{g,c:0x363844,elec:1,power:on=>{},tick:(t,st)=>{const k=st==="off"||st==="broken"?-1:st==="spinning"||st==="shaking"||st==="jammed"?Math.floor(t*8)%3:Math.floor(t/2.5)%3;L.forEach((l,i)=>l(i===k))}}});
D("lamp_post",(H,o)=>{const g=grp();part(g,"post",B=>{B.cy(.34,.4,.16,0x6d727c,[0,.08,0],null,"",12);B.la([[.24,0],[.26,.1],[.17,.5],[.14,.8],[.17,.86],[.13,.95],[.1,5.5],[.13,5.6],[.09,5.7]],0x3f4553,[0,.14,0],"s",12);[1.6,3.4].forEach(y=>B.to(.125,.03,0x59606f,[0,y,0],[PI/2,0,0],0,"s"));B.bx(.2,.34,.02,0x59606f,[0,1.0,.145]);
   B.tu([[0,5.6,0],[.1,5.95,0],[.45,6.12,0],[.85,6.05,0]],.055,0x3f4553,null,null,"s",14);B.pr([[-.1,-.02],[-.02,.16,.06],[.55,.12,.08],[.68,-.02]],.42,.05,0x3f4553,[.78,5.86,0],null,"s")});
  const l=lit(g,"lens",B=>B.rb(.56,.07,.32,.03,0xfff1b8,[1.06,5.8,0],null,"e"),B=>B.rb(.56,.07,.32,.03,0x9aa1ab,[1.06,5.8,0],null,"s"));l(1);return{g,c:0x3f4553,power:l}});
D("sign",(H,o)=>{const g=grp(),c=hex(o.c||RED);part(g,"post",B=>{B.cy(.22,.26,.1,0x6d727c,[0,.05,0],null,"",10);B.cy(.06,.06,3.7,0xa4abb5,[0,1.9,-.06],null,"s",10);B.cy(.075,.075,.05,0x6d727c,[0,3.76,-.06],null,"s",10);B.cy(.74,.74,.05,0x8a919c,[0,3.3,-.01],[PI/2,PI/8,0],"s",8);[2.95,3.65].forEach(y=>B.bx(.2,.08,.06,0x6d727c,[0,y,-.06],null,"s"))});
 decal(g,"stop",1.5,1.5,(x,w,h)=>{const oct=(q,f)=>{x.fillStyle=f;x.beginPath();ring(8,a=>x.lineTo(w/2+cos(a)*q,h/2+sin(a)*q),PI/8);x.fill()};oct(w*.5,"#fff");oct(w*.46,"#"+c.toString(16).padStart(6,"0"));write(x,"قف",w/2,h*.47,w*.62,h*.62,"#fff")},[0,3.3,.03],null,{a:1});return{g,c}});
D("cone",(H,o)=>{const g=grp();part(g,"cone",B=>{B.rb(.92,.1,.92,.04,0x33343d,[0,.05,0]);B.rb(.84,.05,.84,.02,0xe2571a,[0,.11,0]);B.la([[.38,0],[.34,.05],[.31,.14]],0xff6a1e,[0,.12,0],"s",18);const q=(y0,y1,c)=>B.la([[.31-y0*.235,y0],[.31-y1*.235,y1]],c,[0,.25,0],"s",18);q(0,.18,0xff6a1e);q(.18,.4,0xf8f8f4);q(.4,.56,0xff6a1e);q(.56,.74,0xf8f8f4);q(.74,1.02,0xff6a1e);B.to(.06,.022,0xe2571a,[0,1.27,0],[PI/2,0,0],0,"s");B.cy(.055,.055,.02,0x7a2a08,[0,1.26,0],null,"",10)});return{g,c:0xff6a1e}});
D("manhole",(H,o)=>{const g=grp();part(g,"rim",B=>{B.la([[.86,.0],[.9,.05],[1.04,.045],[1.1,0]],0x9a958c,null,"",28);ring(10,a=>B.bx(.1,.02,.16,0x6f6b64,[cos(a)*.98,.045,sin(a)*.98],[0,-a,0]))});
 const hole=part(g,"hole",B=>{B.cy(.86,.86,.012,0x0b0b16,[0,.008,0],null,"",26);B.cy(.6,.6,.013,0x04040a,[0,.0085,-.08],null,"",22);for(let i=0;i<3;i++)B.bx(.5-.08*i,.014,.06,0x7a808c,[0,.012,-.62+i*.17],null,"s")});hole.visible=false;
 const cv=part(g,"cover",B=>{B.cy(.87,.89,.055,0x6a707c,[0,.05,0],null,"s",28);B.to(.76,.022,0x474c57,[0,.078,0],[PI/2,0,0]);for(let i=0;i<7;i++)for(let j=0;j<7;j++){const x=(i-3)*.19,z=(j-3)*.19;if(Math.hypot(x,z)<.62&&Math.hypot(x,z)>.26)B.bx(.1,.018,.045,0x8c94a1,[x,.084,z],[0,(i+j)%2?PI/4:-PI/4,0],"s")}two(s=>B.bx(.16,.02,.07,0x23242c,[s*.66,.08,0]))});
 decal(cv,"mark",.46,.34,(x,w,h)=>{x.fillStyle="#6a707c";x.fillRect(0,0,w,h);write(x,"صرف",w/2,h/2,w*.95,h*.9,"#c9d0da")},[0,.082,0],[-PI/2,0,0]);
 return{g,c:0x6a707c,h:.1,open:k=>{cv.position.x=k*1.35;cv.position.y=k?.03:0;cv.rotation.y=k*.7;hole.visible=k>0}}});
D("bus_stop",(H,o)=>{const g=grp(),c=hex(o.c||0x2f6fd8);part(g,"shelter",B=>{two(s=>{[-.66,.56].forEach(z=>B.rb(.12,3.5,.12,.03,0x4d525e,[s*1.95,1.75,z],null,"s"));B.rb(.3,.08,1.5,.03,0x6d727c,[s*1.95,.04,-.05]);B.bx(.05,2.3,1.0,0xbfe6ff,[s*1.95,1.95,-.08],null,"g")});
   B.pr([[-.9,0,.04],[-.9,.18,.06],[.86,.34,.1],[.98,.1,.05]],4.4,.04,c,[0,3.5,0],[0,-PI/2,0],"s");B.rb(4.2,.06,1.5,.02,0xf3f5f8,[0,3.5,-.02]);B.bx(3.8,2.3,.05,0xbfe6ff,[0,1.95,-.68],null,"g");[.8,3.1].forEach(y=>B.bx(3.9,.08,.1,0x4d525e,[0,y,-.68],null,"s"));[-.65,.65].forEach(x=>B.bx(.06,2.3,.09,0x4d525e,[x,1.95,-.68],null,"s"));
   for(let i=0;i<4;i++)B.rb(2.5,.07,.13,.03,0xb87a42,[-.55,1.02,-.5+i*.16]);for(let i=0;i<2;i++)B.rb(2.5,.13,.06,.03,0xb87a42,[-.55,1.42+i*.2,-.58]);[-1.6,.5].forEach(x=>{B.bx(.08,1.0,.08,0x4d525e,[x,.5,-.28],null,"s");B.bx(.08,.06,.6,0x4d525e,[x,.96,-.26],null,"s")});B.rb(1.16,2.0,.14,.05,0x2b2d36,[1.28,1.85,-.56],null,"s")});
  decal(g,"ad",1.02,1.8,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,"#ff8a3d");q.addColorStop(1,"#d3265f");x.fillStyle=q;x.fillRect(0,0,w,h);x.fillStyle="#ffd98a";x.beginPath();x.arc(w/2,h*.5,w*.3,0,7);x.fill();x.fillStyle="#7a3b12";x.fillRect(w*.36,h*.36,w*.28,h*.26);x.fillStyle="#fff";x.fillRect(w*.36,h*.33,w*.28,h*.05);write(x,"كرك",w/2,h*.16,w*.8,h*.2,"#fff",{o:"#7a1040"});write(x,"بريالين",w/2,h*.84,w*.8,h*.14,"#ffe9a8",{o:"#7a1040"})},[1.28,1.86,-.48],null,{e:1});
  decal(g,"name",1.5,.36,(x,w,h)=>{x.fillStyle="#fff";x.fillRect(0,0,w,h);write(x,"موقف الحافلات",w/2,h/2,w*.9,h*.8,"#1c4fa8")},[-.9,3.72,.98],[-.08,0,0]);return{g,c}});
/* ---------------- the desert, plants ---------------- */
/* beit al-sha'ar: black goat hair with white stripes, open to us, a red wall inside, cushions, a lantern, ropes on pegs */
D("tent",(H,o)=>{const g=grp(),c=hex(o.c||0x35302f),lite=mixC(c,0xf3e6c8,.86),body=grp(g),R=[[-3.05,1.5],[-2.0,2.72],[-1.0,3.0],[0,3.42],[1.0,3.0],[2.0,2.72],[3.05,1.5]];
 part(body,"cloth",B=>{// the roof hangs between its poles: strips from front to back, a white stripe every third one
   for(let i=0;i<R.length-1;i++){const [x0,y0]=R[i],[x1,y1]=R[i+1],n=5;for(let k=0;k<n;k++){const u0=k/n,u1=(k+1)/n,sg=u=>-.14*sin(PI*u),ax=x0+(x1-x0)*u0,ay=y0+(y1-y0)*u0+sg(u0),bx=x0+(x1-x0)*u1,by=y0+(y1-y0)*u1+sg(u1),l=Math.hypot(bx-ax,by-ay)+.03;B.bx(l,.07,3.5,(i*n+k)%6===2?lite:(i*n+k)%2?c:shade(c,.1),[(ax+bx)/2,(ay+by)/2,-.05],[0,0,Math.atan2(by-ay,bx-ax)])}}
   B.pr([[-3.0,0],[-3.0,1.5],[-2.0,2.6],[-1,2.88],[0,3.3],[1,2.88],[2,2.6],[3,1.5],[3,0]],.08,0,0x8e2020,[0,0,-1.72]);for(let i=0;i<4;i++)B.bx(5.9-(i>2?.7:0),.14,.03,[0xf0e6d2,0x24201f,0xd8a13a,0x24201f][i],[0,.5+i*.52,-1.66]);
   for(let i=0;i<15;i++)B.bx(.26,.26,.035,i%2?0xf0e6d2:0xd8a13a,[-2.7+i*.386,1.28,-1.65],[0,0,PI/4]);
   two(s=>{B.bx(.07,1.5,3.4,shade(c,.06),[s*3.03,.75,-.05]);B.bx(.09,.3,3.4,lite,[s*3.03,1.05,-.05]);B.bx(.09,.1,3.4,0x8e2020,[s*3.03,.62,-.05])});
   B.bx(5.9,.04,3.2,0x7a1a22,[0,.02,-.1]);for(let i=0;i<4;i++)B.bx(5.7,.045,.1,i%2?0xe0b45a:0x1f2f5a,[0,.022,-1.3+i*.85]);
   // majlis inside: cushions with a white band along the back, a little table with cups
   [-2.1,-.7,.7,2.1].forEach((x,i)=>{B.rb(1.3,.3,.8,.12,i%2?0x24324f:0x9c2a2a,[x,.2,-1.2]);B.rb(1.2,.62,.26,.11,i%2?0x24324f:0x9c2a2a,[x,.62,-1.5]);B.rb(.2,.64,.28,.06,0xf0e6d2,[x,.62,-1.49])});B.cy(.42,.42,.06,0xd9a834,[.1,.3,-.25],null,"s",18);B.cy(.1,.16,.28,0xb98a2a,[.1,.16,-.25],null,"s",10);[0,1,2].forEach(i=>B.cy(.06,.04,.1,0xfaf6ec,[-.1+i*.2,.38,-.2+(i%2)*.12],null,"s",8))});
 part(body,"poles",B=>{[-2,0,2].forEach(x=>{const h=x?2.74:3.5;B.cy(.065,.075,h,0xa9743e,[x,h/2,1.66],null,"",8);B.sp(.1,0xd9a834,[x,h+.04,1.66],null,"s");for(let i=0;i<3;i++)B.cy(.08,.08,.06,0x8e2020,[x,1.2+i*.1,1.66],null,"",8)});B.sp(.16,0xffd98a,[0,2.5,.1],[1,1.25,1],"e");B.cy(.1,.1,.05,INK,[0,2.72,.1],null,"",8);B.cy(.012,.012,.55,INK,[0,3.0,.1],null,"",4)});
 // the fringe along the front: it swings in the wind
 const V=[];for(let i=0;i<6;i++){const a=R[i],b=R[i+1],mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2-.1,q=part(body,"fringe"+i,B=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);B.bx(l,.3,.03,0x8e2020,[0,-.15,0]);B.bx(l,.07,.035,0xf0e6d2,[0,-.12,0]);for(let k=0;k<7;k++)B.cn(.07,.16,k%2?0xf0e6d2:0xd8a13a,[(k-3)/7*l,-.37,0],[PI,0,0],"",5)},[mx,my,1.72],[0,0,Math.atan2(b[1]-a[1],b[0]-a[0])]);q.rotation.order="ZXY";V.push(q)}
 part(g,"ropes",B=>two(s=>[1.55,-1.6].forEach(z=>{B.tu([[s*3.02,1.46,z],[s*4.1,.12,z+(z>0?.3:-.1)]],.022,0xe2d3ac,null,null,"",2,5);B.cy(.05,.03,.4,0x7a4a26,[s*4.12,.14,z+(z>0?.3:-.1)],[0,0,-s*.35],"",6)})));
 return{g,c,tick:(t,st)=>{const w=st==="shaking"||st==="flying"||st==="moving"?1:0;body.scale.y=1+w*sin(t*9)*.04;V.forEach((q,i)=>{q.rotation.x=(w?.55:.12)*sin(t*(w?11:2.2)+i*1.1)+(w?.3:0)})}}});
D("fire_pit",(H,o)=>{const g=grp();part(g,"pit",B=>{B.cy(.82,.9,.05,0x6b625c,[0,.025,0],null,"",18);B.cy(.6,.66,.07,0x413b3a,[0,.035,0],null,"",16);ring(11,(a,i)=>B.lu(i+1,.2,mixC(0x8d8379,0x5f5852,rnd(i*7)),[cos(a)*.86,.15,sin(a)*.72],[.24+rnd(i)*.08,.2+rnd(i+4)*.07,.22],[0,a,0]));
   ring(6,(a,i)=>{B.cy(.075,.1,1.02,i%2?0x7a4a26:0x5f3a20,[cos(a)*.3,.3,sin(a)*.26],[0,-a,.95,"YXZ"],"",7);B.cy(.08,.08,.2,0x2a2220,[cos(a)*.1,.5,sin(a)*.09],[0,-a,.95,"YXZ"],"",7)});B.cy(.09,.09,1.25,0x6b4424,[.75,.12,.62],[PI/2-.1,0,.9],"",7);B.cy(.075,.075,.02,0xe0b27a,[1.17,.18,.27],[PI/2-.1,0,.9],"",7)});
  const l=lit(g,"embers",B=>{B.sp(.42,0xff6a1a,[0,.08,0],[1,.32,.9],"e");ring(8,(a,i)=>B.lu(i,.25,i%2?0xffb52a:0xff4a1a,[cos(a)*.32,.14,sin(a)*.28],.09,null,"e"))},B=>{B.sp(.42,0x2d2726,[0,.08,0],[1,.32,.9]);ring(8,(a,i)=>B.lu(i,.25,i%2?0x55504e:0x3b3534,[cos(a)*.32,.14,sin(a)*.28],.09))});
  return{g,c:0x5a3418,h:.6,top:.4,fireIdle:1,power:l}});
D("firewood",(H,o)=>{const g=grp();part(g,"pile",B=>{[[-.48,.16],[-.16,.15],[.16,.16],[.48,.15],[-.32,.43],[0,.42],[.32,.43],[-.16,.69],[.15,.69]].forEach(([x,y],i)=>{const r=.145+rnd(i)*.02,l=1.5+rnd(i+3)*.25,z=(rnd(i+9)-.5)*.14;B.cy(r,r*1.06,l,mixC(0x8a5a30,0x5f3a1f,rnd(i*3)),[x,y,z],[PI/2,0,0],"",9);two(s=>{B.cy(r*.88,r*.88,.02,0xe7bd86,[x,y,z+s*l/2],[PI/2,0,0],"",9);B.to(r*.5,.014,0xb98550,[x,y,z+s*(l/2+.008)]);B.cy(r*.18,r*.18,.03,0xb98550,[x,y,z+s*l/2],[PI/2,0,0],"",6)});B.bx(.03,.02,l*.7,0x4a2c17,[x+r*.3,y+r*.93,z])});
   [-.42,.42].forEach(z=>B.tu([[-.66,.14,z],[-.5,.5,z],[-.2,.86,z],[.2,.86,z],[.5,.5,z],[.66,.14,z],[.5,.02,z],[-.5,.02,z],[-.66,.14,z]],.028,0xe2d3ac,null,null,"",28,5))});return{g,c:0x6b4424}});
D("tree",(H,o)=>{const g=grp(),c=hex(o.c||0x5a9a40),hi=mixC(c,0xd8ee7a,.42),lo=mixC(c,0x1f3a5a,.45);part(g,"trunk",B=>{B.lo([[0,.46,.44,0,0],[.18,.33,.32,0,0],[.7,.25,.25,.03,0],[1.6,.21,.21,-.03,0],[2.5,.17,.17,.04,0]],10,(x,y)=>mixC(0x7a4e2c,0x9a6a40,Math.sin(y*9+x*14)*.5+.5),{fold:(a)=>.06*sin(a*5)});ring(5,(a,i)=>B.cy(.05,.13,.5,0x7a4e2c,[cos(a)*.42,.08,sin(a)*.42],[0,-a,1.25,"YXZ"],"",6));[[.7,2.75,.1,-.75],[-.7,2.75,-.1,.75],[.1,3.0,-.2,0]].forEach(q=>B.cy(.06,.12,1.3,0x7a4e2c,[q[0]*.6,q[1]-.35,q[2]],[0,0,q[3]],"",7))});
  const tp=part(g,"leaves",B=>{const L=[[0,3.55,0,1.15],[.95,3.0,.2,.85],[-.95,3.1,-.1,.9],[.45,3.35,.75,.75],[-.5,3.45,.7,.72],[.1,4.15,-.05,.75],[.75,3.75,-.3,.7],[-.7,3.85,-.3,.68]];L.forEach((q,i)=>B.lu(i*3+1,.16,(x,y,z)=>mixC(y>q[1]+q[3]*.2?hi:c,lo,Math.max(0,Math.min(1,(q[1]-y)/q[3]*.9+.1))),[q[0],q[1]-2.6,q[2]],[q[3],q[3]*.84,q[3]*.92],[0,i,0],"",0));[[.5,3.3,1.42],[-.75,3.2,1.2],[1.2,3.3,.95],[-1.3,3.45,.7],[.1,3.9,1.0],[.9,2.7,.98]].forEach(q=>B.sp(.1,0xff9a2a,[q[0],q[1]-2.6,q[2]],null,"s"))},[0,2.6,0]);
  return{g,c,h:4.9,tick:(t,st)=>{const w=st==="shaking"||st==="moving"?1:0;tp.rotation.z=sin(t*(w?7:1.1))*(w?.09:.018);tp.rotation.x=cos(t*(w?6:.9))*(w?.06:.012)}}});
D("palm",(H,o)=>{const g=grp();part(g,"trunk",B=>{for(let i=0;i<15;i++){const y=.1+i*.36,x=.25*Math.pow(i/14,2);B.cy(.27-i*.006,.2-i*.004,.38,i%2?0x9a7448:0x86623a,[x,y+.1,0],[0,i*.4,0],"",9);ring(6,a=>B.cn(.075,.2,0x6d4d2b,[x+cos(a)*(.25-i*.006),y+.24,sin(a)*(.25-i*.006)],[sin(a)*.5,0,-cos(a)*.5],"",4),i*.52)}B.lu(5,.12,0x7d6a3a,[.27,5.42,0],[.3,.34,.3])});
  const top=part(g,"crown",B=>{const N=13;ring(N,(a,i)=>{const up=i%3===0?.9:i%3===1?.5:.15,L=2.3-(i%2)*.2,P=u=>[u*L*cos(.0)*(1-.12*u*u),.12+up*sin(u*1.7)*.75-1.05*u*u*(1.15-up*.4),0],ca=cos(a),sa=sin(a),W=(q,z)=>[q[0]*ca-z*sa,q[1],q[0]*sa+z*ca],pts=[0,.25,.5,.75,1].map(u=>W(P(u),0));B.tu(pts,.03,0x9bb04a,null,null,"",8,4);
    for(let k=1;k<12;k++){const u=k/12,p=P(u),q=P(Math.min(1,u+.05)),sl=Math.atan2(q[1]-p[1],q[0]-p[0]),len=.55*sin(PI*(.18+u*.72));two(s=>{const e=W([p[0]+len*.45,p[1]-.05+.02*k%3,0],s*len*.42);B.bx(len,.02,.085,k%2?0x4f8f35:0x3c7a30,e,[0,-a-s*.72,sl*.7-.12,"YZX"])})}});
   [0,1,2,3].forEach(i=>{const a=i*PI/2+.5,x=cos(a)*.42,z=sin(a)*.42;B.tu([[x*.3,.1,z*.3],[x,.05,z],[x*1.15,-.35,z*1.15]],.03,0xe0a53a,null,null,"",6,4);for(let k=0;k<9;k++)B.sp(.07,k%2?0xc8641a:0xa8480f,[x*1.15+(rnd(i*9+k)-.5)*.24,-.42-k*.05,z*1.15+(rnd(i*7+k*3)-.5)*.24],[1,1.4,1],"s")})},[.25,5.5,0]);
  return{g,c:0x3f7a2a,h:6.2,tick:(t,st)=>{const w=st==="shaking"||st==="moving";top.rotation.z=sin(t*(w?6:1.2))*(w?.15:.04);top.rotation.x=cos(t*(w?5:.9))*(w?.1:.02)}}});
D("bush",(H,o)=>{const g=grp(),c=hex(o.c||0x6f9a3c),hi=mixC(c,0xdcee86,.4),lo=mixC(c,0x243a50,.45);const b=part(g,"bush",B=>{[[-.7,.42,.05,.48],[0,.56,-.1,.6],[.68,.44,.02,.5],[-.32,.36,.34,.42],[.34,.38,.36,.44]].forEach((q,i)=>B.lu(i*5+2,.2,(x,y)=>y>q[1]+q[3]*.25?hi:mixC(lo,c,Math.max(0,Math.min(1,y/.5))),[q[0],q[1],q[2]],[q[3],q[3]*.86,q[3]*.9],[0,i,0]));for(let i=0;i<9;i++){const x=(rnd(i*3)-.5)*1.7,z=.35+rnd(i)*.38;B.sp(.065,i%2?0xff8ac0:0xfff0b0,[x,.45+rnd(i+5)*.45-Math.abs(x)*.12,z],null,"s")}});return{g,c,tick:(t,st)=>{b.rotation.z=sin(t*(st==="shaking"?14:1.6))*(st==="shaking"?.05:.012)}}});
D("rock",(H,o)=>{const g=grp(),c=hex(o.c||0x9a8b78);part(g,"rock",B=>{const f=(x,y,z)=>y>.92?mixC(c,0xfff0d2,.35):Math.sin(y*11+x*1.4)>.72?shade(c,-.2):y<.3?shade(c,-.16):c;B.lu(3,.16,f,[0,.56,0],[1.12,.72,.86],[0,.4,.08]);B.lu(8,.18,f,[.82,.26,.34],[.42,.34,.36],[0,1,0]);B.lu(11,.2,f,[-.86,.18,.4],[.3,.24,.26]);for(let i=0;i<4;i++)B.lu(i+20,.2,shade(c,-.08),[-.3+i*.42,.07,.86-(i%2)*.1],[.1,.08,.09]);for(let i=0;i<6;i++)B.cn(.03,.34,0x8fae4a,[-.98+i*.05,.2,.62+(i%2)*.05],[.2,0,.35-i*.14],"",4)});return{g,c}});
D("dune",(H,o)=>{const g=grp();part(g,"dune",B=>{{const f=BK3.duneC(3,0xf0c988,0xc58a4c);B.add(BK3.dune(3),(x,y,z)=>f(x/3.2,y/1.5,z/2),null,null,[3.2,1.5,2],"d")};[[-1.5,.62,1.0],[-.6,.5,1.35],[1.7,.2,1.1]].forEach((q,i)=>{for(let k=0;k<6;k++){const a=k*1.05+i;B.lf(.3+.08*(k%3),.05,-.4,k%2?0x9a9a4a:0xb5a85a,[q[0],q[1]-.12,q[2]],[0,a,1.05])}})});return{g,c:0xe2bf86}});
D("puddle",(H,o)=>{const g=grp(),c=hex(o.c||0x3a8fd8),q=part(g,"puddle",B=>{const P=[];ring(14,(a,i)=>{const r=1.42+.2*sin(i*2.3)+.12*sin(i*5.1);P.push([cos(a)*r,sin(a)*r*.62,.3])});B.pr(P,.03,0,c,[0,.02,0],[-PI/2,0,0],"w");const S=P.map(q=>[q[0]*1.06,q[1]*1.08,.3]);B.pr(S,.012,0,shade(c,-.3),[0,.006,0],[-PI/2,0,0],"w");[[-.5,-.3,.7,.05],[.35,.2,.5,.04],[-.1,.4,.34,.03]].forEach(k=>B.cp(k[3],k[2],mixC(c,0xffffff,.7),[k[0],.036,k[1]],[0,0,PI/2],"s"));[[.75,-.32,.1],[.95,-.2,.06],[-.9,.34,.08]].forEach(k=>B.to(k[2],.015,mixC(c,0xffffff,.7),[k[0],.036,k[1]],[PI/2,0,0],0,"s",[1,1,.4]))});q.traverse(m=>{m.castShadow=false});return{g,c,h:.05,top:.05}});
D("cloud",(H,o)=>{const g=grp(),c=hex(o.c||0xf2f4f8),lo=mixC(c,0x6f7fb8,.42);const b=part(g,"cloud",B=>{[[0,.1,0,1.05],[1.0,-.16,.05,.8],[-1.0,-.14,0,.85],[.45,.5,-.1,.78],[-.5,.42,.05,.74],[1.65,-.36,0,.48],[-1.7,-.34,.05,.5],[.1,-.2,.5,.8]].forEach((q,i)=>B.lu(i+2,.05,(x,y)=>mixC(lo,c,Math.max(0,Math.min(1,(y-5.0)/.8))),[q[0],5.6+q[1],q[2]],[q[3],q[3]*.8,q[3]*.8],null,"",1))});return{g,c,h:6.7,top:6.4,tick:t=>{b.position.x=sin(t*.6)*.08}}});
D("tire",(H,o)=>{const g=grp(),w=wheel(g,.7,.5,[0,.7,0],{off:1,n:6});w.rotation.y=PI/2;return{g,c:RUBBER,wheels:[w]}});
Object.assign(BK3,{wheel,plate,car,ring});   // (the vehicles of cast3d.js are built with the same parts)
})();
