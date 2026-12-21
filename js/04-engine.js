"use strict";
/* ===== ENGINE ===== */
const Eng={raf:0,stop(){cancelAnimationFrame(this.raf);this.raf=0},
 // one draw per screen refresh; the simulation advances by the real frame time (capped at .1 s, so a hidden tab / slow frame can never explode it)
 start(cv,upd,draw){this.stop();const c=cv.getContext("2d"),STEP=1/60;let last=performance.now(),acc=0,cw=0;
  const f=n=>{acc+=Math.min(.1,(n-last)/1000);last=n;const d=Math.min(2,window.devicePixelRatio||1),w=Math.max(320,Math.round(cv.clientWidth*d));   /* 2x is already sharper than the pixel art; 3x phones drew 2.25x the pixels for nothing */
   if(cv.clientWidth&&w!==cw){cw=w;cv.width=w;cv.height=Math.round(w*9/16)}
   // the clock follows the screen's real refresh (60/90/120 Hz all move evenly): this frame's time in equal sub-steps of at most 1/60 s
   if(acc>0){const n=Math.ceil(acc/STEP-1e-6),h=acc/n;for(let i=0;i<n;i++)upd(h);acc=0}
   c.setTransform(cv.width/W,0,0,cv.width/W,0,0);c.imageSmoothingEnabled=false;draw(c);this.raf=requestAnimationFrame(f)};
  this.raf=requestAnimationFrame(f)}};
const COMIC_WORDS=false;   // the scenario's comic word («كراااش!») drawn as a starburst/tag: off
const ease=k=>1-Math.pow(1-k,3);
/* ===== Arabic text on canvas: RTL direction, measured word-wrap, auto-shrink, never leaves its box ===== */
const FR={ok:false};if(document.fonts&&document.fonts.load)document.fonts.load('900 24px Tajawal','فزعة').then(()=>{FR.ok=true;TLC.clear()},()=>{});
const TLC=new Map();
function wrapL(c,s,maxW){const out=[];let cur="";String(I18N.tr(String(s))).split(/\s+/).filter(Boolean).forEach(w=>{const t=cur?cur+" "+w:w;if(cur&&c.measureText(t).width>maxW){out.push(cur);cur=w}else cur=t});if(cur)out.push(cur);return out}
function lay(c,s,maxW,maxL,sz,minSz){const key=s+"|"+maxW+"|"+maxL+"|"+sz+"|"+FR.ok,hit=TLC.get(key);if(hit)return hit;
 let z=sz,Ls;for(;;){c.font="900 "+z+"px "+TF;Ls=wrapL(c,s,maxW);if((Ls.length<=maxL&&Ls.every(l=>c.measureText(l).width<=maxW+.5))||z<=minSz)break;z-=2}
 if(Ls.length>maxL){Ls=Ls.slice(0,maxL);Ls[maxL-1]=Ls[maxL-1].replace(/\s*\S*$/,"")+"…"}
 const r={Ls,z,w:Math.max(0,...Ls.map(l=>c.measureText(l).width))};if(TLC.size>300)TLC.clear();TLC.set(key,r);return r}
function txt(c,s,x,y,sz,fill,stroke,maxW,maxL){s=String(s==null?"":s);maxW=maxW||W-40;maxL=maxL||1;const r=lay(c,s,maxW,maxL,sz,Math.max(11,Math.round(sz*.55))),z=r.z;
 c.font="900 "+z+"px "+TF;c.direction="rtl";c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";c.fontKerning="normal";
 const lh=z*1.3,y0=y-(r.Ls.length-1)*lh/2;r.Ls.forEach((l,i)=>{const yy=y0+i*lh;if(stroke){c.lineWidth=Math.max(3,z/4);c.strokeStyle=stroke;c.strokeText(l,x,yy,maxW)}c.fillStyle=fill;c.fillText(l,x,yy,maxW)});
 return{w:Math.min(maxW,r.w),h:r.Ls.length*lh,z,n:r.Ls.length}}
