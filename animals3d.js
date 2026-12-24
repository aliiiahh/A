"use strict";
/* ===== ANIMALS3D: dogs, foxes, cats, sheep, goats, camels, falcons, hens, pigeons, ants =====
   Built looking +x (seen from the side), with real joints:
   - a spine in two halves (it bends as a dog gallops), a neck, a head with a jaw, ears that flop, a tail in three pieces that lags behind
   - legs of three bones; the feet are planted on the path the animal really walks (cine3d-film.js trot()) and stay there until they are
     lifted, so a running dog runs, and never slides: walk, gallop (hind pair, then front pair) and the camel's pace are only different timings
   - moods: idle, run, angry (barks, stamps), scared, happy, sit, sleep, eat
   Skins are laid over a row of rounds, coloured, and baked with bake3d.js. It hands itself to models3d.js with MD3.animals(). */
const ANI=(()=>{
const H=MD3.H,{grp,shade,rnd,hex}=H,{Bake,part,lit,kind,decal,write,mixC,ez,mix,cl,two,lump}=BK3,PI=Math.PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,max=Math.max,min=Math.min,at2=Math.atan2;
const INK=0x23202c,GOLD=0xe8b53a,RED=0xd3262b,PINK=0xf08a9a;
let T=null;
/* a skin over a row of rounds: P = [[x, y, half height, half width, z?], ...] along its spine (smooth between them), its ends rounded off (a, b: how much) */
const SK={};
function skin(P,seg,o){T=T||MD3.T;o=o||{};const key=JSON.stringify([P,seg,o]);if(SK[key])return SK[key];const sub=o.sub||3,Q=[];
 const cr=(a,b,c,d,u)=>.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u);
 for(let i=0;i<P.length-1;i++){const p0=P[max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[min(P.length-1,i+2)];for(let k=0;k<sub;k++){const u=k/sub,q=[];for(let j=0;j<5;j++)q.push(cr(p0[j]||0,p1[j]||0,p2[j]||0,p3[j]||0,u));q[2]=max(.004,q[2]);q[3]=max(.004,q[3]);Q.push(q)}}
 Q.push(P[P.length-1].slice());
 const dir=i=>{const a=Q[max(0,i-1)],b=Q[min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]},R=Q.map((q,i)=>[q,dir(i)]);
 const cap=(i,s,k)=>{const q=Q[i],d=dir(i),r=min(q[2],q[3])*k;return[1.45,.95,.45].map(f=>[[q[0]+d[0]*s*r*sin(f),q[1]+d[1]*s*r*sin(f),max(.003,q[2]*cos(f)),max(.003,q[3]*cos(f)),q[4]||0],d])};
 const L=[].concat(o.a===0?[]:cap(0,-1,o.a||1),R,o.b===0?[]:cap(Q.length-1,1,o.b||1).reverse());
 const V=[],I=[];seg=seg||12;L.forEach(([q,d])=>{for(let j=0;j<seg;j++){const a=j/seg*PI*2,c=cos(a)*q[2],z=sin(a)*q[3];V.push(q[0]-d[1]*c,q[1]+d[0]*c,(q[4]||0)+z)}});
 for(let i=0;i<L.length-1;i++)for(let j=0;j<seg;j++){const a=i*seg+j,b=i*seg+(j+1)%seg,c=a+seg,e=b+seg;I.push(a,b,c,b,e,c)}
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(V,3));g.setIndex(I);g.computeVertexNormals();g.userData.keep=1;return SK[key]=g}
const sk=(B,P,seg,c,v,o,p,r)=>B.add(skin(P,seg,o),c,p,r,null,v);
/* an eye: white, iris, pupil, glint, looking ahead and out */
const eye=(B,x,y,z,r,s,iris,o)=>{o=o||{};B.sp(r,0xffffff,[x,y,s*z],[.8,1,.55],"s");B.sp(r*.72,iris||0x4a2a14,[x+r*.26,y,s*(z+r*.26)],[.7,1,.5],"s");B.sp(r*(o.slit?.62:.46),INK,[x+r*.42,y,s*(z+r*.36)],o.slit==="h"?[1.2,.4,.45]:o.slit?[.28,1,.5]:[.7,1,.5],"s");B.sp(r*.22,0xffffff,[x+r*.62,y+r*.4,s*(z+r*.5)],null,"e")};
const lash=(B,x,y,z,r,s,c)=>{B.tu([[x-r*.7,y+.0,s*(z+r*.3)],[x,y-r*.45,s*(z+r*.62)],[x+r*.9,y+.0,s*(z+r*.35)]],r*.17,c||INK,null,null,"",7,4)};
const brow=(B,x,y,z,r,s,c)=>B.cp(r*.3,r*1.7,c||INK,[x+r*.2,y+r*1.05,s*(z+r*.25)],[0,s*.35,PI/2-.62],"");
/* a paw: a pad with three toes · a hoof, cloven */
const paw=(B,c,w,l,h)=>{B.sp(w,c,[l*.22,-h*.36,0],[1.18,h*.62/w,.95]);[-1,0,1].forEach(k=>B.sp(w*.44,c,[l*.62-abs(k)*.02,-h*.6,k*w*.56],[1.15,h*.42/(w*.44),.9]));[-1,0,1].forEach(k=>B.sp(w*.13,INK,[l*.62+w*.5-abs(k)*.02,-h*.66,k*w*.56]))};
const hoof=(B,c,w,h)=>two(s=>B.pr([[-w*.8,-h],[w*1.25,-h,.02],[w*.7,0],[-w*.7,0]],w*.86,w*.1,c,[0,0,s*w*.46],null,"s"));
/* ====================== the species ======================
   y: the spine's height · f, b: where the front and hind legs hang [x, y, z] from the middle of the spine · F, B: their bones · ff, bf: where the
   feet rest from there · fa, ba: how the last bone leans · nk: the neck's foot (from the middle), nl its length, na how far it leans forward
   hp: the head's own tilt · tl: the tail's root, ta its lift, tn its pieces · lam: a stride at a walk, at a run · flex: how much the spine bends */
const SP={};
SP.dog={s:.92,y:1.04,f:[.44,-.06,.15],b:[-.5,.0,.155],F:[.4,.36,.19],B:[.4,.42,.32],ff:-.02,bf:-.04,fa:.12,ba:.3,ph:.075,nk:[.6,.1],nl:.4,na:.72,hp:-.04,tl:[-.7,.12],ta:.75,tn:[.24,.24,.22],lam:[1.25,2.05],flex:.24,lift:.2,muz:[.5,-.08,0],eat:[-.3,1.95],col:0xc98544,
 parts(B,c,q){const dk=0x6a4022,wh=0xfff1da,co=(x,y,z)=>y<-.12+abs(x)*.02?wh:y>.12&&abs(z)<.2?dk:c;
  return{
   fr:B=>{sk(B,[[-.14,.0,.215,.19],[.12,-.01,.25,.225],[.36,-.03,.3,.25],[.56,.02,.26,.215],[.68,.08,.17,.15]],16,co,"",{sub:4});B.sp(.15,wh,[.62,-.1,0],[.9,1.25,.95]);[[.66,-.2,.0,-.9],[.6,-.27,.06,-1.1],[.6,-.27,-.06,-1.1]].forEach(k=>B.lf(.16,.12,.2,wh,[k[0],k[1]+.04,k[2]],[0,0,k[3]]))},
   bk:B=>sk(B,[[.12,.0,.215,.19],[-.14,.02,.2,.175],[-.42,.03,.225,.2],[-.6,.02,.2,.18],[-.7,.04,.12,.12]],16,(x,y,z)=>y<-.1?wh:y>.1&&abs(z)<.17?dk:c,"",{sub:4}),
   nk:B=>{sk(B,[[0,-.06,.2,.18],[0,.16,.16,.145],[.01,.36,.14,.13],[.02,.42,.13,.12]],14,(x,y)=>x>.07?wh:x<-.1?dk:c,"",{sub:3});B.to(.155,.035,RED,[0,.22,0],[PI/2-.12,0,0],0,"s");B.sp(.05,GOLD,[.17,.17,0],[.5,1,1],"s")},
   hd:B=>{sk(B,[[-.14,.06,.13,.12],[.02,.07,.19,.18],[.16,.03,.15,.15],[.26,-.02,.105,.1],[.42,-.045,.09,.085],[.5,-.05,.07,.065]],14,(x,y,z)=>x>.24||(abs(z)<.045&&x>.05)?wh:c,"",{sub:3});B.sp(.055,INK,[.54,-.015,0],[.9,.85,1.1],"s");B.sp(.018,0xffffff,[.565,.012,.02],null,"e");two(s=>B.sp(.03,dk,[.12,.21,s*.075],[1.5,.6,.9]))},
   jw:B=>{sk(B,[[-.02,0,.045,.075],[.14,-.005,.04,.062],[.24,0,.03,.045]],10,wh,"",{sub:2});B.sp(.04,PINK,[.16,.035,0],[2.2,.35,1],"s");two(s=>B.cn(.012,.035,0xffffff,[.23,.05,s*.03],null,"",5))},
   er:(B,s)=>sk(B,[[0,.02,.05,.085],[-.02,-.12,.045,.1],[-.01,-.25,.03,.075],[.01,-.31,.02,.035]],10,dk,"",{sub:2}),
   eo:B=>two(s=>eye(B,.19,.09,.115,.052,s,0x7a4418)),ec:B=>two(s=>lash(B,.19,.09,.115,.055,s)),bw:B=>two(s=>brow(B,.19,.09,.12,.055,s)),ears:[.0,.16,.13],jaw:[.24,-.105],
   tl:(B,i)=>sk(B,i<2?[[0,0,[.062,.052][i],[.062,.052][i]],[-.13,.0,[.057,.046][i],[.057,.046][i]],[-.25,.0,[.052,.04][i],[.052,.04][i]]]:[[0,0,.04,.04],[-.12,.0,.035,.035],[-.2,.0,.014,.014]],9,i===2?wh:i?mixC(c,dk,.5):dk,"",{sub:2}),
   f0:B=>sk(B,[[.0,.1,.15,.1],[.0,-.06,.135,.095],[-.01,-.24,.09,.075],[0,-.4,.065,.06]],11,c,"",{sub:2}),f1:B=>sk(B,[[0,0,.066,.06],[0,-.2,.054,.05],[0,-.36,.05,.047]],10,(x,y)=>y<-.2?wh:c,"",{sub:2}),f2:B=>sk(B,[[0,0,.052,.048],[0,-.1,.044,.042],[0,-.19,.05,.048]],9,wh,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.12,.17,.1],[.0,-.04,.19,.115],[.02,-.24,.12,.09],[0,-.4,.07,.065]],12,c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.075,.066],[.0,-.16,.07,.058],[0,-.32,.046,.042],[0,-.42,.042,.04]],10,c,"",{sub:2}),b2:B=>sk(B,[[0,.01,.05,.044],[0,-.14,.042,.04],[0,-.32,.048,.046]],9,(x,y)=>y<-.08?wh:c,"",{sub:2}),
   pw:B=>paw(B,wh,.078,.11,.12)}}};
