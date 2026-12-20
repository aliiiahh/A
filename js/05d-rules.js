"use strict";
/* ===== RULES v4: round twists, jokers, a scoring breakdown everybody can read, streaks, solo hearts, daily challenge, awards =====
   The host owns every rule: it draws the twist, scores the round and writes the result into the game state (g). Guests only draw it. */
const TWS={
 x2:{ic:"🔥",t:"جولة دبل",d:"كل نقطة تاخذها هالجولة تصير نقطتين!"},
 gold:{ic:"🌟",t:"الغرض الذهبي",d:"فيه غرض ذهبي بالشنطة: استخدمه وانجح وخذ +٢… بس يمكن يكون فخ!"},
 short:{ic:"🤐",t:"ثلاث كلمات بس",d:"خطتك لازم تكون ٣ كلمات أو أقل. قل اللي عندك باختصار!"},
 chaos:{ic:"💥",t:"جولة الخراب",d:"انقلبت الآية: اللي يخرّبها أكثر ياخذ نقاط أكثر!"},
 robin:{ic:"🏹",t:"روبن هود",d:"الأخير بالترتيب ياخذ نقاطه دبل هالجولة!"},
 bounty:{ic:"🎯",t:"راس المتصدّر",d:"اللي يجيب نقاط أكثر من المتصدّر يسرق منه نقطة!"},
 speed:{ic:"⚡",t:"سباق",d:"أسرع فزعة ناجحة تاخذ +٢ بدل +١!"},
 blind:{ic:"🙈",t:"شنطة عمياء",d:"الأغراض مخفية! اختر على عماك وشوف وش يطلع لك."}};
const TWK=Object.keys(TWS),TW_SOLO=["x2","gold","short","chaos","blind"];
/* jokers: each one once per game (a solo run recharges them every 5 rounds) */
const JKS={h:{ic:"🔎",t:"لمحة",d:"يكشف لك غرض صح من الشنطة"},s:{ic:"🔄",t:"شنطة جديدة",d:"يبدّل كل الأغراض اللي بالشنطة"},x:{ic:"✖️2",t:"دبل",d:"يضاعف نقاطك هالجولة"}};
/* one breakdown line = [code, points]. The codes are what the scoreboard draws as chips */
const BK={S:["✅","نجاة"],A:["🍀","بالحظ"],C:["💥","خربت"],F:["🪃","ارتدّت"],H:["💀","صعبة"],G:["🌟","ذهبي"],Q:["⚡","الأسرع"],V:["😂","تصويت"],K:["🔥","على نار"],
 J:["✖️2","جوكر"],X:["🔥","جولة دبل"],R:["🏹","روبن هود"],B:["🎯","سرقة"],b:["🎯","انسرق"]};
