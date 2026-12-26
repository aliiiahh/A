"use strict";
/* ===== CINE3D · HOW IT HAPPENS =====
   A problem is not a photograph of the damage: it happens. The hand-written scenes (scenebank3d.js) say how, in their beats: a beat that starts
   with ^ comes BEFORE the hit, and is over by then:
     ^X drive dx,dz      a car comes from there on its wheels, and it happens to it as it rolls (it slides to a stop in its place)
     ^X loop             a car goes round the roundabout behind the stage before it comes out of it, onto the stage
     ^X from dx,dz [run] somebody walks (or runs) in from there
     ^X on Y [dx,dz,dy]  it stands on Y first; at the hit it slides over the edge and falls to its place
     ^X hand P           it is in P's hands first; at the hit it slips out of them and falls (or flies away)
     ^X above h          it hangs h higher; at the hit it comes down
     ^P sit S [down]     P sits on S (down: he stands next to it first, and sits down on it without looking); at the hit S gives way and P lands on the floor
     ^X wait             it has been so all along (they were asleep before it began)
     X leave dx,dz [s]   (without ^) it stands there first, and once it happens it drives (walks) off to its place
   Everybody and everything ends exactly where the layout has them, so the film of the fix starts from the picture the players were left with.
   A cause that would run through somebody is left out: then it simply happens in its place, as before. */
