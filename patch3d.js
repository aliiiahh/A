"use strict";
/* ===== PATCH3D: what the hero leaves on things: rope round them, tape on them, a cloth over them =====
   Nothing here is a ready-made ring or lid. Each is laid on the REAL shape of the thing as it stands at that moment (its own triangles):
   · rope   the thing is cut by a level plane, a loop is stretched round the cut, and a twisted rope runs along it: three turns and a knot;
   · tape   the thing is looked at from the hero's side and strips are laid on what is there, taut over every hollow; round something thin
            (a pipe, a nail) the tape is wound instead;
   · cover  a cloth comes down on it from above: it rests on the high points, sags between them and hangs down the sides in folds.
   Each is made in the world and then fastened to the thing itself, so it goes wherever the thing goes (a rocking ladder, a car pulled out
   of the sand). Loaded after people3d.js and the kinds. */
const PATCH=(()=>{
const{Bake,lc,mixC,cl,mix,omat}=BK3,PI=Math.PI,{sin,cos,abs,hypot,max,min}=Math;let T=null;
/* the thing's own triangles as they are now, in the world (nine numbers each); of a person: the trunk, and the clothes on it */
function tris(A){T=MD3.T;const I=A.I,v=new T.Vector3(),L=[];I.g.updateMatrixWorld(true);
 const one=o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;for(let q=o;q&&q!==I.g;q=q.parent)if(q.visible===false)return;
  const P=o.geometry.attributes.position,X=o.geometry.index,n=X?X.count:P.count,W=new Float32Array(P.count*3),t=new Float32Array(n*3);
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W[i*3]=v.x;W[i*3+1]=v.y;W[i*3+2]=v.z}
  for(let i=0;i<n;i++){const k=(X?X.getX(i):i)*3;t[i*3]=W[k];t[i*3+1]=W[k+1];t[i*3+2]=W[k+2]}L.push(t)};
 if(A.per){I.R.spine.children.forEach(one);I.R.cl.forEach(c=>one(c.m))}else I.model.traverse(o=>{if(!o.userData.nb)one(o)});
 // (what he already put on it counts too: a rope goes round the blanket, a blanket lies over the rope)
 for(const g of A.pt||[])g.traverse(one);return L}
/* the box of it all in the world */
function bounds(L){const b=[1e9,-1e9,1e9,-1e9,1e9,-1e9];for(const t of L)for(let i=0;i<t.length;i+=3)for(let k=0;k<3;k++){const q=t[i+k];if(q<b[k*2])b[k*2]=q;if(q>b[k*2+1])b[k*2+1]=q}return b}
/* where a plane cuts it, as points [x,z] (level at height y; or rising kx a metre toward +x from cx) */
function cut(L,y,kx,cx){const o=[];kx=kx||0;cx=cx||0;for(const t of L)for(let i=0;i<t.length;i+=9){const f=[0,3,6].map(k=>t[i+k+1]-y-kx*(t[i+k]-cx));if(f[0]>0===f[1]>0&&f[1]>0===f[2]>0)continue;
  for(let k=0;k<3;k++){const p=k*3,q=(k+1)%3*3,a=f[k],b=f[(k+1)%3];if(a>0===b>0)continue;const u=a/(a-b);o.push([t[i+p]+(t[i+q]-t[i+p])*u,t[i+p+2]+(t[i+q+2]-t[i+p+2])*u])}}return o}
/* a loop stretched round points */
function hull(P){if(P.length<3)return null;P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=Q=>{const h=[];for(const p of Q){while(h.length>1&&cr(h[h.length-2],h[h.length-1],p)<=1e-9)h.pop();h.push(p)}h.pop();return h};
 const h=half(P).concat(half(P.reverse()));return h.length>2?h:null}
