"use strict";
/* ===== CT: every tool used the way that tool is used =====
   A pump is stood on the floor, its hose goes to the valve and he throws his weight on the handle; a jack goes under the car and is cranked; a spanner
   goes round, a drum is drummed, a lens is looked through, gloves go on hands and shoes on feet. The plain steps of cine3d-film.js know the verb; what
   he does with it depends on what he has in his hand, and that is what is written down here.
     CT.sense(ops, c)      the plan's steps: which of them need one of the machines below (before anybody moves)
     CT.verb(V, op, T)     how a plain step is acted out with THIS item (its pose, what comes out of it)
     CT.make(K)            the machines themselves: K is the film being compiled and the hands of cine3d-rig.js
   Items are known by their icon (icons.js), whatever the player called them. */
const CT=(()=>{
const PI=Math.PI,hyp=Math.hypot,at2=Math.atan2,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const icOf=it=>{if(!it)return"";const i=String(it.icon||it.ic||"");if(i)return i.replace(/^c_/,"");try{return typeof itemIcon==="function"?String(itemIcon(it.label||"")||"").replace(/^c_/,""):""}catch(e){return""}};
const PUMPW=/منفاخ|منافيخ|منفخ|كمبروسر|كمبريسر|مضخ[هة]? ?(?:هوا|كفر|اطار)|(?:tire|tyre|air|bike|wheel) ?(?:inflator|pump|compressor)|inflator|\bpump\b|compressor/i,JACKW=/(?:^|[\s«"])(?:ال|بال|ب)?(?:جاك|رافع[هة])(?=$|[\s»"])|\bjack\b/i;
const isPump=it=>!!it&&(icOf(it)==="pump"||PUMPW.test(it.label||"")),isJack=it=>!!it&&(icOf(it)==="jack"||JACKW.test(it.label||""));
const live=A=>!!A&&(A.per||A.ani),car=A=>!!A&&A.fam==="vehicle",HOLLOW=/^(tire|ball|balloon|pool|tent|raft|mattress|bed|pillow|float|bike|motorbike)$/;
/* ============ the plan's steps ============ */
const GO=/^(inflate|blow|fill|use|repair|put|connect|plug|insert|push|press|grow|open|swap|hold|spray|cool|heat|heal|help|tie|lift|pull|touch|rise|switch|move|shake|hit|hammer|remove|check|spin|extinguish|dry)$/;
function sense(ops,c){const W=c.W,f=c.f,flat=W.A.find(A=>car(A)&&A.st0==="flat"),hol=A=>A&&!A.per&&!A.ani&&(car(A)||HOLLOW.test(A.k)||A.st0==="flat");let last=null;
 ops.forEach((o,i)=>{if(o.skip)return;const T=o.a&&o.a!=="hero"&&o.a.I?o.a:o.tgt&&o.tgt.I?o.tgt:null;
  // whatever has gone flat is pumped up, by whoever does it: nobody has the lungs for a tyre
  const air=o.k==="blow"||o.k==="fill"&&!o.it&&/هوا|air/i.test(o.w||""),wheel=o.part==="wheel"||T&&(hol(T)&&T.k!=="balloon")||!T&&(f.st0==="flat"||flat),pumped=isPump(o.it),up=pumped||air&&!o.it&&wheel;
  if(up&&(pumped?GO.test(o.k)&&!(o.rel==="on"&&T&&live(T)):true)){let A=T||(f.st0==="flat"?f:flat)||f;if(o.part==="wheel"&&!car(A)&&A.k!=="tire"&&flat)A=flat;if(A.k==="tire"&&/^(broken|exploded|torn)$/.test(A.st0)&&flat)A=flat;
   if(last&&last.rig==="pump"&&last.a===A&&!o.by===!last.by&&ops.indexOf(last)===i-1-(last.nj||0)){o.skip=ops.indexOf(last)+1;last.nj=(last.nj||0)+1;if(o.cap&&o.cap!==last.cap)last.cap=(last.cap?last.cap+" ":"")+o.cap;return}
   o.rig="pump";o.a=A;o.tgt=A;o.at=wheel||A.k==="balloon"?1:0;if(o.by)o.pumps=1;last=o;return}
  if(isJack(o.it)&&/^(lift|use|put|insert|repair|push|rise|connect|open|hold|pull|move|flip|spin|switch|help|fix)$/.test(o.k)){const A=car(T)?T:T&&!live(T)&&T.k!=="tire"?T:flat||(car(f)?f:W.A.find(car));if(A&&!live(A)&&!o.by){if(last&&last.rig==="jack"&&last.a===A&&ops.indexOf(last)===i-1){o.skip=i;last.cap=[last.cap,o.cap].filter(Boolean).join(" ");return}o.rig="jack";o.a=A;o.tgt=A;last=o;return}}
  last=null});return ops}
/* ============ what is missing, found ============ */
// one of the pair is gone (the dotted outline on the floor): «لقيتها ورا الباب», «جبت الفردة الثانية», «رجعت الحذاء» bring that very one back
const nrm=s=>String(s||"").toLowerCase().replace(/[\u064b-\u0652\u0640]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي"),SHOEW=/(?:^|\s)(?:[وفبل]?ال|لل)?(?:فرده|حذاء|حذا|جزمه|نعال|نعل|نعله|صندل|كندره|زبيري|زبيريه|shoes?|sandals?|slippers?|pair)(?:ه|ها|ي|نا)?(?=\s|$)/,
 THATW=/(?:^|\s)(?:[وف]?ال(?:فرده|حذاء|حذا|جزمه|نعال|نعل|صندل|كندره)|فرده|(?:حذا[ءي]|نعال|جزم)(?:ه|ته|تي|هم|ي)|the|my|his|other|missing|lost)(?=\s|$)/,GOTW=/^[وف]?(?:لقي(?:ت|نا)|[ان]?لقي|جب(?:ت|نا)|[ان]?جيب|رجع(?:ت|نا)|[ان]رجع|استرجع(?:ت|نا)|[ان]سترجع|اخذ(?:ت|نا)|حصل(?:ت|نا)|طلع(?:ت|نا)|سحب(?:ت|نا)|عثر(?:ت|نا)|وجد(?:ت|نا)|found|find|got|get|took|take|grabbed|grab|snatched|snatch|brought|bring|return|returned|recovered)(ه|ها|هم)?$/,
 NEWW=/جديد|غير|بدل|ثانيه جديده|اشتري|شري|new|another|buy|bought/,SEEKW=/(?:^|\s)[وف]?(?:دور(?:ت|نا)|[اني]?دور|بحث(?:ت|نا)|[ان]بحث|فتش(?:ت|نا)|[ان]فتش|search|searched|looked|look|seek)/;
const BRO=/(?:^|\s)[وف]?(?:جاب|جابت|يجيب|تجيب|رجع|رجعت|يرجع|ترجع|لقي|لقت|يلقي|حصل|عطاني|عطتني|اعطاني|سلمني|brought|bring|brings|found|finds|returned|returns|gave|gives)(?:ه|ها|لي|هالي|لنا)?(?=\s|$)/;
const HIMW=/(?:^|\s)(?:منه|منها|منهم|from (?:him|her|it|them))(?=\s|$)/;
// the somebody a few words name («مسكت القط»)
const FLYER=/^(falcon|bird|parrot)$/,WHOW=/(?:^|\s)(?:اللي|الي|اللذي|الذي|who|that|which)(?=\s|$)/,STOLEW=/(?:^|\s)[وف]?(?:سرق|سرقت|يسرق|سارق|ماخذ|اخذ|اخذت|خطف|خطفت|شال|شالت|نشل|stole|steals|took|grabbed|snatched)(?:ه|ها)?(?=\s|$)/;
const nameIn=(t,not)=>{const ws=nrm(t).split(/\s+/).filter(Boolean).map((w,i)=>({w,at:i}));for(let i=0;i<ws.length;i++){let n=null;try{n=WHO.noun(ws,i,false)}catch(e){}if(!n||not&&not(ws[i].w))continue;const k=n.c||WHO.KIN[n.k]&&n.k;if(k&&(FLYER.test(k)||!/^(car|fly)$/.test((WHO.info(k)||{}).m||"")))return k}return null};
/* «اخبط الببغاء», «اعطيت القطة السمكة», «اضرب الحرامي»: whoever he does it to stands there when he does it. Somebody who is on no set of ours
   comes onto it for that (and does not walk in afterwards to do something of his own) */
const DOTO=/^(hit|smash|kick|push|pull|scare|give|pay|throw|wave|shout|sell|touch|squeeze|feed|spray|cover|tie|calm|kiss|hug|clean|wash)$/;
function meet(ops,c){const W=c.W;let L=ops;ops.forEach((p,i)=>{if(p.by||p.rig||!DOTO.test(p.k)||p.tgt)return;const it=p.it?nrm(p.it.label).replace(/^ال/,""):"",x=nameIn(p.cap,w=>it&&w.replace(/^[وف]?(?:بال|لل|ال|ب|ل)?/,"")===it);if(!x)return;
  const here=W.A.find(A=>A.k===x&&A!==W.hero);if(here){p.tgt=here;return}
  if(L.some(o=>o.k==="come"&&o.cs&&o.cs.includes(x)&&ops.indexOf(o)<i))return;const F=typeof SSPEC!=="undefined"&&SSPEC.FAMOF[x]||((WHO.info(x)||{}).m==="man"?"person":(WHO.info(x)||{}).m==="odd"?"thing":"animal");
  const A={i:W.A.length,k:x,n:(WHO.info(x)||{}).l||x,ext:1,fam:F,per:false,ani:false,riders:[],st0:"idle"};if(F!=="thing")A.live=1;W.A.push(A);p.tgt=A;
  L=L.filter(o=>!(o.k==="come"&&o.cs&&o.cs.length===1&&o.cs[0]===x||o.auto&&o.by&&o.by.c===x))});return L}
const ITW=/(?:^|\s)[وف]?(?:سرق|سرقت|اخذ|اخذت|خطف|خطفت|خذ|شال|جاب|جابت|رجع|رجعت|لقي|لق|لقت)(?:ه|ها)(?=\s|$)|(?:^|\s)(?:stole|took|grabbed|brought|found|returned) it(?=\s|$)/;
const oneShoe=(win,i)=>({id:"x:shoe"+(win?1:2),label:win?"الفردة الثانية":"فردة غيرها",icon:"c_shoe"+(win?1:2),ext:1,quiet:1});
/* «اعطي الببغاء السمكة عشان يرجع الحذاء», with no fish picked: the fish is what he gives, not somebody who turns up and dances. It is in his hand like
   anything else he names */
function gifts(ops){ops=ops.slice();for(const p of ops.slice()){if(p.by&&p.by!=="hero"||p.rig||!/^(give|feed)$/.test(p.k)||p.it)continue;const to=p.tgt&&(p.tgt.per||p.tgt.ani)?p.tgt.k:nameIn(p.cap),n=ops[ops.indexOf(p)+1];if(!to)continue;
  if(n&&n.rig==="appear"&&n.a&&n.a.ext&&n.a!==p.tgt&&n.a.k!==to&&n.w-p.w<6&&!/^(?:و|ثم|بعدين)/.test(nrm(n.cap))){ops=ops.filter(o=>o!==n&&!(o.rig==="act"&&o.a===n.a&&!o.b));p.cap=[p.cap,n.cap].filter(Boolean).join(" ")}
  let b=null;if(typeof IC!=="undefined"&&IC.cat)for(const k in IC.cat){const nm=IC.cat[k][0];if(k!==to&&LEX.item(String(p.cap||""),{n:nm},LEX.norm(String(p.cap||"")))>=0&&(!b||nm.length>b.n.length))b={k,n:nm}}
  if(b)p.it={id:"x:"+b.k,label:b.n,icon:"c_"+b.k,ext:1}}return ops}
function lost(ops,c){const W=c.W;ops=gifts(ops);
 // («رجعت الكنبة مكانها»: the couch goes back, not he)
 ops.forEach(o=>{if(o.k==="trip"&&!o.by&&!o.rig&&o.tgt&&typeof o.tgt==="object"&&!o.tgt.per&&!o.tgt.ani&&o.tgt.k!=="shoe"&&/^[وف]?(?:رجع|[اني]رجع|اعد|عيد|return|put)/.test(nrm(o.cap).trim())&&/(?:^|\s)(?:ل?مكان(?:ه|ها|هم)|ل?محل(?:ه|ها|هم)|زي اول|its place|back)(?=\s|$)/.test(nrm(o.cap)))o.k="move"});
 const Z=W.A.find(A=>A.k==="shoe"&&A.st0==="empty"&&!A.ext);if(!Z)return ops;
 // («لحقت الحرامي», «مسكت القط»: he is there first, and it is he who is chased and held)
 // («اخبط الببغاء اللي سرق الحذاء»: first he is seen with it, then he gets it, and gives it up)
 ops=ops.slice();ops.slice().forEach(p=>{const i=ops.indexOf(p),a=ops[i+1],b=ops[i+2];if(p.by||p.rig||p.tgt&&p.tgt!==Z||!/^(hit|smash|kick|chase|hold|hug|push|pull|scare|take|lift|shout)$/.test(p.k)||!a||!b||a.k!=="come"||!a.cs||a.cs.length!==1||!b.by||b.by.c!==a.cs[0])return;const s=nrm(b.cap);if(!WHOW.test(s)||!STOLEW.test(s))return;
  ops.splice(i,1);ops.splice(i+2,0,p);p.w=b.w+.1;p.cap=[p.cap,b.cap].filter(Boolean).join(" ");if(p.k==="take"||p.k==="lift")p.k="hold";p.by="hero";p.to={c:a.cs[0]};p.tgt=null;p.back=1});
 for(const p of ops.slice()){if(p.by||p.rig||!/^(chase|hold|hug|hit|push|pull|scare|lift|take)$/.test(p.k)||p.tgt&&p.tgt!=="hero"&&(p.tgt.per||p.tgt.ani))continue;const x=nameIn(p.cap);if(!x||W.A.some(A=>A.k===x))continue;
  const cm=ops.find(o=>o.k==="come"&&o.cs&&o.cs.length===1&&o.cs[0]===x);if(cm&&ops.indexOf(cm)<ops.indexOf(p)){p.by="hero";p.to={c:x};continue}ops=ops.filter(o=>o!==cm&&!(o.auto&&o.by&&o.by.c===x));ops.splice(ops.indexOf(p),0,{k:"come",it:null,tgt:null,cs:[x],cap:p.cap,w:p.w-.1});if(p.k==="take"||p.k==="lift")p.k="hold";p.by="hero";p.to={c:x};p.tgt=null}
 // («ناديت الشرطة تمسك الحرامي»: whoever is worked on comes before the one who works on him has begun)
 ops.slice().forEach(p=>{if(!p.by||!p.to||!p.to.c)return;const cm=ops.find(o=>o.k==="come"&&o.cs&&o.cs.length===1&&o.cs[0]===p.to.c);if(cm&&ops.indexOf(cm)>ops.indexOf(p)){ops.splice(ops.indexOf(cm),1);ops.splice(ops.indexOf(p),0,cm);ops=ops.filter(o=>!(o.auto&&o.by&&o.by.c===p.to.c))}});
 const mine=o=>!o.by||o.by==="hero";let named=0,got=0,thief=null,gb=null;const out=[],same=(o,b)=>!!b&&(o.by&&!Array.isArray(o.by)&&typeof o.by==="object"?b.c!=null&&o.by.c===b.c||b.i!=null&&o.by.i===b.i:o.a&&o.a===b||o.who&&o.who===b),isZ=o=>o.a===Z||o.tgt===Z||o.to&&o.to.i!=null&&W.A[o.to.i]===Z;
 ops.forEach((o,i)=>{const s=nrm(o.cap),w=s.split(/[^a-z\u0621-\u064a]+/).filter(Boolean),g=w.findIndex(x=>GOTW.test(x)),no=g>0&&/^(?:ما|مو|لم|لن|not|never|didnt)$/.test(w[g-1]);
  // (he asks who took it, or where it is: that is said, nobody does it)
  const q=/(?:^|\s)(?:مين|منو|من هو|وين|فين|ليش|كيف|وش|who|where|why)(?=\s|$)/.exec(s);if(q&&(o.by||/^(shout|say|call|order)$/.test(o.k))&&(o.by&&!o.by.c||/سال|اسال|نسال|ask/.test(s))){const tx=String(o.cap||"").split(/\s+/),at=tx.findIndex(x=>/^(?:مين|منو|وين|فين|ليش|كيف|وش|who|where|why)$/.test(nrm(x)));const A=o.by&&o.by.i!=null?W.A[o.by.i]:W.A.find(A=>A.per);if(at>=0&&A&&A.per){out.push({k:"say",it:null,tgt:A,say:tx.slice(at).join(" ").replace(/[؟?.،]+$/,"")+"؟",cap:o.cap,w:o.w});return}}
  if(o.by&&o.k==="spin"&&/(?:^|\s)[يت]دور(?:و|ون)?\s+(?:علي|عن|عليه|عليها|[ا-ي]*(?:فرده|حذا|نعال|جزم))/.test(s))o.k="seek";
  // (somebody else brought it, or it was he who took it: what stands there is not the one that is gone)
  const od=o.rig==="act"&&o.a&&o.a!=="hero"&&o.a!==Z&&(o.b===Z||o.tgt===Z)?o.a:null;if(o.auto&&o.by&&o.by.c&&gb&&o.by.c===gb.c)return;
  if(o.k==="come"&&o.cs&&o.cs.length===1&&SHOEW.test(s)&&!got&&!NEWW.test(s)&&BRO.test(s)&&!ops.slice(i+1).some(p=>!p.auto&&p.by&&p.by.c===o.cs[0])){got=1;gb={c:o.cs[0]};out.push(o,{k:"fetch",rig:"found",by:gb,pumps:1,a:Z,b:null,tgt:Z,it:oneShoe(c.win),cap:o.cap,w:o.w+.1});return}
  if((od||o.by&&!Array.isArray(o.by)&&(o.by.c||o.by.i!=null)&&!o.by.car)&&(SHOEW.test(s)||isZ(o)||same(o,thief)||same(o,gb)||!o.to&&!o.tgt&&ITW.test(s))&&!NEWW.test(s)){const B=BRO.test(s)||same(o,thief)&&/(?:^|\s)[وف]?(?:رد|ردت|عطا|give|gives)(?:ه|ها)?(?=\s|$)/.test(s),S=/(?:^|\s)[وف]?(?:سرق|سرقت|يسرق|اخذ|اخذت|ياخذ|خذ|خطف|خطفت|شال|شالت|نشل|stole|steals|steal|took|takes|take|grabbed)(?:ه|ها)?(?=\s|$)/.test(s);
   if(B&&got&&same(o,gb))return;if(B&&!no&&!got){got=1;gb=o.by||od;out.push({k:"fetch",rig:"found",by:o.by,who:od,pumps:1,a:Z,b:null,tgt:Z,it:oneShoe(c.win),cap:o.cap,w:o.w});return}
   if(S&&!B&&!thief){thief=o.by||od;named=1;out.push({k:"fetch",rig:"thief",by:o.by,who:od,pumps:1,a:Z,b:null,tgt:Z,it:oneShoe(1),cap:o.cap,w:o.w,alone:!ops.slice(i+1).some(p=>mine(p)||BRO.test(nrm(p.cap))&&same(p,o.by||od))});return}}
  // («اعطي القطة السمكة وترجع الحذاء»: he gives, and it is the cat that brings it)
  if(mine(o)&&!o.rig&&!got&&/^(give|feed|pay|throw|wave|show|distract)$/.test(o.k)&&SHOEW.test(s)&&!NEWW.test(s)){const m=BRO.exec(s),h=m&&s.slice(0,m.index),it=o.it?nrm(o.it.label).replace(/^ال/,""):"",x=h&&nameIn(h,q=>it&&q.replace(/^[وف]?(?:بال|لل|ال|ب|ل)?/,"")===it);
   if(x){const n0=h.split(/\s+/).filter(Boolean).length,W0=String(o.cap||"").trim().split(/\s+/);o.cap=W0.slice(0,n0).join(" ").replace(/\s+(?:عشان|علشان|حتى|لين|كي|لكي|ثم|بعدين)$/,"");o.tgt=null;got=1;gb={c:x};out.push(o,{k:"fetch",rig:"found",by:gb,pumps:1,a:Z,b:null,tgt:Z,it:oneShoe(c.win),cap:W0.slice(n0).join(" "),w:o.w+.1});return}}
  const sh=SHOEW.test(s),sf=g>=0&&/(?:ه|ها|هم)$/.test(w[g])&&!/^[وف]?(?:رجعنا|جبنا)$/.test(w[g])&&GOTW.exec(w[g])[1];
  if(mine(o)&&o.k!=="come"&&o.rig!=="appear"&&!no&&!got&&g>=0&&!NEWW.test(s)&&(sh&&THATW.test(s)||sf&&(named||o.tgt===Z||!W.A.some(A=>A!==Z&&A===o.tgt&&!A.per&&s.split(" ").length<3)))){
   got=1;const T=o.tgt&&o.tgt!==Z&&o.tgt!=="hero"&&typeof o.tgt==="object"?o.tgt:null,from=/(?:^|\s)(?:من|منه|منها|منهم|from)(?=\s|$)/.test(s),
    here=/(?:^|\s)(?:ورا|خلف|تحت|جنب|عند|فوق|قدام|داخل|وسط|بين|علي|في|جوا|behind|under|beside|near|inside|in|on)(?=\s|$)/.test(s),rack=/دولاب|الرف|رفوف|جزامه|خزانه|shelf|rack|closet/.test(s);
   const f={k:"fetch",rig:"found",a:Z,b:here&&!from&&!rack&&T&&!T.per?T:null,tgt:Z,it:oneShoe(thief?1:c.win),cap:o.cap,w:o.w,rack:rack?1:0};let who=null;if(!thief&&HIMW.test(s)){const cm=out.filter(p=>p.k==="come"&&p.cs&&p.cs.length===1).pop();who=cm?{c:cm.cs[0]}:null;if(!who)for(const p of ops.slice(0,i).reverse()){const x=nameIn(p.cap);if(x&&W.A.some(A=>A.k===x)){who={i:W.A.findIndex(A=>A.k===x)};break}}
    if(who){out.push({k:"fetch",rig:"thief",by:who,pumps:1,a:Z,b:null,tgt:Z,it:oneShoe(1),cap:"",w:o.w-.05,alone:0});thief=who;f.it=oneShoe(1)}}
   if(thief&&!f.b&&!rack){f.from=thief;out.push(f);return}
   if(!f.b&&!rack)out.push({k:"fetch",it:oneShoe(c.win),tgt:null,dest:o.dest&&here?o.dest:"",cap:o.cap,w:o.w});out.push(f);return}
  // («سرق الحذاء وخبطته»: him, not the shoe)
  if(thief&&thief.c&&!o.by&&!o.rig&&/^(hit|smash|kick|chase|push|scare)$/.test(o.k)&&(!o.tgt||o.tgt===Z)&&/(?:ه|ها|هم)$/.test(w[0]||"")&&!sh){o.by="hero";o.to={c:thief.c};o.tgt=null}
  if(sh)named=1;out.push(o);if(o.back&&thief&&!got&&c.win&&!ops.slice(i+1).some(p=>GOTW.test(nrm(p.cap).split(/[^a-z\u0621-\u064a]+/).filter(Boolean)[0]||""))){got=1;out.push({k:"fetch",rig:"found",a:Z,b:null,tgt:Z,it:oneShoe(1),from:thief,cap:o.cap,w:o.w+.1})}
  // (he looked for it, and all went well: then he has found it)
  if(!o.by&&(o.k==="seek"||SEEKW.test(s)&&/^(look|check|use|trip|search)$/.test(o.k))&&(sh||o.tgt===Z||/عليه|عليها|for it/.test(s))&&!ops.slice(i+1).some(p=>!p.by&&GOTW.test(nrm(p.cap).split(/[^a-z\u0621-\u064a]+/).filter(Boolean)[0]||""))&&c.win&&i===ops.length-1){got=1;out.push({k:"fetch",it:oneShoe(1),tgt:null,dest:"",cap:o.cap,w:o.w+.1},{k:"fetch",rig:"found",a:Z,b:null,tgt:Z,it:oneShoe(1),cap:o.cap,w:o.w+.2})}
 });if(!got&&!thief&&c.win){const cm=out.filter(p=>p.k==="come"&&p.cs&&p.cs[0]==="thief").pop();if(cm){const l=out[out.length-1];out.push({k:"fetch",rig:"thief",by:{c:"thief"},pumps:1,a:Z,b:null,tgt:Z,it:oneShoe(1),cap:l.cap,w:l.w+.2,alone:1})}}
 return out}
/* ============ one item, one use ============ */
const wornAt=id=>{try{return typeof ITEM3D!=="undefined"&&ITEM3D.wear&&ITEM3D.wear(id)||"head"}catch(e){return"head"}};
const LIGHT=/^(torch|phonelight|lantern|candle|bulb)$/,TURN=/^(wrench|pliers|pipe|key)$/,WORN=/^(glove|kglove|sock|shoe|shirt|mask|facemask|glasses|shmagh|lid)$/;
const TINT={coffee:0x5a3420,dallah:0x6a4326,karak:0xc48a52,oil:0xd9a21c,milk:0xffffff,cream:0xfff6e0,honey:0xe39a12,sand:0xe2c07a,sugar:0xffffff,rice:0xfff8e6,cardamom:0x7fa04a,cleaner:0x7fe0c0,cup:0x6fc3ff,water:0x6fc3ff,bucket:0x6fc3ff,ice:0xd8f1ff,perfume:0xf2c6ff,charcoal:0x2e2e34};
const tint=(op,it)=>op.tint!=null?op.tint:TINT[icOf(it||op.it)];
const near=(V,o)=>Object.assign({},V,{m:"near",h:"R",d:1,u:2.2,f:"k"},o),touch=(V,o)=>Object.assign({},V,{m:"touch",h:"R",d:.2,u:2.2,f:"k",hz:null},o);
function verb(V,op,T){const it=op.it,id=icOf(it),k=op.k;if(!id){// (with his bare hands he works on it with both of them: nobody hammers with his fist)
  if(k==="repair"&&V.p==="hammer")return Object.assign({},V,{p:"tie",hz:null,x:"fixt",h:0});return V}
 const S0=(...L)=>L.includes(k);
 // («لفيت اللزق على الأنبوب»: round the pipe, not round in the air)
 if(k==="spin"&&T&&!T.per&&!T.ani&&/^(tape|rope|yarn|shmagh|towel|tissue|cotton|newspaper)$/.test(id))return touch(V,{p:"tie",x:id==="tape"?"tape":"wrap",f:"p",u:2});
 // (a new bulb for the lamp or the chandelier goes into it: it is not shone at it)
 if(/^bulb$|^lamp$/.test(id)&&T&&/^(lamp|chandelier|street_lamp|lantern)$/.test(T.k)&&S0("repair","put","insert","swap","hang","plug","use","give","connect"))return Object.assign({},V,{m:"touch",p:"press",h:"R",d:.2,x:"plug",u:1.8,then:null,hz:0});
 if(LIGHT.test(id)&&S0("use","switch","spray","shade","hold","heat","distract","repair","check","look","seek","wave","give")&&!(id==="candle"&&S0("heat","give"))&&!(k==="give"&&T&&T.per))return near(V,{p:"shine",x:/^(torch|phonelight)$/.test(id)?"beam":"glow",d:/^(torch|phonelight)$/.test(id)?1.3:.8});
 if(/^(nail|peg)$/.test(id)&&S0("use","hammer","insert","repair","push"))return touch(V,{p:"press",x:"plug",f:"p",u:1.8});
 if(id==="mirror"&&S0("use","look","check","read"))return Object.assign({},V,{m:"self",p:"read",h:"R",d:1.3,u:2.2,f:"k",x:"pretty",hz:null});
 if(TURN.test(id)&&S0("use","repair","open","close","remove","spin","hammer","pull","insert","switch","connect"))return touch(V,{p:"turn",x:id==="key"&&S0("open","use","switch")?"open":S0("remove","pull")?"unscrew":"fixt",u:2.4});
 if(id==="drum"&&(S0("hammer")&&!(T&&/^(nail|plank)$/.test(T.k))||S0("use","hit","play","sing","distract","shake","scare")))return Object.assign({},V,{m:k==="scare"||k==="distract"?"face":"self",p:"drum",h:"L",d:1.3,u:2.6,f:"k",x:"drum",hz:null});
 if(id==="horn"&&(S0("hammer","press","switch")&&!(T&&/^(nail|plank)$/.test(T.k))||S0("use","blow","sing","play","distract","shout","scare")))return Object.assign({},V,{m:"face",p:"whistle",h:"R",d:1.4,u:2.1,f:"k",x:"toot",hz:null});
 if(id==="lens"&&S0("use","check","look","seek","read","hold"))return near(V,{p:"inspect",x:"check",d:.55,u:2.4});
 if(id==="plunger"&&S0("use","suck","push","pull","repair","open","spray","press","clean","wash"))return touch(V,{p:"plunge",x:"plunge",u:2.5});
 if(k==="wear"&&V.x==="wear"){const w=wornAt(id);return Object.assign({},V,{p:w==="feet"?"put":w==="face"?"think":"clap",u:2.6,then:w==="feet"?"step":w==="hands"?"show":w==="chest"?"breathe":w==="face"?"look":"cheer",hz:null})}
 if(id==="glove"&&S0("use","hit","smash","push","press"))return touch(V,{p:"punch",x:"punch",h:"2",u:2});
 if(id==="fan"&&S0("use","blow","cool","dry","spin","wave","shake","extinguish"))return near(V,{p:"fan",x:"gust",d:.9,u:2.3});
 if(id==="pump"&&S0("blow"))return near(V,{p:"spray",x:"gust",d:.9});
 if(id==="charger"&&S0("use","repair","connect","plug","insert","put","heat","switch"))return touch(V,{p:"press",x:"charge",u:2.2});
 if(id==="remote"&&S0("use","switch","press","play","stop"))return near(V,{p:"shine",x:"click",d:1.5,u:1.8});
 if(id==="wand"&&S0("use","spin","shake","wave","switch","spray","repair"))return near(V,{p:"spray",x:"magicw",d:1.3});
 if(id==="magnet"&&S0("use","pull","suck","lift","remove","take"))return near(V,{p:"spray",x:"suck",d:.8});
 if(id==="bakhoor"&&S0("use","spray","shake","heat","smell","wave","burn","spin"))return near(V,{p:"fan",x:"incense",d:.8,u:2.4});
 if(id==="perfume"&&S0("use","spray","smell","cool"))return near(V,{p:"spray",x:"mist",d:.8});
 if((id==="brush"||id==="towel"||id==="tissue"||id==="cotton")&&S0("use"))return touch(V,{p:"wipe",x:"wipe"});
 if(id==="ruler"&&S0("use","check"))return touch(V,{p:"press",x:"check"});
 if(id==="compass"&&S0("use","read","look","check"))return Object.assign({},V,{m:"self",p:"read",h:"R",d:1.4,u:2.1,f:"k",x:"check",hz:null});
 if(id==="balloon"&&S0("blow","fill","use","grow"))return Object.assign({},V,{m:"self",p:"blowup",h:"R",d:1.3,u:3,f:"k",x:"inflate",hz:null});
 if(id==="hammer"&&S0("use"))return touch(V,{p:"hammer",x:"fix",hz:3.6,hp:.82});
 if(id==="ice"&&S0("use","cool","put")&&T&&(T.per||T.ani)&&k!=="put")return touch(V,{p:"press",x:"cold1"});
 if(id==="oil"&&S0("repair","spray"))return near(V,{p:"pour",x:"pour",d:.45});
 return V}
/* what comes of it (q: as for FX2 in cine3d-film.js; h: the fx's anchor in his hand) */
const FX={
 beam(F,q,o){const b=q.mid||q.cp;F.addFx("beam",q.ta+.35,q.te-.1,o.hand,{to:[q.cp[0],b[1],q.cp[2]],s:1});F.snd(q.ta+.3,"tick");F.addFx("sparkle",q.ta+1,q.te+.2,{a:"world",p:q.cp},{s:.5,cols:[0xfff0a8,0xffffff]});F.pop(q.ta+.35,"نوّرت!",{a:"hand",c:q.c},"#ffe14d")},
 glow(F,q){F.addFx("halo",q.ta+.2,q.te,{a:"hand",c:q.c},{s:1});F.addFx("sparkle",q.ta+.4,q.ta+1.6,{a:"hand",c:q.c},{s:.7,cols:[0xffd23a,0xfff0a8]});F.snd(q.ta+.25,"tick");F.pop(q.ta+.35,"نوّرت!",{a:"hand",c:q.c},"#ffe14d")},
 pretty(F,q){F.addFx("sparkle",q.ta+.4,q.te,{a:"head",c:q.c},{s:.9});F.pop(q.ta+.35,"ما شاء الله عليّ!",{a:"head",c:q.c,dy:.9},"#ff8ad8");F.snd(q.ta+.4,"magic")},
 fixt(F,q){for(let t=q.ta+.4;t<q.te-.2;t+=.55){F.snd(t,"tick");F.addFx("spark1",t,t+.5,{a:"world",p:q.cp},{s:.28})}F.pop(q.ta+.35,"كرررك كرررك!",{a:"world",p:q.cp},"#ffe14d");F.addFx("sparkle",q.te-.45,q.te+.8,{a:"world",p:q.cp},{s:.7})},
 unscrew(F,q){for(let t=q.ta+.4;t<q.te-.2;t+=.5)F.snd(t,"tick");F.pop(q.ta+.35,"لفّ لفّ…",{a:"world",p:q.cp},"#ffe14d");F.addFx("debris",q.te-.5,q.te+.8,{a:"world",p:q.cp},{s:.35,col:0xc4cad2});F.pop(q.te-.45,"انفك!",{a:"world",p:q.cp},"#7ff0ff");F.snd(q.te-.45,"snap")},
 drum(F,q){for(let t=q.ta+.2,i=0;t<q.te-.1;t+=.37,i++){F.snd(t,"drum");F.addFx("ring",t,t+.5,{a:"handL",c:q.c},{s:.45})}F.addFx("notes",q.ta+.2,q.te+.3,{a:"head",c:q.c},{s:1.1});F.pop(q.ta+.3,"دم تك دم!",{a:"head",c:q.c,dy:.9},"#ff8ad8");F.pop(q.ta+1.3,"دم دم تك!",{a:"head",c:q.c,dy:1.2},"#7ff0ff")},
 toot(F,q){[0,.75].forEach(d=>{F.addFx("wave1",q.ta+.2+d,q.ta+1.4+d,{a:"hand",c:q.c},{s:1.2});F.snd(q.ta+.2+d,"horn")});F.pop(q.ta+.25,"تووووط!",{a:"hand",c:q.c},"#ffe14d");F.shk.push([q.ta+.2,.08,.4])},
 plunge(F,q){for(let t=q.ta+.3,i=0;t<q.te-.35;t+=.7,i++){F.snd(t,i%2?"pop":"water");F.pop(t,i%2?"بلوب!":"شفط!",{a:"world",p:[q.cp[0]+(i%2?.4:-.3),q.cp[1]+.4,q.cp[2]]},"#7ff0ff");F.addFx("splash1",t,t+.9,{a:"world",p:q.cp},{s:.35})}},
 punch(F,q){for(let t=q.ta+.25,i=0;t<q.te-.1;t+=.25,i++){F.snd(t,"snap");if(i%2===0){F.addFx("burst",t,t+.4,{a:"world",p:[q.cp[0],q.cp[1]+(i%4?.15:-.1),q.cp[2]]},{s:.5,col:0xffd23a});F.shk.push([t,.1,.15])}}F.pop(q.ta+.3,"بوم! باك!",{a:"world",p:q.cp},"#ff4b5c")},
 gust(F,q,o){F.addFx("gust",q.ta+.25,q.te,o.hand,{to:q.mid||q.cp,s:.9});F.snd(q.ta+.25,"whoosh");F.snd(q.ta+1.1,"whoosh");F.pop(q.ta+.35,"هففففف!",{a:"hand",c:q.c},"#cfe9ff")},
 charge(F,q){const t=q.ta+.55;F.addFx("zap1",t,t+.8,{a:"world",p:q.cp},{s:.4});F.snd(t,"snap");F.pop(t,"تك!",{a:"world",p:q.cp},"#7ff0ff");["٢٠٪","٦٠٪","١٠٠٪"].forEach((s,i)=>{F.pop(t+.45+i*.42,s,{a:"world",p:[q.cp[0],q.cp[1]+.55+i*.12,q.cp[2]]},["#ff8a1e","#ffe14d","#3ddc84"][i]);F.snd(t+.45+i*.42,"tick")})},
 click(F,q,o){[.3,.8].forEach(d=>{F.addFx("beam",q.ta+d,q.ta+d+.3,o.hand,{to:q.mid||q.cp,s:.18,col:0xff4b5c});F.snd(q.ta+d,"tick")});F.pop(q.ta+.3,"تك تك!",{a:"hand",c:q.c},"#ff8a1e")},
 magicw(F,q,o){F.addFx("stream",q.ta+.3,q.te,o.hand,{to:q.mid||q.cp,s:.45,col:0xffe14d});F.addFx("sparkle",q.ta+.5,q.te+.6,{a:"world",p:q.mid||q.cp},{s:1.4,cols:[0xff8ad8,0xffe14d,0x7ff0ff]});F.snd(q.ta+.3,"magic");F.pop(q.ta+.3,"أبرا كدابرا!",{a:"head",c:q.c,dy:1},"#ff8ad8")},
 incense(F,q){F.addFx("smoke",q.ta+.1,q.te+.4,{a:"hand",c:q.c},{s:.42});F.addFx("smoke",q.ta+.8,q.te+1,{a:"world",p:q.cp},{s:.4});F.pop(q.ta+.35,"تبخّر يا حلو!",{a:"head",c:q.c,dy:1},"#ffe14d");F.snd(q.ta+.2,"whoosh")},
 mist(F,q,o){for(let i=0;i<3;i++){const t=q.ta+.3+i*.55;F.snd(t,"whoosh");F.addFx("stream",t,t+.32,o.hand,{to:q.cp,s:.28,col:0xf7ddff});F.addFx("puff1",t+.1,t+1.2,{a:"world",p:q.cp},{s:.45,col:0xf7e6ff,bits:0})}F.pop(q.ta+.35,"بخ بخ!",{a:"hand",c:q.c},"#ff8ad8")},
 cold1(F,q){F.addFx("sparkle",q.ta+.4,q.te+.4,{a:"world",p:q.cp},{s:.7,cols:[0xbfe8ff,0xffffff]});F.pop(q.ta+.4,"بررررد!",{a:"world",p:q.cp},"#7ff0ff");F.snd(q.ta+.4,"tick")},
 inflate(F,q,o){if(o.ik)o.ik(q.it,q.ta+.1,{m:"mouth",c:q.c,t1:q.te-.55,d:.5});for(let i=0;i<4;i++){const t=q.ta+.2+i*.5;F.snd(t,"whoosh");F.pop(t,["هفففف!","هفففففف!","هففففففف!","كبرت!"][i],{a:"head",c:q.c,dy:.8+i*.1},"#cfe9ff")}F.addFx("sparkle",q.te-.5,q.te+.6,{a:"hand",c:q.c},{s:.9})}};
/* ============ the machines ============ */
function make(K){const{X,E,place,goTo,clean,best,contact,free,result,reshape,lastTf,tk,squish,boom,way,cq,at,col,dbg,bump,loosen,settled,W,F,H,hc,f,win,ops,opt,yaw0,P0}=K,{pose,face,holdP,posAt,yawAt}=P0,VW={m:"touch",p:"tie",h:0,d:.3,u:1};
 const kP=H.I.g.scale.x,isCar=T=>car(T)&&T.I.R.wheels&&T.I.R.wheels.length;
 // where the air goes in: the wheel that is flat (the point on its outer face, and which way that looks), or low down on the thing itself
 function valve(T){if(isCar(T)){const w=CF.wheelOf(W,T);if(w){const nx=Math.sin(T.yaw),nz=Math.cos(T.yaw),s=(w.x-T.x)*nx+(w.z-T.z)*nz>0?1:-1;const h=W.surf(T,w.x+nx*s*2.5,Math.max(.25,w.y*.8),w.z+nz*s*2.5)||null,p=h&&h.p||[w.x+nx*s*.25,w.y,w.z+nz*s*.25];return{p,n:[nx*s,nz*s],w}}}
  const b=W.box(T),y=Math.min(.55,Math.max(.12,(b.y1-b.y0)*.35)),p=contact(T,b.x+(at(X.t).x<b.x?-1:1)*2,b.z+3,y);const dx=p[0]-b.x,dz=p[2]-b.z,l=hyp(dx,dz)||1;return{p,n:[dx/l,dz/l]}}
 // a machine and a man at its handle: places for the two together, best first. off: how far he stands from it, D: which way he may look, ok(x, z, a): fit there?
 function stands(M,Hp,L){const sl=W.actSl(Hp.I,"pump"),at=t=>posAt(cq(Hp),t),C=[];for(const q of L){const hx=q.x-Math.sin(q.a)*q.off,hz=q.z-Math.cos(q.a)*q.off;if(Math.abs(q.x)>8.8||q.z>3.4||hz>3.4||hz<-3.8||Math.abs(hx)>9)continue;
   if(!W.posedFree(q.x,q.z,q.yaw,M.sl,q.ign||[],0)||!W.posedFree(hx,hz,q.a,sl,[Hp].concat(q.ign||[]),0))continue;const hid=W.A.reduce((n,B)=>{const b=W.box(B);return n+(b.y1>1.2&&b.z>hz+.3&&Math.abs(b.x-hx)<b.hx+.5&&b.z<hz+6?1:0)+(!(q.ign||[]).includes(B)&&b.y1>.35&&b.z>q.z+.2&&Math.abs(b.x-q.x)<b.hx+.6&&b.z<q.z+5?1:0)+(q.v&&b.y1>1.2&&b.z>q.v[2]+.2&&Math.abs(b.x-(q.x+q.v[0])/2)<b.hx+.2+Math.abs(q.x-q.v[0])/2?1:0)},0),p=at(X.t);C.push(Object.assign(q,{hx,hz,s:q.s+hid*2+hyp(hx-p.x,hz-p.z)*.1}))}
  return C.sort((a,b)=>a.s-b.s)}
 // the thing in his hand till he sets the real one down (it may be there already: he has just fetched it)
 function take(op,t0,is){let id=op.it&&op.it.id;const h=X.held;if(!id&&h&&X.IT[h]&&is(X.IT[h].p))id=h;free(t0,id);if(!id||h===id)return id;X.ik(id,t0,{m:"pop",h:"R"});F.tags.push({t0,t1:t0+1.6,id,txt:X.IT[id]&&X.IT[id].p.label||""});F.snd(t0,"pop");return id}
 const done=()=>{X.held=null;if(X.held2){X.ik(X.held2,X.t,{m:"poof"});X.held2=null}};
 const seated=()=>at(X.t).y>.06;
 function cueFor(M,x,z,yaw,t0){M.x=x;M.z=z;M.yaw=yaw;const c=CF.cue(M,x,z,yaw,null,0);c.on=[t0,1e9];F.cues.push(c);F.gear.push(M);return c}
 const kneel=p=>p&&{x:p.x,z:p.z,act:p.act,P:p.P};
 /* ---- the pump ---- */
 function pump(op,oi){const T=op.a;if(!T||!T.I||!opt.thing)return false;
  // (by him, or by whoever he has asked to do it)
  const Hp=op.by?(E.who(op.by)||[]).find(A=>A.per&&A.I&&cq(A)&&!A.sup&&A!==T):H;if(!Hp)return false;const mine=Hp===H,hc=cq(Hp),at=t=>posAt(hc,t),kP=Hp.I.g.scale.x;if(at(X.t).y>.06||!mine&&/^(faint|sleep|sit)$/.test(Hp.st0))return false;const cT=cq(T),st=X.cur(T),lv=live(T),v=lv||op.at===0?null:valve(T),B=W.box(T),flat=st==="flat"&&T.I.R,N=win?6:5,lastOp=ops.slice(oi+1).every(o=>o.skip);
  const M=opt.thing({k:"airpump",s:1.02});if(!M)return false;const aim0=v?v.p:[B.x,cl((B.y0+B.y1)/2,.4,1.9),B.z+Math.min(B.hz,.4)];
  const L=[];for(let r=1.3;r<=3;r+=.28)for(let i=0;i<18;i++){const a=i/18*2*PI,x=aim0[0]+Math.sin(a)*r,z=aim0[2]+Math.cos(a)*r;if(v&&(x-aim0[0])*v.n[0]+(z-aim0[2])*v.n[1]<.25)continue;
   // (sideways to us, or half toward us; not between us and the wheel)
   for(const h of[PI/2,-PI/2,PI*.36,-PI*.36,PI*.62,-PI*.62]){const hides=(z>aim0[2]+.2&&Math.abs(x-aim0[0])<.75?3:0)+(z-Math.cos(h)*.8>aim0[2]+.2&&Math.abs(x-Math.sin(h)*.8-aim0[0])<.75?3:0),to=Math.cos(h-at2(aim0[0]-x,aim0[2]-z));L.push({x,z,a:h,off:.74*kP,yaw:h,v:v&&v.p,s:Math.abs(r-1.75)*.8+hides+(1-to)*.8+(z<aim0[2]-.3?1.2:0)+(Math.abs(h)>1.7?.4:0)})}}
  const C=stands(M,Hp,L).slice(0,24);if(!C.length){dbg("pump: no place");return false}
  const no=[],side=v?place(Hp,T,VW,{x:at(X.t).x,z:at(X.t).z},no):null,PL=[];
  const run=(q,tight)=>{const t0=X.t,ts=t0;let t=t0+.05;
   // he sets it down, takes the end of the hose to the valve, and comes back to the handle
   const spot={x:q.hx,z:q.hz,act:{x:q.hx,z:q.hz,yaw:q.a}};M.x=q.x;M.z=q.z;M.yaw=q.yaw;
   const it=mine?take(op,t0,isPump):null;if(!mine)free(t0);
   const ta=goTo(Hp,hc,t,spot,false);if(ta==null)return null;const t1=way(ts,ta-.3);pose(hc,ta,"put");const td=ta+.42;if(it)X.ik(it,td,{m:"poof"});const c=cueFor(M,q.x,q.z,q.yaw,td);c.X=[];(c.engs=c.engs||[]).push([0,1e9,[Hp]]);W.A.push(M);bump();F.addFx("puff1",td,td+1,{a:"world",p:[q.x,.1,q.z]},{s:.7,col:col()});F.snd(td,"pop");squish(M,td+.3,.1);
   const s=M.I.g.scale.x,hw=()=>{const a=q.yaw,x=-.42*s,z=.2*s;return[q.x+x*Math.cos(a)+z*Math.sin(a),.1*s,q.z-x*Math.sin(a)+z*Math.cos(a)]},hp=hw(),HC=0x2b2c35;let tv=td+.75,tb=tv;pose(hc,td+.3,"stand");
   const end=v?v.p:(()=>{const dx=aim0[0]-hp[0],dz=aim0[2]-hp[2],l=hyp(dx,dz)||1,g=Math.max(.5,l-W.ext(B,dx/l,dz/l)-.7);return[hp[0]+dx/l*Math.min(g,l),.16,hp[2]+dz/l*Math.min(g,l)]})();
   let hand=false;if(v&&side&&!tight){const pl=PL[0]||side,tk0=td+.45,tg=goTo(Hp,hc,tk0,pl,false);if(tg!=null){hand=true;F.ropes.push({t0:tk0,t1:tg+.75,a:{p:hp},b:{c:hc,a:"hand"},sl:[[tk0,.12],[tg,.2]],col:HC});pose(hc,tg+.05,W.posedFree(posAt(hc,tg).x,posAt(hc,tg).z,yawAt(hc,tg),W.actSl(Hp.I,"tie_k"),[Hp])?"tie_k":"tie");tv=tg+.75;pose(hc,tv+.35,"stand");const back=goTo(Hp,hc,tv+.4,spot,false);if(back==null)return null;tb=back}}
   F.ropes.push({t0:tv,t1:1e9,a:{p:hp},b:v?{A:T,w:end,tk:tv}:{p:end},sl:[[tv,.24]],col:HC,g0:hand?1:0,hose:1});const rope=F.ropes[F.ropes.length-1];
   if(v){F.addFx("spark1",tv,tv+.6,{a:"world",p:end},{s:.45});F.pop(tv,"تك!",{a:"world",p:[end[0],end[1]+.45,end[2]]},"#7ff0ff");F.snd(tv,"snap")}
   if(tb<tv+.3)tb=tv+.3;const tp=tb+.1,R0=1/1.35,phase=()=>{/* (the first stroke starts at the top) */const n=Math.ceil(tp*1.35);return n/1.35},t2=phase(),te=t2+N*R0;pose(hc,tp-.05,"pump");c.grab={c:hc,t0:tp+.2,t1:te+.02,f:"grip"};
   const psi=[[t2,0]],air=[[t2,0]],g=win?1:.8;for(let i=0;i<N;i++){const a=t2+i*R0,b=a+R0*.42,v1=(i+1)/N*g;air.push([a,i/N*g],[b,v1]);psi.push([a,i/N*(win?.92:1)],[b,Math.min(1.1,v1*(win?1:1.35)+.1)],[b+.15,v1*(win?.92:1.3)]);F.snd(a+.1,"whoosh");F.pop(a+.12,["فششش!","فشششش!","كمّل كمّل!","فششششش!","شوي بعد!","فشششش!"][i%6],{a:"world",p:i%2?[q.x,2.5,q.z]:[aim0[0],Math.max(1.2,aim0[1]+.9),aim0[2]]},i%2?"#ffe14d":"#cfe9ff");
    if(v){if(!T.per&&!T.ani&&!isCar(T))squish(T,b-.08,.06);F.addFx("ring",b,b+.45,{a:"world",p:end},{s:.35})}else{F.addFx("gust",a+.05,a+R0*.7,{a:"world",p:end},{to:aim0,s:.75})}}
   F.addFx("sweat",t2+1,te,{a:"head",c:hc},{s:.5});F.tracks.push({A:M,k:"psi",L:psi});let tE=te+.15;
   // (what is not flat grows a little with every stroke, as far as it has the room)
   if(v&&flat&&T.I.R.air)F.tracks.push({A:T,k:"air",L:win?air:air.concat([[te+.35,g],[te+1.1,0]])});
   else if(v&&!isCar(T)&&!T.riders.length){let k=1;for(const m of[1.3,1.2,1.1])if(W.posedFree(T.x,T.z,T.yaw,CF.tfSl(T.sl,{s:[m,m,m],rx:0,rz:0,y:0}).sl,[T,M],T.y||0)){k=m;break}if(k>1){const s0=lastTf(cT).s;for(let i=0;i<N;i++){const m=1+(k-1)*(i+1)/N;tk(cT,t2+i*R0+.1,.25,{s:s0.map(x=>x*m)},"pop")}if(win)reshape(T,{s:s0.map(x=>x*k),rx:0,rz:0,y:0});else tk(cT,te+.3,.7,{s:s0.map(x=>x*.92)},"in")}}
   if(v&&win){if(flat){CF.state(cT,te+.02,W.RES&&W.RES.ok.flat||"idle",.25);settled(T,CW.stateBox(T.I,W.RES&&W.RES.ok.flat||"idle"))}F.pop(te+.1,"انتفخ!",{a:"world",p:[aim0[0],aim0[1]+1.3,aim0[2]]},"#3ddc84");F.snd(te+.05,"ding");F.addFx("sparkle",te,te+1.2,{a:"world",p:aim0},{s:1});pose(hc,te+.05,"cheer",1);tE=te+1.15}
   else if(v){F.pop(te+.25,"فسسسسس…",{a:"world",p:[aim0[0],aim0[1]+.9,aim0[2]]},"#ff8a1e");F.addFx("gust",te+.25,te+1.2,{a:"world",p:aim0},{to:[aim0[0]+v.n[0]*1.4,aim0[1]+.7,aim0[2]+v.n[1]*1.4],s:.6});F.snd(te+.25,"whoosh");pose(hc,te+.35,"look",1);tE=te+1.35}
   else tE=te+.3;pose(hc,tE,"stand");if(!mine){const p=at(tE);Hp.x=p.x;Hp.z=p.z;bump()}
   return{bad:clean([hc],t0,tE,2),dear:0,ts,t1,ta,td,tv,t2,te,tE,q,c,rope,hp,end}};
  const n0=Math.min(6,C.length),r=best(n0*2,i=>{const q=C[i%n0],b=W.A.length;M.x=q.x;M.z=q.z;const z=run(q,i>=n0);if(W.A.indexOf(M)>=0)W.A.splice(W.A.indexOf(M),1);bump();return z});if(!r)return false;
  // the pictures: him at the handle with the wheel in front of him; the wheel filling up, close by; then the two together again
  const q=r.q,P=[],near1=[[aim0[0]-.75,.05,aim0[2]],[aim0[0]+.75,Math.max(1.5,aim0[1]+.8),aim0[2]],[r.hp[0],.1,r.hp[2]]],hy=cl((aim0[0]>q.hx?1:-1)*20+yaw0*.2,-30,30);E.tall(hc,r.t1,r.tE,P);P.push([q.x-.5,0,q.z],[q.x+.5,2.3,q.z]);near1.forEach(p=>P.push(p));if(!v)legs1(T,P);
  const mid=r.t2+2*r1(),end2=r.te-.1*0;if(v){const m1=r.t2+(N-3)*r1();still2(P,r.t1,m1,hy,11,[Hp,T],1.04,[r.td,m1-.2]);still2(near1.concat([[aim0[0],aim0[1]+1.1,aim0[2]]]),m1,r.te-.05,cl(hy*1.6,-42,42),8,[T],.92,[m1+.1,r.te-.2],5,[Hp,M]);still2(P,r.te-.05,r.tE,hy+4,11,[Hp,T],1,[r.te+.1,r.tE-.1])}else still2(P,r.t1,r.tE,hy,11,[Hp,T],1.04,[r.td,r.te]);
  if(v)result(T,r.te+.2,oi);else result(T,r.te,oi);X.t=r.tE+.05;done();
  r.c.on[1]=r.tE+.35;r.rope.t1=r.tE+.1;F.addFx("puff1",r.tE+.1,r.tE+1.1,{a:"world",p:[q.x,.5,q.z]},{s:.8,col:0xffffff});if(lastOp){r.c.on[1]=1e9;r.rope.t1=1e9;F.late.push(t=>{r.c.on[1]=t+.1;r.rope.t1=t-.05;F.addFx("puff1",t-.05,t+1,{a:"world",p:[q.x,.5,q.z]},{s:.8,col:0xffffff})});W.A.push(M);bump();r.c.engs=[[0,r.tE+.6,[Hp]]]}
  return true}
 // from where nobody stands between us and something low on the floor (degrees round it, the nearest to the one wished for)
 const open1=(b,L,y0)=>{let k=null;for(let y=-64;y<=64;y+=8){let s=Math.abs(y-y0)*.012;L.forEach(([x,z])=>{const d=hyp(x-b.x,z-b.z)||.1;if(d>5)return;let g=Math.abs(at2(x-b.x,z-b.z)*180/PI-y)%360;if(g>180)g=360-g;const w=Math.asin(Math.min(1,.8/d))*180/PI+14;if(g<w)s+=1+(w-g)*.06});if(!k||s<k[0])k=[s,y]}return k[1]};
 /* ---- the lost one of the pair: he looks for it where he said, holds it up, and sets it down on its outline ---- */
 function found(op,oi){if(op.by||op.who)return brought(op,oi);if(op.from){/* (he cannot get at him: then he hands it back himself) */const s0=X.snap();if(mineBack(op,oi))return true;X.back(s0);return brought(Object.assign({},op,{by:op.from.k?null:op.from,who:op.from.k?op.from:null}),oi)}return mineBack(op,oi)}
 function mineBack(op,oi){const T=op.a,R=T&&T.I&&T.I.R,it=op.it;if(!R||!R.left||!it||!X.IT[it.id]||X.cur(T)!=="empty"||at(X.t).y>.06)return false;const cT=cq(T);if(!cT||cT.gone)return false;
  const B=op.b&&op.b.I&&cq(op.b)&&!cq(op.b).gone?op.b:null,rk=op.rack&&W.env.racks,TH=op.from&&X.thief&&X.thief.id===it.id&&cq(X.thief.A)&&!cq(X.thief.A).gone?X.thief.A:null,tc0=TH&&cq(TH),has=X.held===it.id,s=T.I.g.scale.x,gp=[T.x-.29*s*Math.cos(T.yaw),.02,T.z+.29*s*Math.sin(T.yaw)],SV={m:"touch",p:"tie_k",h:0,d:.35,u:1},PV={m:"touch",p:"put",h:"R",d:.25,u:1},no=[],S1=[],S2=[];
  if(!has){if(TH)for(let i=0;i<5;i++){const p=place(H,TH,{m:"give",p:"give",h:"R",d:.4,u:1.9},{x:at(X.t).x,z:at(X.t).z},no);if(!p)break;no.push(p);S1.push(p)}if(TH&&S1.length<4)for(const d of[.7,1])for(let i=0;i<2;i++){const p=place(H,TH,{m:"near",p:"give",h:"R",d,u:1.9},{x:at(X.t).x,z:at(X.t).z},no);if(!p)break;no.push(p);S1.push(p)}if(TH);else if(rk)rk.forEach(q=>[0,-.6,.6].forEach(d=>[.75,1.1].forEach(z=>S1.push({x:q[0]+d,z:q[1]+z,act:{x:q[0]+d,z:q[1]+z,yaw:PI}}))));else if(B)for(let i=0;i<5;i++){const p=place(H,B,SV,{x:at(X.t).x,z:at(X.t).z},no);if(!p)break;no.push(p);S1.push(p)}if(!S1.length)S1.push(null)}else S1.push(null);
  {const n2=[];for(let i=0;i<8;i++){const q=S1[0]||at(X.t),p=place(H,T,PV,{x:q.x,z:q.z},n2);if(!p)break;n2.push(p);S2.push(p)}/* (at its side: not between us and it) */const fr=p=>p.act.z-T.z>Math.abs(p.act.x-T.x)*.7?1:0;S2.sort((a,b)=>fr(a)-fr(b));S2.length=Math.min(S2.length,5)}if(!S2.length){dbg("found: no place by it");return false}
  const r=best(Math.min(TH?24:14,S1.length*S2.length),v=>{const p1=S1[v%S1.length],p2=S2[(v/S1.length|0)%S2.length],t0=X.t;let t=t0+.05,ta=null,tf=null;free(t0,has?it.id:undefined);
   if(!has){if(p1){ta=goTo(H,hc,t,p1,false);if(ta==null)return null}else ta=t;if(TH){tf=ta+.75;if(TH.per&&!TH.sup){pose(tc0,t0+.05,"stand",1);pose(tc0,tf+(v%2?2.4:1.7),"shocked",1)}pose(hc,ta+.05,"give",1);X.ik(it.id,tf,{m:"hand",c:hc,h:"R"});X.held=it.id;pose(hc,tf+.35,"stand");t=tf+1;}else{const low=W.posedFree(at(ta).x,at(ta).z,yawAt(hc,ta),W.actSl(H.I,"tie_k"),[H]);pose(hc,ta+.05,"seek",1);pose(hc,ta+1.1,low?"tie_k":"tie",1);tf=ta+2.35;X.ik(it.id,tf,{m:"pop",h:"R"});X.held=it.id;/* (up with it, and round to us) */face(hc,tf,cl(yawAt(hc,ta),-.5,.5),.4);pose(hc,tf,"cheer",1);pose(hc,tf+1.35,"stand");t=tf+1.4}}
   const tb=goTo(H,hc,t,p2,false);if(tb==null)return null;pose(hc,tb+.05,"put");const td=tb+.5,tE=td+1.9;if(win){X.ik(it.id,td,{m:"fly",to:gp,t1:td+.38,h:.35});X.ik(it.id,td+.38,{m:"hide"})}pose(hc,td+.6,win?"cheer":"shocked",1);pose(hc,tE,"stand");return{bad:clean(TH&&TH.per?[hc,tc0]:[hc],t0,tE,2),t0,ta,tf,tb,td,tE}});if(!r){dbg("found: no clear way "+S1.length+"x"+S2.length);return false}
  const{t0,ta,tf,tb,td,tE}=r,cy=yaw0*.3;let ts=t0;if(!has){const P=[],a=at(ta);E.tall(hc,ta,tf+1.1,P);if(B){const b=W.box(B);P.push([cl(b.x-b.hx,a.x-2,a.x),b.y0,b.z],[cl(b.x+b.hx,a.x,a.x+2),Math.min(b.y1,3.4),b.z])}if(TH)E.tall(tc0,ta,tf+1,P);still2(P,t0,tf+(TH?.95:1.35),cl(cy,-16,16),9,[H],1.05,[ta,tf+(TH?.9:1.2)]);ts=tf+(TH?.95:1.35);if(TH){squish(TH,tf+.05,.15);say(TH,tf+.1,TH.per?"يوووه!":"!؟",1.2);F.snd(tf,"whoosh")}else{
   F.pop(ta+.3,"؟",{a:"head",c:hc,dy:.8},"#ffe14d");[.25,.7,1.15,1.6,2].forEach((d,i)=>{F.snd(ta+d,i%2?"tick":"pop");if(i>1)F.addFx("dust",ta+d,ta+d+.6,{a:"world",p:[a.x+Math.sin(yawAt(hc,ta))*.7,.3,a.z+Math.cos(yawAt(hc,ta))*.7]},{s:.6})});}F.pop(tf+.05,TH?"هاتها!":"لقيتها!",{a:"head",c:hc,dy:1},"#3ddc84");F.snd(tf,"ding");F.addFx("sparkle",tf,tf+1.3,{a:"hand",c:hc},{s:1});F.tags.push({t0:tf+.1,t1:tf+1.5,id:it.id,txt:it.label})}
  {const P=[],tc=td-.12,b=W.box(T);E.tall(hc,tb,tE,P);legs1(T,P);still2(P,ts,tc,cl(cy+8,-20,20),14,[T,H],1.02,[tb,tc-.05]);/* (the pair, close by, as it is whole again) */still2([[b.x-.95,0,b.z-.5],[b.x+.95,0,b.z+.5],[b.x,1.7,b.z]],tc,tE,open1(b,W.A.filter(q=>q.per).map(q=>[q.x,q.z]).concat([[at(tb).x,at(tb).z]]),cl(cy+(at(tb).x>b.x?-16:16),-30,30)),27,[T],1,[td+.3,tE-.1],3.4,[H])}
  if(win){CF.state(cT,td+.38,"idle",.05);settled(T,CW.stateBox(T.I,"idle"));squish(T,td+.4,.2);F.snd(td+.38,"pop");F.snd(td+.5,"ding");F.pop(td+.45,"كمل الزوج!",{a:"world",p:[T.x,1.5,T.z]},"#3ddc84");F.addFx("sparkle",td+.4,td+1.7,{a:"world",p:[T.x,.3,T.z]},{s:1.2})}
  else{F.pop(td+.35,"مو أختها!",{a:"world",p:[T.x,1.5,T.z]},"#ff4b5c");F.snd(td+.35,"snap");X.ik(it.id,tE-.1,{m:"poof"})}
  result(T,td+.75,oi);X.t=tE+.05;X.held=null;return true}
 // the hand (or the mouth) a thing is in; somebody of the film
 const one=op=>op.who?cq(op.who)&&!cq(op.who).gone?op.who:null:(E.who(op.by)||[]).find(A=>A!==H&&!A.car&&cq(A)&&!cq(A).gone)||null,onFeet=A=>(A.per||A.ani)&&!A.sup&&at0(A).y<.06,at0=A=>posAt(cq(A),X.t),say=(A,t,s,d)=>{if(A.per)F.bub(t,t+(d||1.6),A,s);else F.pop(t,s,{a:A.I.R.head?"head":"top",c:cq(A),dy:.7},"#ffe14d")};
 /* ---- «القط سرق الحذاء»: he has it, and he is proud of it ---- */
 function thief(op,oi){const A=one(op),it=op.it,c=A&&cq(A);if(!A||!it||!X.IT[it.id])return false;const t0=X.t,P=[];let y=null,tE=t0+2.7,off=null;
  if(onFeet(A)&&!op.alone){/* (off with it, a few steps, out of reach) */const p0=at0(A),T=op.a,sd=p0.x<T.x?-1:1,Q=[];for(const s of[sd,-sd])for(const d of[4.6,3.8,5.6,3.1])for(const z of[1.2,.4,2,-.4])Q.push([T.x+s*d,T.z+z]);
   const C=Q.filter(q=>Math.abs(q[0])<8.2&&q[1]<2.6&&q[1]>-3.2&&hyp(q[0]-at(t0).x,q[1]-at(t0).z)>2.2&&W.posedFree(q[0],q[1],A.per?0:PI/2,A.sl,[A])).slice(0,8);
   if(C.length&&hyp(p0.x-T.x,p0.z-T.z)<4.2){const r=best(C.length,v=>{const q=C[v],t1=goTo(A,c,t0+1.1,{x:q[0],z:q[1],act:{x:q[0],z:q[1],yaw:A.per?cl(-q[0]*.08,-.5,.5):.9}},true);return t1==null?null:{bad:clean([c],t0,t1,2),t1}});if(r){tE=Math.max(tE,r.t1+.9);off=r.t1}}}
  if(onFeet(A)&&off==null){for(const a of[cl(yawAt(c,t0),-.5,.5),.3,-.3])if(A.per&&W.posedFree(at0(A).x,at0(A).z,a,W.actSl(A.I,"cheer"),[A])){y=a;break}if(A.per&&y!=null){face(c,t0,y,.35);pose(c,t0+.45,"laugh",1)}}
  X.ik(it.id,t0+.35,{m:"hand",c,h:"R"});X.thief={A,id:it.id};F.tags.push({t0:t0+.45,t1:tE-.2,id:it.id,txt:it.label,at:{a:A.I.R.hand?"hand":A.I.R.head?"head":"top",c}});F.snd(t0+.35,"pop");F.addFx("sparkle",t0+.35,t0+1.5,{a:A.I.R.head?"head":"top",c},{s:.7});say(A,t0+.6,A.per?"أنا اللي أخذتها!":"هههه!",1.8);squish(A,t0+.4,.12);
  if(off!=null){pose(c,off+.05,A.per?"laugh":"idle",1);if(E.settle)E.settle(A,c,tE);bump()}E.tall(c,t0+.4,tE,P);still2(P,t0,tE,yaw0*.3,9,[A],1.02,[t0+.5,tE]);X.t=tE;
  if(op.alone){/* (caught: he gives it back. or he does not) */return win?brought(Object.assign({},op,{cap:""}),oi,1):(X.ik(it.id,tE,{m:"poof"}),result(op.a,tE,oi),true)}return true}
 /* ---- «القط جاب الفردة الثانية»: in it comes with it, and sets it down on its outline ---- */
 function brought(op,oi,has){const T=op.a,A=one(op),it=X.thief&&X.thief.A===A&&X.IT[X.thief.id]?X.IT[X.thief.id].p:op.it,c=A&&cq(A),cT=cq(T);if(!A||!it||!X.IT[it.id]||!T.I.R.left||X.cur(T)!=="empty"||!cT||cT.gone)return false;if(X.thief&&X.thief.A===A)has=1;
  const s=T.I.g.scale.x,gp=[T.x-.29*s*Math.cos(T.yaw),.02,T.z+.29*s*Math.sin(T.yaw)],S2=[],n2=[],p0=at0(A);if(onFeet(A))for(let i=0;i<8;i++){const p=place(A,T,{m:"touch",p:"put",h:"R",d:.25,u:1},{x:p0.x,z:p0.z},n2);if(!p)break;n2.push(p);S2.push(p)}
  const fr=p=>p.act.z-T.z>Math.abs(p.act.x-T.x)*.7?1:0;S2.sort((a,b)=>fr(a)-fr(b));if(!S2.length)S2.push(null);
  const go=()=>best(Math.min(6,S2.length),v=>{const p=S2[v],t0=X.t,ts=t0+(has?.1:1.5);if(!has)X.ik(it.id,t0+.2,{m:"hand",c,h:"R"});const tb=p?goTo(A,c,ts,p,false):ts+.2;if(tb==null)return null;if(p)pose(c,tb+.05,A.per?"put":"eat");const td=tb+.5,tE=td+2;X.ik(it.id,td,{m:"fly",to:gp,t1:td+(p?.38:.7),h:p?.35:2});if(p)pose(c,td+.6,A.per?win?"cheer":"stand":"idle",1);if(A.per&&p)pose(c,tE,"stand");return{bad:clean([c],t0,tE,2),t0,ts,tb,td,tl:td+(p?.38:.7),tE,p}});
  // (he is still bent over it, the fish in his hand: he steps back and lets it by)
  let r=go();if(!r&&!has&&!A.per){const s0=X.snap(),h=at0(H),SL=W.actSl(H.I,"stand"),C=[];for(const d of[1.6,2.2,2.9])for(let k=0;k<12;k++){const a=k*PI/6,x=p0.x+Math.cos(a)*d,z=p0.z+Math.sin(a)*d*.8,yaw=Math.atan2(p0.x-x,p0.z-z)*.6;if(z<2&&Math.abs(x)<8.8&&W.posedFree(x,z,yaw,SL,[H,A],.05))C.push([x,z,yaw,hyp(x-h.x,z-h.z)])}C.sort((a,b)=>a[3]-b[3]);
   for(const q of C.slice(0,6)){const t1=goTo(H,hc,X.t+.05,{x:q[0],z:q[1],act:{x:q[0],z:q[1],yaw:q[2]}},true);if(t1!=null&&t1<X.t+2.2){X.t=t1+.05;if((r=go()))break}X.back(s0);r=null}}
  if(!r)return false;
  const{t0,ts,tb,td,tl,tE,p}=r;if(!has){F.snd(t0+.2,"pop");F.addFx("sparkle",t0+.2,t0+1.4,{a:A.I.R.head?"head":"top",c},{s:.8});F.tags.push({t0:t0+.3,t1:ts+.4,id:it.id,txt:it.label,at:{a:A.I.R.hand?"hand":A.I.R.head?"head":"top",c}});say(A,t0+.35,A.per?"هذي اللي تدورونها؟":"شوفوا وش لقيت!",1.3)}
  if(!has){const P=[];E.tall(c,t0,ts,P);still2(P,t0,ts,yaw0*.3,9,[A],1.05,[t0+.2,ts])}
  {const P=[],b=W.box(T),tc=td-.12,q=posAt(c,tb);E.tall(c,ts,tb,P);E.tall(c,tb,td,P);legs1(T,P);if(tc>ts+.4)still2(P,ts,tc,yaw0*.3,12,[A,T],1.05,[ts,tc]);still2([[b.x-.95,0,b.z-.5],[b.x+.95,0,b.z+.5],[b.x,1.7,b.z]],Math.max(ts,tc),tE,open1(b,W.A.filter(q=>q.per&&q!==A).map(q=>[q.x,q.z]).concat([[at(tb).x,at(tb).z],[q.x,q.z]]),cl(yaw0*.3+(q.x>b.x?-16:16),-30,30)),27,[T],1,[td+.4,tE-.1],3.4,[A,H])}
  paired(T,cT,win,tl,it,tE);if(p&&E.settle)E.settle(A,c,tE);else if(p){const q=posAt(c,tE);A.x=q.x;A.z=q.z;A.yaw=yawAt(c,tE)}bump();if(at(td).y<.06&&!X.held){pose(hc,td+.7,win?"cheer":"shocked",1);pose(hc,tE,"stand")}
  result(T,td+.75,oi);X.t=tE+.05;return true}
 // the pair is whole again (or it is some other shoe)
 function paired(T,cT,ok,tl,it,tE){if(ok){CF.state(cT,tl,"idle",.05);X.ik(it.id,tl,{m:"hide"});settled(T,CW.stateBox(T.I,"idle"));squish(T,tl+.02,.2);F.snd(tl,"pop");F.snd(tl+.12,"ding");F.pop(tl+.07,"كمل الزوج!",{a:"world",p:[T.x,1.5,T.z]},"#3ddc84");F.addFx("sparkle",tl+.02,tl+1.3,{a:"world",p:[T.x,.3,T.z]},{s:1.2})}
  else{F.pop(tl,"مو أختها!",{a:"world",p:[T.x,1.5,T.z]},"#ff4b5c");F.snd(tl,"snap");X.ik(it.id,tE-.1,{m:"poof"})}}
 const r1=()=>1/1.35,legs1=(T,P)=>{const b=W.box(T);P.push([b.x-b.hx,b.y0,b.z],[b.x+b.hx,Math.min(b.y1,3.2),b.z])};
 function still2(P,t0,t1,yw,pt,who,k,key,dm,co){const g=CF.fitD(P,yw,pt,32),l=[g.c[0],g.c[1]*.96,g.c[2]],d=Math.max(dm||5.6,g.d*(k||1.05));F.shots.push({t0,t1,a:CF.goodShot(W,l,yw,pt,d*1.03,32,who),b:CF.goodShot(W,l,yw+3,pt,d*.97,32,who),who,co:co||[],key,near:co?1:0})}
 /* ---- the jack ---- */
 function jack(op,oi){const T=op.a,cT=cq(T);if(!T||!T.I||live(T)||seated()||!opt.thing||T.sup||(T.y||0)>.05||lastTf(cT).rz||lastTf(cT).rx)return false;const B=W.box(T),w=isCar(T)?CF.wheelOf(W,T):null,cx=Math.cos(T.yaw),cz=-Math.sin(T.yaw),fp=T.fp,hx=(fp.x1-fp.x0)/2,hh=isCar(T)?.42:Math.min(.3,(B.y1-B.y0)*.3);if(hx<.3)return false;
  const M=opt.thing({k:"floorjack",s:.95});if(!M)return false;const e0=X.cur(T)==="flat"||w&&(w.x-T.x)*cx+(w.z-T.z)*cz<0?-1:1,ang=cl(.5/hx,.06,.24),L=[],s=.95;
  // under the end of it that has the flat wheel (or the other, if there is no room there); the handle points away from it
  for(const e of[e0,-e0])for(const dz of[0,.3,-.3,.6,-.6]){const ex=e*((e>0?fp.x1:-fp.x0)),ox=e*(Math.abs(ex)-.28),px=T.x+cx*ox+Math.sin(T.yaw)*dz,pz=T.z+cz*ox+Math.cos(T.yaw)*dz,ux=-cx*e,uz=-cz*e,yaw=at2(-uz,ux),a=at2(ux,uz);
   L.push({e,x:px,z:pz,a,yaw,off:(1.42+.95)*s,ign:[T].concat(T.riders),s:(e===e0?0:1.5)+Math.abs(dz)})}
  const C=stands(M,H,L);if(!C.length){dbg("jack: no place");return false}
  const r=best(Math.min(4,C.length),i=>{const q=C[i],t0=X.t,it=take(op,t0,isJack);const ta=goTo(H,hc,t0+.05,{x:q.hx,z:q.hz,act:{x:q.hx,z:q.hz,yaw:q.a}},false);if(ta==null)return null;const t1=way(t0,ta-.3);pose(hc,ta,"put");const td=ta+.42;if(it)X.ik(it,td,{m:"poof"});
   const c=cueFor(M,q.x+Math.sin(q.a)*-.9,q.z+Math.cos(q.a)*-.9,q.yaw,td);(c.engs=c.engs||[]).push([0,1e9,[H,T].concat(T.riders)]);(cT.engs=cT.engs||[]).push([td,1e9,[H,M]]);c.P.push({t:td+.3,x:c.P[0].x,z:c.P[0].z,y:0},{t:td+.8,x:q.x,z:q.z,y:0,ez:1});F.snd(td,"pop");F.snd(td+.35,"whoosh");F.addFx("dust",td+.3,td+1.1,{a:"world",p:[q.x,.05,q.z]},{s:.8,col:col()});pose(hc,td+.25,"push");
   const N=5,R0=r1(),tp=td+1,t2=Math.ceil((tp+.1)*1.35)/1.35,te=t2+N*R0,lift=[[0,.3],[t2,hh]];pose(hc,tp,"pump");c.grab={c:hc,t0:tp+.2,t1:te+.02,f:"grip"};const up=q.e*ang,hi=v=>{/* (how high that end is by then) */const o=CF.tfSl(T.sl,{s:lastTf(cT).s,rx:0,rz:v,y:0}).sl.filter(Boolean);return Math.min(...o.map(b=>b.y0))};
   let ok=0;for(const m of[1,.75,.5])if(W.posedFree(T.x,T.z,T.yaw,CF.tfSl(T.sl,{s:[1,1,1],rx:0,rz:up*m,y:0}).sl,[T,M].concat(T.riders),0)){ok=m;break}if(!ok)return null;
   for(let i=0;i<N;i++){const a=t2+i*R0,b=a+R0*.42,v=(i+1)/N*ok;tk(cT,a+.08,R0*.36,{rz:up*v},"out");lift.push([a+.08,hh+Math.abs(Math.sin(up*i/N*ok))*(hx*2-.4)],[b,hh+Math.abs(Math.sin(up*v))*(hx*2-.4)]);F.snd(b-.05,"snap");F.pop(a+.1,["هيييلا!","هوووب!","ارتفعي!","كمّل!","بعد وحدة!"][i],{a:"head",c:hc,dy:.9},"#ffe14d");F.addFx("spark1",b,b+.4,{a:"world",p:[q.x,.4,q.z]},{s:.25})}
   F.tracks.push({A:M,k:"lift",L:lift.map(p=>[p[0],p[1]/s])});F.addFx("sweat",t2+1,te,{a:"head",c:hc},{s:.5});let tE=te+1.1;const rz=up*ok;
   if(win){pose(hc,te+.05,"cheer",1);F.pop(te+.05,"ارتفعت!",{a:"world",p:[B.x,B.y1+.9,B.z]},"#3ddc84");F.snd(te+.05,"ding")}
   else{F.pop(te+.2,"طق طق…",{a:"world",p:[q.x,1.1,q.z]},"#ff8a1e");tk(cT,te+.35,.14,{rz:0},"in");lift.push([te+.35,lift[lift.length-1][1]],[te+.49,.3]);F.tracks[F.tracks.length-1].L=lift.map(p=>[p[0],p[1]/s]);boom(q.x,0,q.z,te+.49,.9);squish(T,te+.5,.1);pose(hc,te+.45,"shocked",1);F.pop(te+.55,"طااااخ!",{a:"world",p:[B.x,B.y1+.8,B.z]},"#ff4b5c");tE=te+1.7}
   pose(hc,tE,"stand");return{bad:clean([hc],t0,tE,2),t0,t1,ta,td,te,tE,q,c,rz}});
  if(!r)return false;const q=r.q,P=[];E.tall(hc,r.t1,r.tE,P);legs1(T,P);P.push([B.x,B.y1+.9,B.z]);still2(P,r.t1,r.tE,cl((q.a>0?1:-1)*16+yaw0*.2,-28,28),9,[H,T],1.03,[r.td,r.te]);result(T,r.te+.1,oi);X.t=r.tE+.05;done();
  const down=t=>{if(win)tk(cT,t,.4,{rz:0},"in");r.c.on[1]=t+.45;F.addFx("puff1",t+.4,t+1.3,{a:"world",p:[q.x,.3,q.z]},{s:.7,col:0xffffff})},nx=ops.slice(oi+1).filter(o=>!o.skip&&!o.auto),keep=win&&nx.length&&nx.every(o=>/^(remove|swap|repair|put|insert|open|spin|check|look|say|touch|hammer|pull|take|connect|tape|clean)$/.test(o.k)&&(!o.rig||o.rig==="act"));
  if(keep||!nx.length)F.late.push(down);else if(win){down(X.t);X.t+=.5;F.shots[F.shots.length-1].t1+=.55}else r.c.on[1]=r.tE+.1;return true}
 return{pump,jack,found,thief}}
return{sense,lost,meet,verb,FX,make,tint,icOf,isPump,isJack,hollow:A=>!!A&&!A.per&&!A.ani&&(car(A)||HOLLOW.test(A.k)||A.st0==="flat"),WORN,TINT}})();
