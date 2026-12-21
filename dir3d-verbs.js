"use strict";
/* ===== DIR3 verbs + cast: what anybody in a scene can DO, and what can be summoned into it =====
   A verb is a recipe: run(c) schedules primitives on c (see dir3d.js) starting at c.t and returns when it ends.
   c.A = who does it (the hero unless the beat names somebody), c.B = to whom (an actor, summoned on the spot if needed).
   c.good = the plan works; c.arg("fail") = this very beat is the one that goes wrong (a comedy beat). */
(()=>{const {verb,cast}=DIR3;
 const isP=A=>!!A&&(A.hero||A.fam==="person"),isAn=A=>!!A&&A.fam==="animal",isVeh=A=>!!A&&(A.fam==="vehicle"||A.gait==="drive"),isFl=A=>!!A&&A.gait==="fly",mob=A=>!!A&&(isP(A)||isAn(A)||isVeh(A)||isFl(A));
 const hand=c=>c.A;   // the one doing it
 // walk up to B (people and animals walk, vehicles drive, things slide); returns when there
 const near=(c,gap,o)=>c.B&&mob(c.A)&&c.A!==c.B?c.go(c.A,c.B,Object.assign({t:c.t,gap:gap==null?.45:gap},o||{})):c.t;
 // the pose a person/animal takes for a job; animals and machines have their own body language
 const body=(c,X,m,t,d)=>{if(!X)return t+d;if(isP(X))return c.mood(X,m,t,d);if(isAn(X))return c.mood(X,/^(hit|kick|smash|scare|shout|pull|push)$/.test(m)?"angry":/^(eat|give)$/.test(m)?"eat":"idle",t,d);
  c.xf(X,{wob:.05},t,d);return t+d};
 const word=(c,w,X,t,o)=>{if(w)c.pow(w,X||c.B||c.A,t,o)};
 const F=c=>c.B||c.W.focusA();
 // the problem object takes a hit for the better (or the worse): its fire/leak shrinks (grows), anybody else changes state for real
 const calm=(c,X,t)=>c.at(t,T0=>c.W.calm(X,T0));
 const worse=(c,X,t)=>c.at(t,T0=>c.W.worse(X,T0));
 const fails=c=>!!c.arg("fail");
 const W2=(a,b)=>a+"|"+b;

 /* ===================== GLOBAL (no subject) ===================== */
 verb("summon bring spawn call_in",{global:1,noEnter:1,raw:1,d:1.6,run(c){const k=c.b.to;if(!k)return c.t;const A=c.summon(k,{name:c.arg("as"),c:c.arg("c"),s:c.arg("s")});if(!A)return c.t;A.in=1;
  const at=c.arg("at")?c.W.ref(c.arg("at")):null;const e=c.enter(A,c.t,{how:c.arg("how"),side:c.arg("from"),to:at});c.cam(A,c.t,e+1);return e}});
 verb("wait pause",{global:1,d:.6,run:c=>c.t+c.d});
 verb("cam look_at shot",{global:1,d:1.5,run(c){const X=c.B||c.W.focusA();c.cam(X,c.t,c.t+c.d);return c.t+.05}});
 verb("fx effect",{global:1,d:1.4,run(c){const X=c.B||c.W.focusA(),k=String(c.arg("kind","sparkle"));c.fx(k,X,c.t,c.d,{s:+c.arg("s",1),anc:!/^(burst|spark1|shock|debris|puff1|wave1|splash1|zap1|sparkle|fling|fireworks)$/.test(k)});return c.t+.2}});
 verb("pop word",{global:1,d:.5,run(c){word(c,c.txt||"!",c.B||c.W.focusA(),c.t,{bg:"#ffe14d"});return c.t+c.d}});
 verb("say tell speak",{global:1,d:1.6,run(c){const X=c.B||c.A;if(!X||!c.txt)return c.t;c.say(X,c.txt,c.t,c.d);if(isP(X)&&!X.hero)c.mood(X,"point",c.t,Math.min(1,c.d));return c.t+c.d*.8}});
 verb("boom kaboom",{global:1,d:.8,run(c){const X=c.B||c.W.focusA();c.boom(X,c.t,1);word(c,"بوووم!",X,c.t,{big:1,bg:"#ff8a2a",col:"#fff"});return c.t+c.d}});

 /* ===================== GETTING AROUND ===================== */
 verb("go walk move goto approach come",{d:1.5,run(c){if(c.arg("x")!=null)return c.go(c.A,c.V().set(+c.arg("x"),0,+c.arg("z",1)),{t:c.t,gait:"walk"});return c.B?near(c,.5):c.go(c.A,c.W.focusA(),{t:c.t})}});
 verb("run rush dash sprint",{d:1.6,run(c){if(c.B)return near(c,.5,{gait:"run"});const p=c.pos(c.A),a=c.V().set(p.x+2.4,0,Math.min(3.6,p.z+1.2)),b=c.V().set(p.x-1.6,0,p.z+.4);let t=c.go(c.A,a,{t:c.t,gait:"run"});t=c.go(c.A,b,{t,gait:"run"});return c.go(c.A,p,{t,gait:"run"})}});
 verb("drive",{d:1.8,run(c){return c.B?near(c,.6,{gait:"drive"}):c.go(c.A,c.V().copy(c.pos(c.A)).setX(c.pos(c.A).x+3),{t:c.t,gait:"drive"})}});
 verb("fly soar hover",{d:2,run(c){const A=c.A;if(c.B){const p=c.top(c.B);p.y+=isFl(A)?1.4:.6;return c.go(A,p,{t:c.t,gait:"fly",arc:1.2})}
  const p=c.pos(A),up=c.V().set(p.x+.6,Math.max(1.6,(A.fly||0)+1.2),p.z);let t=c.go(A,up,{t:c.t,gait:"fly",arc:.6,dur:c.d*.5});if(isP(A)){c.mood(A,"cheer",c.t,c.d);c.fx("sparkle",A,c.t,.1,{s:.8})}
  return isFl(A)?t:c.go(A,p,{t,gait:"fly",arc:.4,dur:c.d*.5})}});
 verb("hop jump leap bounce",{d:1.1,run(c){if(c.B){const p=c.top(c.B);return c.go(c.A,p,{t:c.t,gait:"hop",arc:1.2,direct:1,dur:c.d})}
  c.xf(c.A,{y:.9,env:"pulse"},c.t,c.d*.45);c.xf(c.A,{y:.6,env:"pulse"},c.t+c.d*.5,c.d*.4);c.fx("puff1",c.pos(c.A).setY(.15),c.t+c.d*.45,0,{col:c.W.sand,s:.5});return body(c,c.A,"hop",c.t,c.d)}});
 verb("climb mount_up",{d:1.8,need:"to",run(c){let t=near(c,.15);const p=c.top(c.B);c.mood(c.A,"climb",t,.8);t=c.go(c.A,p,{t,gait:"hop",arc:.5,direct:1,dur:.8});c.rest(c.A,isP(c.A)?"cheer":"idle",t);word(c,"فوق!",c.A,t);return t+.4}});
 verb("sit sit_on",{d:1,run(c){const A=c.A;if(!c.B){c.rest(A,isAn(A)?"sit":"sit",c.t);return c.t+.6}let t=near(c,.1);const p=c.top(c.B);p.y=Math.min(p.y,1.4);t=c.go(A,p,{t,gait:"hop",arc:.35,direct:1,dur:.5});c.rest(A,"sit",t);return t+.4}});
 verb("stand get_up rise",{d:.7,run(c){c.rest(c.A,isAn(c.A)?"idle":"stand",c.t);const p=c.pos(c.A);if(p.y>.2)return c.go(c.A,p.setY(0).setX(p.x+.9),{t:c.t,gait:"hop",arc:.3,direct:1,dur:.5});return c.t+c.d}});
 verb("sleep lie nap",{d:1.2,run(c){c.rest(c.A,"sleep",c.t);return c.t+c.d}});
 verb("wake",{d:.8,run(c){const X=c.B||c.A;if(c.B&&c.A!==c.B){near(c,.4);c.mood(c.A,"shout",c.t+.5,.6)}c.rest(X,isAn(X)?"idle":"stand",c.t+.6);c.xf(X,{y:.5,env:"pulse"},c.t+.6,.35);word(c,"صح النوم!",X,c.t+.6);return c.t+1.1}});
 verb("arrive enter appear_in",{d:1.6,noEnter:1,run(c){const A=c.A;if(A.sum&&!A.in){A.in=1;const e=c.enter(A,c.t,{to:c.B});c.cam(A,c.t,e+1);return e}if(A.sum&&!c.B)return c.t;return c.go(A,c.B||c.W.focusA(),{t:c.t})}});
 verb("leave exit go_away",{d:1.6,run(c){return c.exit(c.A,c.t,{side:c.arg("from")})}});
 verb("flee escape run_away",{d:1.6,run(c){const A=c.A,from=c.B?c.pos(c.B):c.W.focusP(),p=c.pos(A),dx=p.x-from.x||(p.x>2?1:-1),dz=p.z-from.z,L=Math.hypot(dx,dz)||1;
  const to=c.V().set(Math.max(-7,Math.min(10.5,p.x+dx/L*3.4)),0,Math.max(-2.8,Math.min(3.6,p.z+dz/L*2)));if(isP(A))c.mood(A,"panic",c.t,.35);return c.go(A,to,{t:c.t+.3,gait:"run"})}});
 verb("chase pursue follow hunt",{d:2.2,need:"to",run(c){const A=c.A,B=c.B,p=c.pos(B),side=p.x>2?-1:1;
  if(mob(B)&&!B.hero){c.mood(B,"panic",c.t,.3);const a=c.V().set(p.x+side*2.2,0,Math.min(3.4,p.z+1.2)),b=c.V().set(p.x+side*.8,0,Math.max(-2,p.z-1.4));let t=c.go(B,a,{t:c.t+.25,gait:"run"});c.go(B,b,{t,gait:"run"})}
  let t=c.go(A,p,{t:c.t,gait:isVeh(A)?"drive":"run",gap:.9});const a2=c.V().set(p.x+side*1.4,0,Math.min(3.4,p.z+.9));t=c.go(A,a2,{t,gait:isVeh(A)?"drive":"run"});if(isAn(A))c.mood(A,"angry",t,.6);return t+.3}});
 verb("circle orbit around",{d:2.4,run(c){const X=c.B||c.W.focusA(),q=c.box(X),r=Math.max(q.hw,q.hd)+1.1,ce=c.pos(X);let t=c.t;for(let i=1;i<=6;i++){const a=i/6*Math.PI*2;t=c.go(c.A,c.V().set(ce.x+Math.sin(a)*r,isFl(c.A)?(c.A.fly||1.6):0,ce.z+Math.cos(a)*r*.8),{t,gait:isFl(c.A)?"fly":isVeh(c.A)?"drive":"run",direct:1,dur:c.d/6,arc:0})}return t}});
 verb("return go_back",{d:1.4,run(c){return c.go(c.A,c.A.home||c.V().set(-4.3,0,1.7),{t:c.t})}});
 verb("teleport warp",{d:.6,run(c){const to=c.B?c.spot(c.A,c.B,.4):c.W.focusP().add(c.V().set(-1.8,0,1.5));c.fx("sparkle",c.A,c.t,0,{s:1});return c.go(c.A,to,{t:c.t,gait:"teleport",dur:c.d})}});
 verb("crawl sneak",{d:1.6,run(c){return c.B?near(c,.5,{gait:"crawl"}):c.go(c.A,c.pos(c.A).add(c.V().set(1.4,0,0)),{t:c.t,gait:"crawl"})}});
 verb("ride board mount",{d:1.6,need:"to",run(c){const A=c.A,B=c.B;let t=near(c,.1);const p=c.top(B);t=c.go(A,p,{t,gait:"hop",arc:.4,direct:1,dur:.55});c.rest(A,"sit",t);
  c.follow(A,B,c.V(),t,t+30,{ride:1});if(mob(B)){const q=c.pos(B);const e=c.go(B,c.V().set(q.x+2.2,0,Math.min(3.4,q.z+.8)),{t:t+.2,gait:isVeh(B)?"drive":"run"});word(c,"يلا!",A,t+.2);return e}return t+.4}});

 /* ===================== BODY LANGUAGE (any person / animal) ===================== */
 const MOODS={cry:"cry",laugh:"laugh",dance:"dance",cheer:"cheer",clap:"clap",wave:"wave",point:"point",angry:"angry",panic:"panic",shocked:"shocked",faint:"faint",pray:"pray",shout:"shout",sing:"sing",phone:"phone",film:"film",cough:"cough",shiver:"shiver",sweat:"sweat",hide:"hide",scared:"panic",think:"point"};
 const MW={dance:"يا سلام!",cheer:"هييه!",clap:"برافو!",laugh:"هههه!",cry:"واااع!",panic:"يا ويلي!",shocked:"وش ذا؟!",angry:"خخخ!",pray:"يا رب!",shout:"يا ناس!",sing:"🎵 لا لا!",faint:"آآه…"};
 Object.keys(MOODS).forEach(k=>verb(k+(k==="cheer"?" celebrate yay":k==="angry"?" rage mad":k==="faint"?" pass_out swoon":k==="shout"?" yell scream":k==="phone"?" call_phone":""),{d:1.4,run(c){const A=c.A,m=MOODS[k];if(c.B)c.face(A,c.B,c.t);
  body(c,A,m,c.t,c.d);if(m==="faint"||m==="hide")c.rest(A,m==="faint"?"faint":"hide",c.t+c.d);
  if(m==="dance"){c.fx("notes",A,c.t,c.d,{anc:1,off:[.3,2.4,0]});c.xf(A,{y:.25,env:"pulse"},c.t+c.d*.3,.3)}
  if(m==="cheer"||m==="clap")c.fx("confetti",c.pos(A).setY(2.4),c.t,Math.min(1.2,c.d),{s:.45});
  if(m==="shout"||m==="sing"||m==="pray")for(let q=0;q<3;q++)c.fx("wave1",c.mid(A).setY(2),c.t+c.d*(.2+q*.25),0,{col:m==="pray"?0xffe14d:m==="sing"?0xff8ad8:0x7ff0ff,s:.45+q*.2});
  if(m==="angry"&&isAn(A))c.fx("bark",A,c.t,c.d,{anc:1});
  if(c.txt)c.say(A,c.txt,c.t,c.d);else word(c,MW[m],A,c.t+.1,{bg:m==="cry"||m==="faint"?"#bfe8ff":"#ffe14d",col:"#0a1a3a"});return c.t+c.d}}));
 verb("look watch see face",{d:.8,run(c){if(c.B)c.face(c.A,c.B,c.t);if(isP(c.A))c.mood(c.A,"point",c.t,c.d);return c.t+c.d}});
 verb("idle stay",{d:.5,run:c=>c.t+c.d});
 verb("hug embrace",{d:1.4,need:"to",run(c){let t=near(c,.05);c.mood(c.A,"cheer",t,c.d);if(isP(c.B))c.mood(c.B,"laugh",t,c.d);c.fx("sparkle",c.mid(c.B),t,0,{s:.9,cols:[0xff8ad8,0xffffff,0xff4b9b]});word(c,"حبيبي!",c.B,t);return t+c.d}});
 verb("scare frighten spook",{d:1.4,run(c){const X=c.B||c.W.focusA();let t=near(c,1.2);body(c,c.A,"scare",t,.8);word(c,"بخ!",c.A,t+.2,{bg:"#ff8a2a",col:"#fff"});c.shake(.4,t+.25);
  if(mob(X)&&!X.hero){c.mood(X,isAn(X)?"run":"panic",t+.3,.4);c.xf(X,{y:.7,env:"pulse"},t+.3,.35);const p=c.pos(X),q=c.pos(c.A),dx=p.x-q.x||1;return c.go(X,c.V().set(Math.max(-7,Math.min(10.5,p.x+Math.sign(dx)*3)),0,p.z),{t:t+.65,gait:"run"})}
  worse(c,X,t+.3);return t+1}});
 verb("calm comfort soothe",{d:1.2,need:"to",run(c){let t=near(c,.3);c.mood(c.A,"give",t,.8);c.rest(c.B,isAn(c.B)?"idle":"laugh",t+.6);c.fx("sparkle",c.mid(c.B),t+.6,0,{s:.7,cols:[0x7ff0ff,0xffffff]});word(c,"اهدأ!",c.A,t);return t+c.d}});

 /* ===================== HANDS ON (the subject works on the target) ===================== */
 // generic job: walk up, take the pose, beats of effect on the target, then its new state
 function job(names,o){verb(names,{d:o.d||1.5,need:o.need===false?null:"to",run(c){const X=c.B||F(c);if(!X)return c.t;let t=c.B?near(c,o.gap):c.go(c.A,X,{t:c.t,gap:o.gap});
   if(isVeh(c.A)&&o.veh)return o.veh(c,X,t);
   const n=o.n||2;body(c,c.A,o.pose,t,c.d);for(let q=0;q<n;q++){const tt=t+c.d*(.22+.62*q/Math.max(1,n-1)),last=q===n-1;o.fx&&o.fx(c,X,tt,last)}
   if(o.w)word(c,Array.isArray(o.w)?o.w[c.t*7%o.w.length|0]:o.w,X,t+.15);
   const end=t+c.d;if(o.after)o.after(c,X,end,fails(c));return end}})}
 const hitFx=(col,big)=>(c,X,t,last)=>{c.fx("spark1",c.mid(X),t,0,{col:col||0xfff3a0,s:.55+(last?.3:0)});c.fx("shock",c.mid(X).setY(Math.max(0,c.mid(X).y-.3)),t,0,{col:0xffffff,s:.35});c.xf(X,{sq:1},t,.45);c.shake(big?.5:.25,t)};
 job("hit punch smack strike beat slap bonk bite",{pose:"hit",n:2,w:["طااخ!","كفّ!","بوكس!"],fx:hitFx(),after:(c,X,t)=>{if(isP(X)&&!X.hero){c.mood(X,"shocked",t-.3,.6)}else if(isAn(X))c.mood(X,"angry",t-.3,.8)}});
 job("smash break destroy wreck crush",{pose:"hit",n:3,w:["تكسّر!","كراش!"],fx:hitFx(0xffffff,1),after:(c,X,t)=>{c.fx("debris",c.mid(X),t-.2,0,{col:0x8a8a96,s:.9});if(X!==c.W.focusA())c.state(X,"broken",t-.2);else worse(c,X,t-.2)}});
 job("hammer nail knock",{pose:"hammer",n:4,w:"دق دق!",fx:hitFx(0xfff3a0)});
 job("fix repair mend solve patch install",{pose:"hammer",n:3,w:["صلّحناها!","تك تك!"],fx:(c,X,t,last)=>{c.fx("spark1",c.mid(X),t,0,{col:0xfff3a0,s:.5});if(last)c.fx("sparkle",c.mid(X),t,0,{s:1.2,cols:[0x3ddc84,0xffffff,0xffe14d]})},
  after:(c,X,t,bad)=>{if(bad){c.fx("zap1",c.mid(X),t-.1,0,{s:1});word(c,"خربت زيادة!",X,t,{bg:"#ff4b5c",col:"#fff"});worse(c,X,t)}else calm(c,X,t-.1)}});
 job("cut saw chop slice",{pose:"cut",n:4,w:"قص قص!",fx:hitFx(0xffffff)});
 job("dig shovel bury",{pose:"dig",n:3,w:"حفر حفر!",fx:(c,X,t)=>c.fx("puff1",c.pos(c.A).setY(.2),t,0,{col:c.W.sand,s:.7})});
 job("sweep",{pose:"sweep",n:3,w:"كنس كنس!",fx:(c,X,t)=>c.fx("puff1",c.pos(c.A).setY(.2),t,0,{col:c.W.sand,s:.7}),after:(c,X,t)=>calm(c,X,t)});
 job("wash clean scrub rinse wipe dry mop",{pose:"wipe",n:3,w:["نظيف!","بلبلة!"],fx:(c,X,t)=>c.fx("splash1",c.mid(X),t,0,{col:0xbfe8ff,s:.5}),after:(c,X,t)=>{c.fx("bubbles",X,t-c.d*.8,c.d*.8,{anc:1});calm(c,X,t)}});
 job("tie bind knot tape glue stick wrap",{pose:"tie",n:2,w:["اربط!","زززق!"],fx:(c,X,t)=>c.fx("wave1",c.mid(X),t,0,{col:0xffffff,s:.45}),after:(c,X,t,bad)=>{if(!bad)calm(c,X,t)}});
 job("stir mix",{pose:"stir",n:3,w:"خلطة!",fx:(c,X,t)=>c.fx("bubbles",c.mid(X),t,.4,{s:.5})});
 job("squeeze press",{pose:"squeeze",n:2,w:"اعصر!",fx:(c,X,t)=>c.xf(X,{sq:1},t,.4)});
 job("open unlock",{pose:"pull",n:1,w:"انفتحت!",fx:()=>{},after:(c,X,t)=>c.state(X,"open",t-.3)});
 job("close shut lock",{pose:"push",n:1,w:"سكّرناها!",fx:()=>{},after:(c,X,t)=>c.state(X,"idle",t-.3)});
 job("switch turn_on light",{pose:"press",n:1,w:"نوّرت!",fx:(c,X,t)=>c.fx("sparkle",c.mid(X),t,0,{s:.9,cols:[0xfff3a0,0xffffff]}),after:(c,X,t)=>{c.state(X,"on",t-.3);c.at(t-.3,T0=>c.W.flash(.4,T0))}});
 job("unplug turn_off",{pose:"press",n:1,w:"فصلنا!",fx:(c,X,t)=>c.fx("zap1",c.mid(X),t,0,{s:.8}),after:(c,X,t)=>{if(X===c.W.focusA())calm(c,X,t-.3);else c.state(X,"off",t-.3)}});
 job("give feed offer hand",{pose:"give",n:1,gap:.3,w:"تفضّل!",fx:(c,X,t)=>c.fx("sparkle",c.mid(X),t,0,{s:.6}),after:(c,X,t)=>{if(isP(X)&&!X.hero)c.mood(X,"laugh",t-.2,1);if(isAn(X))c.mood(X,"eat",t-.2,1.2)}});
 job("paint color",{pose:"spray",n:3,w:"دهان!",fx:(c,X,t)=>c.fx("splash1",c.mid(X),t,0,{col:0xff4b9b,s:.5})});
 job("heat warm",{pose:"give",n:2,w:"سخّنّاها!",fx:(c,X,t)=>c.fx("heat",c.mid(X),t,.6,{s:.8})});
 job("hold grab catch pin",{pose:"push",n:1,w:"امسك!",fx:(c,X,t)=>c.xf(X,{wob:.04},t,.6),after:(c,X,t)=>calm(c,X,t)});
 job("plug insert block seal",{pose:"push",n:1,w:"سدّيناها!",fx:(c,X,t)=>c.fx("wave1",c.mid(X),t,0,{col:0xffffff,s:.45}),after:(c,X,t,bad)=>{if(!bad)calm(c,X,t)}});
 job("hang hook",{pose:"lift",n:1,w:"علّقناها!",fx:()=>{}});
 job("kick boot stomp",{pose:"kick",n:1,gap:.2,w:["شوووت!","رفسة!"],fx:hitFx(),after:(c,X,t)=>{const p=c.pos(X),q=c.pos(c.A),dx=p.x-q.x,dz=p.z-q.z,L=Math.hypot(dx,dz)||1;
  if(!X.hero&&c.box(X).h<1.6&&X!==c.W.focusA())c.go(X,c.V().set(Math.max(-7,Math.min(10,p.x+dx/L*2.4)),0,Math.max(-2.6,Math.min(3.6,p.z+dz/L*1.2))),{t:t-c.d*.6,gait:"slide",arc:1.2,direct:1,dur:.7});else c.xf(X,{wob:.08},t-c.d*.6,.5)}});
 // pushing: both move the same way (the subject walks the target along)
 verb("push shove nudge",{d:1.6,need:"to",run(c){const A=c.A,X=c.B;let t=near(c,.05);const p=c.pos(X),q=c.pos(A),dx=p.x-q.x,dz=p.z-q.z,L=Math.hypot(dx,dz)||1,dist=fails(c)?.35:+c.arg("dist",1.8);
  const to=c.V().set(Math.max(-7,Math.min(10.5,p.x+dx/L*dist)),0,Math.max(-2.8,Math.min(3.6,p.z+dz/L*dist)));body(c,A,"push",t,c.d);word(c,"دفّة!",A,t+.1,{bg:"#7ff0ff"});
  if(!X.hero){c.go(X,to,{t:t+.2,gait:"slide",direct:1,dur:c.d*.8});c.go(A,c.V().set(q.x+dx/L*dist,0,q.z+dz/L*dist),{t:t+.2,gait:"walk",direct:1,dur:c.d*.8})}
  if(isVeh(A))c.fx("puff1",c.pos(A).setY(.2),t+.2,0,{col:c.W.sand,s:.6});return t+c.d}});
 // pulling / towing: a rope from the subject to the target, the subject backs off and the target comes along
 verb("pull tow drag yank haul",{d:2,need:"to",run(c){const A=c.A,X=c.B;let t=near(c,1.1);const p=c.pos(X),q=c.pos(A),dx=q.x-p.x||-1,dz=q.z-p.z,L=Math.hypot(dx,dz)||1,dist=fails(c)?.4:+c.arg("dist",2.2);
  c.rope(A,X,t,t+c.d+.2);body(c,A,"pull",t,c.d);word(c,isVeh(A)?"يلا يا ونش!":"هيييلا!",A,t+.1,{bg:"#7ff0ff"});
  const back=c.V().set(q.x+dx/L*dist,0,q.z+dz/L*dist);c.go(A,back,{t:t+.15,gait:isVeh(A)?"drive":"walk",direct:1,dur:c.d*.85});
  if(!X.hero){if(X===c.W.focusA()&&X.k&&/stuck/.test(X.I.st||""))c.at(t+.2,T0=>c.W.unstick(X,T0));c.go(X,c.V().set(p.x+dx/L*dist,0,p.z+dz/L*dist),{t:t+.35,gait:"slide",direct:1,dur:c.d*.8});c.fx("puff1",c.pos(X).setY(.2),t+.4,0,{col:c.W.sand,s:.8})}
  if(fails(c)){c.at(t+c.d*.7,T0=>c.W.shake(.5,T0));word(c,"انقطع!",A,t+c.d*.7,{bg:"#ff4b5c",col:"#fff"})}return t+c.d}});
 // lift / carry: the target rides above the subject's head (or in a crane's hook) and goes where it goes
 verb("lift raise pick_up carry remove take",{d:2.2,need:"to",run(c){const A=c.A,X=c.B;if(X.hero)return c.t;
  // a flyer (helicopter, UFO, drone, genie) comes down over the thing, a beam / cable grabs it, and it hangs underneath on the way up
  if(A.fly&&A!==X){const q=c.pos(X),hX=c.box(X).h,big=c.box(X).hw>1.1;let t=c.go(A,c.V().set(q.x,hX+.55,q.z),{t:c.t,gait:"fly",direct:1,land:1,dur:1.1});
   if(A.cast==="ufo")c.stream("stream",A,X,t,t+c.d+.4,{col:0x7ff0ff,s:big?1.6:1.1});else c.rope(A,X,t,t+.35+c.d);c.fx("sparkle",X,t,.3,{s:big?1.4:.9});word(c,A.cast==="ufo"?"بيييوو!":"هوووب!",A,t+.1,{bg:"#7ff0ff"});
   if(X.I&&/^(stuck|fallen|flat|flooded)$/.test(X.I.st)&&!fails(c))c.state(X,"idle",t+.35);c.fx("puff1",c.pos(X).setY(.2),t+.35,0,{col:c.W.sand,s:1.1});
   c.follow(X,A,c.V().set(0,-(hX+.4),0),t+.35,t+.35+c.d,{drop:1,m:isP(X)?"panic":null,keepRot:1});c.xf(X,{wob:.06},t+.35,c.d);
   const up=c.V().set(Math.max(-7,Math.min(10.5,q.x+(q.x>c.W.focusP().x?2.2:-2.2))),hX+2.6,Math.min(2.6,q.z+.4)),e=c.go(A,up,{t:t+.4,gait:"fly",direct:1,land:1,dur:c.d*.8});
   if(fails(c)){c.at(e-.4,T0=>c.W.shake(.6,T0));word(c,"طااح!",X,e-.4,{bg:"#ff4b5c",col:"#fff"})}
   if(X===c.W.focusA()&&!fails(c))calm(c,X,e);return t+.35+c.d}let t=near(c,.1);const h=c.height(A),big=c.box(X).h>1.2;
  body(c,A,"lift",t,.6);c.xf(X,{wob:.04},t,.4);const off=c.V().set(0,isVeh(A)?h+.2:h+.15,0);c.follow(X,A,off,t+.45,t+.45+c.d,{drop:1,m:isP(X)?"panic":null});
  word(c,"هوووب!",A,t+.3,{bg:"#7ff0ff"});if(isP(A))c.mood(A,"carry",t+.45,c.d);const p=c.pos(A),from=c.W.focusP(),dx=p.x-from.x||1,away=c.V().set(Math.max(-7,Math.min(10.5,p.x+Math.sign(dx)*2.6)),0,Math.min(3.4,p.z+.8));
  const e=c.go(A,away,{t:t+.5,gait:isVeh(A)?"drive":"walk",dur:c.d*.8});if(fails(c)){c.at(e-.3,T0=>c.W.shake(.6,T0));word(c,"طااح!",X,e-.3,{bg:"#ff4b5c",col:"#fff"})}
  if(X===c.W.focusA()&&!fails(c))calm(c,X,e);return t+.45+c.d}});
 verb("throw toss hurl fling shoot launch",{d:1.4,need:"to",run(c){const A=c.A,X=c.B;if(X.hero||X===c.W.focusA()&&c.box(X).h>1.4)return c.t;let t=near(c,.1);const tgt=c.arg("at")?c.W.ref(c.arg("at")):(X===c.W.focusA()?null:c.W.focusA());
  body(c,A,"windup",t,.3);body(c,A,"throw",t+.3,.5);c.follow(X,A,c.V().set(0,c.height(A)+.1,0),t,t+.32);const to=tgt?c.spot(X,tgt,.1):c.pos(A).add(c.V().set(3.5,0,.6));
  const e=c.go(X,to,{t:t+.32,gait:"fly",arc:2.2,direct:1,dur:.75});c.xf(X,{spin:9},t+.32,.75);c.fx("burst",to,e,0,{col:0xffffff,s:.5});c.shake(.4,e);word(c,"خذها!",to,e);if(tgt&&!fails(c))calm(c,tgt,e);return e+.2}});
 verb("put place set drop",{d:1.4,need:"to",run(c){const A=c.A,X=c.B,on=c.arg("on")?c.W.ref(c.arg("on")):c.W.focusA();if(X.hero||X===on)return c.t;let t=near(c,.1);c.follow(X,A,c.V().set(0,c.height(A)*.55,.35),t,t+.1);
  t=c.go(A,on,{t:t+.1,gap:.35});body(c,A,"put",t,.6);const p=c.top(on);c.go(X,p,{t:t+.2,gait:"hop",arc:.4,direct:1,dur:.45});word(c,"حطّيناها!",X,t+.5);return t+.8}});
 verb("cover blanket smother",{d:1.6,need:"to",run(c){const X=c.B;let t=near(c,.2);const B=c.summon(c.arg("with","blanket"),{});if(!B)return t;B.in=1;c.show(B,t);const p=c.top(X);
  c.at(t,()=>{});c.go(B,p.clone().setY(p.y+2.2),{t,gait:"teleport",dur:.05});c.go(B,c.V().set(p.x,Math.max(0,p.y-.3),p.z),{t:t+.1,gait:"fly",arc:.2,direct:1,dur:.6});body(c,c.A,"put",t,.8);word(c,"غطّيناها!",X,t+.6);if(!fails(c))calm(c,X,t+.7);return t+1}});
 verb("eat devour swallow gobble drink",{d:1.6,need:"to",run(c){const A=c.A,X=c.B;if(X.hero)return c.t;let t=near(c,.05);body(c,A,"eat",t,c.d);word(c,"همّ همّ!",A,t+.2);
  c.xf(X,{vanish:1},t+.2,c.d*.8);c.fx("puff1",c.mid(X),t+c.d*.8,0,{col:0xffffff,s:.5});c.hide(X,t+c.d);if(X===c.W.focusA())calm(c,X,t+c.d);return t+c.d}});
 // jets: a stream from the subject (its hand, or a truck's / helicopter's nozzle) onto the target
 function jet(names,o){verb(names,{d:o.d||2,run(c){const A=c.A,X=c.B||F(c);if(!X)return c.t;let t=c.t;
   if(A!==X&&mob(A)){const pa=c.pos(A),px=c.pos(X),d=Math.hypot(pa.x-px.x,pa.z-px.z),big=isVeh(A)||isFl(A),edge=d-c.box(A).hw-c.box(X).hw;if(edge>3||d<1.6)t=c.go(A,X,{t,gap:big?1.4:1.6})}
   if(isFl(A)){const p=c.top(X);p.y+=1.6;t=c.go(A,p,{t,gait:"fly",arc:.3,dur:.6})}
   c.face(A,X,t);body(c,A,o.pose,t,c.d);const bad=fails(c);c.stream(o.kind||"stream",A,X,t,t+c.d,{col:c.arg("col")?(+c.arg("col")||o.col):o.col,miss:bad,s:1});
   word(c,o.w,X,t+.25,{bg:"#bfe8ff",col:"#0a3a6a"});
   if(o.hit)o.hit(c,X,t,bad);if(!bad&&o.calm!==false)calm(c,X,t+c.d*.7);else if(bad)worse(c,X,t+c.d*.7);return t+c.d}})}
 jet("spray extinguish douse hose squirt water",{pose:"spray",col:0x6fc3ff,w:"فشششش!",hit:(c,X,t,bad)=>{if(!bad)for(let q=0;q<3;q++)c.fx("burst",c.mid(X),t+.4+q*.45,0,{col:0xf2f4f8,s:.5})}});
 jet("pour fill dump",{pose:"pour",col:0x6fc3ff,d:1.6,w:"شلّخ!"});
 jet("freeze cool chill",{pose:"spray",col:0xdff6ff,w:"تشششش!",hit:(c,X,t,bad)=>{c.fx("breath",X,t,c.d,{anc:1,s:1.4});if(X!==c.W.focusA())c.state(X,"frozen",t+c.d*.8)}});
 jet("blow fan wind",{pose:"shout",kind:"whirl",w:"فووووو!",hit:(c,X,t)=>{c.xf(X,{wob:.06},t,c.d)}});
 jet("suck vacuum",{pose:"spray",kind:"whirl",w:"شفط!",hit:(c,X,t)=>{c.xf(X,{wob:.05},t,c.d)}});

 /* ===================== THINGS HAPPEN (to the subject itself) ===================== */
 const self=(names,o)=>verb(names,{d:o.d||1.2,run(c){const X=c.A;if(!X||X.hero&&!o.hero)return c.t;return o.run(c,X)}});
 self("explode blow_up burst",{d:1,run(c,X){c.xf(X,{s:1.25,env:"pulse",wob:.08},c.t,.5);c.boom(X,c.t+.5,1);if(X!==c.W.focusA()&&!isP(X)&&!isAn(X))c.state(X,"exploded",c.t+.5);else if(isP(X)){c.rest(X,"faint",c.t+.5);c.fx("stars",X,c.t+.5,2,{anc:1,off:[0,2.3,0]})}word(c,"بوووم!",X,c.t+.5,{big:1,bg:"#ff8a2a",col:"#fff"});return c.t+c.d}});
 self("fall topple collapse tip_over trip",{run(c,X){if(isP(X)){c.mood(X,"oops",c.t,.4);c.rest(X,"faint",c.t+.4);c.fx("stars",X,c.t+.4,1.6,{anc:1,off:[0,1,0]})}else if(isAn(X))c.rest(X,"sleep",c.t+.3);else c.state(X,"fallen",c.t);c.fx("puff1",c.pos(X).setY(.2),c.t+.4,0,{col:c.W.sand,s:.7});c.shake(.3,c.t+.4);word(c,"طاااح!",X,c.t+.3);return c.t+c.d}});
 self("flip overturn",{run(c,X){c.go(X,c.pos(X),{t:c.t,gait:"hop",arc:1.1,direct:1,dur:.6});c.xf(X,{rz:Math.PI},c.t,.6);c.shake(.4,c.t+.6);word(c,"انقلبت!",X,c.t+.6);return c.t+c.d}});
 self("burn catch_fire ignite",{run(c,X){if(isP(X)){c.mood(X,"panic",c.t,c.d);c.fx("smoke",X,c.t,c.d,{anc:1,off:[0,2.2,0],s:.4});return c.t+c.d}c.state(X,"burning",c.t);return c.t+c.d}});
 self("melt",{run(c,X){c.state(X,"melted",c.t);c.fx("heat",X,c.t,c.d,{anc:1});return c.t+c.d}});
 self("freeze_up ice_over",{run(c,X){if(isP(X)||isAn(X))c.rest(X,isP(X)?"shiver":"sleep",c.t);else c.state(X,"frozen",c.t);c.fx("breath",X,c.t,c.d,{anc:1,s:1.3});return c.t+c.d}});
 self("grow enlarge swell",{run(c,X){c.xf(X,{s:+c.arg("s",1.7),hold:1},c.t,c.d*.8);c.fx("sparkle",c.mid(X),c.t,0,{s:1});word(c,"كبرت!",X,c.t+.4);return c.t+c.d}});
 self("shrink tiny",{run(c,X){c.xf(X,{s:+c.arg("s",.45),hold:1},c.t,c.d*.8);c.fx("sparkle",c.mid(X),c.t,0,{s:.8});word(c,"صغرت!",X,c.t+.4);return c.t+c.d}});
 self("vanish disappear poof",{d:.9,run(c,X){c.fx("sparkle",c.mid(X),c.t,0,{s:1.2});c.fx("burst",c.pos(X).setY(.3),c.t,0,{col:0xffffff,s:.6});c.xf(X,{vanish:1},c.t,.4);c.hide(X,c.t+.45);if(X===c.W.focusA())calm(c,X,c.t+.4);word(c,"اختفت!",X,c.t+.2);return c.t+c.d}});
 self("appear show_up",{d:.7,run(c,X){c.show(X,c.t);c.xf(X,{s0:0,env:"pop"},c.t,.5);c.fx("sparkle",c.mid(X),c.t,0,{s:1});return c.t+c.d}});
 self("float levitate",{d:1.8,run(c,X){c.xf(X,{y:+c.arg("h",1.3),hold:1},c.t,c.d*.6);c.fx("sparkle",c.mid(X),c.t,0,{s:.8,cols:[0x7ff0ff,0xffffff]});if(isP(X))c.mood(X,"shocked",c.t,c.d);return c.t+c.d}});
 self("land come_down",{d:.8,run(c,X){const p=c.pos(X);p.y=0;return c.go(X,p,{t:c.t,gait:"fly",arc:0,direct:1,dur:c.d,land:1})}});
 self("spin twirl rotate whirl",{d:1.4,run(c,X){c.xf(X,{spin:+c.arg("speed",9)},c.t,c.d);if(isP(X))c.mood(X,"spin",c.t,c.d);c.fx("whirl",c.mid(X),c.t,c.d,{s:.6});return c.t+c.d}});
 self("shake tremble wobble vibrate",{run(c,X){c.xf(X,{wob:.09},c.t,c.d);if(isP(X))c.mood(X,"shiver",c.t,c.d);return c.t+c.d}});
 self("roll tumble",{d:1.4,run(c,X){const p=c.pos(X);c.xf(X,{rz:-Math.PI*2},c.t,c.d);return c.go(X,c.V().set(p.x+2.4,p.y,p.z+.4),{t:c.t,gait:"slide",direct:1,dur:c.d})}});
 self("crash ram smash_into",{d:1.2,run(c,X){const Y=c.B||c.W.focusA();if(!Y||Y===X)return c.t;const t=c.go(X,Y,{t:c.t,gait:isVeh(X)?"drive":"run",gap:-.2,speed:8});c.boom(Y,t,.8);c.xf(Y,{wob:.09},t,.6);c.shake(.8,t);word(c,"كراش!",Y,t,{big:1,bg:"#ff8a2a",col:"#fff"});if(c.good&&!fails(c))calm(c,Y,t);else worse(c,Y,t);return t+.6}});
 self("smoke_out fume",{run(c,X){c.fx("smoke",X,c.t,c.d*2,{anc:1,s:.6});return c.t+c.d}});
 self("ring beep alarm",{run(c,X){c.state(X,"ringing",c.t);c.xf(X,{wob:.05},c.t,c.d);word(c,"ترررن!",X,c.t);return c.t+c.d}});
 self("heal recover get_well",{run(c,X){c.fx("sparkle",c.mid(X),c.t,0,{s:1,cols:[0x3ddc84,0xffffff]});c.rest(X,isAn(X)?"idle":"stand",c.t+.2);if(!isP(X)&&!isAn(X))calm(c,X,c.t);word(c,"الحمدلله!",X,c.t+.2);return c.t+c.d}});
 // calling somebody: the phone comes out, then whoever was called arrives
 verb("call phone_call dial ring_up",{d:1.2,noEnter:1,run(c){const A=c.A;body(c,A,"phone",c.t,1.1);word(c,"ألو؟!",A,c.t+.1,{bg:"#bfe8ff",col:"#0a3a6a"});
  if(c.B&&c.B.sum&&!c.B.in){c.B.in=1;const e=c.enter(c.B,c.t+1,{});c.cam(c.B,c.t+1,e+1);return e}return c.t+1.2}});

 /* ===================== CAST: what a script (or a player's sentence) can summon ===================== */
 // vehicles and machines face +x. parts: {g:box|cyl|ball|cone, s:[w,h,d], p:[x,y,z], c}
 const B=(s,p,c,g)=>({g:g||"box",s,p,c});
 cast("helicopter heli chopper هليكوبتر هيلوكوبتر مروحيه طياره_هليكوبتر",{k:"custom",gait:"fly",hover:2.2,s:1,parts:[B([2.2,1.2,1.25],[0,.45,0],"#d3262b","ball"),B([.95,.75,1.0],[.72,.65,0],"#9fd8ff","ball"),B([1.9,.24,.24],[-1.75,.95,0],"#d3262b"),B([.3,.65,.1],[-2.55,.95,0],"#f2f2f2"),B([.12,.32,.12],[0,1.55,0],"#1c1c20","cyl"),B([4,.06,.24],[0,1.86,0],"#1c1c20"),B([.24,.06,4],[0,1.86,0],"#1c1c20"),B([2.1,.08,.1],[0,0,.55],"#1c1c20"),B([2.1,.08,.1],[0,0,-.55],"#1c1c20")],spin:[5,6]});
 cast("plane airplane jet طياره طائره طيارة",{k:"custom",gait:"fly",hover:4.2,pass:1,s:1.35,parts:[B([3.4,.72,.72],[0,0,0],"#f2f2f2"),B([.9,.12,4.2],[.2,.3,0],"#2f6fd8"),B([.6,.85,.12],[-1.45,.7,0],"#d3262b"),B([.5,.08,1.6],[-1.4,.4,0],"#2f6fd8"),B([.5,.45,.5],[1.75,.15,0],"#1c1c20","ball")]});
 cast("drone درون درونز",{k:"custom",gait:"fly",hover:1.9,s:.9,parts:[B([.7,.22,.7],[0,.3,0],"#1c1c20"),B([.9,.04,.08],[.35,.5,.35],"#8a8f98"),B([.9,.04,.08],[-.35,.5,-.35],"#8a8f98"),B([.9,.04,.08],[.35,.5,-.35],"#8a8f98"),B([.9,.04,.08],[-.35,.5,.35],"#8a8f98"),B([.2,.2,.2],[.4,.2,0],"#d3262b","ball")],spin:[1,2,3,4]});
 cast("ufo alien spaceship صحن_طائر فضائي كائن_فضائي مركبه_فضائيه",{k:"custom",gait:"fly",hover:2.6,parts:[B([3,.5,3],[0,0,0],"#c0c4cc","ball"),B([1.2,.9,1.2],[0,.25,0],"#7ff0ff","ball"),B([.25,.25,.25],[1.2,.12,0],"#ffe14d","ball"),B([.25,.25,.25],[-1.2,.12,0],"#ff4b9b","ball"),B([.25,.25,.25],[0,.12,1.2],"#3ddc84","ball"),B([.25,.25,.25],[0,.12,-1.2],"#ffe14d","ball")]});
 cast("rocket صاروخ",{k:"custom",gait:"fly",hover:2.5,parts:[B([.7,2.4,.7],[0,0,0],"#f2f2f2","cyl"),B([.7,.9,.7],[0,2.4,0],"#d3262b","cone"),B([.12,.7,.9],[0,0,0],"#d3262b"),B([.9,.7,.12],[0,0,0],"#d3262b")]});
 cast("firetruck fire_truck engine مطافي اطفاء الاطفاء سياره_اطفاء الدفاع_المدني دفاع_مدني الدفاع",{k:"truck",c:"#d3262b",add:[B([2.6,.12,.3],[-.3,2.05,.25],"#c0c4cc"),B([2.6,.12,.3],[-.3,2.05,-.25],"#c0c4cc"),B([.5,.18,.9],[.9,2.0,0],"#2f6fd8")],n:"الدفاع المدني"});
 cast("ambulance اسعاف الاسعاف الهلال_الاحمر",{k:"suv",c:"#f2f2f2",add:[B([.5,.16,.9],[.1,1.75,0],"#d3262b"),B([1.6,.22,.05],[0,.9,.86],"#d3262b"),B([1.6,.22,.05],[0,.9,-.86],"#d3262b")],n:"الإسعاف"});
 cast("towtruck tow_truck ونش الونش سطحه سطحة",{k:"truck",c:"#f5c518",add:[B([.2,1.4,.2],[-.6,1.6,0],"#1c1c20"),B([1.8,.18,.18],[-1.4,2.9,0],"#1c1c20"),B([.08,.9,.08],[-2.2,2.0,0],"#8a8f98")],n:"الونش"});
 cast("crane رافعه كرين",{k:"custom",gait:"drive",parts:[B([3,1,1.6],[0,0,0],"#f5c518"),B([.4,4,.4],[-.6,1,0],"#f08c2a"),B([3.4,.3,.3],[.6,4.8,0],"#f08c2a"),B([.05,1.6,.05],[2,3.2,0],"#1c1c20"),B([.35,.3,.35],[2,2.9,0],"#1c1c20"),B([.7,.7,1.7],[.9,.2,0],"#1c1c20","cyl")]});
 cast("bulldozer dozer شيول جرافه بلدوزر",{k:"custom",gait:"drive",parts:[B([2.2,1,1.6],[0,.35,0],"#f5c518"),B([1.1,.9,1.3],[-.3,1.35,0],"#f5c518"),B([.9,.7,1.1],[-.3,1.4,0],"#9fd8ff"),B([.2,1,2],[1.5,0,0],"#8a8f98"),B([2.6,.5,.4],[0,0,.75],"#1c1c20"),B([2.6,.5,.4],[0,0,-.75],"#1c1c20")]});
 cast("boat ship قارب سفينه طراد",{k:"custom",gait:"drive",parts:[B([3,.6,1.3],[0,0,0],"#f2f2f2"),B([1.2,.7,1],[-.4,.6,0],"#2f6fd8"),B([.1,2,.1],[.3,.6,0],"#7a4a26"),B([.08,1.2,.9],[.4,1.2,0],"#f2f2f2")]});
 cast("robot روبوت انسان_الي",{k:"custom",gait:"walk",parts:[B([.25,.8,.25],[0,0,.18],"#8a8f98"),B([.25,.8,.25],[0,0,-.18],"#8a8f98"),B([.6,.9,.7],[0,.8,0],"#c0c4cc"),B([.45,.45,.45],[0,1.7,0],"#c0c4cc"),B([.08,.1,.1],[.23,1.95,.1],"#1de9ff"),B([.08,.1,.1],[.23,1.95,-.1],"#1de9ff"),B([.18,.7,.18],[0,.95,.48],"#8a8f98"),B([.18,.7,.18],[0,.95,-.48],"#8a8f98"),B([.04,.3,.04],[0,2.15,0],"#d3262b")]});
 cast("genie jinn جني مارد عفريت",{k:"custom",gait:"fly",hover:.6,ent:"pop",parts:[B([.5,1.2,.5],[0,0,0],"#2f6fd8","cone"),B([.9,.9,.8],[0,1.0,0],"#2f6fd8","ball"),B([.6,.6,.6],[0,1.85,0],"#4a8af0","ball"),B([.7,.35,.7],[0,2.3,0],"#f5c518","ball"),B([.1,.1,.1],[.28,1.95,.12],"#ffffff","ball"),B([.1,.1,.1],[.28,1.95,-.12],"#ffffff","ball")]});
 cast("superhero superman hero2 سوبرمان سوبر_مان بطل_خارق باتمان",{k:"man",c:"#2f6fd8",gait:"fly",hover:.01,add:[B([.08,1.3,.9],[-.35,.9,0],"#d3262b")]});
 cast("doctor دكتور طبيب",{k:"man",c:"#f2f2f2"});
 cast("firefighter fireman اطفائي رجل_اطفاء",{k:"worker",c:"#d3262b"});
 cast("lion اسد الاسد",{k:"dog",c:"#d4a531",s:1.5});
 cast("horse حصان خيل الخيل فرس",{k:"goat",c:"#7a4a26",s:1.7});
 cast("cow بقره بقر",{k:"sheep",c:"#f2f2f2",s:1.5});
 cast("hot_air_balloon منطاد",{k:"custom",gait:"fly",hover:2.4,parts:[B([2,2.4,2],[0,1.2,0],"#ff4b9b","ball"),B([.7,.6,.7],[0,0,0],"#7a4a26"),B([.05,1.2,.05],[.3,.5,.3],"#1c1c20"),B([.05,1.2,.05],[-.3,.5,-.3],"#1c1c20")]});
 cast("rain_cloud cloud_rain مطر سحابه_مطر",{k:"cloud",gait:"fly",hover:3.6});
 cast("giant عملاق",{k:"man",s:1.9});
 cast("parachute parachutist skydiver باراشوت مظلي مظليين مظله_هبوط",{k:"man",c:"#3ddc84",gait:"fly",hover:.01,ent:"chute",add:[B([1.9,.5,1.9],[0,2.35,0],"#ff4b9b","ball"),B([.04,1.1,.04],[.7,1.75,.7],"#1c1c20"),B([.04,1.1,.04],[-.7,1.75,-.7],"#1c1c20"),B([.04,1.1,.04],[.7,1.75,-.7],"#1c1c20"),B([.04,1.1,.04],[-.7,1.75,.7],"#1c1c20")]});
 cast("crowd ناس الناس جماعه الجماعه",{k:"man"});
})();