/* the thing itself where it is cut: a thin rod standing off it (an aerial, a snorkel) is left out, equal pieces (four legs) all count */
function main(P){const n=P.length;if(n<12)return P;const f=new Int32Array(n).map((_,i)=>i),up=i=>{while(f[i]!==i)i=f[i]=f[f[i]];return i},join=(a,b)=>{a=up(a);b=up(b);if(a!==b)f[b]=a},G=new Map(),q=.13;
 for(let i=0;i+1<n;i+=2)join(i,i+1);
 for(let i=0;i<n;i++){const x=Math.floor(P[i][0]/q),z=Math.floor(P[i][1]/q);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const j=G.get((x+a)*4096+z+b);if(j!=null)join(j,i)}if(!G.has(x*4096+z))G.set(x*4096+z,i)}
 const B=new Map();for(let i=0;i<n;i++){const r=up(i),b=B.get(r),p=P[i];if(!b)B.set(r,[p[0],p[0],p[1],p[1]]);else{b[0]=min(b[0],p[0]);b[1]=max(b[1],p[0]);b[2]=min(b[2],p[1]);b[3]=max(b[3],p[1])}}
 if(B.size<2)return P;let m=0;const z=b=>hypot(b[1]-b[0],b[3]-b[2]);for(const b of B.values())m=max(m,z(b));return P.filter((p,i)=>z(B.get(up(i)))>m*.3)}
const ring=(L,y,kx,cx)=>hull(main(cut(L,y,kx,cx)));
/* the loop let out by r, its corners rounded */
function round(h,r){const n=h.length,o=[];for(let i=0;i<n;i++){const a=h[(i+n-1)%n],b=h[i],c=h[(i+1)%n],A=Math.atan2(a[0]-b[0],b[1]-a[1]);let d=Math.atan2(b[0]-c[0],c[1]-b[1])-A;while(d<0)d+=PI*2;while(d>=PI*2)d-=PI*2;const m=max(1,Math.ceil(d/.45));for(let k=0;k<=m;k++)o.push([b[0]+cos(A+d*k/m)*r,b[1]+sin(A+d*k/m)*r])}return o}
const girth=h=>{let l=0;for(let i=0;i<h.length;i++){const a=h[i],b=h[(i+1)%h.length];l+=hypot(a[0]-b[0],a[1]-b[1])}return l};
/* points along a closed loop, ds apart */
function along(h,ds){const l=girth(h),n=max(12,Math.round(l/ds)),o=[];let i=0,s=0,a=h[0],b=h[1%h.length],e=hypot(a[0]-b[0],a[1]-b[1]);
 for(let k=0;k<n;k++){const q=l*k/n;while(s+e<q&&i<h.length*2){s+=e;i++;a=h[i%h.length];b=h[(i+1)%h.length];e=hypot(a[0]-b[0],a[1]-b[1])}const u=e?(q-s)/e:0;o.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u])}return o}
/* how far the loop is from c in the direction a */
function reach(h,c,a){const x=cos(a),z=sin(a);let r=1e9;for(let i=0;i<h.length;i++){const p=h[i],q=h[(i+1)%h.length],nx=q[1]-p[1],nz=p[0]-q[0],d=x*nx+z*nz;if(d>1e-6)r=min(r,((p[0]-c[0])*nx+(p[1]-c[1])*nz)/d)}return r>1e8?0:max(0,r)}
const mid=h=>{let x=0,z=0;h.forEach(p=>{x+=p[0];z+=p[1]});return[x/h.length,z/h.length]};
function geo(P,C,X,N){const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(P,3));g.setAttribute("color",new T.Float32BufferAttribute(C,3));g.setIndex(X);if(N)g.setAttribute("normal",new T.Float32BufferAttribute(N,3));else g.computeVertexNormals();return g}
/* a rope of two strands twisted together, along lines of points (closed, or with two ends) */
function rope(lines,q,c1,c2){const P=[],N=[],C=[],X=[],m=8,a1=lc(c1),a2=lc(c2),dk=lc(mixC(c1,0x20140c,.45));
 lines.forEach(({p:L,open,q:qq})=>{const n=L.length,o=P.length/3,r0=qq||q;let s=0;for(let i=0;i<n;i++){const a=L[open?max(0,i-1):(i+n-1)%n],b=L[i],c=L[open?min(n-1,i+1):(i+1)%n];let tx=c[0]-a[0],ty=c[1]-a[1],tz=c[2]-a[2];const l=hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;if(i)s+=hypot(b[0]-L[i-1][0],b[1]-L[i-1][1],b[2]-L[i-1][2]);
   let ux=tz,uy=0,uz=-tx,ul=hypot(ux,uz);if(ul<.05){ux=1;uz=0;ul=1}ux/=ul;uz/=ul;const vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux;
   for(let j=0;j<m;j++){const f=j/m*PI*2,w=sin(f*2-s*38),r=r0*(1+.16*w),cx=cos(f),sx=sin(f),nx=ux*cx+vx*sx,ny=uy*cx+vy*sx,nz=uz*cx+vz*sx,k=abs(w)<.3?dk:w>0?a1:a2;P.push(b[0]+nx*r,b[1]+ny*r,b[2]+nz*r);N.push(nx,ny,nz);C.push(k[0],k[1],k[2])}
   if(i<n-1||!open)for(let j=0;j<m;j++){const A=o+i*m+j,B=o+i*m+(j+1)%m,D=o+(i+1)%n*m+j,E=o+(i+1)%n*m+(j+1)%m;X.push(A,B,D,B,E,D)}}
  if(open)for(const e of[0,n-1])for(let j=1;j<m-1;j++)X.push(o+e*m,o+e*m+j,o+e*m+j+1)});return geo(P,C,X,N)}