SP.fox={s:.72,y:.94,f:[.4,-.05,.12],b:[-.46,.0,.125],F:[.38,.33,.17],B:[.38,.39,.29],ff:-.02,bf:-.03,fa:.12,ba:.3,ph:.07,nk:[.52,.08],nl:.34,na:.86,hp:-.06,tl:[-.62,.08],ta:-.1,tn:[.26,.3,.28],lam:[1.15,2.0],flex:.26,lift:.18,muz:[.52,-.08,0],eat:[-.28,1.9],col:0xe5702a,
 parts(B,c){const wh=0xfff3e0,so=0x2c2230,dk=shade(c,-.18);
  return{
   fr:B=>{sk(B,[[-.14,0,.18,.165],[.12,-.01,.21,.19],[.34,-.02,.24,.21],[.52,.03,.2,.18],[.6,.08,.14,.13]],15,(x,y,z)=>y<-.12?wh:y>.12?dk:c,"",{sub:4});B.sp(.15,wh,[.53,-.08,0],[.95,1.3,1]);[[.6,-.12,0,-.8],[.56,-.2,.07,-1.1],[.56,-.2,-.07,-1.1],[.6,-.04,.07,-.7],[.6,-.04,-.07,-.7]].forEach(k=>B.lf(.2,.14,.25,wh,[k[0]-.02,k[1]+.06,k[2]],[0,0,k[3]]))},
   bk:B=>sk(B,[[.12,0,.18,.165],[-.14,.02,.17,.155],[-.4,.02,.195,.175],[-.56,.01,.17,.155],[-.64,.03,.1,.1]],15,(x,y)=>y<-.12?wh:y>.12?dk:c,"",{sub:4}),
   nk:B=>sk(B,[[0,-.06,.185,.17],[0,.14,.155,.15],[.01,.3,.13,.13],[.01,.36,.12,.12]],13,(x,y)=>x>.05?wh:x<-.1?dk:c,"",{sub:3}),
   hd:B=>{sk(B,[[-.13,.05,.12,.13],[.02,.06,.17,.19],[.14,.02,.13,.145],[.25,-.03,.08,.08],[.37,-.05,.056,.054],[.44,-.055,.042,.04]],14,(x,y,z)=>y<-.0||x>.1&&abs(z)>.075?wh:c,"",{sub:3});two(s=>{B.lf(.2,.13,.1,wh,[.04,-.02,s*.14],[0,s*-2.3,-.35]);B.lf(.17,.1,.1,wh,[.06,-.08,s*.12],[0,s*-2.1,-.6])});B.sp(.044,INK,[.475,-.03,0],[.9,.9,1.1],"s")},
   jw:B=>{sk(B,[[0,0,.035,.055],[.11,0,.028,.04],[.19,.0,.02,.026]],9,wh,"",{sub:2});B.sp(.03,PINK,[.13,.026,0],[2.4,.35,1],"s")},
   er:(B,s)=>{B.pr([[-.095,0],[-.05,.3,.03],[.1,0]],.05,.018,c,[0,0,0],[0,s*.5,0]);B.pr([[-.055,.02],[-.032,.22,.02],[.06,.02]],.02,0,0xffe0c8,[.022,0,s*.02],[0,s*.5,0]);B.pr([[-.075,.2],[-.05,.3,.03],[-.0,.2]],.056,.018,so,[0,0,0],[0,s*.5,0])},
   eo:B=>two(s=>eye(B,.15,.075,.125,.054,s,0xffb52a,{slit:1})),ec:B=>two(s=>lash(B,.155,.075,.13,.056,s)),bw:B=>two(s=>brow(B,.155,.075,.132,.054,s)),ears:[-.02,.17,.1],jaw:[.25,-.105],
   tl:(B,i)=>sk(B,[[[0,.01,.06,.06],[-.14,.01,.11,.11],[-.27,0,.14,.14]],[[.02,0,.14,.14],[-.15,0,.165,.165],[-.31,0,.15,.15]],[[.03,0,.15,.15],[-.12,0,.12,.12],[-.27,.0,.045,.045]]][i],12,i===2?wh:i?(x,y)=>x<-.24?wh:c:c,"",{sub:3}),
   f0:B=>sk(B,[[0,.08,.12,.08],[0,-.06,.11,.078],[-.01,-.22,.07,.06],[0,-.38,.05,.047]],10,c,"",{sub:2}),f1:B=>sk(B,[[0,0,.052,.048],[0,-.18,.042,.04],[0,-.33,.04,.038]],9,(x,y)=>y<-.05?so:c,"",{sub:2}),f2:B=>sk(B,[[0,0,.04,.038],[0,-.09,.036,.035],[0,-.17,.042,.04]],9,so,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.1,.14,.085],[0,-.04,.16,.1],[.02,-.22,.1,.075],[0,-.38,.055,.05]],11,c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.06,.054],[0,-.16,.055,.048],[0,-.3,.037,.035],[0,-.39,.034,.033]],9,c,"",{sub:2}),b2:B=>sk(B,[[0,.01,.04,.037],[0,-.14,.035,.034],[0,-.29,.04,.038]],9,so,"",{sub:2}),
   pw:B=>paw(B,so,.066,.1,.11)}}};
SP.cat={s:.58,y:.86,f:[.36,-.04,.115],b:[-.42,.0,.12],F:[.34,.3,.15],B:[.34,.34,.26],ff:-.01,bf:-.02,fa:.1,ba:.28,ph:.065,nk:[.48,.08],nl:.24,na:.74,hp:-.02,tl:[-.6,.08],ta:1.15,tn:[.28,.28,.26],lam:[1.0,1.8],flex:.3,lift:.16,muz:[.36,-.07,0],eat:[-.3,1.9],col:0xee8f35,
 parts(B,c){const wh=0xfff4e2,dk=shade(c,-.3),st=(x,y,z)=>y<-.13?wh:c;
  const bands=(B,L,r,dy)=>L.forEach(x=>B.to(r,.024,dk,[x,dy,0],[0,PI/2,0],PI*1.0,"",[1,1,1]));
  return{
   fr:B=>{sk(B,[[-.14,0,.17,.155],[.12,-.01,.185,.17],[.32,-.02,.2,.175],[.48,.03,.175,.16],[.56,.07,.12,.115]],14,st,"",{sub:4});B.sp(.12,wh,[.5,-.07,0],[.9,1.2,1]);[[.0,.176],[.18,.187],[.34,.19]].forEach(q=>B.to(q[1],.02,dk,[q[0],0,0],[0,PI/2,0],PI,"",[.93,.97,1]))},
   bk:B=>{sk(B,[[.12,0,.17,.155],[-.14,.02,.165,.155],[-.38,.02,.19,.175],[-.54,.0,.165,.15],[-.62,.03,.09,.09]],14,st,"",{sub:4});[[-.16,.176],[-.32,.194],[-.47,.19]].forEach(q=>B.to(q[1],.02,dk,[q[0],.015,0],[0,PI/2,0],PI,"",[.93,.97,1]))},
   nk:B=>sk(B,[[0,-.06,.165,.155],[0,.1,.14,.14],[0,.24,.125,.13]],12,(x,y)=>x>.06?wh:c,"",{sub:3}),
   hd:B=>{sk(B,[[-.15,.05,.12,.14],[-.02,.06,.19,.21],[.12,.03,.17,.19],[.22,-.01,.11,.12]],15,c,"",{sub:3});two(s=>B.sp(.075,wh,[.24,-.055,s*.055],[1,.85,1]));B.sp(.05,wh,[.2,-.12,0],[1,.8,1.2]);B.pr([[-.042,.026],[.042,.026],[0,-.032]],.04,.01,0xe05a78,[.325,-.012,0],[0,PI/2,0],"s");B.tu([[.3,-.1,.07],[.33,-.085,.035],[.335,-.05,0],[.33,-.085,-.035],[.3,-.1,-.07]],.008,INK,null,null,"",12,4);[-.06,0,.06].forEach(z=>B.cp(.013,.09,dk,[.085,.2-abs(z)*.35,z],[0,0,PI/2-.55]));two(s=>{B.cp(.013,.1,dk,[.0,.03,s*.2],[0,0,PI/2-.2]);B.cp(.013,.08,dk,[.0,-.03,s*.195],[0,0,PI/2+.1]);[-.18,0,.18].forEach(a=>B.cp(.006,.24,0xffffff,[.26+a*.1,-.05+a*.2,s*.2],[PI/2+a*.5,0,s*.35]))})},
   jw:B=>{sk(B,[[0,0,.035,.06],[.08,0,.03,.045],[.11,0,.02,.03]],9,wh,"",{sub:2});B.sp(.025,PINK,[.07,.025,0],[1.6,.35,1],"s")},
   er:(B,s)=>{B.pr([[-.09,0],[-.0,.21,.02],[.09,0]],.045,.015,c,null,[0,s*.7,0]);B.pr([[-.052,.015],[0,.14,.015],[.052,.015]],.02,0,PINK,[.02,0,s*.018],[0,s*.7,0])},
   eo:B=>two(s=>eye(B,.165,.07,.128,.062,s,0x6ad03a,{slit:1})),ec:B=>two(s=>lash(B,.175,.07,.135,.06,s)),bw:B=>two(s=>brow(B,.17,.07,.14,.058,s)),ears:[-.01,.19,.12],jaw:[.17,-.115],
   tl:(B,i)=>{const r=[.05,.046,.042][i];sk(B,[[0,0,r,r],[-.14,0,r*.97,r*.97],[-.28,0,r*.92,r*.92]],9,i===2?(x)=>x<-.12?wh:c:c,"",{sub:2});if(i<2)[-.06,-.2].forEach(x=>B.to(r*.98,.014,dk,[x,0,0],[0,PI/2,0],0))},
   f0:B=>sk(B,[[0,.08,.11,.075],[0,-.06,.1,.072],[-.01,-.2,.066,.058],[0,-.34,.05,.048]],10,c,"",{sub:2}),f1:B=>sk(B,[[0,0,.05,.048],[0,-.16,.044,.043],[0,-.3,.043,.042]],9,(x,y)=>y<-.2?wh:c,"",{sub:2}),f2:B=>sk(B,[[0,0,.043,.042],[0,-.08,.042,.041],[0,-.15,.045,.044]],9,wh,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.1,.14,.085],[0,-.04,.155,.1],[.02,-.2,.1,.075],[0,-.34,.055,.052]],11,c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.058,.054],[0,-.14,.054,.05],[0,-.26,.042,.041],[0,-.34,.04,.039]],9,c,"",{sub:2}),b2:B=>sk(B,[[0,.01,.043,.041],[0,-.12,.041,.04],[0,-.26,.045,.044]],9,(x,y)=>y<-.1?wh:c,"",{sub:2}),
   pw:B=>paw(B,wh,.068,.085,.1)}}};
