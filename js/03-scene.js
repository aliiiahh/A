"use strict";
/* ===== SCENE LAYERS: a rich background is painted ONCE per scenario (sky/walls, environment, floor, decor, vignette) and cached; lights/characters/particles are drawn live on top ===== */
const BGC={};
const hx=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mixc=(a,b,f)=>"rgb("+a.map((v,i)=>Math.round(v+(b[i]-v)*f)).join()+")";
function envOf(sc){if(sc.env!=null)return sc.env;let e=sc.dec!=null?sc.dec:D.sc.indexOf(sc);const s=(sc.t||"")+" "+(sc.s||"");
 if(sc.cat==="ai"||e<0)e=/مطبخ|عزيم|قهو|بيت|جدة|غسال|ثلاج|فرن/.test(s)?7:/كشت|مقلط|رمل|صحرا|رحلة|خيم|شوا/.test(s)?6:/مول|سوق|محل|معرض/.test(s)?4:/دوام|شغل|مكتب|اجتماع|مقابلة|مدير|شركة/.test(s)?1:/سيار|شارع|طريق|مدرس|باص|مواقف|زحمة/.test(s)?0:/حفل|عرس|زواج|فرح|تخرج|عيد/.test(s)?3:/مجلس|ضيوف|دلة/.test(s)?2:(sc.k||0);
 return sc.env=((e%8)+8)%8}
