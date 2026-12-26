"use strict";
/* ===== PEOPLE3D: everybody who acts in the 3D scenes =====
   A person is a real skeleton (hips, knees, ankles, spine, neck, shoulders, elbows, hands) dressed in parts that are baked into a few
   meshes, and CLOTH that is worked out on every frame from the two legs inside it:
   - the walk: the feet are planted on the floor along the path he really walks (cine3d-film gait()), two-bone IK bends the knees, the
     hips bob and sway over the standing leg. No foot slides, whatever the speed, the turn or the size of the walker;
   - the cloth (thobe, abaya, gown, bisht, cape) is a tube of rings hung on the legs: every ring goes round both legs where they are now
     AND where they were a moment ago, so the front follows the knee, the back trails the heel, the hem swings, and no leg comes through;
   - every pose stands on its own feet (IK), and poses blend joint by joint;
   - for the checks (who touches whom) a person is a short list of boxes on his joints (R.px, R.skb), not his hundreds of parts.
   Everything is a pure function of time. Kinds and their looks: LOOK. The parts are baked by bake3d.js; things live in the kinds files. */
const PPL=(()=>{
const H=MD3.H,{GEO,grp,shade,rnd,hex}=H,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot,max=Math.max,min=Math.min;
const{Bake,loft,mantle,label,vmat,lc,mixC,ez,mix,cl,two}=BK3;let T=null;
/* the bones: half the hips' width, their height, thigh, shin, ankle above the sole; ball of the foot and heel from the ankle */
const HX=.2,HY=1.5,TH=.72,SH=.70,AN=.08,BALL=.2,HEEL=.11,TOE=.34;
/* =====================================================================================
   WHO THEY ARE
   ===================================================================================== */
const SKIN=[0xc98f62,0xb47a50,0xd9a273,0x9c6a45];
const LOOK={
 man:{dress:"thobe",body:0xf6f3ec,head:"shemagh",beard:0x422d1e,feet:"sandal"},
 elder:{dress:"thobe",body:0xe9e2d0,head:"shemagh",beard:0xeeeeee,bt:"long",stoop:.18,cane:1,feet:"sandal",vest:0x6b5a48},
 guest:{dress:"thobe",body:0xf2efe8,head:"ghutra",beard:0x422d1e,bt:"goatee",feet:"sandal",watch:1,beads:1},
 groom:{dress:"thobe",body:0xf8f6f0,head:"shemagh",beard:0x38291f,bt:"goatee",bisht:0x1c1a1e,feet:"shoe",flower:1},
 boss:{dress:"thobe",body:0xf2efe8,head:"ghutra",beard:0x3a2a1c,bt:"tash",bisht:0x6b4a2a,glasses:1,feet:"shoe",watch:1},
 woman:{dress:"abaya",body:0x17161b,head:"hijab",hcol:0x17161b,trim:0xc9a24a,lash:1,feet:"flat",bag:0x9c3b4a},
 grandma:{dress:"abaya",body:0x3a2f45,head:"hijab",hcol:0x5a4866,dots:0xd7b9d9,stoop:.2,glasses:1,feet:"flat",hair:0xdedede,lash:1},
 bride:{dress:"gown",body:0xfbf8f2,head:"veil",hcol:0x3a2414,trim:0xe8d9b0,lash:1,blush:1,feet:"flat",fcol:0xf2ead8},
 boy:{dress:"pants",body:0x2f6fd8,legs:0x3a4a66,head:"cap",hcol:0xd3262b,scale:.64,hair:0x402b1d,feet:"sneaker",fcol:0xd3262b,blush:1,num:"٩"},
 girl:{dress:"frock",body:0xf06aa8,head:"hair",hcol:0x3a2414,scale:.6,feet:"flat",fcol:0xc9303c,blush:1,lash:1,legs:0xf7f1ea},
 police:{dress:"pants",body:0x7d7a55,legs:0x5c5a3d,head:"beret",hcol:0x2d3a1f,belt:1,beard:0x38291f,bt:"tash",feet:"boot",fcol:0x1d1d22},
 security:{dress:"pants",body:0x2b3142,legs:0x1f2330,head:"cap",hcol:0x15161a,hair:0x38291f,belt:1,beard:0x38291f,bt:"stubble",feet:"boot",fcol:0x15161a},
 worker:{dress:"pants",body:0x2f5fa8,legs:0x2f5fa8,head:"helmet",hcol:0xf5c518,vest:0xff7a1e,beard:0x422d1e,bt:"tash",feet:"boot",fcol:0x8a5a2c,glove:0xe0a93a},
 chef:{dress:"pants",body:0xf7f7f7,legs:0x3a3a44,head:"toque",hcol:0xffffff,hair:0x422d1e,beard:0x422d1e,bt:"curl",feet:"shoe",apron:0xf2f2f2},
 dj:{dress:"pants",body:0x7a2fd8,legs:0x1f2030,head:"phones",hcol:0x15161a,hair:0x15161a,feet:"sneaker",fcol:0x3ddc84,beard:0x15161a,bt:"goatee",shades:1,chain:1}};
/* the look of one person: his kind, a colour the scene gives him, and what his seed makes of him (two men are never twins) */
function lookOf(kind,opt){const L=Object.assign({},LOOK[kind]||LOOK.man),sd=opt.seed|0,q=k=>rnd(sd*1.37+k*17.3);L.kind=LOOK[kind]?kind:"man";
 L.sk=opt.hero?SKIN[0]:L.skc!=null?L.skc:SKIN[abs(sd)%SKIN.length];let v="";
 if(opt.hero){Object.assign(L,{head:"shemagh",bt:"goatee",body:0xf8f6f0,feet:"sneaker",fcol:hex(opt.hero),cape:hex(opt.hero),roll:1,watch:1,tie:1});v="hero"+L.cape}
 else if(L.kind==="man"){const a=q(1),b=Math.floor(q(2)*6),c=Math.floor(q(3)*5);L.head=a<.6?"shemagh":a<.82?"ghutra":"taqiyah";L.body=[0xf6f3ec,0xf6f3ec,0xe4d9c0,0xcfd8e2,0xf6f3ec,0xddd6cc][b];L.bt=["full","goatee","tash","full","stubble"][c];L.watch=q(4)<.4;L.hair=0x3a2a20;v=[L.head,b,c,L.watch?1:0].join()}
 else if(L.kind==="woman"){const b=Math.floor(q(2)*4);L.hcol=[0x17161b,0x8a6f5c,0x7d4a5c,0x2f3f5c][b];L.trim=[0xc9a24a,0xd8b48c,0xe08aa2,0x7fb0d8][b];L.bag=[0x9c3b4a,0x7a4a2a,0x2f2f38,0xb98a3a][b];v="w"+b}
 else if(L.kind==="boy"){const b=Math.floor(q(2)*3);L.body=[0x2f6fd8,0x1f8a4c,0xf5a524][b];L.hcol=[0xd3262b,0xf4f4f0,0x2f6fd8][b];L.fcol=[0xd3262b,0xf4f4f0,0x3a86ff][b];v="b"+b}
 else if(L.kind==="girl"){const b=Math.floor(q(2)*3);L.body=[0xf06aa8,0x8f6be0,0xffb02e][b];v="g"+b}
 if(opt.c){L.body=hex(opt.c);v+="c"+L.body}
 L.key=L.kind+"|"+v+"|"+L.sk;return L}
/* =====================================================================================
   WHAT THEY WEAR: every joint's parts, baked (once per look)
   joints: sp trunk · pv hips · hd head · ua upper arm · fa forearm (faL/faR one side only) · th thigh · sh shin · ft foot
   ===================================================================================== */
const TR=[[-.13,.47,.38],[.1,.465,.372],[.35,.472,.378],[.58,.488,.385],[.74,.5,.378],[.85,.488,.36],[.93,.43,.31],[1.0,.31,.25],[1.05,.21,.19],[1.1,.16,.16]];
/* a point on the front (or back) of the trunk at x,y, lifted off it, and how it is turned there */
function on(x,y,off,back){let i=0;while(i<TR.length-2&&TR[i+1][0]<y)i++;const u=cl((y-TR[i][0])/(TR[i+1][0]-TR[i][0]),0,1),rx=mix(TR[i][1],TR[i+1][1],u),rz=mix(TR[i][2],TR[i+1][2],u),z=rz*Math.sqrt(max(.02,1-x*x/(rx*rx))),nx=x/(rx*rx),nz=z/(rz*rz),l=hyp(nx,nz)||1,o=off||0,s=back?-1:1;return{p:[x+nx/l*o,y,s*(z+nz/l*o)],r:[0,s*Math.atan2(nx,nz)+(back?PI:0),0]}}
const wide=(k,d)=>TR.map(q=>[q[0],q[1]*k+(d||0),q[2]*k+(d||0)]);
function dress(L){const J={},j=k=>J[k]||(J[k]=new Bake()),sp=j("sp"),hd=j("hd"),ua=j("ua"),fa=j("fa"),th=j("th"),sh=j("sh"),ft=j("ft"),sk=L.sk,c=L.body,skirt=L.dress!=="pants",dk=shade(c,-.16),lt=shade(c,.12);
 /* ---- trunk, shoulders, sleeves ---- */
 sp.lo(TR,24,c);two(s=>sp.sp(.17,c,[s*.5,.79,0],[1.05,.98,1]));
 sp.cy(.125,.15,.24,sk,[0,1.09,0]);
 ua.lo([[-.7,.142,.148],[-.45,.15,.156],[-.2,.162,.168],[-.04,.168,.174],[.04,.152,.16],[.095,.108,.118],[.12,.02,.02]],14,c);
 const roll=L.roll||L.kind==="boy"||L.kind==="girl";
 fa.sp(.148,roll?sk:c,[0,0,0]);
 if(roll){if(L.kind==="boy"||L.kind==="girl"){ua.v={};ua.lo([[-.7,.1,.1],[-.36,.118,.118],[-.3,.12,.12]],12,sk);ua.lo([[-.4,.176,.18],[-.2,.17,.175],[-.04,.17,.176],[.04,.154,.162],[.095,.108,.118],[.12,.02,.02]],14,c);ua.lo([[-.42,.18,.184],[-.37,.182,.186]],14,lt);fa.v={};fa.sp(.103,sk,[0,0,0])}
  else{fa.v={};fa.sp(.142,c,[0,.01,0]);fa.lo([[-.2,.158,.162],[-.02,.156,.16]],14,lt);fa.lo([[-.21,.15,.154],[-.13,.166,.17]],14,dk)}
  fa.lo([[-.54,.078,.082],[-.35,.095,.1],[-.1,.108,.112],[.02,.104,.108]],12,sk)}
 else{const w=L.dress==="abaya"?1.38:1;fa.lo([[-.52,.15*w,.156*w],[-.3,.146*(1+(w-1)*.6),.15*(1+(w-1)*.6)],[-.02,.146,.15]],14,c);fa.lo([[-.54,.148*w,.154*w],[-.46,.156*w,.162*w]],14,L.trim||(skirt?lt:dk));fa.cy(.076,.082,.14,sk,[0,-.52,0])}
 const jf=j("faL");if(L.watch){jf.to(.092,.022,0x2a2a30,[0,-.5,0],[PI/2,0,0],0,"s");jf.cy(.05,.05,.03,0xe8c25a,[.095,-.5,0],[0,0,PI/2],"s")}
 /* ---- fronts ---- */
 const pocket=(x,y,w,h,col)=>{const o=on(x,y,.012);sp.rb(w,h,.02,.015,col,o.p,o.r);const q=on(x,y+h*.42,.02);sp.bx(w,h*.2,.022,shade(col,-.12),q.p,q.r)},
  btn=(x,y,col,r,v)=>{const o=on(x,y,.02);sp.sp(r||.024,col,o.p,[1,1,.6],v)};
 if(L.dress==="thobe"){sp.lo([[1.0,.215,.205],[1.13,.172,.17]],18,lt);sp.lo([[1.115,.178,.176],[1.14,.17,.168]],18,dk);
  for(let y=.44;y<1.0;y+=.08){const o=on(0,y,.004);sp.bx(.085,.084,.02,lt,o.p)}[.48,.64,.8,.95].forEach(y=>btn(0,y,0xcfc4ae));
  pocket(.24,.7,.17,.17,lt);const o=on(.27,.79,.03);sp.cy(.012,.012,.12,0x2f4fb0,o.p,[.05,0,.06],"s");sp.sp(.016,0xe8c25a,[o.p[0],o.p[1]+.06,o.p[2]],null,"s");
  if(!roll)two(s=>{(s>0?jf:j("faR")).sp(.022,0xd9b24a,[s*.155,-.5,0],null,"s")});
  if(L.vest){sp.lo([[-.02,.5,.41]].concat(wide(1.03,.014).slice(1,7)),24,L.vest,{a0:PI/2+.3,a1:PI*2.5-.3},null,null,"d");two(s=>{for(let y=.1;y<.95;y+=.12){const o=on(s*.14,y,.026);sp.bx(.03,.13,.02,shade(L.vest,.22),o.p,o.r)}})}
  if(L.flower){const o=on(.27,.84,.05);[0,1,2,3,4].forEach(i=>sp.sp(.032,0xd3262b,[o.p[0]+cos(i*1.26)*.035,o.p[1]+sin(i*1.26)*.035,o.p[2]]));sp.sp(.024,0xffd23a,[o.p[0],o.p[1],o.p[2]+.02])}}
 if(L.dress==="abaya"){sp.lo([[1.0,.21,.2],[1.1,.17,.168]],16,c);for(let y=-.08;y<1.0;y+=.09){const o=on(0,y,.006);sp.bx(.05,.094,.018,L.trim||dk,o.p)}
  if(L.bag){const b=j("faL");b.to(.15,.018,shade(L.bag,-.2),[.0,-.46,0],[0,PI/2,0],PI*2,"s",[1,1.2,1]);b.rb(.34,.26,.13,.04,L.bag,[.0,-.72,0],[0,PI/2,0],"s");b.rb(.35,.09,.14,.03,shade(L.bag,-.15),[0,-.62,0],[0,PI/2,0],"s");b.sp(.028,0xe8c25a,[.075,-.66,0],null,"s")}}
 if(L.dress==="gown"){for(let i=0;i<26;i++){const a=rnd(i*3+1)*2-1,y=.05+rnd(i*7)*.8,o=on(a*.36,y,.012,i%3===0);sp.sp(.017,0xffffff,o.p,null,"s")}sp.to(.2,.022,L.trim,[0,1.0,.02],[PI/2,0,0],0,"s");[0,1,2,3,4,5,6].forEach(i=>{const a=PI*.18+i*PI*.107;sp.sp(.026,0xf4f0ff,[cos(a)*.24,.94-sin(a)*.03,sin(a)*.21+.05],null,"s")});sp.lo([[.0,.475,.38],[.09,.478,.382]],24,L.trim)}
 if(L.dress==="frock"){sp.lo([[.02,.476,.382],[.12,.48,.386]],24,shade(c,-.3));two(s=>{const o=on(s*.14,.92,.03);sp.sp(.12,0xffffff,o.p,[1,.55,.35],"",[0,0,s*.5])});[.3,.48,.66].forEach(y=>btn(0,y,0xffffff,.028));const o=on(0,.06,-.05,1);two(s=>sp.sp(.13,shade(c,-.3),[s*.13,.08,o.p[2]-.09],[1,.6,.4],"",[0,0,s*.4]));sp.sp(.05,shade(c,-.42),[0,.08,o.p[2]-.13])}
 if(L.kind==="boy"){sp.lo([[1.0,.21,.2],[1.05,.19,.18]],16,0xffffff);sp.lo([[.52,.49,.388],[.62,.494,.39]],24,0xffffff)}
 if(L.kind==="police"||L.kind==="security"){const cb=L.kind==="police"?0xd4a531:0xc9ced8;
  two(s=>{pocket(s*.24,.68,.18,.17,shade(c,.05));sp.rb(.2,.035,.13,.015,L.kind==="police"?shade(c,-.35):0x15161a,[s*.42,.975,0],[0,0,-s*.42]);sp.sp(.026,cb,[s*.42,1.0,0],[1,.6,1],"s");const o=on(s*.1,.96,.02);sp.bx(.12,.07,.02,dk,o.p,[0,0,s*.7])});
  const o=on(.25,.83,.03);sp.cy(.055,.055,.02,cb,o.p,[PI/2,0,-o.r[1]],"s",6);[.36,.52,.86].forEach(y=>btn(0,y,cb,.02,"s"));
  const w=on(-.3,.86,.04);sp.rb(.08,.13,.05,.015,0x15161a,w.p,w.r);sp.cy(.008,.008,.12,0x15161a,[w.p[0]-.02,w.p[1]+.11,w.p[2]],null,"");
  if(L.kind==="police"){sp.to(.14,.018,cb,[-.52,.62,.05],[0,PI/2,0],PI*2,"s",[1,1.5,1])}}
 if(L.belt){sp.lo([[.0,.478,.385],[.12,.482,.389]],24,0x15161a);const o=on(0,.06,.02);sp.rb(.15,.11,.03,.02,0xd4a531,o.p,null,"s");two(s=>{const q=on(s*.34,.03,.05);sp.rb(.11,.16,.09,.02,0x1f2026,q.p,q.r)})}
 if(L.kind==="worker"){sp.lo(wide(1.045,.01).slice(1,7),24,L.vest,{a0:PI/2+.16,a1:PI*2.5-.16},null,null,"d");
  sp.lo([[.3,.51,.415],[.38,.512,.417]],24,0xe8ff5a,{a0:PI/2+.17,a1:PI*2.5-.17},null,null,"d");two(s=>{for(let y=.42;y<.93;y+=.1){const o=on(s*.25,y,.045);sp.bx(.075,.105,.02,0xe8ff5a,o.p,o.r);const b=on(s*.25,y,.045,1);sp.bx(.075,.105,.02,0xe8ff5a,b.p,b.r)}});
  sp.lo([[1.0,.21,.2],[1.08,.18,.18]],16,dk);sp.lo([[-.02,.476,.384],[.08,.48,.388]],24,0x6b4423);const o=on(.33,-.02,.07);sp.rb(.17,.2,.1,.02,0x8a5a2c,o.p,o.r);sp.cy(.018,.018,.2,0xc9ced8,[o.p[0],o.p[1]+.12,o.p[2]],[0,0,.15],"s");sp.cy(.022,.022,.14,0xd3262b,[o.p[0]-.05,o.p[1]+.1,o.p[2]],[0,0,-.1])}
 if(L.kind==="chef"){[.36,.52,.68,.84].forEach(y=>two(s=>btn(s*.13,y,0x23232a,.028)));const f=on(.02,.6,.01);sp.bx(.03,.7,.02,0xd8d8d8,[f.p[0]+.2,.6,f.p[2]-.03],[0,.5,.06]);sp.lo([[.98,.225,.215],[1.09,.19,.19]],16,0xd3262b);two(s=>sp.sp(.075,0xd3262b,[s*.06,.95,.26],[.7,1,.5],"",[0,0,s*.5]));sp.lo([[.0,.482,.39],[.07,.484,.392]],24,0xe4e4e4)}
 if(L.kind==="dj"){sp.lo([[.96,.33,.29,0,-.05],[1.06,.27,.27,0,-.07],[1.13,.21,.22,0,-.06]],18,dk);const o=on(0,.24,.02);sp.rb(.44,.2,.04,.05,dk,o.p);two(s=>{const q=on(s*.07,.86,.02);sp.cy(.01,.01,.2,0xffffff,q.p)});sp.lo([[-.13,.47,.375],[-.02,.478,.384]],24,dk)}
 if(L.chain){for(let i=0;i<13;i++){const a=PI*.12+i/12*PI*.76,o=on(cos(a)*.3,.98-sin(a)*.22,.03);sp.sp(.026,0xffcf3a,o.p,null,"s")}const o=on(0,.72,.045);sp.cy(.06,.06,.02,0xffcf3a,o.p,[PI/2,0,0],"s")}
 if(L.cape){sp.lo([[.93,.42,.33],[1.0,.33,.29],[1.07,.235,.225]],22,L.cape);two(s=>{const o=on(s*.2,.95,.05);sp.sp(.05,0xffd23a,o.p,[1,1,.5],"s")});const o=on(0,.93,.05);sp.bx(.36,.03,.02,0xffd23a,o.p,null,"s");
  const b=on(.0,.66,.02);sp.cy(.135,.135,.025,L.cape,b.p,[PI/2,0,0]);sp.to(.135,.018,0xffd23a,[b.p[0],b.p[1],b.p[2]+.01],[0,0,0],0,"s")}
 /* ---- hips and legs ---- */
 if(!skirt){const l=L.legs,p=j("pv");p.lo([[-.2,.3,.26],[-.12,.39,.31],[-.02,.415,.33],[.08,.36,.28]],22,l);
  th.lo([[-.74,.15,.156],[-.5,.166,.172],[-.2,.19,.196],[.02,.2,.205],[.1,.15,.16]],14,l);sh.sp(.152,l,[0,0,0]);sh.lo([[-.64,.132,.138],[-.35,.138,.144],[-.02,.15,.155]],14,l);
  if(L.feet!=="boot"){sh.lo([[-.66,.136,.142],[-.58,.142,.148]],14,shade(l,.14));sh.cy(.07,.075,.12,L.feet==="sneaker"?0xffffff:sk,[0,-.68,0])}
  if(L.apron){p.to(.455,.03,shade(L.apron,-.1),[0,.13,0],[PI/2,0,0]);}}
 else{const l=L.dress==="frock"?L.legs:L.dress==="thobe"?0xfaf8f2:L.dress==="gown"?L.body:0x26242c;
  th.lo([[-.74,.13,.135],[-.4,.15,.155],[0,.17,.175],[.08,.12,.12]],10,l);sh.sp(.132,l,[0,0,0]);sh.lo([[-.62,L.dress==="thobe"?.115:.09,.1],[-.3,.115,.12],[-.02,.13,.135]],10,l);sh.cy(.068,.075,.14,L.feet==="sandal"?sk:L.dress==="frock"?l:0x26242c,[0,-.66,0])}
 foot(ft,L);head(hd,L);if(L.wear)L.wear(j,L);
 const out={};for(const k in J){const g=J[k].geos();if(Object.keys(g).length)out[k]=g}return out}
/* the foot, its ankle at 0 (the sole .08 below), toes toward +z */
function foot(B,L){const k=L.feet,c=L.fcol!=null?L.fcol:0x1d1d22,sk=L.sk,y=-AN;
 if(k==="sandal"){B.rb(.24,.05,.5,.02,0x5a3a22,[0,y+.025,.11]);B.sp(.1,sk,[0,y+.1,.02],[1,1.1,1.2]);B.sp(.1,sk,[0,y+.075,.18],[1.05,.55,1.5]);for(let i=0;i<5;i++)B.sp(.032,sk,[-.085+i*.042,y+.065,.335-abs(i-1.2)*.012],[1,.8,1.3]);B.to(.105,.026,0x3a2416,[0,y+.06,.2],[0,0,0],PI,"",[1.08,.75,1]);B.to(.1,.02,0x3a2416,[0,y+.1,.0],[PI/2,0,0],0,"",[1.05,1.2,1])}
 else if(k==="sneaker"){B.rb(.25,.07,.52,.03,0xf6f6f2,[0,y+.035,.11]);B.sp(.12,c,[0,y+.13,.0],[1,1,1.15]);B.sp(.12,c,[0,y+.1,.2],[1,.72,1.35]);B.sp(.1,0xf6f6f2,[0,y+.075,.31],[1.08,.6,.75]);[.1,.16,.22].forEach(z=>B.bx(.12,.018,.026,0xffffff,[0,y+.198-(z-.1)*.35,z],[.35,0,0]));two(s=>B.bx(.012,.05,.14,0xffffff,[s*.118,y+.12,.12],[.2,0,0]));B.cy(.115,.12,.06,shade(c,-.18),[0,y+.23,-.01])}
 else if(k==="boot"){B.rb(.25,.06,.5,.02,shade(c,-.45),[0,y+.03,.1]);B.sp(.125,c,[0,y+.12,.0],[1,1,1.1]);B.sp(.125,c,[0,y+.1,.2],[1,.75,1.25]);B.lo([[y+.08,.13,.14],[y+.2,.15,.157],[y+.32,.166,.17],[y+.35,.15,.155],[y+.355,.05,.05]],14,c);B.to(.162,.018,shade(c,-.25),[0,y+.33,0],[PI/2,0,0]);[.09,.15].forEach(z=>B.bx(.13,.02,.03,shade(c,.3),[0,y+.215-(z-.09)*.4,z],[.4,0,0]))}
 else if(k==="shoe"){B.rb(.22,.045,.5,.02,0x101014,[0,y+.022,.11]);B.sp(.11,0x1d1d24,[0,y+.1,.01],[.95,1,1.15],"s");B.sp(.11,0x1d1d24,[0,y+.08,.2],[.92,.66,1.5],"s")}
 else{B.rb(.19,.04,.44,.02,shade(c,-.3),[0,y+.02,.09]);B.sp(.095,c,[0,y+.07,.0],[1,.9,1.15]);B.sp(.095,c,[0,y+.06,.17],[.98,.62,1.5]);B.sp(.03,0xf5c518,[0,y+.115,.26],null,"s")}}
/* the head, its neck joint at 0 (the ball of the head at .42) */
function head(B,L){if(L.skull){L.skull(B,L);return}const sk=L.sk,sd=shade(sk,-.12),hw=L.head,b=L.beard,bt=L.bt||"full",covered=hw==="hijab"||hw==="veil";
 B.sp(.42,sk,[0,.42,0],[1,1.04,1]);B.sp(.3,sk,[0,.2,.09],[1,.72,.95]);
 if(!covered)two(s=>{B.sp(.085,sk,[s*.415,.42,-.01],[.5,1,.85]);B.sp(.05,sd,[s*.44,.42,.0],[.4,1,.8])});
 B.sp(.055,sk,[0,.45,.415],[.8,1.5,.9]);B.sp(.062,shade(sk,-.05),[0,.385,.44],[1.15,.85,.9]);two(s=>B.sp(.03,sd,[s*.045,.37,.44]));
 if(L.blush)two(s=>B.sp(.075,mixC(sk,0xff5a5a,.3),[s*.235,.33,.33],[1,.6,.4],"",[0,s*.6,0]));
 // the mouth keeps its own patch of skin and lips: a beard never swallows it
 B.sp(.1,mixC(sk,0xb5433a,L.lash?.55:.2),[0,.238,.37],[L.lash?.95:1,.46,.5]);
 if(b&&bt!=="none"){
  // (a shell clear of the skin: one that hugs it any closer pokes in and out of it in patches)
  if(bt==="stubble"){const c=mixC(sk,b,.3);B.add(GEO.sph(1,20,8,0,PI*2,PI*.6,PI*.4),c,[0,.4,.0],null,[.438,.45,.43]);B.sp(.3,c,[0,.18,.095],[1.035,.775,.985])}
  if(bt==="full"||bt==="long"){B.add(GEO.sph(1,20,8,0,PI*2,PI*.585,PI*.415),b,[0,.4,.0],null,[.44,.45,.43]);B.sp(.3,b,[0,.18,.095],[1.04,.78,.99])}
  if(bt==="goatee"||bt==="curl"){B.sp(.13,b,[0,.1,.33],[1.05,.95,.62]);two(s=>B.sp(.05,b,[s*.125,.215,.375],[.62,1.5,.6]))}
  if(bt==="long"){B.lo([[-.32,.03,.03,0,.36],[-.22,.11,.09,0,.34],[-.05,.2,.15,0,.27],[.1,.26,.2,0,.2]],14,b,{fold:(a,u)=>.06*cos(a*7)*(1-u)})}
  if(bt!=="stubble")two(s=>{B.sp(.075,b,[s*.075,.312,.4],[1.15,.42,.55],"",[0,s*.3,-s*(bt==="curl"?-.35:.22)]);if(bt==="curl")B.sp(.032,b,[s*.17,.35,.375])});
  // (his mouth again, over the beard)
  B.sp(.085,mixC(sk,0xb5433a,.3),[0,.235,.39],[1.05,.44,.5])}
 if(L.glasses){two(s=>B.to(.105,.016,0x2a2320,[s*.155,.475,.425],[0,s*.12,0],0,"s"));B.bx(.09,.02,.02,0x2a2320,[0,.49,.445]);two(s=>B.bx(.015,.02,.4,0x2a2320,[s*.36,.5,.22],[0,s*.35,0]))}
 if(L.shades){two(s=>B.rb(.23,.15,.05,.05,0x15161a,[s*.15,.485,.42],[0,s*.2,0],"s"));B.bx(.1,.03,.03,0x15161a,[0,.52,.45],null,"s");two(s=>B.bx(.1,.02,.012,0xffffff,[s*.17,.52,.452],[0,s*.2,.5],"e"))}
 /* ---- on the head ---- */
 const strand=c=>{const a=shade(c,.1),b=shade(c,-.05);return(x,y,z)=>rnd(Math.round(Math.atan2(x,z)*7.1)*3.7)>.5?a:b};const capHair=(col,y)=>{B.add(GEO.sph(1,44,8,0,PI*2,PI*.3,PI*.36),strand(col),[0,.42,-.035],null,[.443,.45,.43]);if(y)B.sp(.2,col,[0,.16,-.27],[1.5,1,.9])};
 if(L.hat)L.hat(B,L,capHair);
 else if(hw==="shemagh"||hw==="ghutra"){// (the cloth itself is its own mesh: scarf())
  const ag=0x15151a;B.to(.385,.052,ag,[0,.765,-.03],[PI/2-.1,0,0]);B.to(.35,.05,shade(ag,.06),[0,.85,-.045],[PI/2-.1,0,0]);two(s=>{B.cy(.014,.014,.34,ag,[s*.05,.62,-.47],[.12,0,s*.05]);B.sp(.036,ag,[s*.06,.45,-.5],[1,1.5,1])})}
 else if(hw==="taqiyah"){capHair(L.hair,1);B.lo([[.62,.437,.437],[.76,.415,.415],[.88,.3,.3],[.925,.14,.14],[.935,.01,.01]],22,0xfaf8f2);B.lo([[.605,.444,.444],[.67,.446,.446]],22,0xe2dccb,{fold:a=>.012*cos(a*16)});for(let i=0;i<8;i++){const a=i/8*PI*2;B.sp(.022,0xd9d0b8,[cos(a)*.35,.845,sin(a)*.35])}}
 else if(hw==="hijab"||hw==="veil"){const c=L.hcol,z=[[.315,.31,.345],[.24,.385,.425],[.1,.452,.478],[-.08,.468,.492],[-.26,.42,.445],[-.39,.29,.315],[-.46,.1,.12],[-.475,.005,.005]];
  if(L.hair&&hw==="hijab")B.sp(.2,L.hair,[0,.69,.24],[1.3,.45,.6]);
  const dot=L.dots?(x,y,q)=>rnd(Math.round(x*9)*3.1+Math.round(y*9)*7.7+Math.round(q*9)*1.9)>.84?L.dots:c:c;
  if(hw==="hijab"){B.lo(z.map(q=>[q[0],q[1],q[2],0,-.42]),26,dot,{fold:(a,u)=>u>0&&u<.9?.014*cos(a*9+u*5):0},[0,0,0],[PI/2,0,0]);B.to(1,.05,shade(c,L.kind==="grandma"?.12:.1),[0,.42,.305],null,0,"",[.335,.372,.9]);
   // wrapped round the neck, one end pinned across
   B.lo([[-.06,.42,.36],[.06,.36,.345],[.17,.35,.35]],22,dot,{fold:a=>.02*cos(a*6)});B.lo([[.0,.375,.36,0,.03],[.1,.345,.352,0,.03]],22,shade(c,.1),{a0:PI*.05,a1:PI*.95},null,[.12,0,.16],"d");B.sp(.026,0xf2ead8,[-.25,.1,.28],null,"s")}
  else{B.add(GEO.sph(1,20,10,0,PI*2,0,PI*.56),L.hcol,[0,.44,-.03],null,[.45,.47,.45]);B.sp(.24,L.hcol,[0,.5,-.4],[1.1,1,.8]);two(s=>{B.sp(.13,L.hcol,[s*.3,.68,.2],[1,1.1,.9]);B.sp(.09,L.hcol,[s*.42,.3,.06],[.7,1.9,.8])});
   for(let i=0;i<9;i++){const a=PI*.1+i/8*PI*.8;B.sp(.034,i%2?0xf6efff:0xffd98a,[cos(a)*.42,.8+(i%2?.02:.05)*1,sin(a)*.2+.12],null,"s")}B.cn(.05,.14,0xffd98a,[0,.93,.33],null,"s",4)}}
 else if(hw==="hair"){const c=L.hcol,h2=shade(c,.12);B.add(GEO.sph(1,22,12,0,PI*2,0,PI*.52),c,[0,.44,-.02],null,[.455,.46,.455]);B.sp(.43,c,[0,.36,-.09],[1.03,1.02,.88]);
  for(let i=0;i<6;i++){const a=PI*.16+i/5*PI*.68;B.sp(.11,i%2?c:h2,[cos(a)*.36,.7+sin(a)*.02,sin(a)*.36+.02],[.9,1.2,.6],"",[0,PI/2-a,0])}
  two(s=>{B.sp(.075,L.body,[s*.44,.62,-.08]);B.sp(.17,c,[s*.56,.5,-.1],[.8,1.25,.85]);B.sp(.12,h2,[s*.6,.28,-.08],[.75,1.3,.75]);B.sp(.07,c,[s*.6,.13,-.07],[.7,1.2,.7]);B.cn(.075,.13,L.body,[s*.46,.7,-.06],[0,0,s*.9],"",8);B.cn(.075,.13,L.body,[s*.44,.55,-.04],[0,0,s*2.2],"",8)})}
 else if(hw==="cap"){capHair(L.hair||0x3a2a20,1);const c=L.hcol;B.add(GEO.sph(1,22,10,0,PI*2,0,PI*.5),c,[0,.56,-.01],null,[.455,.4,.46]);B.lo([[.54,.46,.465],[.6,.462,.467]],22,shade(c,-.18));B.sp(.035,shade(c,-.2),[0,.965,-.01]);
  B.lo([[.555,.3,.34,0,.31],[.585,.305,.35,0,.3],[.6,.29,.33,0,.29]],18,shade(c,-.12),{a0:-.02,a1:PI+.02},null,null,"d");B.rb(.62,.03,.3,.014,shade(c,-.12),[0,.575,.5],[.12,0,0]);B.sp(.3,shade(c,-.12),[0,.555,.52],[1.03,.09,.75]);
  if(L.kind==="security")B.cy(.075,.075,.02,0xc9ced8,[0,.72,.42],[PI/2-.4,0,0],"s",6);else{B.sp(.08,0xffffff,[0,.74,.4],[1,1,.35],"",[-.4,0,0]);B.sp(.045,c,[0,.745,.425],[1,1,.4],"",[-.4,0,0])}}
 else if(hw==="beret"){capHair(0x38291f,1);const c=L.hcol;B.lo([[.6,.448,.45],[.68,.452,.455]],22,shade(c,-.3));B.sp(.5,c,[.09,.79,-.02],[1,.34,.98],"",[0,0,-.2]);B.sp(.1,c,[.44,.66,.05],[1,.8,2]);B.cy(.075,.075,.025,0xd4a531,[-.17,.77,.43],[PI/2-.15,0,.2],"s",8);B.sp(.03,0x2f8a4c,[-.17,.775,.45],null,"s")}
 else if(hw==="helmet"){capHair(0x38291f,0);const c=L.hcol;B.add(GEO.sph(1,24,12,0,PI*2,0,PI*.5),c,[0,.58,-.01],null,[.505,.47,.53],"s");B.lo([[.56,.52,.56,0,.02],[.6,.6,.68,0,.05],[.62,.58,.66,0,.05],[.63,.5,.54,0,0]],26,c,null,null,null,"s");[-.14,0,.14].forEach(x=>B.add(GEO.tor(1,.05,PI,6,16),shade(c,-.14),[x,.58,-.01],[0,PI/2,0],[.53,.485-abs(x)*.12,.9],"s"));B.rb(.16,.12,.08,.03,0x2a2a30,[0,.76,.5],[-.35,0,0]);B.cy(.045,.045,.03,0xfff6c8,[0,.76,.55],[PI/2-.35,0,0],"e");two(s=>B.cy(.012,.012,.5,0x2a2a30,[s*.37,.35,.1],[0,0,-s*.32]))}
 else if(hw==="toque"){capHair(L.hair,1);B.lo([[.6,.445,.447],[.98,.43,.432]],24,0xffffff);B.lo([[.95,.43,.43],[1.05,.53,.52],[1.18,.57,.55],[1.3,.5,.48],[1.37,.3,.3],[1.385,.01,.01]],30,0xffffff,{fold:(a,u)=>.05*cos(a*10)*(u<.95?1:0)});B.lo([[.6,.452,.454],[.68,.452,.454]],24,0xe4e6ec)}
 else if(hw==="phones"){B.add(GEO.sph(1,20,10,0,PI*2,0,PI*.47),L.hair,[0,.44,-.03],null,[.45,.475,.45]);B.sp(.4,L.hair,[0,.36,-.1],[1.03,1,.86]);for(let i=0;i<7;i++){const a=PI*.1+i/6*PI*.8;B.cn(.11,.24,L.hair,[cos(a)*.27,.9,sin(a)*.16+.12],[.7-abs(i-3)*.05,0,-cos(a)*.5],"",6)}
  B.to(.475,.04,0x23232a,[0,.44,-.02],[0,0,0],PI,"s",[1,1.13,1.6]);two(s=>{B.cy(.15,.15,.11,0x23232a,[s*.47,.42,-.01],[0,0,PI/2],"s",16);B.cy(.1,.1,.03,0x3ddc84,[s*.535,.42,-.01],[0,0,PI/2],"e",14)})}}
/* the shemagh or ghutra: a dome under the agal that falls open round the face, two tails down the chest, a point down the back */
const SCARF=[[26,[[.02,.985],[.2,.955],[.345,.86],[.43,.71],[.468,.585],[.478,.42],[.47,.2],[.485,.0],[.53,-.2],[.555,-.42],[.56,-.66]]],
 [62,[[.02,.985],[.2,.955],[.345,.86],[.43,.71],[.468,.585],[.49,.42],[.495,.2],[.535,.03],[.6,-.12],[.615,-.32],[.615,-.52]]],
 [90,[[.02,.985],[.2,.955],[.345,.86],[.43,.71],[.468,.585],[.492,.42],[.505,.22],[.55,.08],[.62,.01],[.7,-.04],[.77,-.12]]],
 [135,[[.02,.985],[.2,.955],[.345,.86],[.43,.71],[.468,.585],[.49,.42],[.5,.2],[.54,.02],[.59,-.12],[.605,-.28],[.61,-.44]]],
 [180,[[.02,.985],[.2,.955],[.345,.86],[.43,.71],[.468,.585],[.485,.42],[.485,.2],[.49,.0],[.5,-.22],[.505,-.5],[.505,-.84]]]];
const SG={};
/* (the crown inside the agal is a flat piece of the same cloth: its checks run straight over the head, not in spokes to the middle; the seam is under the agal) */
const crown=g=>{const p=g.attributes.position.array,u=g.attributes.uv&&g.attributes.uv.array;if(u)for(let i=0,j=0;i<p.length;i+=3,j+=2)if(p[i+1]>.775){u[j]=p[i]*1.7+.5;u[j+1]=p[i+2]*1.7+.5}return g};
function scarfGeo(st){if(SG[st])return SG[st];// st 0: both tails in front · 1: one thrown over the shoulder · 2: both thrown back (rolled up like a man at work)
 const g=mantle(SCARF,{edge:w=>w<.2?-2:w<.32?-2+(w-.2)/.12*40:w<.35?38:w<.5?38+(w-.35)/.15*14:w<.62?52:w<.8?52-(w-.62)/.18*26:26,cols:46,fold:.085,nf:13,uu:5,vv:2.6,mod:(sd,a,w,r,y)=>{const back=st===2||st===1&&sd<0;if(back&&a<1.35&&w>.62){const k=ez((1.35-a)/.6);const hy=mix(y,max(y,-.02-(w-.62)*.1),k);return[mix(r,min(r,.52),k),hy]}return[r,y]}});crown(g);g.userData.keep=1;g.computeBoundingBox();g.computeBoundingSphere();return SG[st]=g}
/* the front fold over the brow */
function browGeo(){if(SG.b)return SG.b;const g=loft([[.635,.452,.452],[.68,.455,.455],[.72,.45,.45],[.78,.415,.415],[.862,.345,.345],[.957,.2,.2],[.986,.02,.02]],16,{a0:PI/2-.72,a1:PI/2+.72,fold:(a,u)=>.05*max(0,1-abs(a-PI/2)*5)*(u<.5?1:0),uv:[1.1,1.1],dy:(a,u)=>.05*max(0,1-abs(a-PI/2)*2.2)*max(0,1-u*1.6)});crown(g);g.userData.keep=1;g.computeBoundingBox();return SG.b=g}
const HTAB=[[0,[[.33,.12],[.37,.02],[.43,-.12],[.47,-.3],[.485,-.5]]],[50,[[.35,.12],[.41,.02],[.5,-.08],[.55,-.24],[.57,-.38]]],[90,[[.36,.13],[.45,.05],[.57,.0],[.66,-.05],[.74,-.13]]],[130,[[.37,.12],[.44,.02],[.53,-.1],[.57,-.26],[.59,-.42]]],[180,[[.4,.12],[.44,-.02],[.48,-.2],[.5,-.42],[.505,-.66]]]];
/* =====================================================================================
   HANDS: open, relaxed, fist, pointing, thumb up. Built for the left one (its palm looks toward the body, −x); the right one is its mirror
   ===================================================================================== */
const HG={};
function handGeo(st,col){const k=st+col;if(HG[k])return HG[k];const B=new Bake(),c=col,d=shade(col,-.14);
 const fing=(z,len,curl,sp)=>{// a finger of two bones, bent toward the palm by curl
  let x=0,y=-.17,a=curl*.55;const L=len/2,f=(q,r)=>{const nx=x-sin(q)*L,ny=y-cos(q)*L;B.add(GEO.cap(r,L*.9),c,[(x+nx)/2,(y+ny)/2,z+(sp||0)*(abs(y)-.17+L/2)],[0,0,-q]);x=nx;y=ny};f(a,.031);a+=curl;f(a,.028)};
 B.rb(.075,.17,.185,.035,c,[0,-.095,0]);B.cy(.068,.075,.07,c,[0,-.02,0]);
 const Z=[-.066,-.022,.022,.066];
 if(st==="o"){Z.forEach((z,i)=>fing(z,[.12,.145,.155,.14][i],.06,z*2.2));B.add(GEO.cap(.034,.1),c,[.0,-.1,.125],[-.85,0,0])}
 else if(st==="r"){Z.forEach((z,i)=>fing(z,[.12,.14,.15,.135][i],.5));B.add(GEO.cap(.033,.09),c,[-.03,-.12,.1],[-.4,0,-.3])}
 else{const pt=st==="p";Z.forEach((z,i)=>{if(pt&&i===3){fing(z,.19,.03);return}B.add(GEO.cap(.034,.07),i%2?c:d,[-.045,-.19,z],[0,0,1.25]);B.add(GEO.cap(.03,.05),c,[-.085,-.15,z],[0,0,.1])});
  if(st==="t")B.add(GEO.cap(.036,.11),c,[-.02,-.1,.16],[-1.45,0,0]);else B.add(GEO.cap(.034,.08),c,[-.1,-.13,.045],[-1.1,0,0])}
 return HG[k]=B.geos()[""]}
/* =====================================================================================
   THE FACE: eyes that look and blink, brows, a mouth for every feeling
   ===================================================================================== */
const FG={};
function faceParts(L){if(L.mask)return L.mask(L);const k=L.sk+"|"+(L.beard||0)+"|"+(L.lash||0)+"|"+(L.hair||0);if(FG[k])return FG[k];const mk=f=>{const b=new Bake();f(b);return b.geos()},dk=0x1a1010,bc=L.lash?0x2a1a14:L.beard||L.hair||0x422d1e,li=0x6a1f22,F={};
 F.eyes=mk(b=>two(s=>{b.sp(.1,0xffffff,[s*.155,.48,.352],[1,1.16,.55]);b.to(.096,.017,L.lash?0x140d10:shade(L.sk,-.45),[s*.155,.482,.385],[0,s*.18,0],PI,"",[1,1.15,1]);if(L.lash)b.sp(.03,0x140d10,[s*.262,.515,.35],[1.4,.5,.6],"",[0,0,s*.6])}));
 F.iris=mk(b=>two(s=>{b.sp(.06,0x33200f,[s*.15,.474,.394],[1,1.12,.42]);b.sp(.034,0x0c0808,[s*.15,.474,.41],[1,1.1,.5]);b.sp(.019,0xffffff,[s*.15+.022,.505,.424],[1,1,.5],"e")}));
 F.shut=mk(b=>two(s=>b.to(.082,.02,dk,[s*.155,.51,.392],[0,s*.18,PI],PI,"",[1,.62,1])));
 F.happy=mk(b=>two(s=>b.to(.08,.023,dk,[s*.155,.45,.392],[0,s*.18,0],PI,"",[1,.95,1])));
 F.xe=mk(b=>two(s=>[.75,-.75].forEach(a=>b.rb(.19,.038,.03,.012,dk,[s*.155,.475,.402],[0,s*.18,a]))));
 F.brow=mk(b=>{b.rb(.11,L.lash?.026:.045,.04,.016,bc,[-.035,0,0],[0,0,.14]);b.rb(.1,L.lash?.022:.038,.036,.014,bc,[.045,.0,-.008],[0,.3,-.22])});
 F.n=mk(b=>b.rb(.15,.026,.03,.012,li,[0,.238,.425]));
 F.smile=mk(b=>{b.to(.1,.019,li,[0,.3,.42],[.1,0,PI+.35],PI-.7);two(s=>b.sp(.022,shade(L.sk,-.2),[s*.115,.27,.39]))});
 F.frown=mk(b=>b.to(.085,.019,li,[0,.17,.42],[-.1,0,.3],PI-.6));
 F.o=mk(b=>{b.sp(.08,0x3a0d12,[0,.23,.398],[1,1.2,.5]);b.sp(.045,0xc4505a,[0,.185,.415],[1.1,.6,.5])});
 F.grin=mk(b=>{b.add(GEO.sph(1,14,7,0,PI*2,PI/2,PI/2),0x3a0d12,[0,.295,.365],null,[.145,.135,.085]);b.add(GEO.sph(1,14,2,0,PI*2,PI*.5,PI*.12),0xffffff,[0,.296,.367],null,[.137,.135,.088]);b.sp(.06,0xc4505a,[0,.205,.41],[1.1,.6,.5])});
 return FG[k]=F}
/* eyes: o open, w wide, c shut, x dizzy, h happy · mouth: n, smile, frown, o, grin, talk · brows: n, up, angry, sad */
const BROW={n:[.622,0],up:[.655,-.08],angry:[.6,.36],sad:[.632,-.34]};
function face(R,e,m,b,t){const F=R.F;if(!F)return;
 // everybody blinks now and then (a pure function of time)
 const bl=(t*.31+.2)%1;if((e==="o"||e==="w")&&bl<.035)e="c";
 F.eyes.visible=F.iris.visible=e==="o"||e==="w";F.shut.visible=e==="c";F.xe.visible=e==="x";F.happy.visible=e==="h";
 if(F.eyes.visible){const s=e==="w"?1.22:1,g=.018*sin(t*.9)+.012*sin(t*2.1);F.eyes.scale.set(s,s,1);F.eyes.position.y=.48*(1-s);const q=e==="w"?.86:1;F.iris.scale.set(q,q,1);F.iris.position.set(g,.474*(1-q)+(e==="w"?.004:0),0)}
 const k=m==="talk"?(sin(t*14)>0?"o":"n"):m;for(const q in F.m)F.m[q].visible=q===k;if(F.m.o.visible){const v=m==="talk"?.7:1;F.m.o.scale.set(1,v,1);F.m.o.position.y=.23*(1-v)}
 const by=BROW[b]||BROW.n;F.brows.forEach((br,i)=>{const s=i?-1:1;br.position.set(s*.155,by[0],.405);br.rotation.set(-.12,s*.18,s*by[1])})}
/* =====================================================================================
   CLOTH
   top: rings [height on the spine, half width, half depth]; low: rings [length down the legs, half width, half depth];
   fold [how many, how deep]; dmax: the hem opens no wider than this (beyond it the cloth rides up the legs); from a0 to a1 of the way round;
   bell: a wide skirt no leg reaches still swings: it hangs back at every stride and its folds go round with the hips; short: it ends at the knee, so only the thighs fill it, and a heel kicked up lifts its hem
   ===================================================================================== */
const CLOTH={
 thobe:{seg:26,top:[[.32,.474,.38],[.14,.478,.384]],low:[[0,.488,.4],[.15,.498,.412],[.33,.508,.422],[.53,.518,.432],[.73,.53,.442],[.93,.545,.455],[1.12,.562,.47],[1.24,.573,.48],[1.247,.574,.48,1],[1.35,.584,.488,1]],fold:[9,.036],dmax:1.32,gap:.035},
 abaya:{seg:28,top:[[.32,.476,.382],[.14,.486,.392]],low:[[0,.505,.415],[.15,.525,.435],[.33,.548,.455],[.53,.575,.48],[.73,.602,.505],[.93,.632,.532],[1.12,.662,.56],[1.22,.678,.574],[1.227,.679,.575,1],[1.37,.7,.594,1]],fold:[10,.05],dmax:1.5,gap:.045},
 gown:{seg:36,top:[[.2,.478,.384],[.06,.488,.394]],low:[[0,.52,.43],[.14,.6,.51],[.32,.69,.6],[.52,.78,.68],[.74,.86,.76],[.96,.93,.83],[1.18,.99,.89],[1.24,1.005,.905],[1.247,1.006,.906,1],[1.4,1.05,.95,1]],fold:[13,.055],dmax:2.1,gap:.05,bell:.5},
 frock:{seg:30,top:[[.2,.478,.384],[.06,.5,.405]],low:[[0,.56,.47],[.13,.64,.55],[.28,.71,.62],[.44,.76,.67],[.6,.8,.71],[.66,.808,.718],[.667,.809,.719,1],[.77,.82,.73,1]],fold:[10,.07],dmax:1.5,gap:.075,bell:1,short:1},
 bisht:{seg:34,a0:PI/2+.36,a1:PI*2.5-.36,top:[[1.04,.25,.23],[.98,.5,.35],[.88,.66,.42],[.66,.755,.47],[.4,.765,.49],[.12,.755,.5]],low:[[.1,.755,.51],[.32,.755,.525],[.56,.76,.54],[.8,.77,.555],[1.02,.785,.57],[1.16,.795,.58],[1.22,.8,.585]],fold:[9,.045],dmax:1.55,gap:.1,side:1},
 apron:{seg:18,a0:PI*.1,a1:PI*.9,top:[[.14,.485,.4],[.04,.49,.41]],low:[[.06,.5,.42],[.2,.505,.43],[.36,.51,.44],[.52,.515,.45],[.66,.52,.455],[.72,.52,.456],[.725,.521,.457,1],[.8,.525,.46,1]],fold:[8,.03],dmax:1.15,gap:.05,side:1},
 coat:{seg:24,a0:PI/2+.2,a1:PI*2.5-.2,top:[[.44,.492,.4],[.12,.49,.398]],low:[[.02,.496,.408],[.2,.512,.428],[.4,.528,.445],[.58,.545,.46],[.66,.553,.468]],fold:[7,.03],dmax:1.35,gap:.05,side:1},
 cape:{seg:22,a0:PI+.05,a1:PI*2-.05,top:[[1.03,.27,.25],[.95,.46,.35],[.78,.56,.42],[.5,.585,.45],[.2,.6,.475]],low:[[.06,.615,.5],[.24,.64,.52],[.42,.665,.55],[.58,.69,.58],[.67,.698,.592],[.677,.699,.593,1],[.76,.705,.605,1]],fold:[7,.07],dmax:1.5,gap:.1,side:1,cape:1}};
/* a blanket round somebody's shoulders hangs like a short bisht; over a bisht it is that much wider */
CLOTH.wrap=Object.assign({},CLOTH.bisht,{a0:PI/2+.5,a1:PI*2.5-.5,low:[[.1,.76,.515],[.3,.765,.53],[.5,.775,.545],[.62,.785,.555],[.63,.786,.556,1],[.74,.8,.565,1]],fold:[8,.06]});CLOTH.wrapb=Object.assign({},CLOTH.wrap,{top:CLOTH.wrap.top.map(q=>[q[0]+.02,q[1]*1.08,q[2]*1.12]),low:CLOTH.wrap.low.map(q=>[q[0],q[1]*1.08,q[2]*1.12].concat(q.slice(3)))});
// (held close round his legs where something stands right beside him)
CLOTH.wraps=Object.assign({},CLOTH.wrap,{low:[[.1,.71,.5],[.3,.66,.485],[.5,.61,.465],[.62,.59,.455],[.63,.589,.455,1],[.74,.57,.445,1]],dmax:1.3});
const F0=()=>({s:-1,a:0,b:0,u:0,M:[0,0,0],N:[0,-1,0],e1:[1,0,0],e2:[0,0,1]});
/* kind: which CLOTH; c its colour, tr the hem's trim, ed the colour of the two front edges of an open one */
function mkCloth(par,kind,c,tr,ed,v){const D=CLOTH[kind],open=D.a0!=null,AU=j=>open?(j<3?[0,.021,.0215][j]:j>D.seg-3?1-[0,.021,.0215][D.seg-j]:.0215+(j-2)/(D.seg-4)*.957):j/D.seg,
 col=(i,j,nr)=>open&&ed!=null&&(j<2||j>D.seg-2||i<1)?ed:(i<D.top.length?0:D.low[i-D.top.length][3])&&tr!=null?tr:c,nr=D.top.length+D.low.length,nc=open?D.seg+1:D.seg,g=new T.BufferGeometry(),pos=new Float32Array(nr*nc*3),C=[],I=[];
 for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){const q=lc(col(i,j,nr));C.push(q[0],q[1],q[2])}
 for(let i=0;i<nr-1;i++)for(let j=0;j<D.seg;j++){const a=i*nc+j,b=i*nc+(j+1)%nc,c=a+nc,d=b+nc;I.push(a,b,c,b,d,c)}
 g.setAttribute("position",new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));g.setAttribute("normal",new T.BufferAttribute(new Float32Array(nr*nc*3),3).setUsage(T.DynamicDrawUsage));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(I);
 const m=new T.Mesh(g,vmat(v||"d"));m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.userData.nb=1;par.add(m);
 const a0=D.a0||0,a1=D.a1==null?PI*2:D.a1,ct=[],st=[],th=[];for(let j=0;j<nc;j++){const a=a0+(a1-a0)*AU(j);ct.push(cos(a));st.push(sin(a));th.push(a)}
 return{D,g,m,nc,nr,ct,st,th,F:Array.from({length:nr},F0)}}