const mesh=(g,v,own)=>{const m=new T.Mesh(g,omat(v));m.castShadow=m.receiveShadow=true;m.userData.nb=1;own.push(g);return m};
/* the heights worth a turn of rope: where he touched it if it can be, else the nearest place it can */
function level(L,b,y){const lo=b[2],hi=b[3],H=hi-lo;for(const k of[0,.04,-.04,.1,-.1,.18,-.18,.28,-.28,.4,-.4]){const q=y+k*max(H,.5);if(q<lo+min(.12,H*.3)||q>hi-min(.12,H*.25))continue;const h=ring(L,q);if(h&&girth(h)>.12)return q}return null}
/* ---------- rope ---------- */
function tie(A,y,side,col,own){const L=tris(A),b=bounds(L),g=new T.Group(),H=b[3]-b[2],q=cl(H*.028,.036,.062),c2=mixC(col,0xfff2d0,.34);
 // (a car is roped round its body, from bumper to bumper, not round its roof)
 if(A.fam==="vehicle"&&H>1.2)y=b[2]+H*.5;let y0=level(L,b,y);const lines=[];let knot=null;
 if(y0==null){// something flat: the rope lies on it in a coil
  const cx=(b[0]+b[1])/2,cz=(b[4]+b[5])/2,R=cl(min(b[1]-b[0],b[5]-b[4])*.36,.2,.5),p=[];for(let i=0;i<=70;i++){const a=i/70*PI*6,r=R*(1-i/70*.62);p.push([cx+cos(a)*r,b[3]+q,cz+sin(a)*r*.8])}lines.push({p,open:1})}
 else{const st=q*2.15,room=min(y0-b[2],b[3]-y0),n=room>st*1.4?3:1;for(let k=0;k<n;k++){const yy=y0+(k-(n-1)/2)*st;let h=ring(L,yy);if(!h||girth(h)<.12)h=ring(L,y0);const r=round(h,q*.92),pts=along(r,.055),c=mid(h);
   lines.push({p:pts.map(p=>[p[0],yy+q*.55*sin(Math.atan2(p[1]-c[1],p[0]-c[0])+k*2.1),p[1]])});
   if(k===(n>>1)){let bd=-1e9;pts.forEach(p=>{const d=(p[0]-c[0])*side[0]+(p[1]-c[1])*side[2];if(d>bd){bd=d;knot=[p[0],yy,p[1]]}})}}
  // the knot, on the side we see: a lump, two loops and two ends hanging down
  const K=knot,s=[side[0],0,side[2]],u=[side[2],0,-side[0]],at=(a,up,o)=>[K[0]+u[0]*a+s[0]*o,max(b[2]+.04,K[1]+up),K[2]+u[2]*a+s[2]*o],z=q/.05;
  for(const e of[1,-1]){const lp=[];for(let i=0;i<=16;i++){const a=i/16*PI*2,r=sin(a/2);lp.push(at(e*(.03+.17*r*r)*z,(.075*sin(a)-.05*r)*z,(.05+.05*r)*z))}lines.push({p:lp,open:1,q:q*.72});
   const tl=[];for(let i=0;i<=9;i++){const a=i/9;tl.push(at(e*(.02+.1*sin(a*2.2))*z,-(.02+.34*a)*z,(.06+.035*sin(a*PI))*z))}lines.push({p:tl,open:1,q:q*.72})}
  const B=new Bake();B.sp(q*1.5,mixC(col,0x20140c,.12),at(0,0,q*1.1),[1.15,.95,.9]);for(const e of[1,-1])B.cn(q*1.05,q*2.6,c2,at(e*.105*z,-.4*z,.055*z),null,"",7);const G=B.geos();for(const v in G)g.add(mesh(G[v],v,own))}
 g.add(mesh(rope(lines,q,col,c2),"",own));return g}