function burst(c,x,y,r,rot,pts){c.beginPath();for(let i=0;i<pts*2;i++){const a=rot+i*Math.PI/pts,d=i%2?r*.7:r;c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}c.closePath()}
function rrect(c,x,y,w,h,r){c.beginPath();c.rect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function panel(c,cx,cy,w,h,fill,line,glow){c.save();if(glow){c.shadowColor=glow;c.shadowBlur=18}rrect(c,cx-w/2,cy-h/2,w,h,14);c.fillStyle=fill;c.fill();c.shadowBlur=0;c.lineWidth=4;c.strokeStyle=line||"#000";c.stroke();c.restore()}

/* ===== characters: a vector hero (white thobe + ghutra/agal) with moods ===== */
const HERO={x:150,y:372},HAND={x:HERO.x+44,y:HERO.y-78};
function person(c,x,y,o){const m=o.m||"idle",t=o.t||0,jump=m==="joy"?-Math.abs(Math.sin(t*7))*16:0,sway=m==="dizzy"?Math.sin(t*5)*8:m==="panic"?Math.sin(t*40)*3:Math.sin(t*2.2)*1.5,sl=m==="sad"?7:0,SK="#d9a273",TB="#f6f3ec",INK="#111";
 /* every part is a square/blocky pixel shape: no circles anywhere on the character */
 const R=(rx,ry,w,h,f,ln)=>{c.fillStyle=f;c.fillRect(Math.round(rx),Math.round(ry),w,h);if(ln){c.lineWidth=ln;c.strokeStyle=INK;c.strokeRect(Math.round(rx),Math.round(ry),w,h)}};
 c.save();if(!o.noShadow){c.fillStyle="rgba(0,0,0,.4)";const sw=Math.round(92-jump*.6);c.fillRect(Math.round(x-sw/2),Math.round(y-1),sw,10)}
 c.translate(x+sway,y+jump);c.lineJoin="miter";c.lineCap="butt";
 R(-28,-10,24,12,"#1b1b22");R(4,-10,24,12,"#1b1b22");   // shoes
 c.beginPath();c.moveTo(-26,-98+sl);c.lineTo(26,-98+sl);c.lineTo(37,-10);c.lineTo(-37,-10);c.closePath();c.fillStyle=TB;c.fill();c.lineWidth=4;c.strokeStyle=INK;c.stroke();   // thobe
 R(-1,-84+sl,2,74,"rgba(0,0,0,.14)");[-70,-52].forEach(py=>R(-2,py+sl-2,4,4,"#9aa3b5"));
 const wv=Math.sin(t*(m==="panic"?30:6));let hands;
 if(m==="panic")hands=[[-42,-132+wv*8],[42,-132-wv*8]];else if(m==="joy")hands=[[-46,-140],[46,-140]];else if(m==="sad")hands=[[-30,-44],[30,-44]];else if(m==="dizzy")hands=[[-46,-68+wv*6],[46,-68-wv*6]];
 else hands=[[-36,-52],[o.hold?44:40,o.hold?-78:-60]];
 hands.forEach((h,i)=>{const sx=i?24:-24,sy=-92+sl;[[INK,15],[TB,9]].forEach(q=>{c.strokeStyle=q[0];c.lineWidth=q[1];c.beginPath();c.moveTo(sx,sy);c.lineTo(h[0],h[1]);c.stroke()});R(h[0]-7,h[1]-7,14,14,SK,3)});   // arms + square hands
 const hy=-122+sl;
 R(-21,hy-21,42,42,SK,4);   // square head
 // ghutra: cap block + side flaps + red check pattern
 R(-27,hy-27,54,16,"#fff",3);R(-30,hy-12,10,34,"#fff",3);R(20,hy-12,10,34,"#fff",3);
 c.fillStyle="#d3162b";for(let k=0;k<6;k++)c.fillRect(-25+k*9,hy-24+(k%2)*6,4,4);
 R(-24,hy-12,48,6,INK);   // agal band
 R(-14,hy+10,28,8,SK);    // chin / beard block
 const ey=hy+1,eye=dx=>{if(m==="panic"){R(dx-6,ey-6,12,12,"#fff",2);R(dx-2+Math.sin(t*25)*1.5,ey-2,5,5,INK)}
  else if(m==="joy"){R(dx-5,ey,4,3,INK);R(dx-2,ey-3,4,3,INK);R(dx+1,ey,4,3,INK)}
  else if(m==="dizzy"){[[-4,-4],[2,-4],[-1,-1],[-4,2],[2,2]].forEach(p=>R(dx+p[0],ey+p[1],3,3,INK))}
  else R(dx-3,ey-3,6,6,INK)};eye(-8);eye(8);
 if(m==="sad")[[-8,-1],[8,1]].forEach(b=>{R(b[0]-6,ey-9+b[1]*3,12,3,INK)});
 const my=hy+13;
 if(m==="panic")R(-5,my-3,10,10+Math.abs(wv)*3,"#5a1520",2);
 else if(m==="joy"){R(-8,my-6,16,9,"#5a1520",2);R(-6,my-6,12,3,"#fff")}
 else if(m==="sad"){R(-6,my+2,12,3,INK);R(-9,my+5,3,3,INK);R(6,my+5,3,3,INK)}
 else if(m==="dizzy"){for(let k=-8;k<=8;k+=4)R(k-2,my+(k%8===0?-1:2),4,3,INK)}
 else{R(-6,my-3,12,3,INK);R(-9,my-6,3,3,INK);R(6,my-6,3,3,INK)}
 if(m==="panic"){c.fillStyle="#7fd6ff";[[-32,hy-8],[31,hy-14]].forEach((d,i)=>{const dy=((t*60+i*20)%24);c.fillRect(Math.round(d[0]-3),Math.round(d[1]+dy),6,8)})}
 if(m==="dizzy"){for(let i=0;i<3;i++){const a=t*4+i*2.1;burst(c,Math.cos(a)*26,hy-38+Math.sin(a)*7,6,a,5);c.fillStyle="#ffcb33";c.fill()}}
 if(m==="sad"){[[-26,hy-52,22,14],[-10,hy-60,26,18],[8,hy-52,22,14]].forEach(q=>R(q[0],q[1],q[2],q[3],"rgba(120,125,140,.85)"))}
 c.restore()}

function Stage(plan,sc){
 const S={ten:0,tv:0,i:0,st:0,po:{x:0,y:0},lpx:0,props:{},parts:[],shake:0,frz:0,cos:[],res:null,stamp:null,fin:0,t:0,mood:"idle",moodT:0,held:null,heldSet:0,wob:0,smoke:0,flash:0};
 plan.props.forEach(p=>S.props[p.id]=Object.assign({x:-90,y:300,r:0,vis:0},p));
 let cur=null;
 const bu=(x,y,n)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=100+Math.random()*320;S.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120,l:.7+Math.random()*.5,c:["#ffc933","#ff4b5c","#fff","#ff8a2a"][i%4],s:4+Math.random()*7,z:Math.random()})}};
 const mood=(m,t)=>{S.mood=m;S.moodT=t||0};
 function begin(){cur=plan.timeline[S.i];S.st=0;if(!cur){S.fin=1;return}
  if(cur.type==="comic_callout"&&!COMIC_WORDS)cur.dur=Math.min(cur.dur,.4);   // no comic word to read: only a short beat for the reaction
  const p=S.props[cur.prop];
  if(p){if(cur.type==="enter"){p.vis=1;p.x=cur.fx!=null?cur.fx:-90;p.y=cur.fy!=null?cur.fy:cur.y;if(!S.heldSet){S.heldSet=1;S.held=p.id}}
   else if(S.held===p.id){p.x=HAND.x;p.y=HAND.y;S.held=null}   // the hero lets go of the item he was holding
   cur.ox=p.x;cur.oy=p.y;cur.pox=S.po.x}
  switch(cur.type){
   case"collide":S.frz=.09;S.shake=10;S.wob=1;bu(cur.x,cur.y,18);Snd.snap();mood("panic",.8);break;
   case"explode":S.frz=.12;S.shake=20;S.wob=1.4;S.smoke=1;bu(cur.x,cur.y,50);Snd.boom();if(cur.x<330)mood("dizzy",0);else mood("panic",1);break;
   case"shake":S.shake=14;mood("panic",.6);break;
   case"attach":Snd.snap();break;case"pull":Snd.beep(200,.4,"square",.05,-80);break;case"jump":Snd.pop();break;case"spray":Snd.beep(300,.4,"sawtooth",.04,-150);break;case"spin":Snd.beep(160,.5,"triangle",.05,240);break;
   case"comic_callout":if(COMIC_WORDS)S.cos.push({t:cur.text,x:cur.x,y:cur.y,a:0,l:cur.dur+.3});Snd.pop();break;
   case"stamp":S.stamp={a:0,hit:0};Snd.snap();break;
   case"result":S.res={t:plan.summary,o:plan.outcome,a:0};{const g=plan.outcome==="saved"||plan.outcome==="absurd_win";if(g){Snd.win();bu(600,250,46);S.ten=0}else{Snd.fail();S.shake=Math.max(S.shake,14);bu(600,260,24);S.ten=1}try{navigator.vibrate&&navigator.vibrate(g?[30,40,30]:[120,50,120])}catch(e){}const cv=document.getElementById("c2");if(cv){cv.classList.remove("hit","win");void cv.offsetWidth;cv.classList.add(g?"win":"hit")}toast((g?SARC.win:SARC.bad)[Math.floor(Math.random()*5)%(g?SARC.win:SARC.bad).length])}mood(plan.outcome==="saved"||plan.outcome==="absurd_win"?"joy":plan.outcome==="backfire"?"dizzy":"sad",0);if(plan.outcome==="chaotic_fail"||plan.outcome==="backfire")S.smoke=1;S.flash=1;break}}
 begin();S.curStep=()=>cur;
 S.update=dt=>{S.t+=dt;Object.values(S.props).forEach(q=>{q.z=(q.z||0)*(1-Math.min(1,dt*6));if(q.tr)while(q.tr.length&&S.t-q.tr[0].t>.14)q.tr.shift()});S.shake=Math.max(0,S.shake-dt*40);S.wob=Math.max(0,S.wob-dt*1.6);S.flash=Math.max(0,S.flash-dt*1.4);
  if(S.moodT>0){S.moodT-=dt;if(S.moodT<=0&&S.mood==="panic")S.mood="idle"}
  S.cos.forEach(o=>o.a+=dt);S.cos=S.cos.filter(o=>o.a<o.l);
  if(S.res)S.res.a+=dt;
  if(S.stamp){S.stamp.a+=dt;if(!S.stamp.hit&&S.stamp.a>.4){S.stamp.hit=1;S.shake=18;S.frz=.1;Snd.boom()}}
  if(S.frz>0){S.frz-=dt;return}
  if(S.smoke&&Math.random()<dt*12)S.parts.push({k:"s",z:Math.random(),x:600+S.po.x+(Math.random()-.5)*70,y:250+S.po.y,vx:(Math.random()-.5)*30,vy:-55-Math.random()*40,l:1.5,c:"#8a8a96",s:12+Math.random()*8});
  S.parts.forEach(q=>{q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.k==="s"?-10:700)*dt;q.l-=dt});S.parts=S.parts.filter(q=>q.l>0);if(S.parts.length>260)S.parts.splice(0,S.parts.length-260);
  if(S.fin)return;S.st+=dt;const k=Math.min(1,S.st/cur.dur),p=S.props[cur.prop];
  if(p&&["enter","move_to","aim","launch","jump","attach","pull"].includes(cur.type)){const L=cur.type==="launch",J=cur.type==="jump",e=ease(L?k*k:k);
   p.x=cur.ox+(cur.x-cur.ox)*e;p.y=cur.oy+(cur.y-cur.oy)*e-(L?Math.sin(k*Math.PI)*70:J?Math.sin(k*Math.PI)*110:0);p.z=L||J?Math.sin(k*Math.PI):Math.max(p.z||0,.15*Math.sin(k*Math.PI));(p.tr||(p.tr=[])).push({x:p.x,y:p.y,r:p.r,t:S.t});if(p.tr.length>10)p.tr.shift();
   if(L){p.r+=16*dt;bu(p.x,p.y,1)}
   if(cur.type==="pull"){S.po.x=cur.pox+(p.x-cur.ox);S.po.y=(p.y-cur.oy)*.5}
   if(cur.type==="attach"&&k>=1)p.stuck=1}
  else if(p&&cur.type==="spin"){p.r+=22*dt;S.shake=Math.max(S.shake,3);if(Math.random()<dt*50)S.parts.push({x:p.x+40,y:p.y+Math.random()*40-20,vx:300,vy:-20,l:.5,c:"#c9f0ff",s:6})}
  else if(p&&cur.type==="spray"&&Math.random()<dt*90)S.parts.push({x:p.x+30,y:p.y,vx:260+Math.random()*120,vy:-120+Math.random()*60,l:.7,c:"#53d3e6",s:6});
  const dpx=S.po.x-S.lpx;if(dpx){S.lpx=S.po.x;Object.values(S.props).forEach(q=>{if(q.stuck)q.x+=dpx})}
  if(S.st>=cur.dur){S.i++;begin()}};
 S.draw=c=>{c.save();bg(c,sc);
  if(S.shake>0)c.translate((Math.random()-.5)*S.shake,(Math.random()-.5)*S.shake);
  const bob=Math.round(Math.sin(S.t*6)*3/2)*2,ok=S.res&&(S.res.o==="saved"||S.res.o==="absurd_win"),wx=Math.sin(S.t*55)*S.wob*7;
  // the disaster (with reactions: wobble on hits, smoke/boom when it goes wrong, check when solved)
  c.fillStyle="rgba(0,0,0,.35)";c.fillRect(534+S.po.x,327,132,22);
  sp3(c,sc.q,600+S.po.x+wx,285+S.po.y+bob,144,0,S.res&&!ok?.25:0);if(S.res){if(ok)sp3(c,"check",690+S.po.x,215,72,0,.4);else if(Math.floor(S.t*8)%2)sp3(c,"boom",600+S.po.x,270,168,0,.6)}
  // the hero (holds the first selected item until he uses it)
  const heldP=S.held&&S.props[S.held];person3d(c,HERO.x,HERO.y,{m:S.mood,t:S.t,hold:!!(heldP&&heldP.vis)});
  Object.values(S.props).forEach(p=>{if(!p.vis)return;const held=S.held===p.id&&!(cur&&cur.prop===p.id&&cur.type==="enter"),px=held?HAND.x:p.x,py=held?HAND.y+Math.sin(S.t*3)*2:p.y;
   {const hh=Math.max(0,330-(py+34)),sh=Math.max(.3,1-hh/260)*(1+(p.z||0)*.25);c.fillStyle="rgba(0,0,0,"+(.34*Math.max(.35,sh)).toFixed(3)+")";c.fillRect(Math.round(px+(p.z||0)*6-26*sh),Math.max(py+34,330)-Math.round(5*sh),Math.round(52*sh),Math.round(10*sh));}
   if(p.tr&&p.tr.length&&!held){p.tr.forEach((g,i)=>{const a=(1-(S.t-g.t)/.14)*.3;if(i%2||a<=0||Math.hypot(g.x-px,g.y-py)<8)return;c.globalAlpha=a;sp(c,p.icon,g.x,g.y,72,g.r)});c.globalAlpha=1}   // light motion trail (sprites only, text is never blurred)
   sp3(c,p.icon,px,py,72,held?0:p.r,held?0:p.z||0);
   if(!String(p.label||"").trim())return;const lb=lay(c,p.label,120,2,15,11),ph=lb.Ls.length*lb.z*1.3+12;panel(c,px,py+46+ph/2,Math.min(126,lb.w+18),ph,"rgba(5,5,10,.8)","#1de9ff");txt(c,p.label,px,py+46+ph/2,15,"#fff",null,116,2)});
  S.parts.forEach(q=>{if(q.k==="s"){c.globalAlpha=Math.max(0,q.l/1.5)*.55;c.fillStyle=q.c;c.beginPath();c.arc(q.x,q.y,q.s*(1+(1.5-q.l)*.9)*(1+(q.z||0)*.4),0,6.3);c.fill();c.globalAlpha=1;return}
   c.fillStyle=q.c;c.globalAlpha=Math.max(0,q.l);c.strokeStyle="#000";c.lineWidth=2;{const zz=q.z==null?.5:q.z,sx=Math.round(q.x/4)*4,sy=Math.round(q.y/4)*4,ss=Math.max(4,Math.round((q.s*(.8+zz*.7))/4)*4);c.fillStyle="rgba(8,6,24,.55)";c.fillRect(sx+3,sy-2,ss,ss);c.fillStyle=q.c;c.fillRect(sx,sy,ss,ss);c.fillStyle="rgba(255,255,255,"+(.25+zz*.25)+")";c.fillRect(sx,sy,ss,2);c.strokeRect(sx,sy,ss,ss)}});c.globalAlpha=1;
  fgDraw(c,sc);
  S.cos.forEach(o=>{const s=Math.min(1,o.a*7)*(1+Math.sin(o.a*30)*.04);c.save();c.translate(o.x,o.y);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=5;burst(c,0,0,84,o.a*.6,10);c.fill();c.stroke();txt(c,o.t,0,0,26,"#d3162b","#fff",118,2);c.restore()});
  if(S.stamp){const y=Math.min(210,-100+S.stamp.a*900);c.save();c.translate(400,y);c.rotate(-.14);c.fillStyle="#d3162b";c.strokeStyle="#000";c.lineWidth=6;c.fillRect(-230,-50,460,100);c.strokeRect(-230,-50,460,100);txt(c,"ممنوع!",0,0,48,"#fff","#000",420,1);c.restore()}
  // mood lighting: warm glow when solved, red pulse when it went wrong, white flash on impact
  if(S.res){const g=c.createRadialGradient(600,260,20,600,260,420);g.addColorStop(0,ok?"rgba(61,220,132,.26)":"rgba(255,75,92,"+(.2+Math.sin(S.t*8)*.07)+")");g.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=g;c.fillRect(0,0,W,H)}
  if(S.flash>0&&S.res){c.fillStyle="rgba(255,255,255,"+(S.flash*.35)+")";c.fillRect(0,0,W,H)}
  if(S.res){const k=Math.min(1,S.res.a*4),col={saved:"#3ddc84",absurd_win:"#ffc933",backfire:"#ff8a2a",chaotic_fail:"#ff4b5c"}[S.res.o];const m=lay(c,S.res.t,640,2,26,16);
   c.save();c.translate(400,62);c.scale(k,k);panel(c,0,0,680,Math.max(60,m.Ls.length*m.z*1.3+22),col,"#000",col);txt(c,S.res.t,0,0,26,"#0a0a0f",null,640,2);c.restore()}
  c.restore()};
 return S}