/* ---------- the legs, as points in the frame of the hips: hip, knee, ankle ---------- */
const rotQ=(q,x,y,z,o,i)=>{const[a,b,c,w]=q,ix=w*x+b*z-c*y,iy=w*y+c*x-a*z,iz=w*z+a*y-b*x,iw=-a*x-b*y-c*z;o[i]=ix*w-iw*a-iy*c+iz*b;o[i+1]=iy*w-iw*b-iz*a+ix*c;o[i+2]=iz*w-iw*c-ix*b+iy*a};
const TV=[0,0,0];
function legPts(g,s,o){o=o||new Float64Array(9);o[0]=s*HX;o[1]=0;o[2]=0;rotQ(g,0,-TH,0,TV,0);o[3]=o[0]+TV[0];o[4]=TV[1];o[5]=TV[2];const k=g[4];rotQ(g,0,-SH*cos(k),-SH*sin(k),TV,0);o[6]=o[3]+TV[0];o[7]=o[4]+TV[1];o[8]=o[5]+TV[2];return o}
/* a point at length s down a leg */
function along(g,s,o){if(s<=TH){const u=s/TH;for(let i=0;i<3;i++)o[i]=g[i]+(g[i+3]-g[i])*u}else{const u=(s-TH)/SH;for(let i=0;i<3;i++)o[i]=g[i+3]+(g[i+6]-g[i+3])*u}return o}
const mid=(A,B,s,o)=>{along(A,s,o);const x=o[0],y=o[1],z=o[2];along(B,s,o);o[0]=(o[0]+x)/2;o[1]=(o[1]+y)/2;o[2]=(o[2]+z)/2;return o};
const nrm=v=>{const l=hyp(v[0],v[1],v[2])||1;v[0]/=l;v[1]/=l;v[2]/=l;return v};
/* sitting cross-legged the cloth spreads over both knees and comes down on the floor in front: [share, y, z, the way it runs (y,z), half width, half height] */
const LAP=[[0,.05,-.04,-.95,.3,.49,.4],[.14,.0,.06,-.75,.66,.53,.37],[.3,-.04,.2,-.4,.92,.66,.32],[.5,-.08,.36,-.2,.98,.84,.27],[.68,-.12,.5,-.16,.99,.95,.225],[.84,-.17,.63,-.35,.94,.95,.14],[1,-.255,.71,-.6,.8,.9,.03]];
const lapAt=(u,o)=>{let i=0;while(i<LAP.length-2&&LAP[i+1][0]<u)i++;const A=LAP[i],B=LAP[i+1],k=cl((u-A[0])/(B[0]-A[0]),0,1);for(let j=1;j<7;j++)o[j]=mix(A[j],B[j],k);return o};
let clHang=0;const V1=[0,0,0],V2=[0,0,0],V3v=[0,0,0],LO=[0,0,0,0,0,0,0];let qE,qQ,qV;
/* where every ring of a cloth is: its middle, the way the cloth runs there, its two axes and its size at rest */
function rings(P,C,A,B,up){const D=C.D,F=C.F,nt=D.top.length,nl=D.low.length;if(!qE){qE=new T.Euler();qQ=new T.Quaternion();qV=new T.Vector3()}
 qE.set(P.sp[0],P.sp[1],P.sp[2],"XYZ");qQ.setFromEuler(qE);qV.set(0,1,0).applyQuaternion(qQ);const sy=[qV.x,qV.y,qV.z];qV.set(1,0,0).applyQuaternion(qQ);const sx=[qV.x,qV.y,qV.z];
 // a very wide stride: the hem is only so wide, so the cloth rides up
 const len=D.low[nl-1][0];along(A,len,V1);along(B,len,V2);const dd=hyp(V1[0]-V2[0],V1[1]-V2[1],V1[2]-V2[2]),ks=dd>D.dmax?D.dmax/dd:1,upr=up[1]>.7;
 // standing on bent knees the cloth does not go round the bend with them: it hangs straight from the hips to the hem, and the knees push into it
 mid(A,B,TH+SH,V1);const ay=V1[1],az=V1[2],hang=clHang=D.cape||P.lap>0?0:ez((-ay-.72)/.34);
 for(let i=0;i<nt+nl;i++){const f=F[i],M=f.M,N=f.N,q=i<nt?D.top[i]:D.low[i-nt];f.a=q[1];f.b=q[2];
  if(i<nt){f.s=-1;f.u=0;for(let k=0;k<3;k++){M[k]=sy[k]*q[0];N[k]=-sy[k]}f.e1[0]=sx[0];f.e1[1]=sx[1];f.e1[2]=sx[2]}
  else{const s=q[0]*ks;f.s=s;f.u=q[0]/len;mid(A,B,s,M);if(hang>0){const z0=az*cl(M[1]/ay,0,1);M[2]=mix(M[2],z0+(M[2]-z0)*.22,hang)}mid(A,B,min(TH+SH,s+.13),V1);mid(A,B,max(0,s-.13),V2);let x=V1[0]-V2[0],y=V1[1]-V2[1],z=V1[2]-V2[2],l=hyp(x,y,z)||1;x/=l;y/=l;z/=l;
   if(upr){const w=.7*ez((-y-.3)/.55);x*=1-w;y=y*(1-w)-w;z*=1-w}   // (what hangs, hangs: its rings lie level)
   const w=.3+.7*ez(s/.32);N[0]=x*w-sy[0]*(1-w);N[1]=y*w-sy[1]*(1-w);N[2]=z*w-sy[2]*(1-w);nrm(N);
   const L=P.lap;if(L>0&&!D.cape){lapAt(f.u,LO);const kb=D.side?1.08:1;M[0]*=1-L;M[1]=mix(M[1],LO[1],L);M[2]=mix(M[2],LO[2],L);N[0]*=1-L;N[1]=mix(N[1],LO[3],L);N[2]=mix(N[2],LO[4],L);nrm(N);f.a=mix(f.a,LO[5]*kb,L);f.b=mix(f.b,LO[6]*kb,L)}
   f.e1[0]=1;f.e1[1]=f.e1[2]=0}
  const e=f.e1,d=e[0]*N[0]+e[1]*N[1]+e[2]*N[2];e[0]-=d*N[0];e[1]-=d*N[1];e[2]-=d*N[2];nrm(e);
  const g=f.e2;g[0]=N[1]*e[2]-N[2]*e[1];g[1]=N[2]*e[0]-N[0]*e[2];g[2]=N[0]*e[1]-N[1]*e[0]}
 return F}