/* ---------- the thing as it looks from one side: for every cell of a grid, how far out its surface comes ---------- */
function field(L,o,u,v,n,nu,nv,gu,gv){const F=new Float32Array(nu*nv).fill(-1e9),hu=(nu-1)/2,hv=(nv-1)/2,a=[0,0,0],b=[0,0,0],d=[0,0,0];
 for(const t of L)for(let i=0;i<t.length;i+=9){for(let k=0;k<3;k++){const x=t[i+k*3]-o[0],y=t[i+k*3+1]-o[1],z=t[i+k*3+2]-o[2];a[k]=(x*u[0]+y*u[1]+z*u[2])/gu+hu;b[k]=(x*v[0]+y*v[1]+z*v[2])/gv+hv;d[k]=x*n[0]+y*n[1]+z*n[2]}
  const x0=max(0,Math.ceil(min(a[0],a[1],a[2])-.01)),x1=min(nu-1,Math.floor(max(a[0],a[1],a[2])+.01)),y0=max(0,Math.ceil(min(b[0],b[1],b[2])-.01)),y1=min(nv-1,Math.floor(max(b[0],b[1],b[2])+.01));if(x0>x1||y0>y1)continue;
  const w=(b[1]-b[2])*(a[0]-a[2])+(a[2]-a[1])*(b[0]-b[2]);if(abs(w)<1e-9)continue;
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const p=((b[1]-b[2])*(x-a[2])+(a[2]-a[1])*(y-b[2]))/w,q=((b[2]-b[0])*(x-a[2])+(a[0]-a[2])*(y-b[2]))/w,r=1-p-q;if(p<-.02||q<-.02||r<-.02)continue;const e=p*d[0]+q*d[1]+r*d[2],k=y*nu+x;if(e>F[k])F[k]=e}}
 return F}
/* ---------- tape ---------- */
const TW=[-1,-.8,-.79,.79,.8,1],TN=TW.length;   // (across it: a dark edge, the tape, a dark edge)
/* wound round it, two turns that cross */
function wind(L,h0,y0,H,w,cs,own){const P=[],C=[],X=[],n=60,c=mid(h0);
 [.16,-.16].forEach((kx,t)=>{kx*=min(1,2.4/girth(h0));const o=P.length/3,hs=TW.map(j=>ring(L,y0+j*w/2,kx,c[0])||h0);for(let i=0;i<=n;i++){const a=i/n*PI*2;for(let j=0;j<TN;j++){const r=reach(hs[j],c,a)+.018+t*.012,x=c[0]+cos(a)*r;P.push(x,y0+TW[j]*w/2+kx*(x-c[0]),c[1]+sin(a)*r);C.push(...cs[j])}
   if(i<n)for(let j=0;j<TN-1;j++){const q=o+i*TN+j;X.push(q,q+1,q+TN,q+1,q+TN+1,q+TN)}}});
 return mesh(geo(P,C,X),"ds",own)}