function introDraw(c,t,sc,sk){
 bg(c,sc);
 const gl=c.createRadialGradient(570,250,10,570,250,280);gl.addColorStop(0,"rgba(255,225,77,.3)");gl.addColorStop(1,"rgba(0,0,0,0)");c.fillStyle=gl;c.fillRect(0,0,W,H);
 const z=.55+Math.min(1,t/1)*.45,j=t>1.1?Math.sin(t*50)*3:0;c.fillStyle="rgba(0,0,0,.35)";c.beginPath();c.ellipse(570,350,90*z,14,0,0,6.3);c.fill();sp(c,sc.q,570+j,265+j,Math.round(190*z),0);
 person(c,HERO.x+20,HERO.y,{m:t>1.1?"panic":"idle",t});
 if(COMIC_WORDS&&t>1.1){if(!sk.f){sk.f=1;Snd.snap()}const s=Math.min(1,(t-1.1)*6);c.save();c.translate(655,178);c.scale(s,s);c.fillStyle="#fff";c.strokeStyle="#000";c.lineWidth=6;burst(c,0,0,90,t*.4,9);c.fill();c.stroke();txt(c,sc.c,0,0,32,"#d3162b","#fff",126,2);c.restore()}
 const m=lay(c,sc.t,700,2,32,18);const ph=Math.max(56,m.Ls.length*m.z*1.3+24);
 panel(c,400,16+ph/2,732,ph,"rgba(5,5,10,.78)","#1de9ff","#1de9ff");txt(c,sc.t,400,16+ph/2,32,"#fff",null,700,2)}