/* where the legs cross a ring's plane: slanted ellipses [x,y, r², stretch, its direction]; a leg that ends above the ring fades out of it */
const SC=new Float64Array(6*12);let nS=0;
function cross(g,f,gap,short){const M=f.M,N=f.N,d=i=>(g[i]-M[0])*N[0]+(g[i+1]-M[1])*N[1]+(g[i+2]-M[2])*N[2],f0=d(0),f1=d(3),f2=d(6);
 const put=(i,u,r,w,to)=>{const x=g[i]+(g[i+3]-g[i])*u-M[0],y=g[i+1]+(g[i+4]-g[i+1])*u-M[1],z=g[i+2]+(g[i+5]-g[i+2])*u-M[2],e1=f.e1,e2=f.e2;let q1=x*e1[0]+y*e1[1]+z*e1[2],q2=x*e2[0]+y*e2[1]+z*e2[2];
  let a=g[i+3]-g[i],b=g[i+4]-g[i+1],c=g[i+5]-g[i+2];const l=hyp(a,b,c)||1;a/=l;b/=l;c/=l;const cs=max(.36,abs(a*N[0]+b*N[1]+c*N[2])),t1=a*e1[0]+b*e1[1]+c*e1[2],t2=a*e2[0]+b*e2[1]+c*e2[2],tl=hyp(t1,t2);
  if(w<1){const k=ez(w);if(to>=0){q1=mix(SC[to],q1,k);q2=mix(SC[to+1],q2,k)}else{q1*=k;q2*=k}r*=.3+.7*k}
  const o=nS*6;SC[o]=q1;SC[o+1]=q2;SC[o+2]=r*r;SC[o+3]=r*r*(1/(cs*cs)-1);SC[o+4]=tl>1e-5?t1/tl:1;SC[o+5]=tl>1e-5?t2/tl:0;nS++;return o};
 const R0=.185+gap,R1=.152+gap,R2=.105+gap;
 if(short){if(f1>=0)put(0,f0<0?f0/(f0-f1):0,R1,1,-1);else put(3,0,R1,1+f1/.6,-1);return}
 if(f1>=0){const u=f0<0?f0/(f0-f1):0,o=put(0,u,mix(R0,R1,u),1,-1);if(f2<0){const v=f1/(f1-f2);put(3,v,mix(R1,R2,v),-f2/.16,o)}}
 else if(f2>=0){const u=f1/(f1-f2);put(3,u,mix(R1,R2,u),1,-1)}
 else if(f2>=f1)put(3,1,R2,1+f2/.34,-1);else put(3,0,R1,1+f1/.34,-1)}