function bgRich(sc){const cv=document.createElement("canvas");cv.width=W;cv.height=H;const x=cv.getContext("2d"),A=hx(sc.bg[0]),Z=hx(sc.bg[1]),e=envOf(sc),HY=322;
 let sd=7;for(const ch of (sc.t||"x"))sd=(sd*31+ch.charCodeAt(0))>>>0;const rnd=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
 const R=(px,py,w,h,f)=>{x.fillStyle=f;x.fillRect(px,py,w,h)},C=(px,py,r,f)=>{x.fillStyle=f;x.beginPath();x.arc(px,py,r,0,6.2832);x.fill()},
  RR=(px,py,w,h,r,f,s)=>{x.fillStyle=f;x.beginPath();if(x.roundRect)x.roundRect(px,py,w,h,r);else x.rect(px,py,w,h);x.fill();if(s){x.strokeStyle=s;x.lineWidth=3;x.stroke()}},
  L=(a,b,c2,d,col,w)=>{x.strokeStyle=col;x.lineWidth=w||2;x.beginPath();x.moveTo(a,b);x.lineTo(c2,d);x.stroke()};
 const lin=(y0,y1,c0,c1)=>{const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
 // 1) sky / wall from the scenario colours
 R(0,0,W,HY,lin(0,HY,mixc(A,[0,0,0],.3),mixc(Z,[255,255,255],.06)));
 // 2) environment
 if(e===0){for(let l=0;l<2;l++)for(let i=0;i<11;i++){const w=54+rnd()*46,h=(l?70:110)+rnd()*110,px=i*76-20+l*30,f=l?.5:.35;R(px,HY-h,w,h,mixc(Z,[0,0,0],f));
   for(let wy=HY-h+10;wy<HY-14;wy+=18)for(let wx=px+8;wx<px+w-10;wx+=15)if(rnd()<.45)R(wx,wy,8,10,rnd()<.8?"rgba(255,226,150,.85)":"rgba(160,210,255,.7)")}
  [110,470,730].forEach(p=>{R(p,HY-170,6,170,"#20202a");C(p+3,HY-172,12,"#ffe9a8");const g=x.createRadialGradient(p+3,HY-172,2,p+3,HY-172,70);g.addColorStop(0,"rgba(255,233,168,.45)");g.addColorStop(1,"rgba(255,233,168,0)");R(p-70,HY-240,146,146,g)})}
 else if(e===1||e===5){if(e===1){R(0,0,W,12,"#e9edf5");R(230,0,340,8,"#fff");RR(470,62,290,190,10,lin(62,250,"#8fd3ff","#d8f0ff"),"#14141c");
   for(let i=0;i<7;i++){const bw=24+rnd()*22,bh=30+rnd()*110;R(480+i*40,250-bh,bw,bh,"rgba(30,50,90,.55)")}L(615,62,615,250,"#14141c",5);L(470,156,760,156,"#14141c",5);
   C(130,92,30,"#fff");x.strokeStyle="#14141c";x.lineWidth=4;x.beginPath();x.arc(130,92,30,0,6.3);x.stroke();L(130,92,130,72,"#14141c",4);L(130,92,146,98,"#14141c",4);
   RR(40,HY-92,44,56,6,"#8a4b2a");[[62,HY-120,26],[46,HY-108,20],[78,HY-108,20]].forEach(q=>C(q[0],q[1],q[2],"#2f9d57"))}
  else{for(let ry=0;ry<HY;ry+=18)for(let rx=-(ry/18%2)*20;rx<W;rx+=40)R(rx+1,ry+1,38,16,mixc(A,[255,255,255],.07+rnd()*.07));
   RR(40,60,230,18,3,"#4a3a2a");[[60,"#c9a063"],[130,"#a77c43"],[190,"#d9b374"]].forEach(b=>R(b[0],20,56,40,b[1]));RR(40,130,230,18,3,"#4a3a2a");[[60,"#7da6c9"],[135,"#c97d7d"],[200,"#9cc97d"]].forEach(b=>R(b[0],90,56,40,b[1]));
   R(470,40,280,200,"#2a2f3a");for(let i=0;i<8;i++){const px=490+(i%4)*66,py=60+Math.floor(i/4)*80;RR(px,py,10,60,3,["#e8404f","#ffcb33","#3a86ff","#9aa3b5"][i%4])}}}
 else if(e===2){x.fillStyle=lin(0,HY,"rgba(60,20,10,.55)","rgba(60,20,10,.15)");x.fillRect(0,0,W,HY);
  for(let i=0;i<6;i++){const px=36+i*125;x.fillStyle="rgba(20,8,4,.5)";x.beginPath();x.moveTo(px,HY-40);x.lineTo(px,130);x.quadraticCurveTo(px+40,60,px+80,130);x.lineTo(px+80,HY-40);x.closePath();x.fill();x.strokeStyle="#d8a64a";x.lineWidth=3;x.stroke()}
  [200,600].forEach(p=>{L(p,0,p,70,"#d8a64a",3);x.fillStyle="#c98a2b";x.beginPath();x.moveTo(p-18,76);x.lineTo(p+18,76);x.lineTo(p+26,124);x.lineTo(p-26,124);x.closePath();x.fill();x.strokeStyle="#5a3a10";x.lineWidth=3;x.stroke();const g=x.createRadialGradient(p,100,3,p,100,95);g.addColorStop(0,"rgba(255,214,120,.55)");g.addColorStop(1,"rgba(255,214,120,0)");R(p-95,5,190,190,g);C(p,100,9,"#fff1b8")});
  RR(30,HY-70,740,38,10,"#5a2a1c");[["#b8323f",50],["#e0a53a",190],["#2f7d6b",330],["#b8323f",470],["#e0a53a",610]].forEach(q=>RR(q[1],HY-100,110,46,18,q[0],"#1a0a06"));
  x.fillStyle="#e0a53a";x.beginPath();x.moveTo(690,HY-110);x.quadraticCurveTo(730,HY-190,760,HY-120);x.lineTo(750,HY-100);x.lineTo(700,HY-100);x.closePath();x.fill()}
 else if(e===3){R(0,0,W,HY,"rgba(10,4,26,.5)");[[140,0,"rgba(255,80,180,.1)"],[660,0,"rgba(80,200,255,.1)"]].forEach(b=>{x.fillStyle=b[2];x.beginPath();x.moveTo(b[0],0);x.lineTo(b[0]-170,HY);x.lineTo(b[0]+170,HY);x.closePath();x.fill()});
  x.strokeStyle="#3a2a4a";x.lineWidth=3;x.beginPath();x.moveTo(0,30);x.quadraticCurveTo(400,110,800,30);x.stroke();for(let i=0;i<=20;i++){const t=i/20,bx=(1-t)*(1-t)*0+2*(1-t)*t*400+t*t*800,by=(1-t)*(1-t)*30+2*(1-t)*t*110+t*t*30;C(bx,by+7,7,["#ff4b5c","#ffcb33","#3a86ff","#3ddc84"][i%4])}
  C(400,70,28,"#cfd6e6");for(let i=-3;i<=3;i++)L(400+i*9,50,400+i*9,90,"#8a93a8",1);L(400,0,400,42,"#8a93a8",2);
  [[60,"#ff7eb6"],[100,"#53d3e6"],[740,"#ffcb33"],[700,"#ff4b5c"]].forEach((b,i)=>{L(b[0],HY-110+i%2*14,b[0]+(i<2?10:-10),HY-20,"#ddd",1);C(b[0],HY-140+i%2*14,24,b[1])})}
 else if(e===4){R(0,0,W,HY,"rgba(240,244,255,.1)");for(let i=0;i<4;i++){const px=20+i*195;RR(px,110,175,HY-110,6,"rgba(20,28,50,.55)");RR(px+10,150,155,HY-165,4,"rgba(170,215,255,.28)");RR(px+10,118,155,26,4,["#e8404f","#3a86ff","#ffcb33","#3ddc84"][(i+(sd&3))%4]);for(let k=0;k<3;k++)RR(px+24+k*46,HY-95,34,60,4,"rgba(255,255,255,.2)")}
  R(0,0,W,40,"rgba(255,255,255,.22)");for(let i=0;i<8;i++)L(40+i*100,0,70+i*100,40,"rgba(255,255,255,.35)",3);[[30],[765]].forEach(p=>{RR(p[0]-16,HY-44,32,44,5,"#8a4b2a");C(p[0],HY-62,24,"#2f9d57")})}
 else if(e===6){C(630,90,46,"#fff3b0");const g=x.createRadialGradient(630,90,10,630,90,200);g.addColorStop(0,"rgba(255,230,140,.5)");g.addColorStop(1,"rgba(255,230,140,0)");R(430,0,400,300,g);
  [[120,60,60],[330,110,48],[520,50,56]].forEach(q=>{x.fillStyle="rgba(255,255,255,.55)";[0,34,-34].forEach(d=>{x.beginPath();x.ellipse(q[0]+d,q[1],q[2]*.6,q[2]*.28,0,0,6.3);x.fill()})});
  [["rgba(214,168,96,.9)",230,60],["rgba(196,146,76,1)",260,90]].forEach((d,i)=>{x.fillStyle=d[0];x.beginPath();x.moveTo(-10,HY);x.quadraticCurveTo(200+i*200,d[1]+i*10,420+i*60,HY-30+i*20);x.quadraticCurveTo(620,d[2]+i*40,830,HY);x.closePath();x.fill()});
  [[90,1],[705,-1]].forEach(p=>{x.strokeStyle="#5a3a1a";x.lineWidth=9;x.beginPath();x.moveTo(p[0],HY);x.quadraticCurveTo(p[0]+14*p[1],HY-90,p[0]+4*p[1],HY-170);x.stroke();for(let i=0;i<6;i++){const a=-1.2+i*.45;x.strokeStyle="#2f8f46";x.lineWidth=5;x.beginPath();x.moveTo(p[0]+4*p[1],HY-170);x.quadraticCurveTo(p[0]+Math.cos(a)*40+4*p[1],HY-170+Math.sin(a)*30-20,p[0]+Math.cos(a)*74+4*p[1],HY-150+Math.sin(a)*46);x.stroke()}});
  x.fillStyle="#c9302c";x.beginPath();x.moveTo(610,HY);x.lineTo(660,HY-80);x.lineTo(710,HY);x.closePath();x.fill();x.fillStyle="#f6f3ec";x.beginPath();x.moveTo(640,HY);x.lineTo(660,HY-80);x.lineTo(680,HY);x.closePath();x.fill();x.strokeStyle="#111";x.lineWidth=3;x.beginPath();x.moveTo(610,HY);x.lineTo(660,HY-80);x.lineTo(710,HY);x.closePath();x.stroke()}
 else{R(0,0,W,HY,"rgba(255,255,255,.1)");for(let gx=0;gx<W;gx+=40)L(gx,0,gx,HY-70,"rgba(255,255,255,.12)",1);for(let gy=0;gy<HY-70;gy+=40)L(0,gy,W,gy,"rgba(255,255,255,.12)",1);
  for(let i=0;i<5;i++){RR(20+i*120,30,106,92,5,"#6b4a2f","#2a190c");RR(30+i*120,40,86,72,3,"#8a6240");C(96+i*120,76,4,"#e0b86a")}
  RR(560,150,170,110,4,lin(150,260,"#bfe6ff","#eaf7ff"),"#2a190c");L(645,150,645,260,"#2a190c",4);RR(540,140,50,130,8,"rgba(210,60,70,.8)");RR(700,140,50,130,8,"rgba(210,60,70,.8)");
  R(0,HY-70,W,70,"#4a3220");R(0,HY-76,W,10,"#8a6a45");for(let i=0;i<4;i++){L(120+i*170,0,120+i*170,26,"#3a3a44",2);C(120+i*170,50,18,"#9aa3b5")}}
 // 3) floor
 const fl={0:["#2d2d38","#17171f"],1:["#5a6178","#2f3347"],2:["#8a2433","#4a1019"],3:["#2a2040","#120a22"],4:["#d9d2c0","#8f8872"],5:["#6a6a72","#3a3a42"],6:["#e3c27a","#a98245"],7:["#c9b99a","#7a6a4a"]}[e];
 R(0,HY,W,H-HY,lin(HY,H,fl[0],fl[1]));
 if(e===0){R(0,HY,W,14,"#9a9aa5");for(let i=0;i<8;i++)R(20+i*105,402,64,6,"rgba(255,255,255,.75)")}
 else if(e===1||e===4){for(let i=-8;i<=16;i++)L(i*70+(e===4?0:i*20),HY,i*70-(i-4)*90,H,"rgba(0,0,0,.18)",2);for(let y=HY+34;y<H;y+=48)L(0,y,W,y,"rgba(0,0,0,.16)",2);if(e===4)for(let i=0;i<6;i++)R(60+i*130,HY+6,34,H-HY,"rgba(255,255,255,.08)")}
 else if(e===2){for(let i=0;i<14;i++){const px=i*60,col=i%2?"#e0a53a":"#f2e2b8";x.fillStyle=col;x.beginPath();x.moveTo(px,HY+20);x.lineTo(px+30,HY+46);x.lineTo(px+60,HY+20);x.lineTo(px+60,HY+30);x.lineTo(px+30,HY+56);x.lineTo(px,HY+30);x.closePath();x.fill()}R(0,HY+84,W,8,"#e0a53a");R(0,HY+100,W,4,"#f2e2b8");R(0,H-30,W,8,"#e0a53a")}
 else if(e===3||e===7){for(let ty=HY;ty<H;ty+=36)for(let tx=0;tx<W;tx+=60)if(((tx/60)+((ty-HY)/36))%2===0)R(tx,ty,60,36,e===3?"rgba(255,255,255,.07)":"rgba(0,0,0,.12)")}
 else if(e===5){for(let i=0;i<16;i++){const px=i*60-(i%2)*10;x.fillStyle=i%2?"#f2c200":"#15151a";x.beginPath();x.moveTo(px,HY+8);x.lineTo(px+30,HY+8);x.lineTo(px+10,HY+26);x.lineTo(px-20,HY+26);x.closePath();x.fill()}}
 else if(e===6){for(let i=0;i<150;i++)R(rnd()*W,HY+rnd()*(H-HY),2,2,"rgba(90,60,20,.45)")}
 L(0,HY,W,HY,"rgba(0,0,0,.5)",3);const sg=x.createLinearGradient(0,HY,0,HY+34);sg.addColorStop(0,"rgba(0,0,0,.35)");sg.addColorStop(1,"rgba(0,0,0,0)");R(0,HY,W,34,sg);
 // 4) tint + baked vignette
 R(0,0,W,H,"rgba("+Z.join()+",.07)");const v=x.createRadialGradient(400,215,170,400,225,520);v.addColorStop(0,"rgba(0,0,0,0)");v.addColorStop(1,"rgba(0,0,0,.62)");R(0,0,W,H,v);
 return pix3d(cv,e,Z,HY)}
/* ===== 3D PIXEL ART PASS: the painted scene is lit, downsampled to a 200x113 grid, colour-quantised with ordered dithering (stepped light/shadow),
   given isometric floor lattice + extruded 3-face props (back/mid layers) + pixel bevel edges, then upscaled with nearest-neighbour. A front layer (cv.fg) is
   drawn over the characters. All of it is built ONCE per scenario and cached in BGC, so the 60Hz loop only does two drawImage calls. ===== */
const PXS=4,LW=W/PXS,LH=Math.ceil(H/PXS),BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function isoBox(x,cx,by,w,d,h,c0){const a=w/2,b=Math.max(1,d/4),P=(pts,f)=>{x.fillStyle=f;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
 P([[cx-a,by-h],[cx,by-h+b],[cx,by+b],[cx-a,by]],hexMix(c0,-.22));P([[cx+a,by-h],[cx,by-h+b],[cx,by+b],[cx+a,by]],hexMix(c0,-.5));P([[cx,by-h-b],[cx+a,by-h],[cx,by-h+b],[cx-a,by-h]],hexMix(c0,.28))}
/* per-room isometric furniture [cx,base-y,width,depth,height,colour,(optional sitting-on-top box)] in 200x113 pixel units */
const PROPS={
 0:{mid:[[12,104,12,10,6,"#8a8a96"],[190,103,10,8,12,"#2f7d4a"]],fg:[[6,116,22,14,12,"#3b3b48"]]},
 1:{mid:[[14,104,20,12,10,"#8a5a32",[14,94,8,6,7,"#2b2f3a"]],[190,102,10,8,20,"#7a808c"]],fg:[[4,116,20,12,14,"#4a3a2a"]]},
 2:{mid:[[13,104,18,12,5,"#b8323f"],[188,104,16,12,5,"#c9962f"],[168,106,8,6,3,"#8a4b2a"]],fg:[[5,116,22,14,9,"#7a1f2b"]]},
 3:{mid:[[12,103,10,8,22,"#15151f",[12,81,6,4,3,"#22e6ff"]],[190,103,10,8,22,"#15151f",[190,81,6,4,3,"#ff2e93"]]],fg:[[196,116,18,12,18,"#241a3a"]]},
 4:{mid:[[14,104,20,8,6,"#a77c43"],[190,102,12,10,10,"#2f9d57"]],fg:[[6,116,18,12,12,"#6f6a5a"]]},
 5:{mid:[[12,104,14,10,12,"#9a6636"],[26,106,8,6,6,"#b8323f"],[190,103,12,10,14,"#9a6636"]],fg:[[5,116,20,14,14,"#55341a"]]},
 6:{mid:[[12,104,12,10,8,"#7a6a56"],[24,106,8,6,4,"#5d5040"],[190,104,12,8,6,"#4a7bb8",[190,98,10,6,2,"#e8eef7"]]],fg:[[196,116,20,12,12,"#6b5a40"]]},
 7:{mid:[[13,104,22,12,12,"#e4e4ea"],[190,102,12,10,28,"#b9c2cf"]],fg:[[5,116,22,14,10,"#c9b99a"]]}};
function pixLayer(list){const cv=document.createElement("canvas");cv.width=LW;cv.height=LH;const x=cv.getContext("2d");
 (list||[]).forEach(p=>{isoBox(x,p[0],p[1],p[2],p[3],p[4],p[5]);if(p[6])isoBox(x,p[6][0],p[6][1],p[6][2],p[6][3],p[6][4],p[6][5])});
 const id=x.getImageData(0,0,LW,LH),d=id.data,al=new Uint8Array(LW*LH);for(let i=0;i<al.length;i++)al[i]=d[i*4+3]>110?1:0;
 for(let i=0;i<al.length;i++)d[i*4+3]=al[i]?255:0;
 for(let y=0;y<LH;y++)for(let xx=0;xx<LW;xx++){const i=y*LW+xx;if(al[i])continue;if((xx>0&&al[i-1])||(xx<LW-1&&al[i+1])||(y>0&&al[i-LW])||(y<LH-1&&al[i+LW])){d[i*4]=18;d[i*4+1]=12;d[i*4+2]=30;d[i*4+3]=255}}
 x.putImageData(id,0,0);return cv}
function pix3d(src,e,Z,HY){
 const lo=document.createElement("canvas");lo.width=LW;lo.height=LH;const x=lo.getContext("2d"),HL=Math.round(HY/PXS);
 // lighting before quantising (so the smooth gradients become stepped, dithered pixel light): sky haze at the horizon, warm key light, floor falloff
 const t=src.getContext("2d");let g=t.createLinearGradient(0,HY-70,0,HY+6);g.addColorStop(0,"rgba("+Z.join()+",0)");g.addColorStop(1,"rgba(255,255,255,.14)");t.fillStyle=g;t.fillRect(0,HY-70,W,76);
 g=t.createRadialGradient(W*.55,40,10,W*.55,40,430);g.addColorStop(0,"rgba(255,236,190,.2)");g.addColorStop(1,"rgba(255,236,190,0)");t.fillStyle=g;t.fillRect(0,0,W,H);
 g=t.createLinearGradient(0,HY,0,H);g.addColorStop(0,"rgba(255,255,255,.05)");g.addColorStop(1,"rgba(0,0,10,.3)");t.fillStyle=g;t.fillRect(0,HY,W,H-HY);
 x.imageSmoothingEnabled=true;x.drawImage(src,0,0,LW,LH);
 const id=x.getImageData(0,0,LW,LH),d=id.data,L=14,k=(L-1)/255;
 for(let y=0;y<LH;y++)for(let xx=0;xx<LW;xx++){const i=(y*LW+xx)*4,b=(BAY[(y&3)*4+(xx&3)]/16-.5)*.22;for(let c=0;c<3;c++)d[i+c]=Math.max(0,Math.min(255,Math.round(Math.floor(d[i+c]*k+.5+b)/k)))}
 x.putImageData(id,0,0);
 // isometric floor lattice (2:1 diamonds) that fades in with depth
 for(let x0=-130;x0<LW+130;x0+=14)for(let tt=0;tt<LH-HL;tt++){const a=.05+tt/(LH-HL)*.12;x.fillStyle="rgba(0,0,12,"+a.toFixed(3)+")";const y=HL+tt;x.fillRect(x0+2*tt,y,2,1);x.fillRect(x0-2*tt+14,y,2,1)}
 // room box: side walls + ceiling shade in one-point perspective, lit inner edges and an extruded baseboard (real thickness on the room itself)
 {const P=(pts,f)=>{x.fillStyle=f;x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill()};
  P([[0,0],[12,7],[12,HL],[0,HL+14]],"rgba(0,0,14,.4)");P([[LW,0],[LW-12,7],[LW-12,HL],[LW,HL+14]],"rgba(0,0,14,.46)");P([[0,0],[LW,0],[LW-12,7],[12,7]],"rgba(0,0,14,.32)");
  x.fillStyle="rgba(255,255,255,.2)";x.fillRect(12,7,1,HL-7);x.fillStyle="rgba(255,255,255,.1)";x.fillRect(LW-13,7,1,HL-7);x.fillRect(12,7,LW-24,1);
  x.fillStyle="rgba(0,0,14,.4)";x.fillRect(12,HL-3,LW-24,3);x.fillStyle="rgba(255,255,255,.16)";x.fillRect(12,HL-4,LW-24,1)}
 // soft contact shadows under the mid-layer props, then the props themselves (extruded, 3 lit faces, pixel outline)
 const def=PROPS[e]||PROPS[0];x.fillStyle="rgba(0,0,12,.38)";def.mid.forEach(p=>{x.fillRect(Math.round(p[0]-p[2]/2),Math.round(p[1]+1),Math.round(p[2]+3),2)});
 x.drawImage(pixLayer(def.mid),0,0);
 // pixel bevel: lit top edges and creased undersides
 const id2=x.getImageData(0,0,LW,LH),s2=id2.data,cp=new Uint8ClampedArray(s2),lum=i=>cp[i]*.3+cp[i+1]*.59+cp[i+2]*.11;
 for(let y=1;y<LH-1;y++)for(let xx=0;xx<LW;xx++){const i=(y*LW+xx)*4,u=lum(i-LW*4),m=lum(i),dn=lum(i+LW*4);
  if(m-u>26)for(let c=0;c<3;c++)s2[i+c]=Math.min(255,cp[i+c]+24);else if(dn-m>26)for(let c=0;c<3;c++)s2[i+c]=Math.max(0,cp[i+c]-26)}
 x.putImageData(id2,0,0);
 const out=document.createElement("canvas");out.width=W;out.height=H;const o=out.getContext("2d");o.imageSmoothingEnabled=false;o.drawImage(lo,0,0,W,H);
 // front layer (drawn over characters, only in the far corners so the action stays readable)
 const fg=document.createElement("canvas");fg.width=LW;fg.height=LH;fg.getContext("2d").drawImage(pixLayer(def.fg),0,0);out.fg=fg;return out}
function fgDraw(c,sc){const id=sc.x!=null?sc.x:D.sc.indexOf(sc),b=BGC[id+"|"+(sc.t||"")];if(b&&b.fg){c.save();c.imageSmoothingEnabled=false;c.globalAlpha=.96;c.drawImage(b.fg,0,0,W,H);c.restore()}}
let VIG=null;   // cached edge shading, drawn over every background so the eye stays on the stage (never over text)
function vig(c){if(!VIG){VIG=document.createElement("canvas");VIG.width=W;VIG.height=H;const x=VIG.getContext("2d"),g=x.createRadialGradient(W/2,H*.52,H*.33,W/2,H*.52,H*.84);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,8,.6)");x.fillStyle=g;x.fillRect(0,0,W,H)}c.drawImage(VIG,0,0)}
function bg(c,sc){const id=sc.x!=null?sc.x:D.sc.indexOf(sc),k=id+"|"+(sc.t||"");const b=BGC[k]||(BGC[k]=bgRich(sc));c.imageSmoothingEnabled=false;c.drawImage(b,0,0,W,H);vig(c)}

/* ===== SCENARIO FACTORY (3,840 procedural + AI + curated) ===== */
const NC=8,CAT=["road","work","home","animals","tech","work","road","animals"];D.sc.forEach((x,i)=>x.cat=CAT[i]);
const IT={tape:"fix stick",ruler:"reach lever",umb:"shield reach",bat:"lever hit",fan:"air cool",sock:"absorb",water:"water",rope:"tie pull",shoe:"hit",ice:"cool",papers:"air shield",tissue:"absorb clean cover",fish:"lure",yarn:"lure",phone:"call light",shirt:"cover clean",bone:"lure",nokia:"call hit",karak:"hot",date:"food lure",mask:"distract",rice:"food lure",shmagh:"cover tie",cd:"light",remote:"remote",brick:"weight lever hit",gum:"stick fix",lens:"light",teddy:"lure distract",drum:"noise distract",pan:"hit hot",brush:"clean",cactus:"shield",honey:"stick food lure",balloon:"lift",magnet:"pull",alarm:"noise",glove:"hit",plunger:"unclog pull",flag:"signal",book:"weight shield",lantern:"light",mirror:"signal light clean",ladder:"reach lift lever",horn:"noise signal",papers2:""};
const CHAOS=["bat","brick","horn","glove","pan","alarm","drum","balloon","onion","egg"];
const ISS=[
["الكمبيوتر مات قبل التسليم","mobo","fix stick hit","طقّ!","tech",["لحام","شاحن"],"رجع الجهاز يشتغل بقدرة قادر","attach"],
["التلفزيون طفّى والمباراة بدأت","remote","remote hit fix","زززت!","home",["ريموت","ضرب"],"رجعت الصورة والكل يصفّق","launch"],
["القطة دخلت الغسالة","cat","lure distract","مياااو!","animals",["سمك","خيط"],"القطة طلعت بكرامتها","launch"],
["النار ولّعت في الطبخة","fire","water cover shield","فووش!","home",["ماء","غطاء"],"انطفت النار وضاع العشا فقط","spray"],
["السيارة ما تشتغل","car","fix pull call","تككك!","road",["اتصل","سحب"],"اشتغلت بعد دعاء الوالدة","pull"],
["الجمل هرب من العزبة","camel","lure tie food","غرررر!","animals",["تمر","حبل"],"رجع الجمل ومعه كرامته","pull"],
["الكيكة انقلبت على الأرض","cake","cover clean absorb","بلااخ!","social",["مناديل","غطاء"],"نُقذت الكيكة من العين","attach"],
["الغسالة تدور بصوت مرعب","washer","fix stick weight","دووووم!","home",["ثقل","لزق"],"هدأت الغسالة وسكتت","attach"],
["المصعد علق","lift","call reach signal","تكّ!","work",["اتصل","زر"],"وصلت النجدة والمصعد تحرك","launch"],
["المكيف يقطّر ماء","ac","absorb stick unclog","طخ طخ!","home",["مناديل","لزق"],"جفّ المكيف وانبسط الجميع","attach"],
["الكلب أكل الواجب","dog","lure distract","هوهو!","animals",["عظمة","كرة"],"الكلب رجّع الورقة بعد مفاوضات","launch"],
["القميص تمزق","shirt","fix stick cover","ررررت!","social",["لزق","جاكيت"],"القميص تمام والكرامة محفوظة","attach"],
["البالون ما ينفخ","balloon","air fix","فششش!","social",["مروحة","هواء"],"انتفخ البالون واستمرت الحفلة","spin"],
["الجيب غرز في الرمل","jeep","pull tie lever","ززززز!","road",["حبل","سحب"],"طلع الجيب من الرمل بعزّ","pull"],
["البوفيه خلص قبل الضيوف","rice","food lure distract","همممم!","social",["تمر","عسل"],"الضيوف انبسطوا بالتمر والسوالف","launch"],
["الإضاءة انقطعت","bulb","light","طخ!","home",["نور","فانوس"],"رجع النور وانفضح سارق السمبوسة","spin"],
["الكرسي انكسر تحتك","chair","fix stick tie","كراك!","work",["لزق","حبل"],"ثبّت الكرسي وثبتت كرامتك","attach"],
["المنبّه ما يوقّف","alarm","hit weight cover","ترررن!","home",["ضرب","غطاء"],"سكت المنبّه وارتاح الجيران","launch"],
["الباب مقفل والمفتاح بالداخل","case","lever reach tie","طقطق!","home",["مسطرة","حبل"],"انفتح الباب بلا مفتاح","pull"],
["الحفلة بدون موسيقى","drum","noise","دم دم!","social",["طبل","بوق"],"بدأت الحفلة بإيقاع عشوائي","launch"],
["السلّم قصير والمفتاح فوق","ladder","reach lift tie","أووه!","work",["سلم","مضرب"],"وصلت للمفتاح بأعجوبة","jump"],
["بقعة على المرآة قبل الصورة","mirror","clean absorb","مسسح!","social",["مناديل","فرشاة"],"لمعت المرآة وطلعت الصورة","spray"],
["البيتزا وصلت باردة","pizza","hot fix","بررر!","social",["شاي","مقلاة"],"سخنت البيتزا وانبسط الكل","spin"],
["الجدّة تبغى تتصل وما تعرف","granny","call signal","ألو!","home",["جوال","نوكيا"],"اتصلت الجدة وفرحت الدنيا","launch"],
["البالونات طارت","balloon","tie pull","وووش!","social",["حبل","مغناطيس"],"رجعت البالونات للحفلة","pull"],
["الصبّار على الكنب","cactus","lift shield cover","آخ!","home",["شماغ","مظلة"],"نُقل الصبار بدون جروح","attach"],
["الشاي انسكب على الكيبورد","cup","absorb clean","شلخ!","work",["مناديل","فرشاة"],"نجا الكيبورد بالكاد","attach"],
["الجوال ما يشحن","phone","fix stick call","بيب!","tech",["لزق","شاحن"],"شحن الجوال ١٪ وكبرت الفرحة","attach"],
["الضيوف جوعانين والمطبخ فاضي","pan","food lure distract","قرررر!","social",["تمر","عسل","كبسة"],"أكلوا تمر وسوالف وانبسطوا","launch"],
["الواي فاي انقطع وسط الاجتماع","phone","call fix reach","ويييك!","tech",["اتصل","جوال"],"رجع النت وسلم الجميع","launch"]];
const CTX=[["رايح المدرسة",0,0,["#1f4068","#7a3d8c"]],["رايح مقابلة عمل",1,1,["#2c3e6b","#7aa0d8"]],["قاعد مع الربع",2,2,["#15677a","#3fb6c9"]],["ماشي لحفلة",3,3,["#a43a74","#f08cb5"]],["في المول",3,4,["#3a3358","#8e86c9"]],["طلعة برّا",2,6,["#b08a3c","#e8c872"]],["في الشغل",1,5,["#4a3426","#b07a4a"]],["عند الجدّة",0,7,["#2d5a3a","#8fc27a"]]];
const TW=["","والكل يصوّر","قدّام الجيران","والبطارية ١٪","وأمك تتفرّج","والجو حار جداً","وأنت لابس أحسن ملابسك","ومعك دقيقة وحدة","والإنترنت فاصل","وصاحبك يضحك عليك","وما معك فلوس","وكل الناس مستعجلة","في أسوأ توقيت","والمدير يتصل","وأخوك الصغير يبكي","وأنت لحالك"];
const rot=(a,n)=>{if(!a.length)return a;const k=n%a.length;return a.slice(k).concat(a.slice(0,k))};
function makeSc(sd,pre){const w=sd%16,c=Math.floor(sd/16)%8,I=ISS[Math.floor(sd/128)],C=CTX[c],need=I[2].split(" ");
 const pool=D.it.filter(x=>!x.tmp&&(IT[x.id]||"").split(" ").some(t=>need.includes(t)));
 const good=rot(pool,sd).slice(0,3).map(x=>x.id);if(!good.length)good.push("tape");
 const bad=rot(CHAOS.filter(x=>!good.includes(x)),sd).slice(0,2);
 let t=I[0]+(TW[w]?" "+TW[w]:"");if(pre)t="بعد «"+pre+"»… "+t;
 return{t,q:I[1],c:I[3],bg:C[3],k:C[1],s:C[0],dec:C[2],cat:I[4],good,bad,kw:good.map(id=>D.it.find(x=>x.id===id).n).concat(I[5]),ok:I[6],fx:I[7]}}
/* ===== round modes: every scenario has its own way of being solved (deterministic from its title, so all players agree) ===== */
const MD={one:{lim:1,tag:"🎯 غرض واحد بس",hint:"الموقف هذا يبي غرض واحد صح بس. فكّر زين قبل لا تختار!"},two:{lim:2,tag:"🧩 غرضين يكملون بعض",hint:"تحتاج غرضين صح مع بعض. واحد بس ما يكفي."},hard:{lim:3,tag:"💀 صعبة: الصح بس",hint:"خذ الأغراض الصح بس. أي غرض غلط يخرّب الموضوع كله!"},timed:{lim:2,tag:"⏱ مؤقت",hint:"الوقت يمشي! اختر وأرسل قبل لا يخلص."},luck:{lim:3,tag:"🎲 ارمِ وتوكّل",hint:"ارمِ اللي معك عالمشكلة… والباقي على الحظ!"}};
const MK=["one","two","hard","timed","luck","two","one","luck","hard","timed"],TIMED=30;
function modeOf(t){let x=11;for(const c of String(t))x=(x*33+c.charCodeAt(0))>>>0;return MK[x%MK.length]}
function makeAi(o,key){const its=[],seen={},why={};(o.items||[]).slice(0,6).forEach(x=>{const ic=window.IC&&IC.idFor(x.n,null,null),it=ic&&citem(ic);if(!it||seen[it.id])return;seen[it.id]=1;it.g=!!x.g;its.push(it);why[it.id]={n:String(x.n||"").slice(0,24),d:String(x.d||"").slice(0,70),b:String(x.b||"").slice(0,60)}});
 its.slice(0,4);its.forEach(x=>{if(!D.it.some(y=>y.id===x.id))D.it.push(x);else{const y=D.it.find(z=>z.id===x.id);y.g=x.g}});
 const good=its.filter(x=>x.g).map(x=>x.id);
 return{t:o.t,s:o.s,c:o.c,q:o.q,bg:[o.a,o.b],k:o.k,dec:[0,1,2,3][o.k],env:Number.isInteger(o.env)?o.env:undefined,mode:modeOf(o.t),cat:"ai",good:good.length?good:["tape"],bad:its.filter(x=>!x.g).map(x=>x.id),kw:(o.kw||[]).concat(its.filter(x=>x.g).map(x=>x.n)),ok:o.ok,fx:"launch",why}}   /* why: the scenario's own words for each item (why it helps / what it does wrong), for the verdict card */
/* the local bank: 100 hand-written problems x 50 variants. A shuffled DECK of the 100 problems per device (fz_sb): every problem comes
   once, in a new random order, before any comes back, and a fresh deck never opens with one you just played. The variant (who's
   watching, how it ends) is random. A party's settings (places, modes) skip the problems that don't fit and leave them in the deck. */
const Loc={deck(){const n=SCN.bases;let b;try{b=JSON.parse(ls("fz_sb")||"[]")}catch(e){b=[]}return Array.isArray(b)?b.filter((x,i,a)=>Number.isInteger(x)&&x>=0&&x<n&&a.indexOf(x)===i):[]},
 shuffle(recent){const a=[...Array(SCN.bases).keys()];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}
  const late=new Set(recent.slice(-12));return a.filter(x=>!late.has(x)).concat(a.filter(x=>late.has(x)))},
 pick(){if(!window.SCN||!SCN.bases)return null;const n=SCN.bases,cf=N.cfg;let H;try{H=JSON.parse(ls("fz_s")||"[]")}catch(e){H=[]}if(!Array.isArray(H))H=[];
  const sess=(N.usedS=N.usedS||[]).map(i=>i%n),places=N.placesS=N.placesS||[],recent=H.map(i=>i%n).concat(sess);
  const fits=b=>!cf||cf.places.includes(SCN.placeOf(b))&&cf.modes.includes(modeOf(SCN.titleOf(b)));
  let deck=Loc.deck();if(!deck.some(fits))deck=deck.concat(Loc.shuffle(recent).filter(b=>!deck.includes(b)));
  const last2=places.slice(-2),just=sess.slice(-3),ok=deck.filter(fits);
  let base=ok.find(b=>!last2.includes(SCN.placeOf(b))&&!just.includes(b))??ok.find(b=>!just.includes(b))??ok[0];
  if(base==null){const any=[...Array(n).keys()].filter(fits);if(!any.length)return null;base=any[Math.random()*any.length|0]}
  deck=deck.filter(b=>b!==base);ls("fz_sb",JSON.stringify(deck));
  const vn=Math.max(1,Math.floor(SCN.count/n)),seen=new Set(H);let id=base;
  for(let t=0;t<12;t++){id=base+n*(Math.random()*vn|0);if(!seen.has(id))break}
  for(let t=0;t<vn;t++){const raw=SCN.get(id,AIDS()),c=raw&&cleanAi(raw);if(c){c.env=raw.env;N.usedS.push(raw.id);places.push(raw.place);H.push(raw.id);ls("fz_s",JSON.stringify(H.slice(-400)));return c}id=(id+n)%SCN.count}
  return null}};
const REG={};
function matSc(g){const k=g.sk;if(REG[k]!=null)return REG[k];if(k[0]==="c")return REG[k]=+k.slice(1);
 const sc=k[0]==="p"?makeSc(+k.slice(1),g.pre):makeAi(g.ai,k);sc.x=D.sc.push(sc)-1;return REG[k]=sc.x}
/* 3-level anti-repeat: (1) room memory, (2) device memory across sessions, (3) category diversity */
const Pick={H(){try{return JSON.parse(ls("fz_h")||"[]")}catch(e){return[]}},K(){try{return JSON.parse(ls("fz_k")||"[]")}catch(e){return[]}},
 reset(N){N.used.clear();N.cats=[];ls("fz_h","[]");ls("fz_k","[]")},
 next(N){const H=this.H(),K=this.K(),cand=[];
  for(let i=0;i<NC;i++)cand.push({k:"c"+i,id:"c"+i,cat:D.sc[i].cat});
  for(let j=0;j<40;j++){const sd=Math.random()*ISS.length*128|0,is=Math.floor(sd/128);cand.push({k:"p"+sd,id:"i"+is,cat:ISS[is][4]})}
  const fresh=cand.filter(c=>!N.used.has(c.k)&&!K.includes(c.k));if(!fresh.length)return null;
  let best=null,bs=1e9;fresh.forEach(c=>{let v=Math.random()*3;const hi=H.lastIndexOf(c.id);if(hi>=0)v+=12*(hi+1)/H.length;const lc=N.cats[N.cats.length-1];if(c.cat===lc)v+=8;else if(N.cats.slice(-3).includes(c.cat))v+=4;if(v<bs){bs=v;best=c}});
  N.used.add(best.k);N.cats.push(best.cat);H.push(best.id);K.push(best.k);ls("fz_h",JSON.stringify(H.slice(-60)));ls("fz_k",JSON.stringify(K.slice(-500)));return best.k}};