function tape(A,at,side,col,own,yaw,sew){const L=tris(A),b=bounds(L),H=b[3]-b[2],g=new T.Group(),lo=mixC(col,0x2c3350,.6),hi=mixC(col,0xffffff,.28),wide=max(b[1]-b[0],b[5]-b[4]),k=cl(min(max(H,.3),wide)*.42,.3,.8),wid=.09+.12*k,cs=[lo,lo,hi,col,lo,lo].map(lc);
 // (a thing has faces: of its four sides, the one that looks most toward us)
 if(yaw!=null&&!A.per){let bd=-9,bn=side;for(let i=0;i<4;i++){const a=yaw+i*PI/2,n=[sin(a),0,cos(a)],d=n[0]*side[0]+n[2]*side[2];if(d>bd){bd=d;bn=n}}side=bn}
 // something thin: wound round it
 const y0=level(L,b,at[1]),h0=y0!=null&&ring(L,y0),turns=()=>{g.add(wind(L,h0,y0,H,min(wid*(sew?.35:.9),H*(sew?.08:.2)),cs,own));return g};if(h0&&girth(h0)<2.1&&H>.35)return turns();
 // else a cross on the side turned to us (on its top, if it lies flat), where the surface is widest and evenest round the place he touched
 const flat=H<.5,n=flat?[0,1,0]:side,u=flat?[1,0,0]:[side[2],0,-side[0]],v=flat?[0,0,-1]:[0,1,0],N=84,gg=k*4.2/(N-1),o=flat?[(b[0]+b[1])/2,b[3],(b[4]+b[5])/2]:[at[0],cl(at[1],b[2]+H*.2,b[3]-H*.2),at[2]];
 const F=field(L,o,u,v,n,N,N,gg,gg),raw=(a,c)=>{const x=Math.round(a/gg+(N-1)/2),y=Math.round(c/gg+(N-1)/2);return x<0||y<0||x>=N||y>=N?-1e9:F[y*N+x]},M=30,ANG=[.72,-.78];
 // the strips laid at a,c: how far out each of their points lies, taut over the hollows; null where the whole width does not stick
 const lay=(oa,oc)=>{const near=[];for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const d=raw(oa+x*k*.07,oc+y*k*.07);if(d>-1e8)near.push(d)}if(near.length<25)return null;near.sort((p,q)=>p-q);const d0=near[near.length>>1],S=[];let sc=0;
  ANG.forEach(ang=>{const ca=cos(ang),sa=sin(ang),len=k*2,Q=[];let hit=0,dev=0;for(let j=0;j<TN;j++){const d=[];for(let i=0;i<=M;i++){const s=(i/M-.5)*len,w=TW[j]*wid/2,e=raw(oa+ca*s-sa*w,oc+sa*s+ca*w),ok=e>d0-.3&&e<d0+.34;if(ok){hit++;dev+=abs(e-d0)}d.push(ok?e:-1e9)}
    let p=-1;for(let i=0;i<=M;i++)if(d[i]>-1e8){if(p>=0&&i-p>1)for(let q=p+1;q<i;q++)d[q]=mix(d[p],d[i],(q-p)/(i-p));p=i}for(let r=0;r<60;r++)for(let i=1;i<M;i++)if(d[i-1]>-1e8&&d[i+1]>-1e8)d[i]=max(d[i],(d[i-1]+d[i+1])/2-.0008);Q.push(d)}
   const ok=i=>Q.every(d=>d[i]>-1e8);let i0=0,i1=M;while(i0<M&&!ok(i0))i0++;while(i1>0&&!ok(i1))i1--;const n=TN*(M+1);sc+=hit/n-dev/max(1,hit)*2.2;S.push(i1-i0<M*.4?null:{Q,i0,i1,ca,sa,len})});return{S,sc}};
 let best=null,bs=-1e9,bo=null;for(const c of[0,.35,-.35,.7,-.7])for(const a of[0,.4,-.4,.85,-.85]){const r=lay(a*k,c*k);if(!r)continue;const s=r.sc-hypot(a,c)*.34-(r.S.filter(Boolean).length<2?1:0);if(s>bs){bs=s;best=r;bo=[a*k,c*k]}}
 const S=best?best.S.filter(Boolean):[];if(S.length<2||best.sc<1){if(h0&&H>.35)return turns();if(!S.length)return null}
 if(sew)return stitches(S[0],bo,o,u,v,n,k,M,col,own);
 const P=[],C=[],X=[];S.forEach(({Q,i0,i1,ca,sa,len},t)=>{const B=P.length/3;for(let i=i0;i<=i1;i++){const m=max(...Q.map(d=>d[i]))-.05;for(let j=0;j<TN;j++){const e=i===i0?-1:i===i1?1:0,s=(i/M-.5)*len+e*(j&1?.022:-.012),w=TW[j]*wid/2,a=bo[0]+ca*s-sa*w,c=bo[1]+sa*s+ca*w,d=max(m,Q[j][i])+.016+t*.012;P.push(o[0]+u[0]*a+v[0]*c+n[0]*d,o[1]+u[1]*a+v[1]*c+n[1]*d,o[2]+u[2]*a+v[2]*c+n[2]*d);const q=e?cs[0]:cs[j];C.push(q[0],q[1],q[2])}
   if(i<i1)for(let j=0;j<TN-1;j++){const q=B+(i-i0)*TN+j;X.push(q,q+TN,q+1,q+1,q+TN,q+TN+1)}}});
 g.add(mesh(geo(P,C,X),"ds",own));return g}
