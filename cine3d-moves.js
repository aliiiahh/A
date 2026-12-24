"use strict";
/* ===== CM: what he goes off and does with his whole body =====
   «رحت البيت وجبت كفر جديد» · «ركبت التاكسي ورحت المحطة» · «بنيت جدار» · «كتبت لوحة: ممنوع الجلوس» · «سبحت» · «زحفت» · «دفيت السيارة» · «طردت الكلب»
   The hero's own steps that take more than standing beside a thing and working on it: he leaves the picture and comes back with what he went for,
   gets on a car (out through its roof), on a camel or a cloud and really goes somewhere with it, puts up a wall or a sign with the player's
   own words on it, swims, crawls, shoves things along, chases somebody off.
   CM.make(X, E) → {step(op, oi)}: X is the film being compiled (cine3d-film.js), E the hands of cine3d-help.js. A scene that cannot be shown clean
   (nowhere to go, somebody in the way) answers false, and the step is acted out the plain way instead (VB in cine3d-film.js).
   The rules are those of all the others: nothing goes through anything, and whatever he builds or brings is one of the set from then on. */
const CM=(()=>{
const PI=Math.PI,hyp=Math.hypot,at2=Math.atan2,sgn=v=>v<0?-1:1;
const KEYS=/^(hug|trip|fetch|build|write|ride|swim|crawl|move|expel)$/;
/* where he sits (or stands) on it: [along it (its front is +x), how high his feet are, how high it is there, his pose, a hatch in its roof: where, how big] */
const SEATS={sedan:[-.4,.75,2.13,"steer",-.4,1],taxi:[-.18,.75,2.13,"steer",-.2,.86],suv:[0,1.5,2.86,"steer",0,1],pickup:[-1.55,1.71,1.71,"steer"],bus:[3.2,2.3,3.68,"steer",3.2,1],truck:[2.55,2.05,3.4,"steer",2.55,1],tanker:[2.55,2.05,3.4,"steer",2.55,1],
 police_car:[1.7,1.36,1.4,"sitf"],firetruck:[1.9,1.85,3.22,"steer",1.7,1],ambulance:[-.6,1.68,3.05,"steer",-.6,1],towtruck:[1,1.3,2.68,"steer",1,1],bulldozer:[-.3,2.1,3.46,"steer",-.3,1],crane:[2.3,1.4,2.76,"steer",2.3,1],
 bike:[-.42,1.5,1.86,"ride"],motorbike:[-.45,1.32,1.7,"ride"],cart:[0,.75,.9,"sitf"],camel:[-.1,2.97,3.35,"ride"],horse:[-.2,2.2,2.56,"ride"],cow:[0,1.9,2.29,"ride"],lion:[-.3,1.38,1.75,"ride"],sheep:[0,1.05,1.43,"ride"],goat:[0,.95,1.3,"ride"],dog:[0,.8,1.17,"ride"]},
 AIRS=/^(helicopter|drone|rocket|balloon|ufo|cloud)$/;
/* what he says as he goes, what they say while he is away, what he says as he comes back (Arabic is the source; English comes from scripts/i18n) */
const BYE=["دقيقة وأرجع!","لا تتحركون، راجع لكم!","ثواني وأنا عندكم!"],WAITS=["وينه؟!","طوّل علينا!","وينه راح؟","لا يكون نسانا؟"],BACK=["رجعت لكم!","جيت جيت!","ما طوّلت عليكم!"];
const LOOK={m:"face",p:"give",d:1.9};
function make(X,E){
 const {F,W,f,H,hc,win,h0,ops,yaw0,opt}=X,{IN,cq,big,bump,withHim,clean,here,place,goTo,offSeat,lying,follow,still,shotOf,result,say,tall,word,contact,load,carry,loosen,settled,tug,fxOf,pass,overhangs}=E,
  {face,pose,state,walk,hop,holdP,lastP,turnWay,pts3,grpPts,angL,cl,FW}=CF.K,{posAt,yawAt,stepAt,aim,fitD,goodShot,cue}=CF,ST=W.ST,AR=/[\u0600-\u06ff]/;
 const at=t=>posAt(hc,t),keep=c=>[c.P.slice(),c.Q.slice(),c.Y.slice(),c.eng,c.engT],undo=(c,k)=>{c.P=k[0].slice();c.Q=k[1].slice();c.Y=k[2].slice();c.eng=k[3];c.engT=k[4]};
 const poseAt=(c,t)=>(stepAt(c.Q,t)||{}).v||c.A.st0,one=(L,oi)=>L[(h0+oi*7>>>1)%L.length],col=()=>W.ctx.dust||W.ctx.sand||0xd8d0c0;
 // the first way of doing it (0, 1, 2…) that touches nothing; failing that the one that touches next to nothing (null: no such way, on to the next)
 function best(n,build){let b=null;for(let v=0;v<n;v++){const s=X.snap(),r=build(v),d=r?r.bad*10+(r.dear||0):0;if(r&&!d)return r;if(r&&(!b||d<b.d))b={v,bad:r.bad,d};X.back(s)}return b&&b.bad<=1?build(b.v):null}
 // hands free: whatever he is holding goes back into his bag
 const free=t=>{for(const k of["held","held2"])if(X[k]){X.ik(X[k],t,{m:"poof"});if(k==="held")F.addFx("puff1",t,t+.8,{a:"hand",c:hc},{col:0xffffff,s:.5,d:.8});X[k]=null}};
 // the picture goes with him and with what he has over his head (as high as top)
 const followTop=(t0,t1,yw,top)=>{const y=top*.5,d=(top+1.3)/2/Math.tan(16*PI/180)*1.12,a=at(t0),b=at(t1);F.shots.push({t0,t1,a:Object.assign(aim([a.x,y,a.z],yw,9,d,32),{fol:hc}),b:Object.assign(aim([b.x,y,b.z],yw*.7,9,d*.95,32),{fol:hc}),fol:hc,co:[]})};
 // from t on, the words of the step that was joined to this one
 const capAt=(t,op)=>{if(!op||!op.cap)return;const l=F.caps[F.caps.length-1];l.t1=t;F.caps.push({t0:t,t1:0,txt:op.cap,ic:op.it&&!op.it.quiet&&!op.it.ext?op.it.id:null})};
 // (with him in the way, standing there)
 const him=(p,fn)=>{E.setHP(p);try{return withHim(fn)}finally{E.setHP(null)}};
 // a thing (and whoever is on it) stays where it was taken to
 const moved=(T,dx,dz)=>{load(T).forEach(A=>{A.x+=dx;A.z+=dz});if(T===f){X.fC[0]+=dx;X.fC[2]+=dz;X.fp.x+=dx;X.fp.z+=dz}bump()};
 // he turns to us, as far as he has the room (arms down first), and holds v
 const toUs=(t,v)=>{const p=at(t),cur=yawAt(hc,t),SL=W.actSl(H.I,v),to=cl(yaw0*.4,-15,15)*PI/180;for(const a of[to,to+.35,to-.35,to+.7,to-.7,to+1.05,to-1.05,cur])if(W.posedFree(p.x,p.z,a,SL)){if(Math.abs(angL(cur,a,1)-cur)>.15){const w=turnWay(hc,t,cur,angL(cur,a,1));if(w==null)continue;face(hc,t,a,.34)}pose(hc,t+.36,v,1);return t+.36}return null};
 /* the way out of the picture: the end of the lane that is nearer to him, at a run */
 function runOut(t,sk){const p=at(t),L=[];for(const s of[1,-1])for(const z of[ST.lane,3.5,2.2]){const e={x:s*10.9,z},pts=W.path({x:p.x,z:p.z},e,[]);if(!pts)continue;let l=0,q=p;pts.forEach(r=>{l+=hyp(r.x-q.x,r.z-q.z);q=r});L.push({s,pts,l:l+Math.abs(z-ST.lane),e})}
  L.sort((a,b)=>a.l-b.l);const k=keep(hc);/* (at a run his arms swing wide: where that is too tight he walks out) */for(const [sp,g] of[[4.4,"run"],[3.3,"walk"]])for(const o of L.slice(sk||0,(sk||0)+4)){const t1=walk(hc,t,o.pts,sp,g);if(!clean([hc],t,t1-.05,1))return Object.assign(o,{t1});undo(hc,k)}return null}
 /* while he is away the picture stays with the trouble, and with somebody who is waiting for him */
 function waiting(t1,t2,dest,oi,k,via){const L=W.A.filter(A=>A.per&&!A.sup&&!lying(A)).map(A=>[A,poseAt(cq(A),t1),hyp(A.x-f.x,A.z-f.z)]).filter(q=>!/^(sit|sitf|faint|sleep|stuck|run|walk)$/.test(q[1])).sort((a,b)=>a[2]-b[2]);
  const w=L.find(([A])=>W.posedFree(A.x,A.z,A.yaw,W.actSl(A.I,"wait"),[A])),P=grpPts(W,f),A=w&&w[0];
  if(A){const c=cq(A);pose(c,t1+.16,"wait",1);pose(c,t2-.12,w[1]);F.bub(t1+.5,t2-.12,A,one(WAITS,oi));pts3(W,A).forEach(q=>P.push(q));P.push([A.x,A.I.h*A.I.g.scale.x+1.3,A.z])}
  F.cards.push({t0:t1+.1,t1:t2-.04,txt:"بعد شوي…",sub:dest?(AR.test(dest)?"في "+dest:"@ "+dest):via?(AR.test(via)?via.replace(/^(?!ال)/,"ب").replace(/^ال/,"بال"):"by "+via):""});for(let d=.35;t1+d<t2-.15;d+=.4)F.snd(t1+d,"tick");
  const top=Math.max(...P.map(q=>q[1]));P.push([W.box(f).x,Math.min(top+.9,5.6),f.z]);still(P,t1,t2,cl(yaw0*.5+(k||7),-22,22),9,A?[A]:[f],A?[f].concat(f.riders):[],[A,f].filter(Boolean).concat(f.riders),1.06)}
 // where he comes to stand again (the v-th good place round the trouble), from e
 const spotBy=(e,v,V)=>{const no=[];let s=null;for(let k=0;k<=v;k++){s=place(H,f,V||LOOK,e,no);if(!s)return null;no.push(s)}return s};
 const mid=(t0,t1)=>{const a=at(t0),b=at(t1);return cl(sgn(b.x-a.x)*31+yaw0*.25,-36,36)};
 // down with it (it is over his head), onto a free place beside him
 function down(B,cB,ta,y){const R0=Math.max(B.fp.x1-B.fp.x0,B.fp.z1-B.fp.z0)/2,p=at(ta),yw=yawAt(hc,ta);let bs=null;
  // (never between us and somebody, or in front of the trouble itself: what is behind it is counted, and the clearest place wins)
  const hw=(B.fp.x1-B.fp.x0)/2,hides=(x,z)=>B.fp.y1<1.1?0:W.A.reduce((n,A)=>{if(A===H||A===B||A.sup)return n;const b=W.box(A);if(b.y1<.5)return n;const o=Math.min(x+hw,b.x1)-Math.max(x-hw,b.x0);return n+(A.z<z&&o>.25*Math.min(2*hw,b.x1-b.x0)?A===f?2:A.per?1.5:.5:0)},0);
  const L=[];for(const d of[R0+.75,R0+1.15,R0+1.6])for(const a of[yw,yw+.6,yw-.6,yw+1.2,yw-1.2,yw+1.9,yw-1.9,yw+PI]){const x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(Math.abs(x)>=9.6-R0*.4)continue;L.push({x,z,a,dear:hides(x,z)+Math.abs(angL(yw,a,1)-yw)*.01+(d-R0)*.01})}
  // (and never so that he is walled in by it: he has to get away from there again)
  L.sort((a,b)=>a.dear-b.dear);let two=0;for(const c of L){if(bs&&(c.dear>=bs.dear||two>5))break;if(!him({x:p.x,z:p.z,yaw:c.a},()=>W.posedFree(c.x,c.z,0,B.sl,[],0))||!W.posedFree(p.x,p.z,c.a,W.actSl(H.I,"lift"),[]))continue;
   two++;const x0=B.x,z0=B.z;B.x=c.x;B.z=c.z;W.A.push(B);bump();const out=[-1,1].some(s=>W.path({x:p.x,z:p.z},{x:s*8.6,z:ST.lane},[]));W.A.pop();B.x=x0;B.z=z0;bump();if(!out)c.dear+=2;if(!bs||c.dear<bs.dear)bs=c}
  if(bs)bs.dear=bs.dear<.3?0:bs.dear;
  if(!bs)return null;face(hc,ta,bs.a,.3);hc.Q=hc.Q.filter(q=>q.t<=ta+.3);pose(hc,ta+.32,"lift",1);holdP(cB,ta+.42);cB.P.push({t:ta+.75,x:p.x+(bs.x-p.x)*.6,z:p.z+(bs.z-p.z)*.6,y:y*.55,ez:1},{t:ta+1.12,x:bs.x,z:bs.z,y:0});cB.held={c:hc,t1:ta+.42,t2:ta+1.12,up:-B.fp.y0+.1};pose(hc,ta+.42,"give",1);pose(hc,ta+.78,"put",1);pose(hc,ta+1.32,"stand");
  F.gear.push(B);F.cues.push(cB);B.x=bs.x;B.z=bs.z;W.A.push(B);bump();return bs}
 // (the thump, and what it is)
 function thump(B,bs,ta,te,ft,oi){const tl=ta+1.12;F.addFx("puff1",tl,tl+1.3,{a:"world",p:[bs.x,.12,bs.z]},{col:0xe8e0d0,s:1});F.addFx("debris",tl,tl+1.2,{a:"world",p:[bs.x,.2,bs.z]},{s:.4});F.snd(tl,"boom");F.shk.push([tl,.14,.3]);F.pop(tl+.12,word("fetch",oi,"جبته!"),{a:"world",p:[bs.x,B.fp.y1+.9,bs.z]},"#3ddc84");te=Math.max(te,tl+.95);
  F.tags.push({t0:tl+.1,t1:te+.4,id:"",txt:nameOf(ft),at:{a:"world",p:[bs.x,Math.min(3.2,B.fp.y1*.8),bs.z+.4]}});return te}
 const things=k=>{let B=opt.thing&&opt.thing({k});if(!B)return null;const w=Math.max(B.fp.x1-B.fp.x0,B.fp.z1-B.fp.z0),h=B.fp.y1;if(w>4.6||h>4.2)B=opt.thing({k,s:Math.min(4.6/w,4.2/h)});return B},palms=B=>Math.max(...W.actSl(H.I,"lift").filter(Boolean).map(b=>b.y1))+.03-B.fp.y0;
 // he is back and off whatever he rode (te): what he brought, in his hand or (a big thing) over his head and down beside him. Q: what the picture must hold
 function unpack(ft,te,oi,Q){if(!ft)return te+.4;
  if(ft.it){const it=ft.it,u=toUs(te+.05,"give")||te+.05;te=u+1.3;F.tags.push({t0:u,t1:te+.1,id:it.id,txt:it.label});F.addFx("sparkle",te-1.2,te+.1,{a:"hand",c:hc},{s:1});F.pop(te-.95,word("fetch",oi,"جبته!"),{a:"head",c:hc,dy:.9},"#3ddc84");pose(hc,te-.25,"stand");return te}
  const s=X.snap(),B=things(ft.th);if(B){const y=palms(B),p=at(te+.2),cB=cue(B,p.x,p.z,0,null,y),ta=te+.55;cB.P[0].t=te;cB.on=[te+.2,1e9];cB.eng=[te,ta+1.7];if(W.posedFree(p.x,p.z,yawAt(hc,te+.1),W.actSl(H.I,"lift"),[])&&W.posedFree(p.x,p.z,0,B.sl,[],y)){pose(hc,te+.05,"lift",1);const bs=down(B,cB,ta,y);
    if(bs&&!clean([hc,cB],te+.2,ta+1.35,1)){F.addFx("puff1",te+.15,te+1.5,{a:"world",p:[p.x,y+B.fp.y1*.5,p.z]},{col:0xffffff,s:1});F.snd(te+.18,"pop");pts3(W,B).forEach(q=>Q.push(q));Q.push([p.x,y+B.fp.y1+.2,p.z],[bs.x,Math.max(4.6,B.fp.y1+1.4),bs.z]);X.got=B;return thump(B,bs,ta,ta+1.35,ft,oi)}}
   const i=W.A.indexOf(B);X.back(s);if(i>=0&&W.A[i]===B)W.A.splice(i,1);bump()}
  ft.skip=0;return te+.4}
 // the errand he rides off on: the trip (or what he fetches), and what he brings from it
 const errand=oi=>{const a=ops[oi+1],b=ops[oi+2],F1=o=>o&&!o.by&&o.k==="fetch"&&(o.it||o.th&&opt.thing);if(!a||a.by||!(a.k==="trip"||F1(a)))return null;const ft=F1(a)?a:F1(b)?b:null;return{ft,dest:a.dest||ft&&ft.dest||"",first:a,done(){a.skip=oi+1;if(ft)ft.skip=oi+1}}};
 /* ============ he goes, and comes back (with something, or somebody's news) ============ */
 function away(op,oi){const nx=ops[oi+1],jn=op.k==="trip"&&nx&&nx.k==="fetch"&&!nx.by?nx:null,ft=op.k==="fetch"?op:jn,dest=op.dest||jn&&jn.dest||"",it=ft&&ft.it,th=ft&&!it&&ft.th&&opt.thing?ft.th:null;
  const B=th?things(th):null;if(th&&!B)return false;
  if(at(X.t).y>.06)return false;const same=X.held&&it&&X.held===it.id;
  const r=best(B?12:6,v=>{const t0=X.t,k0=X.held;if(it||B||same)free(t0+.05);const o=runOut(t0+.12,v>(B?5:3)?1:0);if(!o)return null;const t1=o.t1,t2=t1+(ft?2.05:2.35);
   if(X.held)X.ik(X.held,t1,{m:"hide"});hc.hid=(hc.hid||[]).concat([[t1,t2]]);holdP(hc,t2);hc.Y.push({t:t2-.05,v:-o.s*PI/2,d:0});pose(hc,t2-.05,"stand");const e={x:o.e.x,z:o.e.z};
   const pl=spotBy(e,v%(B?6:4));if(!pl)return null;let ta=goTo(H,hc,t2,pl,!B),cB=null,bs=null,te,y=0;if(ta==null)return null;
   if(it){X.ik(it.id,t2,{m:"hand",c:hc,h:"R"});X.held=it.id}else if(X.held)X.ik(X.held,t2,{m:"hand",c:hc,h:"R"});
   if(B){// over his head all the way, then down onto a free place beside him
    y=palms(B);hc.Q.forEach(q=>{if(q.t>=t2-.06&&q.t<=ta){q.v="lift";q.lock=1}});if(poseAt(hc,t2)!=="lift")hc.Q.push({t:t2-.05,v:"lift",lock:1});hc.Q.sort((a,b)=>a.t-b.t);
    const P=hc.P.filter(p=>p.t>=t2-.001);cB=cue(B,e.x,e.z,0,null,y);cB.P=[{t:t2-.02,x:e.x,z:e.z,y}].concat(P.map(q=>Object.assign({},q,{y})));cB.on=[t2-.3,1e9];cB.eng=[t2-.3,ta+1.7];
    if(P.some((q,i)=>i&&![0,.35,.7,1].every(u=>W.posedFree(P[i-1].x+(q.x-P[i-1].x)*u,P[i-1].z+(q.z-P[i-1].z)*u,0,B.sl,[],y))))return null;
    bs=down(B,cB,ta,y);if(!bs)return null;te=ta+1.35}
   else te=ta+.15;
   const bad=clean(B?[hc,cB]:[hc],t0+.1,t1-.05)+clean(B?[hc,cB]:[hc],t2+.02,te);return{bad,dear:bs?bs.dear:0,t0,t1,t2,ta,te,o,pl,bs,cB,y}});
  if(!r)return false;if(B)X.got=B;const {t0,t1,t2,ta,o,bs}=r;let te=r.te;
  F.bub(t0+.15,Math.min(t1-.1,t0+1.9),H,one(BYE,oi));F.snd(t0+.1,"pop");follow(hc,t0,t1,mid(t0+.12,t1),1.02);F.snd(t1-.35,"whoosh");F.addFx("puff1",t0+.15,t0+1.5,{a:"world",p:[at(t0).x,.12,at(t0).z]},{col:col(),s:.6});
  if(op.via)F.snd(t1+.2,"horn");waiting(t1,t2,dest,oi,0,op.via);
  if(jn)capAt(t2,jn);const tm=Math.max(t2+.7,ta-.55),lab=ft&&(it?it.label:"");if(B)followTop(t2,tm,mid(t2,ta),r.y+B.fp.y1);else follow(hc,t2,tm,mid(t2,ta),1.02);if(!ft)F.bub(t2+.3,Math.max(t2+1.7,ta+.6),H,one(BACK,oi));F.snd(t2+.1,"whoosh");
  if(it){const u=toUs(ta+.02,"give")||ta+.1;te=u+1.45;F.tags.push({t0:u,t1:u+1.5,id:it.id,txt:lab});F.addFx("sparkle",u,u+1.3,{a:"hand",c:hc},{s:1});F.snd(u,"pop");F.pop(u+.5,word("fetch",oi,"جبته!"),{a:"head",c:hc,dy:.9},"#3ddc84");pose(hc,te-.3,"stand");
   const P=tall(hc,ta,te,[]);P.push([at(ta).x,big(H)+1.2,at(ta).z]);still(P.concat([[at(ta).x-1.5,.6,at(ta).z],[at(ta).x+1.5,.6,at(ta).z]]),tm,te,cl(yaw0*.4,-14,14),7,[H],[f],[H],1)}
  else if(B){te=thump(B,bs,ta,te,ft,oi);const P=tall(hc,tm,te,[]);pts3(W,B).forEach(q=>P.push(q));P.push([bs.x,Math.max(4.6,B.fp.y1+1.4),bs.z]);still(P,tm,te,cl(yaw0*.4,-16,16),9,[H,B],[f],[H,B],1.06)}
  else{te=ta+.75;const P=tall(hc,tm,te,[]);grpPts(W,f).forEach(q=>P.push(q));still(P,tm,te,cl(yaw0*.4,-16,16),10,[H],[f],[H,f],1.05)}
  X.t=te;if(jn)jn.skip=oi+1;return true}
 // (what he called it himself; else what it is)
 const nameOf=o=>{const w=String(o.what||"").trim();if(w)return w;const n=typeof SSPEC!=="undefined"&&SSPEC.AR&&SSPEC.AR[o.th];return n||"جبته!"};
 /* ============ he puts something up: a wall, a tent, a sign ============ */
 // a free place for it beside the trouble (never in front of it), the v-th best, and one for him at its side: near(A, x, z) → his place there
 function site(A,v,near){const B=W.box(f),e=W.ext(B,1,0),rx=(A.fp.x1-A.fp.x0)/2,p=at(X.t),L=[];for(let x=-9.2+rx*.5;x<=9.2-rx*.5;x+=.55)for(let z=-3.4;z<2.7;z+=.55){const lo=A.fp.y1<2.1&&z>1.9,d=lo?Math.max(1.6,Math.abs(x-B.x)-e-rx):Math.abs(x-B.x)-e-rx;if(d<.55||z>1.9&&!lo&&Math.abs(x)<4.6+rx*.4)continue;L.push([Math.abs(d-.9)*.9+Math.abs(z-f.z-.2)*.6+Math.abs(x-p.x)*.2+Math.max(0,Math.abs(x)-7)*1.2,x,z])}
  L.sort((a,b)=>a[0]-b[0]);let n=0;for(const [,x,z] of L){if(!W.posedFree(x,z,0,A.sl,[],0)||hyp(x-p.x,z-p.z)<rx+.4)continue;const q=near(x,z);if(!q)continue;if(n++<v)continue;return Object.assign({x,z},q)}return null}
 function rise(A,q,t,t1,g){const c=cue(A,q.x,q.z,0,null,0);c.on=[t,1e9];if(g)c.grow=g;F.gear.push(A);F.cues.push(c);A.x=q.x;A.z=q.z;A.y=0;A.yaw=0;W.A.push(A);bump();return c}
 function build(op,oi){if(!opt.thing)return false;const k=op.th&&op.th!=="custom"?op.th:"bricks";const A0=opt.thing({k});if(!A0)return false;const s0=Math.min(1,4.4/(A0.fp.x1-A0.fp.x0),4/A0.fp.y1),SZ={},ZS=k==="bridge"?[1,.88,.78]:[1,.82,.66,.52];let A=null;const sized=s=>SZ[s]=SZ[s]||(s*s0>.99?A0:opt.thing({k,s:s*s0}));
  const SL=W.actSl(H.I,"hammer"),p0=at(X.t);if(p0.y>.06)return false;
  const DK=!!A0.I.R.deck;   // (a bridge: where he can walk over it, as long as there is such a place)
  const ends=(x,z)=>{const L=A.I.R.len*A.I.g.scale.x;return[-1,1].every(s=>Math.abs(x+s*(L+1))<=11&&W.posedFree(x+s*(L+1),z,PI/2,W.poseSl(H.I,"walk"),[A]))};
  const r=best(ZS.length*3+(DK?3:0),v=>{const u=v<ZS.length*3;A=sized(ZS[u?v/3|0:1]);const t0=X.t,q=site(A,v%3,(x,z)=>{if(DK&&u&&!ends(x,z))return null;A.x=x;A.z=z;A.y=0;A.yaw=0;W.A.push(A);bump();let g=null;try{for(const s of x>f.x?[1,-1]:[-1,1]){for(const dz of[.2,.7,-.3,1.3]){const hw=(A.fp.x1-A.fp.x0)/2;let w=null;if(A.I.R.deck){let m=hw+.9;SL.forEach(b=>b&&A.sl.forEach(c=>{if(c&&b.y0<c.y1-.01&&c.y0<b.y1-.01)m=Math.max(m,b.z1+(s>0?c.x1:-c.x0)+.05)}));w={x:x+s*m,z:z+dz*.4,yaw:s>0?-PI/2:PI/2,short:0};if(!W.posedFree(w.x,w.z,w.yaw,SL,[]))continue}   /* (nothing at the height of his hands to stop him) */
    else w=W.approach(A,{x:x+s*(hw+1.35),z:z+dz},SL,k==="tent"?.36:.05,[A]);if(!w||w.short>.5)continue;for(const k of[.25,.5,.75,1]){const sp={x:w.x+s*k,z:w.z+.05};if(!W.posedFree(sp.x,sp.z,w.yaw,W.poseSl(H.I,"stand"),[])||hyp(sp.x-p0.x,sp.z-p0.z)>.2&&!W.path({x:p0.x,z:p0.z},sp,[]))continue;g={h:{x:sp.x,z:sp.z,act:w}};break}if(g)break}if(g)break}}finally{W.A.splice(W.A.indexOf(A),1);bump()}return g});if(!q)return null;
   const ta=goTo(H,hc,t0,q.h,false);if(ta==null)return null;const te=ta+2.9;const c=rise(A,q,ta+.12,te,[ta,te-.3]);pose(hc,ta+.05,"hammer",1);pose(hc,te,"stand");return{bad:clean([hc,c],t0,te+.3),t0,ta,te,q,c}});
  if(!r)return false;const {t0,ta,te,q}=r,cp=contact(A,at(ta).x,at(ta).z,1.5);if(op.it&&op.it.quiet){free(t0);X.ik(op.it.id,Math.max(t0,ta-.35),{m:"hand",c:hc,h:"R"});X.ik(op.it.id,te+.1,{m:"poof"})}
  fxOf("build",hc,Object.assign({},CF.VB.build),A,cp,ta+.1,te-.2,oi);for(let i=0;i<6;i++){const u=ta+.35+i*(te-ta-.7)/6;F.addFx("puff1",u,u+1,{a:"world",p:[q.x+(i%2?.7:-.7),.15,q.z+.3]},{col:0xe8e0d0,s:.45})}
  const tl=te-.25;F.addFx("sparkle",tl,tl+1.3,{a:"world",p:[q.x,A.fp.y1*.7,q.z+.3]},{s:1.4});F.snd(tl,"win");F.tags.push({t0:tl,t1:te+1.1,id:"",txt:nameOf(Object.assign({},op,{what:op.what||(k==="bricks"?"جدار":"")})),at:{a:"world",p:[q.x,Math.min(3.4,A.fp.y1+.25),q.z+.3]}});
  const u=toUs(te+.05,"cheer");let tE=te+.95;if(u&&clean([hc],te,tE+.3,1)){hc.Q=hc.Q.filter(z=>z.t<te+.02);pose(hc,te+.02,"stand");}else pose(hc,tE-.1,"stand");
  shoot(t0,ta,te,tE,A,1);if(A.I.R.deck)tE=over(A,q,tE,oi);else result(f,te+.2,oi);X.t=tE;return true}
 // over it he goes: up one end of the bridge, down the other
 function over(A,q,te,oi){const R=A.I.R,sc=A.I.g.scale.x,L=R.len*sc,p=at(te),WK=W.poseSl(H.I,"walk").filter(Boolean);
  for(const s of p.x<q.x?[-1,1]:[1,-1]){const s0=X.snap(),yaw=s>0?-PI/2:PI/2,a={x:q.x+s*(L+.95),z:q.z},b={x:q.x-s*(L+1),z:q.z};if([a,b].some(o=>Math.abs(o.x)>11||!W.posedFree(o.x,o.z,yaw,WK,[A])))continue;
   const pts=W.path({x:p.x,z:p.z},a,[]);if(!pts)continue;let t=walk(hc,te,pts,2.8,"walk");const cur=yawAt(hc,t),w=angL(cur,yaw,1);if(Math.abs(w-cur)>.1){pose(hc,t,"stand");face(hc,t,w,.3);t+=.32}
   holdP(hc,t);pose(hc,t,"walk",1);const n=16,d=(2*L+1.95)/1.95,tm=t+d*.5,t1=t+d;for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,u=x-q.x;hc.P.push({t:t+d*i/n,x,z:q.z,y:Math.abs(u)<=L?R.deck(u/sc)*sc:0,up:1})}pose(hc,t1,"stand");
   const g=[hc.eng,hc.engT];hc.eng=[t-.5,t1+.3];hc.engT=[A].concat(g[1]||[]);if(clean([hc],te,t1+.2)){X.back(s0);continue}
   const P=pts3(W,A);tall(hc,te,te+.2,P);P.push([a.x,.1,a.z],[b.x,.1,b.z],[q.x,big(H)+R.deck(0)*sc+.7,q.z]);still(P,te,t1+.35,cl(yaw0*.3,-14,14),8,[H,A],[f],[H,A],1.03);F.shots[F.shots.length-1].key=[t,t1];
   F.pop(tm-.35,word("cross",oi,"نعدّي!"),{a:"head",c:hc,dy:.85},"#ffd23f");for(let u=t+.2;u<t1;u+=.52)F.snd(u,"tick");F.addFx("sparkle",t1,t1+1,{a:"feet",c:hc},{s:1});F.snd(t1,"win");result(f,t1+.1,oi);return t1+.35}
  result(f,te+.1,oi);return te}
 // the way there, then the work, with all of what he is making in it
 function shoot(t0,ta,te,tE,A,k){let ts=t0;const a=at(t0),b=at(ta);if(ta-t0>1.7&&hyp(a.x-b.x,a.z-b.z)>3){ts=ta-.4;follow(hc,t0,ts,mid(t0,ts),1)}const P=pts3(W,A);tall(hc,Math.max(ts,ta-.2),tE,P);P.push([A.x,A.fp.y1+1,A.z]);still(P,ts,tE,cl(yaw0*.35+(b.x<A.x?-9:9),-20,20),9,[H,A],[f],[H,A],1.05);F.shots[F.shots.length-1].key=[ta+.1,te]}
 function write(op,oi){if(!opt.thing)return false;const A=opt.thing({k:"placard",txt:op.txt||"تنبيه: فزعة شغّالة!"}),p0=at(X.t);if(!A||p0.y>.06)return false;const SL=W.actSl(H.I,"write");
  const r=best(7,v=>{const t0=X.t,q=site(A,v,(x,z)=>{for(const s of x>f.x?[1,-1]:[-1,1])for(const [dx,dz] of[[1.8,.62],[1.95,.85],[1.75,1.05]]){const h={x:x+s*dx,z:z+dz},yaw=at2(x-h.x,z+.1-h.z);if(!W.posedFree(h.x,h.z,yaw,SL,[])||hyp(h.x-p0.x,h.z-p0.z)>.2&&!W.path({x:p0.x,z:p0.z},h,[]))continue;return{h:Object.assign(h,{act:{x:h.x,z:h.z,yaw}}),s}}return null});if(!q)return null;
   const ta=goTo(H,hc,t0,q.h,false);if(ta==null)return null;const te=ta+2.75,c=rise(A,q,ta-.05,te,[ta+.45,te-.2]);c.eng=[ta-.1,1e9];pose(hc,ta+.12,"write",1);pose(hc,te,"stand");return{bad:clean([hc],t0,ta-.1)+clean([hc,c],ta,te+.3),t0,ta,te,q,c}});
  if(!r)return false;const {t0,ta,te,q}=r;if(op.it&&op.it.quiet){free(t0);X.ik(op.it.id,Math.max(t0,ta-.2),{m:"hand",c:hc,h:"R"});X.ik(op.it.id,te+.05,{m:"poof"})}
  F.snd(ta-.02,"pop");F.addFx("puff1",ta-.05,ta+1.2,{a:"world",p:[q.x,.12,q.z]},{col:0xe8e0d0,s:.8});for(let u=ta+.5;u<te-.25;u+=.2)F.snd(u,"scrib");F.pop(ta+.75,word("write",oi,"خربش خربش!"),{a:"head",c:hc,dy:.9});
  const ti=te-.12,tE=te+1.75;shoot(t0,ta,te,ti,A,1);F.addFx("sparkle",te,te+1.2,{a:"world",p:[q.x,2.4,q.z+.3]},{s:.8});F.pop(te+.75,"مكتوب!",{a:"world",p:[q.x,.95,q.z+.2]},"#3ddc84");F.snd(te+.05,"win");
  // (and then the sign alone, for as long as it takes to read it)
  const l=[q.x,2.3,q.z],y=cl(yaw0*.2,-7,7);F.shots.push({t0:ti,t1:tE,ins:1,key:[ti+.1,tE-.1],who:[A],co:[H],a:goodShot(W,l,y-2,1,5.2,32,[A,H]),b:goodShot(W,l,y+2,1,4.7,32,[A,H])});
  result(f,tE-.35,oi);X.t=tE;return true}
 /* ============ along the floor: swimming, crawling ============ */
 function along(op,oi){const sw=op.k==="swim",v0=op.k,SL=W.actSl(H.I,v0),p0=at(X.t);if(p0.y>.06||sw&&!opt.thing)return false;const L=[];
  for(const len of[5,4.2,3.4,2.7])for(const z of[2.8,3.3,2.3,3.8,1.7,1,.2,-1,-2.4])for(let x=-8;x<=8;x+=.8)for(const s of[1,-1]){const x1=x+s*len;if(Math.abs(x1)>8.6)continue;const m=(x+x1)/2;L.push([(5-len)*2.2+hyp(x-p0.x,z-p0.z)*.55+Math.abs(m-f.x)*.3+(z<1.9?1:0),x,z,s,len])}
  L.sort((a,b)=>a[0]-b[0]);const ok=L.filter(([,x,z,s,len])=>{for(let u=-.3;u<=len+.35;u+=.36)if(!W.posedFree(x+s*u,z,s*PI/2,SL,[],0))return false;return true}).slice(0,9);if(!ok.length)return false;
  const r=best(Math.min(6,ok.length),v=>{const t0=X.t,[,x,z,s,len]=ok[v];if(hyp(x-p0.x,z-p0.z)>.2&&!W.path({x:p0.x,z:p0.z},{x,z},[]))return null;free(t0);const ta=goTo(H,hc,t0,{x,z,act:{x,z,yaw:s*PI/2}},hyp(x-p0.x,z-p0.z)>4);if(ta==null)return null;
   const go=ta+(sw?.62:.4),d=len/(sw?1.9:1.45),te=go+d;let c=null;if(sw){const A=opt.thing({k:"pool",s:(len/2+1.55)/3.45});if(!A)return null;A.x=x+s*len/2;A.z=z;c=cue(A,A.x,z,0,null,0);c.on=[ta-.1,te+.75];F.gear.push(A);F.cues.push(c);pose(hc,ta+.05,"hop",1);hop(hc,ta+.05,.46,x,z,0,.55);pose(hc,ta+.42,"swim",1)}else pose(hc,ta+.05,"crawl",1);
   holdP(hc,go);hc.P.push({t:te,x:x+s*len,z,y:0,ez:1});pose(hc,te+.02,"stand");return{bad:clean([hc],t0,te+.5),t0,ta,go,te,x,z,s,len}});
  if(!r)return false;const {t0,ta,go,te,x,z,s,len}=r,w=word(op.k,oi,sw?"بلبلبل!":"زحف زحف!");let ts=t0;const a=at(t0);
  if(sw){F.snd(ta-.05,"pop");F.addFx("splash1",ta+.45,ta+1.7,{a:"world",p:[x,.1,z]},{s:1.5});F.snd(ta+.45,"water");F.shk.push([ta+.48,.1,.3]);for(let u=go+.2;u<te;u+=.5){F.addFx("splash1",u,u+1,{a:"at",c:hc,p:[s*1.1,.12,0]},{s:.7});F.snd(u,"water")}F.addFx("bubbles",go,te,{a:"at",c:hc,p:[s*.4,.15,0]},{s:.8});F.addFx("drip",te+.1,te+2.6,{a:"head",c:hc},{s:1});F.addFx("splash1",te,te+1.1,{a:"world",p:[x+s*len,.1,z]},{s:1});F.pop(te+.35,"هاااه!",{a:"head",c:hc,dy:.9},"#7fd0ff")}
  else{for(let u=go;u<te;u+=.42)F.addFx("puff1",u,u+1,{a:"at",c:hc,p:[-s*.6,.1,0]},{col:col(),s:.4});F.pop(te-.15,"؟",{a:"head",c:hc,dy:.7},"#7ff0ff")}
  F.pop(go+.25,w,{a:"world",p:[x+s*len*.3,2.1,z]},sw?"#7fd0ff":"#ffe14d");
  if(ta-t0>1.6&&hyp(a.x-x,a.z-z)>3){ts=ta-.35;follow(hc,t0,ts,mid(t0,ts),1)}
  const tE=te+.85,y=cl(yaw0*.3+s*10,-20,20),q0=at(ta),D=sw?8.6:7,ly=sw?1.75:1.35;F.shots.push({t0:ts,t1:tE,fol:hc,key:[go,te],who:[H],co:W.A.filter(A=>A.per||A.ani||A===f),a:Object.assign(aim([q0.x,ly,q0.z],y,13,D*1.08,34),{fol:hc}),b:Object.assign(aim([x+s*len,ly,z],y-s*5,12,D,34),{fol:hc})});
  result(f,te+.35,oi);X.t=tE;return true}
 /* ============ shoving it along ============ */
 function move(op,oi){const T=op.tgt&&op.tgt.c?here(op.tgt.c).find(A=>!A.per&&!A.ani):op.tgt||f,p0=at(X.t);if(!T||T.per||T.ani||T.sup||T.y>.3||CH.FIXED.test(T.k)&&T.k!=="tent"||W.FLAT.test(T.k)||p0.y>.06)return false;const cT=cq(T);if(!cT)return false;
  const r=best(8,v=>{const t0=X.t,no=[];let pl=null;for(let k=0;k<=v;k++){pl=place(H,T,Object.assign({},CF.VB.push,{p:"push"}),{x:p0.x,z:p0.z},no);if(!pl)return null;no.push(pl)}if(pl.P!=="push")return null;free(t0);const ta=goTo(H,hc,t0,pl,false);if(ta==null)return null;
   // along the way he faces: how far is it free, for it and for him behind it
   const ux=Math.sin(pl.act.yaw),uz=Math.cos(pl.act.yaw),L=load(T),PS=W.actSl(H.I,"push");let D=0;for(let d=.15;d<=2.41;d+=.15){if(!L.every(A=>W.posedFree(A.x+ux*d,A.z+uz*d,A.yaw,A.sl,L,A.y||0)&&Math.abs(A.x+ux*d)<9)||!W.posedFree(pl.act.x+ux*d,pl.act.z+uz*d,pl.act.yaw,PS,L))break;D=d}
   if(D<.6)return null;D=Math.min(D,T===f?1.6:2.2);const a=D/3,K=[[.5,.12],[.32,a],[.34,a],[.32,2*a],[.34,2*a],[.36,D],[.3,D]],te=ta+.1+K.reduce((s,q)=>s+q[0],0);
   pose(hc,ta+.05,"push",1);holdP(hc,ta+.1);const b=lastP(hc);let q=ta+.1;K.forEach(([d,x],i)=>{q+=d;const m=i?x:0;hc.P.push({t:q,x:b.x+ux*m,z:b.z+uz*m,y:0,ez:1})});carry(T,ta+.1,K.map(([d,x],i)=>[d,ux*(i?x:0),0,uz*(i?x:0)]));cT.roll=ta+.1;pose(hc,te,"stand");
   return{bad:clean([hc].concat(L.map(cq).filter(Boolean)),t0,te+.3),t0,ta,te,ux,uz,D,K}});
  if(!r)return false;const {t0,ta,te,ux,uz,D}=r,B=W.box(T);const lb=T===f&&win?loosen(T,ta+.9):0;[.55,1.2,1.88].forEach((d,i)=>{F.addFx("dust",ta+d,ta+d+.6,{a:"feet",c:hc},{col:col(),s:1});F.shk.push([ta+d,.12,.2]);F.snd(ta+d,"snap");if(!i)F.pop(ta+d,"هيييلا هوب!",{a:"head",c:hc,dy:.9})});tug(T,ta+.1,ta+.6);F.pop(ta+1.3,word("move",oi,"وسّعوا!"),{a:"at",c:cT},"#ff8a1e");
  F.addFx("puff1",te-.35,te+1,{a:"world",p:[B.x+ux*D,.12,B.z+uz*D]},{col:0xe8e0d0,s:1});
  if(lb)settled(T,lb);const P=grpPts(W,T);moved(T,ux*D,uz*D);grpPts(W,T).forEach(q=>P.push(q));let ts=t0;if(ta-t0>1.8){ts=ta-.4;follow(hc,t0,ts,mid(t0,ts),1)}tall(hc,ts,te,P);still(P,ts,te+.4,cl(yaw0*.35-sgn(ux)*12,-26,26),10,[H,T],T.riders.slice(),[H,T].concat(T.riders),1.06);F.shots[F.shots.length-1].key=[ta,te];result(T,te+.02,oi);X.t=te+.4;return true}
 /* ============ «برّا!» ============ */
 function expel(op,oi){const p0=at(X.t),near=(a,b)=>hyp(a.x-p0.x,a.z-p0.z)-hyp(b.x-p0.x,b.z-p0.z),ALL=op.all?W.A.filter(A=>A.per&&A!==f&&A!==H&&!A.riders.length&&cq(A)).sort(near):[];let T=op.tgt?op.tgt.c?here(op.tgt.c).find(A=>A.per||A.ani):op.tgt:ALL[0]||W.A.find(A=>A.ani&&A!==f)||W.A.find(A=>A.ani);if(!T||!T.per&&!T.ani||T.riders.length||p0.y>.06||T===H)return false;const c=cq(T);if(!c||T.y>.3&&!T.sup)return false;const sat=T.sup&&!c.off;
  const r=best(10,v0=>{const v=v0%6,wk=v0>5;const t0=X.t,no=[];let pl=null;for(let k=0;k<=v>>1;k++){pl=place(H,T,Object.assign({},CF.VB.expel,{d:1.6}),{x:p0.x,z:p0.z},no);if(!pl)return null;no.push(pl)}const ta=goTo(H,hc,t0,pl,false);if(ta==null)return null;pose(hc,ta+.05,"point",1);
   let t=ta+.55;if(sat){const q=offSeat(T,t);if(q==null)return null;t=q}else if(lying(T)){pose(c,t,"stand");t+=.7}else{pose(c,t-.1,T.per?"shocked":"scared",1);t+=.45}
   const p=posAt(c,t),tE0=t;let te,far=null;withHim(()=>{// a long way off if it is the trouble itself; else right out of the picture, on the side away from him
     const ends=T===f?W.spots(f,{d:3.4,ign:[T],n:16}).concat(W.spots(f,{d:2.3,ign:[T],n:16})).filter(s=>hyp(s.x-p.x,s.z-p.z)>2.4&&Math.abs(s.x)<8.5).sort((a,b)=>(hyp(b.x-pl.act.x,b.z-pl.act.z)-Math.abs(b.x)*.3)-(hyp(a.x-pl.act.x,a.z-pl.act.z)-Math.abs(a.x)*.3)):[sgn(p.x-pl.act.x),-sgn(p.x-pl.act.x)].map(s=>({x:s*10.9,z:2.8})).concat([{x:10.9,z:3.6},{x:-10.9,z:3.6}]);
     let n=0;for(const e of ends){let pts=W.path({x:p.x,z:p.z},e,[T]);if(wk&&T!==f&&p.z<2.4){const m={x:p.x+sgn(e.x)*.3,z:2.9},a=W.path({x:p.x,z:p.z},m,[T]),b=W.path(m,e,[T]);pts=a&&b?a.concat(b):null}/* (straight out into the lane first) */if(!pts)continue;if(n++<(v&1))continue;far={e,pts};break}});if(!far)return null;
   te=walk(c,t,far.pts,wk?3:T.per?4.4:4.8,wk?"walk":"run",T===f?1.2:0);if(T===f){pose(c,te,T.per?"sweat":"scared");face(c,te,at2(pl.act.x-far.e.x,pl.act.z-far.e.z),.4)}
   return{bad:clean([hc],t0,te)+clean([c],ta+.3,te-(T===f?0:.08)),t0,ta,t:tE0,te,far,pl}});
  if(!r)return false;const {t0,ta,t,te,far}=r,tE=Math.min(te,t+(T===f?2.4:2.1));F.pop(ta+.15,word("expel",oi,"برّا!"),{a:"head",c:hc,dy:.9},"#ff4b5c");F.addFx("wave1",ta+.1,ta+1.4,{a:"hand",c:hc},{s:1});F.snd(ta+.12,"boom");F.shk.push([ta+.12,.12,.3]);
  if(T.per)F.bub(t+.1,t+1.5,T,"طيب طيب! رايح!");else{F.pop(t+.1,CH.CRY[T.k]||"",{a:T.I.R.head?"head":"top",c,dy:.7});F.snd(t+.05,"roar")}F.addFx("dust",t,te,{a:"feet",c},{col:col(),s:1.1});
  const P=grpPts(W,T);tall(hc,ta,t,P);let ts=t0;if(ta-t0>1.8){ts=ta-.35;follow(hc,t0,ts,mid(t0,ts),1)}still(P,ts,t+.25,cl(yaw0*.35,-18,18),9,[H,T],T.sup?[T.sup]:[],[H,T,T.sup].filter(Boolean),1.1);F.shots[F.shots.length-1].key=[ta,t];follow(c,t+.25,tE,cl(sgn(far.e.x-posAt(c,t).x)*31,-34,34),1.15);
  pose(hc,t+.9,"stand");if(T===f){const dx=far.e.x-T.x,dz=far.e.z-T.z;if(T.sup&&c.off){T.sup.riders=T.sup.riders.filter(q=>q!==T);T.sup=null}T.y=0;T.yaw=yawAt(c,te+.5);moved(T,dx,dz)}else{c.on=[c.on?c.on[0]:0,te-.02];c.gone=1;if(T.sup){T.sup.riders=T.sup.riders.filter(q=>q!==T)}const i=W.A.indexOf(T);if(i>=0)W.A.splice(i,1);bump()}
  X.t=Math.max(tE,T===f?te+.35:0);const s1=F.shots[F.shots.length-1];s1.t1=X.t;
  // … and everybody else after them, one behind the other
  if(op.all){let tL=X.t,n=0;ALL.slice(1).forEach(A=>{const c2=cq(A),q0=X.snap(),t1=t+.35+n*.45;let t2=t1;if(A.sup&&!c2.off){const q=offSeat(A,t1);if(q==null){X.back(q0);return}t2=q}else if(lying(A)){pose(c2,t1,"stand");t2=t1+.7}else{pose(c2,t1-.1,"shocked",1);t2=t1+.4}
     const p=posAt(c2,t2);for(const wt of[0,.7,1.5,2.3])for(const s of[sgn(p.x),-sgn(p.x)])for(const z of[2.8,3.7]){const q1=X.snap();let pts=null;withHim(()=>{pts=W.path({x:p.x,z:p.z},{x:s*10.9,z},[A])});if(!pts)continue;holdP(c2,t2+wt);const te2=walk(c2,t2+wt,pts,4.2,"run");if(clean([c2],t1-.1,te2-.08)){X.back(q1);continue}
      t2+=wt;F.bub(t2,t2+1.3,A,one(["يلا يلا!","رايحين رايحين!","وش سوينا؟!"],oi+n));c2.on=[c2.on?c2.on[0]:0,te2-.02];c2.gone=1;if(A.sup){A.sup.riders=A.sup.riders.filter(q=>q!==A)}const i=W.A.indexOf(A);if(i>=0)W.A.splice(i,1);bump();tL=Math.max(tL,Math.min(te2,t2+1.9));n++;return}
     X.back(q0)});
   if(n){F.shots.pop();const P=[];F.cues.filter(q=>q.gone||q===c||q===hc).forEach(q=>{const a=posAt(q,s1.t0+.2);if(Math.abs(a.x)<10)P.push([a.x,.1,a.z],[a.x,3.7,a.z])});P.push([-6,.1,0],[6,3.6,0]);still(P,s1.t0,tL,cl(yaw0*.3,-10,10),10,[H],[f],[H],1);X.t=tL}}
  result(f,X.t-.3,oi);return true}
 /* ============ riding ============ */
 const seatOf=T=>SEATS[(T.help||"").replace(/:car$/,"")]||SEATS[T.k],inAir=T=>!!T.help&&AIRS.test(T.help),canRide=T=>!!T&&!T.per&&!T.gear&&!(T.sup)&&(inAir(T)||!!seatOf(T));
 function mount(op){const g=op.tgt;if(op.no)return null;if(g){if(!g.c)return canRide(g)?g:null;const L=F.cues.filter(q=>!q.gone&&(q.A.help===g.c||q.A.help===g.c+":car")).map(q=>q.A).filter(canRide);return L[0]||null}
  if(op.th)return null;const p=at(X.t),H1=F.cues.filter(q=>q.A.help&&!q.gone&&canRide(q.A)).map(q=>q.A);return H1.pop()||W.A.filter(A=>canRide(A)&&!/^(cart|dog)$/.test(A.k)).sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z))[0]||null}
 function ride(op,oi){if(at(X.t).y>.06)return false;const made=op.th&&opt.thing?opt.thing({k:op.th}):null,T=made||mount(op),nx=ops[oi+1],go2=errand(oi),hunt=nx&&!nx.by&&nx.k==="chase"&&!nx.it?nx:null;
  if(!T){const D=op.tgt&&op.tgt.c?here(op.tgt.c).find(A=>A.per):null;if(!D||!IN)return false;if(!go2)return away(Object.assign({},op,{k:"trip",via:(WHO.info(op.tgt.c)||{}).l}),oi);go2.first.via=(WHO.info(op.tgt.c)||{}).l;return true}
  const cT=made?cue(T,0,0,0,null,0):cq(T);if(!cT)return false;if(inAir(T))return aloft(T,cT,op,oi);if(T.y>.4)return false;if(T.ani)return gallop(T,cT,op,oi,go2,hunt);
  if(made){F.gear.push(T);F.cues.push(cT);W.A.push(T);bump()}
  const S=seatOf(T),s=T.I.g.scale.x||1,hatch=S.length>4,wheels=/^(bike|motorbike)$/.test(T.k);let cs,sn,wx,wz,qx,qz,hd,ux,uz;const stands=()=>{cs=Math.cos(T.yaw);sn=Math.sin(T.yaw);wx=d=>T.x+cs*d*s;wz=d=>T.z-sn*d*s;qx=wx(S[0]);qz=wz(S[0]);hd=T.yaw+PI/2;ux=cs;uz=-sn};stands();
  // (a bicycle he takes out of nowhere: across his way, where there is room to ride it)
  const SPOTS=[];if(made){const p=at(X.t);for(const z of[2.7,3.3,2.1,1.4])for(let x=-7;x<=7;x+=1)for(const w of[0,PI]){const u=Math.cos(w);SPOTS.push([Math.abs(x-p.x)*.5+Math.abs(z-2.7)*2+(u*(x-f.x)>0?1.5:0)+(hyp(x-p.x,z-p.z)<1.3?3:0),x,z,w])}SPOTS.sort((a,b)=>a[0]-b[0])}
  const Y0=(T.y||0)+S[1]*s,YT=(T.y||0)+S[2]*s,stuck=!made&&/^(stuck)$/.test(X.cur(T)),L0=load(T);let sN=0;
  const low=made?[]:W.A.filter(A=>{if(A===T||A.per||A.ani||A.riders.length)return false;const b=W.box(A);if(b.y1>1.4||b.y1>Y0+.15)return false;const d=(b.x-qx)*ux+(b.z-qz)*uz,e=W.ext(b,ux,uz);return Math.abs(d)-e>.55});
  const r=best(made?10:11,v=>{const t0=X.t,p=at(t0),C=[],parked=!made&&v>7;
   if(made){let got=null;for(;sN<SPOTS.length&&!got;sN++){const [,x,z,w]=SPOTS[sN];if(him({x:p.x,z:p.z,yaw:yawAt(hc,t0)},()=>W.posedFree(x,z,w,T.sl,[T],0)&&W.posedFree(x+Math.cos(w)*1.6,z,w,T.sl,[T],0)))got=[x,z,w]}if(!got)return null;[T.x,T.z,T.yaw]=got;bump();cT.P[0]={t:0,x:T.x,z:T.z,y:0};cT.Y=[{t:0,v:T.yaw,d:0}];cT.on=[t0+.15,1e9];stands()}
   for(const d of[.55,1.1,1.8])for(const q of W.spots(T,{d,from:p}))C.push([hyp(q.x-qx,q.z-qz)+(q.z<T.z-.3?1.3:0)+d*.3+hyp(q.x-p.x,q.z-p.z)*.12,q]);C.sort((a,b)=>a[0]-b[0]);
   let pl=null,n=0;const HS=W.actSl(H.I,"hop");for(const [,q] of C){const yaw=at2(qx-q.x,qz-q.z);if(!W.posedFree(q.x,q.z,yaw,HS,[])||hyp(q.x-p.x,q.z-p.z)>.2&&!W.path({x:p.x,z:p.z},q,[]))continue;if(n++<(parked?v-8:v>>1))continue;pl={x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw}};break}if(!pl)return null;free(t0);
   const ta=goTo(H,hc,t0,pl,hyp(pl.x-p.x,pl.z-p.z)>5);if(ta==null)return null;
   // up: a leap onto its back; into a car it is onto the roof and down through the hatch, plop
   hc.eng=[ta+.03,1e9];hc.engT=parked?[T].concat(low):[T];pose(hc,ta+.05,"hop",1);const dq=hyp(qx-pl.x,qz-pl.z)||1,up=ta+.33+YT*.05,tu=up+.3;holdP(hc,ta+.05);hc.P.push({t:up,x:pl.x+(qx-pl.x)/dq*.3,z:pl.z+(qz-pl.z)/dq*.3,y:YT+.22,eo:1},{t:tu,x:qx,z:qz,y:hatch?YT+.05:Y0,arc:.12});face(hc,ta+.22,hd,.42);let t=tu;let cH=null;
   if(hatch){t=tu+.3;hc.P.push({t,x:qx,z:qz,y:Y0,ez:1});const A=opt.thing&&opt.thing({k:"hatch",s:s*S[5]});if(A){cH=cue(A,wx(S[4]),wz(S[4]),T.yaw,null,YT-.01);cH.on=[tu-.22,1e9];cH.eng=[0,1e9];cH.engT=[T];cH.ride=[{c:cT,t0:0,t1:0,t2:1e9,t3:1e9}];F.gear.push(A);F.cues.push(cH)}}
   pose(hc,t-.1,S[3],1);const rd={c:cT,t0:ta+.1,t1:tu,t2:1e9,t3:1e9};hc.ride=(hc.ride||[]).concat([rd]);if(clean([hc],t0,t+.1,3)>1)return{bad:9};
   // and off it goes: as far as the way is free, along its nose (or its tail)
   const mv=[hc,cH].concat(L0.map(cq)).filter(Boolean),bs=mv.map(c=>{holdP(c,t+.3);const q=lastP(c);return{x:q.x,z:q.z,y:q.y||0}}),run=K=>{let q=t+.3;K.forEach(([d,m,j])=>{q+=d;mv.forEach((c,i)=>c.P.push({t:q,x:bs[i].x+ux*m,z:bs[i].z+uz*m,y:bs[i].y+(j||0),ez:1}))});return q};
   const RS=W.actSl(H.I,S[3]),room=(sg,mx)=>{let D=0;for(let d=.2;d<=mx+.01;d+=.2){if(!W.posedFree(qx+ux*sg*d,qz+uz*sg*d,hd,RS,L0,Y0)||!L0.every(A=>W.posedFree(A.x+ux*sg*d,A.z+uz*sg*d,A.yaw,A.sl,L0,A.y||0)))break;D=d}return D};
   if(!parked&&go2&&(IN?wheels:T.fam==="vehicle"&&T.k!=="cart"||T.car)){// away in it: out of the picture on the side its way is clear, and back again (a bicycle: out of the room)
    for(const sg of T.car?[ux<0?-1:1]:[1,-1]){const dir=ux*sg>0?1:-1;if(Math.abs(ux)<.8||!gone(T,L0,dir,ux*sg,uz*sg))continue;const D=(IN?10.9-dir*T.x:24)*sg,d1=IN?Math.max(1.3,Math.abs(D)/7.5):1.5,t1=t+.3+d1,t2=t1+2.1,k=mv.map(c=>c.P.length);run([[d1,D],[2.1,D]]);const bk=run2(mv,bs,t2,d1);if(IN)mv.forEach(c=>{c.hid=(c.hid||[]).concat([[t1,t2]])});
     if(clean([cT,hc],t+.1,t1,1)||clean([cT,hc],t2+(IN?.05:.4),bk,1)){mv.forEach((c,i)=>{c.P.length=k[i];if(IN)c.hid.pop()});continue}
     const off=getOff(bk+.1);if(!off){mv.forEach((c,i)=>{c.P.length=k[i];if(IN)c.hid.pop()});continue}return{bad:0,t0,ta,tu,t,t1,t2,bk,off,trip:1,cH,pl,dir}}}
   const Df=room(1,5),Db=room(-1,5);let K=null,out=0;
   if(stuck){if(win&&T===f&&Math.max(Df,Db)>=1){const sg=Df>=Db?1:-1,D=Math.min(3.4,Math.max(Df,Db))*sg;K=[[.35,.12*sg],[.25,-.1*sg],[.35,.22*sg],[.22,-.06*sg],[.9,D],[.2,D]];out=D}else K=[[.3,.1],[.22,-.08],[.3,.14],[.22,-.1],[.3,.12],[.25,0]]}
   else if(!parked){const D=v%2?Math.min(3,Math.max(Df,Db)):Math.max(Df,Db),sg=Df>=Db?1:-1;if(D>=1.2)K=[[.35+D/4.6,D*sg],[.22,D*sg],[.35+D/4.6,0],[.15,0]]}
   if(!K)K=[[.2,0,.2],[.18,0,0],[.2,0,.24],[.18,0,0],[.2,0,.16],[.16,0,0],[.2,0,.2],[.18,0,0]];
   cT.roll=t+.3;const td=run(K);if(clean([cT,hc],t+.2,td,2)>1){return{bad:9}}
   if(out){L0.forEach(A=>{A.x+=ux*out;A.z+=uz*out});bump()}
   const off=getOff(td+.1);if(!off)return null;return{bad:off.bad,t0,ta,tu,t,td,off,out,K,cH,pl};
   // off it again: a leap to a free place beside it, and round to us
   function getOff(t9){const q=posAt(hc,t9),kk=keep(hc);for(const w of W.spots(T,{d:.4}).concat(W.spots(T,{d:1})).sort((a,b)=>hyp(a.x-q.x,a.z-q.z)+(a.z<T.z?1.2:0)-hyp(b.x-q.x,b.z-q.z)-(b.z<T.z?1.2:0)).slice(0,10)){undo(hc,kk);let u=t9;holdP(hc,u);pose(hc,u,"hop",1);if(hatch){u+=.24;hc.P.push({t:u,x:q.x,z:q.z,y:q.y-Y0+YT+.05,ez:1})}
      const yw=at2(w.x-q.x,w.z-q.z);u=hop(hc,u,.62,w.x,w.z,0,.55);face(hc,t9+.1,yw,.4);pose(hc,u,"stand");hc.eng=[ta+.03,u+.12];rd.t2=t9+(hatch?.2:0);rd.t3=u;if(cH)cH.on[1]=u;if(!clean([hc],t9+.1,u+.7,1))return{t:u,x:w.x,z:w.z,bad:0}}
     undo(hc,kk);return null}});
  if(!r||r.bad>1){if(made){const i=W.A.indexOf(T);if(i>=0)W.A.splice(i,1);bump()}return false}const {t0,ta,tu,t,off,trip,K,out,cH}=r,cry=CH.HORN[(T.help||T.k).replace(/:car$/,"")]||(/^(bike|cart)$/.test(T.k)?"ترن ترن!":"بيب بيب!"),wd=word("ride",oi,"هيييا!");
  if(made){F.addFx("puff1",t0+.1,t0+1.4,{a:"world",p:[T.x-(r.out?ux*r.out:0),.5,T.z]},{s:1,col:0xffffff});F.snd(t0+.15,"pop")}if(!cT.hush)cT.hush=[ta-.1,off.t+.2];F.snd(ta+.08,"pop");F.addFx("puff1",ta+.05,ta+1.3,{a:"world",p:[r.pl.x,.12,r.pl.z]},{col:0xe8e0d0,s:.6});F.addFx("puff1",t-.05,t+1,{a:"feet",c:hc},{col:0xffffff,s:.4});F.snd(t-.03,"boom");F.shk.push([t-.03,.1,.25]);tug(T,t-.03,t+.25);
  F.pop(t+.2,cry,{a:"top",c:cT,dy:.6},"#ff8a1e");F.snd(t+.18,"horn");F.pop(t+.75,wd,{a:"head",c:hc,dy:.9});const lb=stuck&&out&&T===f?loosenOn(T,t+1.2):0;
  let ts=t0;const a=at(t0);if(ta-t0>1.6&&hyp(a.x-r.pl.x,a.z-r.pl.z)>3){ts=ta-.35;follow(hc,t0,ts,mid(t0,ts),1)}
  const B0=[];{const x0=trip||!out?0:out;L0.forEach(A=>{if(x0){A.x-=ux*x0;A.z-=uz*x0}});if(x0)bump();grpPts(W,T).forEach(q=>B0.push(q));L0.forEach(A=>{if(x0){A.x+=ux*x0;A.z+=uz*x0}});if(x0)bump()}
  const P=B0.slice();tall(hc,Math.max(ts,ta-.1),t+.3,P);const yS=cl(yaw0*.35+sgn(ux)*9,-22,22),len=T.fp.x1-T.fp.x0,hi=Math.max(...P.map(q=>q[1]));still(P,ts,t+.3,yS,9,[H,T],[],[H,T].concat(T.riders),1.04);F.shots[F.shots.length-1].key=[ta,t];
  const ty=hi*.52,D=Math.max(8.4,fitD(B0.concat([[qx,hi+.5,qz]]),24*sgn(ux),8,32).d*1.04),chase=(t0,t1,y0,y1,k)=>{const p=posAt(cT,t0),q=posAt(cT,t1);F.shots.push({t0,t1,fol:cT,who:[H],co:W.A.filter(A=>A!==T&&(A.per||A.ani||A===f)),a:Object.assign(aim([p.x,ty,p.z],y0,7,D*(k||1),32),{fol:cT}),b:Object.assign(aim([q.x,ty,q.z],y1,8,D*.96*(k||1),32),{fol:cT})})};
  let te=off.t;const dust=(u0,u1)=>{F.addFx("dust",u0,u1,{a:"at",c:cT,p:[-sgn(ux)*Math.min(1.8,len*.4),.1,0]},{col:col(),s:wheels?.7:1.3})};
  if(trip){if(W.env.side)F.side=1;const {t1,t2,bk}=r;dust(t+.35,t1);dust(t2,bk);F.bub(t+1,t+2.4,H,one(BYE,oi));F.snd(t+.4,"whoosh");if(IN){F.shots[F.shots.length-1].t1=t+.2;follow(hc,t+.2,t1,mid(t+.3,t1),1.16)}else chase(t+.3,t1,24*sgn(ux),36*sgn(ux),1.04);if(go2.first!==op)capAt(t+.3,go2.first);waiting(t1,t2,go2.dest||op.dest||"",oi,-7);F.snd(t2,"horn");
   const ft=go2.ft;go2.done();if(ft){if(ft!==go2.first)capAt(t2,ft);if(ft.it){X.ik(ft.it.id,t2,{m:"hand",c:hc,h:"R"});X.held=ft.it.id}}
   if(IN)follow(hc,t2,bk,mid(t2,bk),1.16);else chase(t2,bk,34*r.dir,20*r.dir,1.04);F.bub(t2+.3,bk+.2,H,one(BACK,oi));
   const Q=grpPts(W,T);te=unpack(ft,te,oi,Q);tall(hc,bk,te,Q);Q.push([off.x,4.6,off.z]);still(Q,bk,te,cl(yaw0*.35,-16,16),9,[H],[T],[H,T],1.04)}
  else{const td=r.td,long=K&&Math.max(...K.map(q=>Math.abs(q[1])))>1.9;dust(t+.35,td);if(!stuck||out)F.snd(t+(stuck?1.45:.45),"whoosh");if(hunt){hunt.skip=oi+1;capAt(t+.3,hunt);F.pop(t+1.25,word("chase",oi,"امسكوه!"),{a:"head",c:hc,dy:.9},"#ffe14d");F.snd(t+1.2,"horn")}
   if(stuck){[.35,.95].forEach(d=>{F.addFx("debris",t+.3+d,t+1.6+d,{a:"at",c:cT,p:[-ux*2,.3,-uz*2]},{s:.9,col:col()});F.snd(t+.3+d,"horn")});if(out){settled(T,lb);F.pop(t+1.9,"طلعت!",{a:"top",c:cT,dy:1.6},"#3ddc84");if(T===f){X.fC[0]+=ux*out;X.fC[2]+=uz*out;X.fp.x+=ux*out;X.fp.z+=uz*out;bump()}}else F.pop(t+1.35,"ما تتحرك!",{a:"top",c:cT,dy:1.5},"#ff4b5c")}
   else if(out&&T===f){X.fC[0]+=ux*out;X.fC[2]+=uz*out;X.fp.x+=ux*out;X.fp.z+=uz*out;bump()}
   if(long)chase(t+.3,td,20*sgn(ux),28*sgn(ux));else{const B=grpPts(W,T);tall(hc,t+.3,td,B);still(B,t+.3,td,-yS*1.5,8,[H,T],[],[H,T].concat(T.riders),.98)}
   te+=.45;const Q=grpPts(W,T);tall(hc,td,te,Q);still(Q,td,te,cl(yaw0*.35,-16,16),9,[H],[T],[H,T],1.05);result(f,te-.25,oi)}
  X.t=te;return true}