/* ===== DEPTH (3D pixel art on the stage): extruded sprites/characters, Z-aware shadows and particles ===== */
const SD={};
function sprDark(id){if(SD[id])return SD[id];const a=sprC(id),cv=document.createElement("canvas");cv.width=cv.height=a.width;const x=cv.getContext("2d");x.drawImage(a,0,0);x.globalCompositeOperation="source-atop";x.fillStyle="rgba(10,6,28,.62)";x.fillRect(0,0,a.width,a.width);return SD[id]=cv}
/* extruded sprite: stacked dark copies form the side thickness, the lit front sits on top; z (0..1) brings it toward the camera */
function sp3(c,id,x,y,sz,r,z){z=z||0;const s=sz*(1+.34*z),k=s/sprC(id).width,d=Math.max(2,Math.round(2+z*2)),q=Math.round(r/1.5708)*1.5708;c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));if(r)c.rotate(q);const D=sprDark(id),f=sprC(id);
 for(let i=d;i>=1;i--)c.drawImage(D,-s/2+i*k*.5,-s/2-i*k*.34,s,s);c.drawImage(f,-s/2,-s/2,s,s);c.restore()}
const PCV=document.createElement("canvas"),DCV=document.createElement("canvas");PCV.width=DCV.width=260;PCV.height=DCV.height=260;
/* the hero as a 3D pixel figure: rendered to a small buffer, tilted/turned (scaleX), extruded with a dark side copy, with a floor-bound shadow that shrinks with height */
function person3d(c,x,y,o){const m=o.m||"idle",t=o.t||0,a=Math.sin(t*(m==="panic"?9:1.1))*(m==="panic"?.45:.3),ca=Math.cos(a),jump=m==="joy"?Math.abs(Math.sin(t*7))*16:0;
 const pc=PCV.getContext("2d");pc.setTransform(1,0,0,1,0,0);pc.clearRect(0,0,260,260);person(pc,130,230,Object.assign({},o,{noShadow:1}));
 const dc=DCV.getContext("2d");dc.globalCompositeOperation="source-over";dc.clearRect(0,0,260,260);dc.drawImage(PCV,0,0);dc.globalCompositeOperation="source-atop";dc.fillStyle="rgba(10,6,28,.6)";dc.fillRect(0,0,260,260);
 c.save();c.fillStyle="rgba(0,0,0,"+(.42-jump*.012).toFixed(3)+")";{const sw=Math.round(2*(46-jump*.9)*(.85+.15*ca));c.fillRect(Math.round(x+Math.sin(a)*6-sw/2),y-1,sw,Math.round(11-jump*.2))}
 c.imageSmoothingEnabled=false;const ox=x-130,oy=y-230,sx=Math.sin(a);
 c.translate(x,0);c.scale(.82+.18*ca,1);c.translate(-x,0);
 for(let i=7;i>=1;i--)c.drawImage(DCV,ox+i*(.55+sx*.9),oy-i*.35);
 c.drawImage(PCV,ox,oy);c.restore()}