/* a seam along one of those strips: a dark line, and the thread that crosses it over and over */
function stitches({Q,i0,i1,ca,sa,len},bo,o,u,v,n,k,M,col,own){const P=[],C=[],X=[],R=Q[TN>>1],hi=lc(mixC(col,0xffffff,.25)),lo=lc(0x2b2230),at=(s,w)=>{const i=cl((s/len+.5)*M,i0,i1),a=i|0,b=min(i1,a+1),d=mix(R[a],R[b],i-a);return[bo[0]+ca*s-sa*w,bo[1]+sa*s+ca*w,d]};
 const quad=(s0,w0,s1,w1,h,lift,c)=>{const l=hypot(s1-s0,w1-w0)||1,ex=-(w1-w0)/l*h,ey=(s1-s0)/l*h,B=P.length/3;for(const [s,w] of[[s0+ex,w0+ey],[s1+ex,w1+ey],[s0-ex,w0-ey],[s1-ex,w1-ey]]){const [a,e,d]=at(s,w);P.push(o[0]+u[0]*a+v[0]*e+n[0]*(d+lift),o[1]+u[1]*a+v[1]*e+n[1]*(d+lift),o[2]+u[2]*a+v[2]*e+n[2]*(d+lift));C.push(...c)}X.push(B,B+2,B+1,B+1,B+2,B+3,B,B+1,B+2,B+1,B+3,B+2)};
 const a0=(i0/M-.5)*len,a1=(i1/M-.5)*len,st=max(.1,k*.2),N=max(3,Math.round((a1-a0)/st));for(let i=0;i<N;i++){const p=a0+(a1-a0)*i/N,q=a0+(a1-a0)*(i+1)/N;quad(p,0,q,0,.02,.02,lo);const m=(p+q)/2,w=k*.15;quad(m-w*.45,-w,m+w*.45,w,.026,.035,hi)}
 const g=new T.Group();g.add(mesh(geo(P,C,X),"ds",own));return g}