/* ---- on the back of a horse, a camel, a sheep: it carries him wherever there is a way, round and back again, or right out of the picture ---- */
 function gallop(T,cT,op,oi,go2,hunt){if(T.riders.some(q=>q.per||q.ani))return false;const S=seatOf(T),s=T.I.g.scale.x||1,sx=S[0]*s,sy=S[1]*s,YT=S[2]*s,back=a=>({x:Math.cos(a)*sx,z:-Math.sin(a)*sx}),cur0=poseAt(cT,X.t),calm=/^(idle|stand|happy|walk)$/.test(cur0),fast=/^(horse|camel|lion|dog)$/.test(T.k)?4.6:T.k==="cow"?3.4:3.2;
  const r=best(10,v=>{const t0=X.t,p=at(t0),o=back(T.yaw),qx=T.x+o.x,qz=T.z+o.z,C=[];for(const d of[.55,1.1,1.8])for(const q of W.spots(T,{d,from:p}))C.push([hyp(q.x-qx,q.z-qz)+(q.z<T.z-.3?1.3:0)+d*.3+hyp(q.x-p.x,q.z-p.z)*.12,q]);C.sort((a,b)=>a[0]-b[0]);
   let pl=null,n=0;const HS=W.actSl(H.I,"hop");for(const [,q] of C){const yaw=at2(qx-q.x,qz-q.z);if(!W.posedFree(q.x,q.z,yaw,HS,[])||hyp(q.x-p.x,q.z-p.z)>.2&&!W.path({x:p.x,z:p.z},q,[]))continue;if(n++<v%2)continue;pl={x:q.x,z:q.z,act:{x:q.x,z:q.z,yaw}};break}if(!pl)return null;free(t0);
   const ta=goTo(H,hc,t0,pl,hyp(pl.x-p.x,pl.z-p.z)>5);if(ta==null)return null;if(!calm)pose(cT,t0+.1,"idle",1);
   const rd={c:cT,t0:ta+.1,t1:0,t2:1e9,t3:1e9,seat:[sx,sy]},dq=hyp(qx-pl.x,qz-pl.z)||1,up=ta+.33+YT*.05,tu=up+.3;hc.eng=[ta+.03,1e9];hc.engT=[T];pose(hc,ta+.05,"hop",1);holdP(hc,ta+.05);hc.P.push({t:up,x:pl.x+(qx-pl.x)/dq*.3,z:pl.z+(qz-pl.z)/dq*.3,y:YT+.22,eo:1},{t:tu,x:qx,z:qz,y:sy,arc:.12});face(hc,ta+.22,T.yaw+PI/2,.42);pose(hc,tu-.06,"ride",1);rd.t1=tu;hc.ride=(hc.ride||[]).concat([rd]);
   if(clean([hc],t0,tu+.2,3)>1)return{bad:9};const t=tu+.55,me={x:T.x,z:T.z};
   // he goes along with it: over the same way, at the same time
   const along=(a,b)=>{const L=cT.P.filter(q=>q.t>a+.001&&q.t<=b+.001);holdP(hc,a);L.forEach(q=>hc.P.push(Object.assign({},q,{y:sy})));hc.Y.push({t:a,v:yawAt(hc,a),d:0});cT.Y.filter(q=>q.t>=a-.001&&q.t<=b+.001).forEach(q=>hc.Y.push({t:Math.max(q.t,a+.001),v:q.v+PI/2,d:q.d}))},k1=keep(cT),k2=keep(hc),ride0=hc.ride;
   const way=(a,b)=>W.path(a,b,[T]);
   if(go2){for(const [x,z] of [[10.9,2.8],[-10.9,2.8],[10.9,3.5],[-10.9,3.5],[10.9,2.1],[-10.9,2.1]].sort((a,b)=>Math.abs(a[0]-me.x)-Math.abs(b[0]-me.x)).slice(v%3)){const pts=way(me,{x,z});if(!pts)continue;const t1=walk(cT,t,pts,fast,"run");along(t,t1);if(clean([cT,hc],t+.05,t1-.05,2)>1){undo(cT,k1);undo(hc,k2);continue}
     const t2=t1+2.2,sg=x<0?-1:1;[cT,hc].forEach(c=>{c.hid=(c.hid||[]).concat([[t1,t2]]);holdP(c,t2)});cT.Y.push({t:t2-.05,v:sg>0?PI:0,d:0});hc.Y.push({t:t2-.05,v:(sg>0?PI:0)+PI/2,d:0});const bk=way({x,z},me);if(!bk){undo(cT,k1);undo(hc,k2);[cT,hc].forEach(c=>c.hid.pop());continue}
     const t3=walk(cT,t2,bk,fast*.9,"run");along(t2,t3);pose(cT,t3,"idle",1);const off=clean([cT,hc],t2+.05,t3,2)>1?null:getOff(t3+.15);if(!off){undo(cT,k1);undo(hc,k2);[cT,hc].forEach(c=>c.hid.pop());continue}return{bad:0,t0,ta,tu,t,t1,t2,t3,off,trip:1,sg,pl}}}
   // round and back again; no room: it bucks where it stands
   const G=[],qh=hunt&&hunt.tgt&&!hunt.tgt.c?hunt.tgt:f;for(const x of[-7.5,-6,-4.5,-3,3,4.5,6,7.5,0])for(const z of[2.8,2.2,3.4,0,-1.5]){const d=hyp(x-me.x,z-me.z);if(d<2.6)continue;G.push([hunt?Math.abs(hyp(x-qh.x,z-qh.z)-2.6)+(d<3.4?2:0):Math.abs(d-6)+Math.abs(z-2.8)*.6,x,z])}G.sort((a,b)=>a[0]-b[0]);let n1=0;
   if(v<8)for(const [,x,z] of G.slice(0,14)){if(!W.free(x,z,ST.r,[T]))continue;const go=way(me,{x,z}),bk=go&&way({x,z},me);if(!bk)continue;if(n1++<(v>>1))continue;let q=walk(cT,t,go,fast,"run");const tm=q;q=walk(cT,q,bk,fast,"run");along(t,q);pose(cT,q,"idle",1);const bad=clean([cT,hc],t+.05,q,2);if(bad>1){undo(cT,k1);undo(hc,k2);if(n1>(v>>1)+2)break;continue}const off=getOff(q+.12);if(!off){undo(cT,k1);undo(hc,k2);continue}return{bad:off.bad,t0,ta,tu,t,tm,td:q,off,out:1,pl}}
   if(v<4)return null;let q=t;const o0=lastP(cT),h1=lastP(hc);[cT,hc].forEach(c=>holdP(c,t));[.24,0,.3,0,.2,0,.26,0].forEach((y,i)=>{q+=i%2?.17:.2;cT.P.push({t:q,x:o0.x,z:o0.z,y:(o0.y||0)+y,ez:1});hc.P.push({t:q,x:h1.x,z:h1.z,y:sy+y,ez:1})});const off=getOff(q+.12);if(!off)return null;return{bad:off.bad+clean([cT,hc],t,q),t0,ta,tu,t,td:q,off,pl};
   function getOff(t9){const q=posAt(cT,t9),a=yawAt(cT,t9),o=back(a),kk=keep(hc),ox=T.x,oz=T.z,oa=T.yaw;T.x=q.x;T.z=q.z;T.yaw=a;bump();const L=W.spots(T,{d:.4}).concat(W.spots(T,{d:1})).sort((a,b)=>hyp(a.x-q.x,a.z-q.z)+(a.z<q.z?1.2:0)-hyp(b.x-q.x,b.z-q.z)-(b.z<q.z?1.2:0)).slice(0,10);T.x=ox;T.z=oz;T.yaw=oa;bump();
    for(const w of L){undo(hc,kk);holdP(hc,t9);const s0=lastP(hc);s0.x=q.x+o.x;s0.z=q.z+o.z;pose(hc,t9,"hop",1);const yw=at2(w.x-s0.x,w.z-s0.z),u=hop(hc,t9,.6,w.x,w.z,0,.5);face(hc,t9+.1,yw,.4);pose(hc,u,"stand");hc.eng=[ta+.03,u+.12];rd.t2=t9;rd.t3=t9+.3;if(!clean([hc],t9+.15,u+.7,1))return{t:u,x:w.x,z:w.z,bad:0}}undo(hc,kk);return null}});
  if(!r||r.bad>1)return false;const {t0,ta,tu,t,off,trip}=r,cry=CH.CRY[T.k]||"",wd=word("ride",oi,"هيييا!");
  F.snd(ta+.08,"pop");F.addFx("puff1",ta+.05,ta+1.3,{a:"world",p:[r.pl.x,.12,r.pl.z]},{col:col(),s:.6});F.shk.push([tu,.1,.2]);F.pop(tu+.12,cry,{a:T.I.R.head?"head":"top",c:cT,dy:.6},"#ff8a1e");F.snd(tu+.1,"roar");F.pop(tu+.65,wd,{a:"head",c:hc,dy:.9});
  let ts=t0;const a=at(t0);if(ta-t0>1.6&&hyp(a.x-r.pl.x,a.z-r.pl.z)>3){ts=ta-.35;follow(hc,t0,ts,mid(t0,ts),1)}
  const P=grpPts(W,T);tall(hc,Math.max(ts,ta-.1),t,P);const top=Math.max(...P.map(q=>q[1])),yS=cl(yaw0*.35+sgn(Math.cos(T.yaw))*9,-22,22);still(P,ts,t,yS,9,[H,T],[],[H,T],1.02);F.shots[F.shots.length-1].key=[ta,t];
  const hi=sy+big(H)*.8,D=(hi+1.4)/2/Math.tan(16*PI/180)*1.18,chase=(u0,u1,y0,y1)=>{const p=posAt(cT,u0),q=posAt(cT,u1);F.shots.push({t0:u0,t1:u1,fol:cT,who:[H,T],co:W.A.filter(A=>A!==T&&(A.per||A.ani||A===f)),a:Object.assign(aim([p.x,hi*.52,p.z],y0,8,D,32),{fol:cT}),b:Object.assign(aim([q.x,hi*.52,q.z],y1,8,D*.95,32),{fol:cT})})},dust=(u0,u1)=>{F.addFx("dust",u0,u1,{a:"feet",c:cT},{col:col(),s:1});for(let u=u0+.1;u<u1;u+=.34)F.snd(u,"tick")};
  let te=off.t;const dir=(u0,u1)=>sgn(posAt(cT,u1).x-posAt(cT,u0).x);
  if(trip){const {t1,t2,t3,sg}=r;dust(t,t1);dust(t2,t3);F.bub(t+.5,Math.min(t1-.1,t+2),H,one(BYE,oi));chase(t,t1,27*sg,35*sg);capAt(t,go2.first);waiting(t1,t2,go2.dest||"",oi,-7);
   const ft=go2.ft;go2.done();if(ft){if(ft!==go2.first)capAt(t2,ft);if(ft.it){X.ik(ft.it.id,t2,{m:"hand",c:hc,h:"R"});X.held=ft.it.id}}chase(t2,t3,-34*sg,-22*sg);F.bub(t2+.3,Math.min(t3+.2,t2+1.8),H,one(BACK,oi));F.snd(t2+.1,"roar");settleT(t3);
   const Q=grpPts(W,T);te=unpack(ft,te,oi,Q);tall(hc,t3,te,Q);Q.push([off.x,4.6,off.z]);still(Q,t3,te,cl(yaw0*.35,-16,16),9,[H],[T],[H,T],1.04)}
  else{const td=r.td;te+=.45;if(hunt){hunt.skip=oi+1;capAt(t,hunt);F.pop(t+.5,word("chase",oi,"امسكوه!"),{a:"head",c:hc,dy:.9},"#ffe14d");F.snd(t+.45,"horn")}if(r.out){dust(t,td);const tm=r.tm;chase(t,tm,26*dir(t,tm),32*dir(t,tm));chase(tm,td,-26*dir(t,tm),-20*dir(t,tm))}else{F.shots[F.shots.length-1].t1=t+.05;const B=grpPts(W,T);tall(hc,t,td,B);still(B,t+.05,td,-yS*1.6,8,[H,T],[],[H,T],.98);F.pop(t+.8,"يا هوووه!",{a:"head",c:hc,dy:.9},"#ffe14d")}
   settleT(td);const Q=grpPts(W,T);tall(hc,td,te,Q);still(Q,td,te,cl(yaw0*.35,-16,16),9,[H],[T],[H,T],1.05);result(f,te-.25,oi)}
  X.t=te;return true;
  function settleT(u){const q=posAt(cT,u),a=yawAt(cT,u);moved(T,q.x-T.x,q.z-T.z);T.yaw=a;bump()}}
 // (he is on it: it comes loose all the same)
 const loosenOn=(T,t)=>{const b=loosen(T,t,1);return b};
 // the straight way out of the set on that side, for a car and whoever is on it
 function gone(T,L,dir,dx,dz){for(let d=.3;d<20;d+=.3){for(const A of L){const x=A.x+dx*d,z=A.z+dz*d;if(Math.abs(x)>11||z>4.5||z<ST.z0-.2){if(Math.abs(x)<9)return false;continue}if(!W.posedFree(x,z,A.yaw,A.sl,L,A.y||0))return false}}return true}
 const run2=(mv,bs,t2,d)=>{mv.forEach((c,i)=>{const p=lastP(c);if(p.t<t2)c.P.push({t:t2,x:p.x,z:p.z,y:p.y});c.P.push({t:t2+d,x:bs[i].x,z:bs[i].z,y:bs[i].y,eo:1})});return t2+d};
 /* ---- hanging from it, or sitting on a cloud: up, round over the trouble, and down where he was ---- */
 function aloft(T,cT,op,oi){const p0=at(X.t),b=T.fp,sit=T.help==="cloud",beam=T.help==="ufo",s=T.I.g.scale.x||1,home={x:T.x,y:T.y,z:T.z},ceil=IN?9.2:99;
  const lamp=(x,y,z)=>(W.env.view?W.env.over||[]:(overhangs||{})[W.spec.place]||[]).some(o=>x+b.x1>o[0]&&x+b.x0<o[1]&&y+b.y1>o[2]&&y+b.y0<o[3]&&z+b.z1>o[4]&&z+b.z0<o[5]),pz=sit?"sitf":beam?"float":"lift",SL=W.actSl(H.I,pz),hold=Math.max(...SL.filter(Boolean).map(q=>q.y1)),yG=sit?-b.y0+.02:beam?hold+1.2-b.y0:hold-.05-b.y0-(T.help==="helicopter"?.02:0);
  const okT=(x,y,z)=>y+b.y1<ceil&&!lamp(x,y,z)&&W.posedFree(x,z,PI,T.sl,[T],y),okH=(x,y,z,a)=>W.posedFree(x,z,a,SL,[T],y),SX=Math.max(b.x1,-b.x0)+1.05;
  const r=best(6,v=>{const t0=X.t,C=[];for(const d of[.9,1.7,2.6])W.spots(f,{d,from:p0,ign:[T]}).forEach(q=>C.push(q));C.unshift({x:p0.x,z:p0.z});let n=0,pl=null;for(const q of C){if(sit?!okT(q.x+SX,yG,q.z)&&!okT(q.x-SX,yG,q.z):!okT(q.x,yG,q.z))continue;if(!okH(q.x,0,q.z,0)||hyp(q.x-p0.x,q.z-p0.z)>.1&&!W.path({x:p0.x,z:p0.z},q,[T]))continue;if(n++<v)continue;pl=q;break}if(!pl)return null;free(t0);
   const sx=sit?(okT(pl.x+SX,yG,pl.z)?SX:-SX):0,cx=pl.x+sx,ta=Math.max(goTo(H,hc,t0,{x:pl.x,z:pl.z,act:{x:pl.x,z:pl.z,yaw:sit?sgn(sx)*PI/2:cl(yaw0*.3,-9,9)*PI/180}},false)||0,t0+(sit?1.7:1));if(ta<=0)return null;
   holdP(cT,t0+.1);if(sit)cT.P.push({t:ta-.8,x:cx,z:pl.z,y:Math.max(lastP(cT).y,big(H)+.2-b.y0),ez:1});cT.P.push({t:ta-.05,x:cx,z:pl.z,y:yG,ez:1});hc.eng=[ta-.2,1e9];hc.engT=[T];let t=ta+.05,yT=yG;holdP(cT,t);
   if(sit){pose(hc,t,"hop",1);const y=yG+b.y1-.55;t=hop(hc,t,.6,cx,pl.z,y,.9);pose(hc,t-.05,pz,1);face(hc,ta+.2,0,.4)}else{pose(hc,t,pz,1);t+=.45;holdP(hc,t)}holdP(cT,t);
   const base=lastP(hc),up=Math.min(IN?Math.max(.5,ceil-yG-b.y1-.05):2.1,2.1),top=Math.max(...grpPts(W,f).map(q=>q[1])),K=[];const Yh=Math.max(up,0);
   // over the trouble if the air is free there, else from side to side
   const L=[];const fx=W.box(f).x,fz=W.box(f).z,need=top+.35-(sit?0:base.y);if(need<=(IN?up:4.2)){const y=Math.max(up,need);L.push([[.9,0,y,0],[1.1,fx-cx,y,fz-pl.z],[.5,fx-cx,y+.1,fz-pl.z],[1.1,0,y,0],[.9,0,0,0]])}for(const w of[2.6,-2.6,1.4,-1.4])L.push([[.9,0,Yh,0],[.8,w,Yh+.1,0],[.9,0,Yh,0],[.8,0,0,0]]);L.push([[.9,0,Yh,0],[.8,0,Yh+.12,0],[.8,0,0,0]]);
   const k1=hc.P.length,k2=cT.P.length;for(const M of L){hc.P.length=k1;cT.P.length=k2;let q=t;M.forEach(([d,dx,dy,dz])=>{q+=d;hc.P.push({t:q,x:base.x+dx,z:base.z+dz,y:base.y+dy,ez:1});cT.P.push({t:q,x:cx+dx,z:pl.z+dz,y:yT+dy,ez:1})});if(clean([hc,cT],t0,q-.05,1))continue;
     let u=q;if(sit){pose(hc,u,"hop",1);u=hop(hc,u+.02,.55,pl.x,pl.z,0,.6);pose(hc,u,"stand")}else pose(hc,u+.05,"stand");holdP(cT,u+.1);if(sit)cT.P.push({t:u+.75,x:cx+M[M.length-1][1],z:pl.z,y:Math.max(home.y,big(H)+.2-b.y0),ez:1});const uh=u+(sit?1.5:.9);cT.P.push({t:uh,x:home.x,z:home.z,y:home.y,ez:1});hc.eng=[ta-.2,u+.55];return{bad:clean([hc,cT],q,uh),t0,ta,t,q,u,pl,M,cx}}return null});
  if(!r)return false;const {t0,ta,t,q,u,pl,M,cx}=r;if(beam)cT.X=(cT.X||[]).concat([{k:"beam",t0:ta-.15,t1:u+.05,d:.35,len:hold+1.2,r:1.5}]);
  F.pop(ta+.1,CH.HORN[T.help]||"",{a:"top",c:cT,dy:.4},"#ff8a1e");F.snd(ta,T.help==="helicopter"?"chop":beam?"hum":"whoosh");F.pop(t+.5,word("ride",oi,"هيييا!"),{a:"head",c:hc,dy:sit?.9:1.6});F.snd(t+.3,"whoosh");F.addFx("puff1",t,t+1.4,{a:"world",p:[pl.x,.15,pl.z]},{col:0xe8e0d0,s:.9});if(T.help==="helicopter")F.addFx("dust",t0+.4,ta+1.4,{a:"world",p:[pl.x,.1,pl.z]},{col:col(),s:1});F.addFx("puff1",u,u+1.2,{a:"world",p:[pl.x,.12,pl.z]},{col:0xe8e0d0,s:.7});F.snd(u,"pop");
  const wide=k=>{const rr=Math.max(b.x1,-b.x0);return[[k.x-rr*.8,k.y+b.y1,k.z],[k.x+rr*.8,k.y+b.y1,k.z]]},P=[];tall(hc,ta-.2,t+.8,P);[ta,t+.7].forEach(z=>wide(posAt(cT,z)).forEach(w=>P.push(w)));still(P,t0,t+.75,cl(yaw0*.3,-10,10),8,[H],[T,f],[H,T],1.03);F.shots[F.shots.length-1].key=[ta,t+.6];
  const Q=[];tall(hc,t+.75,u+.3,Q);for(let z=t+.75;z<u;z+=.4)wide(posAt(cT,z)).forEach(w=>Q.push(w));still(Q,t+.75,u+.45,cl(yaw0*.3+8,-14,14),6,[H],[T,f],[H,T],1.02);T.x=home.x;T.y=home.y;T.z=home.z;bump();result(f,u+.2,oi);X.t=u+.45;return true}
 /* ============ a hug: arms open wide, a step in, held tight ============ */
 function hug(op,oi){const p0=at(X.t),np=(a,b)=>hyp(a.x-p0.x,a.z-p0.z)-hyp(b.x-p0.x,b.z-p0.z);
  let T=op.tgt?op.tgt.c?here(op.tgt.c).find(A=>A.per||A.ani):op.tgt:W.A.filter(A=>A.per&&A!==H&&cq(A)&&!A.riders.length).sort(np)[0];if(!T||!T.per&&!T.ani||T===H||T.riders.length||p0.y>.06)return false;
  const c=cq(T),q0=c&&posAt(c,X.t);if(!c||c.ride&&c.ride.length||q0.y>1.5)return false;const lay=T.per&&lying(T),sat=T.per&&!lay&&(!!T.sup&&!c.off||/^sit/.test(poseAt(c,X.t))),low=T.ani&&T.fp.y1<2.1||lay,up=T.per&&!lay&&!sat,ps=low?"hugk":"hug",yT=yawAt(c,X.t),SO=W.actSl(H.I,"open").filter(Boolean),SH=W.poseSl(H.I,ps).filter(Boolean),SS=W.poseSl(H.I,"stand").filter(Boolean);
  // where he can stand: in front of somebody (never behind his back), at the side of a beast
  const C=[];if(T.ani||lay){const wd=lay?.55:Math.max(T.fp.z1,-T.fp.z0)*(low?.9:.86);for(const s of[1,-1])for(const al of lay?[-.55,0,-1]:[0,.4,-.4])C.push({nx:Math.sin(yT)*s,nz:Math.cos(yT)*s,ox:Math.cos(yT)*al,oz:-Math.sin(yT)*al,D:wd+(low?.78:.5)})}   // (a body lies, and a beast stands, along its own x)
  else for(const a of up?[PI/2,-PI/2,1.1,-1.1,.6,-.6,2,-2,0]:[0,.5,-.5,.9,-.9,1.3,-1.3].map(d=>yT+d)){const nx=Math.sin(a),nz=Math.cos(a);C.push({nx,nz,D:up?.94:Math.max(1.02,T.sup?W.ext(W.box(T.sup),nx,nz)+.52:0)})}
  const LS=C.map(k=>{const bx=q0.x+(k.ox||0),bz=q0.z+(k.oz||0),x1=bx+k.nx*(k.D+1.4),z1=bz+k.nz*(k.D+1.4);return Object.assign(k,{x1,z1,x:bx+k.nx*k.D,z:bz+k.nz*k.D,yaw:at2(-k.nx,-k.nz),c:hyp(x1-p0.x,z1-p0.z)*.4+Math.max(0,-k.nz)*2.2+Math.abs(k.nz)*(up?.6:0)})}).sort((a,b)=>a.c-b.c);
  const nb=T.sup?[T,T.sup].concat(T.sup.riders):[T],rest=W.A.filter(A=>A!==T);
  // (how far back he steps after it: clear of her, a wide gown and all, and free to turn there and to walk on)
  const back=(k,sh,t)=>{const y0=T.yaw;T.yaw=yawAt(c,t);const ok=d=>[0,.6,-.6].every(a=>W.posedFree(k.x+k.nx*(d-sh),k.z+k.nz*(d-sh),k.yaw+a,SS,rest))&&W.posedFree(k.x+k.nx*d,k.z+k.nz*d,k.yaw,SS,[T]),D=[.75,.86,.97,1.15,1.35,1.55],d=D.find(d=>ok(d)&&W.free(k.x+k.nx*(d-sh),k.z+k.nz*(d-sh),null,rest)&&W.free(k.x+k.nx*d,k.z+k.nz*d,null,[T]))||D.find(ok);T.yaw=y0;return d||.75};
  const r=best(LS.length*(up?3:1),v=>{const k0=LS[up?v/3|0:v],sh=up?[0,.42,.8][v%3]:0,k=Object.assign({},k0,{x:k0.x+k0.nx*sh,z:k0.z+k0.nz*sh,x1:k0.x1+k0.nx*sh,z1:k0.z1+k0.nz*sh}),t0=X.t;/* (sh: he comes out to him that far: no room to turn where he stands) */if(!W.posedFree(k.x1,k.z1,k.yaw,SS,[])||!W.posedFree(k.x1,k.z1,k.yaw,SO,[T])||!W.posedFree(k.x,k.z,k.yaw,SH,nb)||hyp(k.x1-p0.x,k.z1-p0.z)>.15&&!W.path({x:p0.x,z:p0.z},{x:k.x1,z:k.z1},[]))return null;
   const ta=goTo(H,hc,t0,{x:k.x1,z:k.z1,act:{x:k.x1,z:k.z1,yaw:k.yaw}},false);if(ta==null)return null;pose(hc,ta+.02,"open",1);const t1=ta+.75;if(up){const tq=Math.max(t0+.05,ta-(sh?.85:.25));let tt=tq+.05;if(sh){holdP(c,tq);c.P.push({t:tq+.4,x:q0.x+k.nx*sh,z:q0.z+k.nz*sh,y:q0.y,ez:1});tt=tq+.4}pose(c,tt-.05,"stand");const cur=yawAt(c,tt),to=angL(cur,k.yaw+PI,1);if(Math.abs(to-cur)>.12)face(c,tt,to,.5);if(win)pose(c,t1-.1,"open",1)}
   holdP(hc,t1);hc.P.push({t:t1+.5,x:k.x,z:k.z,y:0,ez:1});pose(hc,t1+.2,ps,1);const tb=t1+.5;if(up)pose(c,t1+.24,win?"hug":"stiff",1);const te=tb+1.75;holdP(hc,te);pose(hc,te,"stand",1);const bk=back(k,sh,te),dt=bk<1?.45:bk*.9;hc.P.push({t:te+dt,x:k.x+k.nx*bk,z:k.z+k.nz*bk,y:0,ez:1});if(up)pose(c,te,win?"laugh":"stand");else if(T.ani&&win)CF.K.state(c,tb,"happy");
   (hc.engs=hc.engs||[]).push([t1-.05,te+dt+.05,T.sup?[T,T.sup]:[T]]);return{bad:clean([hc,c],t0,te+dt+.15),t0,ta,t1,tb,te,k,sh,dt}});
  if(!r)return false;const {t0,ta,t1,tb,te,k,sh,dt}=r,tE=te+dt+.15;if(sh)moved(T,k.nx*sh,k.nz*sh);
  F.pop(ta+.12,win?"تعال تعال!":"حضن؟",{a:"head",c:hc,dy:.8},"#ffd23f");F.pop(tb+.08,word("hug",oi,"موواه!"),{a:"head",c:hc,dy:.95},"#ff8ad8");F.addFx("hearts",tb,te+.4,{a:"head",c:up||sat?c:hc,dy:.45},{s:1.7});F.addFx("sparkle",tb,tb+1.2,{a:"world",p:[(k.x+q0.x)/2,2.4,(k.z+q0.z)/2]},{s:1.3});F.snd(tb,"magic");F.snd(tb+.05,"pop");
  if(T.per)F.bub(tb+.55,te+.35,T,one(win?["الله يسعدك!","يا حبيبي!","جاء بوقته!"]:["وش تسوي؟!","خلاص، خنقتني!","فكّني!"],oi));else F.pop(tb+.6,CH.CRY[T.k]||"",{a:T.I.R.head?"head":"top",c,dy:.7});
  let ts=t0;if(ta-t0>1.8){ts=ta-.4;follow(hc,t0,ts,mid(t0,ts),1)}const P=grpPts(W,T);tall(hc,ta,tE,P);P.push([(k.x+q0.x)/2,(low?3:big(H)+.2)+1.35,(k.z+q0.z)/2]);still(P,ts,tE,cl(k.nx>0?8:-8,-14,14),7,[H,T],T.sup?[T.sup]:[],[H,T,T.sup].filter(Boolean),1.02);F.shots[F.shots.length-1].key=[t1,te];
  result(f,te+.15,oi);X.t=tE;return true}
 const DO={hug,trip:away,fetch:away,build,write,swim:along,crawl:along,move,expel,ride};
 return{step(op,oi){const t0=X.t,l=F.caps[F.caps.length-1];if(!(l&&l.txt===op.cap&&op.cap))F.caps.push({t0,t1:0,txt:op.cap||"",ic:op.it&&!op.it.quiet?op.it.id:null});const ok=DO[op.k](op,oi);if(!ok)return false;if(hc.eng&&hc.engT&&hc.eng[1]<1e8){(hc.engs=hc.engs||[]).push([hc.eng[0],hc.eng[1],hc.engT]);hc.eng=hc.engT=null}F.caps[F.caps.length-1].t1=X.t;X.prev=op;return true}}}
const rides=k=>!!SEATS[k]||AIRS.test(k);
return{KEYS,SEATS,AIRS,rides,make}})();