/* a Naimi sheep: white wool, a brown face with long hanging ears, a fat tail */
SP.sheep={s:.98,y:1.0,f:[.42,-.2,.16],b:[-.46,-.18,.165],F:[.3,.27,.2],B:[.3,.34,.24],ff:0,bf:0,fa:.04,ba:.18,ph:.1,nk:[.58,.12],nl:.3,na:.72,hp:-.22,tl:[-.74,.1],ta:-1.15,tn:[.14,.14,.1],lam:[1.0,1.5],flex:.1,lift:.18,muz:[.46,-.08,0],eat:[-.3,2.1],kneel:1,col:0xfbf4e2,
 parts(B,c){const fc=0x7d4a2a,lg=0x6a3f26,hf=INK,wool=(B,L,q)=>L.forEach((k,i)=>B.lu(i*3+q,.12,i%4===1?shade(c,-.045):c,[k[0],k[1],k[2]],k[3],[k[0]*3,k[1]*5,k[2]*7],"",1));
  const pelt=(x0,x1,n,q)=>{const L=[];for(let i=0;i<n;i++)for(let j=0;j<8;j++){const u=i/(n-1||1),a=(j+(i%2)*.5)/8*PI*2,x=mix(x0,x1,u),r=.33-.05*Math.pow(abs(x)/.62,3);L.push([x,cos(a)*r*1.0+.02,sin(a)*r*.98,.15+rnd(i*8+j+q)*.03])}return L};
  return{
   fr:B=>{sk(B,[[-.12,0,.33,.32],[.2,0,.36,.35],[.5,.04,.31,.3],[.62,.08,.2,.2]],14,c,"",{sub:2});wool(B,pelt(-.02,.52,4,1),1);wool(B,[[.64,.1,0,.19],[.62,-.08,.1,.16],[.62,-.08,-.1,.16],[.6,.22,.09,.16],[.6,.22,-.09,.16]],40)},
   bk:B=>{sk(B,[[.12,0,.33,.32],[-.2,0,.36,.35],[-.52,.0,.32,.31],[-.66,.0,.2,.2]],14,c,"",{sub:2});wool(B,pelt(-.56,-.14,4,5),9);wool(B,[[-.68,.02,.1,.18],[-.68,.02,-.1,.18],[-.68,.18,0,.17],[-.68,-.14,0,.17]],50)},
   nk:B=>{sk(B,[[0,-.06,.2,.19],[0,.14,.17,.165],[0,.3,.13,.13]],12,(x,y)=>y>.2?fc:c,"",{sub:2});wool(B,[[.1,.04,.1,.12],[.1,.04,-.1,.12],[-.1,.06,.1,.13],[-.1,.06,-.1,.13],[-.12,.16,0,.12],[.12,.13,0,.11],[0,.12,.15,.11],[0,.12,-.15,.11]],70)},
   hd:B=>{sk(B,[[-.12,.03,.11,.11],[.02,.04,.155,.145],[.16,.0,.13,.12],[.3,-.045,.1,.095],[.42,-.07,.085,.085]],13,fc,"",{sub:3});B.sp(.075,shade(fc,.22),[.42,-.075,0],[.8,.95,1.1]);two(s=>B.sp(.018,INK,[.47,-.045,s*.04],[.8,.7,1]));B.tu([[.455,-.12,.05],[.475,-.1,0],[.455,-.12,-.05]],.01,INK,null,null,"",6,4);wool(B,[[-.04,.17,0,.1],[-.1,.12,.08,.09],[-.1,.12,-.08,.09],[.04,.18,.05,.075],[.04,.18,-.05,.075]],90)},
   jw:B=>{sk(B,[[0,0,.04,.065],[.12,-.005,.035,.055],[.18,0,.025,.04]],9,shade(fc,.12),"",{sub:2});B.sp(.025,PINK,[.12,.025,0],[1.8,.35,1],"s")},
   er:(B,s)=>{sk(B,[[0,.02,.035,.05],[-.01,-.14,.04,.085],[0,-.3,.03,.08],[.01,-.38,.015,.035]],10,fc,"",{sub:2});if(s>0){B.rb(.03,.1,.12,.012,0xffd23a,[.03,-.2,0],null,"s")}},
   eo:B=>two(s=>eye(B,.13,.055,.115,.045,s,0xd89a3a,{slit:"h"})),ec:B=>two(s=>lash(B,.13,.055,.115,.05,s)),bw:B=>two(s=>brow(B,.13,.05,.12,.045,s)),ears:[-.03,.09,.13],jaw:[.24,-.14],
   tl:(B,i)=>wool(B,[[[-.02,0,.05,.13],[-.02,0,-.05,.13],[-.1,0,0,.15]],[[-.03,0,.06,.13],[-.03,0,-.06,.13],[-.1,0,0,.13]],[[-.03,0,0,.12],[-.09,0,0,.08]]][i],100+i*9),
   f0:B=>sk(B,[[0,.06,.13,.11],[0,-.08,.1,.085],[0,-.3,.055,.052]],10,(x,y)=>y>-.06?c:lg,"",{sub:2}),f1:B=>sk(B,[[0,0,.06,.055],[0,-.14,.045,.043],[0,-.27,.045,.043]],9,lg,"",{sub:2}),f2:B=>sk(B,[[0,0,.045,.043],[0,-.1,.04,.039],[0,-.2,.048,.046]],9,lg,"",{sub:2}),
   b0:B=>sk(B,[[0,.08,.16,.12],[0,-.06,.14,.1],[0,-.3,.06,.056]],11,(x,y)=>y>-.08?c:lg,"",{sub:2}),b1:B=>sk(B,[[0,0,.062,.056],[0,-.16,.05,.046],[0,-.34,.044,.042]],9,lg,"",{sub:2}),b2:B=>sk(B,[[0,0,.046,.044],[0,-.12,.04,.039],[0,-.24,.048,.046]],9,lg,"",{sub:2}),
   pw:B=>hoof(B,hf,.055,.1)}}};