const CAUSE=(()=>{
const PI=Math.PI,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot;
const PRE=/^(drive|loop|from|on|hand|above|sit|wait)$/,POST=/^(leave)$/;
/* the beats of a scene: those that come before the hit, and the rest as they were */
function split(beats){const pre=[],post=[];String(beats||"").split(";").map(s=>s.trim()).filter(Boolean).forEach(b=>{const m=b.replace(/^\^\s*/,"").match(/^(\S+)\s+(\S+)\s*(.*)$/);
  if(m&&(b[0]==="^"&&PRE.test(m[2])||b[0]!=="^"&&POST.test(m[2])))pre.push({x:m[1],v:m[2],a:m[3].trim().split(/\s+/).filter(Boolean)});else if(b[0]!=="^")post.push(b)});return{pre,post}}
/* when it happens: soon if nothing leads up to it, later if something does */
const hitAt=pre=>!pre.length?1.25:pre.some(p=>p.v==="loop")?3.6:pre.some(p=>/^(drive|from)$/.test(p.v))?2.7:2.2;
/* E: what intro() has: {W,F,hit,who,posAt,yawAt,walk,pose,face,state,holdP,mkCheck}
   → {land: when each thing has landed (its trouble shows then), pts: points the close-up must hold too, moved: who was somewhere else, busy: whose pose is already told, t0: when the close-up begins} */
function run(E,pre){const {W,F,hit,who,walk,pose,face,mkCheck}=E,out={land:new Map(),pts:[],moved:new Set(),busy:new Set(),lead:.08,late:0};
 const num2=s=>{const q=String(s||"").split(",").map(Number);return q.length===2&&q.every(isFinite)?q:null};
 const eng=(c,B,a,b)=>{(c.engs=c.engs||[]).push([a,b,[].concat(B)])};
 const riders=A=>(A.riders||[]).map(r=>F.cueOf(r)).filter(Boolean);
 // the keys of whoever rides on it, moved as it moves
 const carry=(A,c)=>riders(A).forEach(r=>{const x=r.A.x-A.x,z=r.A.z-A.z,y=r.A.y-A.y,ya=r.A.yaw;r.P=c.P.map(k=>{const a=k.w!=null?k.w-A.yaw:0,cs=Math.cos(a),sn=Math.sin(a);return Object.assign({},k,{x:k.x+x*cs+z*sn,z:k.z-x*sn+z*cs,y:(k.y||0)+y})});if(c.P.some(k=>k.w!=null))r.Y=c.Y.map(k=>Object.assign({},k,{v:k.v-A.yaw+ya}))});
 const clean=(c,t0,t1,ign)=>{const CK=mkCheck(F,W);for(let t=t0;t<=t1;t+=.09){const me=CK.at(c,t);for(const d of F.cues){if(d===c||ign&&ign.includes(d.A)||W.FLAT.test(d.A.k)||d.A.sup===c.A||c.A.sup===d.A)continue;const o=CK.at(d,t);if(!o||!o.length||!me.length)continue;const m=W.sepA(null,null,0,0,me,o);if(m&&m.o>.06)return d.A}}return null};
 // whoever stands in the road of what is coming stands back first, and steps up once it has stopped
 const aside=(c,t0,t1)=>{for(let n=0;n<4;n++){const B=clean(c,t0,t1);if(!B)return true;const d=F.cueOf(B);if(!B.per&&!B.ani||B.sup||d.back||out.moved.has(d))return false;d.back=1;const keep=[d.P,d.Y,d.Q,d.gs];let ok=false;
   for(const z of[3.3,2.7,3.9,-3.6]){for(const dx of[0,.8,-.8,1.8,-1.8]){const q={x:cl(B.x+dx,-9,9),z};if(!W.free(q.x,q.z,.7,[B]))continue;d.P=[{t:0,x:q.x,z:q.z,y:0}];d.Y=[{t:0,v:Math.atan2(c.A.x-q.x,c.A.z-q.z),d:0}];d.Q=[{t:0,v:"stand"}];d.gs=null;if(clean(c,t0,t1,W.A.filter(k=>k!==B)))continue;const pa=W.path(q,{x:B.x,z:B.z},[B]);if(!pa)continue;const te=walk(d,t1+.15,pa,2.6,"walk");pose(d,te,"stand");face(d,te,B.yaw,.3);out.moved.add(d);d.at=te;ok=true;break}if(ok)break}
   if(!ok){[d.P,d.Y,d.Q,d.gs]=keep;return false}}return !clean(c,t0,t1)};
 const undo=(c,k)=>{[c.P,c.Y,c.Q,c.S,c.roll]=k;riders(c.A).forEach(r=>{r.P=[{t:0,x:r.A.x,z:r.A.z,y:r.A.y}];r.Y=[{t:0,v:r.A.yaw,d:0}]})};
 // a fall to its place: down faster and faster, a hop as it lands
 const fall=(c,t,from,y0,over)=>{const A=c.A,h=Math.max(.05,y0-(A.y||0)),d=cl(Math.sqrt(h)*.34,.16,.62),P=[{t:0,x:from.x,z:from.z,y:y0},{t:t-(over?.3:0),x:from.x,z:from.z,y:y0}];if(over)P.push({t,x:over.x,z:over.z,y:y0,ei:1});
  P.push({t:t+d,x:A.x,z:A.z,y:A.y||0,g:1});if(h>.7){const b=Math.min(.28,h*.09);P.push({t:t+d+.22,x:A.x,z:A.z,y:A.y||0,arc:b})}c.P=P;return t+d};
 for(const b of pre){const A=who(b.x),c=A&&F.cueOf(A);if(!c||out.moved.has(c)&&b.v!=="hand")continue;const v=b.v,keep=[c.P,c.Y,c.Q,c.S,c.roll],x=A.x,z=A.z,y=A.y||0;
  if(v==="drive"){const q=num2(b.a[0])||[-9,0],te=hit+.55;c.P=[{t:0,x:x+q[0],z:z+q[1],y},{t:te,x,z,y,eo:1}];c.roll=0;carry(A,c);if(!aside(c,0,te)){undo(c,keep);continue}
   out.moved.add(c);c.rollT=te;F.addFx("dust",hit-.05,te+.7,{a:"world",p:[x-Math.sign(-q[0]||1)*W.box(A).hx*.8,.05,z]},{col:0xcfc8bc,s:.8});F.snd(.1,"roar")}
  else if(v==="loop"){// (round the island behind the stage, from its far side: back, left, front, and out of it onto the stage, the tail sliding)
   const L=W.env.loop;if(!L)continue;const [cx,cz,r]=L,te=hit+.5,D=PI/180,a0=-40*D,a1=-228*D,q0={x:cx+Math.cos(a1)*r,z:cz+Math.sin(a1)*r},tx=Math.sin(a1),tz=-Math.cos(a1),k=hyp(x-q0.x,z-q0.z)*.42,q1={x:q0.x+tx*k,z:q0.z+tz*k},q2={x:x-Math.cos(A.yaw)*k,z:z+Math.sin(A.yaw)*k},pts=[];
   for(let i=0;i<=44;i++){const a=a0+(a1-a0)*i/44;pts.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r])}
   for(let i=1;i<=22;i++){const u=i/22,m=1-u;pts.push([m*m*m*q0.x+3*m*m*u*q1.x+3*m*u*u*q2.x+u*u*u*x,m*m*m*q0.z+3*m*m*u*q1.z+3*m*u*u*q2.z+u*u*u*z])}
   const Lg=[0];for(let i=1;i<pts.length;i++)Lg.push(Lg[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=Lg[Lg.length-1],slow=7,vv=(T-slow+2*slow)/te,P=[],Y=[];let w0=null;
   // (at one speed, then the last seven metres slower and slower)
   const tm=l=>{const f=T-slow;if(l<=f)return l/vv;const u=(l-f)/slow;return f/vv+(1-Math.sqrt(1-u))*2*slow/vv};
   pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];let w=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);if(i===pts.length-1)w=A.yaw;if(w0!=null)w=w0+(((w-w0)%(2*PI)+3*PI)%(2*PI)-PI);w0=w;P.push({t:tm(Lg[i]),x:p[0],z:p[1],y,w})});
   const sh=A.yaw-P[P.length-1].w;P.forEach((p,i)=>{p.w+=sh;Y.push(i?{t:P[i-1].t,v:p.w,d:p.t-P[i-1].t,lin:1}:{t:0,v:p.w,d:0})});
   c.P=P;c.Y=Y;c.roll=0;c.odo=1;carry(A,c);if(!aside(c,0,te)){undo(c,keep);c.odo=0;continue}out.moved.add(c);c.rollT=te;out.pts.push([x-2.4,.4,z-1]);F.addFx("dust",hit-.5,te+.7,{a:"world",p:[x-W.box(A).hx*.9,.05,z]},{col:0xcfc8bc,s:.9});F.snd(.1,"roar");F.snd(hit-.5,"screech")}
  else if(v==="from"){const q=num2(b.a[0])||[-5,0],run=b.a[1]==="run",s={x:cl(x+q[0],-10.8,10.8),z:cl(z+q[1],-4,3.9)};if(A.sup||!W.free(s.x,s.z,.6,[A]))continue;const pa=W.path(s,{x,z},[A]);if(!pa)continue;let L=0;for(let i=1;i<pa.length;i++)L+=hyp(pa[i].x-pa[i-1].x,pa[i].z-pa[i-1].z);const sp=run?4.4:2.5,t0=Math.max(.05,hit-L/sp-.1);c.P=[{t:0,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:Math.atan2(pa[1].x-s.x,pa[1].z-s.z),d:0}];const te=walk(c,t0,pa,sp,run?"run":"walk");pose(c,te,"stand");face(c,te,A.yaw,.25);out.moved.add(c)}
  else if(v==="on"||v==="above"){let S=null,p={x,z},y0=y+(+b.a[0]||2);if(v==="on"){S=who(b.a[0]);if(!S||S===A)continue;const q3=String(b.a[1]||"").split(",").map(Number),q=q3.length>1&&q3.every(isFinite)?q3:[0,0],sb=W.box(S);p={x:S.x+q[0],z:S.z+q[1]};const s0=S.I.st,c0=S.I.ctx,t0=S.I.t0;S.I.ctx=Object.assign({},c0,{fx:null});S.I.set(W.RES.calm[S.st0]||S.st0);y0=Math.max(.3,W.topAt(S,p.x,p.z))-.01+(q[2]||0);S.I.set(s0);S.I.ctx=c0;S.I.t0=t0;
    // over which edge: the one nearer to where it ends up
    const dx=x-p.x,dz=z-p.z,l=hyp(dx,dz)||1,me=Math.max(W.box(A).hx,W.box(A).hz);let o={x:p.x,z:p.z};for(let k=0;k<60&&W.cdist(sb,o.x,o.z)<me*.35;k++){o.x+=dx/l*.08;o.z+=dz/l*.08}out.land.set(A,fall(c,hit,p,y0,o));eng(c,[S].concat(S.riders||[]),0,hit+1.2)}
   else out.land.set(A,fall(c,hit,p,y0));
   carry(A,c);out.moved.add(c);out.pts.push([p.x,y0+.9,p.z]);out.lead=Math.max(out.lead,.75)}
  else if(v==="hand"){const P=who(b.a[0]),pc=P&&F.cueOf(P);if(!pc||!P.per)continue;const k=A.I.g.scale.x,up=/^(balloon)$/.test(A.k)?0:-.32*Math.min(1,k),fly=A.st0==="flying",t2=hit+(fly?1.7:.5);c.held={c:pc,up,t1:hit,t2,g:fly?0:1,yaw:1};if(!out.busy.has(P))pose(pc,0,b.a[1]||"carry");pc.noBox=1;eng(c,[P].concat(P.sup||[],P.riders||[]),0,t2+.2);out.land.set(A,fly?hit:t2-.06);out.moved.add(c);out.pts.push([P.x,2.6,P.z]);out.lead=Math.max(out.lead,.75)}
  else if(v==="sit"){const S=who(b.a[0]),sc=S&&F.cueOf(S),down=b.a[1]==="down";if(!S||!A.per||A.sup)continue;const s0=S.I.st,c0=S.I.ctx,t0=S.I.t0;S.I.ctx=Object.assign({},c0,{fx:null});S.I.set(W.RES.calm[S.st0]||S.st0);const top=Math.max(.3,W.topAt(S,S.x,S.z)),k=A.I.bs*A.I.g.scale.y;S.I.set(s0);S.I.ctx=c0;S.I.t0=t0;const y0=Math.max(0,top-k*.38);
   const bk=down?{x:S.x+Math.sign(x-S.x||1)*(W.box(S).hx+.55),z:S.z+.15}:null;
   c.P=(down?[{t:0,x:bk.x,z:bk.z,y:0},{t:hit-1.0,x:bk.x,z:bk.z,y:0},{t:hit-.35,x:S.x,z:S.z+.1,y:y0,ez:1}]:[{t:0,x:S.x,z:S.z+.1,y:y0}]).concat([{t:hit,x:S.x,z:S.z+.1,y:y0},{t:hit+.42,x,z,y:0,arc:down?.9:.35}]);c.Y=[{t:0,v:S.yaw,d:0},{t:hit,v:A.yaw,d:.42}];c.Q=(down?[{t:0,v:"stand"},{t:hit-.8,v:"sit"}]:[{t:0,v:"sit"}]).concat([{t:hit-.02,v:"panic"},{t:hit+.36,v:A.st0==="sit"?"sitf":A.st0}]);eng(c,[S].concat(S.riders||[]),0,hit+1);out.busy.add(A);out.moved.add(c);out.pts.push([S.x,3.2,S.z]);out.lead=Math.max(out.lead,.6);F.snd(hit+.4,"boom")}
  else if(v==="wait"){if(A.per||A.ani){c.Q=[{t:0,v:A.st0}];out.busy.add(A)}else{c.S=[{t:0,v:A.st0,md:0}];out.land.set(A,0)}}
  else if(v==="leave"){const q=num2(b.a[0])||[-6,0],d=cl(+b.a[1]||2.4,1,5),car=A.fam==="vehicle";if(car){c.P=[{t:0,x:x+q[0],z:z+q[1],y},{t:hit,x:x+q[0],z:z+q[1],y},{t:hit+d,x,z,y,ez:1}];c.roll=0;carry(A,c);if(!aside(c,0,hit+d)){undo(c,keep);continue}c.rollT=hit+d;F.snd(hit,"roar");F.addFx("puff1",hit,hit+1.6,{a:"world",p:[x+q[0]-Math.sign(-q[0]||1)*W.box(A).hx,.4,z+q[1]]},{col:0x6a6460,s:.9});out.moved.add(c);out.late=Math.max(out.late,d);out.go=c}
   else if(!A.sup){const s={x:x+q[0],z:z+q[1]},pa=W.path(s,{x,z},[A]);if(!pa)continue;c.P=[{t:0,x:s.x,z:s.z,y:0}];c.Y=[{t:0,v:Math.atan2(W.focus.x-s.x,W.focus.z-s.z+1),d:0}];const te=walk(c,hit+.25,pa,4.4,"run");pose(c,te,A.st0==="run"?"panic":A.st0);face(c,te,A.yaw,.3);out.busy.add(A);out.moved.add(c);out.late=Math.max(out.late,te-hit)}}}
 return out}
return{split,hitAt,run}})();
if(typeof module!=="undefined")module.exports=CAUSE;