const OCC={saved:"S",absurd_win:"A",chaotic_fail:"C",backfire:"F"};
const Rules={
 HP:3,DAILY:5,
 rn(g){return Math.max(1,((g&&g.r)||0)-((g&&g.r0)||0))},
 gid(){return Math.random().toString(36).slice(2,8)},
 /* ---- twists (host) ---- */
 pickTw(g,r){if(!g||g.daily)return g&&g.daily&&r-(g.r0||0)===this.DAILY?"x2":"";
  const cf=N.cfg;if(cf&&cf.tw===false)return "";if(this.rn(Object.assign({},g,{r}))<2||g.tw)return "";
  try{if(window.FZ_NOTW||ls("fz_notw")==="1")return ""}catch(e){}
  if(Math.random()>.42)return "";const pool=g.solo?TW_SOLO:TWK;return pool[Math.random()*pool.length|0]},
 /* the golden item: a good item or the bag's one trap (every bag has both), the same for everybody */
 pickGold(sc){const a=(sc.good||[]).concat((sc.bad||[]).slice(0,1)).filter(id=>getItem(id));return a.length?a[Math.random()*a.length|0]:""},
 tw(){const g=N.gl||N.lastG;return g&&g.tw&&TWS[g.tw]?g.tw:""},
 /* ---- plan words (the «three words» twist) ---- */
 words(t){return String(t||"").split(/\s+/).filter(w=>/[\u0621-\u064Aa-zA-Z0-9\u0660-\u0669]/.test(w)).length},
 /* ---- jokers (local; the double travels with the plan as s.j) ---- */
 jkey(){const g=N.gl||N.lastG||{};const base=(g.gid||N.code||"solo")+"";return g.solo&&!g.daily?base+":"+Math.floor((this.rn(g)-1)/5):base},
 jget(){let o=null;try{o=JSON.parse(sessionStorage.getItem("fz_jk")||"null")}catch(e){}return o&&o.k===this.jkey()?o:{k:this.jkey(),u:{}}},
 jused(j){return !!this.jget().u[j]},
 juse(j){const o=this.jget();o.u[j]=1;try{sessionStorage.setItem("fz_jk",JSON.stringify(o))}catch(e){}},
 /* ---- scoring (host) ---- */
 score(g,ps){const t=Object.assign({},g.t),st=Object.assign({},g.st||{}),gs=JSON.parse(JSON.stringify(g.gs||{})),rp={},rb={},tw=g.tw||"",by=id=>ps.find(x=>x.peer===id);
  const sc=D.sc[matSc(g)],res={},o=(g.o||[]).filter(id=>{const p=by(id);return p&&p.presence.s&&p.presence.s.r===g.r});
  const S=id=>gs[id]=gs[id]||{s:0,a:0,f:0,b:0,v:0,q:0,k:0,g:0,x:0,j:0,r:0,n:0};
  o.forEach(id=>{const p=by(id),s=p.presence.s,oc=planFor(g,p).outcome,base=(tw==="chaos"?{backfire:2,chaotic_fail:1,absurd_win:1}:{saved:2,absurd_win:1})[oc]||0,
    win=tw==="chaos"?base>0:(oc==="saved"||oc==="absurd_win"),B=[[OCC[oc]||"C",base]];
   if(oc==="saved"&&sc.mode==="hard"&&tw!=="chaos")B.push(["H",1]);
   if(tw==="gold"&&g.gi&&win&&(s.i||[]).includes(g.gi)){B.push(["G",2]);S(id).g++}
   const x=S(id);x.n++;if(oc==="saved")x.s++;else if(oc==="absurd_win")x.a++;else{x.f++;if(oc==="backfire")x.b++}
   res[id]={oc,win,B,j:s.j==="x2"&&!x.j}});
  /* the fastest plan that worked (the plans run in the order they arrived) */
  if(o.length>1){const f=o.find(id=>res[id].win);if(f){res[f].B.push(["Q",tw==="speed"?2:1]);S(f).q++}}
  ps.forEach(p=>{const v=p.presence.v;if(v&&v.r===g.r&&v.f!==p.peer&&res[v.f])res[v.f].v=(res[v.f].v||0)+1});
  const prior=id=>t[id]||0,ids=Object.keys(res);
  ids.forEach(id=>{const r=res[id];if(r.v){r.B.push(["V",r.v]);S(id).v+=r.v}
   st[id]=r.win?(st[id]||0)+1:0;S(id).k=Math.max(S(id).k,st[id]);if(st[id]>=3)r.B.push(["K",1])});
  /* multipliers double what is there so far; each shows as its own line so the total always adds up */
  const sum=B=>B.reduce((a,x)=>a+x[1],0);
  const pts=Object.keys(t).concat(ids),lo=Math.min(...ids.map(prior)),hi=Math.max(...pts.map(prior));
  ids.forEach(id=>{const r=res[id];let v=sum(r.B);
   if(r.j){if(v>0)r.B.push(["J",v]);v=sum(r.B);S(id).j=1}
   if(tw==="x2"&&v>0){r.B.push(["X",v]);v=sum(r.B)}
   if(tw==="robin"&&v>0&&ids.length>1&&prior(id)===lo&&lo<hi)r.B.push(["R",v])});
  /* bounty: beat the leader's round and take a point off them */
  if(tw==="bounty"){const L=Object.keys(t).filter(id=>prior(id)===hi&&hi>0).sort()[0];
   if(L){const lv=res[L]?sum(res[L].B):0;let pool=prior(L)+lv;ids.forEach(id=>{if(id===L||pool<=0)return;if(sum(res[id].B)>lv){res[id].B.push(["B",1]);S(id).x++;pool--;(res[L]=res[L]||{B:[],win:false}).B.push(["b",-1])}})}}
  for(const id in res){rp[id]=sum(res[id].B);rb[id]=res[id].B;t[id]=Math.max(0,(t[id]||0)+rp[id])}
  const out={t,rp,rb,st,gs};
  /* solo: a failure costs a heart; the run ends at zero. The daily challenge ends after its rounds */
  if(g.solo){const me=o[0],r=me&&res[me];if(g.daily){if(this.rn(g)>=this.DAILY)out.over=1;out.dg=(g.dg||"")+(r?r.B[0][0]:"C")}
   else{let hp=g.hp==null?this.HP:g.hp;if(r&&!r.win)hp--;out.hp=Math.max(0,hp);if(out.hp<=0)out.over=1}}
  return out},
 /* ---- end-of-game awards (from the game stats) ---- */
 awards(g,ps){const gs=g.gs||{},t=g.t||{},nm=id=>{const p=ps.find(x=>x.peer===id);return p?p.presence:null},A=[];
  const top=(k,min)=>{let best=null,bv=min;for(const id in gs){const v=gs[id][k]||0;if(!nm(id))continue;if(v>bv||v===bv&&best&&v>=min&&(t[id]||0)>(t[best]||0)){bv=v;best=id}}return best?[best,bv]:null};
  const W=Object.keys(t).filter(id=>nm(id)).sort((a,b)=>t[b]-t[a])[0];const en=I18N.en();if(W)A.push(["👑","بطل الحفلة",W,t[W]+(en?" pts":" نقطة")]);
  [["v","😂","ملك الضحك",1,"صوت","votes"],["s","🧠","العقل المدبّر",1,"نجاة","saves"],["a","🍀","المحظوظ",1,"ضربة حظ","lucky breaks"],["f","💥","ملك الخراب",1,"كارثة","disasters"],["q","⚡","البرق",1,"مرة أسرع واحد","× fastest"],["k","🔥","السلسلة النارية",2,"نجاحات ورا بعض","wins in a row"],["x","🎯","القنّاص",1,"سرقة","steals"],["g","🌟","لمسة الذهب",1,"غرض ذهبي","golden items"],["r","🎭","نجم الجمهور",3,"تفاعل","reactions"]]
   .forEach(([k,ic,ti,min,u,ue])=>{const b=top(k,min);if(b)A.push([ic,ti,b[0],b[1]+(en?(ue[0]==="×"?"":" ")+ue:" "+u)])});
  return A.slice(0,8)},
 /* ---- daily challenge: the same five disasters for everybody on the same day ---- */
 today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")},
 dnum(day){const[y,m,d]=day.split("-").map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,0,1))/864e5)+1},
 dailySc(day,k){if(!window.SCN)return null;let h=2166136261;for(const c of day+"#fz")h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;
  for(let a=0;a<40;a++){const raw=SCN.get((h+k*997+a*131)%SCN.count,AIDS()),c=raw&&cleanAi(raw);if(c){c.env=raw.env;return c}}return null},
 dGet(){try{const o=JSON.parse(ls("fz_daily")||"{}");return o&&typeof o==="object"?o:{}}catch(e){return{}}},
 dDone(day){return this.dGet()[day||this.today()]||null},
 /* the share card: a line of squares, Wordle style */
 dGrid(dg){const M={S:"🟩",A:"🟨",C:"🟥",F:"💥"};return String(dg||"").split("").map(c=>M[c]||"⬛").join("")},
 dShare(day,pts,dg){return (I18N.en()?"faz3ah daily #":"فزعة اليوم #")+this.dnum(day)+" · "+pts+(I18N.en()?" pts":" نقطة")+"\n"+this.dGrid(dg)+"\n"+QB().replace(/#$/,"")},
 dSave(day,pts,dg){const o=this.dGet();const first=!o[day];if(first)o[day]={p:pts,g:dg};const ks=Object.keys(o).sort();while(ks.length>60)delete o[ks.shift()];ls("fz_daily",JSON.stringify(o));
  /* streak: consecutive days with a finished challenge */
  let n=0;const d=new Date(day+"T12:00:00");for(;;){const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");if(!o[k])break;n++;d.setDate(d.getDate()-1)}
  return{first,streak:n}},
 dStreak(){const o=this.dGet();let n=0;const d=new Date();if(!o[this.today()])d.setDate(d.getDate()-1);for(;;){const k=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");if(!o[k])break;n++;d.setDate(d.getDate()-1)}return n},
 /* ---- solo record ---- */
 best(){return +ls("fz_best")||0},
 setBest(v){const b=this.best();if(v>b){ls("fz_best",String(v));return true}return false}};