SP.goat={s:1,y:1.05,f:[.4,-.12,.13],b:[-.46,-.06,.14],F:[.33,.3,.21],B:[.34,.37,.29],ff:0,bf:-.02,fa:.04,ba:.24,ph:.1,nk:[.54,.12],nl:.42,na:.6,hp:-.3,tl:[-.66,.16],ta:.7,tn:[.1,.1,.08],lam:[1.05,1.65],flex:.13,lift:.2,muz:[.48,-.1,0],eat:[-.3,2.15],kneel:1,col:0xfaf3e4,
 parts(B,c){const br=0x8a5230,lg=0x54331f,hr=0x6f6a78,split=x=>x>.24?br:c;
  return{
   fr:B=>{sk(B,[[-.14,0,.235,.21],[.14,-.01,.26,.225],[.36,-.0,.27,.22],[.54,.05,.23,.18],[.62,.1,.15,.13]],15,(x,y,z)=>split(x),"",{sub:4});for(let i=0;i<9;i++)B.lf(.17,.09,.2,i>5?br:c,[-.1+i*.07,-.2,(i%2?.1:-.1)],[0,0,-1.45+(i%3)*.12])},
   bk:B=>{sk(B,[[.12,0,.235,.21],[-.14,.02,.235,.215],[-.42,.03,.245,.215],[-.58,.02,.2,.175],[-.66,.06,.11,.11]],15,(x,y,z)=>Math.hypot(x+.36,(y-.08)*1.1)<.15&&abs(z)>.1?br:c,"",{sub:5});for(let i=0;i<6;i++)B.lf(.15,.09,.2,c,[.04-i*.08,-.18,(i%2?.1:-.1)],[0,0,-1.6+(i%3)*.1])},
   nk:B=>{sk(B,[[0,-.06,.185,.15],[0,.18,.135,.12],[.01,.38,.115,.105],[.01,.44,.105,.1]],12,br,"",{sub:3});B.to(.135,.022,0x2f6fb8,[0,.22,0],[PI/2-.1,0,0],0,"s");B.cn(.06,.11,GOLD,[.16,.13,0],null,"s",10);B.sp(.025,INK,[.16,.07,0])},
   hd:B=>{sk(B,[[-.12,.04,.105,.1],[.02,.05,.15,.135],[.17,.0,.12,.105],[.32,-.06,.085,.08],[.43,-.08,.072,.072]],13,(x,y,z)=>abs(z)<.045&&x>.04?c:br,"",{sub:3});B.sp(.06,0xe8c9a8,[.445,-.085,0],[.8,.95,1.1]);two(s=>B.sp(.016,INK,[.485,-.06,s*.032],[.8,.7,1]));
    // ridged horns, swept back
    two(s=>{sk(B,[[.03,.16,.05,.045,s*.055],[-.0,.3,.044,.04,s*.075],[-.09,.43,.034,.031,s*.1],[-.22,.5,.02,.019,s*.13],[-.31,.49,.008,.008,s*.15]],9,hr,"s",{sub:3});[[.025,.21,.05],[.01,.27,.047],[-.03,.35,.042],[-.085,.42,.037]].forEach((q,i)=>B.to(q[2],.011,shade(hr,-.22),[q[0],q[1],s*(.063+i*.012)],[PI/2,0,0],0))})},
   jw:B=>{sk(B,[[0,0,.035,.055],[.12,-.005,.03,.046],[.18,0,.022,.034]],9,br,"",{sub:2});B.sp(.022,PINK,[.12,.022,0],[1.8,.35,1],"s");[[.13,0,0],[.1,.02,.1],[.1,-.02,-.1]].forEach(q=>B.lf(.24,.08,-.1,c,[q[0],-.02,q[1]],[0,0,-1.62+q[2]]))},
   er:(B,s)=>sk(B,[[0,.02,.03,.045],[-.01,-.12,.035,.075],[0,-.26,.028,.075],[.02,-.36,.015,.04]],10,lg,"",{sub:2}),
   eo:B=>two(s=>eye(B,.13,.06,.105,.043,s,0xf0b43a,{slit:"h"})),ec:B=>two(s=>lash(B,.13,.06,.105,.048,s)),bw:B=>two(s=>brow(B,.13,.055,.11,.045,s)),ears:[-.05,.1,.115],jaw:[.25,-.145],
   tl:(B,i)=>sk(B,[[0,0,[.05,.042,.034][i],[.05,.042,.034][i]],[-.06,0,[.048,.04,.03][i],[.048,.04,.03][i]],[-.11,0,[.043,.035,.012][i],[.043,.035,.012][i]]],8,i>1?br:c,"",{sub:2}),
   f0:B=>sk(B,[[0,.08,.12,.085],[0,-.08,.1,.075],[0,-.33,.055,.05]],10,br,"",{sub:2}),f1:B=>sk(B,[[0,0,.058,.053],[0,-.16,.043,.041],[0,-.3,.044,.042]],9,(x,y)=>y<-.1?lg:br,"",{sub:2}),f2:B=>sk(B,[[0,0,.044,.042],[0,-.1,.037,.036],[0,-.21,.046,.044]],9,lg,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.1,.15,.09],[0,-.05,.155,.1],[.01,-.22,.095,.074],[0,-.34,.058,.053]],11,c,"",{sub:3}),b1:B=>sk(B,[[0,.01,.06,.054],[0,-.17,.05,.045],[0,-.37,.042,.04]],9,(x,y)=>y<-.2?lg:c,"",{sub:2}),b2:B=>sk(B,[[0,0,.044,.042],[0,-.14,.037,.036],[0,-.29,.046,.044]],9,lg,"",{sub:2}),
   pw:B=>hoof(B,INK,.052,.1)}}};
/* a camel, dressed to go out: a sadu blanket over the hump, tassels, a red halter */
SP.camel={s:1,y:2.42,f:[.66,-.2,.24],b:[-.72,-.08,.25],F:[.86,.72,.48],B:[.8,.86,.62],ff:0,bf:-.04,fa:.03,ba:.16,ph:.13,nk:[.92,.0],nl:1.42,na:.86,hp:-.12,tl:[-1.02,.12],ta:-1.25,tn:[.3,.3,.22],lam:[2.3,3.2],flex:.03,lift:.36,muz:[.62,-.12,0],eat:[-.1,2.55],kneel:1,pace:1,col:0xd3a25c,
 parts(B,c){const dk=shade(c,-.24),lt=shade(c,.18),R1=0x9a1c22,R2=0x1d1a18,R3=0xf0e6d2,R4=0xd8913a;
  return{
   fr:B=>{sk(B,[[-.2,.02,.42,.4],[.2,-.04,.47,.43],[.58,-.06,.45,.39],[.86,-.02,.36,.3],[1.0,.04,.24,.2]],18,(x,y)=>y<-.34?lt:c,"",{sub:4});B.sp(.17,dk,[.62,-.5,0],[1.2,.5,.9]);for(let i=0;i<7;i++)B.lf(.26,.15,.2,dk,[1.0-i*.05,-.18-i*.045,(i%2?.07:-.07)],[0,0,-1.35])},
   bk:B=>{sk(B,[[.2,.02,.42,.4],[-.2,.03,.4,.38],[-.62,.02,.38,.34],[-.88,-.0,.32,.28],[-1.02,.03,.2,.18]],18,(x,y)=>y<-.32?lt:c,"",{sub:4});
    // the hump, and over it the saddle cloth
    sk(B,[[.42,.34,.12,.2],[.2,.5,.24,.28],[-.08,.62,.3,.27],[-.36,.5,.24,.26],[-.58,.34,.12,.18]],15,dk,"",{sub:3});B.lu(4,.12,shade(c,-.32),[-.08,.84,0],[.22,.1,.16],null,"",1);[-.26,-.16,-.06,.04,.12].forEach((x,i)=>B.lf(.16,.12,.1,shade(c,-.32),[x,.86-abs(x+.08)*.25,(i%2?.06:-.06)],[0,0,2.2-i*.35]));
    const N=16,V=(a,r,x)=>[x,.13+cos(a)*r*(cos(a)>0?1.32-abs(x+.08)*.55:.95),sin(a)*r*.99];[[-.52,.44,0]].forEach(([x0,x1])=>{const G=new T.BufferGeometry(),P=[],Cc=[],I=[],M=10,A0=1.95;for(let i=0;i<=M;i++)for(let j=0;j<=N;j++){const x=mix(x0,x1,i/M),a=mix(-A0,A0,j/N);P.push(...V(a,.485,x))}for(let i=0;i<M;i++)for(let j=0;j<N;j++){const a=i*(N+1)+j,b=a+N+1;I.push(a,a+1,b,a+1,b+1,b)}G.setAttribute("position",new T.Float32BufferAttribute(P,3));G.setIndex(I);G.computeVertexNormals();B.add(G,(x,y,z)=>{const k=Math.round((x-x0)/((x1-x0)/M));return[R1,R1,R2,R3,R4,R1,R1,R4,R3,R2,R1][k]},null,null,null,"d");
     for(let i=0;i<=10;i++)two(s=>{const x=mix(x0,x1,i/10),p=V(A0,.485,x);B.cp(.024,.12,[R1,R3,R2,R4][i%4],[x,p[1]-.08,s*p[2]]);B.sp(.032,[R4,R1,R3,R2][i%4],[x,p[1],s*p[2]])})})},
   nk:B=>{sk(B,[[-.04,-.12,.33,.26],[.12,.16,.26,.2],[.2,.5,.2,.165],[.12,.86,.165,.145],[.0,1.16,.15,.13],[.0,1.42,.14,.125]],14,(x,y)=>c,"",{sub:4});const fx=[[.05,.28],[.2,.36],[.35,.385],[.5,.385],[.65,.355],[.8,.3],[.95,.23]],bx=[[.6,-.0],[.72,-.03],[.84,-.05],[.96,-.085],[1.08,-.12],[1.2,-.135],[1.32,-.135]];fx.forEach((q,i)=>B.lf(.24,.16,.15,dk,[q[1]-.04,q[0],(i%2?.05:-.05)],[0,0,-1.25]));bx.forEach((q,i)=>B.lf(.17,.13,.1,dk,[q[1]+.035,q[0]+.05,(i%2?.03:-.03)],[0,0,-2.0]));
    // a woven collar with tassels
    B.to(.21,.035,R1,[.18,.62,0],[PI/2+.12,0,0],0,"s");for(let i=0;i<9;i++){const a=i/9*PI*2;B.cp(.022,.1,[R3,R4,R2][i%3],[.18+cos(a)*.215,.53,sin(a)*.2]);B.sp(.03,[R4,R1,R3][i%3],[.18+cos(a)*.215,.6,sin(a)*.2])}},
   hd:B=>{sk(B,[[-.2,.02,.13,.12],[-.04,.05,.17,.155],[.14,.02,.14,.125],[.32,-.05,.11,.105],[.5,-.09,.115,.11],[.6,-.1,.09,.09]],14,(x,y)=>x>.38?lt:c,"",{sub:3});two(s=>{B.sp(.022,INK,[.605,-.035,s*.045],[.9,.6,1]);B.sp(.035,dk,[.1,.16,s*.1],[1.6,.5,.9])});B.sp(.06,lt,[.6,-.13,0],[.9,.8,1.2]);B.lu(6,.25,dk,[-.08,.21,0],[.13,.07,.1],null,"",1);
    B.to(.135,.018,R1,[.3,-.05,0],[0,PI/2,0],0,"s",[1,1,1]);two(s=>{B.tu([[.3,.0,s*.13],[.1,.03,s*.155],[-.1,.06,s*.15]],.016,R1,null,null,"s",8,5);B.sp(.03,R4,[.3,-.0,s*.135],null,"s");B.cp(.02,.1,R4,[.02,-.1,s*.16]);B.sp(.026,R1,[.02,-.03,s*.16])})},
   jw:B=>{sk(B,[[0,0,.05,.08],[.18,-.01,.05,.075],[.3,.0,.045,.07],[.34,.0,.03,.05]],10,lt,"",{sub:2});B.sp(.035,PINK,[.2,.04,0],[2,.35,1.1],"s");two(s=>B.bx(.05,.04,.02,0xffffff,[.3,.055,s*.02]))},
   er:(B,s)=>B.lf(.15,.09,.0,c,[0,0,0],[0,s*-2.0,.75]),
   eo:B=>two(s=>{eye(B,.1,.075,.118,.05,s,0x5a3416);B.tu([[.05,.12,s*.15],[.11,.135,s*.165],[.17,.115,s*.15]],.014,INK,null,null,"",7,4);[.06,.11,.16].forEach(x=>B.cp(.007,.03,INK,[x,.145,s*.18],[s*.9,0,-.3]))}),ec:B=>two(s=>{lash(B,.1,.075,.12,.055,s);[.06,.11,.16].forEach(x=>B.cp(.007,.03,INK,[x,.03,s*.16],[s*2.3,0,0]))}),bw:B=>two(s=>brow(B,.1,.09,.125,.055,s)),ears:[-.12,.13,.1],jaw:[.27,-.2],
   tl:(B,i)=>{const r=[.055,.045,.04][i];sk(B,[[0,0,r,r],[-.16,0,r*.92,r*.92],[-.3+(i>1?.08:0),0,r*.85,r*.85]],8,c,"",{sub:2});if(i===2)[-.4,0,.4].forEach(a=>B.lf(.26,.1,.05,dk,[-.16,0,0],[a,0,PI+a*.2]))},
   f0:B=>sk(B,[[0,.18,.22,.14],[0,-.14,.19,.13],[0,-.5,.115,.1],[0,-.86,.095,.088]],12,c,"",{sub:3}),f1:B=>{sk(B,[[0,0,.1,.092],[0,-.12,.085,.08],[0,-.5,.07,.066],[0,-.72,.072,.068]],10,c,"",{sub:2});B.sp(.08,dk,[.045,.0,0],[.7,1,1])},f2:B=>sk(B,[[0,0,.072,.068],[0,-.26,.06,.058],[0,-.48,.075,.072]],10,c,"",{sub:2}),
   b0:B=>sk(B,[[-.02,.2,.28,.14],[.02,-.12,.27,.15],[.05,-.46,.16,.115],[0,-.8,.09,.085]],13,c,"",{sub:3}),b1:B=>sk(B,[[0,.02,.1,.09],[0,-.3,.085,.075],[0,-.7,.062,.06],[0,-.86,.066,.063]],10,c,"",{sub:2}),b2:B=>sk(B,[[0,0,.068,.065],[0,-.3,.056,.055],[0,-.62,.074,.07]],10,c,"",{sub:2}),
   pw:B=>{B.sp(.12,dk,[.03,-.07,0],[1.25,.6,1.05]);two(s=>B.sp(.03,INK,[.16,-.09,s*.045],[1,.7,.9]))}}}};
