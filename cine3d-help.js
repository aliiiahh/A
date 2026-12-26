"use strict";
/* ===== CH: whoever he sends for, and what everybody else does =====
   «اتصلت على الدفاع المدني وجت سيارة الإطفاء ورشّت الموية، والضيف رقص»
   The steps of a plan that are not the hero's own. js/02b-who.js says who does what, cast3d.js builds whoever comes from outside; here they
   come into the film (on foot, on wheels, through the air, out of a puff of smoke), do it, and stay to see how it ends.
   CH.make(X) → {step(op, oi)}: X is the film being compiled (cine3d-film.js): its clock t, its meter m, its tracks. A step that cannot be
   shown clean (no room, somebody in the way) answers false, and the film goes on as if it had never been tried.
   Everything obeys the rules of the hero's own steps: nobody walks through anybody, a pose is only taken where it touches nothing, and
   whoever arrives becomes one of the set: from then on everybody else walks round him. */
const CH=(()=>{
const PI=Math.PI,hyp=Math.hypot,at2=Math.atan2;
/* what they say as they arrive (Arabic is the source; English comes from scripts/i18n) */
const STRONG=/^(superhero|giant|robot)$/,HELLO={firetruck:"وين النار؟!",firefighter:"وين النار؟!",ambulance:"وين المصاب؟",doctor:"وين المريض؟",towtruck:"أبشر بالسحب!",crane:"وسّعوا الطريق!",bulldozer:"وخّروا يا جماعة!",tanker:"جاتكم الموية!",
 taxi:"وين رايحين؟",robot:"بيب! جاهز للخدمة!",genie:"شبيك لبيك!",superhero:"لا تخافون، أنا هنا!",parachutist:"جيتكم من فوق!",giant:"هوووه! وش عندكم؟",crowd:"جيناكم يا الربع!",ufo:"سلام يا أهل الأرض!",
 police:"وش صاير هنا؟",worker:"وين الشغلة؟",chef:"وين المطبخ؟",security:"وش المشكلة؟",dj:"جاهزين للأجواء؟",boss:"وش اللي يصير هنا؟!",grandma:"وش فيكم يا عيالي؟",elder:"خير يا جماعة؟",woman:"وش سويتوا؟!",
 thief:"ما شفتوني، صح؟",man:"أبشروا بالفزعة!",guest:"السلام عليكم!",boy:"أنا جيت!",girl:"أنا جيت!",bride:"وش هذا؟!",groom:"وش هذا؟!"};
const CRY={lion:"رووواااار!",dog:"هو هو هو!",cat:"ميااااو!",cow:"مووووو!",horse:"نييييه!",camel:"بعععع!",goat:"مااااع!",sheep:"مااااع!",fox:"يب يب!",chicken:"كاك كاك!",falcon:"كيييك!",parrot:"السلام عليكم!",bird:"تويت تويت!",ants:"تك تك تك!"},
 HORN={firetruck:"وييو وييو!",ambulance:"وييو وييو!",police_car:"وييو وييو!",towtruck:"بيب بيب!",helicopter:"تف تف تف تف!",drone:"بزززززز!",ufo:"وووووم!",rocket:"فوووووش!",plane:"فوووووش!",balloon:"هفففففف!",cloud:"قرررررع!"},
 HIT="طاااخ!",UP="هيييلا هوب!";
/* a car that has no way in (indoors, or nowhere to drive): its crew comes on foot */
const CREW={firetruck:"firefighter",ambulance:"medic",towtruck:"worker",crane:"worker",bulldozer:"worker",tanker:"worker",police_car:"police",pickup:"man",suv:"man",bus:"man",sedan:"man",taxi:"man",bike:"boy",motorbike:"man",cart:"man",truck:"worker"};
const PULL=/^(pull|remove|take|lift|bring)$/,WET=/^(spray|pour|extinguish|fill|cool|wash|help|use|repair|heal)$/,PUSH=/^(push|crash|hit|smash|kick|dig|bury|sweep|remove|take|help|lift)$/;
/* what hangs over the stage indoors: [x0, x1, y0, y1, z0, z1] */
const OVER={majlis:[[1.8,4.2,5.7,10,-4.8,-2.4]],kitchen:[[-8.4,-6.6,7.2,10,-4.4,-2.8],[.1,1.9,7.2,10,-4.4,-2.8],[8.6,10.4,7.2,10,-4.4,-2.8]],workshop:[[-16,16,8.3,10,-2.9,-1.9]],mall:[[-10.9,-8.3,6.6,10,-5.2,-4.6],[1.9,4.5,6.6,10,-5.2,-4.6]]};
/* nothing lifts these off the floor: they are only tugged at */
const FIXED=/^(tree|palm|escalator|elevator|manhole|puddle|carpet|traffic_light|lamp_post|dune|curtain|chandelier|ac|fuse_box|tent|sink|ants)$/;
/* what an animal makes of a verb: its mood, how it goes about it (r: rams it, t: pulls it by a rope, n: to its own content) */
const BEAST=(k,w)=>/^(pull|take|lift|remove|bring|help|repair|tie)$/.test(k)?(/^(falcon|bird|parrot|chicken)$/.test(w||"")?["angry","r"]:["walk","t"])/* (a bird swoops at it: nobody ties a rope to a falcon) */:/^(push|hit|kick|smash|crash|dig|open|bite|cut|chase|roll|throw|shoot)$/.test(k)?["angry","r"]:/^(scare|shout|angry|order|call|say|distract|panic)$/.test(k)?["angry","s"]:/^(eat|drink|mix|cook)$/.test(k)?["eat","n"]:/^(sit|hide|calm|heal|faint|fall|wear|read)$/.test(k)?["sit","n"]:k==="sleep"?["sleep","n"]:["happy","n"];
function make(X){
 const {F,W,f,H,hc,win,h0,ops,yaw0,fC,opt,cast0,VB,SAY}=X,{face,gaze,pose,walk,hop,holdP,lastP,turnWay,actShot,faceShot,pts3,grpPts,angL,ease,cl,lerp,FW}=CF.K,{posAt,yawAt,stepAt,aim,fitD,goodShot,cue,mkCheck}=CF,ST=W.ST,IN=!!W.env.indoor;
 const cq=A=>A===H?hc:F.cueOf(A),big=A=>A.per?A.I.h*A.I.g.scale.x*(A.I.gk||1):A.fp.y1,headOf=(c,t)=>yawAt(c,t)-FW(c.A);
 const bump=()=>{W.gen=W.gmax=Math.max(W.gmax||0,W.gen||0)+1};
 /* the set with the hero in it, where he stands now (or will stand, HP): everybody else walks round him */
 const ghost={i:799,k:"man",per:true,ani:false,fam:"person",y:0,riders:[],sup:null,st0:"stand",o:{},w:1};let HP=null,HPAD=0;
 function withHim(fn){const p=HP||posAt(hc,X.t),q=CW.poseBox(H.I,"stand");Object.assign(ghost,{I:H.I,x:p.x,z:p.z,y:HP?0:p.y||0,yaw:HP?HP.yaw:yawAt(hc,X.t),fp:q.all,sl:HP&&HP.ps?W.actSl(H.I,HP.ps):HPAD?q.sl.map(b=>b&&Object.assign({},b,{x0:b.x0-HPAD,x1:b.x1+HPAD,z0:b.z0-HPAD,z1:b.z1+HPAD})):q.sl});W.A.push(ghost);bump();try{return fn()}finally{const i=W.A.indexOf(ghost);if(i>=0)W.A.splice(i,1);bump()}}
 const around=(A,fn)=>A===H?fn():withHim(fn);
 /* (whoever works next to him leaves room for both their elbows, where there is any) */
 const roomFor=(A,fn)=>{if(A===H)return fn();let r=null;HPAD=.24;try{r=withHim(fn)}finally{HPAD=0}return r||withHim(fn)};
 // how often any of these tracks touches anything from t0 to t1, with everybody as they really are then
 function clean(cs,t0,t1,most,hard){const CK=mkCheck(F,W);let n=0;for(const c of cs)for(let q=t0+.02;q<=t1;q+=.07)if(CK.clash(c,q,CK.at(c,q),null,!hard&&!c.A.ani)&&++n>=(most||2))return n;return n}
 const settle=(A,c,t)=>{if(A===H)return;const p=posAt(c,t);A.x=p.x;A.z=p.z;A.y=p.y||0;A.yaw=yawAt(c,t)};
 // the first way of doing it (0, 1, 2…) that touches nothing; failing that the one that touches least, if that is next to nothing
 function best(n,build){let b=null;for(let v=0;v<n;v++){const s=X.snap(),r=build(v);if(r&&!r.bad)return r;if(r&&(!b||r.bad<b.bad))b={v,bad:r.bad};X.back(s);if(!r&&v&&v<n-2)v=n-2/* (no place for it: straight to the last way, on the spot) */}
  return b&&b.bad<=1?build(b.v):null}
 /* ---------- who ---------- */
 const inFilm=A=>{const c=F.cueOf(A);return!!c&&!c.gone};
 const here=c=>F.cues.filter(q=>q.A.help===c&&!q.gone).map(q=>q.A);
 const lying=A=>/^(faint|sleep)$/.test((stepAt(cq(A).Q,X.t)||{}).v||A.st0);
 function who(by){if(!by)return[];if(Array.isArray(by))return[...new Set([].concat(...by.map(who)))];if(by==="hero")return[H];
  const H1=F.cues.filter(q=>q.A.help&&!q.gone&&(q.A.per||q.A.ani)&&!q.A.car).map(q=>q.A),S1=cast0.filter(A=>A.per&&inFilm(A)&&!lying(A)&&A!==f);
  if(by==="we")return[H].concat(H1.length?H1:S1.slice(0,2));if(by==="them")return H1.length?H1:S1;if(by==="all")return[H].concat(H1,S1);
  if(by.i!=null)return cast0[by.i]&&inFilm(cast0[by.i])?[cast0[by.i]]:[];if(by.c){const L=here(by.c);/* (or it is one that stands there because he had something to do with it: «اعطي القطة السمكة وترجع الحذاء») */return L.length?L:F.cues.filter(q=>q.A.made&&q.A.live&&q.A.k===by.c&&!q.gone).map(q=>q.A)}return[]}
 const isBy=(b,c)=>!!b&&(b==="we"||b==="all"||b==="them"||[].concat(b).some(q=>q&&q.c===c));
 const nextOf=(c,oi)=>{for(let i=oi+1;i<ops.length;i++)if(ops[i].by&&ops[i].k!=="leave"&&isBy(ops[i].by,c))return ops[i];return null};
 // what it is done to (nothing named: the problem itself; nobody does anything to himself)
 function light(T){return!FIXED.test(T.k)&&!T.sup&&!T.riders.some(r=>r.per||r.ani)&&!T.help&&!T.per&&!T.ani}
 const vOf=(op,T,D)=>/^(lift|take|remove)$/.test(op.k)&&T&&!T.per&&!T.ani?Object.assign({},VB[op.k]||VB.use,{p:topOf(T)-(T.y||0)>1.75*Math.max(...D.map(A=>A.I.g.scale.x))-.4?"give":"put",gap:light(T)&&D.some(A=>STRONG.test(A.help))?.36:T.k==="tent"?.36:0}/* (whoever is going to lift it over his head leaves it room to go up past him; a tent leans out at its foot) */):VB[op.k]||VB.use;
 function tgt(op,D){let T=null;if(op&&op.to){T=op.to.i!=null?cast0[op.to.i]:here(op.to.c)[0]||null;if(T&&!inFilm(T))T=null}const V=op&&(VB[op.k]||VB.use);if(!T&&(!V||V.m!=="self"))T=f;if(T&&D&&D.includes(T))T=D.includes(f)?null:f;return T}
 /* ---------- where ---------- */
 const hands=V=>/^(touch|give|near)$/.test(V.m),turned=sl=>sl.map(b=>b&&{x0:-b.z1,x1:-b.z0,z0:b.x0,z1:b.x1,y0:b.y0,y1:b.y1});
 /* where A can do it to T, coming from «from»: the place he walks to, and the step in from there until his hands (or its nose) meet it */
 // (how many stand between a place and the lens: whoever does something is not to do it behind somebody's back)
 function behind(x,z,T){const a=yaw0*.4*PI/180,lx=Math.sin(a),lz=Math.cos(a);let n=0;for(const B of W.A){if(W.FLAT.test(B.k))continue;const b=W.box(B);if(b.y1<(B===T?2.1:1.7)||b.y0>2.6)continue;const dx=b.x-x,dz=b.z-z,al=dx*lx+dz*lz,off=Math.abs(dx*lz-dz*lx),r=Math.abs(b.hx*(b.c*lz+b.s*lx))+Math.abs(b.hz*(b.s*lz-b.c*lx));if(al>.7&&al<8&&off<r+.15)n++}return n}
 function place(A,T,V,from,no){const a=A.ani,L=[],dd=V.m==="touch"||V.m==="give"||V.m==="on"?.5:Math.max(.5,(V.d||1)-.3)+(a?.5:0);
  const ps=a?[null]:hands(V)?[...new Set([V.p,"give","put"])]:[...new Set([V.m==="on"?"cheer":V.p,"clap","stand"])];
  for(const d of[dd,dd+.9,dd+2])for(const s of W.spots(T,{d,from,ign:[A]})){s.hid=behind(s.x,s.z,T);L.push(s)}
  L.sort((p,q)=>p.hid-q.hid);
  for(const p of ps){const sl=a?turned(A.sl):W.actSl(A.I,p);
   for(const s of L){if(no&&no.some(q=>hyp(q.x-s.x,q.z-s.z)<.3))continue;
    if(hands(V)){const r=W.approach(T,s,sl,V.m==="near"?V.d:a?.22:V.gap||(V.m==="give"?.14:.04),[A]);if(!r||r.short>(V.m==="near"?1.4:.6)||(r.x-s.x)*Math.sin(r.yaw)+(r.z-s.z)*Math.cos(r.yaw)<-.4||!a&&!W.posedFree(r.x,r.z,r.yaw,W.poseSl(A.I,"stand"),[A]))continue;return{x:s.x,z:s.z,act:r,P:p}}
    const h=at2(T.x-s.x,T.z-s.z)*(V.m==="self"||V.m==="on"?.4:1);if(W.posedFree(s.x,s.z,h,sl,[A]))return{x:s.x,z:s.z,act:{x:s.x,z:s.z,yaw:h},P:p}}}
  return null}
 /* somebody who stands so close to a thing that he cannot turn round without touching it takes a step away from it first */
 function roomy(A,c,t){const p=posAt(c,t);if(p.y>.06)return t;const cur=headOf(c,t),sl=A.ani?turned(A.sl):W.poseSl(A.I,"walk"),RD=[0,.8,-.8,1.6,-1.6,2.4,-2.4,PI],n=(x,z)=>RD.reduce((s,a)=>s+(W.posedFree(x,z,cur+a,sl,[A])?0:1),0);
  return around(A,()=>{const n0=n(p.x,p.z);if(!n0)return t;let b=null;for(const r of[.25,.45,.65,.85])for(let k=0;k<12;k++){const a=k*PI/6,x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r,q=n(x,z);if(q<n0&&(!b||q+r*1.5<b.s-1e-6)&&W.posedFree(p.x+Math.sin(a)*r*.5,p.z+Math.cos(a)*r*.5,cur,sl,[A]))b={x,z,s:q+r*1.5,r}}
   if(!b)return t;holdP(c,t);if(A.ani)pose(c,t,"walk");const d=.22+b.r*.5;c.P.push({t:t+d,x:b.x,z:b.z,y:0,ez:1});pose(c,t+d,A.ani?"idle":"stand");return t+d+.02})}
 /* he goes there round everything, turns to it and steps in; returns the time he is there (null: no way) */
 const wide=A=>A.per?ST.r*Math.max(1.22,A.I.g.scale.x*.95):undefined;// (with room to spare round everybody, if there is any; a giant needs more)
 const lenOf=(p,pts)=>pts.reduce((s,q,i)=>{const a=i?pts[i-1]:p;return s+hyp(q.x-a.x,q.z-a.z)},0),detour=(p,pts)=>{const q=pts[pts.length-1];return lenOf(p,pts)>Math.max(8,hyp(q.x-p.x,q.z-p.z)*1.6+2.5)};// (nobody walks all the way round the set to help)
 function goTo(A,c,t,pl,fast){const p=posAt(c,t),idle=A.ani?"idle":"stand";
  if(hyp(pl.x-p.x,pl.z-p.z)>.15){const bk=[c.P.slice(),c.Q.slice(),c.Y.slice()],P0=around(A,()=>[A.per?W.path({x:p.x,z:p.z},pl,[A],wide(A)):null,W.path({x:p.x,z:p.z},pl,[A])]).filter(q=>q&&!detour(p,q));if(!P0.length)return null;
   for(let i=0;i<P0.length;i++){const pts=P0[i],len=lenOf(p,pts),run=fast||len>7,t1=walk(c,t,pts,run?4.2:2.8,run?"run":"walk",1.5);pose(c,t1,idle);if(i===P0.length-1||!clean([c],t,t1,1)){t=t1;break}[c.P,c.Q,c.Y]=bk.map(q=>q.slice())}}
  const a=pl.act,d=hyp(a.x-pl.x,a.z-pl.z);face(c,t,a.yaw,.3);t+=.3;
  if(d>.6&&A.per){t=walk(c,t,[{x:a.x,z:a.z}],2.2,"walk");pose(c,t,idle);face(c,t,a.yaw,.2);t+=.2}
  else if(d>.04){holdP(c,t);const dt=cl(d/1.4,.22,.9);if(A.ani)pose(c,t,"walk");c.P.push({t:t+dt,x:a.x,z:a.z,y:0,ez:1});t+=dt;if(A.ani)pose(c,t,"idle")}
  return t}
 /* somebody sitting gets off his seat first: a hop to a free place beside it (null: there is none, he stays where he is) */
 function offSeat(A,t){const c=F.cueOf(A);if(!A.sup||c.off)return t;const bk=[c.P.slice(),c.Q.slice(),c.Y.slice()],CK=mkCheck(F,W);
  for(const s of withHim(()=>W.spots(A.sup,{d:.15,ign:[A]}))){hop(c,t,.5,s.x,s.z,0,.5);pose(c,t,"hop");pose(c,t+.5,"stand");c.off=1;c.offT=t+.5;let bad=false;for(let q=t;q<=t+.8&&!bad;q+=.05)bad=CK.clash(c,q,CK.at(c,q));
   if(!bad){const b=CW.poseBox(A.I,"stand");settle(A,c,t+.5);A.sl=b.sl;A.fp=b.all;bump();return t+.55}
   c.P=bk[0].slice();c.Q=bk[1].slice();c.Y=bk[2].slice();c.off=0;c.offT=undefined}
  return null}
 // the hero turns to see it (as far round as he has the room), and is glad of it
 function heLooks(t,x,z,p){const q=posAt(hc,t);if(q.y>.06)return;const K=[hc.P,hc.Y,hc.Q],keep=()=>{hc.P=K[0].slice();hc.Y=K[1].slice();hc.Q=K[2].slice()};keep();gaze(hc,t,at2(x-q.x,z-q.z),.35,p);if(clean([hc],t,t+.7,1))keep();
  // (his own bit is over: his arms come down while the other one works)
  {const v=(stepAt(hc.Q,t)||{}).v;if(/^(shout|angry|point|wave|panic|order|cheer|clap|spray)$/.test(v||"")&&!hc.Q.some(k=>k.t>t))pose(hc,t,"stand")}
  if(p&&W.posedFree(q.x,q.z,yawAt(hc,t+.4),W.poseSl(H.I,p),[])){const L=[hc.P.slice(),hc.Y.slice(),hc.Q.slice()];pose(hc,t+.4,p);pose(hc,t+1.35,"stand");if(clean([hc],t+.35,t+1.8,1))[hc.P,hc.Y,hc.Q]=L}}
 /* ---------- the pictures ---------- */
 const low=y=>Math.min(y,2.3),tall=(c,t0,t1,P)=>{for(let q=t0;q<=t1+.01;q+=.15){const p=posAt(c,q),h=big(c.A);P.push([p.x-.35,p.y||0,p.z],[p.x+.35,(p.y||0)+h+.15,p.z])}return P};
 // somebody walking in: the lens goes with him, a little ahead of him, so that it is his face we see
 const follow=(c,t0,t1,yw,k)=>{const h=big(c.A),d=8.8*Math.max(.8,h/3.45)*(k||1),y=Math.max(.9,h*.52);F.shots.push({t0,t1,a:Object.assign(aim([posAt(c,t0).x,y,posAt(c,t0).z],yw,10,d,32),{fol:c}),b:Object.assign(aim([posAt(c,t1).x,y,posAt(c,t1).z],yw*.7,10,d*.93,32),{fol:c}),fol:c,co:F.cues.filter(q=>q!==c&&q.A.help&&!q.gone).map(q=>q.A)})};
 // a still picture that holds these points
 function still(P,t0,t1,yw,pt,who,co,skip,k){const g=fitD(P,yw,pt,32),l=[g.c[0],g.c[1]*.92,g.c[2]],d=Math.max(5.6,g.d*(k||1.08));F.shots.push({t0,t1,a:goodShot(W,l,yw,pt,d*1.03,32,skip),b:goodShot(W,l,yw+3,pt,d*.97,32,skip),who,co})}
 // somebody doing something to something
 function shotOf(cs,T,ts,ta,te,tE,more){const c=cs[0],p=posAt(c,ta),hy=angL(0,headOf(c,ta+.1),1)*180/PI,cx=T?W.box(T).x:p.x+Math.sin(hy*PI/180),side=p.x<cx?-1:1,P=[],who=cs.map(q=>q.A);cs.forEach(q=>tall(q,ts,tE,P));if(T)grpPts(W,T).forEach(q=>P.push(q));(more||[]).forEach(q=>P.push(q));
  const co=W.A.filter(A=>(A.per||A.ani)&&A!==T&&!who.includes(A)&&!A.sup&&W.cdist(W.box(A),p.x,p.z)<1.6);co.forEach(A=>pts3(W,A).forEach(q=>P.push(q)));
  const yw=T?cl(Math.abs(hy)>165?-side*34:hy*.42,-38,38):cl(hy*.5,-34,34),key=[ta+.1,Math.min(tE,te+.3)];
  if(c.A.per){const S=actShot(F,W,c,T,ta+(te-ta)*.55,P,yw,low);F.shots.push({t0:ts,t1:tE,key,a:S.s,b:aim([S.fd.c[0],low(S.fd.c[1])-.1,S.fd.c[2]],S.y+side*4,S.pt-2,Math.max(5.2,S.fd.d),32),who:who.slice(0,2).concat(T?[T]:[]),co:co.concat(who.slice(2))})}
  else{const g=fitD(P,yw,14,32),l=[g.c[0],low(g.c[1]),g.c[2]],sk=who.concat(T||[]);F.shots.push({t0:ts,t1:tE,key,a:goodShot(W,l,yw,14,Math.max(5.6,g.d*1.1),32,sk),b:goodShot(W,l,yw+side*4,12,Math.max(5.4,g.d),32,sk),who:who.slice(0,2).concat(T?[T]:[]),co})}}
 /* how it went: the problem gets a little better or worse, and a mark over it says so */
 function result(T,t,oi){const n=Math.max(1,ops.length-oi),mv=win?-Math.max(1,Math.round(X.m/n)):1;X.m=cl(X.m+mv,win?1:2,11);F.meter.push([t,X.m]);const B=W.box(T||f),p=[B.x,cl(B.y1*.6,.6,2.6)+1.2,B.z];
  if(win)F.addFx("sparkle",t,t+1.2,{a:"world",p:[B.x,cl(B.y1*.6,.6,2.4),B.z]},{s:.9});else F.addFx("puff1",t,t+1.6,{a:"world",p:[B.x,cl(B.y1*.6,.6,2.4),B.z]},{col:0x8f8f98,s:.8});F.pop(t+.06,win?"✓":"؟!",{a:"world",p},win?"#3ddc84":"#ff4b5c");F.snd(t+.06,win?"pop":"snap")}
 const say=(A,t,s,d)=>{if(!s)return;const c=cq(A);if(A.per)F.bub(t,t+(d||1.5),A,s);else F.pop(t,s,{a:A.I.R.head?"head":"top",c,dy:.7},"#ffe14d")};
 /* ============ they come ============ */
 function come(op,oi){const cs=[...new Set(op.cs)].filter(c=>!here(c).length),foot=[];let ok=false;
  cs.slice(0,3).forEach(c=>{const m=(WHO.info(c)||{}).m;if(m==="car"){if(arriveCar(c,oi))ok=true;else foot.push(c)}else if(m==="fly"&&!/^(falcon|bird|parrot|parachutist)$/.test(c)){if(arriveAir(c,oi))ok=true}else if(/^(genie|superhero|parachutist|falcon|bird)$/.test(c)){if(arriveSpecial(c,oi))ok=true;else foot.push(c)}else foot.push(c)});
  // (people walk in together; an animal or a giant comes in on his own)
  const solo=foot.filter(c=>c==="giant"||(WHO.info(c)||{}).m==="beast"),grp=foot.filter(c=>!solo.includes(c));
  if(grp.length&&arriveFoot(grp,oi))ok=true;solo.forEach(c=>{if(arriveFoot([c],oi))ok=true});return ok}
 const nameOf=c=>(X.said&&X.said[c])||(WHO.info(c)||{}).l||"";/* (in his own words, if he gave them a name) */
 const PULLS=/^(pull|lift|remove|take)$/,helper=(c,n)=>{const k=CREW[c]&&(IN||n==="crew")?CREW[c]:c,A=opt.help(k,typeof n==="number"?n:0);if(A)A.help=c;return A};
 /* ---- on foot, from the right: they are walking already as we see them */
 function arriveFoot(cs,oi,o){o=o||{};const L=[];cs.forEach(c=>{const n=c==="crowd"?3:1;for(let j=0;j<n&&L.length<3;j++){const A=helper(c,CREW[c]?"crew":j);if(A)L.push({A,c})}});if(!L.length)return false;
  // (side by side they need two metres, one behind the other as much: a squad comes in as a triangle)
  const n=L.length,WAYS=o.from?[[[o.from.x,o.from.z]]]:n===1?[[[11.6,2.8]],[[11.6,4]],[[11.6,1.5]],[[11.6,.2]],[[11.6,-1.4]]]:n===2?[[[10.95,3.85],[11.3,1.75]],[[10.95,1.75],[11.3,3.85]],[[10.95,2.8],[13.2,2.8]],[[10.95,.9],[11.3,-1.3]]]:[[[10.95,3.85],[11.1,1.72],[13,2.8]],[[10.95,1.72],[11.1,3.85],[13,2.8]],[[10.95,2.8],[13.2,3.75],[13.3,1.75]],[[10.95,.9],[11.1,-1.3],[13,-.2]]],t0=X.t;
  let R=null,top=-1,won=0;for(let w=0;w<WAYS.length;w++){const s=X.snap();R=enter(WAYS[w]);if(R.in0.length===n)break;if(R.in0.length>top){top=R.in0.length;won=w}X.back(s);R=null}
  if(!R)R=enter(WAYS[won]);const {cu,in0}=R;if(!in0.length)return false;const tE=R.tE;
  function enter(SLOT){const cu=[],in0=[];let tE=t0;for(let i=0;i<n;i++){const q=L[i],A=q.A,S=SLOT[i],e={x:o.from?S[0]:Math.min(11,S[0]),z:S[1]},o1=nextOf(q.c,oi),T=tgt(o1,[A])||f,V=o1&&!FIXK.test(o1.k)&&(!A.ani||BEAST(o1.k,A.k)[1]==="r")?(A.ani?VB.push:vOf(o1,T,[A])):VB.look,no=[],run=q.c==="lion"||q.c==="dog",sp=[3,2.85,2.75][i]*(run?1.45:q.c==="giant"?1.15:1);let got=null;
   // (no way to stand close to it: in the free lane before the set, as near as can be, the way it walks or half turned to it)
   const lane0=[];for(const dx of[1.5,3,0,4.5,-1.5,6])for(const z of[2.85,3.5])for(const y of[at2(T.x-(T.x+dx),T.z-z),-PI/2,-PI*.7])lane0.push({x:cl(T.x+dx,-9,9.4),z,act:{x:cl(T.x+dx,-9,9.4),z,yaw:y},P:null,ln:1});
   // (the lane is taken too: any free place in the set, the nearest to it first)
   const any=[];for(let x=-9;x<9.5;x+=.8)for(let z=-3.6;z<3.7;z+=.6){const d=hyp(x-T.x,z-T.z);if(d>1.2&&d<7.5)any.push([d+hyp(x-e.x,z-e.z)*.3+(z<T.z-1?1.5:0),x,z])}any.sort((a,b)=>a[0]-b[0]);any.slice(0,70).forEach(([,x,z])=>{for(const y of[at2(T.x-x,T.z-z),-PI/2])lane0.push({x,z,act:{x,z,yaw:y},P:null,ln:1})});
   for(let k=0;k<13&&!got;k++){let pl=null;if(k<5)pl=roomFor(A,()=>place(A,T,V,e,no));if(!pl){k=Math.max(k,5);while(lane0.length&&!pl){const q=lane0.shift();if(withHim(()=>W.free(q.x,q.z)&&W.reach(e,q,[A])&&W.posedFree(q.x,q.z,q.act.yaw,A.ani?turned(A.sl):W.poseSl(A.I,"stand"),[A])))pl=q}}if(!pl)break;no.push(pl);for(const rr of A.per?[wide(A),undefined]:[undefined]){if(got)break;const pts=withHim(()=>W.path(e,pl,[A],rr));if(!pts||detour(e,pts))continue;
    for(const d of i?[0,.4,.8,1.2,1.7]:[0]){const go=d&&!IN,c=cue(A,S[0]+(go?d*sp:0),S[1],-PI/2+FW(A),d&&!go?(A.ani?"idle":"stand"):"walk",0);/* (in the open the next one has farther to come; in a room he waits a moment) */c.P[0].t=t0;c.on=[t0,1e9];F.cues.push(c);let t=walk(c,go?t0:t0+d,go?[{x:S[0],z:S[1]}].concat(pts):pts,sp,run?"run":"walk");pose(c,t,A.ani?"idle":"stand");face(c,t,pl.ln?pl.act.yaw:at2(T.x-pl.x,T.z-pl.z),.3);t+=.3;
     if(!clean([c],t0,t+.25,1,1)){got={c,t,pl};A.next=pl.ln||A.ani&&V!==VB.push?null:{pl,T,k:o1&&o1.k};break}F.cues.pop()}}}
   if(!got){if(!i)break;continue}
   A.x=got.pl.x;A.z=got.pl.z;A.y=0;settle(A,got.c,got.t);W.A.push(A);bump();q.t=got.t;cu.push(got.c);in0.push(q);tE=Math.max(tE,got.t)}return{cu,in0,tE}}
  const A=in0[0].A,c=cu[0],tA=in0[0].t,k0=in0[0].c;
  // whoever was there first moves on a little if the others need the time: they all stand before anybody speaks
  if(!o.quiet){F.pop(t0+.35,nameOf(k0),{a:A.I.R.head?"head":"top",c,dy:1.15},"#7ff0ff");F.snd(t0+.3,"pop")}
  // the walk in, then his face as he says what he came for
  const tS=Math.max(t0+1.2,tA-.1,tE-1);let te=Math.max(tS+1.45,tE+.1);follow(c,t0,tS,-34,in0.length>1?1.16:1);heLooks(tA-.9,A.x,A.z,"wave");
  if(A.per){say(A,tS+.1,HELLO[k0],1.35);const fs=faceShot(F,W,A,tS,[posAt(hc,tS)].concat(W.A.filter(B=>B!==A&&(B.per||B.ani)).map(B=>posAt(cq(B),tS))),(A.y||0)+W.headY(A,"stand")-.14,A.I.g.scale.x>1.2?8:5.8,6,.5,.25);
   F.shots.push({t0:tS,t1:te,ins:1,cu:1,who:[A],a:fs.s,b:fs.e})}
  else{pose(c,tS,/lion|dog/.test(k0)?"angry":"happy");say(A,tS+.15,CRY[A.k]);F.addFx("wave1",tS+.1,tS+1.4,{a:"head",c},{s:.8});F.snd(tS+.15,/lion|dog|camel|cow/.test(k0)?"roar":"pop");pose(c,te-.1,"idle");
   const P=tall(c,tS,te,[]);pts3(W,A).forEach(q=>P.push(q));P.push([A.x,big(A)+1.1,A.z]);still(P,tS,te,cl(angL(0,headOf(c,te),1)*180/PI*.5,-38,38),9,[A],[],[A],1.14)}
  X.t=te;in0.forEach((q,i)=>settle(q.A,cu[i],te));bump();return true}
 /* ---- out of a puff of smoke, or down from the sky */
 function arriveSpecial(c,oi){const A=helper(c,0);if(!A)return false;const o1=nextOf(c,oi),T=tgt(o1,[A])||f,V=o1&&!FIXK.test(o1.k)?vOf(o1,T,[A]):VB.look,up=IN?4.4:7.6;
  const r=best(6,v=>{const t0=X.t;let pl=null;const ok=withHim(()=>{const av=[];A.x=A.z=40;for(let k=0;k<=v;k++){pl=place(A,T,V,W.free(0,ST.lane,ST.r,[A])&&v<4?{x:0,z:ST.lane}:null,av)||place(A,T,V,null,av);if(!pl)return false;av.push(pl)}return true});if(!ok)return null;
   const h=at2(T.x-pl.x,T.z-pl.z),cu=cue(A,pl.x,pl.z,cl(h,-1.2,1.2)+FW(A),A.ani?"fly":"stand",0);let tE;
   if(c==="genie"){cu.pop=1;cu.on=[t0+.4,1e9];pose(cu,t0+.95,"cheer");pose(cu,t0+1.7,"stand");tE=t0+1.75}
   else if(c==="parachutist"){cu.on=[t0,1e9];cu.P=[{t:t0,x:pl.x,z:pl.z,y:up}];cu.Q=[{t:t0,v:"cheer"}];cu.P.push({t:t0+(IN?1.7:2.5),x:pl.x,z:pl.z,y:0});tE=t0+(IN?1.7:2.5);pose(cu,tE,"stand");tE+=.35}
   else{const sx=pl.x>3?-1:1,b=A.ani;cu.on=[t0,1e9];cu.P=[{t:t0,x:pl.x+sx*(b?6:3.4),z:pl.z+.4,y:up}];cu.Y=[{t:t0,v:-sx*PI/2+FW(A),d:0}];cu.Q=[{t:t0,v:b?"fly":"float"}];cu.P.push({t:t0+(b?1.5:.95),x:pl.x,z:pl.z,y:0,ez:b?1:0});tE=t0+(b?1.5:.95);pose(cu,tE,b?"idle":"stand");face(cu,tE,cl(h,-1.2,1.2),.35);tE+=.4}
   A.x=pl.x;A.z=pl.z;A.y=0;A.yaw=yawAt(cu,tE);F.cues.push(cu);W.A.push(A);bump();return{bad:clean([cu],t0+(c==="genie"?.45:0),tE),t0,tE,cu,pl}});
  if(!r)return false;const {t0,tE,cu,pl}=r;let te=tE+(A.per?1.35:.8);const at=[pl.x,1.1,pl.z],P=[];pts3(W,A).forEach(q=>P.push(q));P.push([pl.x-1.2,0,pl.z],[pl.x+1.2,c==="genie"?4.4:4.7,pl.z]);
  if(c==="genie"){F.addFx("whirl",t0,t0+.7,{a:"world",p:[pl.x,.4,pl.z]},{to:null,s:1.1});F.addFx("puff1",t0+.25,t0+2,{a:"world",p:at},{s:1.6,col:0xb88aff});F.addFx("sparkle",t0+.35,t0+1.6,{a:"world",p:[pl.x,2,pl.z]},{s:1.4,cols:[0xc77dff,0xffe14d,0x7ff0ff]});F.snd(t0+.3,"boom");F.pop(t0+.4,"بوووف!",{a:"world",p:[pl.x+1.2,3.4,pl.z]},"#c77dff")}
  else{F.addFx("puff1",tE-.4,tE+1.2,{a:"world",p:[pl.x,.15,pl.z]},{s:.9,col:0xe8e0d0});if(A.per&&c!=="parachutist"){F.addFx("shock",tE-.4,tE+.2,{a:"world",p:[pl.x,.2,pl.z]},{s:1});F.shk.push([tE-.4,.25,.4]);F.snd(tE-.4,"boom")}else F.snd(t0+.2,"pop")}
  F.pop(t0+(c==="genie"?1:.25),nameOf(c),{a:"head",c:cu,dy:1.1},"#7ff0ff");heLooks(t0+.5,pl.x,pl.z,"wave");
  // (he is seen coming down and landing: from wherever nobody stands in front of him)
  {const S=actShot(F,W,cu,null,tE-.05,P,cl(yaw0-6,-20,20),y=>y);F.shots.push({t0,t1:tE-.02,ent:1,key:[Math.max(t0,tE-.55),tE-.04],a:S.s,b:aim(S.fd.c,S.y+3,S.pt-1,Math.max(5.6,S.fd.d*1.04),32),who:[A],co:[]})}say(A,tE,A.per?HELLO[c]:CRY[A.k],1.3);
  if(A.per){const fs=faceShot(F,W,A,tE,[posAt(hc,tE)].concat(W.A.filter(B=>B!==A&&(B.per||B.ani)).map(B=>posAt(cq(B),tE))),W.headY(A,"stand")-.14,5.8,6,.4,0);F.shots.push({t0:tE-.02,t1:te,ins:1,cu:1,who:[A],a:fs.s,b:fs.e})}else F.shots[F.shots.length-1].t1=te;
  X.t=te;settle(A,cu,te);bump();return true}
 /* ---- on wheels, from the right: the straight way in that brings it nearest to what it came for. It stops well short of everybody,
         and the hero, if he is standing in its way, gets out of it: he has seen it coming */
 function lane(A,T,yaw,gap,him,far){const sl=A.sl.map(b=>b&&(yaw?{x0:-b.x1,x1:-b.x0,z0:-b.z1,z1:-b.z0,y0:b.y0,y1:b.y1}:b)).filter(Boolean),x0=Math.min(...sl.map(b=>b.x0)),OB=[];let bst=null;
  const eye=B=>{if(W.FLAT.test(B.k)||B===A)return;const m=B.per||B.ani?.75:.15;W.slabs(B).forEach(s=>{const ex=Math.abs(s.hx*s.c)+Math.abs(s.hz*s.s),ez=Math.abs(s.hx*s.s)+Math.abs(s.hz*s.c);OB.push([s.x+ex,s.z-ez-m,s.z+ez+m,s.y0,s.y1,B.per||B.ani?.5:0])})};
  if(him)withHim(()=>W.A.forEach(eye));else W.A.forEach(eye);
  const TB=W.box(T),tx=TB.x+Math.abs(TB.hx*TB.c)+Math.abs(TB.hz*TB.s);
  for(let z=-3.1;z<=3.45;z+=.4){let x=tx+gap-x0;for(const b of sl)for(const o of OB)if(o[4]>b.y0+.02&&o[3]<b.y1&&o[2]>z+b.z0&&o[1]<z+b.z1)x=Math.max(x,o[0]+Math.max(gap,o[5])-b.x0);
   const nose=x+x0;if(nose>(far?11.4:9))continue;const s=x+Math.abs(z-TB.z)*.4+Math.max(0,z-TB.z-.5)*.8;if(!bst||s<bst.s)bst={x,z,s,nose,tx,w0:z+Math.min(...sl.map(b=>b.z0)),w1:z+Math.max(...sl.map(b=>b.z1))}}
  return bst}
 // he jogs out of the way of it (to a free place beside what the trouble is, off the road): null if there is none
 function aside(cu,L,T,t0,te){const p=posAt(hc,t0);if(p.y>.06)return null;const off=s=>s.x<L.tx+.1||s.z>L.w1+1.1&&s.x<L.nose,bk=[hc.P.slice(),hc.Q.slice(),hc.Y.slice()],S=[];
  for(const d of[.7,1.3,2])for(const s of W.spots(T,{d,from:p,ign:[cu.A]}))if(off(s)&&hyp(s.x-p.x,s.z-p.z)<12){s.hid=behind(s.x,s.z,T)+(s.z>T.z+.6?cl((s.x-2*T.x+L.tx)/(2*(L.tx-T.x)),0,1.5):0);S.push(s)}/* (nor in front of it all: we want to see it) */
  S.sort((a,b)=>a.hid-b.hid);
  for(const s of S.slice(0,7))for(const w of[.3,.05]){const pts=W.path({x:p.x,z:p.z},s,[cu.A]);if(!pts)break;gaze(hc,t0+.02,PI/2,.25,"stand");const t1=walk(hc,t0+w,pts,4.6,"run",1.6);pose(hc,t1,"stand");gaze(hc,t1,at2(L.x-s.x,L.z-s.z),.35,"stand");
   if(t1<te&&!clean([hc,cu],t0,te+.2))return{x:s.x,z:s.z,t:t1};hc.P=bk[0].slice();hc.Q=bk[1].slice();hc.Y=bk[2].slice()}
  return null}
 function arriveCar(c,oi){if(IN)return false;const A=opt.help(c,0);if(!A||A.per)return false;const o1=nextOf(c,oi),T=tgt(o1,[A])||f,back=c==="towtruck"||o1&&PULLS.test(o1.k)&&!/crane|bulldozer|firetruck|ambulance/.test(c),yaw=back?0:PI,gap=c==="crane"?1.2:back?1.3:.9;
  A.help=c==="ambulance"?"ambulance:car":c;A.car=1;const t0=X.t,D=22,dt=back?2.8:2.5,te=t0+dt+.75;let L=null,cu=null,mv=null;
  const come1=q=>{cu=cue(A,q.x+D,q.z,yaw,null,0);cu.on=[t0,1e9];cu.P=[{t:t0,x:q.x+D,z:q.z,y:0},{t:t0+dt,x:q.x,z:q.z,y:0,eo:1}];F.cues.push(cu)};
  // first as if he were not there: is he in its way (or would it hide him)? then he has to have somewhere to go
  for(const [him,far] of[[0,0],[1,0],[0,1],[1,1]]){L=lane(A,T,yaw,gap,him,far);if(!L)continue;come1(L);A.x=L.x;A.z=L.z;A.y=0;A.yaw=yaw;W.A.push(A);bump();const hp=posAt(hc,t0);if(!him&&hp.x>L.tx-.3&&hp.z<L.w1+1.1&&(mv=aside(cu,L,T,t0,te)))break;if(!clean([cu,hc],t0,te))break;F.cues.pop();W.A.splice(W.A.indexOf(A),1);bump();L=null}
  if(!L)return false;if(W.env.side)F.side=1;
  // it comes: seen from ahead of it as it tears along, then from the side as it pulls up by what it came for
  const tc=t0+1.15,y=Math.min(1.9,A.fp.y1*.5),len=A.fp.x1-A.fp.x0,q0=posAt(cu,t0),q1=posAt(cu,tc),dd=8.5+len*.45;F.shots.push({t0,t1:tc,fol:cu,co:[H,T],a:Object.assign(aim([q0.x-(back?0:len*.15),y,q0.z],-46,5,dd*1.06,34),{fol:cu}),b:Object.assign(aim([q1.x-(back?0:len*.15),y,q1.z],-34,7,dd*.94,34),{fol:cu})});
  const P=grpPts(W,T),B=W.box(A),hp=posAt(hc,te);P.push([L.nose,0,L.z-1],[L.nose+Math.min(5.2,len*.7),Math.min(3.4,B.y1)+.3,L.z+1]);if(Math.abs(hp.x-T.x)<7)P.push([hp.x-.5,0,hp.z],[hp.x+.5,3.7,hp.z]);still(P,tc,te,cl(yaw0*.4+8,-6,16),12,[T],[A,H],[A,T,H].concat(T.riders),1.04);
  F.pop(t0+.3,HORN[c]||"بيب بيب!",{a:"top",c:cu,dy:.5},"#ff8a1e");F.snd(t0+.25,/firetruck|ambulance|police_car/.test(c)?"siren":"horn");F.pop(t0+dt-.35,nameOf(c),{a:"top",c:cu,dy:.7},"#7ff0ff");
  const col=W.ctx.dust||W.ctx.sand||0xd2b07a;F.addFx("dust",t0+.1,t0+dt+.2,{a:"at",c:cu,p:[back?1.8:-1.8,.1,0]},{col,s:1.2});F.addFx("puff1",t0+dt-.25,t0+dt+1.3,{a:"world",p:[L.x+2,.2,L.z+1.3]},{col,s:.9});F.shk.push([t0+dt-.25,.1,.3]);if(!mv)heLooks(t0+.9,A.x,A.z,"wave");
  X.t=te;
  // (the medic gets out of the ambulance: he is the one who does the work)
  if(c==="ambulance"){const O=withHim(()=>[[-1.9,2.5],[-.6,2.5],[.8,2.5],[-1.9,-2.5],[-4.4,0],[-4.4,1.4],[-4.4,-1.4],[.8,-2.5],[-4.4,2.4],[-4.4,-2.4],[-3.2,2.8]].map(([dx,dz])=>({x:Math.min(10.9,L.x+dx),z:L.z+dz})).filter(q=>W.free(q.x,q.z,.72,[])));for(const from of O.slice(0,4)){const s=X.snap();if(arriveFoot(["ambulance"],oi,{from,quiet:1}))break;X.back(s)}}
  return true}
 /* ---- through the air: it comes in from high on the right and hangs over what it came for */
 const HANG={helicopter:1.6,ufo:2,drone:.9,cloud:1.7,balloon:1.3,rocket:2.1};
 const lamp=(x,y,z,b)=>(W.env.view?W.env.over||[]:OVER[W.spec.place]||[]).some(o=>x+b.x1>o[0]&&x+b.x0<o[1]&&y+b.y1>o[2]&&y+b.y0<o[3]&&z+b.z1>o[4]&&z+b.z0<o[5]);
 function topOf(T){let y=W.box(T).y1;(T.riders||[]).forEach(r=>{y=Math.max(y,W.box(r).y1)});return y}
 function hang(A,T,gap,off){const top=topOf(T),b=A.fp,ceil=IN?9.4:99;return withHim(()=>{for(const g of IN?[gap,gap*.6,gap*.3,.15]:[gap])for(const dy of[0,.5,1,1.6])for(const [dx,dz] of off?[[2,.3],[-2,.3],[1.5,1],[-1.5,1],[2.8,.3],[-2.8,.3],[0,1.2],[0,0]]:[[0,0],[.4,0],[-.4,0],[0,.4],[.8,0],[-.8,0],[1.4,.2],[-1.4,.2]]){const x=cl(T.x+dx,-9,9),z=cl(T.z+dz,-3.2,2.2),y=Math.max(top,IN?2.2:2.8)+g+dy-b.y0;
    if(y+b.y1>ceil||lamp(x,y,z,b)||!W.posedFree(x,z,PI,A.sl,[A],y))continue;return{x,y,z}}
   // (what hangs from the ceiling, or is as high as a room: beside it, over everybody's heads, its rotor clear of it)
   const w=(A.help==="helicopter"?3.4*A.I.g.scale.x:Math.max(-b.x0,b.x1))+W.ext(W.box(T),1,0)+.25;if(IN)for(const dx of[w,w+.8,-w,-w-.8])for(const z of[T.z+.6,1,2,-1])for(const y0 of[4.1,4.7,5.3]){const x=T.x+dx,y=y0-b.y0;if(Math.abs(x)>10.5||y+b.y1>ceil||lamp(x,y,z,b)||!W.posedFree(x,z,PI,A.sl,[A],y))continue;return{x,y,z,by:1}}return null})}
 function arriveAir(c,oi){const A=opt.help(c,0);if(!A)return false;A.help=c;const o1=nextOf(c,oi),T=tgt(o1,[A])||f,t0=X.t;let cu;
  if(c==="plane"){cu=cue(A,60,-2,PI,null,60);cu.on=[t0,1e9];F.cues.push(cu);X.t=pass(A,cu,t0,oi);return true}
  const q=hang(A,T,HANG[c]||1.6,c==="drone"&&(!o1||o1.k==="film"));if(!q)return false;let sx=IN?Math.min(12.6,q.x+10):q.x+14;const sy=IN?Math.min(q.y+.8,9.2-A.fp.y1):q.y+3.4,slow=c==="cloud"||c==="balloon",d=slow?2.5:1.9;
  cu=cue(A,sx,q.z,PI,null,sy);cu.on=[t0,1e9];cu.P=[{t:t0,x:sx,z:q.z,y:sy},{t:t0+d,x:q.x,z:q.z,y:q.y+.45,eo:1},{t:t0+d+.55,x:q.x,z:q.z,y:q.y,ez:1}];if(c==="ufo"||c==="helicopter"||c==="drone")cu.Y=[{t:t0,v:PI,d:0}];F.cues.push(cu);
  // (something in its way on the right of a room: from the left then)
  if(clean([cu],t0,t0+d+.6)){if(!IN)return false;sx=Math.max(-12.6,q.x-10);cu.P[0].x=sx;if(clean([cu],t0,t0+d+.6))return false}A.by=q.by?T:null;A.x=q.x;A.y=q.y;A.z=q.z;A.yaw=PI;W.A.push(A);bump();
  // (outdoors we see it come: from below, against the sky; then all of it over what it came for)
  const te=t0+d+(HELLO[c]?1.6:1.05),tc=IN?t0:t0+d*.55,P=grpPts(W,T).concat(span(A,q));cu.bob=IN?.03:.07;
  if(!IN){const a0=posAt(cu,t0),a1=posAt(cu,tc),m=(A.fp.y0+A.fp.y1)/2,dd=8+(A.fp.x1-A.fp.x0)*.7;F.shots.push({t0,t1:tc,fol:cu,co:[T,H],a:Object.assign(aim([a0.x-1,a0.y+m,a0.z],-30,-5,dd,34),{fol:cu}),b:Object.assign(aim([a1.x-1,a1.y+m,a1.z],-16,-4,dd*.96,34),{fol:cu})})}
  still(P,tc,te,cl(yaw0*.4+4,-10,14),IN?6:5,[A],[T,H].concat(T.riders),[A,T,H],1.03);
  F.pop(t0+.35,HORN[c]||"",{a:"top",c:cu,dy:.4},"#ff8a1e");F.snd(t0+.2,c==="helicopter"?"chop":c==="cloud"?"boom":c==="ufo"?"hum":"whoosh");F.pop(t0+d-.3,nameOf(c),{a:"top",c:cu,dy:.5},"#7ff0ff");if(HELLO[c])F.pop(t0+d+.5,HELLO[c],{a:"top",c:cu,dy:.5},"#3ddc84");
  if(c==="helicopter")F.addFx("dust",t0+d*.7,te+.3,{a:"world",p:[q.x,.1,q.z+.6]},{col:W.ctx.dust||0xd2c8b8,s:1.2});if(c==="rocket")cu.X=[{k:"flame",t0:t0-1,t1:1e8,v:.8}];
  heLooks(t0+.6,q.x,q.z,"wave");X.t=te;return true}
 // all of what flies: its rotor and its balloon too
 const span=(A,q)=>{const k=A.I.g.scale.x,r=A.help==="helicopter"?3.4*k:Math.min(3,Math.max(-A.fp.x0,A.fp.x1)),y=q.y+Math.max(A.fp.y1,A.help==="helicopter"?3.35*k:0)+.55;return[[q.x-r,y,q.z],[q.x+r,y,q.z],[q.x-r*.8,q.y,q.z],[q.x+r*.8,q.y,q.z]]};
 // a plane does not stop: it goes by overhead, its banner after it (and drops something on the way, if that is what it came for)
 function pass(A,c,t,oi,drop){const y=IN?5.2:7.2,z=IN?-1.6:-2.6,x=IN?13:20,d=IN?2.5:2.7,T=f;c.P=c.P.filter(p=>p.t<t);if(!c.P.length)c.P.push({t:0,x:60,z:-2,y:60});holdP(c,t-.02);c.P.push({t,x:x+6,z,y},{t:t+d,x:-x-(IN?4:12),z,y},{t:t+d+.02,x:60,z:-2,y:60});
  const tm=t+d*(x+6-T.x)/(2*x+(IN?10:18)),P=[[T.x-5.4,.2,z],[T.x+5.4,y+1.4,z]];still(P,t,t+d,cl(yaw0*.3,-6,6),IN?4:2,[],W.A.concat([H,A]),W.A.concat([H]),1);F.snd(t+.2,"whoosh");F.pop(t+.5,drop?"":HORN.plane,{a:"top",c,dy:.5},"#ff8a1e");
  if(drop)drop(tm);heLooks(t+.3,T.x,T.z-2,"wave");return t+d}
 const FIXK=/^(leave|go|come|fly|rise)$/;
 return Object.assign(MORE({X,F,W,f,H,hc,win,h0,ops,yaw0,opt,cast0,VB,SAY,ST,IN,cq,big,headOf,bump,withHim,around,roomFor,clean,settle,best,who,here,nextOf,tgt,vOf,light,hands,place,goTo,roomy,offSeat,lying,heLooks,follow,still,shotOf,result,say,topOf,hang,pass,span,come,nameOf,tall,setHP(p){HP=p}}))}
/* ============ they do it ============ */
function MORE(E){
 const {X,F,W,f,H,hc,win,h0,ops,yaw0,opt,cast0,VB,SAY,IN,cq,big,headOf,bump,withHim,around,roomFor,clean,settle,best,who,here,tgt,vOf,light,hands,place,goTo,roomy,offSeat,lying,heLooks,follow,still,shotOf,result,say,topOf,hang,pass,span,nameOf,tall,setHP}=E,
  {face,gaze,pose,state,walk,hop,holdP,lastP,turnWay,pts3,grpPts,angL,ease,cl,FW}=CF.K,{posAt,yawAt,stepAt,aim,mkCheck}=CF;
 const word=(k,i,d)=>{const a=typeof LEX!=="undefined"&&LEX.byK[k];return a&&a.w&&a.w.length?a.w[(h0>>>i)%a.w.length]:d};
 const NOUSE=/^(look|stand|help|calm|heal|order|magic|angry|laugh|cry|cheer|clap|panic|faint|fall|wake|chase|take|bite)$/;
 // the point of a thing's real surface that faces somebody, at the height of his hands
 function contact(T,x,z,y){const B=W.box(T),ty=cl(y,B.y0+.12,Math.max(B.y0+.15,B.y1-.08));let h=null;/* (nothing at that height, between the ropes of a balloon: a little lower, or higher) */for(const d of[0,-.3,-.6,-.9,.3,.6]){const y1=ty+d;if(d&&(y1<B.y0+.12||y1>B.y1-.08))continue;try{h=W.surf(T,x,y1,z)}catch(e){}if(h)return h.p}const dx=x-B.x,dz=z-B.z,l=hyp(dx,dz)||1,e=W.ext(B,dx/l,dz/l);return[B.x+dx/l*Math.min(e,l-.3),ty,B.z+dz/l*Math.min(e,l-.3)]}
 /* a thing is moved, with whoever and whatever is on it: K = [[seconds, dx, dy, dz], …], back where it was at the end */
 const load=T=>{const L=[T];for(let i=0;i<L.length;i++)L[i].riders.forEach(r=>{const c=F.cueOf(r);if(!(c&&c.off)&&!L.includes(r))L.push(r)});return L};
 function carry(T,t,K){load(T).forEach(A=>{const c=cq(A);if(!c)return;holdP(c,t);const p=lastP(c),b={x:p.x,y:p.y||0,z:p.z};let q=t;K.forEach(([d,dx,dy,dz])=>{q+=d;c.P.push({t:q,x:b.x+dx,y:b.y+dy,z:b.z+dz,ez:1})})})}
 /* something stuck or lying on its side comes right as it is lifted or dragged out: from then on that is how it stands (its shape, its way
    round it). now: how it is at the end of this step (a plan that fails: it goes back to what it was as it lands) */
 function loosen(T,t,air){if(T.per||T.ani||T.riders.length||!/^(stuck|fallen)$/.test(X.cur(T)))return 0;const b=CW.stateBox(T.I,"idle");if(!b||!b.sl||!air&&!withHim(()=>W.posedFree(T.x,T.z,T.yaw,b.sl,[T],T.y||0)))return 0;state(cq(T),t,"idle",.6);const p=T.x,col=W.ctx.dust||W.ctx.sand||0xe0d6c4;F.addFx("puff1",t-.05,t+1.4,{a:"world",p:[p-.9,.2,T.z+.7]},{col,s:1.2});F.addFx("puff1",t,t+1.5,{a:"world",p:[p+.9,.2,T.z+.7]},{col,s:1.2});F.addFx("debris",t,t+1.4,{a:"world",p:[p,.35,T.z+.6]},{s:.8,col});return b}
 const settled=(T,b)=>{if(!b)return;T.sl=b.sl;T.fp=b.all;if(T===f)X.fC[1]=Math.max(.6,T.fp.y1*.55);bump()};
 // it stays where it was dragged to
 const shift=(T,dx)=>{load(T).forEach(A=>{A.x+=dx});if(T===f){X.fC[0]+=dx;X.fp.x+=dx}bump()};
 // how high it can be lifted straight up (nothing over it, and nothing leaning against it)
 function headroom(T,max){if(FIXED.test(T.k))return 0;const L=load(T),ceil=IN?9.2:99,top=topOf(T);let y=0;for(let h=.15;h<=max+.001;h+=.15){if(top+h>ceil)break;if(!withHim(()=>L.every(A=>W.posedFree(A.x,A.z,A.yaw,A.sl.map(b=>b),L,(A.y||0)+h))))break;y=h}return y}
 const tug=(T,t0,t1,k)=>{if(T&&!T.per&&!T.ani)F.wob=(F.wob||[]).concat([{A:T,t0,t1,k:k||"pull"}])};
 /* the effect of a deed, timed with the pose of whoever does it */
 function fxOf(k,c,V,T,cp,ta,te,i){if(CF.FX2[V.x]){const B=T&&W.box(T),p=posAt(c,ta);CF.FX2[V.x](F,{c,k,T,tc:T&&(T.per||T.ani)&&!T.sup&&!lying(T)?cq(T):null,cp,mid:B?[B.x,cl((B.y0+B.y1)/2,.5,2.4),B.z]:cp,n:B?[p.x-B.x,0,p.z-B.z]:[0,0,1],ta,te,i:(h0>>>i)%97,good:win});return}
  const u=te-ta,hand={a:"hand",c},head={a:"head",c},X1=V.x,B=T&&W.box(T),top=T?B.y1:1,at={a:"world",p:cp},P=(s,d,col)=>F.pop(ta+Math.min(.5,u*.3),s,{a:"head",c,dy:d||.9},col);
  if(V.hz){for(let n=Math.ceil(ta*V.hz-V.hp);n<=Math.floor(te*V.hz-V.hp);n++){const q=(n+V.hp)/V.hz;if(q<ta+.15||q>te)continue;F.addFx(X1==="fix"?"spark1":"debris",q,q+(X1==="fix"?.7:1.5),at,{s:.45});F.snd(q,"snap");F.shk.push([q,.08,.2])}F.pop(ta+u*.5,word(k,i,"طق!"),at)}
  else if(X1==="stream"||X1==="foam"||X1==="cold"||X1==="paint"){F.addFx("stream",ta+.25,te,hand,{to:cp,col:{stream:0x6fc3ff,foam:0xf4f8ff,cold:0xbfe8ff,paint:0x3a86ff}[X1],s:1});F.addFx(X1==="foam"?"foam":"splash1",ta+.5,ta+1.8,at,{s:.9});F.addFx("steam",ta+.7,te+.8,at,{s:.9});F.snd(ta+.25,"water")}
  else if(X1==="suck"){F.addFx("whirl",ta+.25,te,at,{to:null,s:.8});P(word(k,i,"شفففط!"))}
  else if(X1==="pour"||X1==="drip"){F.addFx("arc",ta+.3,te,hand,{to:[cp[0],top+.05,cp[2]],h:.4,col:0x6fc3ff,s:1});F.addFx("splash1",ta+.6,ta+1.9,{a:"world",p:[cp[0],top,cp[2]]},{s:.7});F.snd(ta+.3,"water")}
  else if(X1==="blow"){F.addFx("wave1",ta+.2,ta+1.5,head,{s:.8});F.addFx("puff1",ta+.5,ta+2.1,at,{col:0xffffff,s:.8});P("هووووف!")}
  else if(X1==="whirl")F.addFx("whirl",ta+.4,te,hand,{to:cp,s:1});
  else if((X1==="tape"||X1==="wrap"||X1==="cover")&&T){const q=ta+u*.6;F.patches.push({t:q,kind:X1,A:T,p:X1==="cover"?[B.x,top,B.z]:cp,n:[cp[0]-B.x,0,cp[2]-B.z],id:null});F.addFx("sparkle",q,q+1.2,at,{s:.6});F.snd(q,"snap")}
  else if(X1==="eat"||X1==="drink"){F.addFx(X1==="eat"?"debris":"bubbles",ta+.4,te,head,{s:.25,col:0xd9a55a});P("😋")}
  else if(X1==="call"){F.addFx("ring",ta+.2,te,hand,{s:.6});say(c.A,ta+.3,SAY.call[(h0>>>i)%2])}
  else if(X1==="read")say(c.A,ta+.3,SAY.read[(h0>>>i)%SAY.read.length]);
  else if(X1==="film"){F.flash.push([ta+.6,.25]);F.addFx("flare",ta+.55,ta+1.7,hand,{s:.5});F.snd(ta+.6,"snap")}
  else if(X1==="notes"||X1==="play"){F.addFx("notes",ta+.2,te,X1==="play"?hand:head,{s:.8});P(word(k,i,"يا سلام!"),.9,"#ff8ad8");F.snd(ta+.2,"pop")}
  else if(X1==="pray"||X1==="wear"||X1==="hide")F.addFx("sparkle",ta+.4,ta+1.6,head,{s:1});
  else if(X1==="lol")P("هههه!");
  else if(X1==="cheer"){F.addFx("sparkle",ta+.3,ta+1.5,head,{s:1});P("كفو!",.9,"#3ddc84")}
  else if(X1==="stars"){F.addFx("stars",ta+.4,te+.4,head,{s:.8});F.snd(ta+.3,"boom");P("طاااح!",.9,"#ff8a1e")}
  else if(X1==="grr"){P("خلاص!",.9,"#ff4b5c");F.addFx("wave1",ta+.3,ta+1.5,head,{s:.7})}
  else if(X1==="order"){P("يلا يلا!");F.snd(ta+.3,"pop")}
  else if(X1==="magic"){F.addFx("stream",ta+.3,te-.2,hand,{to:cp,col:0xc77dff,s:.8});F.addFx("whirl",ta+.5,te+.3,{a:"world",p:[B?B.x:cp[0],.3,B?B.z:cp[2]]},{to:null,s:1.2});F.addFx("sparkle",ta+.8,ta+2,at,{s:1.6,cols:[0xc77dff,0xffe14d,0x7ff0ff]});P("أبرا كدابرا!",.9,"#c77dff");F.snd(ta+.4,"magic")}
  else if(X1==="calm"){F.addFx("sparkle",ta+.5,ta+1.7,at,{s:.7});if(T&&T.per&&!T.sup&&!lying(T))pose(cq(T),ta+u*.6,"stand")}
  else if(X1==="shout"||X1==="scare"||X1==="distract"){F.addFx("wave1",ta+.2,ta+1.5,head,{s:1});P(X1==="scare"?"بخ!":X1==="shout"?"هييي!":"يووو!",.8,"#ff8ad8")}
  else if(X1==="jump"){F.addFx("puff1",ta+.1,ta+1.7,{a:"feet",c},{s:.5,col:0xe8e0d0});P("هوب!")}
  else if(X1==="zzz")F.addFx("zzz",ta+.4,te,head,{s:.8});
  else if(X1==="heat"){F.addFx("heat",ta+.2,te,at,{s:.8});F.addFx("steam",ta+.6,te+.6,at,{s:.6})}
  else if(X1==="wipe"||X1==="wash"){F.addFx(X1==="wash"?"foam":"sparkle",ta+.3,ta+1.5,at,{s:.7})}
  else if(X1==="dig"||X1==="dust")F.addFx("dust",ta+.2,te,{a:"feet",c},{col:W.ctx.dust||W.ctx.sand||0xd2b07a,s:.9});
  else if(X1==="switch"||X1==="zap"){F.addFx(X1==="zap"?"zap1":"spark1",ta+u*.5,ta+u*.5+1,at,{s:.5});F.snd(ta+u*.5,"snap")}
  else if(X1==="stir"){F.addFx("steam",ta+.3,te+.4,{a:"world",p:[B.x,top,B.z]},{s:.6});F.addFx("bubbles",ta+.3,te,{a:"world",p:[B.x,top,B.z]},{s:.5})}
  else if(X1==="cut"){F.addFx("spark1",ta+u*.5,ta+u*.5+.7,at,{s:.4});F.snd(ta+u*.5,"snap")}
  else if(X1==="none"){}
  else{F.addFx("sparkle",ta+u*.5,ta+u*.5+1.2,at,{s:.6});if(/^(pull|push|lift|open|hold)$/.test(X1)){F.addFx("dust",ta+.2,te,{a:"world",p:[cp[0],0,cp[2]]},{col:0xd8d0c0,s:.6});P(/^(pull|push|lift)$/.test(X1)?UP:word(k,i,"هوب!"));F.snd(ta+.3,"pop")}}}
 const UP="هيييلا هوب!";
 /* ---- whoever has hands (or hooves) ---- */
 function act(op,oi){let D=who(op.by);const M=D.filter(A=>!A.per&&!A.ani);if(M.length&&M.length===D.length)return M[0].per?false:machine(M[0],op,oi);
  D=D.filter(A=>(A.per||A.ani)&&!A.car).slice(0,4);if(!D.length)return false;
  const T0=tgt(op,D),V=vOf(op,T0,D),plain=!!op.auto||!/^(self|face)$/.test(V.m);
  // (something of the scene that is not there to be worked on, a person he looks at…: the deed is still seen)
  const r=best(7,v=>{const t0=X.t,L=[],SL=[];setHP(null);
   const nT=T0&&(T0.sup&&!T0.per&&!T0.ani&&v%2)?T0.sup:T0;
   for(let i=0;i<D.length;i++){const A=D[i],c=cq(A);if(!c)continue;let t=t0+(i?.06*i:0);
    if(lying(A)){pose(c,t,"stand");t+=.75;if(op.k==="stand"||op.k==="wake"){L.push({A,c,t,P:"cheer",pl:{act:posAt(c,t)}});continue}}
    if(A.sup&&!c.off){const q=/^(sit|sleep|eat|drink|call|say|read)$/.test(op.k)||v>5?null:offSeat(A,t);
     if(q==null){const p=posAt(c,t);L.push({A,c,t,P:(stepAt(c.Q,t)||{}).v,pl:{act:{x:p.x,z:p.z,yaw:headOf(c,t)}},seat:1});continue}/* (there is nowhere to get off to: he does it from his seat) */t=q}
    if(A!==H&&!c.off&&!(v<2&&A.next))t=roomy(A,c,t);const p=posAt(c,t);if(p.y>.06&&A!==H)continue;const near=(CF.FALL[V.p]||["clap"])[0];
    // where he stands is good enough for what he does with himself; for the rest he goes there
    const bm=A.ani?BEAST(op.k,A.k):null,own=A.ani?bm[1]==="n"||bm[1]==="s":V.m==="self"||V.m==="on"||V.m==="face"&&(!nT||hyp(p.x-nT.x,p.z-nT.z)<7),ps=A.ani?null:op.k==="stand"?"cheer":V.m==="on"?"cheer":V.p,cur=headOf(c,t),last=v>5;let pl=null;
    if(!last&&v<2&&A.next&&A.next.k===op.k&&A.next.T===(nT||f)&&hyp(p.x-A.next.pl.x,p.z-A.next.pl.z)<.2&&!v)pl=A.next.pl;
    if(!pl&&!last&&own&&(v<2||v>3)){const h=V.m==="face"&&nT||A.ani&&bm[1]==="s"&&nT?at2(nT.x-p.x,nT.z-p.z):cl(angL(0,cur,1),-.95,.95),CK=A.per?around(A,()=>turnWay(c,t,cur,angL(cur,h,1))):1,O=[];
     for(const [a,q] of A.ani?[[h,null],[cur,null]]:[[h,ps],[cur,ps],[h+.9,ps],[h-.9,ps],[h,near],[cur,near],[h,"clap"],[cur,"clap"]]){if(a!==cur&&(a===h?CK==null:around(A,()=>turnWay(c,t,cur,angL(cur,a,1)))==null))continue;if(around(A,()=>W.posedFree(p.x,p.z,a+FW(A),A.ani?A.sl:W.actSl(A.I,q),[A])))O.push({x:p.x,z:p.z,act:{x:p.x,z:p.z,yaw:a},P:q})}
     pl=O[v<2?v:v-2]||(v>3?O[O.length-1]:null)||null}
    if(!pl&&!last){const V1=A.ani?(bm[1]==="r"?VB.push:bm[1]==="t"?{m:"tow",d:1.9}:VB.look):V.m==="run"?Object.assign({},V,{m:"face",d:1}):V,no=[];
     for(let k=0;k<=(i===D.length-1?v:v>>1);k++){const s=V1.m==="tow"?towPlace(A,nT||f,{x:p.x,z:p.z},no):roomFor(A,()=>place(A,nT||f,V1,{x:p.x,z:p.z},no));if(!s)break;pl=s;no.push(s)}}
    if(last){const h=nT?at2(nT.x-p.x,nT.z-p.z):cur;let y=cur,q="stand";if(A.ani)q="idle";else for(const [a,z] of[[h,hands(V)?"point":ps],[cur,ps],[h,near],[cur,near],[h,"clap"]])if(around(A,()=>W.posedFree(p.x,p.z,a,W.actSl(A.I,z),[A])&&(a===cur||turnWay(c,t,cur,angL(cur,a,1))!=null))){y=a;q=z;break}
     pl={x:p.x,z:p.z,act:{x:p.x,z:p.z,yaw:y},P:q}}
    if(!pl)continue;
    const fast=V.m==="run"||op.k==="chase",bk=[c.P.slice(),c.Q.slice(),c.Y.slice()],re=()=>{c.P=bk[0].slice();c.Q=bk[1].slice();c.Y=bk[2].slice()};let ta=null;
    if(L.length){const no=[pl];for(let k=0;k<4&&ta==null&&pl;k++){for(const w of[0,.45,.9,1.4,2]){const q=goTo(A,c,t+w,pl,fast);if(q==null){re();break}if(!clean([c],t0,q+.1,1,1)){ta=q;break}re()}
      if(ta==null){const q=k<3&&!A.ani&&!last&&!own?roomFor(A,()=>place(A,nT||f,V,{x:p.x,z:p.z},no)):null;if(!q)break;pl=q;no.push(q)}}}
    if(ta==null)ta=goTo(A,c,t,pl,fast);if(ta==null)continue;L.push({A,c,t:ta,pl,P:A.ani?(last?"happy":bm[0]):pl.P,bm:last&&A.ani?["happy","n"]:bm});
    // (for whoever comes after him he takes up the room of what he is going to do there)
    if(A===H)setHP({x:pl.act.x,z:pl.act.z,yaw:pl.act.yaw,ps:pl.P});else{const y=pl.act.yaw+FW(A);A.x=pl.act.x;A.z=pl.act.z;A.y=0;A.yaw=y;if(A.per&&pl.P&&D.length>1){SL.push([A,A.sl]);A.sl=W.actSl(A.I,pl.P)}bump()}}
   SL.forEach(([A,sl])=>{A.sl=sl});if(SL.length)bump();
   if(!L.length)return null;const ta=Math.max(...L.map(q=>q.t))+.05,u=nT&&/^(lift|take|remove)$/.test(op.k)&&L.some(q=>STRONG.test(q.A.help))&&light(nT)?3.2:Math.max(1.5,V.u||1.6),te=ta+u;
   L.forEach((q,i)=>{const {A,c}=q;if(q.seat)return;if(A.ani){pose(c,ta,q.P);const h=headOf(c,ta),dx=Math.sin(h),dz=Math.cos(h),p=lastP(c);
      if(q.bm[1]==="r"){holdP(c,ta);[[.3,-.5],[.52,.16],[.82,-.4],[1.04,.16],[1.4,0]].forEach(([d,k])=>c.P.push({t:ta+d,x:p.x+dx*k,z:p.z+dz*k,y:0,ez:1}))}
      else if(q.bm[1]==="t"){holdP(c,ta);[[.45,.3],[.7,.18],[1.15,.42],[1.4,.3],[1.8,.46]].forEach(([d,k])=>c.P.push({t:ta+d,x:p.x+dx*k,z:p.z+dz*k,y:0,ez:1}))}
      pose(c,te,"idle")}
     else{pose(c,ta+(L.length>1?i*.07:0),q.P);if(op.k==="jump"){holdP(c,ta);const p=lastP(c);c.P.push({t:ta+.5,x:p.x,z:p.z,y:0,arc:.7},{t:ta+1,x:p.x,z:p.z,y:0,arc:.7})}
      pose(c,te,op.k==="faint"||op.k==="fall"||op.k==="sleep"||op.k==="sit"?q.P:"stand")}});
   const bad=clean(L.map(q=>q.c),t0,te+.35);L.forEach(q=>{if(q.A!==H&&!q.seat)settle(q.A,q.c,te+.3)});bump();return{bad,t0,ta,te,L,T:nT}});
  setHP(null);if(!r)return false;const {t0,ta,te,L,T}=r,c0=L[0].c;let far=0;
  L.forEach((q,i)=>{const {A,c}=q,p=posAt(c,ta);q.c.Q.forEach(k=>{if(k.t>=ta-.01&&k.t<te)k.lock=1});
   if(A.ani){const m=q.bm[1],B=T&&W.box(T);if(m==="s"){F.addFx("wave1",ta+.2,ta+1.5,{a:"head",c},{s:1.1});F.pop(ta+.25,CRY[A.k]||"!!!",{a:"head",c,dy:A.help==="lion"?1.5:.9},"#ff8a1e");F.snd(ta+.2,"roar");F.shk.push([ta+.25,.12,.5])}
     else if(m==="r"&&B){const cp=contact(T,p.x,p.z,1);[.52,1.04].forEach(d=>{F.addFx("debris",ta+d,ta+d+1.4,{a:"world",p:cp},{s:.6});F.shk.push([ta+d,.15,.25]);F.snd(ta+d,"boom")});F.pop(ta+.55,HIT,{a:"world",p:cp});tug(T,ta+.5,ta+1.4,"push")}
     else if(m==="t"&&B){const cp=contact(T,p.x,p.z,1);F.ropes.push({t0:ta-.35,t1:te,a:{c,p:[0,big(A)*.62,0]},b:{c:cq(T),p:[cp[0]-T.x,cp[1]-(T.y||0),cp[2]-T.z]}});tug(T,ta+.2,te-.1);F.addFx("dust",ta+.2,te,{a:"feet",c},{col:W.ctx.dust||0xd2b07a,s:.9});F.pop(ta+.4,CRY[A.k]||UP,{a:"head",c,dy:.8});F.snd(ta+.3,"snap")}
     else{F.addFx(op.k==="eat"||op.k==="drink"?"debris":op.k==="sleep"?"zzz":"sparkle",ta+.3,te,{a:"head",c},{s:.4});F.pop(ta+.3,CRY[A.k]||"",{a:"head",c,dy:.8});F.snd(ta+.25,"pop")}}
   else if(!i||L.length<4&&V.x!=="call"){const y=1.5,cp=T?contact(T,p.x,p.z,y):[p.x+Math.sin(yawAt(c,ta))*.8,1.2,p.z+Math.cos(yawAt(c,ta))*.8];
     if(!i)fxOf(op.k,c,V,T,cp,ta,te,oi);else if(V.x==="stream"||V.x==="notes"||V.x==="lol"||V.x==="cheer")F.addFx(V.x==="stream"?"stream":"sparkle",ta+.3,te,{a:V.x==="stream"?"hand":"head",c},V.x==="stream"?{to:cp,col:0x6fc3ff,s:1}:{s:.7})}
   const g=posAt(c,t0);far=Math.max(far,hyp(g.x-p.x,g.z-p.z))});
  // lifted for real: one giant, a superhero, or three of them together
  let more=null;if(T&&te-ta>3){const q=L.find(q=>STRONG.test(q.A.help)&&!q.seat);if(q)more=overhead(q,T,ta,te)}
  if(more);else if(T&&/^(lift|take|remove)$/.test(op.k)&&!T.per&&L.some(q=>q.A.per)){const h=L.some(q=>/^(giant|superhero|genie|robot)$/.test(q.A.help))?.9:.35,y=headroom(T,h);let up=0;if(y>.1&&!L.some(q=>q.A.sup===T))for(const k of[1,.65,.4]){const bk=load(T).map(cq).filter(Boolean).map(c=>[c,c.P.slice()]);carry(T,ta+.35,[[.55,0,y*k,0],[Math.max(.3,te-ta-1.3),0,y*k,0],[.35,0,0,0]]);
    if(!clean(L.map(q=>q.c).concat(bk.map(q=>q[0])),ta,te,1)){up=1;break}bk.forEach(([c,P])=>{c.P=P})}if(!up)tug(T,ta+.2,te,"lift")}
  else if(T&&/^(pull|push|take|remove|help|lift|hold|open)$/.test(op.k)&&L.some(q=>q.A.per)&&!T.riders.length)tug(T,ta+.2,te);
  // somebody shouted at (or hugged, or hit) takes notice
  if(T&&(T.per||T.ani)&&T!==f&&!T.sup&&!lying(T)&&T!==H){const c=cq(T),bad=/^(scare|shout|angry|hit|kick|chase|order|push|bite)$/.test(op.k);if(T.per)pose(c,ta+.6,bad?"shocked":"laugh");else pose(c,ta+.6,bad?"scared":"happy")}
  heLooks(ta,L.find(q=>q.A!==H)?posAt(L.find(q=>q.A!==H).c,ta).x:f.x,L.find(q=>q.A!==H)?posAt(L.find(q=>q.A!==H).c,ta).z:f.z);
  // (a long way there is seen from beside him; a short one is part of the picture of the deed)
  let ts=t0;if(ta-t0>2.6&&far>4.2&&L[0].A!==H){const c=c0,mid=ta-.45,a=posAt(c,t0),b=posAt(c,mid);follow(c,t0,mid,cl(Math.sign(b.x-a.x||1)*30+yaw0*.3,-36,36));ts=mid}
  shotOf(L.map(q=>q.c),T&&(hands(V)||V.m==="face"||T0===T&&plain)?T:null,ts,ta,te,te+.45,more);
  if(plain||op.k==="order"||op.k==="look"&&op.auto||op.k==="scare"&&(op.auto||T===f))result(T,te+.05,oi);
  X.t=te+.5;return true}
 /* the strong ones: a superhero, a giant or a robot lifts it right over his head, stands there with it, and puts it down where it was (or, if the
    plan is a bad one, lets it fall). Every way up that touches somebody is given up. Returns how high the picture has to reach, or null */
 function overhead(q,T,ta,te){const {A,c}=q,p=posAt(c,ta),yw=yawAt(c,ta),top=Math.max(...W.actSl(A.I,"lift").filter(Boolean).map(b=>b.y1)),B=W.box(T),dx=Math.sin(yw),dz=Math.cos(yw);
  if(IN&&top+topOf(T)-(T.y||0)>9)return null;
  for(const [out,w0] of[[0,0],[.3,0],[0,.4],[.3,.4],[.6,0],[.6,.4],[1,.4],[1.5,.4]]){const s=X.snap(),lb=loosen(T,ta+.4+w0,1),y=top+.04-(lb?lb.all.y0:Math.min(B.y0-(T.y||0),0)),cs=load(T).map(cq).filter(Boolean),ox=p.x+dx*.12-B.x,oz=p.z+dz*.12-B.z,ux=dx*out,uz=dz*out;
   c.Q=c.Q.filter(k=>!(k.t>ta&&k.t<=te+.01));pose(c,ta+.42,"lift");c.Q[c.Q.length-1].lock=1;if(!win)pose(c,te-1.05,"oops");pose(c,te,"stand");
   carry(T,ta+.38+w0,win?[[.14,ux,y*.08,uz],[.24,ux,y*.45,uz],[.3,ux,y,uz],[.34,ox,y,oz],[Math.max(.3,te-ta-2.36-w0),ox,y,oz],[.32,ux,y,uz],[.44,ux,y*.12,uz],[.11,0,0,0]]:[[.14,ux,y*.08,uz],[.24,ux,y*.45,uz],[.3,ux,y,uz],[.34,ox,y,oz],[Math.max(.3,te-ta-2.5-w0),ox,y,oz],[.3,ux,y,uz],[.3,ux*.6,0,uz*.6]]);
   if(!clean([c].concat(cs),ta+.05,te+.1,1)){const tl=te-(win?.09:.5);F.pop(ta+1.25,"يا سلام!",{a:"head",c:cq(H),dy:.9},"#7ff0ff");F.addFx("debris",tl,tl+1.4,{a:"world",p:[B.x,.25,B.z]},{s:win?.4:1});F.addFx("puff1",tl-.03,tl+1.3,{a:"world",p:[B.x,.12,B.z]},{col:0xe8e0d0,s:win?.8:1.3});F.shk.push([tl,win?.12:.35,.35]);F.snd(tl,"boom");
     if(win)settled(T,lb);else{if(lb)state(cq(T),tl-.02,T.st0,.3);F.pop(tl,HIT,{a:"world",p:[B.x,B.y1+1,B.z]},"#ff4b5c")}
     const h=top+topOf(T)-(T.y||0)+.2,w=Math.min(2.6,W.ext(B,1,0));return[[p.x-w,h,p.z],[p.x+w,h,p.z]]}
   X.back(s)}
  return null}
 /* a beast that pulls stands with its back to the load, a rope's length away */
 function towPlace(A,T,from,no){return withHim(()=>{const B=W.box(T),sl=A.sl;for(const d of[1.7,2.3,3])for(const a of[0,.35,-.35,.7,-.7,PI,PI-.4,PI+.4,1.1,-1.1]){const dx=Math.cos(a),dz=Math.sin(a),e=W.ext(B,dx,dz)+d-A.fp.x0*.5,x=B.x+dx*e,z=B.z+dz*e;if(no.some(q=>hyp(q.x-x,q.z-z)<.3)||x>10.6||x<-10.6)continue;const h=at2(dx,dz);
   if(!W.posedFree(x,z,h+FW(A),sl,[A])||!W.posedFree(x+dx*.5,z+dz*.5,h+FW(A),sl,[A]))continue;if(hyp(from.x-x,from.z-z)>.2&&!W.path(from,{x,z},[A]))continue;return{x,z,act:{x,z,yaw:h},P:null}}return null})}
 /* ---- machines ---- */
 function machine(A,op,oi){const c=cq(A),k=op.k,T=tgt(op,[A])||f,t0=X.t,m=A.help;if(k==="leave")return false;const B=W.box(T);let top=topOf(T),te=t0+2.6;
  const frame=(t1,P,yw,pt,k1)=>still(P,t0,t1,yw==null?cl(yaw0*.4+6,-10,16):yw,pt||10,[T],[A,H].concat(T.riders),[A,T,H].concat(T.riders),k1||1.05),PA=()=>{const P=grpPts(W,T);if(A.y>.5||m==="cloud")return P.concat(span(A,A));const b=W.box(A),ex=Math.abs(b.hx*b.c)+Math.abs(b.hz*b.s);P.push([b.x-ex,0,b.z],[b.x-ex,b.y1+.4,b.z],[Math.min(b.x-ex+5.4,b.x+ex),b.y1+.4,b.z],[Math.min(b.x-ex+5.4,b.x+ex),0,b.z]);return P};
  const water=(from,col,at)=>{const p=at||[B.x,Math.max(.25,top*.82),B.z];F.addFx("stream",t0+.55,te-.1,from,{to:p,col:col||0x6fc3ff,s:1.8});F.addFx("splash1",t0+.85,t0+2.1,{a:"world",p},{s:1.1});F.addFx("splash1",t0+1.6,te+.4,{a:"world",p},{s:1.1});F.addFx("steam",t0+1,te+.9,{a:"world",p},{s:1.2});F.snd(t0+.55,"water");F.snd(t0+1.5,"water");F.pop(t0+.9,word(k==="extinguish"?"extinguish":"spray",oi,"فششش!"),{a:"world",p:[p[0],p[1]+1,p[2]]},"#7fd0ff")};
  const honk=()=>{F.pop(t0+.25,HORN[m]||"بيب بيب!",{a:"top",c,dy:.5},"#ff8a1e");F.addFx("wave1",t0+.2,t0+1.5,{a:"top",c},{s:1.3});F.snd(t0+.2,/firetruck|police_car/.test(m)?"siren":"horn");if((T.per||T.ani)&&!T.sup&&!lying(T)&&T!==H)pose(cq(T),t0+.6,T.per?"shocked":"scared")};
  if(m==="plane"){if(WETP.test(k)||PUSH.test(k)||/^(throw|put|give|bring|cover)$/.test(k)){X.t=pass(A,c,t0,oi,tm=>{const wet=WETP.test(k),p=[B.x,Math.max(.3,top*.8),B.z],y=IN?5.2:7.2;if(wet){F.addFx("arc",tm-.35,tm+1.1,{a:"at",c,p:[0,0,0]},{to:p,h:.2,col:0x6fc3ff,s:1.6})}else F.addFx("arc",tm-.2,tm+.6,{a:"at",c,p:[0,0,0]},{to:p,h:.2,col:0xffe14d,s:1.2});
      F.addFx(wet?"splash1":"puff1",tm+.6,tm+2,{a:"world",p},{s:1.6,col:0xffffff});F.pop(tm+.65,wet?"شششلال!":HIT,{a:"world",p:[p[0],p[1]+1,p[2]]});F.shk.push([tm+.6,.2,.4]);F.snd(tm+.6,"boom")});result(T,X.t-.35,oi);return true}
   X.t=pass(A,c,t0,oi);if(op.auto)result(T,X.t-.5,oi);return true}
  if(A.y>.5||m==="cloud"){// what hangs in the air
   const h=posAt(c,t0),mv=q=>{holdP(c,t0);c.P.push({t:t0+.5,x:q.x,z:q.z,y:q.y,ez:1});A.x=q.x;A.y=q.y;A.z=q.z;bump()};
   // (it is over something else: it moves over what it is wanted for now)
   if(hyp(h.x-B.x,h.z-B.z)>2.2&&m!=="drone"&&A.by!==T){const was=[A.x,A.y,A.z];A.y=60;bump();const q=hang(A,T,1.7);[A.x,A.y,A.z]=was;bump();if(q){const bk=c.P.slice();mv(q);if(clean([c],t0,t0+.5)){c.P=bk;[A.x,A.y,A.z]=was;bump();return false}A.by=q.by?T:null}else return false}
   const side=A.by===T,sp=side?contact(T,A.x,A.z,(B.y0+top)/2):null;
   const p=posAt(c,t0+.55);
   if(m==="cloud"&&!/^(scare|order|shout)$/.test(k)||WETP.test(k)){te=t0+3;if(side){F.addFx("arc",t0+.5,te-.1,m==="cloud"?{a:"at",c,p:[0,A.fp.y0+.4,0]}:{a:"hook",c},{to:sp,h:.5,col:0x6fc3ff,s:1.7});F.addFx("splash1",t0+.9,t0+2.2,{a:"world",p:sp},{s:1.2});F.addFx("rain",t0+1.1,te,{a:"world",p:[B.x,B.y0-.3,B.z]},{s:1});F.snd(t0+.5,"water");F.pop(t0+.8,m==="cloud"?"مطططر!":"فششش!",{a:"world",p:[sp[0],sp[1]+1,sp[2]]},"#7fd0ff")}
     else if(m==="cloud"){F.addFx("shower",t0+.3,te+.3,{a:"at",c,p:[0,A.fp.y0+.25,0]},{h:Math.max(1,p.y+A.fp.y0+.2),w:1.7});F.snd(t0+.35,"water");F.snd(t0+1.5,"water");F.addFx("splash1",t0+1,t0+2.3,{a:"world",p:[B.x,top,B.z]},{s:1});F.addFx("steam",t0+1.2,te+.8,{a:"world",p:[B.x,top,B.z]},{s:1.1});F.pop(t0+.7,"مطططر!",{a:"top",c,dy:.4},"#7fd0ff")}
     else{F.addFx("arc",t0+.5,te-.1,{a:"hook",c},{to:[B.x,top,B.z],h:.1,col:0x6fc3ff,s:1.6});F.addFx("splash1",t0+.9,t0+2.2,{a:"world",p:[B.x,top,B.z]},{s:1.2});F.addFx("steam",t0+1.2,te+.8,{a:"world",p:[B.x,top,B.z]},{s:1.1});F.snd(t0+.5,"water");F.pop(t0+.8,"فششش!",{a:"world",p:[B.x,top+1,B.z]},"#7fd0ff")}
     frame(te+.35,PA())}
   else if(/^(film|look)$/.test(k)||m==="drone"&&!PULL.test(k)){te=t0+2.3;[.7,1.35].forEach(d=>{F.flash.push([t0+d,.3]);F.addFx("flare",t0+d-.05,t0+d+1,{a:"hook",c},{s:.6});F.snd(t0+d,"snap")});F.pop(t0+.75,"تشك تشك!",{a:"top",c,dy:.4});holdP(c,t0+.4);const q=lastP(c);c.P.push({t:t0+1.1,x:q.x+.25,z:q.z,y:q.y+.15,ez:1},{t:t0+1.9,x:q.x,z:q.z,y:q.y,ez:1});frame(te+.3,PA())}
   else if(PULL.test(k)||op.auto||/^(help|repair|heal|put|give|throw|hold|spin|suck)$/.test(k)){// it lifts it: a rope from its hook, or a beam
    const lb=loosen(T,t0+.9);if(lb)top=lb.all.y1+(T.y||0);
    const gone=m==="ufo"&&T!==f&&!T.riders.length&&(T.help||T.per||T.ani)&&/^(take|suck|lift|remove)$/.test(k),y=gone?p.y-.6:headroom(T,Math.min(1.15,Math.max(0,p.y+A.fp.y0-top-.35))),att=side?[sp[0]-T.x,sp[1]-(T.y||0),sp[2]-T.z]:[B.x-T.x,top-(T.y||0)-.1,B.z-T.z];te=t0+3.1;
    if(m==="ufo"&&side){F.addFx("arc",t0+.4,te-.2,{a:"hook",c},{to:sp,h:.05,col:0x9dffb0,s:1.5});F.snd(t0+.3,"hum");F.addFx("sparkle",t0+.6,t0+1.8,{a:"world",p:sp},{s:1.2,cols:[0x9dffb0,0x7ff0ff]})}
    else if(m==="ufo"){c.X=(c.X||[]).concat([{k:"beam",t0:t0+.25,t1:te-.1,d:.45,len:Math.max(1,p.y),r:Math.max(1.1,Math.min(2.2,Math.max(B.hx,B.hz)*1.15))}]);F.snd(t0+.3,"hum");F.addFx("sparkle",t0+.6,t0+1.8,{a:"world",p:[B.x,.6,B.z]},{s:1.4,cols:[0x9dffb0,0x7ff0ff]})}
    else F.ropes.push({t0:t0+.25,t1:te-.05,a:{c,a:"hook"},b:{c:cq(T),p:att}});
    if(gone){const q=cq(T),hT=T.per?big(T):T.fp.y1;if(T.per)pose(q,t0+.6,"float");else if(T.ani)pose(q,t0+.6,"scared");holdP(q,t0+.8);const p0=lastP(q);
      // (it shrinks as it goes up the beam, and is gone before it reaches the hatch)
      q.P.push({t:t0+2.3,x:p.x,z:p.z,y:Math.max(p0.y+.4,p.y+A.fp.y0-.55-hT*.2),ez:1});q.shr=[t0+1,t0+2.3];q.on=[q.on?q.on[0]:0,t0+2.3];q.gone=1;const i=W.A.indexOf(T);if(i>=0)W.A.splice(i,1);bump();F.addFx("puff1",t0+2.2,t0+3.5,{a:"world",p:[p.x,p.y+A.fp.y0-.4,p.z]},{s:.8,col:0x9dffb0});F.pop(t0+2.3,"شفففط!",{a:"top",c,dy:.35},"#9dffb0");F.snd(t0+2.2,"pop");
      if(T.per&&SAY)F.bub(t0+.7,t0+2,T,"لاااا! نزلوني!")}
    else{const b=lb;
     if(y>.1){// up it goes; if the plan is a good one it is put down gently, else it slips and drops
      carry(T,t0+.75,win?[[.8,0,y,0],[.35,.1,y+.04,0],[.35,0,y,0],[.6,0,0,0]]:[[.8,0,y,0],[.3,.08,y+.03,0],[.25,0,y,0],[.26,0,0,0]]);const tl=win?t0+2.85:t0+2.36;if(!win){if(b)state(cq(T),tl-.05,T.st0,.3);if(m!=="ufo")F.ropes[F.ropes.length-1].t1=tl-.3;F.addFx("debris",tl,tl+1.4,{a:"world",p:[B.x,.3,B.z]},{s:.9});F.pop(tl,"طاااخ!",{a:"world",p:[B.x,top+1,B.z]},"#ff4b5c")}
      F.addFx("dust",t0+.7,te,{a:"world",p:[B.x,.05,B.z]},{col:W.ctx.dust||0xd8d0c0,s:.9});F.addFx("puff1",tl-.05,te+1,{a:"world",p:[B.x,.1,B.z]},{col:0xe8e0d0,s:win?.8:1.3});F.pop(t0+.95,UP,{a:"top",c,dy:.35});F.snd(t0+.8,"pop");F.snd(tl,"boom");F.shk.push([tl,win?.1:.3,.3])}
     else{tug(T,t0+.7,te-.4,"lift");F.pop(t0+.95,UP,{a:"top",c,dy:.35})}
     if(win)settled(T,b)}
    frame(te+.35,PA())}
   else{te=t0+1.9;honk();frame(te+.3,PA())}
   if(!/^(film|look|order|shout|scare)$/.test(k)||op.auto)result(gone0(T),te-.1,oi);X.t=te+.4;return true}
  /* what stands on its wheels */
  const b=W.box(A),yaw=A.yaw,dir=Math.cos(yaw)>0?1:-1;   // (dir 1: its nose to the right, its back to the problem)
  if(m==="crane"&&!/^(order|shout|scare|crash|hit|smash)$/.test(k)){const y=headroom(T,1);te=t0+3.6;const lb=loosen(T,t0+1.25);if(lb)top=lb.all.y1+(T.y||0);c.X=(c.X||[]).concat([{k:"aim",t0:t0+.05,t1:te-.05,d:.85,c:cq(T),p:[B.x-T.x,top-(T.y||0),B.z-T.z],top:top+3.4}]);F.ropes.push({t0:t0+.95,t1:te-.75,a:{c,a:"hook"},b:{c:cq(T),p:[B.x-T.x,top-(T.y||0)-.1,B.z-T.z]}});
   if(y>.1){const tl=win?t0+2.95:t0+2.4;carry(T,t0+1.15,win?[[.75,0,y,0],[.5,0,y,0],[.55,0,0,0]]:[[.75,0,y,0],[.25,0,y,0],[.25,0,0,0]]);if(!win){if(lb)state(cq(T),tl-.05,T.st0,.3);F.ropes[F.ropes.length-1].t1=tl-.25;F.addFx("debris",tl,tl+1.4,{a:"world",p:[B.x,.3,B.z]},{s:.9});F.pop(tl,"طاااخ!",{a:"world",p:[B.x,top+1,B.z]},"#ff4b5c")}
    F.addFx("puff1",tl-.05,tl+1.3,{a:"world",p:[B.x,.1,B.z]},{col:0xe8e0d0,s:win?.8:1.3});F.snd(tl,"boom");F.shk.push([tl,win?.1:.3,.3])}else tug(T,t0+1.1,te-.8,"lift");if(win)settled(T,lb);
   F.snd(t0+.3,"hum");F.snd(t0+1.2,"pop");F.pop(t0+1.3,UP,{a:"world",p:[B.x+2.2,top+2,B.z]});F.addFx("dust",t0+1.1,te,{a:"world",p:[B.x,.05,B.z]},{col:0xd8d0c0,s:.9});const P=PA();P.push([B.x,top+4.5,B.z],[A.x-.9,top+3.2,A.z]);frame(te+.35,P,null,9)}
  else if(m==="firetruck"&&!/^(order|shout|scare|crash|push|pull|leave)$/.test(k)||m==="tanker"&&WETP.test(k)){te=t0+3.1;const p=[B.x,Math.max(.25,top*.82),B.z];if(m==="firetruck"){c.X=(c.X||[]).concat([{k:"aim",t0,t1:te+.3,d:.5,p}]);water({a:"hook",c})}else water({a:"at",c,p:[A.fp.x1-.3,Math.min(2.2,A.fp.y1*.7),0]});
   const q=cq(T);if((T.per||T.ani)&&!T.sup&&!lying(T))pose(q,t0+.9,T.per?"shocked":"scared");frame(te+.35,PA())}
  else if(k==="suck"){// it drinks it up through its hose
   te=t0+3;F.addFx("whirl",t0+.4,te-.2,{a:"world",p:[B.x,Math.max(.2,top*.6),B.z]},{to:null,s:1.2});F.addFx("stream",t0+.5,te-.1,{a:"world",p:[B.x,Math.max(.25,top*.7),B.z]},{to:[b.x-dir*Math.abs(b.hx)*.9,1.5,b.z],col:0x6fc3ff,s:1.7});F.addFx("bubbles",t0+.6,te,{a:"world",p:[B.x,.3,B.z]},{s:.8});F.snd(t0+.5,"water");F.snd(t0+1.4,"water");F.pop(t0+.8,word("suck",oi,"شفففط!"),{a:"world",p:[B.x,top+1,B.z]},"#7fd0ff");frame(te+.35,PA())}
  else if(PULL.test(k)||m==="towtruck"||m==="crane"||m==="tanker"&&PULL.test(k)){// a rope, and off it goes
   const cp=contact(T,b.x-dir*b.hx,T.z,.62),Hk=A.I.R.hook?{c,a:"hook"}:{c,p:[(dir>0?-1:1)*Math.abs(b.hx)*.98,.95,0]},rp={t0:t0+.15,t1:te,a:Hk,b:{c:cq(T),p:[cp[0]-T.x,cp[1]-(T.y||0),cp[2]-T.z]}};te=t0+3.2;rp.t1=te-.05;F.ropes.push(rp);
   // it takes up the slack, digs in, and out comes the load after it: there it stays. If the plan is no good the rope goes «طق»
   const ph=lastP(c),dx=win?pullRoom(T,1.5,A):0,go=dx>.1?dx+.12:.42,n0=c.P.length,t1=t0+.65;holdP(c,t1);const K=dx>.1?[[.45,.12],[.35,go*.45],[.2,go*.4],[.75,go]]:[[.4,.3],[.25,.16],[.4,.36],[.25,.2],[.3,go]];let q=t1;K.forEach(([d,x])=>{q+=d;c.P.push({t:q,x:ph.x+x,z:ph.z,y:0,ez:1})});
   if(clean([c],t1,te)){c.P.length=n0}
   if(dx>.1){const lb=loosen(T,t1+.45);carry(T,t1+.45,[[.35,go*.45-.12,0,0],[.2,go*.4-.12,0,0],[.75,dx,0,0]]);tug(T,t1,t1+.5);settled(T,lb);shift(T,dx);F.addFx("puff1",t1+1.7,t1+3,{a:"world",p:[B.x+dx,.15,B.z]},{col:W.ctx.dust||0xe8e0d0,s:1});F.pop(t1+1.7,"طلعت!",{a:"world",p:[B.x+dx,top+1.3,B.z]},"#3ddc84")}
   else{tug(T,t1,te-.5);if(!win){rp.t1=t0+2.3;const mid=[(cp[0]+b.x-dir*b.hx)/2,1.5,T.z];F.addFx("debris",t0+2.3,t0+3.5,{a:"world",p:mid},{s:.7,col:0x6b4a2a});F.pop(t0+2.3,"انقطع الحبل!",{a:"world",p:[mid[0],3.2,mid[2]]},"#ff4b5c");F.snd(t0+2.3,"snap");F.shk.push([t0+2.3,.3,.35]);holdP(c,t0+2.32);const z=lastP(c);c.P=c.P.filter(p=>p.t<=t0+2.33);c.P.push({t:t0+2.6,x:z.x+.55,z:z.z,y:0,ez:1})}}
   F.addFx("dust",t0+.6,te-.1,{a:"at",c,p:[dir>0?-1.6:1.6,.1,0]},{col:W.ctx.dust||0xd2b07a,s:1.5});F.snd(t0+.6,"horn");F.pop(t0+.95,UP,{a:"top",c,dy:.4});frame(te+.35,PA());settle(A,c,te+.3);bump()}
  else if(PUSH.test(k)||m==="bulldozer"){// it drives up to it, and pushes
   const d=Math.max(0,gapTo(A,T)-.07),ph=lastP(c);te=t0+2.9;holdP(c,t0+.1);[[.6,-d],[.35,-d+.22],[.35,-d],[.35,-d+.22],[.35,-d],[.5,0]].reduce((q,[s,x])=>{c.P.push({t:q+s,x:ph.x+x,z:ph.z,y:0,ez:1});return q+s},t0+.1);
   if(clean([c],t0,te)){c.P=c.P.filter(p=>p.t<=t0+.1);honk();te=t0+1.9;frame(te+.3,PA())}
   else{[.7,1.4,2.1].forEach(q=>{F.addFx("debris",t0+q,t0+q+1.3,{a:"world",p:contact(T,b.x-b.hx,b.z,.9)},{s:.6});F.shk.push([t0+q,.16,.25]);F.snd(t0+q,"boom")});tug(T,t0+.7,te-.5,"push");F.addFx("dust",t0+.3,te-.3,{a:"at",c,p:[-1.6,.1,0]},{col:W.ctx.dust||0xd2b07a,s:1.4});F.pop(t0+.75,HIT,{a:"world",p:[B.x+B.hx*.5,Math.min(3,top)+.6,B.z]});frame(te+.35,PA())}}
  else{te=t0+1.9;honk();frame(te+.3,PA())}
  if(!/^(shout|scare|order|look|stand)$/.test(k)||op.auto)result(T,te,oi);X.t=te+.4;return true}
 const PULL=/^(pull|remove|take|lift|bring|rise)$/,WETP=/^(spray|pour|extinguish|fill|cool|wash)$/,PUSH=/^(push|crash|hit|smash|kick|dig|bury|sweep)$/,gone0=T=>{const c=cq(T);return c&&c.gone?f:T};
 // how far the load can be dragged to the right
 function pullRoom(T,max,A){if(FIXED.test(T.k)||W.box(T).y1-W.box(T).y0>3.4&&T.fam!=="vehicle")return 0;const L=load(T);let r=0;for(let x=.1;x<=max;x+=.1){if(!withHim(()=>L.every(B=>W.posedFree(B.x+x,B.z,B.yaw,B.sl,L.concat(A||[]),B.y||0))))break;r=x}return r}
 // from its nose (or its back) to the load, along the way it drives
 function gapTo(A,T){const S=W.slabs(T);let d=0;for(;d<4;d+=.03){const O=W.slabs(A,0,A.x-d-.03,A.z,A.yaw);if(W.sepA(null,null,0,0,O,S))break}return d}
 /* ============ they go ============ */
 function leave(op,oi){const D=who(op.by).filter(A=>A!==H&&A!==f);if(!D.length)return false;
  const A0=D[0];if(!A0.per&&!A0.ani){const c=cq(A0),t0=X.t,p=lastP(c),fly=A0.y>.5;if(A0.help==="plane"){c.gone=1;return false}holdP(c,t0+.1);const te=t0+1.9,x=IN?14.6:32;c.P.push({t:te,x:Math.max(x,p.x+6),z:p.z,y:fly?(IN?Math.min(p.y+1,6.4):p.y+5):0,ez:1});F.pop(t0+.1,HORN[A0.help]||"بيب بيب!",{a:"top",c,dy:.4},"#ff8a1e");
    const P=[];pts3(W,A0).forEach(q=>P.push(q));P.push([posAt(hc,t0).x,0,posAt(hc,t0).z],[posAt(hc,t0).x,3.5,posAt(hc,t0).z]);still(P,t0,te,8,10,[H],[A0],[A0,H],1);c.on=[c.on?c.on[0]:0,te-.02];c.gone=1;const i=W.A.indexOf(A0);if(i>=0)W.A.splice(i,1);bump();heLooks(t0+.3,p.x+6,p.z,"wave");X.t=te;return true}
  const r=best(3,v=>{const t0=X.t,L=[];for(const A of D.slice(0,3)){const c=cq(A);let t=t0+L.length*(.5+v*.3);if(A.riders.length)continue;if(A.sup&&!c.off){const q=offSeat(A,t);if(q==null)continue;t=q}if(lying(A)){pose(c,t,"stand");t+=.7}const p=posAt(c,t),pts=withHim(()=>W.path({x:p.x,z:p.z},{x:10.9,z:2.8-L.length*.4},[A]));if(!pts)continue;const te=walk(c,t,pts,op.k==="run"?4.2:3,op.k==="run"?"run":"walk");L.push({A,c,te})}
   if(!L.length)return null;const tE=Math.max(...L.map(q=>q.te));return{bad:clean(L.map(q=>q.c),t0,tE),t0,tE,L}});if(!r)return false;
  const {t0,L}=r,c=L[0].c,te=Math.min(r.tE,t0+3.4);if(L[0].A.per)F.bub(t0+.1,t0+1.5,L[0].A,"مع السلامة!");follow(c,t0,te,30,1.1);
  L.forEach(q=>{q.c.on=[q.c.on?q.c.on[0]:0,te-.02];q.c.gone=1;const i=W.A.indexOf(q.A);if(i>=0)W.A.splice(i,1)});bump();X.t=te;return true}
 return{E:Object.assign(E,{who,word,withHim,contact,load,carry,loosen,settled,shift,headroom,tug,fxOf,act,overhead,towPlace,pullRoom,gapTo,leave,overhangs:OVER}),step(op,oi){const t0=X.t,l=F.caps[F.caps.length-1];let cap=null;if(op.cap||!l){cap={t0,t1:0,txt:op.cap||"",ic:null};F.caps.push(cap)}
  const ok=op.k==="come"?E.come(op,oi):op.k==="leave"?leave(op,oi):op.k==="go"?act(Object.assign({},op,{k:"glance",auto:0}),oi):act(op,oi);
  if(!ok)return false;(cap||l).t1=X.t;X.prev=op;return true}}}
return{make,HELLO,CRY,HORN,CREW,FIXED}})();