/* ITEM CATALOG: every non-base item is drawn from this fixed local list (name + description + drawing written together). Nothing here is made up by the AI. */
if(window.ICG)Object.keys(ICG).forEach(k=>{SPEC["c_"+k]={g:ICG[k]}});
function citem(ic){const c=window.IC&&IC.cat[ic];return c&&SPEC["c_"+ic]?{id:"c"+ic,n:c[0],d:c[1],b:"حسب الموقف",sp:"c_"+ic,w:1,h:1,tmp:1,cat:1}:null}

/* ===== relevance: items that do the same job count as valid solutions; every shelf item comes from the problem's own place ===== */
const FG=[["tissue","news","towel","cotton","shmagh","sock","pillow","shirt","paper"],["water","bucket","cup","ice","cleaner","milk"],["fan","ice","umb","paper","book","folder"],
 ["tape","gum","honey","peg","nail","cream"],["rope","yarn","shmagh","tape","pliers"],["stick","broom","ruler","wand","rope","magnet","plank","ladder"],
 ["phonelight","torch","lantern","candle","lens","bulb","mirror","charcoal"],["horn","drum","alarm","phone","nokia","remote","pad"],["phone","nokia","colleague","charger"],
 ["broom","brush","cleaner","towel","tissue","kglove","bucket"],["dates","karak","coffee","dallah","sandwich","bread","honey","sugar","cardamom","rice","egg","cup","cream","milk"],
 ["bone","fish","ball","teddy","sandwich","dates"],["wrench","pipe","pliers","hammer","nail","jack","plunger","key","oil"],["umb","glove","facemask","glasses","mask","lid","box","plank","flag","kglove"],
 ["ladder","plank","jack","chair","box","brick","stone","pillow"],["pump","balloon","fan"],["perfume","flower","teddy","mirror","coin","mask","cd","gum","bakhoor"],
 ["stove","oven","charcoal","wood","bakhoor","candle","knife"],["bat","ball","stone","brick","glove","stick","hammer"],["lid","box","bag","briefcase","shirt","plate"]];
