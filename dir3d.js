"use strict";
/* ===== DIR3: the 3D director =====
   Everything that HAPPENS in a 3D scene is a script of beats. A beat is one line: who does what to whom, and how.

     summon truck as=fire c=red from=right      a new actor drives / flies / walks / drops / pops into the scene
     fire drive focus                           any actor, any verb: hero, the guest, the camel, the summoned fire truck
     fire spray focus dur=2 col=water           targets are actors too (focus = the problem object)
     & guest cheer                              & = at the same time as the beat before
     +0.4 focus fix                             +s = a pause first
     say guest "يا سلام!"                       speech bubbles, comic words, camera, effects are beats as well

   The same language is spoken by the verified level bank (intro beats), by the local story reader (dir3d-story.js: the
   player's own sentence becomes beats), and by the AI (worker): DIR3.check() repairs anything it sends.
   Verbs are recipes (dir3d-verbs.js) composed of a small set of primitives (tracks): move along a path with a gait, mood/pose,
   state change, transform (lift/tilt/spin/scale/wobble), follow/carry, rope, effect, stream, comic word, speech, camera,
   callback. Recipes are registered with DIR3.verb(), summonable things with DIR3.cast(): adding either is one entry. */
const DIR3=(()=>{
 const VERB={},GLOBAL=new Set(),CAST={},CASTAL={};
 /* ---- registries ---- */
 // verb("hit smack punch", {d:.9, need:"to", run(c){…}}): the first name is the verb, the rest are aliases
 function verb(names,def){const L=names.trim().split(/\s+/);def.name=L[0];def.d=def.d||1;L.forEach(n=>{VERB[n]=def});if(def.global)GLOBAL.add(L[0]);return def}
 // cast("helicopter heli هليكوبتر", {k:"custom", parts:[…], gait:"fly", spin:[…]}): what can be summoned and how it looks/moves
 function cast(names,def){const L=names.trim().split(/\s+/);def.name=L[0];CAST[L[0]]=def;L.forEach(n=>{CASTAL[norm(n)]=L[0]});return def}
 const norm=s=>String(s==null?"":s).trim().toLowerCase().replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ئ/g,"ي").replace(/ؤ/g,"و").replace(/ة/g,"ه").replace(/[\u064B-\u0652\u0640]/g,"");
 const castOf=w=>{const n=norm(w);return CASTAL[n]||CASTAL[n.replace(/^ال/,"")]||null};
 const lev=(a,b)=>{if(Math.abs(a.length-b.length)>2)return 9;let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[b.length]};
 function verbOf(w){w=String(w||"").toLowerCase();if(VERB[w])return VERB[w].name;if(w.length<4)return null;let best=null,bd=9;for(const n in VERB){const d=lev(w,n);if(d<bd){bd=d;best=n}}return bd<=1?VERB[best].name:null}

 /* ---- the script language: text <-> beats ---- */
 const TOK=/«[^»]*»|"[^"]*"|“[^”]*”|\S+/g;
 function parse(src){const out=[];if(Array.isArray(src))return src.map(fromObj).filter(Boolean);
  String(src||"").split(/[;\n؛]+/).forEach(line=>{const T=line.match(TOK);if(!T)return;let i=0;const b={a:{}};
   while(i<T.length&&/^(&|\+[\d.]+)$/.test(T[i])){if(T[i]==="&")b.par=1;else b.gap=+T[i].slice(1);i++}
   if(T[i]&&/^&/.test(T[i])&&T[i].length>1){b.par=1;T[i]=T[i].slice(1)}
   const rest=[];for(;i<T.length;i++){const s=T[i];if(/^[«"“]/.test(s))b.txt=s.slice(1,-1);else if(/^[^=]+=.+$/.test(s)){const q=s.indexOf("=");b.a[s.slice(0,q).toLowerCase()]=s.slice(q+1)}else rest.push(s)}
   if(!rest.length)return;
   const v0=VERB[rest[0].toLowerCase()];
   if(v0&&(GLOBAL.has(v0.name)||rest.length===1)){b.v=rest[0];b.to=rest[1]||null;b.who=null}
   else{b.who=rest[0];b.v=rest[1]||"idle";b.to=rest[2]||null}
   out.push(b)});
  return out}
 const fromObj=o=>o&&typeof o==="object"?{who:o.who||null,v:o.v||o.verb||o.do,to:o.to||o.target||null,a:Object.assign({},o.a||o.args||{}),txt:o.txt||o.text||o.say,par:o.par?1:0,gap:+o.gap||0}:null;
 const SAFE=s=>String(s).replace(/[^\w#\u0600-\u06FF.-]/g,"").slice(0,24);
 // check(): never throws, never rejects a usable script. Unknown verbs map by alias / one typo, numbers are clamped, junk is dropped.
 function check(src,lim){const fixes=[],beats=[];
  for(const b of parse(src).slice(0,lim||48)){if(!b||!b.v){fixes.push("empty beat");continue}
   const v=verbOf(b.v);if(!v){fixes.push("unknown verb "+String(b.v).slice(0,16));continue}if(v!==b.v)fixes.push(b.v+" -> "+v);
   const a={};for(const k in b.a){const val=String(b.a[k]).slice(0,24);a[SAFE(k).toLowerCase()]=/^-?[\d.]+$/.test(val)?Math.max(-12,Math.min(12,+val)):SAFE(val)}
   if(a.dur!=null)a.dur=Math.max(.15,Math.min(6,+a.dur||1));
   beats.push({who:b.who?SAFE(b.who):null,v,to:b.to?SAFE(b.to):null,a,txt:b.txt?String(b.txt).replace(/[<>\u0000-\u001f]/g,"").slice(0,40):undefined,par:b.par?1:0,gap:Math.max(0,Math.min(3,+b.gap||0))})}
  return{beats,fixes}}
 const text=beats=>beats.map(b=>(b.par?"& ":"")+(b.gap?"+"+b.gap+" ":"")+[b.who,b.v,b.to].filter(Boolean).join(" ")+Object.keys(b.a||{}).map(k=>" "+k+"="+b.a[k]).join("")+(b.txt?" «"+b.txt+"»":"")).join("; ");

 /* ---- the runtime ---- */
 function Director(W){const T=W.T,V=()=>new T.Vector3(),UP=new T.Vector3(0,1,0),DX=W.DX;
  const actors=[],cast=[],blocks=[],ropes=[];let TR=[],nid=0;
  const D={actors,cast,blocks,good:W.good};
  /* actors: the hero, every object of the scene, and whatever a script summons */
  function mk(I,o){const A=Object.assign({id:++nid,I,k:I?I.k:"hero",fam:I?I.fam:"person",name:o.name||(I&&I.k),hero:!!o.hero,sum:!!o.sum,rest:null,own:0},o);
   A.pp=pos(A).clone();actors.push(A);return A}
  function pos(A,out){out=out||V();if(A.hero)return out.copy(W.hero.pos());return out.set(A.I.base.x+DX,A.I.base.y,A.I.base.z)}
  function setPos(A,p){if(A.hero)return;A.I.base.set(p.x-DX,p.y,p.z)}
  const isP=A=>A.fam==="person",isA=A=>A.fam==="animal",isV=A=>A.fam==="vehicle"||A.gait==="drive",isFly=A=>A.gait==="fly";
  // the footprint of an actor in world space (half extents), rotated with it
  function box(A,at){const p=at||A.pp||pos(A);if(A.hero||isP(A))return{x:p.x,z:p.z,hw:.34,hd:.3,h:2.2};const I=A.I,s=(I.o&&I.o.s||1)*(A.scl||1),ry=I.g.rotation.y,c=Math.abs(Math.cos(ry)),sn=Math.abs(Math.sin(ry));
   return{x:p.x,z:p.z,hw:Math.max(.2,(c*I.wx+sn*I.wz)/2*s),hd:Math.max(.2,(sn*I.wx+c*I.wz)/2*s),h:Math.max(.2,I.h*s)}}
  const height=A=>A.hero||isP(A)?2.2:isA(A)?Math.max(.5,A.I.h*(A.I.o.s||1)):box(A).h;
  // who is called what: hero / me / أنا, focus / problem, an alias given at summon, a kind (guest, dallah, camel#2), a family (person)
  const HERO=/^(hero|me|i|player|ana|انا|البطل|بطل|اني)$/,FOC=/^(focus|problem|it|target|المشكله|المصيبه)$/;
  function ref(name,auto){if(!name)return null;if(typeof name==="object")return name;const n=norm(name);
   if(HERO.test(n))return actors.find(A=>A.hero);
   if(FOC.test(n)){const F=W.focus();return F?byI(F):null}
   const [base,ix]=n.split("#"),want=Math.max(1,+ix||1);
   let L=actors.filter(A=>norm(A.name)===base);if(!L.length){const k=typeof SSPEC!=="undefined"?SSPEC.kindOf(base):null;L=actors.filter(A=>!A.hero&&(A.k===base||A.k===k||A.cast===castOf(base)&&A.cast));if(!L.length&&typeof SSPEC!=="undefined"&&SSPEC.FAM[base])L=actors.filter(A=>!A.hero&&A.fam===base);
    if(!L.length&&!ix&&k&&!castOf(base)&&typeof SSPEC!=="undefined"&&SSPEC.FAMOF[k]==="vehicle"){const F=W.focus();L=actors.filter(A=>!A.hero&&!A.sum&&A.fam==="vehicle").sort((a,b)=>(b.I===F)-(a.I===F))}}
   L.sort((a,b)=>(a.I&&a.I.by?1:0)-(b.I&&b.I.by?1:0));
   if(L[want-1])return L[want-1];
   if(auto){const c=castOf(base)||(typeof SSPEC!=="undefined"&&SSPEC.kindOf(base));if(c)return summon(c,{name:ix?base+"#"+ix:base,quiet:1})}
   return null}
  const byI=I=>actors.find(A=>A.I===I)||mk(I,{});
  /* summon: build the model now (no hitch when it enters), hidden until its entrance */
  function summon(what,o){o=o||{};const C=CAST[what]||CAST[castOf(what)]||null,k=C?C.k:(typeof SSPEC!=="undefined"&&SSPEC.kindOf(what))||"crate";
   const spec={k,st:C&&C.st||(SSPEC.FAMOF[k]==="person"?"stand":"idle"),x:0,z:0,s:+o.s||(C&&C.s)||1};if(o.c||C&&C.c)spec.c=o.c||C.c;if(C&&C.parts)spec.parts=C.parts;if(C&&C.n)spec.n=C.n;
   let I;try{I=W.inst(spec)}catch(e){return null}I.base=V();I.g.visible=false;I.sumd=1;
   if(C&&C.add){try{const X=W.inst({k:"custom",st:"idle",parts:C.add});I.g.add(X.g);I.xtra=X}catch(e){}}
   if(C&&C.spin)I.spinP=C.spin.map(i=>(I.xtra?I.xtra.model:I.model).children[i]).filter(Boolean);
   const A=mk(I,{own:1,name:o.name||(C?C.name:k),sum:true,cast:C?C.name:null,gait:C&&C.gait||(SSPEC.FAMOF[k]==="vehicle"?"drive":null),fly:C&&C.hover,ent:C&&C.ent,pass:C&&C.pass,pp:null});
   I.dv=1;A.hd=0;A.pp=V().set(99,0,0);W.addCast(A);cast.push(A);return A}

  /* ---- tracks (all times relative to their block; a block is anchored when it starts) ---- */
  const add=(blk,tr)=>{tr.blk=blk;TR.push(tr);blk.len=Math.max(blk.len,tr.t1!=null?tr.t1:tr.t0);return tr};
  const abs=(tr,t)=>tr.blk.T0+t;
  /* the recipe context: what a verb can do */
  function ctx(blk,b,t0){const def=VERB[b.v]||{},A=b.who?ref(b.who,1):ref("hero"),B=b.to&&!def.raw?ref(b.to,1):null;
   const c={b,A,B,t:t0,d:b.a&&b.a.dur||def.d,good:W.good,W,V,blk,arg:(k,d)=>b.a&&b.a[k]!=null?b.a[k]:d,txt:b.txt,
    pos:X=>X&&X.isVector3?X.clone():X.pp?X.pp.clone():pos(X),
    mid:X=>{if(X&&X.isVector3)return X.clone();const p=c.pos(X);p.y+=Math.min(1.6,height(X)*.6);return p},
    top:X=>{if(X&&X.isVector3)return X.clone();const p=c.pos(X);p.y+=height(X);return p},
    height,box:X=>box(X),
    // a free place right next to B for A (the side A comes from, in front of the camera when possible)
    spot:(X,Y,gap)=>spot(X,Y,gap==null?.55:gap),
    go:(X,to,o)=>go(blk,X,to,o||{}),
    face:(X,Y,t)=>add(blk,{ty:"face",A:X,B:Y,t0:t,t1:t+.35}),
    mood:(X,m,t,d)=>{if(!X)return;own(X);add(blk,{ty:"mood",A:X,m,t0:t,t1:t+(d||c.d)});return t+(d||c.d)},
    rest:(X,m,t)=>{own(X);add(blk,{ty:"rest",A:X,m,t0:t})},
    state:(X,st,t)=>{if(!X)return;add(blk,{ty:"state",A:X,st,t0:t})},
    xf:(X,o,t,d)=>{own(X);add(blk,Object.assign({ty:"xf",A:X,t0:t,t1:t+d},o))},
    follow:(X,Y,off,t,t1,o)=>{own(X);const p=c.pos(Y).add(off||V());X.pp=p;add(blk,Object.assign({ty:"fol",A:X,B:Y,off:off||V(),t0:t,t1},o||{}))},
    rope:(X,Y,t,t1)=>add(blk,{ty:"rope",A:X,B:Y,t0:t,t1}),
    fx:(kind,at,t,d,o)=>add(blk,{ty:"fx",kind,at,t0:t,t1:t+(d||0),o:o||{}}),
    stream:(kind,X,Y,t,t1,o)=>add(blk,{ty:"stream",kind,A:X,B:Y,t0:t,t1,o:o||{}}),
    pow:(w,at,t,o)=>add(blk,{ty:"pow",w,at,t0:t,o:o||{}}),
    say:(X,s,t,d)=>add(blk,{ty:"say",A:X,s,t0:t,t1:t+(d||1.6)}),
    cam:(X,t,t1)=>add(blk,{ty:"cam",A:X,t0:t,t1}),
    at:(t,f)=>add(blk,{ty:"fn",f,t0:t}),
    shake:(s,t)=>add(blk,{ty:"fn",t0:t,f:T0=>W.shake(s,T0)}),
    boom:(at,t,s)=>add(blk,{ty:"fn",t0:t,f:T0=>W.boom(at&&at.isVector3?at:c.mid(at),T0,s||1)}),
    sfx:(n,t)=>add(blk,{ty:"fn",t0:t,f:()=>W.sfx(n)}),
    show:(X,t)=>add(blk,{ty:"show",A:X,t0:t}),
    hide:(X,t)=>add(blk,{ty:"hide",A:X,t0:t}),
    summon:(k,o)=>summon(k,o),
    enter:(X,t,o)=>enter(blk,X,t,o||{}),
    exit:(X,t,o)=>exitA(blk,X,t,o||{}),
    run:(v,X,Y,t,o)=>{const sb={who:X,v,to:Y,a:o||{}};return run1(blk,sb,t)}};
   return c}
  // an actor a script uses is the director's from the moment its first beat starts (until then it does what the scene made it do)
  const own=X=>{if(X&&!X.hero)X.want=1};
  const ownNow=X=>{if(X.own)return;X.own=1;const I=X.I;if(I.tgt||I.flee||I.asT){I.base.x=I.g.position.x;I.base.z=I.g.position.z}I.tgt=null;I.flee=null;I.asT=null;I.as=0;I.react=I.react2=I.react3=0;I.onP=null;I.stepOff=null;I.dv=1;X.hd=I.g.rotation.y;X.rest=X.rest||(X.fam==="person"||X.fam==="animal"?I.st:null)};
  // a free spot next to Y for X: around Y at its edge, on the side X comes from, never inside furniture or on somebody
  function spot(X,Y,gap){const q=Y.isVector3?{x:Y.x,z:Y.z,hw:.2,hd:.2}:box(Y),from=X?(X.pp||pos(X)):V().set(q.x-3,0,q.z+2),me=X?box(X,from):{hw:.35,hd:.3};
   const C=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,dx=Math.sin(a),dz=Math.cos(a),r=Math.abs(dx)*(q.hw+me.hw)+Math.abs(dz)*(q.hd+me.hd)+gap;
    const p=V().set(q.x+dx*r,0,q.z+dz*r),big=X&&!X.hero&&(me.h>1.7||me.hw>1.1);let s=p.distanceTo(from)*.25+(dz<-.3?(big?.2:1.2):0)+(big&&dz>.2?2.5+dz*3:0)+(big&&dx<0?.8:0)+(p.z>3.8||p.z<-3.2||p.x<-7||p.x>10?6:0)+(W.free(p.x,p.z,Math.max(me.hw,me.hd),X,Y)?0:8);C.push({p,s})}
   C.sort((a,b)=>a.s-b.s);return C[0].p}
  // a path around furniture: one detour point beside the first box the straight line goes through
  function route(X,a,b,skip){const boxes=W.boxes().filter(o=>o.A!==X&&o.A!==skip&&!(skip&&skip.I&&o.I===skip.I)&&!(X&&X.I&&o.I===X.I));const r=X?Math.max(box(X).hw,box(X).hd):.4;
   for(const o of boxes){const hw=o.hw+r+.15,hd=o.hd+r+.15;if(!segBox(a,b,o.x,o.z,hw,hd))continue;
    const side=(b.x-a.x)*(o.z-a.z)-(b.z-a.z)*(o.x-a.x)>0?1:-1,dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)||1,nx=-dz/L*side,nz=dx/L*side,ext=Math.abs(nx)*hw+Math.abs(nz)*hd+.25;
    const v=V().set(o.x-nx*ext,0,o.z-nz*ext);return[v]}
   return[]}
  function segBox(a,b,cx,cz,hw,hd){let t0=0,t1=1;const dx=b.x-a.x,dz=b.z-a.z;for(const [p,d,lo,hi] of [[a.x,dx,cx-hw,cx+hw],[a.z,dz,cz-hd,cz+hd]]){if(Math.abs(d)<1e-6){if(p<lo||p>hi)return false;continue}let u=(lo-p)/d,v=(hi-p)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v);if(t0>t1)return false}return t1>.05&&t0<.95}
  const SPEED={walk:1.7,run:3.6,drive:6,fly:4.5,hop:2.2,crawl:.8,swim:1.4,slide:3,roll:3,float:1.2,teleport:99};
  /* go: X moves to `to` (a point, or an actor: then to a free spot beside it) */
  function go(blk,X,to,o){if(!X)return o.t||0;own(X);const t=o.t,from=X.pp||pos(X),gait=o.gait||X.gait||(isV(X)?"drive":isP(X)||isA(X)?"walk":"slide");
   let dest=to&&to.isVector3?to.clone():to?(o.onto?c3(to,X):spot(X,to,o.gap==null?.5:o.gap)):from.clone();if(o.onto)dest.y=to.isVector3?to.y:top0(to);
   dest.x=Math.max(-9,Math.min(12,dest.x));dest.z=Math.max(-3.4,Math.min(4.2,dest.z));
   const via=gait==="fly"||gait==="teleport"||o.direct?[]:route(X,from,dest,to&&!to.isVector3?to:null);
   let L=0,p=from;for(const q of via.concat([dest])){L+=p.distanceTo(q);p=q}
   const d=o.dur||Math.max(.35,Math.min(o.max||4.5,L/((o.speed||SPEED[gait]||2)*(gait==="walk"&&L>5?1.8:1))));
   if(gait==="fly"&&X.fly&&!o.land&&dest.y<X.fly)dest.y=X.fly;X.pp=dest.clone();add(blk,{ty:"mv",A:X,from:null,via,to:dest,t0:t,t1:t+d,gait,land:o.land?1:0,arc:o.arc!=null?o.arc:gait==="hop"?.6:gait==="fly"?Math.min(2.5,L*.25):0});
   return t+d}
  const c3=(Y,X)=>{const p=Y.pp?Y.pp.clone():pos(Y);return p};
  const top0=Y=>{const p=Y.pp||pos(Y);return p.y+height(Y)};
  /* entrances / exits: how a summoned actor arrives (by its gait), and how anybody leaves */
  function enter(blk,X,t,o){const how=o.how||X.ent||(isFly(X)?"fly":isV(X)?"drive":isP(X)||isA(X)?"run":"drop"),dest=o.to?(o.to.isVector3?o.to:spot(X,o.to,.9)):(()=>{const F=W.focusA(),fb=F?box(F):{x:W.focusP().x,z:0,hw:1,hd:1},me=box(X,V()),big=me.h>1.7||me.hw>1.1,sd=o.side==="left"?-1:1;
    return big?V().set(Math.max(-6,Math.min(9.4,fb.x+sd*(fb.hw+me.hw+.7))),0,Math.max(-2.4,fb.z-.4)):V().set(Math.max(-6,Math.min(9.4,fb.x+sd*(fb.hw+1.2))),0,Math.min(3,fb.z+1.4))})();
   if(!W.free(dest.x,dest.z,Math.max(box(X,dest).hw,box(X,dest).hd),X)){const q=W.freeNear(dest,Math.max(box(X,dest).hw,box(X,dest).hd),X);dest.copy(q)}
   const side=o.side==="left"?-1:o.side==="right"?1:(dest.x>W.focusP().x-1?1:-1),start=V().set(side>0?13.5:-11.5,0,Math.max(-2,Math.min(3.4,dest.z)));
   add(blk,{ty:"show",A:X,t0:t});
   if(X.pass&&how==="fly"){const y=X.fly||4,a=V().set(side>0?14:-12,y,-1.6),b=V().set(side>0?-12:14,y,-1.6);X.pp=a.clone();add(blk,{ty:"put",A:X,p:a.clone(),t0:t});add(blk,{ty:"mv",A:X,from:null,via:[],to:b,t0:t,t1:t+3.4,gait:"fly",arc:.6,land:0});add(blk,{ty:"hide",A:X,t0:t+3.4});X.pp=b.clone();X.gone=1;return t+1.5}
   if(how==="chute"){X.pp=dest.clone();add(blk,{ty:"put",A:X,p:dest.clone(),t0:t});add(blk,{ty:"xf",A:X,t0:t,t1:t+2.4,y:8,env:"lin"});add(blk,{ty:"xf",A:X,t0:t,t1:t+1.2,rz:.22,env:"pulse"});add(blk,{ty:"xf",A:X,t0:t+1.2,t1:t+2.4,rz:-.22,env:"pulse"});add(blk,{ty:"fx",kind:"puff1",at:dest.clone(),t0:t+2.4,t1:t+2.4,o:{col:W.sand,s:.6}});return t+2.5}
   if(how==="drop"||how==="pop"||how==="rise"){X.pp=dest.clone();add(blk,{ty:"put",A:X,p:dest.clone(),t0:t});
    if(how==="drop"){add(blk,{ty:"xf",A:X,t0:t,t1:t+.6,y:7,env:"fall"});add(blk,{ty:"fx",kind:"burst",at:dest.clone(),t0:t+.6,t1:t+.6,o:{col:W.sand,s:.7}});add(blk,{ty:"fn",t0:t+.6,f:T0=>W.shake(.35,T0)});add(blk,{ty:"xf",A:X,t0:t+.6,t1:t+1,sq:1});return t+1}
    if(how==="pop"){add(blk,{ty:"xf",A:X,t0:t,t1:t+.5,s0:0,env:"pop"});add(blk,{ty:"fx",kind:"sparkle",at:dest.clone().setY(1),t0:t,t1:t,o:{s:1.3,cols:[0xffe14d,0xffffff,0x7ff0ff]}});add(blk,{ty:"fx",kind:"burst",at:dest.clone(),t0:t,t1:t,o:{col:0xffffff,s:.6}});return t+.55}
    add(blk,{ty:"xf",A:X,t0:t,t1:t+.8,y:-height(X),env:"rise"});add(blk,{ty:"fx",kind:"dust",at:dest.clone(),t0:t,t1:t+.8,o:{s:1}});return t+.8}
   X.pp=start.clone();add(blk,{ty:"put",A:X,p:start.clone(),t0:t});if(how==="fly")start.y=0;
   return go(blk,X,dest,{t,gait:how==="fly"?"fly":how==="drive"?"drive":how==="walk"?"walk":"run",arc:how==="fly"?3.2:undefined,direct:how==="fly",max:3})}
  function exitA(blk,X,t,o){const p=X.pp||pos(X),side=o.side==="left"?-1:o.side==="right"?1:(p.x>2?1:-1),to=V().set(side>0?14:-12,0,p.z);
   const t1=go(blk,X,to,{t,gait:o.gait||(isFly(X)?"fly":isV(X)?"drive":isP(X)||isA(X)?"run":"slide"),direct:1,arc:isFly(X)?3:undefined,max:2.6});add(blk,{ty:"hide",A:X,t0:t1});return t1}

  /* ---- compile a script into a block (sequential, & = parallel, +s = pause) ---- */
  function run1(blk,b,t){const def=VERB[b.v];if(!def)return t;const c=ctx(blk,b,t);
   if(!def.global&&!c.A)return t;if(def.need==="to"&&!c.B)return t;
   if(c.A&&c.A.sum&&!c.A.in&&!def.noEnter){c.A.in=1;c.t=enter(blk,c.A,t,{to:c.B&&def.name!=="arrive"?c.B:null});}   // a summoned actor arrives before it acts
   if(c.B&&c.B.sum&&!c.B.in&&!def.noEnter){c.B.in=1;c.t=enter(blk,c.B,c.t,{})}
   let e;try{e=def.run(c)}catch(err){if(typeof window!=="undefined"&&window.FZ_D3)console.warn("DIR3 "+b.v+":",err.message);e=c.t+c.d}
   return e==null||!isFinite(e)?c.t+c.d:Math.max(c.t,e)}
  function compile(src,o){o=o||{};const {beats}=check(src,o.lim);const blk={T0:null,len:0,on:0,id:blocks.length,src:text(beats)};blocks.push(blk);let prevS=0,prevE=0;
   // a beat by somebody else, about somebody else, overlaps the end of the one before (the film keeps moving)
   let pv=null;for(const b of beats){const ov=pv&&!b.par&&!b.gap&&b.who!==pv.who&&b.who!==pv.to&&b.to!==pv.who&&!(b.who==null&&pv.who==null)&&prevE-prevS>1.2;
    const s=(b.par?prevS:ov?prevS+(prevE-prevS)*.7:prevE)+(b.gap||0);const e=run1(blk,b,s);prevS=s;prevE=b.par||ov?Math.max(prevE,e):e;pv=b}
   blk.len=Math.min(o.max||14,Math.max(blk.len,prevE)+(beats.length?.25:0));return blk}
  function start(blk,t){if(blk&&blk.T0==null){blk.T0=t;blk.on=1}}

  /* ---- per frame ---- */
  const TV=V(),TV2=V(),TV3=V(),Q=V();
  const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,sm=k=>k*k*(3-2*k);
  // before the scene's own update: positions, moods, facing (the stage loop then copies base -> model)
  let ORD=[],ORDn=-1;
  function pre(t,dt){
   for(const A of actors)if(A.own&&!A.hero){A.mv=0;A.m=A.rest}
   // followers go last: they read where their leader is THIS frame, after every move track (a finished move keeps pinning its end point)
   if(ORDn!==TR.length){ORDn=TR.length;ORD=TR.filter(q=>q.ty!=="fol").concat(TR.filter(q=>q.ty==="fol"))}
   for(const tr of ORD){if(tr.blk.T0==null)continue;const t0=abs(tr,tr.t0),t1=tr.t1!=null?abs(tr,tr.t1):t0;if(t<t0)continue;const A=tr.A;
    if(A&&!A.hero&&A.want&&!A.own&&A.I)ownNow(A);
    switch(tr.ty){
     case"put":if(!tr.done){tr.done=1;setPos(A,tr.p)}break;
     case"show":if(!tr.done){tr.done=1;if(A.I)A.I.g.visible=true}break;
     case"hide":if(!tr.done){tr.done=1;if(A.I)A.I.g.visible=false}break;
     case"state":if(!tr.done){tr.done=1;if(A.hero)break;if(isP(A)||isA(A)){A.rest=tr.st;A.I.set(tr.st)}else{W.morph(A.I,tr.st,t0);A.st=tr.st}}break;
     case"rest":A.rest=tr.m;A.m=tr.m;break;
     case"mood":if(t<t1){if(A.hero)W.hero.pose(tr.m,t1);else A.m=tr.m}break;
     case"face":if(t<t1){const p=tr.B&&tr.B.isVector3?tr.B:tr.B?pos(tr.B,TV2):null;if(p)A.faceTo=p.clone()}break;
     case"mv":{if(A.hero){if(!tr.done){tr.done=1;W.hero.go(tr.to,t0,t1-t0)}break}
      if(!tr.from){tr.from=pos(A).clone();if(tr.from.x>40)tr.from.copy(tr.to)}
      const k=Math.min(1,(t-t0)/Math.max(.01,t1-t0)),e=tr.gait==="drive"||tr.gait==="fly"?ease(k):tr.gait==="hop"?k:sm(k),pts=[tr.from].concat(tr.via,[tr.to]);let L=0;for(let i=1;i<pts.length;i++)L+=pts[i-1].distanceTo(pts[i]);let d=e*L,p=TV.copy(tr.to);
      for(let i=1;i<pts.length;i++){const s=pts[i-1].distanceTo(pts[i]);if(d<=s||i===pts.length-1){p.lerpVectors(pts[i-1],pts[i],s?Math.min(1,d/s):1);break}d-=s}
      if(tr.gait==="teleport"){p.copy(k<.5?tr.from:tr.to);if(!tr.pf&&k>=.5){tr.pf=1;W.fx.emit("sparkle",null,[tr.to.x,1,tr.to.z],{t0:t,s:1.1})}}
      const old=pos(A,TV2),y0=tr.from.y+(tr.to.y-tr.from.y)*e;p.y=y0+(tr.arc?Math.sin(k*Math.PI)*tr.arc:0)+(tr.gait==="hop"?Math.abs(Math.sin(k*Math.PI*Math.max(1,Math.round(L/1.1))))*.45:0);
      if(tr.gait==="fly"&&k>=1&&A.fly&&!tr.land)p.y=Math.max(p.y,A.fly);
      setPos(A,p);const dx=p.x-old.x,dz=p.z-old.z,sp=Math.hypot(dx,dz)/Math.max(dt,1e-3);
      if(k<1&&sp>.2){A.mv=sp;A.head=Math.atan2(dx,dz);A.dist=(A.dist||0)+Math.hypot(dx,dz)}
      if(k<1&&(tr.gait==="drive"||tr.gait==="run"&&!isP(A))&&Math.floor(t*8)!==Math.floor((t-dt)*8))W.fx.emit("puff1",null,[p.x-Math.sin(A.head||0)*.8,.15,p.z-Math.cos(A.head||0)*.8],{t0:t,col:W.sand,s:.45,bits:0});
      if(k<1){A.m=tr.gait==="run"||sp>3?(isA(A)?"run":"run"):tr.gait==="crawl"?"hide":tr.gait==="hop"?"hop":isA(A)?"run":"walk";A.gaitNow=tr.gait}
      break}
     case"fol":if(t<t1){const B=tr.B,p=B.hero&&tr.hand?W.hero.hand(TV2):pos(B,TV2);p.add(tr.off);if(tr.ride)p.y=pos(B,TV3).y+height(B)*.92;setPos(A,p);if(B.head!=null&&!tr.keepRot)A.head=B.head;if(tr.m)A.m=tr.m}else if(!tr.done){tr.done=1;if(tr.drop){const p=pos(tr.B,TV2).add(TV3.set(.95,0,.35));p.y=0;setPos(A,p);A.pp=p.clone();W.fx.emit("puff1",null,[p.x,.2,p.z],{t0:t,col:W.sand,s:.5})}}break;
    }}
   for(const A of actors){if(A.hero||!A.own)continue;const I=A.I;
    if(isP(A)||isA(A)){I.mood=A.m||undefined;if(A.m&&I.st!==A.m&&!A.mv&&A.rest===A.m&&/^(sit|sleep|faint)$/.test(A.m))I.sitF=1}
    const a=A.mv?A.head:A.faceTo?Math.atan2(A.faceTo.x-pos(A,TV2).x,A.faceTo.z-TV2.z):null;
    if(A.hd==null)A.hd=I.g.rotation.y;
    if(a!=null){const want=isP(A)?a:a-Math.PI/2;let d=want-A.hd;d=Math.atan2(Math.sin(d),Math.cos(d));A.hd+=d*Math.min(1,dt*(A.mv?10:7))}
    I.g.rotation.y=A.hd;A.faceTo=null}}
  // after the scene's own update: transforms on top (lift, tilt, spin, squash), wheels and rotors, summoned models, ropes, streams
  function post(t,dt){for(const A of cast){if(!A.I.g.visible)continue;A.I.g.position.copy(A.I.base);if(A.I.mo){W.morphUpd(A.I,t)}W.upd(A.I,t)}
   const xs=new Map();
   for(const tr of TR){if(tr.blk.T0==null)continue;const t0=abs(tr,tr.t0),t1=tr.t1!=null?abs(tr,tr.t1):t0;if(t<t0)continue;
    if(tr.ty==="xf"){const A=tr.A;if(A.hero)continue;const k=Math.min(1,(t-t0)/Math.max(.01,t1-t0));if(k>=1&&!(tr.hold||!tr.env&&(tr.y||tr.rx||tr.rz||tr.s!=null)))continue;const X=xs.get(A)||{y:0,rx:0,rz:0,ry:0,s:1,sx:1,sy:1};xs.set(A,X);
     const env=tr.env==="fall"?(1-k*k):tr.env==="rise"?(1-sm(k)):tr.env==="pop"?1:tr.env==="lin"?(1-k):tr.env==="pulse"?Math.sin(k*Math.PI):tr.env==="out"?(1-sm(k)):tr.hold&&k>=1?1:sm(k);
     if(tr.y)X.y+=tr.y*env;if(tr.rx)X.rx+=tr.rx*env;if(tr.rz)X.rz+=tr.rz*env;if(tr.spin)X.ry+=tr.spin*(t-t0)*(tr.hold||k<1?1:0);
     if(tr.wob&&k<1)X.rz+=Math.sin(t*38)*tr.wob*(1-k*.6);
     if(tr.s!=null)X.s*=1+(tr.s-1)*(tr.hold&&k>=1?1:env);
     if(tr.s0!=null){const e=k<1?1-Math.pow(1-k,3)*(1+.0)-Math.sin(k*Math.PI)*(-.25):1;X.s*=Math.max(.001,tr.s0+(1-tr.s0)*Math.min(1.25,e))}
     if(tr.sq&&k<1){const w=Math.sin(k*Math.PI*2.5)*(1-k);X.sx*=1+w*.16;X.sy*=1-w*.22}
     if(tr.vanish)X.s*=Math.max(.001,1-sm(k))}}
   xs.forEach((X,A)=>{const g=A.I.g,s0=(A.I.o&&A.I.o.s)||1;g.position.y+=X.y;g.rotation.x=X.rx;g.rotation.z=X.rz;if(X.ry)g.rotation.y=(A.hd||0)+X.ry;g.scale.set(s0*X.s*X.sx,s0*X.s*X.sy,s0*X.s*X.sx)});
   for(const A of cast){const I=A.I;if(!I.g.visible)continue;if(I.R&&I.R.wheels&&A.dist!=null)I.R.wheels.forEach(w=>w.rotation.z=-A.dist/.42);if(I.spinP)I.spinP.forEach((m,i)=>{m.rotation.y=t*(i%2?-31:27)});if(A.fly&&!A.mv)I.g.position.y+=Math.sin(t*2.2)*.12}
   for(const A of actors)if(A.own&&!A.sum&&A.I&&A.I.R&&A.I.R.wheels&&A.dist!=null)A.I.R.wheels.forEach(w=>w.rotation.z=-A.dist/.42);
   // ropes, streams, one-shot effects, words, speech
   let ri=0;for(const tr of TR){if(tr.blk.T0==null)continue;const t0=abs(tr,tr.t0),t1=tr.t1!=null?abs(tr,tr.t1):t0;
    if(tr.ty==="rope"){if(t<t0||t>=t1)continue;const R=ropes[ri]||(ropes[ri]=W.rope());ri++;const a=W.hand(tr.A,TV),b=W.grip(tr.B,TV2),L=a.distanceTo(b);R.visible=L>.1;R.position.lerpVectors(a,b,.5);R.scale.set(1,L,1);R.quaternion.setFromUnitVectors(UP,TV3.subVectors(b,a).normalize());continue}
    if(t<t0)continue;
    if(tr.ty==="fx"&&!tr.e){const at=tr.at&&tr.at.isVector3?tr.at:tr.at?mid(tr.at):null;if(!at)continue;const o=Object.assign({t0},tr.o);delete o.anc;delete o.off;delete o.dy;tr.e=tr.o.anc&&tr.at&&!tr.at.isVector3&&tr.at.I?W.fx.emit(tr.kind,tr.at.I.g,tr.o.off||[0,height(tr.at)*.6,0],o):W.fx.emit(tr.kind,null,[at.x,at.y+(tr.o.dy||0),at.z],o);if(tr.t1==null||tr.t1===tr.t0)tr.e.done=1}
    else if(tr.ty==="fx"&&tr.e&&t>=t1&&tr.e.on&&tr.t1!==tr.t0){tr.e.on=false;tr.e.done=1}
    else if(tr.ty==="stream"){if(t<t1){const a=W.hand(tr.A,TV),b=tr.B?mid(tr.B):a.clone().add(V().set(2,0,0));if(!tr.e)tr.e=W.fx.emit(tr.kind,null,[a.x,a.y,a.z],Object.assign({to:b.clone(),t0},tr.o));tr.e.off=[a.x,a.y,a.z];tr.e.to.copy(b);if(tr.o.miss){tr.e.to.x+=Math.sin(t*7)*1.8;tr.e.to.y+=Math.sin(t*5.3)*1}}else if(tr.e&&tr.e.on){tr.e.on=false;tr.e.done=1}}
    else if(tr.ty==="pow"&&!tr.done){tr.done=1;const at=tr.at&&tr.at.isVector3?tr.at:tr.at?top(tr.at):null;if(at)W.pow(tr.w,at,t0,tr.o)}
    else if(tr.ty==="say"&&!tr.done){tr.done=1;W.say(tr.s,()=>top(tr.A),t0,t1-t0)}
    else if(tr.ty==="fn"&&!tr.done){tr.done=1;try{tr.f(t0)}catch(e){if(typeof window!=="undefined"&&window.FZ_D3)console.warn("DIR3 fn:",e.message)}}}
   for(;ri<ropes.length;ri++)ropes[ri].visible=false}
  const mid=X=>{const p=pos(X);p.y+=Math.min(1.6,height(X)*.6);return p},top=X=>{const p=pos(X);p.y+=height(X)+.2;if(X.I&&X.I.g)p.y+=X.I.g.position.y-X.I.base.y;return p};
  // what the camera must keep in the shot: whoever a running block is about
  function shotPts(P,t){const seen=new Set();for(const tr of TR){if(tr.blk.T0==null||!tr.A||tr.A.hero||seen.has(tr.A))continue;const t0=abs(tr,tr.t0),t1=abs(tr,tr.t1!=null?tr.t1:tr.t0)+1.2;if(t<t0-.4||t>t1)continue;const A=tr.A;if(!A.I||!A.I.g.visible)continue;
    const p=pos(A,V());if(p.x<-8.5||p.x>11.5)continue;seen.add(A);const b=box(A,p);P.push(V().set(p.x-b.hw,0,p.z),V().set(p.x+b.hw,Math.min(6,p.y+b.h+(A.I.g.position.y-A.I.base.y)),p.z))}return P}
  // the verdict: helpers cheer when it worked, panic when it did not
  function result(ok,t){const blk={T0:t,len:0,on:1,id:blocks.length};blocks.push(blk);
   actors.forEach((A,i)=>{if(A.hero||!A.own||!A.I.g.visible)return;if(isP(A))add(blk,{ty:"mood",A,m:ok?["cheer","clap","dance","laugh"][i%4]:["panic","shocked","cry","angry"][i%4],t0:.1+i*.08,t1:9});else if(isA(A))add(blk,{ty:"mood",A,m:ok?"idle":"run",t0:.1,t1:9})})}
  Object.assign(D,{compile,start,pre,post,shotPts,result,ref,summon,pos,box,get tracks(){return TR},clear(){TR=[];ORDn=-1;blocks.length=0}});
  W.ref=ref;W.focusA=()=>{const F=W.focus();return F?byI(F):null};
  W.hero&&mk(null,{hero:true,name:"hero",fam:"person",k:"man"});
  W.objs().forEach(I=>mk(I,{}));
  return D}
 function vocab(){const v=new Set();for(const k in VERB)v.add(VERB[k].name);return[...v]}
 return{verb,cast,VERB,CAST,castOf,verbOf,parse,check,text,Director,vocab,norm}})();
if(typeof module!=="undefined")module.exports=DIR3;