/* the cloth's points: every ring goes round its ellipse at rest and round both legs, now and a moment ago; folds; never under the floor */
const cH=new Float64Array(16),cX=new Float64Array(16),cY=new Float64Array(16);
function drape(R,C,P,now,old,up,fl,t,wind){const D=C.D,p=C.g.attributes.position.array,F=rings(P,C,now[0],now[1],up),nc=C.nc,gap=D.gap,[nf,fa]=D.fold,px=P.px,py=HY+P.y,pz=P.pz,sw=R.root.scale.x,lg=old||now,zd=D.bell?(lg[0][5]-lg[1][5])*D.bell:0;let o=0;
 for(let i=0;i<C.nr;i++){const f=F[i],M=f.M,e1=f.e1,e2=f.e2,N=f.N;let a=f.a,b=f.b,ox=0,oy=0;nS=0;
  if(f.s>=0&&!(D.cape&&P.lap>.5)){cross(now[0],f,gap,D.short);cross(now[1],f,gap,D.short);if(old){cross(old[0],f,gap*.4,D.short);cross(old[1],f,gap*.4,D.short);mid(old[0],old[1],f.s,V1);const x=V1[0]-M[0],y=V1[1]-M[1],z=V1[2]-M[2];ox=(x*e1[0]+y*e1[1]+z*e1[2])*.8;oy=(x*e2[0]+y*e2[1]+z*e2[2])*.8}}
  const bu=zd&&f.s>=0?f.u*f.u:0;if(bu)oy-=min(.36,abs(zd)*.72)*bu;
  // pulled tight one way it gives a little the other way
  if(nS){let zz=0;for(let k=0;k<nS;k++)zz=max(zz,abs(SC[k*6+1])+Math.sqrt(SC[k*6+2]));if(zz>b)a*=max(.86,1-(zz-b)*.28)}
  const ur=i/(C.nr-1),af=D.cape?fa*ur*(1+wind*.9):fa*ez(f.s<0?0:f.s/.9)*(P.lap>0?1-P.lap*.45:1),a2=a*a,b2=b*b,wv=D.cape?wind:0;
  for(let j=0;j<nc;j++){const c=C.ct[j],s=C.st[j];let h=Math.sqrt(a2*c*c+b2*s*s),hm;cX[0]=a2*c/h+ox;cY[0]=b2*s/h+oy;cH[0]=hm=h+ox*c+oy*s;
   for(let k=0;k<nS;k++){const q=k*6,r2=SC[q+2],k2=SC[q+3],tn=SC[q+4]*c+SC[q+5]*s,w=Math.sqrt(r2+k2*tn*tn);cX[k+1]=SC[q]+(r2*c+k2*tn*SC[q+4])/w;cY[k+1]=SC[q+1]+(r2*s+k2*tn*SC[q+5])/w;h=SC[q]*c+SC[q+1]*s+w;cH[k+1]=h;if(h>hm)hm=h}
   let W=0,x=0,y=0,wr=0;for(let k=0;k<=nS;k++){let w=1+(cH[k]-hm)*11;if(w<=0)continue;w*=w;W+=w;x+=cX[k]*w;y+=cY[k]*w;if(!k)wr=w}x/=W;y/=W;wr/=W;
   const th=C.th[j];let q=af*(.35+.65*wr)*(.5+.5*cos(nf*(th+zd*bu*.34)+f.u*1.4+.6));
   if(D.cape){// the cape streams out straight behind him as he goes, rippling
    const rp=ur*wv*.08*sin(t*11-ur*7+th*2)+ur*.02*sin(t*2.1+th*2);y-=ur*ur*(.03+wv*.74)+rp;q+=rp*.5;x*=1-ur*wv*.12}
   x+=c*q;y+=s*q;let vx=M[0]+e1[0]*x+e2[0]*y,vy=M[1]+e1[1]*x+e2[1]*y,vz=M[2]+e1[2]*x+e2[2]*y;if(D.cape)vy+=ur*ur*wv*.42;
   if(D.short&&f.s>=0)for(let k=0;k<2;k++){const g=now[k],dz=g[8]-g[5];if(dz>-.12)continue;const u=(vz-g[5])/dz;if(u<=0||u>=1.4)continue;const e=min(u,1),yl=g[4]+(g[7]-g[4])*e+.17;if(vy>=yl)continue;const d=cl((abs(vx-g[3]-(g[6]-g[3])*e)-.17)/.24,0,1);const L=(yl-vy)*(1-d*d*(3-2*d))*min(1,u*5)*min(1,(1.4-u)*2.5);vy+=L;vz+=L*.8}
   // (and below the knee it falls straight down from it, not back in under it)
   if(clHang>0&&f.s>0&&s>0&&!D.short){const r=o-nc*3,m=p[r+2]-max(0,p[r+1]-vy)*.1;if(m>vz)vz+=(m-vz)*clHang*min(1,s*2.2)}
   const ht=up[0]*(vx+px)+up[1]*(vy+py)+up[2]*(vz+pz)+fl;if(ht<.014){const k=.014-ht;vx+=up[0]*k;vy+=up[1]*k;vz+=up[2]*k}
   p[o++]=vx;p[o++]=vy;p[o++]=vz}
  // the gold edge of an open cloth keeps its width, however the cloth is stretched
  if(D.a0!=null)for(const[e,a,b]of[[0,1,3],[nc-1,-1,nc-4]]){const i0=(i*nc+e)*3,i3=(i*nc+b)*3;let x=p[i3]-p[i0],y=p[i3+1]-p[i0+1],z=p[i3+2]-p[i0+2];const l=hyp(x,y,z)||1,w=min(.075,l*.6)/l;for(const[k,u]of[[a,w],[a*2,w*1.02]]){const q=i0+k*3;p[q]=p[i0]+x*u;p[q+1]=p[i0+1]+y*u;p[q+2]=p[i0+2]+z*u}}}
 C.g.attributes.position.needsUpdate=true;C.g.computeVertexNormals();C.g.attributes.normal.needsUpdate=true}
/* the same cloth as a few boxes (for the checks): no folds, no points, a tenth of the work */
function clothBoxes(P,C,now,up,out,n0){const F=rings(P,C,now[0],now[1],up),D=C.D,nr=C.nr,ST=[0,1,2,3,4,5].map(k=>Math.round(k/5*(nr-1)));let n=n0||0;
 const A=[],pd=D.fold[1]*.6+.01;for(const i of ST){if(i>=nr)continue;const f=F[i],M=f.M,b=[1e9,-1e9,1e9,-1e9,1e9,-1e9],e1=f.e1,e2=f.e2,back=D.cape;
  for(let k=0;k<3;k++){const r=hyp((f.a+pd)*e1[k],(f.b+pd)*e2[k]);b[k*2]=M[k]-r;b[k*2+1]=M[k]+r}
  if(back){b[5]=min(b[5],M[2]+.05)}
  if(D.bell&&f.s>=0)b[4]-=min(.36,abs(now[0][5]-now[1][5])*D.bell*.72)*f.u*f.u;
  if(f.s>=0&&!back){nS=0;cross(now[0],f,D.gap,D.short);cross(now[1],f,D.gap,D.short);for(let q=0;q<nS;q++){const o=q*6,r2=SC[o+2],k2=SC[o+3],t1=SC[o+4],t2=SC[o+5];for(let k=0;k<3;k++){const c=SC[o]*e1[k]+SC[o+1]*e2[k],tn=t1*e1[k]+t2*e2[k],r=Math.sqrt(max(0,r2*(e1[k]*e1[k]+e2[k]*e2[k])+k2*tn*tn));b[k*2]=min(b[k*2],M[k]+c-r);b[k*2+1]=max(b[k*2+1],M[k]+c+r)}}}
  if(clHang>.5&&f.s>0&&!D.short&&A.length){const u=A[A.length-1];b[5]=max(b[5],u[5]-.1*max(0,u[2]-b[2])-.02)}
  A.push(b)}
 for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],q=out[n]||(out[n]=[0,0,0,0,0,0]);for(let k=0;k<3;k++){q[k*2]=min(a[k*2],b[k*2]);q[k*2+1]=max(a[k*2+1],b[k*2+1])}n++}
 return n-(n0||0)}
/* =====================================================================================
   THE PERSON
   ===================================================================================== */
