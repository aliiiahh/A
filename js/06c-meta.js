"use strict";
/* ===== META v4: achievements, lifetime stats, the titles they unlock, the achievements tab and the numbers on the home screen =====
   Everything is local to this device (localStorage fz_stats + fz_ach). Each player counts their own rounds from the shared game state. */
const Meta=(()=>{
 const SK="fz_stats",AK="fz_ach";
 const ld=k=>{try{const o=JSON.parse(ls(k)||"{}");return o&&typeof o==="object"&&!Array.isArray(o)?o:{}}catch(e){return{}}};
 let S=ld(SK),A=ld(AK);
 const save=()=>{ls(SK,JSON.stringify(S));ls(AK,JSON.stringify(A))};
 const inc=(k,n)=>{S[k]=(S[k]||0)+(n==null?1:n)},mx=(k,v)=>{S[k]=Math.max(S[k]||0,v|0)},cnt=k=>Object.keys(S[k]||{}).length;
 /* [id, icon, name, how, stat, goal, title it unlocks] */
 const L=[
  ["r1","🐣","أول فزعة","العب أول جولة","r",1],
  ["sv1","✅","أول نجاة","انجح في أول فزعة","sv",1],
  ["sv10","🧯","يد الإطفاء","انجح في ١٠ فزعات","sv",10],
  ["sv50","🦸","منقذ الحي","انجح في ٥٠ فزعة","sv",50,47],
  ["aw10","🍀","ابن الحظ","انجح بالحظ ١٠ مرات","aw",10,48],
  ["cf10","💥","خبير الخراب","خرّبها ١٠ مرات… عادي!","cf",10],
  ["bf5","🪃","بومرنغ","خلّ الخطة ترتد عليك ٥ مرات","bf",5,49],
  ["one5","🎯","قنّاص","انجح في ٥ جولات «غرض واحد بس»","one",5,50],
  ["hard3","💀","قلب الأسد","انجح في ٣ جولات صعبة","hard",3,51],
  ["tm5","⏱","تحت الضغط","انجح في ٥ جولات مؤقتة","tm",5],
  ["fast5","⚡","البرق","كن أسرع فزعة ناجحة ٥ مرات","fast",5,52],
  ["stk3","🔥","على نار","٣ نجاحات ورا بعض","stk",3],
  ["stk6","🌋","بركان","٦ نجاحات ورا بعض","stk",6,53],
  ["vt10","😂","مضحك الحفلة","اجمع ١٠ أصوات","vt",10,54],
  ["win1","👑","البطل","افز بحفلة","win",1],
  ["win5","🏆","الأسطورة","افز بـ٥ حفلات","win",5,55],
  ["host4","🎉","صاحب الديوانية","افتح حفلة فيها ٤ لاعبين أو أكثر","host4",1,56],
  ["join1","🤝","ولد الحارة","ادخل حفلة واحد من ربعك","join",1],
  ["gold1","🌟","لمسة ذهب","انجح بالغرض الذهبي","gold",1],
  ["chaos1","🌪","فنان الخراب","اكسب نقاط في جولة الخراب","chaos",1],
  ["blind1","🙈","على عماك","انجح في شنطة عمياء","blind",1],
  ["short1","🤐","قليل الكلام","انجح بخطة ثلاث كلمات","short",1],
  ["steal1","🏴","سارق الراس","اسرق نقطة من المتصدّر","steal",1],
  ["jk3","🃏","لاعب جوكر","استخدم الجوكرات الثلاثة","jk3",3],
  ["run10","❤️","نفسه طويل","اوصل الجولة ١٠ في محاولة لحالك","run",10,57],
  ["pts30","🧱","ما ينكسر","اجمع ٣٠ نقطة في محاولة لحالك","solo",30],
  ["day1","🗓","فزعة اليوم","خلّص تحدي اليوم","day",1],
  ["day7","📅","مدمن فزعة","خلّص تحدي اليوم ٧ أيام ورا بعض","dstk",7,58],
  ["perf","💯","يوم مثالي","خلّص تحدي اليوم بدون ولا خراب","perf",1],
  ["look10","🎨","ستايلي","غيّر شكلك ١٠ مرات في الاستوديو","look",10],
  ["fit1","💾","دولابي","احفظ طقم في الاستوديو","fit",1],
  ["rx20","🎭","جمهور حماسي","أرسل ٢٠ تفاعل وأنت تتفرج","rx",20],
  ["r100","🎖","مخضرم","العب ١٠٠ جولة","r",100,59],
  ["tw8","🎲","خبير المفاجآت","جرّب كل مفاجآت الجولات الثمان","twn",8,60],
  ["late1","🐢","آخر لحظة","خلّ الوقت يخلص عليك","late",1]
 ].map(a=>({id:a[0],ic:a[1],n:a[2],d:a[3],k:a[4],goal:a[5],tt:a[6]}));
 /* the developer's own achievement: it only exists on a device in developer mode (never listed or counted for anyone else) */
 const DV={id:"dev",ic:"👑",n:"سوّي اللعبة",d:"ما ينفتح إلا لصانع فزعة نفسه",k:"dev",goal:1,dev:1};
 const isDev=()=>{try{return typeof Dev!=="undefined"&&Dev.on()}catch(e){return false}},vis=()=>isDev()?[DV].concat(L):L;
 const ID={};L.forEach(a=>ID[a.id]=a);ID.dev=DV;
 const val=a=>a.k==="jk3"?cnt("jks"):a.k==="twn"?cnt("tws"):S[a.k]||0;
 /* ---- unlock toasts: one at a time, a little fanfare ---- */
 const Q=[];let busy=0;
 function pump(){if(busy||!Q.length)return;busy=1;const a=Q.shift(),t=$("#achT");if(!t){busy=0;return}
  t.classList.toggle("dev",!!a.dev);t.innerHTML='<i aria-hidden="true">'+a.ic+'</i><span><small>'+(a.dev?"👑 إنجاز أسطوري!":"🏆 إنجاز جديد!")+'</small><b></b>'+(a.tt?'<em></em>':'')+'</span>';t.querySelector("b").textContent=a.n;if(a.tt)t.querySelector("em").textContent="🎁 لقب جديد: «"+LK.TT[a.tt]+"»";
  t.classList.remove("on");void t.offsetWidth;t.classList.add("on");
  try{[523,659,784,1047].forEach((f,i)=>setTimeout(()=>Snd.beep(f,.12,"square",.06),i*90));navigator.vibrate&&navigator.vibrate([25,40,25,40,60])}catch(e){}
  setTimeout(()=>{t.classList.remove("on");setTimeout(()=>{busy=0;pump()},380)},3300)}
 function check(){let any=0;for(const a of L){if(A[a.id])continue;if(val(a)>=a.goal){A[a.id]=Date.now();Q.push(a);any=1}}save();if(any){pump();home();try{Prof.save({})}catch(e){}if(T.cur==="ach")render()}}
 /* ---- events ---- */
 function ev(type,x){x=x||{};
  if(type==="joker"){S.jks=S.jks||{};S.jks[x.j]=1}
  else if(type==="react")inc("rx");else if(type==="late")inc("late");else if(type==="look")inc("look");else if(type==="fit")inc("fit");else if(type==="join")inc("join");
  else if(type==="host")mx("host4",x.n>=4?1:0);
  check()}
 /* a round (and a game) as this player saw it on the scoreboard: counted once */
 function score(g,ps){const m=typeof me==="function"&&N.room?me():null;if(!m||N.tv)return;const id=m.peer,B=(g.rb||{})[id],key=(g.gid||"-")+":"+g.r;
  if(B&&B.length&&S.lastR!==key){S.lastR=key;inc("r");const c=B[0][0],tw=g.tw||"",win=tw==="chaos"?B[0][1]>0:c==="S"||c==="A",sc=g.sk?D.sc[matSc(g)]:null,md=sc&&sc.mode;
   if(c==="S")inc("sv");else if(c==="A")inc("aw");else{inc("cf");if(c==="F")inc("bf")}
   if(win){if(md==="one")inc("one");else if(md==="hard")inc("hard");else if(md==="timed")inc("tm");if(tw==="blind")inc("blind");if(tw==="short")inc("short");if(tw==="chaos")inc("chaos")}
   B.forEach(([k,v])=>{if(k==="Q")inc("fast");else if(k==="G")inc("gold");else if(k==="B")inc("steal");else if(k==="V")inc("vt",v)});
   if(tw){S.tws=S.tws||{};S.tws[tw]=1}mx("stk",(g.st||{})[id]||0)}
  /* the end of a game, a run or the daily challenge */
  const t=g.t||{},gk=g.gid||"-";
  if(!g.solo){const top=Object.keys(t).sort((a,b)=>t[b]-t[a])[0];if(top&&t[top]>=WIN&&S.lastG!==gk){S.lastG=gk;inc("games");if(top===id)inc("win")}}
  else if(g.over&&S.lastG!==gk){S.lastG=gk;const pts=t[id]||0;
   if(g.daily){const R=N.rec||{};if(R.first!==false){inc("day");mx("dstk",R.streak||Rules.dStreak());if(!/[CF]/.test(g.dg||""))mx("perf",1)}}
   else{inc("runs");mx("run",Rules.rn(g));mx("solo",pts)}}
  check()}
 /* ---- the achievements tab ---- */
 const NUM=n=>Number(n||0).toLocaleString("en-US");
 function render(){const hd=$("#ahd"),st=$("#ast"),gr=$("#agr");if(!hd)return;const V=vis(),got=V.filter(a=>A[a.id]).length,pc=Math.round(got/V.length*100);
  hd.innerHTML='<div class="ahb"><b dir="ltr">'+got+' / '+V.length+'</b><span>'+pc+'%</span></div><div class="abar"><i style="width:'+pc+'%"></i></div>';
  const ST=[["🎮","جولات",S.r],["✅","نجاة",S.sv],["🍀","بالحظ",S.aw],["💥","خراب",S.cf],["👑","فوز بحفلة",S.win],["😂","تصويت",S.vt],["🔥","أطول سلسلة",S.stk],["❤️","أفضل محاولة",Rules.best()],["🗓","تحديات اليوم",S.day],["📅","أيام ورا بعض",Rules.dStreak()]];
  st.textContent="";ST.forEach((x,i)=>{const c=el("div","asc");c.style.setProperty("--i",i);c.appendChild(el("i","",x[0]));c.appendChild(el("b","",NUM(x[2])));c.appendChild(el("small","",x[1]));st.appendChild(c)});
  gr.textContent="";V.slice().sort((a,b)=>(b.dev?1:0)-(a.dev?1:0)||(A[b.id]?1:0)-(A[a.id]?1:0)||(val(b)/b.goal)-(val(a)/a.goal)).forEach((a,i)=>{const on=!!A[a.id],v=Math.min(a.goal,val(a)),c=el("div","acd"+(on?" on":"")+(a.dev?" dev":""));c.style.setProperty("--i",Math.min(i,14));
   c.appendChild(el("i","aic",on?a.ic:"🔒"));const tx=el("div","atx");tx.appendChild(el("b","",a.n));tx.appendChild(el("small","",a.d));
   if(!on&&a.goal>1){const p=el("div","apr");const f=el("i");f.style.width=Math.round(v/a.goal*100)+"%";p.appendChild(f);p.appendChild(el("span","",v+"/"+a.goal));tx.appendChild(p)}
   if(a.tt)tx.appendChild(el("em","att","🎁 لقب «"+LK.TT[a.tt]+"»"));c.appendChild(tx);if(on){const d=new Date(A[a.id]);c.appendChild(el("small","adt",d.getDate()+"/"+(d.getMonth()+1)))}gr.appendChild(c)})}
 /* ---- the home screen: the daily badge and three numbers ---- */
 function home(){const h=$("#hst"),dn=$("#dnew");if(dn){const done=!!Rules.dDone();dn.textContent=done?"✓":"جديد";dn.classList.toggle("done",done)}
  if(!h)return;const V=vis(),got=V.filter(a=>A[a.id]).length,b=Rules.best(),ds=Rules.dStreak();h.innerHTML="";
  [["🏆",got+"/"+V.length,"ach"],["❤️",b?String(b):"—",""],["🔥",String(ds),""]].forEach(([i,v,go],k)=>{const x=el(go?"button":"span","hsi");if(go){x.type="button";x.onclick=()=>tabTo("ach")}x.title=["الإنجازات","أفضل محاولة لحالك","أيام تحدي اليوم ورا بعض"][k];x.innerHTML='<i aria-hidden="true">'+i+'</i><b dir="ltr">'+v+'</b><small>'+["إنجازات","أفضل رقم","أيام ورا بعض"][k]+'</small>';h.appendChild(x)})}
 home();
 /* developer mode switched on (or found on at load): the developer's achievement unlocks once, with its own fanfare */
 function dev(){if(isDev()&&!A.dev){A.dev=Date.now();save();Q.unshift(DV);setTimeout(pump,900)}home();if(T.cur==="ach")render()}
 return{L,ev,score,render,home,dev,byId:id=>ID[id],has:id=>!!A[id],stats:()=>S,vis,
  /* tests: start clean, or with everything unlocked */
  reset(){S={};A={};save();home()},unlockAll(){L.forEach(a=>{A[a.id]=A[a.id]||Date.now()});save();home()}};
})();