const PPOOL=[["rope","jack","wrench","pump","umb","water","ice","bone","ball","phone","nokia","horn","key","charger","bag","coin","shoe","stone","flag","fan","towel","sand","plank","ladder","sandwich","glasses"],
 ["paper","folder","files","tissue","phone","charger","ruler","book","colleague","cd","mobo","remote","coffee","cup","tape","pliers","briefcase","lens","box","fan","cleaner","towel","shirt","gum","glasses","alarm","mirror","pad"],
 ["dallah","coffee","dates","karak","tissue","towel","fan","bakhoor","perfume","cup","shmagh","pillow","phonelight","rope","tape","spoon","plate","sugar","cardamom","bread","rice","remote","chair","mirror","broom","bucket","teddy"],
 ["balloon","drum","horn","flower","mirror","candle","perfume","cd","mask","teddy","plate","cup","tape","rope","flag","phone","remote","pad","sugar","cream","dates","coffee","tissue","fan","shoe","stick","towel"],
 ["bag","briefcase","coin","phone","charger","shoe","shirt","glasses","mirror","perfume","sandwich","cup","tissue","lens","flower","teddy","key","facemask","box","cd","pad","tape","gum","wand","pump"],
 ["hammer","pliers","nail","peg","wrench","pipe","plunger","jack","plank","ladder","rope","tape","oil","magnet","torch","bucket","brush","cleaner","glove","key","brick","stone","box","sand","pump","glasses","facemask","mobo"],
 ["wood","charcoal","stove","lantern","torch","compass","rope","peg","sand","camel","dallah","karak","dates","water","bucket","knife","ice","umb","fan","shmagh","sandwich","bone","lid","plank","jack","pump","stick","towel"],
 ["stove","oven","knife","spoon","plate","lid","oil","egg","rice","bread","onion","sugar","cardamom","milk","cream","honey","kglove","towel","cleaner","tissue","bucket","water","ice","fan","cup","sandwich","coffee","dallah","brush"]];
const ikey=it=>it.cat?String(it.sp).slice(2):(window.IC&&IC.idFor(it.n,it.sp,it.id))||it.id;
function fitOf(sc){if(sc._fit)return sc._fit;const keys=new Set((sc.good||[]).map(id=>{const i=getItem(id);return i&&ikey(i)}).filter(Boolean)),fit=new Set(keys);
 FG.forEach(g=>{if(g.some(k=>keys.has(k)))g.forEach(k=>fit.add(k))});
 (sc.bad||[]).forEach(id=>{const i=getItem(id),k=i&&ikey(i);if(k&&!keys.has(k))fit.delete(k)});return sc._fit={keys,fit}}
const fits=(sc,id)=>{const i=getItem(id);return!!i&&fitOf(sc).fit.has(ikey(i))};
const GI={};function getItem(id){const b=D.it.find(x=>x.id===id);if(b)return b;if(GI[id])return GI[id];if(/^c[a-z]+$/.test(id||"")){const x=citem(id.slice(1));if(x)return GI[id]=x}return null}