const BK={};
function person(kind,opt){T=MD3.T;opt=opt||{};const L=lookOf(kind,opt),sk=L.sk,root=grp(),body=grp(root),spine=grp(body),hd=grp(spine),G=BK[L.key]||(BK[L.key]=dress(L));
 const R={root,body,spine,head:hd,kind:L.kind,L,sk,tw:0,cl:[],px:[],skb:[],skn:0,mk:L.kind+"|"+L.head+(L.cape?"H":"")+(opt.v==="seat"?"S":""),seated:opt.v==="seat"};body.rotation.order="YXZ";body.position.y=HY;hd.position.y=1.1;
 const put=(par,k)=>{const g=G[k];if(g)for(const v in g){const m=new T.Mesh(g[v],vmat(v));m.castShadow=v!=="e";m.receiveShadow=v!=="e";par.add(m)}},
  px=(o,b,v)=>R.px.push({o,b,v:v||null});
 put(spine,"sp");put(body,"pv");put(hd,"hd");
 /* legs: hip → knee → ankle */
 const leg=s=>{const h=grp(body),k=grp(h),a=grp(k);h.position.x=s*HX;k.position.y=-TH;a.position.y=-SH;put(h,"th");put(k,"sh");put(a,"ft");
  if(L.dress==="pants"){px(h,[-.19,.19,-.74,.06,-.19,.19]);px(k,[-.155,.155,-.68,.08,-.155,.155])}else px(k,[-.12,.12,-.7,-.2,-.12,.12]);px(a,[-.125,.125,-.08,.1,-.14,.36]);return{h,k,a}};
 const gL=leg(1),gR=leg(-1);R.gL=gL;R.gR=gR;R.legL=gL.h;R.legR=gR.h;R.footL=gL.a;R.footR=gR.a;if(L.dress==="pants")px(body,[-.45,.45,-.2,.1,-.36,.36]);
 /* arms: shoulder → elbow → hand */
 const hc=L.glove||sk,arm=s=>{const sh=grp(spine),el=grp(sh),wr=grp(el),hd2=new T.Object3D(),h=new T.Mesh(handGeo("r",hc),vmat(""));sh.position.set(s*.6,.85,0);sh.rotation.order="XZY";el.position.y=-.66;wr.position.y=-.5;if(s<0)h.scale.x=-1;h.castShadow=h.receiveShadow=true;wr.add(h);hd2.position.set(0,-.66,.05);el.add(hd2);put(sh,"ua");put(el,"fa");put(el,s>0?"faL":"faR");
  const w=L.dress==="abaya"?.21:.16;px(sh,[-.18,.18,-.72,.16,-.18,.18]);px(el,[-w,w,-.55,.1,-w,w]);px(wr,[-.1,.1,-.34,.0,-.13,.15]);return{sh,el,wr,hd:hd2,h,st:"r"}};
 const aL=arm(1),aR=arm(-1);R.aL=aL;R.aR=aR;R.hand=aR.hd;R.handL=aL.hd;R.hc=hc;
 if(L.bag)px(aL.el,[-.09,.09,-.88,-.5,-.19,.19]);
 px(spine,[-.52,.52,-.02,1.12,-.4,.4]);
 /* head: what covers it, the face */
 const hw=L.head,cloth=(geo,m)=>{const q=new T.Mesh(geo,m);q.castShadow=q.receiveShadow=true;return q};
 if(hw==="shemagh"||hw==="ghutra"){const tx=hw==="shemagh",m=clothMat(tx?"shemagh":"white"),dr=grp(hd);dr.position.y=.5;const g=cloth(scarfGeo(L.tie?2:(opt.seed|0)%3===0?1:0),m);g.position.y=-.5;dr.add(g);R.drape=dr;hd.add(cloth(browGeo(),m));px(hd,[-.5,.5,-.02,.98,-.52,.5]);px(dr,[-.62,.62,-1.05,-.3,-.6,L.tie?.3:.54]);px(dr,[-.42,.42,-1.36,-.9,-.68,-.1]);if(L.bt==="long")px(hd,[-.3,.3,-.36,.1,.1,.52])}
 else if(hw==="hijab"){const dr=grp(hd);dr.position.y=.2;const k="hj"+L.hcol+(L.dots||0);if(!SG[k]){const g0=mantle(HTAB,{cols:40,fold:.07,nf:9}),b=new Bake(),c=L.hcol;b.add(g0,L.dots?(x,y,z)=>rnd(Math.round(x*9)*3.1+Math.round(y*9)*7.7+Math.round(z*9)*1.9)>.84?L.dots:c:c,[0,-.2,0],null,null,"d");SG[k]=b.geos().d}const g=cloth(SG[k],vmat("d"));dr.add(g);R.drape=dr;px(hd,[-.49,.49,-.02,.94,-.5,.46]);px(dr,[-.6,.6,-.86,-.1,-.52,.52])}
 else if(hw==="veil"){const dr=grp(hd);dr.position.y=.62;if(!SG.veil){const g=mantle([[78,[[.03,.985],[.3,.9],[.44,.72],[.5,.45],[.56,.0],[.67,-.42],[.74,-.75],[.8,-1.02]]],[120,[[.03,.985],[.32,.95],[.52,.8],[.62,.45],[.6,.0],[.69,-.42],[.77,-.8],[.85,-1.12]]],[180,[[.03,.985],[.36,.97],[.62,.82],[.72,.45],[.71,.0],[.71,-.42],[.8,-.84],[.89,-1.2]]]],{phi0:78,cols:30,fold:.09,nf:10});g.userData.keep=1;SG.veil=g}
  const m=cloth(SG.veil,clothMat("veil"));m.position.y=-.62;m.castShadow=false;m.userData.nb=1;dr.add(m);R.drape=dr;px(hd,[-.47,.47,-.02,.96,-.5,.48]);px(dr,[-.86,.86,-1.85,-.2,-1.0,.05])}
 else px(hd,L.hbox?L.hbox:hw==="toque"?[-.56,.56,-.02,1.38,-.55,.55]:hw==="helmet"?[-.6,.6,-.02,1.06,-.63,.73]:hw==="cap"?[-.47,.47,-.02,.98,-.5,.74]:hw==="hair"?[-.72,.72,-.02,.92,-.5,.48]:hw==="phones"?[-.56,.56,-.02,1.02,-.5,.5]:hw==="beret"?[-.5,.6,-.02,.98,-.52,.5]:[-.47,.47,-.02,.95,-.5,.5]);
 const fc=grp(hd),Q=faceParts(L),fm=(g,par)=>{const q=grp(par||fc);for(const v in g){const m=new T.Mesh(g[v],vmat(v));m.castShadow=false;m.receiveShadow=false;q.add(m)}return q};R.face=fc;
 R.F={eyes:fm(Q.eyes),iris:fm(Q.iris),shut:fm(Q.shut),xe:fm(Q.xe),happy:fm(Q.happy),brows:[fm(Q.brow),fm(Q.brow)],m:{n:fm(Q.n),smile:fm(Q.smile),frown:fm(Q.frown),o:fm(Q.o),grin:fm(Q.grin)}};R.F.brows[1].scale.x=-1;if(L.shades)R.F.eyes.scale.setScalar(.6);
 /* cloth */
 if(L.dress!=="pants"){const c=L.body,n=L.dress;R.skirt=mkCloth(body,n,c,n==="abaya"?L.trim||shade(c,.14):n==="gown"?0xf0dfb4:n==="frock"?0xffffff:shade(c,-.07));R.cl.push(R.skirt)}
 if(L.bisht){R.bisht=mkCloth(body,"bisht",L.bisht,null,0xe0b04a);R.cl.push(R.bisht)}
 if(L.apron){R.apron=mkCloth(body,"apron",L.apron,shade(L.apron,-.12),shade(L.apron,-.1));R.cl.push(R.apron)}
 if(L.cape){R.cape=mkCloth(body,"cape",L.cape,0xffd23a,shade(L.cape,-.2));R.cl.push(R.cape)}
 if(L.coat){R.coat=mkCloth(body,"coat",L.coat,null,shade(L.coat,-.14));R.cl.push(R.coat)}
 if(L.kind==="security")label(spine,"أمن",.46,.2,"#e8e8ee","#1b1c21",[0,.66,-.405],[0,PI,0]);
 if(L.num)label(spine,L.num,.26,.24,null,"#ffffff",[0,.36,.402]);if(L.num)label(spine,L.num,.34,.34,null,"#ffffff",[0,.5,-.405],[0,PI,0]);
 if(L.tie)label(spine,"ف",.2,.2,null,"#ffffff",[0,.66,.425]);
 // what happened to his clothes: coffee down his front, paint on it, a seam that gave way at the back (R.stain(k): how much of it is there, 0 … 1)
 if(opt.stain){const g=grp(spine),B=[],tr=opt.stain==="tear";if(tr){const f=(L2,c,v,z)=>{const m=H.add(g,GEO.shape(L2,.02),c,v||"",[0,0,z],[0,PI,0]);m.castShadow=false;B.push(m);return m};const zg=(w,n)=>{const L2=[],h=1.0;for(let i=0;i<=n;i++)L2.push([w*sin(PI*i/n)*(i%2?1:.62)+.012,.02+h*i/n]);for(let i=n;i>=0;i--)L2.push([-w*sin(PI*i/n)*(i%2?.62:1)-.012,.02+h*i/n]);return L2};
   f(zg(.34,10),0x3a2430,"",-.42);f(zg(.25,10),0xff9ac0,"",-.445);[[.06,.3],[-.07,.45],[.05,.62],[-.05,.76]].forEach(q=>{const m=H.add(g,GEO.sph(.045,8,6),0xffffff,"",[q[0],q[1],-.46],null,[1,1,.3]);m.castShadow=false;B.push(m)});[.26,.5,.72].forEach((y,i)=>{const m=H.add(g,GEO.cyl(.012,.012,.5,5),0xffffff,"",[0,y,-.47],[0,0,PI/2+(i%2?.35:-.3)]);m.castShadow=false;B.push(m)})}
  else{const c=opt.stain==="paint"?0x2f6fd8:opt.stain==="tea"?0x9a4a1a:opt.stain==="juice"?0xff9a2a:0x6b3a17,c2=shade(c,.22);[[.0,.42,.23,.2],[-.16,.26,.16,.17],[.15,.2,.15,.2],[.02,.02,.14,.24],[-.12,-.02,.07,.16],[.2,.52,.08,.08],[-.24,.5,.06,.06]].forEach(([x,y,r,h],i)=>{const z=.375-abs(x)*.22-(y<.1?0:0),m=H.add(g,GEO.sph(1,12,8),i>4?c2:c,"",[x,y,z],[0,x*.8,0],[r,h,.055]);m.castShadow=false;B.push(m)});if(R.skirt){const g2=grp(body);[[0,-.12,.1,.2],[-.13,-.2,.05,.14],[.14,-.16,.06,.15]].forEach(([x,y,r,h])=>{const m=H.add(g2,GEO.sph(1,10,6),c,"",[x,y,.37],null,[r,h,.05]);m.castShadow=false;B.push(m)})}}
  const S0=B.map(m=>m.scale.clone());B.forEach(m=>m.userData.nb=1);R.stain=k=>{R.stk=k;B.forEach((m,i)=>{const q=cl(k*1.6-i*.08,0,1);m.visible=q>.02;m.scale.copy(S0[i]).multiplyScalar(max(.02,q))})};R.stain(1)}
 /* what a pose may hold */
 const add=H.add,sm=(par,geo,c,v,p,r)=>{const m=add(par,geo,c,v,p,r);return m};
 if(L.cane){const c=grp(aL.wr);sm(c,GEO.cyl(.033,.028,1.06,8),0x6b4424,"",[0,-.55,.05]);sm(c,GEO.tor(.085,.033,PI),0x6b4424,"",[0,-.02,.135],[0,PI/2,0]);sm(c,GEO.cyl(.036,.04,.06,8),0x2a2a2e,"",[0,-1.07,.05]);R.cane=c;px(c,[-.05,.05,-1.1,.1,-.02,.24],c)}
 if(L.beads){const b=grp(aL.wr);for(let i=0;i<12;i++){const a=i/12*PI*2;sm(b,GEO.sph(.022,6,5),i?0xb5651d:0xd3262b,"s",[sin(a)*.03,-.28+cos(a)*.1,sin(a)*.085])}R.beads=b}
 const ph=grp(aR.hd);sm(ph,GEO.rbox(.22,.42,.05,.035),0x23232a,"s",[0,0,.0]);sm(ph,GEO.box(.185,.35,.012),0x7fc8ff,"e",[0,.0,.032]);sm(ph,GEO.box(.12,.03,.014),0xffffff,"b",[0,.1,.034]);sm(ph,GEO.box(.15,.09,.014),0xffd23a,"b",[0,-.02,.034]);sm(ph,GEO.sph(.028,8,6),0x101018,"s",[.05,.14,-.03]);ph.visible=false;R.phone=ph;px(ph,[-.12,.12,-.22,.22,-.05,.05],ph);
 const bx=grp(root);sm(bx,GEO.rbox(.9,.66,.7,.03),0xc89a5b,"",[0,0,0]);sm(bx,GEO.box(.16,.67,.71),0xe8d6a8,"",[0,0,0]);sm(bx,GEO.box(.24,.12,.01),0x8a6236,"",[.24,-.12,.355]);bx.position.set(0,2.0,.78);bx.visible=false;R.box=bx;px(bx,[-.45,.45,-.33,.33,-.36,.36],bx);
 const ex=grp(hd);sm(ex,GEO.cyl(.085,.042,.42,8),0xff2a2a,"e",[0,.32,0]);sm(ex,GEO.sph(.07,8,6),0xff2a2a,"e",[0,0,0]);ex.position.set(.1,1.25,0);ex.visible=false;R.exc=ex;px(ex,[-.09,.09,-.07,.53,-.09,.09],ex);
 const sc=(L.scale||1)*(opt.s||1);root.scale.setScalar(sc);if(L.scale<1)hd.scale.setScalar(1.16);
 R.h=3.5*sc;R.top=3.5*sc;R.w=1.3*sc;R.dep=L.dress==="gown"?.8:.62;R.wid=L.dress==="gown"?.84:L.bisht?.86:.78;
 R.dispose=()=>{R.cl.forEach(c=>c.g.dispose())};if(L.rig)L.rig(R,put,px);
 pose(R,"stand",0,0);return R}
const CMT={};
function clothMat(k){if(CMT[k])return CMT[k];const m=k==="veil"?MD3.std({color:0xffffff,transparent:true,opacity:.34,depthWrite:false}):k==="shemagh"?MD3.std({color:0xffffff,map:MD3.tex("shemagh")}):MD3.std({color:0xf8f7f3});m.side=T.DoubleSide;m.userData.keep=1;return CMT[k]=m}
/* =====================================================================================
   POSES. P: spine, head, arms (L/Rr: [out, forward, inward twist, forearm twist, wrist], eL/eR elbows), hips (px,y,pz moved, pw turned,
   pr tilted), legs (gL/gR: [turn of the thigh as a quaternion ×4, knee, foot pitch (toes down +), foot turned]), gr: stands on the floor,
   air: how high off it, lap: the cloth of someone sitting cross-legged, rx/rz/lx/ly: the whole body laid down.
   ===================================================================================== */
const PKEYS=["eL","eR","y","px","pz","pw","pr","rx","rz","lx","ly","gr","air","lap"],PARR=["sp","hd","L","Rr"],LEGK=["y","px","pz","pw","pr","gr","air","lap"];
/* arms that reach a place: [out, forward, inward twist, forearm twist], elbow. (worked out from where the hand should be) */
const ARM={hip:[[.77,-.25,1.04,0],1.83],belly:[[.17,.34,1.03,0],1.69],mouth:[[.03,1.63,.9,0],1.66],mic:[[.05,1.53,.93,0],1.68],ear:[[.63,2.19,.66,0],2.04],brow:[[.3,2.43,.98,0],1.23],eye:[[-.03,1.77,.61,0],1.54],cheek:[[.38,1.79,.62,0],1.97],
 temple:[[.68,2.47,.9,0],1.81],cup:[[.25,1.71,.84,0],1.73],dua:[[.01,.93,.71,1.35],1.83],pad:[[.02,.59,.72,0],1.71],box:[[.18,.35,.39,0],1.71],press:[[.04,1.05,.97,0],1.61],lap:[[.15,.14,.69,0],1.5],knee:[[.37,-.07,.43,0],1.45],hug:[[-.37,1.05,1.16,0],1.48],hug2:[[-.3,.84,1.24,0],1.34],
 clap0:[[-.1,.98,.9,0],1.54],clap1:[[.14,.88,.73,0],1.77],film:[[-.08,1.95,.92,0],.82],film2:[[-.03,1.89,.94,0],.93],bite:[[-.09,1.52,.83,0],1.61],plate:[[-.05,.66,.8,.6],1.72],dish:[[-.03,.41,.73,.9],1.84],stir:[[-.06,.79,.81,0],1.31],bowl:[[.02,.58,.72,.6],1.42]};
const armL=(P,k,h)=>{const a=ARM[k];P.L=a[0].slice();P.eL=a[1];if(h)P.hL=h},armR=(P,k,h)=>{const a=ARM[k];P.Rr=a[0].slice();P.eR=a[1];if(h)P.hR=h},arms=(P,k,h)=>{armL(P,k,h);armR(P,k,h)},
 armMix=(P,sd,k0,k1,u)=>{const a=ARM[k0],b=ARM[k1],v=a[0].map((x,i)=>x+(b[0][i]-x)*u),e=a[1]+(b[1]-a[1])*u;if(sd>0){P.L=v;P.eL=e}else{P.Rr=v;P.eR=e}};
const newP=()=>({sp:[0,0,0],hd:[0,0,0],L:[.1,.02,0,0,0],Rr:[.1,.02,0,0,0],gL:[0,0,0,1,0,0,.14],gR:[0,0,0,1,0,0,-.14],eL:.16,eR:.16,y:0,px:0,pz:0,pw:0,pr:0,rx:0,rz:0,lx:0,ly:0,gr:1,air:0,lap:0,jit:0,hL:"r",hR:"r",ex:["o","n","n"],fx:null,prop:null});
function poseCopy(P){const o={};PKEYS.forEach(k=>o[k]=P[k]);PARR.forEach(k=>{const a=P[k];o[k]=[a[0]||0,a[1]||0,a[2]||0,a[3]||0,a[4]||0]});o.gL=P.gL.slice();o.gR=P.gR.slice();return o}
const legMix=(A,B,e)=>{const d=A[0]*B[0]+A[1]*B[1]+A[2]*B[2]+A[3]*B[3],s=d<0?-1:1,o=[0,0,0,0,0,0,0];for(let i=0;i<4;i++)o[i]=A[i]+(B[i]*s-A[i])*e;const l=Math.hypot(o[0],o[1],o[2],o[3])||1;for(let i=0;i<4;i++)o[i]/=l;for(let i=4;i<7;i++)o[i]=A[i]+(B[i]-A[i])*e;return o};
function poseLerp(P,F,e,legs){PKEYS.forEach(k=>{if(legs||!LEGK.includes(k))P[k]=F[k]+(P[k]-F[k])*e});PARR.forEach(k=>{const p=P[k],f=F[k];for(let i=0;i<5;i++)p[i]=(f[i]||0)+((p[i]||0)-(f[i]||0))*e});if(legs){P.gL=legMix(F.gL,P.gL,e);P.gR=legMix(F.gR,P.gR,e)}}
/* a thigh pointing along d with the knee's front toward z (both unit vectors): its turn as a quaternion */
function basisQ(dx,dy,dz,zx,zy,zz,o){const yx=-dx,yy=-dy,yz=-dz,xx=yy*zz-yz*zy,xy=yz*zx-yx*zz,xz=yx*zy-yy*zx,tr=xx+yy+zz;
 if(tr>0){const s=.5/Math.sqrt(tr+1);o[3]=.25/s;o[0]=(yz-zy)*s;o[1]=(zx-xz)*s;o[2]=(xy-yx)*s}
 else if(xx>yy&&xx>zz){const s=2*Math.sqrt(1+xx-yy-zz);o[3]=(yz-zy)/s;o[0]=.25*s;o[1]=(yx+xy)/s;o[2]=(zx+xz)/s}
 else if(yy>zz){const s=2*Math.sqrt(1+yy-xx-zz);o[3]=(zx-xz)/s;o[0]=(yx+xy)/s;o[1]=.25*s;o[2]=(zy+yz)/s}
 else{const s=2*Math.sqrt(1+zz-xx-yy);o[3]=(xy-yx)/s;o[0]=(zx+xz)/s;o[1]=(zy+yz)/s;o[2]=.25*s}}
/* two-bone IK: the ankle of leg s (1 left, −1 right) at x,y,z (the frame of the root, floor 0), the knee toward the front and a little out */
function ik(P,s,tx,ty,tz,out){let x=tx-P.px,y=ty-HY-P.y,z=tz-P.pz;if(P.pw){const c=cos(P.pw),n=sin(P.pw),q=x*c-z*n;z=x*n+z*c;x=q}if(P.pr){const c=cos(P.pr),n=sin(P.pr),q=x*c+y*n;y=-x*n+y*c;x=q}
 x-=s*HX;const l=hyp(x,y,z)||1e-6,D=cl(l,.26,TH+SH-.004),ux=x/l,uy=y/l,uz=z/l;
 let wx=s*(out==null?.12:out),wy=0,wz=1;const d=wx*ux+wy*uy+wz*uz;wx-=d*ux;wy-=d*uy;wz-=d*uz;const wl=hyp(wx,wy,wz)||1;wx/=wl;wy/=wl;wz/=wl;
 const ca=cl((TH*TH+D*D-SH*SH)/(2*TH*D),-1,1),sa=Math.sqrt(1-ca*ca),g=s>0?P.gL:P.gR,dx=ux*ca+wx*sa,dy=uy*ca+wy*sa,dz=uz*ca+wz*sa;
 basisQ(dx,dy,dz,wx*ca-ux*sa,wy*ca-uy*sa,wz*ca-uz*sa,g);g[4]=PI-Math.acos(cl((TH*TH+SH*SH-D*D)/(2*TH*SH),-1,1))}
/* the same from where the knee and the ankle are (the frame of the hips) */
function legKA(P,s,K,A){const g=s>0?P.gL:P.gR,d=nrm([K[0]-s*HX,K[1],K[2]]),e=nrm([A[0]-K[0],A[1]-K[1],A[2]-K[2]]),c=cl(d[0]*e[0]+d[1]*e[1]+d[2]*e[2],-1,1),b=nrm([e[0]-d[0]*c,e[1]-d[1]*c,e[2]-d[2]*c]);basisQ(d[0],d[1],d[2],-b[0],-b[1],-b[2],g);g[4]=Math.acos(c)}
/* a leg by its angles: forward, out, knee, foot */
function legA(P,s,p,o,k,b){const g=s>0?P.gL:P.gR,so=sin(s*o/2),co=cos(s*o/2),sp=sin(-p/2),cp=cos(-p/2);g[0]=co*sp;g[1]=so*sp;g[2]=so*cp;g[3]=co*cp;g[4]=k;g[5]=b==null?0:b}
/* feet on the floor: left foot x outward & z forward, right foot the same, the hips' height; hl/hr: how high each is lifted, bl/br: toes down */
function feet(P,xl,zl,xr,zr,y,hl,hr,bl,br){P.y=y;const f=(s,x,z,h,b)=>{const g=s>0?P.gL:P.gR,yw=s*(P.toe==null?.16:P.toe);b=b||0;h=h||0;const f1=sin(yw),f2=cos(yw),r=-BALL*cos(b)+AN*sin(b)+BALL;g[5]=b;g[6]=yw;ik(P,s,s*x+f1*r+P.ox,h+AN*cos(b)+(b>0?BALL*sin(b):HEEL*-sin(b))-P.fl,z+f2*r+P.oz)};f(1,xl,zl,hl,bl);f(-1,xr,zr,hr,br)}
/* which plants a foot stands on or swings between: s steps walked, n in all, p 1 for the foot that sets off first, du the share of a step it
   stays down after (and before) the body passes over it */