/* ====================== the rig ====================== */
function quad(k,opt){const q=SP[k]||SP.dog,c=opt&&opt.c?hex(opt.c):q.col,root=grp(),body=grp(root),R={root,body,kind:k,q,legs:[],G:null};const P=q.parts(null,c);
 body.position.y=q.y;const fr=part(body,"fr",P.fr),bk=part(body,"bk",P.bk);R.fr=fr;R.bk=bk;
 const nk=part(fr,"nk",P.nk,[q.nk[0],q.nk[1],0]);R.neck=nk;const hd=part(nk,"hd",P.hd,[0,q.nl,0]);hd.rotation.order="ZYX";R.head=hd;
 R.jaw=part(hd,"jw",P.jw,[P.jaw[0],P.jaw[1],0]);R.eo=part(hd,"eo",P.eo);R.ec=part(hd,"ec",P.ec);R.bw=part(hd,"bw",P.bw);R.ec.visible=R.bw.visible=false;
 R.ears=[1,-1].map(s=>part(hd,"er"+s,B=>P.er(B,s),[P.ears[0],P.ears[1],s*P.ears[2]]));
 let tp=bk;R.tail=q.tn.map((l,i)=>{const g=part(tp,"tl"+i,B=>P.tl(B,i),i?[-q.tn[i-1],0,0]:[q.tl[0],q.tl[1],0]);tp=g;return g});
 for(let i=0;i<4;i++){const f=i<2,s=i%2?-1:1,L=f?q.F:q.B,h=f?q.f:q.b,n=f?"f":"b",g1=part(f?fr:bk,n+0,P[n+0],[h[0],h[1],s*h[2]]),g2=part(g1,n+1,P[n+1],[0,-L[0],0]),g3=part(g2,n+2,P[n+2],[0,-L[1],0]),g4=part(g3,"pw",P.pw,[0,-L[2],0]);R.legs.push({g1,g2,g3,g4,f,s,L,h})}
 const sc=q.s*(opt&&opt.s||1);root.scale.setScalar(sc);R.sc=sc;R.muz=q.muz;
 R.h=(q.y+q.nk[1]+q.nl*cos(q.na)+.3)*sc;R.top=(q.y+(q.tp||(k==="camel"?1.05:.3)))*sc;R.w=(q.f[0]-q.b[0]+1.1)*sc;pose(R,"idle",0,0);return R}
/* a leg to its foot: the paw's sole at (px, py) in the frame of the root (py above the floor), dz across, the last bone leaning by a3, toes down by tq;
   knee: +1 it bends forward (hind legs), -1 back (front legs); th: how its half of the spine is turned */
