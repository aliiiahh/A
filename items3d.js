"use strict";
/* ===== ITEMS3D: every item of the bag as a real thing =====
   What he takes out of the bag is a model, not its picture: a plank is a plank, a phone is a phone. Each is built the way it lies or stands on the
   floor (y = 0 is the floor under it, x is its long side, it faces +z), at the size it has in the hands of our people (3.45 tall).
     hold  how it is carried:  tool   by its near end (−x), the rest of it sticks out of the fist and swings with the arm
                               pole   long: upright beside him, by its middle
                               mid    long: level, by its middle
                               up     upright, by its side (a cup, a bottle)
                               bag    it hangs under the hand
                               aim    it points where he is going (a torch, a horn)
                               card   flat things: held up so that we see the face of it; put down, it lies on its back
     grip  the point of it that is in the hand
     wear  where it goes when it is worn: head · face
   ITEM3D.make(key) → {g, hold, grip, wear, box, lie}   (g: put it anywhere; box: its size as it rests on the floor) */
const ITEM3D=(()=>{
const PI=Math.PI,sin=Math.sin,cos=Math.cos,L={};
const INK=0x23242c,DARK=0x3a3b45,STEEL=0xbfc6cf,CHROME=0xe2e7ee,WHITE=0xf6f7f9,WOOD=0xc08a50,WOOD2=0x9a6a3a,RED=0xd3363a,BLUE=0x3a78c8,GOLD=0xe0ac38,GREEN=0x3f9a58,YEL=0xf4c23a,PINK=0xf08aa8,GLASS=0xa8d8ea,CREAM=0xf5e8cc;
// a thing of the sets that is an item too: the same model, at the size it has in a hand
const K=(key,k,s,hold,grip,o)=>{L[key]=Object.assign({k,s,hold,grip},o||{})};
// a thing made for the hand
const I=(key,hold,grip,f,o)=>{L[key]=Object.assign({hold,grip,f},o||{})};
K("dallah","dallah",.42,"up",[-.22,.4,0]);K("coffee","finjan",.8,"up",[.1,.14,0]);K("dates","dates",.5,"up",[.28,.06,0]);K("alarm","clock",.4,"up",[.2,.3,0]);K("milk","milk",.42,"up",[.12,.3,0]);
K("stove","stove",.42,"up",[.42,.3,.2]);K("oven","oven",.48,"up",[.4,.3,.2]);K("bucket","bucket",.55,"bag",[0,.68,0]);K("hammer","hammer",.64,"tool",[-.3,.05,0]);K("jack","jack",.44,"up",[-.2,.2,0]);
K("wrench","wrench",.48,"tool",[-.28,.03,0]);K("briefcase","bag",.48,"bag",[0,.68,0]);K("box","box",.62,"up",[.4,.32,.2]);K("ball","ball",.56,"up",[.2,.26,0]);K("teddy","toy",.46,"up",[.24,.4,0]);K("book","book",.42,"card",[.18,.05,.1],{face:1});
K("torch","flashlight",.46,"aim",[-.14,.1,0]);K("lantern","lantern",.42,"bag",[0,.76,0]);K("candle","candle",.44,"up",[.2,.08,0]);K("compass","compass",.4,"card",[0,.03,.2],{face:1});K("rope","rope",.32,"bag",[-.1,.2,0]);
K("shoe","shoe",.46,"up",[0,.06,-.2]);K("bakhoor","incense",.56,"up",[0,.2,.1]);K("karak","cup",.7,"up",[.16,.2,0]);K("wood","firewood",.42,"mid",[0,.36,0],{turn:1});K("stone","rock",.3,"up",[.3,.2,0]);
K("ladder","ladder",.38,"up",[.2,.8,.1]);K("chair","chair",.46,"up",[.16,.8,0]);K("camel","camel",.28,"up",[0,.6,.05]);K("bread","bread",.42,"up",[.32,.08,0]);K("plate","plate",.52,"up",[.3,.05,0]);K("knife","knife",.46,"tool",[-.28,.04,0]);
/* (not in the bag: held, worn and put like the rest when the plan names them; the words are in odds3d.js) */
K("hat","hat",.42,"up",[.34,.06,0],{wear:"head"});K("crown","crown",.5,"up",[.32,.08,0],{wear:"head"});K("bomb","bomb",.4,"up",[.3,.2,0]);
I("sword","tool",[-.42,.05,0],B=>{B.rb(1.5,.05,.17,.02,0xdfe6ee,[.52,.06,0],null,"s");B.cn(.09,.28,0xdfe6ee,[1.39,.06,0],[0,0,-PI/2],"s",4);B.bx(1.45,.062,.03,STEEL,[.5,.06,0]);B.rb(.09,.1,.52,.03,GOLD,[-.24,.06,0],null,"s");B.cy(.05,.05,.36,0x7a1f2e,[-.44,.06,0],[0,0,PI/2]);B.sp(.075,GOLD,[-.65,.07,0],null,"s")});
/* ---- the workshop ---- */
I("plank","mid",[0,.05,0],(B,g,q)=>{B.rb(2.1,.1,.46,.02,(x,y,z)=>{const n=sin(z*46+sin(x*3.1)*1.5)*.5+.5;return q.mixC(0xd9a662,0xb27a3e,n*.75)},[0,.05,0]);[[-.62,.08],[.38,-.1],[.8,.12]].forEach(([x,z])=>B.sp(.045,0x7a4c22,[x,.1,z],[1.5,.12,.8]));
 [-.94,.94].forEach(x=>[-.14,.14].forEach(z=>B.cy(.022,.022,.02,STEEL,[x,.103,z],null,"s",8)))});
I("stick","pole",[-.1,.05,0],B=>{B.tu([[-.85,.05,0],[-.3,.065,.02],[.3,.05,-.02],[.85,.06,0]],.045,WOOD2);B.sp(.06,0x7a4c22,[.85,.06,0]);B.sp(.055,0x7a4c22,[-.3,.07,.02],[1,.8,.8])});
I("broom","pole",[.1,.06,0],B=>{B.cy(.035,.035,1.5,0xd8b070,[.2,.12,0],[0,0,PI/2]);B.rb(.12,.14,.5,.04,RED,[-.58,.12,0]);for(let i=0;i<9;i++)B.pr([[0,-.05],[0,.05],[-.36,.07+i%2*.02],[-.36,-.07]],.05,0,i%2?0xe8c060:0xd2a23e,[-.62,.12,-.2+i*.05],[0,(i-4)*-.05,0]);B.sp(.04,RED,[.95,.12,0])});
I("pliers","tool",[-.24,.05,0],B=>{[1,-1].forEach(s=>{B.tu([[.12,.05,0],[-.05,.05,s*.05],[-.25,.05,s*.12],[-.46,.05,s*.1]],.04,RED);B.pr([[.06,0],[.3,.01],[.33,.06],[.2,.1],[.06,.09]],.08,.01,STEEL,[0,.05,0],[s*PI/2,0,0],"s")});B.cy(.05,.05,.11,DARK,[.1,.05,0],null,"s")});
I("peg","tool",[-.18,.05,0],B=>{B.cy(.05,.07,.5,WOOD,[0,.07,0],[0,0,-PI/2]);B.cn(.05,.18,0x8a5a2c,[.34,.07,0],[0,0,-PI/2]);B.cy(.09,.09,.07,WOOD2,[-.27,.09,0],[0,0,PI/2])});
I("nail","tool",[-.1,.04,0],B=>{B.cy(.032,.032,.5,STEEL,[0,.09,0],[0,0,-PI/2],"s");B.cn(.032,.12,STEEL,[.31,.09,0],[0,0,-PI/2],"s");B.cy(.09,.09,.035,CHROME,[-.26,.09,0],[0,0,PI/2],"s",14)});
I("pipe","tool",[-.3,.06,0],B=>{B.rb(.62,.09,.11,.03,RED,[-.16,.06,0]);B.cy(.03,.03,.12,INK,[-.42,.06,0],[PI/2,0,0]);B.pr([[.1,-.08],[.2,-.1],[.36,-.09],[.36,-.03],[.24,-.02],[.24,.03],[.1,.05]],.1,.01,STEEL,[0,.06,0],[PI/2,0,0],"s");B.pr([[.18,.05],[.38,.06],[.4,.13],[.2,.16]],.1,.01,STEEL,[0,.06,0],[PI/2,0,0],"s");B.cy(.055,.055,.1,GOLD,[.16,.06,-.07],[0,0,0],"s",10)});
I("pump","up",[0,.86,0],B=>{B.rb(.5,.05,.2,.02,INK,[0,.03,0]);B.cy(.09,.09,.55,RED,[0,.32,0],null,"s",16);B.cy(.095,.095,.04,STEEL,[0,.58,0],null,"s",16);B.cy(.02,.02,.28,CHROME,[0,.72,0],null,"s");B.rb(.4,.07,.08,.03,INK,[0,.86,0]);B.tu([[.08,.12,0],[.24,.1,.08],[.3,.3,.12],[.2,.46,.12]],.022,INK)});
I("magnet","up",[0,.42,0],B=>{B.to(.2,.075,RED,[0,.32,0],null,PI);[1,-1].forEach(s=>{B.cy(.075,.075,.18,RED,[s*.2,.23,0]);B.cy(.077,.077,.12,CHROME,[s*.2,.08,0],null,"s")})});
I("brick","up",[.2,.1,.1],B=>{B.rb(.62,.2,.3,.02,0xb4523a,[0,.1,0]);[-.18,0,.18].forEach(x=>B.cy(.05,.05,.01,0x6e2c1e,[x,.202,0],null,"",10))});
I("plunger","tool",[-.35,.14,0],B=>{B.cy(.03,.03,.7,WOOD,[-.12,.15,0],[0,0,PI/2]);B.la([[.03,0],[.07,.04],[.15,.13],[.17,.2],[.15,.21]],0xc8402e,[.2,.15,0],"d",18,[0,0,-PI/2]);B.sp(.035,WOOD2,[-.48,.15,0])});
I("oil","up",[0,.62,0],B=>{B.rb(.42,.52,.2,.05,YEL,[0,.27,0]);B.cy(.05,.05,.08,INK,[.12,.57,0]);B.to(.09,.025,YEL,[-.06,.54,0],null,PI);B.sp(.07,0x2a2016,[0,.24,.1],[1,1.2,.15]);B.cn(.045,.1,0x2a2016,[0,.34,.105],[0,0,0]);B.rb(.3,.05,.21,.01,RED,[0,.44,0])});
I("cleaner","up",[0,.42,0],B=>{B.lo?0:0;B.rb(.28,.36,.16,.06,0x35b6d8,[0,.19,0]);B.cy(.05,.07,.1,0x35b6d8,[0,.41,0]);B.rb(.12,.1,.1,.03,WHITE,[0,.5,0]);B.rb(.18,.06,.06,.02,WHITE,[.12,.52,0]);B.cy(.02,.02,.05,RED,[.23,.52,0],[0,0,PI/2]);B.rb(.03,.12,.04,.01,RED,[.1,.44,0],[0,0,.4]);B.rb(.2,.16,.17,.02,WHITE,[0,.18,0]);B.sp(.035,0x35b6d8,[-.03,.19,.085],[1,1,.3]);B.sp(.025,0x35b6d8,[.05,.22,.085],[1,1,.3])});
I("brush","tool",[-.24,.05,0],B=>{B.rb(.5,.07,.12,.03,WOOD,[-.18,.05,0]);B.rb(.12,.09,.3,.02,STEEL,[.12,.05,0],null,"s");for(let i=0;i<7;i++)B.rb(.24,.07,.035,.01,i%2?0x3a86ff:0x2f6fd8,[.28,.05,-.12+i*.04])});
I("sand","up",[.14,.2,0],B=>{B.la([[0,0],[.2,0],[.26,.12],[.22,.3],[.16,.36]],0xd8c49a,[0,0,0],"d");B.sp(.17,0xe6bd6a,[0,.34,0],[1,.5,1])});
I("charcoal","up",[.2,.1,0],B=>{[[0,.08,0,.13],[.18,.07,.05,.1],[-.16,.07,.06,.11],[.05,.07,.17,.1],[-.05,.07,-.15,.1],[.03,.2,.02,.1]].forEach(([x,y,z,r],i)=>B.lu(i+3,.35,i%2?0x2b2b31:0x3a3a42,[x,y,z],r))});
I("stoneq","up",[0,.1,0],B=>B.lu(2,.3,0x9a938a,[0,.15,0],.2));
/* ---- the kitchen ---- */
I("cup","up",[.2,.16,0],B=>{B.la([[0,.01],[.13,.01],[.15,.04],[.16,.34],[.14,.34],[.13,.05],[0,.05]],BLUE,null,"s");B.to(.09,.025,BLUE,[.2,.18,0],null,null,"s");B.cy(.137,.137,.01,0x5a3418,[0,.28,0],null,"",18);B.cy(.153,.158,.05,WHITE,[0,.2,0],null,"s",20)});
I("water","up",[.08,.3,0],B=>{B.la([[0,0],[.11,0],[.12,.03],[.12,.36],[.05,.5],[.05,.55]],0x9adcf4,null,"s");B.cy(.055,.055,.07,BLUE,[0,.58,0],null,"",12);B.cy(.124,.124,.14,0x2f7fd6,[0,.22,0],null,"",18);B.cy(.126,.126,.03,WHITE,[0,.22,0],null,"",18)});
I("spoon","tool",[-.24,.04,0],B=>{B.tu([[-.42,.05,0],[-.1,.04,0],[.14,.04,0]],.026,CHROME,null,null,"s");B.sp(.12,CHROME,[.26,.05,0],[1.35,.32,1],"s");B.sp(.09,STEEL,[.26,.075,0],[1.3,.25,1],"s")});
I("fish","mid",[-.1,.12,0],B=>{B.sp(.24,0x6aa6c8,[0,.12,0],[1.55,.5,.55],"s");B.sp(.2,0xdfe9ee,[.03,.09,0],[1.6,.42,.58],"s");[1,-1].forEach(s=>{B.pr([[-.32,0],[-.58,.16],[-.52,0]],.04,0,0x4d86a8,[0,.12,0],[s*PI/2,0,0]);B.sp(.035,WHITE,[.25,.15,s*.075]);B.sp(.018,INK,[.265,.155,s*.1])});B.pr([[-.12,0],[.02,.13],[.14,0]],.03,0,0x4d86a8,[0,.22,0])});
I("sandwich","up",[.18,.12,.08],B=>{const s=[[-.26,-.18],[.26,-.18],[0,.24]];const y=(h,t,c,k)=>B.pr(s.map(p=>[p[0]*k,p[1]*k]),t,.015,c,[0,h,0],[-PI/2,0,0]);y(.04,.07,0xe8b86a,1);y(.09,.035,0x6cc04a,1.08);y(.125,.035,0xe04a3a,.98);y(.155,.03,0xffd23a,1.05);y(.2,.07,0xf0c47a,1)});
I("lid","up",[0,.2,0],B=>{B.la([[.3,0],[.31,.03],[.24,.1],[.1,.15],[0,.16]],STEEL,null,"s",24);B.cy(.03,.03,.05,INK,[0,.18,0]);B.sp(.06,INK,[0,.22,0],[1,.6,1])},{wear:"head"});
I("sugar","up",[.16,.18,0],B=>{B.la([[0,0],[.18,0],[.2,.05],[.2,.28],[.17,.3]],0xbfe4f2,null,"s");B.cy(.18,.18,.2,WHITE,[0,.14,0],null,"",18);B.cy(.21,.21,.05,RED,[0,.32,0],null,"",18);B.sp(.04,RED,[0,.37,0]);[[-.05,.2],[.05,.14]].forEach(([x,y])=>B.rb(.07,.07,.02,.01,CREAM,[x,y,.19]))});
I("cardamom","up",[.12,.1,0],B=>{B.la([[0,0],[.12,.01],[.2,.09],[.22,.14],[.2,.14],[.1,.05],[0,.04]],WOOD,null,"");for(let i=0;i<14;i++)B.sp(.05,i%3?0x8fb45a:0x6f9a42,[sin(i*2.4)*.12*(1-i*.03),.12+i%3*.035,cos(i*2.4)*.12],[1.5,.8,.8],"",[0,i,0])});
I("honey","up",[.18,.2,0],B=>{B.la([[0,0],[.18,0],[.21,.05],[.21,.26],[.16,.32],[.16,.34]],0xf0a020,null,"s");B.cy(.18,.18,.07,WOOD2,[0,.37,0],null,"",18);B.rb(.24,.15,.02,.01,CREAM,[0,.16,.205]);B.sp(.05,YEL,[0,.17,.22],[1.2,1,.5]);[-.02,.03].forEach(x=>B.bx(.015,.09,.03,INK,[x,.17,.232]))});
I("cream","up",[.12,.14,0],B=>{B.la([[0,0],[.1,0],[.17,.18],[.17,.22]],0xf4a0b8,null,"");[[.17,.24],[.13,.31],[.085,.375],[.04,.43]].forEach(([r,y],i)=>B.sp(r,WHITE,[0,y,0],[1,.45,1]));B.sp(.045,RED,[0,.48,0],null,"s")});
I("onion","up",[.12,.16,0],B=>{B.sp(.2,(x,y,z)=>sin(Math.atan2(z,x)*9)>0?0xb84a9a:0x9a3480,[0,.18,0],[1,.88,1],"s");B.cn(.06,.16,0xd8b46a,[0,.4,0]);for(let i=0;i<5;i++)B.cy(.008,.004,.06,CREAM,[sin(i)*.03,.01,cos(i)*.03],[0,0,sin(i*3)*.6])});
I("egg","up",[.08,.12,0],B=>{B.la([[0,0],[.08,.015],[.13,.08],[.14,.14],[.11,.24],[.06,.31],[0,.335]],0xf6e6cf,null,"s")});
I("rice","up",[.36,.08,0],B=>{B.la([[0,0],[.22,.01],[.4,.08],[.42,.1],[.4,.1],[.2,.04],[0,.04]],GOLD,null,"s",24);B.sp(.3,(x,y,z)=>sin(x*60)*sin(z*70)>0?0xf6d07a:0xfbe8b8,[0,.1,0],[1.05,.5,1.05]);[[0,.24,0],[.14,.2,.06],[-.13,.2,-.04]].forEach(([x,y,z],i)=>B.sp(.09,0x9a5628,[x,y,z],[1.3,.7,.9],"s",[0,i,0]));[[.05,.25,.13],[-.08,.24,.12],[.2,.18,-.08]].forEach(p=>B.sp(.025,GREEN,p))});
I("kglove","up",[0,.08,0],B=>{B.rb(.24,.12,.12,.04,WHITE,[0,.07,0]);B.sp(.18,0xe0553c,[0,.32,0],[.85,1.15,.5]);B.sp(.075,0xe0553c,[.17,.26,0],[.8,1.3,.8],"",[0,0,-.6]);[[-.05,.3],[.05,.38],[-.03,.43]].forEach(([x,y])=>B.sp(.025,YEL,[x,y,.088]))},{wear:"head"});
I("gum","card",[0,.05,.08],B=>{B.rb(.42,.1,.16,.03,0xff6fa8,[0,.05,0]);B.rb(.1,.102,.162,.01,WHITE,[-.12,.05,0]);[0,.07].forEach(z=>B.rb(.2,.03,.055,.01,0xffc0d8,[.24,.05,z-.035],[0,.1,0]))},{face:1});
/* ---- what he wears, what is made of cloth ---- */
I("shmagh","card",[0,.06,.2],B=>{for(let i=0;i<3;i++)B.rb(.56-i*.02,.05,.42-i*.02,.02,WHITE,[0,.03+i*.05,0]);for(let i=0;i<8;i++)B.bx(.022,.157,.425,RED,[-.24+i*.068,.081,0]);for(let i=0;i<6;i++)B.bx(.563,.156,.022,RED,[0,.081,-.17+i*.068]);B.to(.13,.025,INK,[0,.17,0],[PI/2,0,0]);B.to(.12,.025,INK,[0,.205,0],[PI/2,0,0])},{wear:"head",face:1});
I("tape","up",[.16,.24,0],B=>{B.to(.17,.07,0x9aa2ae,[0,.24,0],null,null,"s",[1,1,1.1]);B.to(.12,.03,0xd8b070,[0,.24,0],null,null,"",[1,1,2.4]);B.bx(.14,.012,.13,0xb8c0cc,[.14,.01,0],null,"s")});
I("pillow","card",[.3,.14,.1],B=>{B.sp(.42,(x,y,z)=>Math.abs(Math.sin(x*11))>.86?0x9ec4f0:0xf2f6fc,[0,.16,0],[1.12,.36,.78]);[[1,1],[1,-1],[-1,1],[-1,-1]].forEach(([a,b])=>B.sp(.09,0xdfeafa,[a*.38,.14,b*.24],[1.2,.6,1]))},{up:1});
I("sock","up",[0,.44,0],B=>{const c=(x,y)=>y>.38?WHITE:Math.floor(y*14)%2?RED:0xf6e8e0;B.cy(.09,.085,.36,c,[0,.3,0],null,"",14);B.sp(.1,RED,[.02,.1,0],[1,.95,.9]);B.cp(.085,.16,(x,y)=>x>.2?RED:0xf6e8e0,[.13,.085,0],[0,0,PI/2])});
I("towel","card",[0,.1,.18],B=>{for(let i=0;i<3;i++)B.rb(.58,.075,.36,.035,i===1?0xffffff:0x58b8b0,[0,.045+i*.07,0]);B.bx(.06,.23,.362,YEL,[-.2,.115,0])},{up:1});
I("shirt","card",[0,.06,.2],(B)=>{B.pr([[-.22,-.32],[.22,-.32],[.21,.1],[.36,-.02],[.44,.1],[.24,.32],[.09,.34],[0,.27],[-.09,.34],[-.24,.32],[-.44,.1],[-.36,-.02],[-.21,.1]],.08,.02,0x4a90e0,[0,.05,0],[-PI/2,0,0]);B.pr([[-.1,.3],[0,.22],[.1,.3],[0,.12]],.1,0,WHITE,[0,.05,0],[-PI/2,0,0]);[.02,-.1,-.22].forEach(y=>B.sp(.018,WHITE,[0,.1,-y]))},{up:1});
I("glove","up",[0,.06,0],B=>{B.rb(.24,.16,.2,.05,WHITE,[0,.08,0]);B.sp(.21,RED,[0,.34,.02],[.95,1,1.05],"s");B.sp(.09,RED,[.18,.28,.08],[.8,1.3,.9],"s",[0,0,-.5]);B.bx(.245,.03,.205,RED,[0,.1,0])});
I("facemask","card",[0,.05,.08],B=>{B.rb(.36,.05,.24,.02,0x8fd0ea,[0,.04,0]);[-.06,0,.06].forEach(z=>B.bx(.35,.012,.012,0x5fb0d2,[0,.068,z]));[1,-1].forEach(s=>B.to(.09,.01,WHITE,[s*.19,.04,0],[PI/2,0,0]))},{wear:"face",face:1});
I("glasses","card",[0,.12,.02],B=>{[1,-1].forEach(s=>{B.to(.11,.022,INK,[s*.14,.12,0]);B.cy(.1,.1,.012,0x4a6a9a,[s*.14,.12,0],[PI/2,0,0],"s",18);B.rb(.02,.03,.32,.008,INK,[s*.255,.14,-.16])});B.rb(.08,.03,.03,.01,INK,[0,.13,0])},{wear:"face",stand:1});
I("mask","card",[0,.24,.1],B=>{B.sp(.25,WHITE,[0,.27,0],[1,1.1,.4]);[1,-1].forEach(s=>{B.sp(.13,0xff7a1e,[s*.24,.38,-.02],[1,1,.8]);B.sp(.05,0x3a78c8,[s*.09,.34,.09],[1,1.6,.4]);B.sp(.024,INK,[s*.09,.34,.115]);B.sp(.045,0xff8aa0,[s*.15,.22,.08],[1,1,.4])});B.sp(.065,RED,[0,.27,.13],null,"s");B.to(.1,.024,RED,[0,.21,.085],[0,0,PI],PI)},{wear:"face",stand:1});
I("yarn","up",[.16,.2,0],B=>{B.sp(.2,0xe05a8a,[0,.2,0]);[[0,0,0],[1.1,.3,0],[.5,1.2,.2],[1.9,.4,.8],[.2,.7,1.4],[2.4,1,.3]].forEach((r,i)=>B.to(.198,.016,i%2?0xf08ab0:0xb83a68,[0,.2,0],r));B.tu([[.16,.06,.08],[.3,.02,.14],[.42,.02,.04],[.54,.02,.12]],.014,0xe05a8a)});
I("cotton","up",[.14,.14,0],B=>{[[0,.14,0,.15],[.14,.12,.03,.11],[-.13,.12,.02,.12],[.03,.12,.12,.11],[-.02,.12,-.12,.11],[.02,.24,.01,.11]].forEach(([x,y,z,r])=>B.sp(r,WHITE,[x,y,z]))});
I("tissue","up",[.24,.1,.1],B=>{B.rb(.56,.22,.32,.03,(x,y)=>Math.floor((x+y)*9)%2?0x58a8e0:0x7cc0f0,[0,.11,0]);B.rb(.26,.01,.09,.004,INK,[0,.222,0]);B.pr([[-.1,0],[-.14,.16],[-.04,.12],[.02,.22],[.08,.13],[.15,.17],[.1,0]],.05,.01,WHITE,[0,.22,0])});
I("fan","card",[0,.05,.06],B=>{const n=11;for(let i=0;i<n;i++){const a=PI*(.08+.84*i/(n-1)),w=.045;B.pr([[-w*.35,.12],[w*.35,.12],[w*1.25,.56],[-w*1.25,.56]],.016,0,i%2?RED:0xf8d9a0,[0,.03,0],[-PI/2,0,a-PI/2,"XYZ"]);B.bx(.012,.022,.56,WOOD2,[cos(a)*.28,.03,-sin(a)*.28],[0,a-PI/2,0])}B.cy(.03,.03,.05,GOLD,[0,.03,0],null,"s")},{up:1});
I("umb","pole",[-.3,.08,0],B=>{B.cy(.018,.018,1.2,STEEL,[0,.1,0],[0,0,PI/2],"s");B.la([[.02,0],[.09,.08],[.07,.5],[.02,.78]],(x,y,z)=>Math.sin(Math.atan2(z,y-.1)*4)>0?RED:WHITE,[-.2,.1,0],"d",16,[0,0,-PI/2]);B.to(.07,.024,WOOD2,[-.62,.17,0],[0,0,PI/2],PI);B.cn(.02,.08,STEEL,[.63,.1,0],[0,0,-PI/2],"s")});
I("bag","bag",[0,.56,0],B=>{B.la([[0,0],[.18,.01],[.22,.1],[.2,.28],[.12,.4],[.14,.44]],0xf2f4f8,null,"d",14);[1,-1].forEach(s=>B.to(.07,.018,0xe0e4ec,[s*.06,.47,0],[0,s*.4,0],PI));B.rb(.18,.12,.02,.01,GREEN,[0,.2,.205])});
I("ice","up",[.14,.36,0],B=>{B.la([[0,0],[.18,.02],[.23,.12],[.2,.28],[.08,.36],[.11,.44]],0xcfeefb,null,"s",14);B.to(.08,.02,BLUE,[0,.36,0],[PI/2,0,0]);[[.1,.14,.16],[-.1,.12,.17],[0,.22,.18],[.13,.26,.1]].forEach(([x,y,z],i)=>B.rb(.09,.09,.06,.015,WHITE,[x,y,z],[.2,.3,i],"s"))});
/* ---- the pocket ---- */
const phone=(B,g,q,back)=>{B.rb(.38,.05,.72,.05,INK,[0,.03,0],null,"s")};
I("phone","card",[.12,.03,.14],(B,g,q)=>{phone(B);q.decal(g,"scr",.33,.64,(x,w,h)=>{const G=x.createLinearGradient(0,0,0,h);G.addColorStop(0,"#5ad0ff");G.addColorStop(1,"#6a4cff");x.fillStyle=G;x.fillRect(0,0,w,h);["#ff5a5a","#ffd23a","#3ddc84","#ffffff","#ff8ad8","#ff9a2a","#7ff0ff","#b6ff5a","#ffffff"].forEach((c,i)=>{x.fillStyle=c;x.fillRect(w*(.12+(i%3)*.28),h*(.3+Math.floor(i/3)*.17),w*.2,h*.11)});q.write(x,"٩:٤١",w/2,h*.14,w*.7,h*.13,"#fff")},[0,.057,0],[-PI/2,0,0],{e:1,px:170})},{face:1});
I("phonelight","card",[.12,.03,.14],(B,g,q)=>{phone(B);B.rb(.16,.02,.16,.03,DARK,[-.07,.062,-.24]);B.sp(.045,0xfff6c8,[-.03,.075,-.24],[1,.5,1],"e");B.cy(.03,.03,.02,0x4a6a9a,[-.11,.07,-.24],null,"s");B.rb(.32,.01,.4,.01,BLUE,[0,.056,.1])},{face:1});
I("nokia","card",[.1,.04,.1],(B,g,q)=>{B.rb(.3,.1,.64,.06,0x2c4a86,[0,.05,0]);B.rb(.22,.02,.2,.02,0xb8d47a,[0,.1,-.14]);B.bx(.12,.01,.02,INK,[-.02,.112,-.17]);B.bx(.16,.01,.02,INK,[0,.112,-.12]);for(let r=0;r<4;r++)for(let c=0;c<3;c++)B.rb(.06,.02,.045,.01,0xe8edf6,[-.08+c*.08,.105,.05+r*.065])},{face:1});
I("remote","card",[0,.03,.14],B=>{B.rb(.2,.07,.64,.04,INK,[0,.04,0]);B.cy(.03,.03,.02,RED,[-.05,.08,-.24]);for(let r=0;r<4;r++)for(let c=0;c<3;c++)B.cy(.018,.018,.02,[0xe8edf6,YEL,BLUE,GREEN][r],[-.05+c*.05,.08,-.14+r*.07],null,"",8);B.cy(.045,.045,.02,STEEL,[0,.08,.2],null,"s")},{face:1});
I("pad","card",[.16,.05,.08],B=>{B.rb(.5,.1,.28,.05,0x3c3f5a,[0,.07,-.04]);[1,-1].forEach(s=>{B.cp(.085,.16,0x3c3f5a,[s*.2,.07,.12],[PI/2,0,s*.25]);B.cy(.04,.045,.05,INK,[s*.09,.14,.04],null,"",12)});B.bx(.12,.02,.035,WHITE,[-.16,.125,-.07]);B.bx(.035,.02,.12,WHITE,[-.16,.125,-.07]);[[0,-.05,RED],[.05,0,GREEN],[0,.05,BLUE],[-.05,0,YEL]].forEach(([x,z,c])=>B.cy(.022,.022,.025,c,[.16+x,.125,-.07+z],null,"s",10))},{face:1});
I("charger","card",[0,.08,.1],B=>{[0,1,2].forEach(i=>B.to(.15+i*.012,.022,WHITE,[0,.03+i*.03,0],[PI/2,0,i*.7]));B.tu([[.15,.04,0],[.26,.04,.1],[.4,.05,.06]],.02,WHITE);B.rb(.16,.11,.12,.03,WHITE,[.46,.07,.05]);[-.03,.03].forEach(z=>B.bx(.07,.015,.02,STEEL,[.57,.07,.05+z],null,"s"));B.tu([[-.15,.04,0],[-.24,.04,-.1],[-.34,.04,-.08]],.02,WHITE);B.rb(.09,.04,.06,.01,STEEL,[-.38,.05,-.08],null,"s")},{up:1});
I("lens","tool",[-.3,.04,0],B=>{B.to(.17,.03,GOLD,[.2,.05,0],[PI/2,0,0],null,"s");B.cy(.155,.155,.02,GLASS,[.2,.05,0],null,"s",22);B.sp(.05,WHITE,[.14,.065,-.05],[1.3,.1,.6],"s");B.cp(.04,.3,WOOD2,[-.18,.05,0],[0,0,PI/2])});
I("mirror","tool",[-.32,.04,0],B=>{B.to(.2,.035,GOLD,[.2,.05,0],[PI/2,0,0],null,"s",[1.25,1,1]);B.cy(.2,.2,.02,0xd8f0fa,[.2,.05,0],null,"s",22);B.pr([[-.1,0],[-.02,.12],[.04,.12],[-.04,0]],.006,0,WHITE,[.2,.064,.05],[-PI/2,0,0]);B.cp(.04,.28,GOLD,[-.2,.05,0],[0,0,PI/2],"s")});
I("key","tool",[-.18,.03,0],B=>{B.to(.11,.032,GOLD,[-.2,.04,0],[PI/2,0,0],null,"s");B.cy(.028,.028,.42,GOLD,[.12,.04,0],[0,0,PI/2],"s");[.2,.28].forEach((x,i)=>B.bx(.045,.035,.1+i*.03,GOLD,[x,.04,.06],null,"s"))});
I("coin","card",[0,.03,.1],B=>{B.cy(.2,.2,.05,GOLD,[0,.03,0],null,"s",26);B.to(.165,.012,0xf8d878,[0,.056,0],[PI/2,0,0],null,"s");B.bx(.02,.012,.16,0xa87818,[-.03,.06,0]);B.bx(.02,.012,.16,0xa87818,[.03,.06,0]);[-.03,.03].forEach(z=>B.bx(.16,.012,.018,0xa87818,[0,.06,z]))},{face:1});
I("cd","card",[0,.02,.18],B=>{B.la([[.05,0],[.26,0],[.26,.02],[.05,.02]],(x,y,z)=>{const a=Math.sin(Math.atan2(z,x)*3);return a>.4?0xd8c8ff:a>-.3?0xbfe8f4:0xf4d8ea},null,"s",30);B.la([[.03,.021],[.09,.021]],0xf4f6fa,null,"ds",20)},{face:1});
I("mobo","card",[0,.03,.2],B=>{B.rb(.6,.03,.48,.01,0x2f8a58,[0,.02,0]);B.rb(.15,.04,.15,.01,STEEL,[-.08,.05,-.06],null,"s");B.rb(.1,.06,.1,.005,INK,[-.08,.06,-.06]);[0,.05,.1].forEach(z=>B.rb(.26,.06,.025,.005,z?0x3a78c8:YEL,[.12,.06,.06+z]));[[-.24,.16],[-.16,.18],[.22,-.16],[.22,-.08]].forEach(([x,z])=>B.cy(.025,.025,.08,0x4a5a9a,[x,.07,z],null,"s",10));[-.18,-.1,0,.1].forEach(x=>B.bx(.012,.006,.3,GOLD,[x,.038,.02]))},{face:1});
I("perfume","up",[.1,.16,0],B=>{B.rb(.28,.26,.13,.04,0xf0a8c8,[0,.14,0],null,"s");B.rb(.2,.12,.135,.02,0xf8d8e8,[0,.13,0],null,"s");B.cy(.04,.04,.05,GOLD,[0,.29,0],null,"s");B.rb(.1,.09,.1,.02,GOLD,[0,.35,0],null,"s");B.sp(.045,0xe0a0c0,[.12,.35,0],null,"s")});
I("wand","tool",[-.26,.04,0],B=>{B.cy(.03,.035,.74,INK,[0,.05,0],[0,0,-PI/2],"s");B.cy(.033,.033,.12,WHITE,[.33,.05,0],[0,0,PI/2],"s");B.pr([0,1,2,3,4,5,6,7,8,9].map(i=>{const r=i%2?.055:.13,a=PI/2+i*PI/5;return[cos(a)*r,sin(a)*r]}),.045,.008,YEL,[.48,.13,0],null,"e")});
I("bulb","up",[0,.06,0],B=>{B.cy(.07,.05,.13,STEEL,[0,.08,0],null,"s",14);[.05,.08,.11].forEach(y=>B.to(.068,.01,DARK,[0,y,0],[PI/2,0,0]));B.la([[.07,.14],[.09,.2],[.16,.3],[.17,.38],[.12,.48],[0,.52]],0xffe98a,null,"e",20);B.sp(.05,WHITE,[-.06,.42,.1],[.6,1,.5],"e")});
/* ---- games, noise, things ---- */
I("bat","tool",[-.42,.07,0],B=>{B.la([[0,0],[.045,.01],[.035,.05],[.034,.3],[.075,.62],[.09,.9],[.07,.99],[0,1.01]],WOOD,[-.5,.09,0],"",16,[0,0,-PI/2]);B.cy(.038,.038,.24,INK,[-.36,.09,0],[0,0,PI/2])});
I("ruler","tool",[-.35,.02,0],B=>{B.rb(1,.035,.15,.01,YEL,[0,.02,0]);for(let i=0;i<19;i++)B.bx(.01,.006,i%5?.04:.08,INK,[-.45+i*.05,.04,.07-(i%5?.02:.04)])});
I("balloon","up",[0,.02,0],B=>{B.sp(.34,RED,[0,1.2,0],[1,1.15,1],"s");B.sp(.06,0xffb0b8,[-.13,1.38,.24],[.8,1.4,.4],"s");B.cn(.05,.07,RED,[0,.79,0]);B.tu([[0,.76,0],[.04,.55,.02],[-.04,.3,0],[0,.02,0]],.012,WHITE)},{air:1});
I("drum","up",[.24,.2,0],B=>{B.cy(.27,.27,.32,RED,[0,.17,0],null,"",24);[.02,.32].forEach(y=>B.to(.272,.022,GOLD,[0,y,0],[PI/2,0,0],null,"s"));B.cy(.262,.262,.02,CREAM,[0,.33,0],null,"",24);for(let i=0;i<12;i++){const a=i*PI/6;B.cy(.01,.01,.3,WHITE,[cos(a)*.275,.17,sin(a)*.275],[0,-a,i%2?.3:-.3,"YXZ"],"",5)}[1,-1].forEach(s=>{B.cy(.016,.016,.42,WOOD,[s*.04,.37,0],[0,s*.5,PI/2]);B.sp(.035,WOOD,[s*.04+.2*cos(s*.5),.37,-.2*sin(s*.5)])})});
I("horn","aim",[-.24,.1,0],B=>{B.la([[.04,0],[.05,.3],[.09,.5],[.2,.66],[.21,.67],[.08,.52]],0xe23c3c,[-.2,.2,0],"d",20,[0,0,-PI/2]);B.to(.205,.02,WHITE,[.47,.2,0],[0,PI/2,0]);B.rb(.2,.16,.12,.03,WHITE,[-.24,.2,0]);B.rb(.07,.16,.08,.02,INK,[-.16,.07,0])});
I("bone","tool",[-.2,.08,0],B=>{B.cy(.05,.05,.5,CREAM,[0,.09,0],[0,0,PI/2]);[1,-1].forEach(s=>[1,-1].forEach(z=>B.sp(.085,CREAM,[s*.28,.09,z*.065])))});
I("flower","tool",[-.24,.04,0],B=>{B.tu([[-.36,.05,0],[0,.06,.02],[.3,.08,0]],.018,GREEN);for(let i=0;i<8;i++){const a=i*PI/4;B.sp(.075,0xff6a9a,[.33,.12+cos(a)*.1,sin(a)*.1],[.4,1,1])}B.sp(.07,YEL,[.36,.12,0],[.6,1,1]);[1,-1].forEach(s=>B.lf(.2,.09,.02,GREEN,[-.08,.06,s*.02],[0,s*.9,0]))});
I("flag","pole",[-.3,.05,0],(B,g,q)=>{B.cy(.024,.024,1.7,WOOD2,[0,.05,0],[0,0,PI/2]);B.sp(.045,GOLD,[.86,.05,0],null,"s");B.sh?0:0;const N=8;for(let i=0;i<N;i++)B.bx(.56,.018,.09,i%2?0x2fae62:0x37bd6c,[.52,.05+sin(i*.9)*.025,.07+i*.085],[sin(i*.9+.8)*.25,0,0]);B.bx(.06,.024,.3,WHITE,[.52,.085,.38])});
I("cactus","up",[0,.14,0],B=>{B.la([[0,0],[.15,0],[.2,.24],[.21,.28],[.17,.28]],0xc8683a,null,"");B.cy(.17,.17,.02,0x5a3a22,[0,.26,0],null,"",16);const c=(x,y,z)=>sin(Math.atan2(z,x)*8)>0?0x4aa85a:0x3a8e4a;B.cp(.11,.36,c,[0,.5,0]);[1,-1].forEach(s=>{B.cp(.055,.1,0x4aa85a,[s*.15,.48+s*.05,0],[0,0,PI/2]);B.cp(.055,.14,0x4aa85a,[s*.21,.56+s*.05,0])});B.sp(.055,0xff7ab0,[0,.8,0]);for(let i=0;i<14;i++)B.cn(.008,.04,WHITE,[cos(i*2.4)*.11,.36+i*.026,sin(i*2.4)*.11],[sin(i*2.4)*1.4,0,-cos(i*2.4)*1.4],"",4)});
/* ---- paper ---- */
const sheet=(B,x,y,z,a,c)=>B.rb(.5,.012,.68,.004,c||WHITE,[x,y,z],[0,a||0,0]);const lines=(B,n,y,c)=>{for(let i=0;i<n;i++)B.bx(i%3===2?.2:.34,.005,.022,c||0x7a84a0,[i%3===2?.07:0,y,-.2+i*.075])};
I("paper","card",[.1,.01,.2],B=>{sheet(B,0,.01,0);lines(B,7,.02);B.bx(.2,.005,.04,BLUE,[0,.02,-.28])},{face:1});
I("news","card",[.12,.03,.2],(B,g,q)=>{[0,1,2].forEach(i=>B.rb(.56,.02,.76,.006,i%2?0xe2ddcc:0xf0ecdd,[i*.01,.012+i*.022,0]));B.bx(.44,.006,.08,INK,[.02,.07,-.29]);B.bx(.2,.006,.2,0x8a8f98,[-.1,.07,-.1]);for(let i=0;i<4;i++)B.bx(.18,.006,.018,0x6a6a70,[.14,.07,-.18+i*.05]);for(let i=0;i<5;i++)B.bx(.44,.006,.018,0x6a6a70,[.02,.07,.06+i*.055])},{face:1});
I("folder","card",[.14,.03,.2],B=>{B.rb(.58,.02,.74,.01,0xe0a838,[0,.012,0]);sheet(B,.02,.03,.01);B.rb(.58,.02,.7,.01,0xf4c25a,[0,.05,.02]);B.rb(.2,.022,.08,.01,0xf4c25a,[-.16,.02,-.4]);B.bx(.26,.006,.1,WHITE,[0,.064,-.08]);B.bx(.18,.004,.02,INK,[0,.069,-.08])},{face:1});
I("files","up",[.2,.16,.2],B=>{[0xe0554a,0x4a90e0,0xf4c25a,0x5ab46a].forEach((c,i)=>{const y=.04+i*.085,x=(i%2?.03:-.02);B.rb(.56,.07,.42,.015,c,[x,y,0],[0,i*.07-.1,0]);B.rb(.53,.045,.4,.005,WHITE,[x+.03,y,.02],[0,i*.07-.1,0])})});
// the colleague: a real (small) one, tucked under his arm
L.colleague={person:"guest",s:.34,hold:"up",grip:[.1,.6,0]};
delete L.stoneq;
const HELD={};
/* the model and its measures */
function make(id){const key=String(id||"").replace(/^c_/,""),d=L[key];if(!d||typeof MD3==="undefined"||!MD3.T)return null;const T=MD3.T,g=new T.Group();
 let m;if(d.k||d.person){let J=null;try{J=MD3.inst({k:d.k||d.person,st:"idle",seed:5},{})}catch(e){}if(!J||J.err)return null;m=J.g;m.scale.multiplyScalar(d.s)}
 else{const Q=BK3;m=Q.kind("item|"+key,()=>{const q=new T.Group();Q.part(q,"b",B=>d.f(B,q,{mixC:Q.mixC,decal:()=>{},write:Q.write}));d.f(NOB,q,{mixC:Q.mixC,decal:Q.decal,write:Q.write});return q})({},{})}
 g.add(m);g.updateMatrixWorld(true);
 let b=HELD[key];if(!b){const X=new T.Box3();m.traverse(o=>{if(o.isMesh&&o.visible&&!o.isInstancedMesh){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();X.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld))}});if(X.isEmpty())X.set(new T.Vector3(-.2,0,-.2),new T.Vector3(.2,.4,.2));b=HELD[key]={x0:X.min.x,x1:X.max.x,y0:X.min.y,y1:X.max.y,z0:X.min.z,z1:X.max.z}}
 g.traverse(o=>{o.userData.nb=1});
 return{g,key,hold:d.hold,grip:d.grip,wear:d.wear||null,air:!!d.air,stand:!!d.stand,turn:!!d.turn,box:b}}
// (the decals of a hand-made item are laid on in a second pass: a builder that builds nothing)
const NOB=new Proxy({},{get:()=>()=>NOB});
return{make,has:id=>!!L[String(id||"").replace(/^c_/,"")],keys:()=>Object.keys(L)}})();