function footAt(s,n,p,du,o){let a=0,b=p?1:2;for(;;){const end=b>n;if(end)b=n;if(b<=a){o.a=o.b=a;o.u=-1;o.e=s-a;return o}const up=a===0&&p?0:a+du,dn=end?n:b-du;if(s<up){o.a=o.b=a;o.u=-1;o.e=s-a;return o}if(s<dn){o.a=a;o.b=b;o.u=(s-up)/(dn-up);o.e=0;o.end=end;return o}a=b;b+=2}}
const FA={a:0,b:0,u:0,e:0,end:false};
/* walking: the legs and hips from the steps on the floor (G: s steps so far, n in all, l a step's length, run 0..1, at(k,side) where step k lands) */
function gaitLegs(P,G){const run=G.run||0,n=G.n,s=G.s,sg=G.first||1,du=mix(.6,.38,run),w=min(1,max(0,min(s,n-s)/.5)),l=G.l,zl=.6*l-.014,yl=Math.sqrt(max(.2,2.002-zl*zl))+.1-HY,c2=(1-cos(2*PI*s))/2;
 P.y=mix(-.02+(min(-.03,yl)+.02)*c2,mix(-.02,-.17+.1*c2,w),run);P.px=-sg*.036*cos(PI*s)*w*(1-run*.5);P.pw=-sg*sin(PI*s)*w*mix(.13,.2,run)*min(1,l);P.pr=sg*cos(PI*s)*w*.025;P.gr=0;P.air=0;
 for(const sd of[1,-1]){const p=sd===sg?1:0,f=footAt(s,n,p,du,FA),g=sd>0?P.gL:P.gR,A=G.at(f.a,sd);let x=A.x,z=A.z,yw=A.yaw,b=0,yb=0;
  if(f.u<0){if(f.a>0&&f.a<n){const q=(f.e+du)/.17;if(q<1)b=-mix(.26,.12,run)*(1-ez(q))}if(f.e>.18&&f.a<n)b=mix(.95,1.1,run)*ez((f.e-.18)/(du-.18));if(b<0)yb=(BALL+HEEL)*sin(-b)}
  else{const u=f.u,B=G.at(f.b,sd),q=ez(u),b0=f.a===0&&p?0:mix(.95,1.1,run),b1=f.end?0:-mix(.26,.12,run);x=mix(x,B.x,q);z=mix(z,B.z,q);yw=mix(yw,B.yaw,q);
   b=mix(b0,b1,ez(u/.8))+(run*.55+(b0?0:.45))*sin(PI*min(1,u/.7));yb=mix(.13,.42,run)*min(1,l)*sin(PI*Math.pow(u,.85))+(b<0?(BALL+HEEL)*sin(-b):0)}
  yw+=sd*.1;const f1=sin(yw),f2=cos(yw),r=BALL-BALL*cos(b)+(b>0?AN*sin(b):0);g[5]=b;g[6]=yw;ik(P,sd,x+f1*r,yb+AN*cos(b)+(b>0?BALL*sin(b):-BALL*sin(-b)*0)+0,z+f2*r,.06)}
 return{w,a:sg*sin(PI*s)*w}}
/* turning on the spot: small steps, one foot after the other (G.tn rounds of them, u the share of the turn done, a0/a1 where he was and will be facing) */
function turnLegs(P,G){const L=G.a1>G.a0?1:-1;P.y=-.03;P.gr=0;for(const sd of[1,-1]){const lead=sd===L?0:.5,M=G.tn,u=cl(G.u,0,1)*M;let r=Math.floor(u),v=(u-r-lead)*2;if(r>=M){r=M-1;v=1}const q=cl(v,0,1),a=mix(mix(G.a0,G.a1,r/M),mix(G.a0,G.a1,(r+1)/M),ez(q)),h=.12*sin(PI*q),x0=sd*.2,z0=sd*.03,g=sd>0?P.gL:P.gR,yw=a+sd*.14;
  g[5]=.35*sin(PI*q);g[6]=yw;ik(P,sd,x0*cos(a)+z0*sin(a),AN+h,-x0*sin(a)+z0*cos(a),.05)}}