/* ---------- a cloth over it ---------- */
function cover(A,yaw,col,own){const L=tris(A),c=cos(yaw),s=sin(yaw),u=[c,0,-s],v=[s,0,c],b=[1e9,-1e9,1e9,-1e9,1e9,-1e9],O=A.I.g.position,base=O.y;
 for(const t of L)for(let i=0;i<t.length;i+=3){const x=t[i]-O.x,z=t[i+2]-O.z,a=x*c-z*s,e=x*s+z*c;b[0]=min(b[0],a);b[1]=max(b[1],a);b[2]=min(b[2],t[i+1]);b[3]=max(b[3],t[i+1]);b[4]=min(b[4],e);b[5]=max(b[5],e)}
 const hu=(b[1]-b[0])/2+.02,hv=(b[5]-b[4])/2+.02,ca=(b[0]+b[1])/2,ce=(b[4]+b[5])/2,o=[O.x+u[0]*ca+v[0]*ce,base,O.z+u[2]*ca+v[2]*ce],NU=30,NV=24,gu=hu*2/(NU-1),gv=hv*2/(NV-1);
 const F=field(L,o,u,v,[0,1,0],NU,NV,gu,gv),H=new Float32Array(NU*NV);
 // (a rod too thin for the grid holds the cloth up like a tent pole: its ends count)
 for(const t of L)for(let i=0;i<t.length;i+=3){const x=t[i]-o[0],z=t[i+2]-o[2],a=Math.round((x*u[0]+z*u[2])/gu+(NU-1)/2),e=Math.round((x*v[0]+z*v[2])/gv+(NV-1)/2),h=t[i+1]-base;if(a>=0&&e>=0&&a<NU&&e<NV&&h>F[e*NU+a])F[e*NU+a]=h}
 for(let i=0;i<H.length;i++)H[i]=F[i]>-1e8?max(0,F[i]):0;
 // (it lies on the high points and just past their edges: a sharp corner never comes through)
 const E=H.slice();for(let y=0;y<NV;y++)for(let x=0;x<NU;x++){let m=0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const p=x+i,q=y+j;if(p>=0&&q>=0&&p<NU&&q<NV)m=max(m,H[q*NU+p])}E[y*NU+x]=m}H.set(E);
 for(let r=0;r<170;r++)for(let y=0;y<NV;y++)for(let x=0;x<NU;x++){const k=y*NU+x,q=H[k],l=x?H[k-1]:q-gu*1.6,m=x<NU-1?H[k+1]:q-gu*1.6,p=y?H[k-NU]:q-gv*1.6,n=y<NV-1?H[k+NU]:q-gv*1.6;H[k]=max(E[k],(l+m+p+n)/4-.004)}
 const hgt=(a,e)=>{const x=cl(a/gu+(NU-1)/2,0,NU-1.001),y=cl(e/gv+(NV-1)/2,0,NV-1.001),i=x|0,j=y|0,p=x-i,q=y-j,k=j*NU+i;return(H[k]*(1-p)+H[k+1]*p)*(1-q)+(H[k+NU]*(1-p)+H[k+NU+1]*p)*q};
 let em=0;for(let i=0;i<NU;i++)em+=H[i]+H[(NV-1)*NU+i];em/=NU*2;const D=cl(em*.72+.12,.16,1.05),P=[],C=[],X=[],
  // (its threads run right along the edges it hangs over)
  div=h=>{const m=max(8,min(40,Math.round(h*2/.11))),d=max(2,min(9,Math.round(D/.11))),o=[];for(let i=0;i<d;i++)o.push(-h-D*(1-i/d));for(let i=0;i<=m;i++)o.push(-h+2*h*i/m);for(let i=1;i<=d;i++)o.push(h+D*i/d);return o},SU=div(hu),SV=div(hv),n1=SU.length-1,n2=SV.length-1;
 const c1=lc(col),c2=lc(mixC(col,0xffffff,.42)),c3=lc(mixC(col,0x20263f,.35)),nf=5.2;
 for(let j=0;j<=n2;j++)for(let i=0;i<=n1;i++){const a=SU[i],e=SV[j],ia=cl(a,-hu,hu),ie=cl(e,-hv,hv),dx=a-ia,dz=e-ie,d=hypot(dx,dz);let y=hgt(ia,ie),x=ia,z=ie;
   if(d>1e-6){const th=(abs(dx)>abs(dz)?ie:ia)*nf+(dx>0?1:0)*2+(dz>0?1:0)*4,w=min(1,d*2.4),out=.045+(.045*sin(th*2)+.03)*w+d*.07,fall=min(d*.97,max(0,y-.025)),lie=max(0,d*.97-fall);x+=dx/d*(out+lie*.8);z+=dz/d*(out+lie*.8);y=max(.025,y-fall)}
   P.push(o[0]+u[0]*x+v[0]*z,base+y+.036,o[2]+u[2]*x+v[2]*z);const t=D-d,st=(Math.floor((a+40)/.34)%3===0?1:0)+(Math.floor((e+40)/.34)%3===0?1:0),q=d>0&&t<.1?c2:d>0&&t<.17?c3:st===2?c2:st?lc(mixC(col,0xffffff,.2)):c1;C.push(q[0],q[1],q[2])}
 for(let j=0;j<n2;j++)for(let i=0;i<n1;i++){const k=j*(n1+1)+i,m=k+n1+1;X.push(k,m,k+1,k+1,m,m+1)}
 const g=new T.Group();g.add(mesh(geo(P,C,X),"d",own));return g}
/* what is left on A by the patch p {kind,p:[x,y,z] where he touched it,n: toward him,col}: made as A stands now and fastened to it. Its geometries go to own */
/* where a rope is made fast to something too big to go round: a steel ring on its skin, and the knot through it */
function hook(at,side,col,own){const g=new T.Group(),B=new Bake(),u=[side[2],0,-side[0]],P=(a,up,o)=>[at[0]+u[0]*a+side[0]*o,max(.05,at[1]+up),at[2]+u[2]*a+side[2]*o],yw=Math.atan2(side[0],side[2]),c2=mixC(col,0xfff2d0,.34),lines=[];
 B.to(.15,.035,0xc4cad2,P(0,-.06,.1),[0,yw+.5,0],0,"s");B.sp(.075,0x7c838f,P(0,.09,.03),[1,1,1],"s");B.sp(.1,mixC(col,0x20140c,.12),P(0,-.2,.12),[1.1,.95,1]);
 for(const e of[1,-1]){const lp=[];for(let i=0;i<=14;i++){const a=i/14*PI*2,r=sin(a/2);lp.push(P(e*(.03+.2*r*r),-.2+.09*sin(a)-.06*r,.12+.05*r))}lines.push({p:lp,open:1,q:.034});const tl=[];for(let i=0;i<=8;i++){const a=i/8;tl.push(P(e*(.02+.1*sin(a*2.2)),-.22-.34*a,.13+.03*sin(a*PI)))}lines.push({p:tl,open:1,q:.034})}
 const G=B.geos();for(const v in G)g.add(mesh(G[v],v,own));g.add(mesh(rope(lines,.034,col,c2),"",own));return g}