function legTo(R,L,px,py,dz,a3,tq,th,X,Y,knee){const q=R.q,hx=X+cos(th)*L.h[0]-sin(th)*L.h[1],hy=Y+sin(th)*L.h[0]+cos(th)*L.h[1],[l1,l2,l3]=L.L;
 let ax=px-l3*sin(a3),ay=py+q.ph+l3*cos(a3);const dx=ax-hx,dy=min(-.02,ay-hy),m=Math.sqrt(dy*dy+dz*dz);let d=Math.hypot(dx,m);d=cl(d,abs(l1-l2)+.02,l1+l2-.002);const t0=at2(dx,m),c1=Math.acos(cl((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),a1=t0+knee*c1,
  c2=Math.acos(cl((l1*l1+l2*l2-d*d)/(2*l1*l2),-1,1)),a2=a1-knee*(PI-c2);
 L.g1.rotation.set(-Math.asin(cl(dz/max(.1,m),-.9,.9)),0,a1-th);L.g2.rotation.z=a2-a1;L.g3.rotation.z=a3-a2;L.g4.rotation.z=-a3-tq}
/* when each leg's stride starts, as a share of it (near front, far front, near hind, far hind); how much of it the foot is down */
const GAITS={walk:{p:[.25,.75,0,.5],d:.64},gallop:{p:[.5,.6,0,.1],d:.36},pace:{p:[.02,.52,0,.5],d:.5}};
/* walking with no path given (measuring how far the legs reach): straight ahead */
const FG={s:0,S:1e9,v:0,run:1,at:null},FO={x:0,z:0,a:0};
const free=(t,run,q)=>{FG.s=50+t*(run?4:1.6)/q.s;FG.S=1e9;FG.run=run?1:0;FG.at=(s,x,z)=>{FO.x=x+s-FG.s;FO.z=z;FO.a=0;return FO};return FG};
const S0={};
function pose(R,st,t,ph){if(R.kind==="ants")return antPose(R,st,t+(ph||0));if(R.bird)return birdPose(R,st,t+(ph||0));
 t+=ph||0;const q=R.q,k=R.kind,hoofed=!!q.kneel;let G=R.G,fx=null;if(R.meas)G=st==="run"||st==="walk"?free(t,st==="run",q):null;
 // what the mood says: height, pitch, bend of the spine, neck, head, jaw, ears, tail
 let y=0,x=0,pt=0,fl=0,na=q.na,hp=q.hp,hy=sin(t*.7)*.22,hr=0,jw=0,er=sin(t*1.9)*.04,ta=q.ta,tw=sin(t*2.2)*.12,tb=.12,eyes=(t*.31+(R.sc*7)%1)%1>.965?"c":"o",br=0,jit=0;
 const F=[];for(let i=0;i<4;i++){const L=R.legs[i],f=L.f;F.push({x:L.h[0]+(f?q.ff:q.bf),z:0,y:0,a:f?q.fa:q.ba,t:0})}
 y+=sin(t*1.8)*.006;na+=sin(t*.9)*.04;
 if(k==="dog"){tw=sin(t*5)*.4;jw=.16+abs(sin(t*6))*.07}
 if(k==="fox"){tw=sin(t*1.6)*.25}if(k==="cat"){tb=-.35;tw=sin(t*1.4)*.2;ta+=sin(t*1.4)*.1}if(hoofed){jw=max(0,sin(t*5))*.12;er+=sin(t*7)*max(0,sin(t*.9)-.7)*1.2}
 if(G&&/^(run|walk|idle|stand|angry|scared|happy)$/.test(st)&&!G.tn){// on the move: feet on the floor along its real path
  const run=G.run,g=run?(q.pace?GAITS.pace:GAITS.gallop):GAITS.walk,lam=q.lam[run?1:0],s=G.s,S=G.S,w=min(1,max(0,min(s,S-s)/(lam*.45))),c=s/lam;
  for(let i=0;i<4;i++){const f=F[i],L=R.legs[i],u0=c+g.p[i],n=Math.floor(u0),u=u0-n,X=f.x,Z=L.s*L.h[2],sq=m=>cl((m+g.d/2-g.p[i])*lam,0,S),A=G.at(sq(n),X,Z),ax=A.x,az=A.z,reach=g.d*lam*.5;let rel;
   if(u<g.d){f.x=ax;f.z=az-Z;rel=cl((ax-X)/reach,-1.2,1.2);f.a+=.42*rel*(L.f?.8:1);if(rel<-.4){const h=ez((-rel-.4)/.7);f.t=h*.75;f.y=h*.03}}
   else{const v=(u-g.d)/(1-g.d),e=ez(v),B=G.at(sq(n+1),X,Z),far=min(1,abs(B.x-ax)/(lam*.3)+abs(B.z-az)/(lam*.3));f.x=mix(ax,B.x,e);f.z=mix(az,B.z,e)-Z;const h=sin(PI*Math.pow(v,.9))*far;f.y=q.lift*(run?1.35:.8)*h;f.a+=mix(-.42,.42,e)*far-(L.f?1.15:.7)*h;f.t=(1.1-.9*v)*h+.0}}
  if(run&&!q.pace){const a=2*PI*c;fl=q.flex*cos(a-2*PI*.9)*w;pt=(.1*sin(a-.5))*w;y+=(.055*cos(2*(a-2*PI*.9))-.05)*w;na+=(.16-fl*.5)*w;hp+=.05*w;ta=mix(ta,k==="cat"?.25:hoofed?q.ta:.12+fl*.6,w);tw=sin(a)*.12;tb=.05+fl*.4;er-=(.5+.35*sin(a+1))*w;jw=k==="dog"?.3:k==="fox"?.12:hoofed?.12:0;hy*=1-w;eyes="o";fx=w>.3?"dust":null}
  else{const a=2*PI*c;y+=(-.015+.018*cos(2*a))*w*(q.y>2?2:1);pt=.02*sin(2*a)*w;na+=.07*sin(2*a+.6)*w;hy*=1-w*.6;if(run&&q.pace){y-=.05*w;na+=.12*w;hr=.06*sin(a);er-=.3*w;jw=.18*w;fx=w>.3?"dust":null}}
  if(st==="angry"){br=1;jw=.35}}
 else{
  if(G&&G.tn){// turning on the spot: one foot after the other
   for(let i=0;i<4;i++){const f=F[i],L=R.legs[i],M=G.tn,Z=L.s*L.h[2],u=cl(G.u,0,1)*M;let r=Math.floor(u);if(r>=M)r=M-1;const v=cl((u-r-[0,.5,.25,.75][i]*.66)/.5,0,1),a=mix(mix(G.a0,G.a1,r/M),mix(G.a0,G.a1,(r+1)/M),ez(v)),X=f.x;f.x=X*cos(a)+Z*sin(a);f.z=-X*sin(a)+Z*cos(a)-Z;f.y=q.lift*.7*sin(PI*v);f.a-=.5*sin(PI*v)}}
  switch(st){
  case"run":{// nowhere to run: it bounces on its front feet
   const a=t*7,h=max(0,sin(a));pt=.05+h*.28;y+=.02+h*.05;for(let i=0;i<2;i++){F[i].y=h*.42;F[i].x+=h*.1;F[i].a-=h*1.1;F[i].t=h*.9}na-=h*.1;jw=k==="dog"||k==="fox"?.35:.15;tw=sin(t*14)*.5;er+=h*.4;hy=0;fx="dust";break}
  case"angry":if(k==="lion"){// it roars: the head goes back and the jaw drops, and it shakes its mane
    const b=ez(cl(sin(t*2.9)*1.7+.1,0,1));pt=-.05+b*.05;y-=.03;F[0].x+=.12;F[1].x+=.04;na=q.na+.28-b*.45;hp=q.hp+b*.3;hr=b*sin(t*31)*.05;hy=0;jw=.08+b*.85;ta=.55;tb=.1;tw=sin(t*4)*.35;er=-.5;br=1;fx=b>.35?"bark":null}
   else if(k==="dog"||k==="fox"||k==="cat"){// it barks: down in front, neck out, a jolt with every bark
    const b=k==="cat"?.5:Math.pow(max(0,sin(t*9)),.6);if(k==="cat"){y+=.05;fl=.34;pt=.02;na=q.na+.35;hp-=.05;ta=1.5;tb=0;tw=sin(t*24)*.05;jw=.42;er=-.7;F[0].x-=.08;F[1].x-=.08;F[2].x+=.1;F[3].x+=.1}else{pt=-.13+b*.05;y-=.05-b*.03;x=.05+b*.05;F[0].x+=.12;F[1].x+=.05;F[2].x-=.1;F[3].x-=.03;na=q.na+.1-b*.12;hp+=.05+b*.16;jw=.12+b*.6;ta=k==="dog"?1.15:.4;tw=sin(t*18)*.1;tb=0;er=-.35-b*.2}hy=0;br=1;fx=k==="cat"?null:"bark"}
   else{// a stamp of the hoof, the head low
    const b=(t*1.5)%1,h=b<.45?ez(b/.45):b<.6?1-(b-.45)/.15:0;pt=-.05;F[0].y=h*.24;F[0].x+=.1*h;F[0].a-=h*1.1;F[0].t=h*.6;na=q.na+.42;hp=q.hp-.35+(b>.55&&b<.75?.1:0);er=-.5;jw=.1;tw=sin(t*16)*.25;hy=0;br=1;fx="steam"}break;
  case"scared":pt=.03;y-=q.y*.12;x=-.06;F[0].x+=.08;F[1].x+=.03;F[2].x-=.0;na=q.na+.5;hp=q.hp+.12;er=-.8;ta=-1.35;tb=-.5;tw=0;jit=.012;jw=.08;hy=sin(t*3)*.15;eyes="o";fx=null;break;
  case"happy":{const h=abs(sin(t*6));if(k==="dog"||k==="fox"){tw=sin(t*16)*.75;ta=q.ta+.25;pt=.02+h*.03;F[0].y=max(0,sin(t*6))*.1;F[1].y=max(0,-sin(t*6))*.1;F[0].a-=F[0].y*3;F[1].a-=F[1].y*3;jw=.3;er+=h*.25;hp+=.12}else{tw=sin(t*9)*.35;hp+=.14;jw=.14;er+=h*.2;if(k==="cat"){eyes="c"}}hy=sin(t*2)*.2;break}
  case"eat":{const b=max(0,sin(t*8));pt=q.eat[0];na=q.eat[1]-pt*0;hp=-.95-(hoofed?.2:0)+b*.05;jw=b*.4;hy=0;F[0].x+=.1;F[1].x+=.06;er+=b*.1;tw=sin(t*4)*.3;y-=.02;eyes="o";break}
  case"sit":if(!hoofed){// haunches down, chest up
    pt=.72;const hb=q.B[2]*.5+q.ph+.11,cy=cos(pt),sy=sin(pt);y=hb+.1-(q.y+sy*q.b[0]+cy*q.b[1]);x=.08;for(let i=0;i<2;i++){F[i].x=cos(pt)*q.f[0]-sin(pt)*q.f[1]+x-.02;F[i].a=.06}for(let i=2;i<4;i++){F[i].x=cos(pt)*q.b[0]+x+.36;F[i].a=1.36;F[i].z=R.legs[i].s*.06}na=q.na-.62+pt*.0;hp=q.hp;ta=-.62;tb=.1;tw=k==="dog"?sin(t*11)*.5:sin(t*2)*.2;if(k==="dog")jw=.24}
   else R._k=1;break;
  case"sleep":R._k=1;eyes="c";fx="zzz";break;
  case"walk":case"idle":default:break}
  if(st==="sleep"||st==="sit"&&hoofed){// down on its belly, the legs folded under, the head up (sitting) or on the ground (asleep)
   const lie=st==="sleep",bl=q.bl||(k==="camel"?.5:k==="sheep"?.36:.2),by=bl+.03;y=by+sin(t*1.7)*(lie?.012:.006)-q.y;pt=0;
   for(let i=0;i<4;i++){const L=R.legs[i],f=F[i],h=L.h;if(hoofed){if(i<2){f.x=h[0]+q.F[0]*.72-q.F[1]*.5;f.a=-1.5;f.t=-1.3;f.y=.02}else{f.x=h[0]+q.B[0]*.1+.1;f.a=1.5;f.y=.02}}else if(i<2){f.x=h[0]+.52;f.a=1.42;f.y=.0}else{f.x=h[0]+.34;f.a=1.42;f.y=.0;f.z=L.s*.05}}
   R._lie=1;na=lie?(k==="camel"?1.62:1.55):q.na;if(lie){hp=-.02;hy=0;const need=.13+(k==="camel"?.06:.0),hb=by+q.nk[1];na=Math.acos(cl((need+.05-hb)/q.nl,-1,1));er=0;jw=0}ta=lie?-.5:q.ta;tb=0;tw=sin(t*1.2)*.08}
 }
 if(R.meas&&st==="idle")hy=0;
 const thF=pt-fl,thB=pt+fl,Y=q.y+y,jx=jit?sin(t*47)*jit:0;R.body.position.set(x+jx,Y,0);R.fr.rotation.z=thF;R.bk.rotation.z=thB;
 for(let i=0;i<4;i++){const L=R.legs[i],f=F[i];legTo(R,L,f.x,max(f.y,0),f.z,f.a,f.t,L.f?thF:thB,x+jx,Y,L.f?-1:1)}
 const nz=-na;R.neck.rotation.z=nz-thF*(st==="sit"&&!hoofed?1:.55)+0;const base=thF+R.neck.rotation.z;R.head.rotation.set(hr,hy,hp-base+(R.head.userData.z||0));
 R.jaw.rotation.z=-jw;R.eo.visible=eyes!=="c";R.ec.visible=eyes==="c";R.bw.visible=!!br;
 R.ears.forEach((e,i)=>{const s=i?-1:1;if(k==="fox"||k==="cat")e.rotation.set(s*(.12-er*.5),0,er*.9);else if(k==="camel")e.rotation.set(0,-s*er*.6,0);else e.rotation.set(s*(-.16-abs(er)*.35),0,-(hp)*.6+er*.9)});
 R.tail.forEach((g,i)=>{const lag=i*.55;g.rotation.set(0,(k==="dog"?sin(t*(st==="happy"?16:st==="sit"?11:st==="idle"?5:2.2)-lag)*(abs(tw)>.001?1:0)*(st==="happy"?.55:st==="sit"?.4:st==="idle"?.3:.1):tw*(1+i*.4)),i?tb*1.6:-ta-(st==="sit"&&!hoofed?-thB*0:0))});
 return fx}
/* ====================== birds ====================== */
const BD={falcon:{s:.78,c:0x7a5233,b:0xf6e3bd,bk:0x3b3a48,lg:0xf0b41e,y:1.02,lh:.42},chicken:{s:.72,c:0xfbf6ea,b:0xffffff,bk:0xf5a01e,lg:0xf0a01e,y:.92,lh:.42},parrot:{s:.98,c:0xe0302a,b:0xe0302a,bk:0xf6ecd2,lg:0x6b6572,y:.98,lh:.36},bird:{s:.46,c:0x8d97b2,b:0xc3cad9,bk:0x4a4656,lg:0xe0605a,y:.84,lh:.36}};
function bird(k,opt){const q=BD[k]||BD.bird,c=opt&&opt.c?hex(opt.c):q.c,dk=shade(c,-.28),root=grp(),body=grp(root),R={root,body,kind:k,q,bird:1,legs:[],G:null},hen=k==="chicken",par=k==="parrot",fal=k==="falcon"||par;
 const core=part(body,"core",B=>{sk(B,hen?[[-.42,.2,.12,.13],[-.24,.08,.27,.26],[.06,-.02,.36,.33],[.34,.08,.3,.27],[.48,.24,.2,.19]]:fal?[[-.46,-.12,.12,.13],[-.24,-.02,.22,.23],[.04,.04,.29,.28],[.3,.14,.27,.26],[.42,.26,.2,.19]]:[[-.46,-.04,.1,.12],[-.24,.0,.21,.21],[.06,.0,.28,.26],[.32,.1,.25,.23],[.44,.22,.17,.16]],16,(x,y,z)=>!hen&&(x-y*.6>.22||y<-.16)?q.b:c,"",{sub:4});
   if(fal&&!par)for(let i=0;i<18;i++){const a=-1+((i*7)%9)/4,y=-.12+(i%6)*.085;B.cp(.013,.05,0x6a4326,[.3+cos(a)*.24-abs(y-.1)*.22,y+.06,sin(a)*.24],[0,0,.35])}
   if(hen)for(let i=0;i<10;i++){const a=i*2.4;B.lf(.15,.13,.3,i%2?0xffffff:0xf1e9d6,[.38+cos(a)*.1,-.02+(i%4)*.07,sin(a)*.17],[0,-a,-1.2])}});
 // tail feathers (a parrot's: long ones, blue under red)
 R.tl=part(body,"tail",B=>{if(par){[[-.1,.62,0x2f6fe0],[.1,.62,0x2f6fe0],[-.05,.86,0x2f6fe0],[.05,.86,0x2f6fe0],[-.06,.7,0xe0302a],[.06,.7,0xe0302a],[0,1.0,0xe0302a]].forEach((f,i)=>B.lf(f[1],.13,.05,f[2],[.04,i*.012,f[0]*.6],[0,PI+f[0]*1.1,-.1]));B.lf(.3,.2,.05,0xffc928,[.08,.05,0],[0,PI,-.1])}else if(hen){[[1.9,.5,0],[2.15,.46,.1],[2.15,.46,-.1],[2.45,.4,.05],[2.45,.4,-.05],[2.75,.34,.1],[2.75,.34,-.1]].forEach((f,i)=>B.lf(f[1],.17,-.5,i%2?0xffffff:0xe6ddc8,[0,0,f[2]],[f[2]*2,0,f[0]]))}else for(let i=-2;i<=2;i++){B.lf(fal?.52:.42,.13,.05,abs(i)%2?dk:c,[.04,0,i*.035],[0,PI+i*.16,-.1]);const L=fal?.52:.42,Y=d=>-.1*d-.05*d*d/L+.012;if(fal)[.2,.32,.44].forEach(d=>B.bx(.035,.014,.1,0x3a2517,[.04-d,Y(d),i*.035+d*i*.16],[0,i*.16,.1]));else B.bx(.08,.016,.1,0x33364a,[-.3,Y(.34),i*.035+.34*i*.16],[0,i*.16,.1])}},hen?[-.38,.2,0]:fal?[-.42,-.1,0]:[-.42,-.02,0]);
 const nk=part(body,"nk",B=>sk(B,hen?[[0,-.08,.19,.18],[0,.12,.14,.135],[0,.28,.115,.115]]:fal?[[0,-.08,.2,.19],[0,.06,.17,.165],[0,.16,.15,.15]]:[[0,-.08,.165,.155],[0,.1,.13,.125],[0,.22,.105,.1]],13,(x,y)=>fal?(x>.04?q.b:c):hen?c:y>.0?(x>.02?0x2f9a6a:0x7a4aa8):c,"",{sub:3}),hen?[.44,.26,0]:fal?[.36,.28,0]:[.4,.24,0]);R.neck=nk;
 const hd=part(nk,"hd",B=>{if(hen){B.sp(.145,c,[.0,.04,0],[1.05,1,.95]);B.cn(.062,.17,0xf5a01e,[.19,.03,0],[0,0,-PI/2],"s",8);[[-.1,.2,.055],[-.02,.235,.07],[.07,.2,.055]].forEach(f=>B.sp(f[2],0xe0252b,[f[0],f[1]-.02,0],[.9,1.2,.45],"s"));B.bx(.22,.07,.05,0xe0252b,[-.01,.15,0],null,"s");two(s=>B.sp(.045,0xe0252b,[.13,-.1,s*.035],[.7,1.35,.7],"s"))}
   else if(par){B.sp(.215,c,[0,.06,0],[1.02,.98,.92]);two(s=>{B.sp(.135,0xfff8ec,[.085,.045,s*.098],[.95,1,.72]);for(let i=0;i<3;i++)B.bx(.09,.012,.012,0xd8635a,[.1,.0-i*.035,s*(.193-i*.006)],[0,-s*.3,-.1])});
     // the big hooked beak: pale above, black below
     sk(B,[[.14,.07,.1,.085],[.24,.075,.085,.07],[.325,.03,.055,.045],[.355,-.055,.03,.026],[.34,-.12,.01,.01]],10,q.bk,"s",{sub:3});B.sp(.02,INK,[.2,.135,.045],null,"s");B.sp(.02,INK,[.2,.135,-.045],null,"s");[[-.06,.27,.35],[-.0,.285,.1],[-.12,.24,.6]].forEach(f=>B.lf(.16,.08,.03,0xc4221e,[f[0],f[1]-.03,0],[0,PI,-f[2]-.3]))}
   else if(fal){B.sp(.185,c,[.0,.05,0],[1.05,.95,.95]);sk(B,[[.12,.05,.075,.07],[.2,.045,.058,.05],[.26,.0,.035,.03],[.265,-.055,.012,.012]],9,q.bk,"s",{sub:3});B.sp(.06,0xf0b41e,[.14,.07,0],[.8,.7,1.05],"s");two(s=>{B.cp(.022,.1,0x3a2517,[.09,-.05,s*.15],[0,0,.25]);B.sp(.09,q.b,[.05,-.06,s*.1],[1,.8,.7]);B.cp(.02,.12,q.b,[.02,.15,s*.13],[0,0,PI/2-.1])})}
   else{B.sp(.125,0x7e88a5,[.0,.04,0],[1.05,1,.95]);B.cn(.032,.15,q.bk,[.17,.01,0],[0,0,-PI/2-.12],"s",7);B.sp(.034,0xffffff,[.11,.045,0],[1,.8,1.2])}},[0,hen?.32:fal?.18:.26,0]);hd.rotation.order="ZYX";R.head=hd;
 const E=hen?[.055,.06,.105,.044,0xf08a1e]:par?[.115,.085,.16,.05,0xffb21e]:fal?[.075,.08,.13,.05,0x3a2210]:[.045,.05,.09,.03,0xf07a1e];R.eo=part(hd,"eo",B=>two(s=>eye(B,E[0],E[1],E[2],E[3],s,E[4])));R.ec=part(hd,"ec",B=>two(s=>lash(B,E[0],E[1],E[2],E[3]*1.05,s)));R.ec.visible=false;R.bw=part(hd,"bw",B=>two(s=>brow(B,E[0],E[1],E[2],E[3],s)));R.bw.visible=false;
 R.jaw=part(hd,"jw",B=>{if(hen){B.cn(.045,.11,0xd9831a,[.055,0,0],[0,0,-PI/2],"s",7)}else if(par)sk(B,[[-.02,-.02,.04,.055],[.06,-.03,.036,.045],[.12,-.015,.012,.02]],8,INK,"s",{sub:2});else if(fal)sk(B,[[0,0,.03,.035],[.06,-.01,.02,.022],[.09,-.01,.008,.008]],7,shade(q.bk,.2),"s",{sub:2});else B.cn(.022,.1,shade(q.bk,.15),[.05,0,0],[0,0,-PI/2],"s",6)},hen?[.12,-.005,0]:fal?[.13,-.005,0]:[.11,-.015,0]);
 // wings: folded along the side, or spread in two pieces that beat
 const wc=(i)=>par?[0x2f6fe0,0x2f6fe0,0x2f6fe0,0x33b06a,0xffc928,0xffc928][i%6]:fal?(i%2?0x5f3d24:c):hen?(i%2?0xf1e9d6:0xffffff):i%2?0xb9c1d3:c;
 R.fold=[1,-1].map(s=>part(body,"wf"+s,B=>{B.add(skin([[.2,.02,.12,.035],[.02,0,.17,.05],[-.22,-.04,.13,.04],[-.46,-.1,.05,.02]],11,{sub:3}),par?c:fal?0x6a4528:hen?0xf4ecd9:c,null,null,null,"");if(par){B.sp(.13,0xffc928,[-.08,.0,s*.055],[1.5,.95,.3]);B.sp(.13,0x2f6fe0,[-.3,-.03,s*.05],[1.7,.9,.3])}for(let i=0;i<5;i++)B.lf((par?.46:.34)-i*.03,par?.15:.1,.05,par?wc(i):i%2?dk:wc(i),[-.02-i*.03-(par?.12:0),-.1+i*.045,s*(par?.06:.035)],[s*.25,PI,.16+i*.05]);if(k==="bird")[-.1,-.24].forEach(x=>B.bx(.05,.2,.02,0x33364a,[x,-.03,s*.05],[0,0,.25]))},[hen?.12:.14,hen?.08:.1,s*(hen?.29:fal?.25:.23)],[s*.12,0,0]));
 R.wings=[1,-1].map(s=>{const a=grp(body);a.position.set(.12,.2,s*.2);const b=part(a,"wa"+s,B=>{sk(B,[[.0,0,.03,.15,s*.02],[.02,.0,.028,.17,s*.3]],8,c,"",{sub:1,a:0,b:0});B.add(H.GEO.sph(1,12,8),c,[.03,0,s*.26],null,[.17,.045,.28],"");for(let i=0;i<5;i++)B.lf(.42,.13,.08,wc(i),[-.02,-.005,s*(.06+i*.1)],[0,PI-s*.1,0])}),d=part(b,"wb"+s,B=>{B.add(H.GEO.sph(1,12,8),c,[.03,0,s*.2],null,[.13,.035,.26],"");for(let i=0;i<6;i++)B.lf(.44+i*.03,.12,.06,i>3&&!par?dk:wc(par?0:i),[-.02+i*.012,0,s*(.06+i*.075)],[0,PI-s*(.15+i*.2),0])},[0,0,s*.5]);a.visible=false;return{a,b,d,s}});
 [1,-1].forEach(s=>{const h=[.02,hen?-.24:-.16,s*.13],g1=part(body,"l0",B=>{B.sp(.13,hen?c:fal?q.b:c,[0,-.05,0],[.95,1.15,.8]);B.cy(.03,.026,.2,q.lg,[0,-.14,0],null,"",7)},h),g2=part(g1,"l1",B=>{B.cy(.026,.024,q.lh*.62,q.lg,[0,-q.lh*.31,0],null,"",7);if(fal&&!par){B.to(.036,.014,0x8a2a2a,[0,-.1,0],[PI/2,0,0],0);B.cp(.012,.16,0x8a2a2a,[-.05,-.16,0],[0,0,-.3])}},[0,-.2,0]),g3=part(g2,"l2",B=>{[-.55,0,.55].forEach(a=>{B.cp(.022,.13,q.lg,[cos(a)*.08,.018,sin(a)*.08],[0,-a,PI/2]);B.cn(.016,.05,INK,[cos(a)*.18,.014,sin(a)*.18],[0,-a,-PI/2],"s",5)});B.cp(.02,.06,q.lg,[-.06,.018,0],[0,0,PI/2])},[0,-q.lh*.62,0]);R.legs.push({g1,g2,g3,s,h})});
 const sc=q.s*(opt&&opt.s||1);root.scale.setScalar(sc);R.sc=sc;R.muz=[.25,0,0];R.h=(q.y+(hen?.85:.8))*sc;R.top=(q.y+.3)*sc;R.w=1.4*sc;birdPose(R,"idle",0);return R}
function birdPose(R,st,t){const q=R.q,k=R.kind,hen=k==="chicken",G=R.meas?null:R.G,move=(R.meas&&(st==="run"||st==="walk"))||(G&&!G.tn);let fly=st==="fly"||(st==="run"&&!hen),fx=null,y=0,pt=0,nz=0,hp=0,hy=sin(t*.9)*.35,jw=0,flap=fly?1:0,eyes=(t*.37)%1>.965?"c":"o",br=0,nx=0,lg=[[0,0,0],[0,0,0]];
 const stp=(t*3.2)%1;
 if(st==="angry"){flap=1;br=1;jw=.3+abs(sin(t*13))*.4;pt=.12;y=hen?abs(sin(t*9))*.12:abs(sin(t*9))*.06;fx="dust";hy=0}
 else if(st==="scared"){pt=-.1;y=-.08;hy=sin(t*8)*.4;nz=-.2}
 else if(st==="happy"){y=abs(sin(t*8))*.12;hp=.2;jw=.2}
 else if(st==="eat"){const u=(t*2.2)%1,d=u<.3?ez(u/.3):u<.5?1:1-ez((u-.5)/.5);pt=-.5*d;nz=-1.25*d;hp=.1*d;hy=0;jw=d>.9?.3:0}
 else if(st==="sleep"||st==="sit"){y=-(q.lh*.62+.12);if(st==="sleep"){eyes="c";fx="zzz";nz=-.35;hp=-.35;hy=0}}
 else{const h=sin(t*1.1);hy=(Math.round(sin(t*.8)*2)/2)*.6;hp=h*.06}
 if(move&&!fly){const lam=hen&&st==="run"?.95:.6,s=R.meas?t*2:G.s,S=R.meas?1e9:G.S,w=min(1,max(0,min(s,S-s)/.3)),c=s/lam,a=2*PI*c;for(let i=0;i<2;i++){const u0=c+i*.5,n=Math.floor(u0),u=u0-n,d=.55,sq=m=>cl((m+d/2-i*.5)*lam,0,S),rel=m=>R.meas?(m+d/2-i*.5)*lam-s:G.at(sq(m),0,0).x;if(u<d)lg[i]=[rel(n),0,0];else{const v=(u-d)/(1-d);lg[i]=[mix(rel(n),rel(n+1),ez(v)),.16*sin(PI*v)*w,sin(PI*v)*.9*w]}}y+=(.02*cos(2*a)-.03)*w;pt=(hen&&st==="run"?-.18:-.03)*w;
   // the head stays where it is in the air while the body walks on under it, then shoots forward
   const u=(c*2)%1;nx=(u<.6?.09-u/.6*.18:-.09+(u-.6)/.4*.18)*w;hy*=1-w;if(hen&&st==="run"){flap=.6;fx="dust"}}
 let wy=0,ro=0;if(fly){y+=1.35+sin(t*2.6)*.16;pt=.06+sin(t*2.6+.6)*.05;hy*=.4;wy=1;for(let i=0;i<2;i++)lg[i]=[-.2,0,1.2]}
 const Y=q.y+y;R.body.position.set(0,Y,0);R.body.rotation.z=pt;const sp=flap>0;R.fold.forEach(f=>f.visible=!sp);
 const bt=t*(fly?11:24);R.wings.forEach(w=>{w.a.visible=sp;if(!sp)return;const u=sin(bt),v=sin(bt-1.1),k2=fly?1:.7;w.a.rotation.set(-w.s*(.18+u*.72*k2),0,0);w.d.rotation.set(-w.s*(v*.6*k2-.05),0,0)});
 R.neck.rotation.z=(hen?-.25:-.5)+nz-nx*2.2-pt*.6+(fly?-.35:0);R.neck.position.x=(hen?.44:k==="falcon"||k==="parrot"?.36:.4)+nx;R.head.rotation.set(0,hy,-(R.neck.rotation.z+pt)+hp);R.jaw.rotation.z=-jw;R.eo.visible=eyes!=="c";R.ec.visible=eyes==="c";R.bw.visible=!!br;
 R.tl.rotation.z=(fly?-.05:hen?sin(t*2)*.04:(k==="parrot"?.62:.1)+sin(t*2.3)*.04)-(st==="angry"?.3:0);
 R.legs.forEach((L,i)=>{const [fx0,fy,cu]=lg[i],hx=cos(pt)*L.h[0]-sin(pt)*L.h[1],hyy=Y+sin(pt)*L.h[0]+cos(pt)*L.h[1];if(fly){L.g1.rotation.set(0,0,-1.0-pt);L.g2.rotation.z=-.35;L.g3.rotation.z=-.9;return}
  const a=.2,b=q.lh*.62,dx=fx0+.04-hx,dy=min(-.03,fy-hyy),d=cl(Math.hypot(dx,dy),abs(a-b)+.01,a+b-.001),t0=at2(dx,-dy),c1=Math.acos(cl((a*a+d*d-b*b)/(2*a*d),-1,1)),c2=Math.acos(cl((a*a+b*b-d*d)/(2*a*b),-1,1)),a1=t0-c1*-1,a2=a1-(PI-c2);L.g1.rotation.set(0,0,a1-pt);L.g2.rotation.z=a2-a1;L.g3.rotation.z=-a2-cu});
 return fx}
/* ====================== a line of ants ======================  (each is one mesh, two drawings of its legs in turn, by how far it has walked) */
function ants(){const root=grp(),R={root,kind:"ants",list:[],G:null};const N=14,leg=(B,s,k)=>[-.06,.02,.1].forEach((x,i)=>{const f=((i+(s>0?0:1)+k)%2?1:-1)*.05;B.tu([[x,.1,s*.03],[x+f*.5,.17,s*.12],[x+f,.01,s*.2]],.014,INK,null,null,"",6,4)});
 for(let i=0;i<N;i++){const a=grp(root),fr=[0,1].map(k=>part(a,"ant"+k+(i%3),B=>{B.sp(.085,0x3a1f14,[-.17,.13,0],[1.35,1,1],"s");B.sp(.05,0x4a2818,[.02,.11,0],[1.3,1,1],"s");B.sp(.07,0x3a1f14,[.16,.13,0],[1.05,1,1.1],"s");two(s=>{leg(B,s,k);B.tu([[.2,.16,s*.03],[.27,.24,s*.06],[.35,.22,s*.08]],.009,INK,null,null,"",6,4);B.sp(.018,0xffffff,[.2,.155,s*.05],null,"e")});if(i%3===0){B.rb(.12,.1,.12,.02,0xfffaf0,[.1,.27,0],[.2,.4,.1],"s")}else if(i%3===1){B.lu(5,.25,0xd8a050,[.08,.27,0],[.09,.07,.08])}}));fr[1].visible=false;R.list.push({a,fr})}
 R.h=.3;R.top=.2;R.w=3;antPose(R,"idle",0);return R}
function antPose(R,st,t){const N=R.list.length,sp=st==="run"?.95:st==="scared"||st==="angry"?1.5:st==="sleep"?.12:.45,P=u=>{const x=-1.62+u*3.24;return[x,sin(u*7.5)*.34*sin(PI*u)+.05]};R.list.forEach((n,i)=>{const d=t*sp,u=((d/3.24+i/N)%1+1)%1,p=P(u),q=P(min(1,u+.01));n.a.position.set(p[0],0,p[1]+(st==="scared"?sin(t*9+i*2)*.12:0));n.a.rotation.y=-at2(q[1]-p[1],q[0]-p[0]);const e=min(1,u/.05,(1-u)/.05);n.a.scale.setScalar(max(.02,e));const k=Math.floor(d*9+i)%2;n.fr[0].visible=!k;n.fr[1].visible=!!k});return null}
const make=(k,o)=>kind("ani:"+k,(h,o2)=>k==="ants"?ants():BD[k]?bird(k,o2):quad(k,o2))(H,o||{});
const api={make,pose,skin,SP,BD,free};MD3.animals(api);return api})();
if(typeof module!=="undefined")module.exports=ANI;