const GW={x:0,z:0,yaw:0};
/* walking with no path given (measuring a walk): straight ahead */
const freeGait=(t,run)=>{const l=run?1.5:1.08,s=1+t*(run?2.8:2.4);return{s,n:1e6,l,run:run?1:0,first:1,at:(k,sd)=>{GW.x=sd*(run?.1:.13);GW.z=(k-s)*l;GW.yaw=0;return GW}}};
const S=sin,A=abs,mx=v=>v>0?v:0;
/* ---------- every pose: (P, t, R, h) with h.f = feet on the floor ---------- */
const POSE={
 stand(P,t){const b=S(t*1.7);P.L=[.1+b*.012,.02,0];P.Rr=[.1+b*.012,.02,0];P.eL=.18;P.eR=.18;P.hd=[0,S(t*.8)*.16,0];P.sp=[b*.012,0,-S(t*.45)*.012];P.px=S(t*.45)*.025;P.pr=S(t*.45)*.014;feet(P,.2,.03,.2,-.03,-.02)},
 panic(P,t){const k=S(t*20)*.32;P.L=[2.45+k,.2,0,1.2];P.Rr=[2.45-k,.2,0,1.2];P.eL=P.eR=.4+S(t*20)*.2;P.hL=P.hR="o";P.hd[1]=S(t*12)*.3;P.sp=[-.04,S(t*8)*.12,S(t*16)*.05];const q=S(t*16);feet(P,.19,.02,.19,-.02,-.08+A(q)*.03,mx(q)*.3,mx(-q)*.3,mx(q)*.5,mx(-q)*.5);P.ex=["w","o","up"];P.fx="sweat"},
 cry(P,t){arms(P,"eye","f");const q=S(t*7)*.09;P.L[0]+=q;P.Rr[0]+=q;P.hd=[.32,0,S(t*6)*.05];P.sp=[.16+S(t*9)*.03,0,S(t*18)*.03];P.toe=0;feet(P,.14,.02,.14,-.02,-.07+S(t*9)*.015);P.ex=["c","frown","sad"];P.fx="tears"},
 laugh(P,t){const q=A(S(t*7));P.sp=[-.14+q*.18,0,S(t*3.5)*.05];P.hd=[-.24+q*.12,0,S(t*3.5)*.08];arms(P,"belly","o");P.L[1]+=q*.06;P.Rr[1]+=q*.06;feet(P,.24,.05,.24,-.05,-.05-q*.08);P.ex=["h","grin","up"]},
 sit(P,t,R){P.gr=0;P.y=-.95;const sy=R.seat||0,hip=.55+sy;arms(P,"lap");P.sp[0]=.03+S(t*1.7)*.012;P.hd[1]=S(t*.8)*.12;
  if(hip<.88){const q=cl((.88-hip)/.5,0,1);P.fl=sy;feet(P,.2,.71+.12*q,.2,.67+.12*q,-.95)}   // his feet on the floor in front of the seat
  else{const k=S(t*2.1)*.13;legA(P,1,1.42,.05,1.38+k,.12);legA(P,-1,1.42,.05,1.38-k,.12)}},   // too high for that: they hang and swing
 point(P,t){P.Rr=[.2,1.52+S(t*5)*.03,.06];P.eR=.08;P.hR="p";armL(P,"hip","f");P.hd=[-.02,S(t*2)*.08,0];P.sp=[.08,.16,0];feet(P,.2,-.16,.22,.2,-.05);P.ex=["w","o","angry"]},
 angry(P,t){const q=mx(S(t*8));P.Rr=[.35,2.35+S(t*16)*.2,.2];P.eR=1.35;P.hR="f";armL(P,"hip","f");P.sp=[.13,-.1,0];P.hd=[.04,0,S(t*16)*.05];feet(P,.24,.1,.24,-.06,-.07,0,q*.22,0,-.1*q);P.ex=["o","frown","angry"];P.fx="steam"},
 faint(P,t,R){P.gr=0;P.rz=PI/2;P.ly=R.wid;P.lx=1.5;P.L=[.12,.7,.2];P.Rr=[.1,1.15,0];P.eL=.7;P.eR=.45;P.hL=P.hR="o";legA(P,1,.55,0,.85,.5);legA(P,-1,.05,0,.3,.6);P.hd=[-.1,0,.22];P.sp=[.1,0,0];P.ex=["x","o","n"];P.fx="stars"},
 dance(P,t){const k=S(t*8),q=S(t*4);P.L=[1.25+k*.95,.35,0,1];P.Rr=[1.25-k*.95,.35,0,1];P.eL=P.eR=.65;P.hL=P.hR="o";P.px=k*.09;P.pr=-k*.12;P.sp=[0,q*.18,k*.2];P.hd=[0,0,-k*.12];feet(P,.24,.04,.24,-.04,-.09+A(k)*.04,mx(k)*.2,mx(-k)*.2,mx(k)*.5,mx(-k)*.5);P.ex=["h","grin","up"];P.fx="notes"},
 sleep(P,t,R){P.gr=0;P.rx=-PI/2;P.rz=PI/2;P.ly=R.dep;P.lx=1.5;arms(P,"belly","o");P.L[1]-=S(t*1.6)*.03;P.Rr[1]-=S(t*1.6)*.03;P.sp[0]=S(t*1.6)*.025;P.hd=[.12,0,.15];legA(P,1,.12,.04,.2,.55);legA(P,-1,.02,.04,.05,.55);P.ex=["c","o","n"];P.fx="zzz"},
 sitf(P,t){P.gr=0;P.y=-1.22;P.lap=1;legKA(P,1,[.7,-.13,.5],[.0,-.185,.46]);legKA(P,-1,[-.7,-.13,.5],[-.0,-.185,.36]);P.gL[5]=P.gR[5]=.9;P.gL[6]=-.9;P.gR[6]=.9;arms(P,"knee");P.sp=[.07+S(t*1.7)*.012,0,0];P.hd[1]=S(t*.8)*.15},
 shocked(P,t){const q=S(t*22)*.02;arms(P,"cheek","o");P.L[0]+=q;P.Rr[0]+=q;P.sp=[-.15,0,q];P.hd=[-.04,0,-q];P.pz=-.05;feet(P,.25,.12,.25,-.14,-.07);P.ex=["w","o","up"];P.prop="exc"},
 clap(P,t){const k=A(S(t*10));armMix(P,1,"clap0","clap1",k);armMix(P,-1,"clap0","clap1",k);P.hL=P.hR="o";P.sp=[.02,0,S(t*5)*.03];feet(P,.21,.04,.21,-.04,-.05+k*.03);P.ex=["h","smile","up"]},
 phone(P,t){armR(P,"ear","f");armL(P,"hip","f");P.hd=[0,-.1,-.1];P.sp=[0,S(t*1.1)*.06,0];P.px=.03;P.pr=-.03;feet(P,.21,.1,.2,-.04,-.03);P.ex=["o","talk","up"];P.prop="phone"},
 film(P,t){armR(P,"film","f");armL(P,"film2","f");P.hd=[.05,S(t*1.3)*.06,0];P.sp=[.02,S(t*1.3)*.08,0];feet(P,.24,.06,.24,-.06,-.05);P.ex=["h","grin","up"];P.prop="film"},
 cough(P,t){const k=A(S(t*9));armR(P,"mouth","f");armL(P,"belly","o");P.sp=[.2+k*.24,0,0];P.hd=[.1+k*.1,0,0];P.pz=-.06;feet(P,.2,.08,.2,-.06,-.08-k*.03);P.ex=["c","o","sad"];P.fx="cough"},
 sweat(P,t){armR(P,"brow","o");P.Rr[0]+=S(t*5)*.09;P.Rr[2]+=S(t*5)*.12;armL(P,"hip","f");P.hd=[-.06,S(t*1.5)*.08,.05];P.sp=[-.04,0,0];feet(P,.21,.06,.2,-.03,-.04);P.ex=["o","o","sad"];P.fx="sweat"},
 eat(P,t){const u=ez(.5+.75*S(t*4));armMix(P,-1,"plate","bite",u);P.hR="f";armL(P,"dish","o");P.hd=[.08+.05*S(t*9),0,0];feet(P,.2,.05,.2,-.03,-.03);P.ex=["h","talk","n"]},
 carry(P,t){arms(P,"box","o");P.sp=[-.06,0,S(t*3)*.02];feet(P,.22,.06,.22,-.04,-.05);P.ex=["o","n","n"];P.prop="box"},
 wave(P,t){const k=S(t*9);P.Rr=[2.55+k*.28,.12,0,1.4];P.eR=.32-k*.12;P.hR="o";armL(P,"hip","f");P.sp=[0,0,.05];P.hd=[-.04,0,-.06];P.px=.03;feet(P,.2,.03,.2,-.03,-.03);P.ex=["h","smile","up"]},
 hide(P,t){arms(P,"temple","o");P.L[0]+=.15;P.Rr[0]+=.15;P.sp=[.6,0,S(t*24)*.012];P.hd=[.3,0,0];P.pz=-.26;feet(P,.24,.1,.24,.0,-.62,0,0,.35,.35);P.ex=["c","frown","sad"]},
 shiver(P,t){armL(P,"hug","o");armR(P,"hug2","o");P.sp=[.14,0,0];P.hd=[.1,0,S(t*31)*.03];P.jit=.035;P.toe=-.12;feet(P,.13,.03,.13,-.03,-.1+S(t*34)*.008);P.ex=["w","frown","sad"];P.fx="breath"},
 stuck(P,t){const k=S(t*5);P.Rr=[.75,2.25+k*.3,0,.6];P.L=[.75,2.25-k*.3,0,.6];P.eL=P.eR=.5;P.hL=P.hR="o";P.sp=[.12,0,k*.14];P.hd[2]=-k*.1;P.px=-k*.08;feet(P,.3,.1,.3,-.06,-.12-k*.03,0,0,mx(k)*.35,mx(-k)*.35);P.ex=["w","o","up"];P.fx="sweat"},
 windup(P,t){P.Rr=[.3,3.35+S(t*9)*.05,0];P.eR=1.5;P.hR="f";P.L=[.25,1.25,0];P.eL=.15;P.hL="o";P.sp=[-.16,-.5,0];P.hd=[0,.3,0];P.pz=-.12;feet(P,.2,.34,.22,-.28,-.08,.04,0,-.2);P.ex=["o","grin","angry"]},
 throw(P,t){P.Rr=[.12,1.1,0];P.eR=.12;P.hR="o";P.L=[.35,-.3,0];P.eL=.4;P.sp=[.4,.45,0];P.hd[0]=-.18;P.pz=.18;feet(P,.2,.4,.2,-.42,-.16,0,0,0,.7);P.ex=["w","o","up"]},
 reach(P,t){P.L=[.05,1.45+S(t*7)*.06,0];P.Rr=[.05,1.45-S(t*7)*.06,0];P.eL=P.eR=.14;P.hL=P.hR="o";P.sp[0]=.32;P.pz=.06;feet(P,.21,.3,.21,-.22,-.09,0,0,0,.25);P.ex=["o","grin","n"]},
 pull(P,t){const k=S(t*7);P.L=[.02,1.2,.1];P.Rr=[.02,1.28,.1];P.eL=P.eR=.45+k*.1;P.hL=P.hR="f";P.sp=[-.36+k*.06,0,0];P.pz=-.22+k*.04;P.hd[0]=.12;feet(P,.24,.36,.24,-.1,-.26+k*.02);P.ex=["c","frown","angry"];P.fx="sweat"},
 spray(P,t){P.Rr=[.05,1.35,.05];P.eR=.35;P.hR="f";P.L=[.1,1.1,.4];P.eL=.8;P.hL="f";P.sp=[.02,S(t*3)*.1,0];P.jit=.014;feet(P,.24,.24,.24,-.22,-.1);P.ex=["o","grin","angry"]},
 spin(P,t){const k=S(t*16);P.Rr=[.15,3.0,0];P.eR=.25+k*.2;P.hR="f";P.L=[.5,.35,.4];P.eL=.5;P.sp=[0,k*.2,-.1];P.px=k*.03;feet(P,.22,.06,.22,-.06,-.06);P.ex=["h","grin","up"]},
 /* the plan's verbs, acted out with the whole body (the item, when there is one, rides in the right hand) */
 hit(P,t){const k=(t*1.9)%1,up=k<.62,u=up?k/.62:(k-.62)/.38;P.Rr=[.18,up?1.6+u*1.75:max(.85,3.35-u*9),0];P.eR=up?.5+u*.6:.15;P.hR="f";P.L=[.35,.75,.3];P.eL=1.1;P.hL="f";P.sp=[up?-.18*u:.38,up?-.25*u:.12,0];P.hd[0]=up?-.1:.15;const d=up?ez(u):1-ez(u*1.6);P.pz=.06-d*.14;feet(P,.2,.28,.22,-.2,-.09-(1-d)*.09,0,0,0,(1-d)*.4);P.ex=["o","grin","angry"]},
 hammer(P,t){const k=(t*3.6)%1,up=k<.6,u=up?k/.6:(k-.6)/.4;P.Rr=[.12,up?1.15+u*1.25:max(1.05,2.4-u*5),0];P.eR=1.05;P.hR="f";P.L=[.12,1.15,.2];P.eL=.85;P.sp[0]=.34;P.hd[0]=.3;feet(P,.22,.18,.22,-.14,-.16-(up?0:.03));P.ex=["o","n","angry"]},
 kick(P,t,R){const k=(t*1.4)%1,hi=!R||R.L.dress==="pants"?1.5:1.12,p=k<.38?-.75*(k/.38):k<.55?-.75+(k-.38)/.17*(hi+.75):mx(hi*(1-(k-.55)*2.2)),kn=k<.38?1.35*ez(k/.38):k<.55?1.35*(1-(k-.38)/.17):mx(.9*ez((k-.55)/.2)*(1-ez((k-.75)/.25)));P.L=[1.0,.35,0];P.Rr=[1.0,.35,0];P.eL=P.eR=.35;P.sp=[k<.38?.15:-.2,0,-.05];P.hd[0]=.15;P.px=.06;feet(P,.12,.02,.2,-.05,-.05);if(k<.96||p>.02)legA(P,-1,p,.02,kn,p<0?p*-.6:-.2-p*.55+.25);P.ex=["w","grin","angry"]},
 push(P,t){const q=S(t*7);P.Rr=[.1,1.42,.05];P.L=[.1,1.42,.05];P.eL=P.eR=.28+q*.12;P.hL=P.hR="o";P.wr=1;P.sp[0]=.46;P.jit=.012;P.hd[0]=-.16;P.pz=-.02-q*.02;feet(P,.21,.16,.22,-.66,-.24,0,0,0,.75);P.ex=["c","frown","angry"];P.fx="sweat"},
 lift(P,t){const q=S(t*3);P.L=[.24,2.6+q*.12,0];P.Rr=[.24,2.6+q*.12,0];P.eL=P.eR=.55-q*.15;P.hL=P.hR="o";P.sp[0]=-.08;P.hd[0]=-.3;feet(P,.29,.04,.29,-.04,-.2+q*.14);P.ex=["c","grin","up"];P.fx="sweat"},
 sweep(P,t){const q=S(t*6);P.Rr=[.25+q*.5,.75,0];P.L=[.25-q*.5,.85,0];P.eL=P.eR=.4;P.hL=P.hR="f";P.sp=[.36,q*.3,0];P.hd[0]=.22;P.px=q*.07;feet(P,.25,.16,.25,-.14,-.13);P.ex=["o","n","n"]},
 dig(P,t){const k=(t*2.2)%1,dn=k<.45?k/.45:1-(k-.45)/.55;P.Rr=[.12,.55+dn*1.1,0];P.L=[.12,.7+dn*1.1,0];P.eL=P.eR=.5;P.hL=P.hR="f";P.sp[0]=.25+dn*.5;P.pz=-.08-dn*.08;feet(P,.23,.24,.23,-.22,-.12-dn*.2,0,0,0,dn*.3);P.ex=["c","frown","n"];P.fx=dn>.8?"sweat":null},
 wipe(P,t){const q=S(t*8);P.Rr=[.25+q*.38,1.35+cos(t*8)*.3,0];P.eR=.5;P.hR="o";armL(P,"hip","f");P.sp=[.24,q*.08,0];P.hd[0]=.18;P.px=-q*.05;feet(P,.23,.16,.23,-.14,-.09);P.ex=["o","smile","n"]},
 pour(P,t){P.Rr=[.18,2.2,0];P.eR=1.0+S(t*3)*.05;P.hR="f";P.L=[.3,.9,.2];P.eL=.6;P.hL="o";P.sp[0]=.08;P.hd=[.14,.1,0];feet(P,.21,.12,.21,-.1,-.04);P.ex=["o","grin","n"]},
 squeeze(P,t){arms(P,"press","f");const q=S(t*15)*.05;P.L[2]+=q;P.Rr[2]+=q;P.sp[0]=.15;P.jit=.02;P.hd[0]=-.02;feet(P,.24,.08,.24,-.08,-.12);P.ex=["c","grin","angry"];P.fx="sweat"},
 shake(P,t){const q=S(t*19);P.L=[.18,2.2+q*.26,.1];P.Rr=[.18,2.2-q*.26,.1];P.eL=P.eR=.6;P.hL=P.hR="f";P.jit=.016;P.sp[2]=q*.03;feet(P,.24,.08,.24,-.08,-.09+A(q)*.03);P.ex=["h","grin","up"]},
 cut(P,t){P.Rr=[.1,1.2+S(t*15)*.24,.1];P.eR=.68;P.hR="f";P.L=[.18,1.0,.35];P.eL=.95;P.hL="o";P.sp[0]=.28;P.hd[0]=.26;feet(P,.21,.16,.21,-.12,-.08);P.ex=["o","n","angry"]},
 stir(P,t){armR(P,"stir","f");P.Rr[0]+=cos(t*7)*.2;P.Rr[1]+=S(t*7)*.18;armL(P,"bowl","f");P.sp[0]=.24;P.hd[0]=.24;P.px=cos(t*7)*.02;feet(P,.21,.12,.21,-.1,-.06);P.ex=["o","smile","n"]},
 press(P,t){const q=A(S(t*5));P.Rr=[.05,1.45,.05];P.eR=.12+q*.3;P.hR="p";armL(P,"hip","f");P.sp=[.2+(1-q)*.08,.12,0];P.hd[0]=.08;feet(P,.2,-.06,.21,.2,-.05);P.ex=["o","n","up"]},
 shout(P,t){const q=S(t*11);arms(P,"cup","o");P.sp[0]=.2+q*.05;P.hd[0]=-.16;feet(P,.23,.24,.23,-.22,-.1);P.ex=["w","o","angry"]},
 sing(P,t){const q=S(t*3);armR(P,"mic","f");P.L=[1.3+q*.35,.45,0];P.eL=.3;P.hL="o";P.sp=[-.05,0,q*.14];P.hd=[-.1,0,q*.12];P.px=-q*.06;P.pr=q*.05;feet(P,.22,.05,.22,-.05,-.07+A(S(t*6))*.03,mx(S(t*6))*.05);P.ex=["h","talk","up"];P.fx="notes"},
 pray(P,t){const q=S(t*2)*.04;arms(P,"dua","o");P.L[1]+=q;P.Rr[1]+=q;P.hd[0]=-.26;P.sp[0]=-.06;P.toe=.08;feet(P,.18,.0,.18,.0,-.02);P.ex=["c","smile","up"]},
 scare(P,t){const q=S(t*12);P.L=[.75,2.3,.2,.8];P.Rr=[.75,2.3,.2,.8];P.eL=P.eR=1.25+q*.12;P.hL=P.hR="o";P.sp[0]=.34+S(t*6)*.05;P.hd[0]=-.12;feet(P,.28,.24,.28,-.2,-.17);P.ex=["w","grin","angry"]},
 // (that hurt: up and down on one foot, the other in his hands)
 ouch(P,t){const h=mx(S(t*8)),c=mx(-S(t*8));P.air=h*.5;P.L=[.0,.98,.2];P.Rr=[.0,.98,.2];P.eL=P.eR=.5;P.hL=P.hR="f";P.sp=[.34+c*.1,0,S(t*4)*.09];P.hd=[-.42,0,S(t*4)*.12];feet(P,.12,.04,.2,.1,-.05-c*.12);legA(P,1,1.35,.1,1.75,.5);P.ex=["w","o","sad"];P.fx="stars"},
 hop(P,t){const h=mx(S(t*7)),c=mx(-S(t*7));P.air=h*.95;P.L=[.65,2.3,0,.8];P.Rr=[.65,2.3,0,.8];P.eL=P.eR=.35;P.hL=P.hR="o";P.sp[0]=.12+c*.16;const k=ez(h/.35);feet(P,.21,.04,.21,-.04,-.05-c*.22-k*.02);if(k>0){const q=k*(.55+.45*(1-h)),a=[P.gL,P.gR].map(g=>g.slice());legA(P,1,.62*q,.08,1.15*q,.5*k);legA(P,-1,.4*q,.08,1.3*q,.6*k);P.gL=legMix(a[0],P.gL,k);P.gR=legMix(a[1],P.gR,k)}P.ex=["h","grin","up"]},
 climb(P,t){const k=t*5,a=S(k);P.L=[.15,2.7+a*.3,0];P.Rr=[.15,2.7-a*.3,0];P.eL=P.eR=.55;P.hL=P.hR="f";P.gr=0;P.y=-.12+A(a)*.05;P.sp[0]=.16;P.hd[0]=-.3;legA(P,1,.75+a*.5,.06,1.15+a*.5,.1);legA(P,-1,.75-a*.5,.06,1.15-a*.5,.1);P.air=.16;P.ex=["c","frown","up"];P.fx="sweat"},
 tie(P,t){const c=cos(t*9)*.24,q=S(t*9)*.26;P.L=[.24+c,1.2+q,.2];P.Rr=[.24-c,1.2-q,.2];P.eL=P.eR=.85;P.hL=P.hR="f";P.sp[0]=.28;P.hd[0]=.24;feet(P,.22,.16,.22,-.12,-.1);P.ex=["o","n","angry"]},
 give(P,t){P.L=[.08,1.15,.16,1.1];P.Rr=[.08,1.15,.16,1.1];P.eL=P.eR=.42;P.hL=P.hR="o";P.sp[0]=.16;P.hd[0]=.04;feet(P,.2,.16,.2,-.12,-.05);P.ex=["h","smile","up"]},
 put(P,t){P.Rr=[.1,.95,.05];P.L=[.1,.9,.05];P.eL=P.eR=.3;P.hL=P.hR="o";P.sp[0]=.72;P.hd[0]=-.16;P.pz=-.3;feet(P,.25,.12,.25,-.04,-.44,0,0,0,.25);P.ex=["o","n","n"]},
 cheer(P,t){const q=A(S(t*9));P.L=[.5,2.75,0,.8];P.Rr=[.5,2.75,0,.8];P.eL=P.eR=.2+(1-q)*.35;P.hL=P.hR="f";P.air=q*.24;const c=1-q;P.sp[0]=c*.08;const k=ez(q/.5);feet(P,.21,.03,.21,-.03,-.04-c*c*.16);if(k>0){const a=[P.gL,P.gR].map(g=>g.slice());legA(P,1,.3,.1,.62,.5);legA(P,-1,.16,.1,.7,.6);P.gL=legMix(a[0],P.gL,k);P.gR=legMix(a[1],P.gR,k)}P.ex=["h","grin","up"]},
 /* ---- real tools in real hands (cine3d-tools.js) ---- */
 // the handle of a pump, both hands on it: down with his weight on it, up again (PUMPT strokes a second)
 pump(P,t){const k=(t*1.35)%1,d=k<.42?ez(k/.42):1-ez((k-.42)/.58);P.L=[-.05,mix(.98,.42,d),mix(.5,.2,d)];P.Rr=[-.05,mix(.98,.42,d),mix(.5,.2,d)];P.eL=P.eR=mix(1.32,.28,d);P.hL=P.hR="f";P.sp[0]=mix(.14,.5,d);P.hd[0]=mix(.1,.2,d);P.pz=-.04-d*.16;feet(P,.26,.06,.26,-.06,-.05-d*.12);P.ex=[d>.5?"c":"o","grin","angry"];P.fx="sweat"},
 // a spanner round a nut, a key in a lock: it goes round, is taken back, goes round again
 turn(P,t){const q=S(t*4.4);P.Rr=[.1+q*.22,1.14+cos(t*4.4)*.14,.12,q*.5];P.eR=.78;P.hR="f";P.L=[.2,1.0,.35];P.eL=.95;P.hL="o";P.sp=[.26,q*.07,0];P.hd[0]=.22;feet(P,.22,.16,.22,-.14,-.09);P.ex=["o","n","angry"]},
 // the drum under his left arm, his right hand on its skin
 drum(P,t){const k=A(S(t*8.5));armL(P,"dish","o");P.Rr=[-.02,mix(.92,.62,k),.62];P.eR=mix(1.72,1.42,k);P.hR="o";P.sp=[.02,0,S(t*4.25)*.07];P.hd=[-.06,0,S(t*4.25)*.1];P.px=S(t*4.25)*.05;feet(P,.23,.05,.23,-.05,-.06+k*.03,0,mx(S(t*4.25))*.06);P.ex=["h","grin","up"];P.fx="notes"},
 // in and out, straight ahead (a plunger)
 plunge(P,t){const k=.5+.5*S(t*9);P.Rr=[.06,mix(.95,1.32,k),.1];P.eR=mix(1.25,.3,k);P.hR="f";P.L=[.1,mix(.9,1.2,k),.3];P.eL=mix(1.3,.5,k);P.hL="f";P.sp[0]=.16+k*.16;P.pz=-.06+k*.06;P.hd[0]=.12;feet(P,.22,.24,.22,-.26,-.13);P.ex=["c","frown","angry"];P.fx="sweat"},
 // held out in front of him, the light (or the remote) going over it
 shine(P,t){const q=S(t*1.5);P.Rr=[.05+q*.07,1.42+S(t*2.3)*.04,.04];P.eR=.22;P.hR="f";armL(P,"hip","f");P.sp=[.1,q*.08,0];P.hd=[.04,q*.1,0];feet(P,.21,-.1,.22,.16,-.04);P.ex=["o","smile","up"]},
 // waved to and fro: a fan
 fan(P,t){const q=S(t*11);P.Rr=[.1+q*.34,1.3,.1];P.eR=.7+A(q)*.14;P.hR="f";armL(P,"hip","f");P.sp=[.1,q*.05,0];P.hd[0]=.02;feet(P,.22,.12,.22,-.1,-.05);P.ex=["h","smile","up"]},
 // both hands at his mouth, his cheeks full: a balloon
 blowup(P,t){const k=.5+.5*S(t*6.3);armL(P,"mouth","f");armR(P,"mouth","f");P.L[1]-=.06;P.Rr[1]-=.06;P.sp=[-.08+k*.14,0,0];P.hd=[-.05+k*.06,0,0];feet(P,.22,.03,.22,-.03,-.03);P.ex=[k>.5?"c":"o","o","up"];P.fx=null},
 // «شوفوا وش لابس!»: both fists up beside his face, turning a little to either side
 show(P,t){const q=S(t*3);P.L=[.62,1.05,.1];P.Rr=[.62,1.05,.1];P.eL=P.eR=1.75+q*.12;P.hL=P.hR="f";P.sp=[-.05,q*.22,0];P.hd=[-.04,q*.12,0];P.px=q*.03;feet(P,.23,.04,.23,-.04,-.03+A(q)*.02);P.ex=["h","grin","up"]},
 // one foot out in front, heel down: look at that
 step(P,t){const q=S(t*3.4);armL(P,"hip","f");armR(P,"hip","f");P.sp=[-.1,q*.12,0];P.hd=[.24,q*.1,0];feet(P,.2,-.12,.24,.42,-.08,0,.05+A(q)*.07);P.ex=["h","grin","up"]},
 // one eye to the magnifying glass
 inspect(P,t){const q=S(t*1.6);armR(P,"film","f");P.Rr[1]-=.28;armL(P,"hip","f");P.sp=[.4,q*.12,q*.05];P.hd=[.06,q*.1,.06];P.pz=-.1;feet(P,.22,.2,.22,-.18,-.13);P.ex=["w","o","up"]},
 // left, right, left
 punch(P,t){const k=(t*2)%1,f=v=>v<.16?ez(v/.16):v<.4?1-ez((v-.16)/.24):0,r=f(k),l=f((k+.5)%1);P.Rr=[mix(.12,.02,r),mix(1.15,1.5,r),mix(.55,0,r)];P.eR=mix(2.0,.1,r);P.L=[mix(.12,.02,l),mix(1.15,1.5,l),mix(.55,0,l)];P.eL=mix(2.0,.1,l);P.hL=P.hR="f";P.sp=[.2,r*.3-l*.3,0];P.hd[0]=.02;P.px=(r-l)*.03;feet(P,.23,.2,.23,-.2,-.12+A(S(t*6.28))*.03);P.ex=["o","grin","angry"]},
 /* an umbrella held high over his head, the other hand out to see if it still rains */
 shade(P,t){const k=S(t*1.7);P.Rr=[.3,2.35+k*.03,.25];P.eR=.75;P.hR="f";P.L=[.55,1.0+k*.06,0,.6];P.eL=.55;P.hL="o";P.sp=[-.03,0,k*.025];P.hd=[-.1,S(t*.9)*.14,0];P.px=k*.02;feet(P,.21,.05,.21,-.05,-.03);P.ex=["h","smile","up"]},
 /* carried by something: at the controls (a pad in both hands before his chest) · balancing on what flies him · hanging from it by one hand */
 read(P,t){const k=S(t*1.9);arms(P,"pad","f");P.L[1]+=.14;P.Rr[1]+=.14;P.hd=[.3,k*.13,0];P.sp=[.07,k*.03,0];feet(P,.22,.09,.21,-.06,-.04);P.ex=["o",S(t*1.1)>-.3?"talk":"n","up"]},
 steer(P,t){const k=S(t*2.6);arms(P,"pad","f");P.L[1]+=k*.05;P.Rr[1]-=k*.05;P.sp=[.1,0,k*.07];P.hd=[.05,k*.12,0];P.px=-k*.04;feet(P,.26,.18,.26,-.16,-.12+k*.02);P.ex=["h","grin","up"]},
 surf(P,t){const k=S(t*2.4);P.L=[1.3+k*.16,.15,0];P.Rr=[1.3-k*.16,.15,0];P.eL=P.eR=.2;P.hL=P.hR="o";P.sp=[.12,0,k*.1];P.hd[0]=-.1;P.px=-k*.05;feet(P,.25,.26,.25,-.24,-.18+k*.03);P.ex=["h","grin","up"]},
 float(P,t){const k=S(t*2);P.gr=0;P.Rr=[.1,3+k*.04,0];P.eR=.06;P.hR="f";P.L=[.7+k*.2,.2,0];P.eL=.3;P.hL="o";P.sp=[-.04,0,k*.08];P.hd[0]=-.15;legA(P,1,.35+k*.18,.05,.5+k*.1,.6);legA(P,-1,-.05+k*.18,.05,.75-k*.1,.6);P.ex=["h","grin","up"]},
 /* the second wave: looking round for something · waiting · talking · sorry · a hug · a bite · writing · halt! · a whistle · hands over his ears ·
    flying, swimming, crawling · a deep breath · smelling · thinking it over · riding · a needle and thread · tickling · a pair of binoculars */
 seek(P,t){const q=S(t*2.1);armR(P,"brow","o");armL(P,"hip","f");P.sp=[.24,q*.26,0];P.hd=[.06,q*.42,0];P.px=q*.05;feet(P,.23,.2,.23,-.14,-.1);P.ex=["w","o","up"]},
 wait(P,t){const q=mx(S(t*9));armL(P,"hug","f");armR(P,"hug2","f");P.sp=[-.05,0,-.03];P.hd=[-.07,S(t*.9)*.3,.09];P.px=-.04;P.pr=.025;feet(P,.2,-.02,.23,.16,-.03,0,0,0,-.34*q);P.ex=["o","frown","n"]},
 talk(P,t){const q=S(t*5.5),w=S(t*2.1);P.Rr=[.3,.72+q*.2,.42,1.15];P.L=[.3,.72-q*.2,.42,1.15];P.eR=1.2-q*.22;P.eL=1.2+q*.22;P.hL=P.hR="o";P.sp=[.05,w*.09,0];P.hd=[.02+A(q)*.07,w*.1,0];feet(P,.21,.08,.21,-.06,-.04);P.ex=["o",S(t*13)>-.4?"talk":"n","up"]},
 sorry(P,t){const q=ez(cl(.5+.75*S(t*2.6),0,1));arms(P,"clap0","o");P.sp=[.1+q*.46,0,0];P.hd=[.12+q*.12,0,S(t*7)*.03];P.pz=-q*.13;P.toe=.04;feet(P,.15,.03,.15,-.03,-.05-q*.05);P.ex=["c","frown","sad"]},
 open(P,t){const q=S(t*4)*.05;P.L=[1.12+q,.72,.1,.9];P.Rr=[1.12+q,.72,.1,.9];P.eL=P.eR=.34;P.hL=P.hR="o";P.sp=[-.06,0,q*.5];P.hd=[-.04,0,q];P.y=0;feet(P,.21,.12,.21,-.1,-.03);P.ex=["h","grin","up"]},
 stiff(P,t){const q=S(t*9)*.012;P.L=[.03,.1,0];P.Rr=[.03,.1,0];P.eL=P.eR=.1;P.hL=P.hR="f";P.sp=[-.07,0,q];P.hd=[-.12,.14+q,.1];P.y=0;feet(P,.12,.03,.12,.03,-.01);P.ex=["w","flat","up"]},
 hugk(P,t){const q=S(t*3);P.L=[.5,.98,1.0,0];P.Rr=[.5,.86,1.0,0];P.eL=.84+q*.05;P.eR=.9+q*.05;P.hL=P.hR="o";P.sp=[.5,0,q*.04];P.hd=[-.1,.12,.2];P.pz=-.12;feet(P,.24,.3,.22,-.4,-.72,0,.04,0,.8);P.ex=["c","smile","up"]},
 hug(P,t){const q=S(t*3);P.L=[.62,1.42,1.05,0];P.Rr=[.62,1.3,1.05,0];P.eL=.92+q*.05;P.eR=.98+q*.05;P.hL=P.hR="o";P.sp=[.1,0,q*.05];P.hd=[.02,.1,.2];P.px=q*.03;feet(P,.2,.14,.2,-.12,-.04);P.ex=["c","smile","up"]},
 bite(P,t){const q=A(S(t*8));P.L=[.22,1.3,.35];P.Rr=[.22,1.3,.35];P.eL=P.eR=.72;P.hL=P.hR="f";P.sp=[.5+q*.06,0,S(t*4)*.05];P.hd=[-.28+q*.16,S(t*4)*.12,0];P.pz=-.16;feet(P,.24,.24,.24,-.26,-.16,0,0,0,.35);P.ex=["c",S(t*16)>0?"grin":"o","angry"]},
 write(P,t){const k=S(t*15),w=S(t*1.7);armL(P,"pad","o");P.L[3]=.7;armR(P,"stir","f");P.Rr[0]+=.02+k*.035+w*.07;P.Rr[1]+=.1+cos(t*15)*.03;P.sp=[.12,0,0];P.hd=[.34,w*.07,k*.01];feet(P,.21,.1,.21,-.06,-.04);P.ex=["o",S(t*.8)>.4?"o":"n","n"]},
 stop(P,t){const q=S(t*10)*.05;P.L=[.16,1.5+q,0,0,1.15];P.Rr=[.16,1.5+q,0,0,1.15];P.eL=P.eR=.12;P.hL=P.hR="o";P.sp=[-.05,0,0];P.hd=[-.04,S(t*5)*.07,0];feet(P,.31,.12,.31,-.12,-.13);P.ex=["w","o","angry"]},
 whistle(P,t){const q=A(S(t*4));armR(P,"mouth","f");armL(P,"hip","f");P.sp=[-.1-q*.06,0,0];P.hd=[-.14-q*.1,0,.04];feet(P,.21,.1,.21,-.06,-.04+q*.02);P.ex=[q>.4?"c":"o","o","up"];P.fx="notes"},
 ears(P,t){const q=S(t*22)*.02;arms(P,"ear","o");P.sp=[.34,0,q];P.hd=[.2,0,-q];P.pz=-.16;P.jit=.012;feet(P,.24,.08,.24,-.02,-.4,0,0,.2,.2);P.ex=["c","frown","up"]},
 fly(P,t){const k=S(t*2.3);P.gr=0;P.rx=1.22+k*.03;P.y=-1.72;P.ly=.62;P.Rr=[.12,3.02+k*.05,0];P.eR=.06;P.hR="f";P.L=[.18,-.12+k*.06,0];P.eL=.25;P.hL="f";P.sp=[-.1,0,k*.05];P.hd=[-.78,0,0];legA(P,1,-.05+S(t*5)*.09,.03,.12,1.1);legA(P,-1,-.02-S(t*5)*.09,.03,.2,1.1);P.ex=["h","grin","angry"]},
 swim(P,t){const u=(t*1.05)%1,o=u<.5?ez(u/.5):1-ez((u-.5)/.5),kk=u<.5?0:Math.sin((u-.5)*2*PI);P.gr=0;P.rx=PI/2-.05;P.y=-1.62;P.ly=.52;for(const a of["L","Rr"])P[a]=[.12+o*1.15,3.0-o*.5,0,0];P.eL=P.eR=.1+(u<.5?0:Math.sin((u-.5)*2*PI)*1.1);P.hL=P.hR="o";P.sp=[-.16,0,0];P.hd=[-.95,0,S(t*2)*.05];legA(P,1,-.04+kk*.5,.08+kk*.55,kk*1.1,1.25);legA(P,-1,-.04+kk*.5,.08+kk*.55,kk*1.1,1.25);P.ex=[u<.5?"o":"c",u<.5?"o":"grin","up"]},
 crawl(P,t){const q=S(t*5);P.gr=0;P.y=-.73;P.sp=[1.28,q*.05,0];P.hd=[-1.02,S(t*1.6)*.25,0];P.L=[.12,1.46+q*.34,0,0,1.2];P.Rr=[.12,1.46-q*.34,0,0,1.2];P.eL=.1+mx(q)*.35;P.eR=.1+mx(-q)*.35;P.hL=P.hR="o";for(const s of[1,-1]){const z=-s*q*.2;legKA(P,s,[s*.23,-.7,z],[s*.23,-.66+mx(s*q)*.08,z-.68]);const g=s>0?P.gL:P.gR;g[5]=1.35}P.ex=["w","n","up"]},
 breathe(P,t){const q=ez(.5+.5*S(t*2.2));P.L=[.22+q*.85,.35+q*.25,0,.9];P.Rr=[.22+q*.85,.35+q*.25,0,.9];P.eL=P.eR=.5-q*.2;P.hL=P.hR="o";P.sp=[.04-q*.16,0,0];P.hd=[.06-q*.26,0,0];feet(P,.21,.02,.21,-.02,-.05+q*.04);P.ex=["c",q>.5?"o":"smile","up"]},
 smell(P,t){const q=S(t*9);P.Rr=[.34,1.12+q*.1,.7,1.2];P.eR=1.35+q*.18;P.hR="o";armL(P,"hip","f");P.sp=[.46,.08,0];P.hd=[-.16+A(S(t*5))*.08,0,.05];P.pz=-.12;feet(P,.22,.2,.22,-.18,-.09,0,0,0,.2);P.ex=["c","n","up"]},
 think(P,t){const q=S(t*1.4);armR(P,"mouth","f");P.Rr[1]-=.16;armL(P,"belly","o");P.sp=[.14,q*.14,.03];P.hd=[.1,q*.22,.12];P.px=.03;feet(P,.21,.12,.21,-.08,-.04);P.ex=["o","n",S(t*2.7)>0?"up":"angry"]},
 ride(P,t,R){P.gr=0;const b=A(S(t*7));P.y=-.95+b*.07;arms(P,"pad","f");P.L[1]+=.2+b*.1;P.Rr[1]+=.2+b*.1;P.sp=[.12-b*.06,0,S(t*3.5)*.05];P.hd=[-.04+b*.05,S(t*1.3)*.12,0];legA(P,1,1.05,.52,1.25-b*.12,.25);legA(P,-1,1.05,.52,1.25-b*.12,.25);P.ex=["h","grin","up"]},
 sew(P,t){const q=S(t*6);armL(P,"press","f");P.Rr=[.2+mx(q)*.75,1.2+mx(q)*.5,.55-mx(q)*.35,0];P.eR=1.25-mx(q)*.55;P.hR="f";P.sp=[.2,-mx(q)*.08,0];P.hd=[.24,0,0];feet(P,.21,.12,.21,-.1,-.06);P.ex=["o","n","n"]},
 tickle(P,t){const q=S(t*24)*.09;P.L=[.26+q,1.28-q,.25,.3];P.Rr=[.26-q,1.28+q,.25,.3];P.eL=.55+q;P.eR=.55-q;P.hL=P.hR="o";P.sp=[.26,0,S(t*8)*.05];P.hd=[-.02,0,S(t*8)*.08];feet(P,.23,.2,.23,-.18,-.12);P.ex=["h","grin","angry"]},
 look(P,t){const q=S(t*1.7);arms(P,"eye","f");P.sp=[.12,q*.22,0];P.hd=[0,q*.26,0];feet(P,.22,.18,.22,-.12,-.06);P.ex=["o","o","up"]},
 oops(P,t){const q=S(t*10);arms(P,"temple","o");P.sp=[.12,0,q*.02];P.hd=[.14,S(t*5)*.1,0];P.toe=0;feet(P,.18,.03,.18,-.03,-.09-A(q)*.02);P.ex=["w","o","sad"];P.fx="sweat"}};