function make(p,A,yaw,own){T=MD3.T;let q=p.sd?p.sd:p.n?[p.n[0],0,p.n[2]]:[0,0,1],l=hypot(q[0],q[2])||1;q=p.sd?q:[q[0]/l,0,q[2]/l+.9];l=hypot(q[0],q[2])||1;q=[q[0]/l,0,q[2]/l];// (the side he is on, turned toward us)
 const I=A.I,par=A.per?I.R.spine:I.model;let g=null;
 if(p.kind==="cover"){const w=A.per?A:(A.riders||[]).find(r=>r.per);if(w)return PPL.shawl(w.I.R,p.col,p.slim);g=cover(A,yaw,p.col,own)}
 else if(p.kind==="tape")g=tape(A,p.p,q,p.col,own,yaw)||tie(A,p.p[1],q,p.col,own);
 else if(p.kind==="hook")g=hook(p.p,q,p.col,own);
 else if(p.kind==="sew"){g=tape(A,p.p,q,p.col,own,yaw,1);if(!g)return null}
 else g=tie(A,p.p[1],q,p.col,own);
 if(!g)return null;par.updateWorldMatrix(true,false);par.attach(g);(A.pt=A.pt||[]).push(g);return g}
/* an umbrella that really opens: eight panels in two colours on their ribs, a shaft and a hooked handle. Its origin is the hand that
   holds it; open(k): 0 folded, 1 open */
function brolly(col,own){T=MD3.T;const g=new T.Group(),top=new T.Group(),P=[],C=[],X=[],R=1.34,H=.6,N=8,M=6,K=4,W=1.32,y0=.98,c1=lc(col),c2=lc(mixC(col,0xffffff,.86)),e=lc(mixC(col,0x14102c,.45));
 const at=(a,u,sc)=>{const r=R*sin(u*W)/sin(W);return[cos(a)*r*sc,H*(cos(u*W)-cos(W))/(1-cos(W)),sin(a)*r*sc]};
 for(let i=0;i<N;i++){const o=P.length/3;for(let j=0;j<=M;j++)for(let k=0;k<=K;k++){const v=k/K,b=4*v*(1-v),u=j/M,p=at((i+v)/N*PI*2,u,1-.09*u*b);P.push(p[0],p[1]+.13*u*u*b,p[2]);C.push(...(j===M?e:i%2?c2:c1));if(j<M&&k<K){const q=o+j*(K+1)+k;X.push(q,q+1,q+K+1,q+1,q+K+2,q+K+1)}}}
 top.add(mesh(geo(P,C,X),"d",own));const B=new Bake();for(let i=0;i<N;i++){const a=i/N*PI*2;B.tu([.05,.35,.7,1].map(u=>{const p=at(a,u,.985);return[p[0],p[1]-.02,p[2]]}),.014,0x59607a,null,null,"s",10,5);B.tu([[cos(a)*.03,.12,sin(a)*.03],(p=>[p[0],p[1]-.02,p[2]])(at(a,.55,.985))],.011,0x59607a,null,null,"s",2,5)}
 let G=B.geos();for(const v in G)top.add(mesh(G[v],v,own));top.position.y=y0;g.add(top);
 const S=new Bake();S.cy(.026,.026,y0+H+.32,0xb9c0d4,[0,(y0+H)/2-.02,0],null,"s",8);S.cn(.04,.16,0x59607a,[0,y0+H+.2,0],null,"s",8);S.tu([[0,-.12,0],[0,-.3,0],[.05,-.42,0],[.15,-.42,0],[.18,-.32,0]],.042,0x7a4424,null,null,"s",14,8);G=S.geos();for(const v in G)g.add(mesh(G[v],v,own));
 g.userData.open=k=>{const w=mix(.1,1,k),h=mix(1.9,1,k);top.scale.set(w,h,w);top.position.y=y0+H*(1-h)};return g}
return{make,tris,bounds,cut,hull,field,brolly}})();