/* walking and running: the arms swing against the legs (as far as the steps are long: a little shuffle hardly moves them), the shoulders turn against the hips */
function gaitPose(P,G,t){const q=gaitLegs(P,G),r=G.run||0,a=q.a*mix(min(1,G.l*G.l*1.9),1,r),k=mix(.5,1.05,r);P.L=[mix(.1,.16,r*q.w),.02-a*k+r*.12*q.w,r*.2*q.w];P.Rr=[mix(.1,.16,r*q.w),.02+a*k+r*.12*q.w,r*.2*q.w];P.eL=mix(.18,mix(.3-a*.18,1.5,r),q.w);P.eR=mix(.18,mix(.3+a*.18,1.5,r),q.w);
 P.sp=[mix(.0,mix(.045,.26,r),q.w),a*mix(.2,.32,r)-P.pw,-P.pr*1.2];P.hd=[mix(0,-.12,r*q.w),-a*mix(.09,.12,r),0];if(r>.5){P.hL=P.hR="f";P.ex=["w","o","up"];P.fx="sweat"}else P.ex=["o","smile","n"]}
const STAND=/^(stand|walk|run)$/;
/* everything a pose says at time t, before it is blended and stood on the floor */
function raw(R,st,t,G){const P=newP();P.ox=P.oz=P.fl=0;
 if(G&&G.tn&&STAND.test(st)){POSE.stand(P,t,R);P.px=P.pr=0;turnLegs(P,G);return P}
 if(G&&!G.tn&&STAND.test(st)){gaitPose(P,G,t);if(st==="run"&&G.run<.5)P.fx="sweat";return P}
 if(st==="walk"||st==="run"){if(M.meas){gaitPose(P,freeGait(t,st==="run"),t);return P}if(st==="walk"){POSE.stand(P,t,R);return P}
  // running on the spot: knees up, the feet come down where they were
  const q=S(t*11);P.L=[.16,-q*1.0,.2];P.Rr=[.16,q*1.0,.2];P.eL=P.eR=1.5;P.hL=P.hR="f";P.sp=[.16,q*.2,0];feet(P,.16,.02,.16,-.02,-.08+A(q)*.04,mx(q)*.46,mx(-q)*.46,mx(q)*.7,mx(-q)*.7);P.ex=["w","o","up"];P.fx="sweat";return P}
 const kn=/^(.+)_k$/.exec(st);(POSE[kn?kn[1]:st]||POSE.stand)(P,t,R);if(kn)crouch(P);
 // (he is in a seat, at the wheel, on a saddle: whatever the rest of him does, he sits)
 if(R.seated&&!/^(sit|sitf|sleep|faint|ride)$/.test(st)){const Q=newP();Q.ox=Q.oz=Q.fl=0;POSE.sit(Q,t,R);P.gr=0;P.air=0;P.y=Q.y;P.px=P.pz=P.pw=P.pr=0;P.gL=Q.gL;P.gR=Q.gR;P.fl=Q.fl;if(P.sp[0]>.34)P.sp[0]=.34;return P}
 // doing something else on the move (a box in his arms, a phone at his ear): the legs walk, the rest does it
 if(G&&!G.tn&&P.gr&&!P.air){const px=P.pz;gaitLegs(P,G);P.pz=px*.5}
 return P}
/* stand him on the floor: the lowest point of the lower foot comes down (or up) to it */
/* "tickle_k": the same as "tickle", down beside something small */
function crouch(P){P.sp[0]=min(1.02,P.sp[0]+.38);P.hd[0]-=.24;P.pz=-.16;feet(P,.24,.3,.23,-.36,-.64,0,.03,0,.75)}
const LP=new Float64Array(9),LQ=new Float64Array(9);
function footLow(P,g,o){let x=o[6],y=o[7];if(P.pr)y=x*sin(P.pr)+y*cos(P.pr);const b=g[5],c=-AN*cos(b);return HY+P.y+y+min(c+HEEL*sin(b),c-TOE*sin(b))}
function settle(P){if(P.gr<=0)return;legPts(P.gL,1,LP);legPts(P.gR,-1,LQ);const lo=min(footLow(P,P.gL,LP),footLow(P,P.gR,LQ));P.y-=lo*P.gr}
/* the pose at time t: what it says, blended out of the pose before it (.32 s) */
function solve(R,st,t,G){const P=raw(R,st,t,G);
 if(R.L.stoop&&st!=="faint"&&st!=="sleep")P.sp[0]+=R.L.stoop;
 if(R._bf){if(t<R._bt)P._k=0;const k=cl((t-R._bt)/.32,0,1);if(k<1){const F=R._bf,e=k*k*(3-2*k);
  // an arm swung through a big arc folds at the elbow on the way, the way people move: a fist coming down from overhead passes the
  // shoulder, not a straight arm sweeping out through whoever stands in front
  const dR=A(P.Rr[1]-F.Rr[1])+A(P.Rr[0]-F.Rr[0])*.5,dL=A(P.L[1]-F.L[1])+A(P.L[0]-F.L[0])*.5,legs=!(G&&STAND.test(st)&&STAND.test(R._bfs||""));
  poseLerp(P,F,e,legs);const b=S(PI*e);if(dR>.6)P.eR=min(2.3,P.eR+b*min(1.6,(dR-.4)*.8));if(dL>.6)P.eL=min(2.3,P.eL+b*min(1.6,(dL-.4)*.8));if(e<.5){P.hL=F.hL||P.hL;P.hR=F.hR||P.hR}}}
 return P}
const M={meas:0};let q1,q2,q3,qz,qP,qF;
const NOCANE=/^(sit|sitf|sleep|faint|hide|stuck|run|dance|sweep|fly|swim|crawl|ride)$/,LAG=.085;
function pose(R,st,t,ph){t+=ph||0;
 // a new pose blends in from the last one shown (no snapping: the fainting man falls over, the crying boy lifts his head)
 if(R._ps!==st){if(R._lp&&R._ps!=null){R._bf=R._lp;R._bt=t;R._bfs=R._ps}R._ps=st}
 if(R._bf&&(t<R._bt||t-R._bt>=.32))R._bf=null;
 const P=solve(R,st,t,R.G);R._lp=poseCopy(P);R._lp.hL=P.hL;R._lp.hR=P.hR;settle(P);
 const j=P.jit&&!M.meas?(rnd(Math.floor(t*30))-.5)*P.jit*2:0,sc=R.root.scale.x;
 if(!q1){q1=new T.Quaternion();q2=new T.Quaternion();q3=new T.Quaternion();qz=new T.Euler()}
 R.root.rotation.set(P.rx,0,P.rz);R.root.position.set(P.lx*sc,P.ly*sc,0);R.body.position.set(P.px+j,HY+P.y+P.air,P.pz);R.body.rotation.set(0,P.pw,P.pr);
 R.spine.rotation.set(P.sp[0],P.sp[1]||0,P.sp[2]||0);R.head.rotation.set(P.hd[0],P.hd[1]||0,P.hd[2]||0);
 const aL=R.aL,aR=R.aR,L=P.L,Q=P.Rr;aL.sh.rotation.set(-L[1],-(L[2]||0),L[0]);aR.sh.rotation.set(-Q[1],Q[2]||0,-Q[0]);aL.el.rotation.set(-P.eL,0,0);aR.el.rotation.set(-P.eR,0,0);aL.wr.rotation.set(-(L[4]||0),L[3]||0,0);aR.wr.rotation.set(-(Q[4]||0),-(Q[3]||0),0);
 for(const g of[[R.gL,P.gL],[R.gR,P.gR]]){const n=g[0],v=g[1];n.h.quaternion.set(v[0],v[1],v[2],v[3]);n.k.rotation.x=v[4];
  // the foot keeps its own angle to the floor, whatever the leg above it does
  q1.copy(R.body.quaternion).multiply(n.h.quaternion);q2.copy(n.k.quaternion);q1.multiply(q2).invert();qz.set(v[5],v[6],0,"YXZ");q3.setFromEuler(qz);n.a.quaternion.copy(q1.multiply(q3))}
 if(!M.meas){const hs=(a,k)=>{if(a.st!==k){a.st=k;a.h.geometry=handGeo(k,R.hc)}};hs(aL,P.hL);hs(aR,P.hR)}
 // the head cloth hangs down whatever the head does, and streams back a little as he goes
 const G=R.G,v=G&&!G.tn?min(1,(G.v||0)/4.6):0;
 if(R.drape&&A(P.rx)<.4&&A(P.rz)<.4){const tl=P.sp[0]+P.hd[0];R.drape.rotation.set(cl(-tl*.6,-.4,.34)+v*.09*(1+.5*S(t*10)),0,cl(-(P.sp[2]+P.hd[2])*.6,-.3,.3)+v*.03*S(t*8))}else if(R.drape)R.drape.rotation.set(0,0,0);
 /* cloth: from the legs now and a moment ago */
 if(R.cl.length){const cz=cos(P.rz),sz=sin(P.rz),cx=cos(P.rx),sx=sin(P.rx),up=R._up||(R._up=[0,1,0]),now=R._now||(R._now=[new Float64Array(9),new Float64Array(9)]);up[0]=cx*sz;up[1]=cx*cz;up[2]=-sx;legPts(P.gL,1,now[0]);legPts(P.gR,-1,now[1]);
  if(!M.meas){const old=R._old||(R._old=[new Float64Array(9),new Float64Array(9)]),P0=solve(R,st,t-LAG,R.G2);legPts(P0.gL,1,old[0]);legPts(P0.gR,-1,old[1]);
   const fl=(P.ly||0)+(R.seat||0)*(1-P.lap)*(1-P.gr)+P.air;for(const c of R.cl)if(c.m.visible)drape(R,c,P,now,old,up,fl,t,c.D.cape?.05+v*.95:0)}}
 R._P=P;if(R.L.anim)R.L.anim(R,t);
 // the cane: only in the hand of someone standing (and not while still getting up from the floor), and only while that arm is down
 if(R.cane)R.cane.visible=!NOCANE.test(st)&&!(R._bf&&NOCANE.test(R._bfs||""))&&A(L[1])<=.5&&L[0]<=.45&&P.eL<=.7;
 if(R.beads)R.beads.visible=P.hL==="r";
 const pr=P.prop;R.phone.visible=pr==="phone"||pr==="film";if(R.phone.visible){if(!qP){qP=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,-.5,-.866),new T.Vector3(0,.866,-.5),new T.Vector3(1,0,0)));qF=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(0,1,0),new T.Vector3(1,0,0),new T.Vector3(0,0,-1)))}
  q1.copy(aR.sh.quaternion).multiply(aR.el.quaternion).invert().multiply(R.head.quaternion).multiply(pr==="film"?qF:qP);R.phone.quaternion.copy(q1)}
 R.box.visible=pr==="box";R.exc.visible=pr==="exc";if(R.exc.visible)R.exc.position.y=1.25+A(S(t*6))*.12;
 if(!M.meas)face(R,P.ex[0],P.ex[1],P.ex[2],t);R.fx=P.fx;return P}
/* the boxes a person is made of, for the checks: f(node's matrix, [x0,x1,y0,y1,z0,z1]) */
function boxes(R,f){for(const q of R.px)if(!q.v||q.v.visible)f(q.o.matrixWorld,q.b);
 if(R._bP!==R._P){R._bP=R._P;R.skn=0;for(const c of R.cl)if(c.m.visible)R.skn+=clothBoxes(R._P,c,R._now,R._up,R.skb,R.skn)}for(let i=0;i<R.skn;i++)f(R.body.matrixWorld,R.skb[i])}
/* a blanket (or whatever he is covered with) laid round his shoulders; it is there but not seen until it is put on him */
function shawl(R,col,slim){if(R.cape||R.shawl)return null;const c=mkCloth(R.body,R.bisht?"wrapb":slim?"wraps":"wrap",col,mixC(col,0xffffff,.45),shade(col,-.2));c.m.visible=false;R.cl.push(c);return R.shawl=c.m}
return Object.assign(M,{shawl,person,pose,face,LOOK,POSE,CLOTH,boxes,Bake,loft,mantle,label,vmat,lookOf,footAt,HY})})();
MD3.people(PPL);
if(typeof module!=="undefined")module.exports=PPL;
