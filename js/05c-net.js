/* ===== ONLINE ROOM: one host, many guests, two transports =====
   1) Direct: PeerJS / WebRTC data channels (JSON, ordered, reliable). Fastest when it works.
   2) Relay: the worker's Durable Object (/relay/CODE, WebSocket). Raced against the direct link after NET.RACE ms and used
      whenever the direct link can't open: strict NATs, WebRTC blocked, or the PeerJS signalling server down.
   Every link carries a heartbeat (guest -> host {t:"hb",a}, host echoes {t:"hb",b}); a link that goes silent is dropped and
   redialled at once. Guests keep a stable id per room (sessionStorage), so a reload or a Wi-Fi -> 4G switch comes back as the
   same player with the same score; the host keeps a dropped player for NET.GRACE ms so a short blip never skips their turn.
   The host's page can reload too: the room comes back under the same code (see Sess in 06-ui-party.js).
   Both ends stay compatible with older pages: unknown message types are ignored and heartbeats are only enforced on a link
   once the other side has sent one. */
const NET={RACE:2200,HB:2000,DEAD:7500,GRACE:9000,JOIN_MS:30000,LOST_MS:75000};
const LINK={t:"",via:"",rtt:0};
const mergeP=(m,x)=>{m.presence=Object.assign({},m.presence);for(const k in x){if(x[k]===null)delete m.presence[k];else m.presence[k]=x[k]}};
/* two STUN servers + TURN: more STUN servers only slow down candidate gathering. Extra TURN can be added in localStorage fz_turn */
const ICE=()=>{let x=[];try{x=JSON.parse(ls("fz_turn")||"[]")}catch(e){}
 return[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]},{urls:["turn:openrelay.metered.ca:80","turn:openrelay.metered.ca:443","turn:openrelay.metered.ca:443?transport=tcp"],username:"openrelayproject",credential:"openrelayproject"}].concat(Array.isArray(x)?x:[])};
const RELAY_URL=c=>{try{const u=new URL(API);return(u.protocol==="http:"?"ws:":"wss:")+"//"+u.host+"/relay/"+c}catch(e){return ""}};
const rid=n=>{const a=new Uint8Array(n);try{crypto.getRandomValues(a)}catch(e){a.forEach((_,i)=>a[i]=Math.random()*256)}return Array.from(a,v=>"abcdefghijkmnpqrstuvwxyz23456789"[v%32]).join("")};
/* a guest's id in this room: kept for the whole browser tab, so reloading rejoins as the same player */
function guestId(code){const k="fz_gid_"+code;let g="";try{g=sessionStorage.getItem(k)||""}catch(e){}if(!/^[a-z0-9]{8}$/.test(g)){g=rid(8);try{sessionStorage.setItem(k,g)}catch(e){}}return"fz-"+code+"-"+g}

/* tiny event emitter shared by the relay links (same surface as a PeerJS DataConnection: peer, open, send, close, on) */
function linkBase(peer){const h={};return{peer,open:false,relay:1,on(e,f){(h[e]=h[e]||[]).push(f)},emit(e,d){(h[e]||[]).slice().forEach(f=>{try{f(d)}catch(x){}})}}}
const WSC=()=>window.FZ_WS||window.WebSocket;
/* guest side: one WebSocket to the room relay; "open" once the host is there too */
function relayGuest(code,id){const W=WSC(),url=RELAY_URL(code),c=linkBase("host");if(!W||!url){setTimeout(()=>c.emit("error",{type:"no-relay"}),0);return c}
 let ws;try{ws=new W(url+"?r=g&id="+encodeURIComponent(id))}catch(e){setTimeout(()=>c.emit("error",{type:"no-relay"}),0);return c}
 c.send=d=>{if(c.open&&ws.readyState===1)ws.send(JSON.stringify({d}))};
 c.close=()=>{if(c.done)return;c.done=1;const was=c.open;c.open=false;try{ws.close()}catch(e){}c.emit(was?"close":"error",{type:"relay-closed"})};
 ws.onmessage=e=>{if(e.data==="pong")return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(!m)return;
  if(m.h===1&&!c.open&&!c.done){c.open=true;c.emit("open")}else if(m.h===0&&c.open)c.close();else if(c.open&&"d" in m)c.emit("data",m.d)};
 ws.onclose=ws.onerror=()=>c.close();return c}
/* host side: one WebSocket that carries every relayed guest; each guest shows up as its own link, like a PeerJS connection */
function relayHost(code,key,onConn,onState){const W=WSC(),url=RELAY_URL(code);let ws=null,dead=0,n=0,up=0;const links={};
 const drop=id=>{const c=links[id];if(!c)return;delete links[id];c.done=1;c.open=false;c.emit("close")};
 const make=id=>{if(links[id])drop(id);const c=linkBase(id);links[id]=c;
  c.send=d=>{if(c.open&&ws&&ws.readyState===1)ws.send(JSON.stringify({to:id,d}))};
  c.close=()=>{if(c.done)return;try{ws&&ws.readyState===1&&ws.send(JSON.stringify({to:id,x:1}))}catch(e){}drop(id)};
  onConn(c);c.open=true;c.emit("open")};
 const dial=()=>{if(dead||!W||!url)return;try{ws=new W(url+"?r=h&k="+key)}catch(e){return}
  ws.onmessage=e=>{if(e.data==="pong")return;let m;try{m=JSON.parse(e.data)}catch(x){return}if(!m)return;
   if(Array.isArray(m.g)){if(!up){n=0;up=1;onState(1)}m.g.forEach(id=>typeof id==="string"&&make(id))}
   else if(typeof m.f==="string"){if(m.o)make(m.f);else if(m.x)drop(m.f);else if("d" in m){const c=links[m.f];if(c)c.emit("data",m.d)}}};
  ws.onclose=ev=>{const was=up;up=0;Object.keys(links).forEach(drop);if(was)onState(0);if(dead)return;
   if(ev&&ev.code===4003&&ev.reason==="taken"){dead=1;return}   // this code belongs to another host's room
   setTimeout(dial,Math.min(10000,800*Math.pow(1.7,n++)))};ws.onerror=()=>{}};
 dial();const ka=setInterval(()=>{try{ws&&ws.readyState===1&&ws.send("ping")}catch(e){}},25000);
 return{close(){dead=1;clearInterval(ka);try{ws&&ws.close()}catch(e){}},get up(){return!!up}}}

function peerRoom(code,host,opts){opts=opts||{};return new Promise((res,rej)=>{const Pc=window.Peer;
 const pid="faz3ah-"+code,popt={debug:0,config:{iceServers:ICE(),iceCandidatePoolSize:4}},hs=[],fire=()=>hs.forEach(h=>{try{h()}catch(e){}});
 const kh=[],lh=[],banned=new Set(),grace={};let me=host?"host":guestId(code),list=[{peer:me,kind:"viewer",presence:{}}],conns={},conn=null,done=0,peer=null,closed=0,myP={},bcT=0,hub=null,hbT=0;
 const key=opts.key||rid(16);
 /* opts.now: hand the room over at once (the lobby shows instantly, the links come up in the background) and report the outcome on R.ready */
 let rdy=null,rdn=null;const ready=new Promise((a,b)=>{rdy=a;rdn=b});ready.catch(()=>{});
 const ok=()=>{if(!done){done=1;rdy(R);res(R)}},bad=e=>{if(!done){done=1;closed=1;stopAll();rdn(e);rej(e)}};
 const snapshot=()=>({t:"all",list:list.map(x=>({peer:x.peer,kind:"viewer",presence:x.presence}))});
 /* host: the whole room goes out in one message per change, coalesced so a burst of patches costs one send */
 const flush=()=>{bcT=0;const m=snapshot();Object.values(conns).forEach(c=>{try{c.open&&c.send(m)}catch(e){}})};
 const bc=()=>{fire();if(!bcT)bcT=setTimeout(flush,0)};
 const R={kick(id){if(!host||id===me||!list.some(x=>x.peer===id))return false;banned.add(id);clearTimeout(grace[id]);const c=conns[id];delete conns[id];list=list.filter(x=>x.peer!==id);
   if(c){try{if(c.open)c.send({t:"kick"})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},300)}bc();return true},
  onKick(h){kh.push(h)},onLost(h){lh.push(h)},
  leave(){if(closed)return;closed=1;try{if(host)Object.values(conns).forEach(c=>c.open&&c.send({t:"end"}));else conn&&conn.open&&conn.send({t:"bye"})}catch(e){}setTimeout(stopAll,150)},
  peers:()=>list.map(x=>Object.assign({},x,{isMe:x.peer===me})),onPeers(h){hs.push(h);return()=>{}},
  presence(x){const m=list.find(y=>y.peer===me);if(m)mergeP(m,x);
   if(host)bc();else{const t={presence:myP};mergeP(t,x);myP=t.presence;fire();if(conn&&conn.open)try{conn.send({t:"p",patch:x})}catch(e){}}return Promise.resolve()},
  stats:()=>({host,id:me,via:host?[peer&&peer.open?"p2p":"",hub&&hub.up?"relay":""].filter(Boolean).join("+"):LINK.via,rtt:LINK.rtt,links:Object.keys(conns).length,relayed:Object.values(conns).filter(c=>c.relay).length}),
  key,ready,get up(){return!!done&&!closed}};
 if(opts.now)res(R);
 function stopAll(){clearInterval(hbT);clearTimeout(bcT);Object.values(grace).forEach(clearTimeout);try{conn&&conn.close()}catch(e){}try{Object.values(conns).forEach(c=>c.close())}catch(e){}try{peer&&peer.destroy()}catch(e){}try{hub&&hub.close()}catch(e){}}
 const lock=async()=>{try{if(navigator.wakeLock)await navigator.wakeLock.request("screen")}catch(e){}};
 /* the PeerJS signalling socket drops on its own (phone sleeps, network switch): reconnect it with backoff */
 const keep=()=>{let n=0;const rc=()=>{if(closed||!peer||peer.destroyed)return;if(!peer.disconnected){fire();return}try{peer.reconnect()}catch(e){}setTimeout(rc,Math.min(8000,1500*++n))};setTimeout(rc,600)};
 if(host){
  /* ---- HOST ---- */
  const onConn=c=>{if(closed)return;if(banned.has(c.peer)){c.on("open",()=>{try{c.send({t:"kick"})}catch(e){}setTimeout(()=>{try{c.close()}catch(e){}},200)});if(c.open)c.emit&&c.emit("open");return}
   const id=c.peer,old=conns[id];clearTimeout(grace[id]);delete grace[id];conns[id]=c;c.rx=Date.now();
   if(!list.find(x=>x.peer===id))list.push({peer:id,kind:"viewer",presence:{}});
   if(old&&old!==c){old.replaced=1;try{old.close()}catch(e){}}
   c.on("data",d=>{if(!d||conns[id]!==c)return;c.rx=Date.now();
    if(d.t==="hb"){c.hb=1;try{c.send({t:"hb",b:d.a})}catch(e){}return}
    if(d.t==="p"&&d.patch&&typeof d.patch==="object"){const m=list.find(x=>x.peer===id);if(m){const p=Object.assign({},d.patch);delete p.host;delete p.g;mergeP(m,p);bc()}return}   // a guest can never claim to be the host or rewrite the game
    if(d.t==="bye"){gone(id,c,true)}});
   c.on("open",()=>{c.rx=Date.now();try{c.send(snapshot())}catch(e){}bc()});
   c.on("close",()=>gone(id,c,false))};
  const gone=(id,c,now)=>{if(conns[id]!==c)return;delete conns[id];clearTimeout(grace[id]);
   const drop=()=>{delete grace[id];if(conns[id])return;list=list.filter(x=>x.peer!==id);bc()};
   if(now||closed)drop();else grace[id]=setTimeout(drop,NET.GRACE)};
  hbT=setInterval(()=>{const t=Date.now();Object.values(conns).forEach(c=>{if(c.hb&&t-c.rx>NET.DEAD){try{c.close()}catch(e){}gone(c.peer,c,false)}})},NET.HB);
  hub=opts.relay===false?null:relayHost(code,key,onConn,up=>{if(up)ok();fire()});
  let tries=0;const open=()=>{if(closed||!Pc)return;peer=new Pc(pid,popt);
   peer.on("open",()=>{lock();ok();fire()});peer.on("disconnected",keep);peer.on("connection",onConn);
   peer.on("error",e=>{const t=e&&e.type;
    if(t==="unavailable-id"){   // the code is still registered: our own page a moment ago (reload) or, for a brand-new room, someone else
     try{peer.destroy()}catch(x){}if(!opts.resume&&!done)return bad(e);if(++tries<=8)setTimeout(open,1200*tries);return}
    if(!done&&["browser-incompatible","ssl-unavailable","invalid-id"].includes(t)&&!(hub&&hub.up))return bad(e);
    if(!["network","server-error","socket-error","socket-closed","peer-unavailable"].includes(t))err("مشكلة اتصال: "+t)})};
  open();
  document.addEventListener("visibilitychange",()=>{if(document.hidden||closed)return;if(peer&&peer.disconnected&&!peer.destroyed)keep();lock()});
  setTimeout(()=>{if(!done)bad(new Error("ما قدرنا نوصل لخادم الاتصال، تأكد من النت"))},15000);
 }else{
  /* ---- GUEST ---- */
  let p2pUp=0,p2pDead=!Pc,hostHb=0,rx=0,t0=Date.now(),tries=0,lostAt=0,dialing=0,cands=[];LINK.via="";LINK.rtt=0;
  const tell=t=>{LINK.t=t;fire()};
  const adopt=c=>{if(closed)return;const prev=conn,old=cands;conn=c;cands=[];dialing=0;tries=0;lostAt=0;rx=Date.now();
   old.forEach(x=>{if(x!==c)try{x.close()}catch(e){}});if(prev&&prev!==c)try{prev.close()}catch(e){}
   LINK.via=c.relay?"relay":"p2p";tell("");if(Object.keys(myP).length)try{c.send({t:"p",patch:myP})}catch(e){}hb();ok();fire();
   if(c.relay)setTimeout(upgrade,1500)};
  /* on the relay: keep trying for a direct link in the background and move onto it when it opens (lower latency, no server hop) */
  let ups=0;const upgrade=()=>{if(closed||!conn||!conn.relay||p2pDead||!peer||ups>=3)return;if(!p2pUp){setTimeout(upgrade,3000);return}ups++;
   let c;try{c=peer.connect(pid,{reliable:true,serialization:"json"})}catch(e){return}let fin=0;
   const t=setTimeout(()=>{if(!fin){fin=1;try{c.close()}catch(e){}setTimeout(upgrade,20000)}},9000);
   c.on("open",()=>{if(fin||closed||!conn||!conn.relay){try{c.close()}catch(e){}return}fin=1;clearTimeout(t);adopt(c)});
   c.on("data",d=>onData(c,d));c.on("close",()=>{if(conn===c)down(c)});
   c.on("error",()=>{if(!fin){fin=1;clearTimeout(t);setTimeout(upgrade,20000)}});dial.up=c};
  const dial=first=>{if(closed||dialing)return;dialing=1;tries++;const mine={};cands=[];let settled=0;
   const win=c=>{if(settled||closed)return;settled=1;clearTimeout(mine.race);clearTimeout(mine.to);adopt(c)};
   const lose=()=>{if(settled)return;if(cands.some(c=>!c.lost))return;settled=1;clearTimeout(mine.race);clearTimeout(mine.to);dialing=0;cands.forEach(c=>{try{c.close()}catch(e){}});cands=[];retry(first)};
   const watch=c=>{cands.push(c);
    c.on("open",()=>win(c));
    c.on("data",d=>onData(c,d));
    const gone=()=>{c.lost=1;if(c===mine.p2p&&!mine.relay&&!settled){mine.relayNow();if(mine.relay)return}lose()};   // the direct link failed fast: go to the relay now
    c.on("close",()=>{if(conn===c)down(c);else gone()});
    c.on("error",()=>{if(conn!==c)gone()})};
   const tryP2P=()=>{if(p2pDead||!peer||settled)return;if(!p2pUp){mine.wait=1;return}let c;try{c=peer.connect(pid,{reliable:true,serialization:"json"})}catch(e){p2pDead=1;return}mine.p2p=c;watch(c)};
   const tryRelay=()=>{if(settled||mine.relay||!RELAY_URL(code))return;const c=relayGuest(code,me);mine.relay=c;watch(c)};
   mine.p2pNow=tryP2P;mine.relayNow=()=>{clearTimeout(mine.race);tryRelay()};dial.cur=mine;tryP2P();
   mine.race=setTimeout(tryRelay,p2pDead?0:NET.RACE);   // direct first; the relay joins the race if the direct link is slow
   mine.to=setTimeout(()=>{cands.forEach(c=>c.lost=1);lose()},first?11000:8000);
   if(!cands.length&&p2pDead)tryRelay()};
  const retry=first=>{if(closed)return;const el=Date.now()-(first?t0:lostAt);
   if(first&&el>NET.JOIN_MS)return bad(new Error("ما لقينا الحفلة. تأكد أن المضيف فاتح الصفحة والكود صحيح."));
   if(!first&&el>NET.LOST_MS){tell("انقطع الاتصال");err("انقطع الاتصال بالمضيف");closed=1;stopAll();lh.forEach(h=>{try{h()}catch(e){}});return}
   tell(first?"نحاول نوصل للحفلة… "+tries:"نعيد الاتصال بالمضيف…");if(first)$("#msg").textContent=LINK.t;
   setTimeout(()=>dial(first),Math.min(4000,500*tries))};
  const down=c=>{if(conn!==c||closed)return;conn=null;hostHb=0;LINK.rtt=0;if(!lostAt)lostAt=Date.now();tell("انقطع الاتصال بالمضيف… نعيد المحاولة");setTimeout(()=>dial(false),250)};
  const onData=(c,d)=>{if(!d)return;if(c===conn)rx=Date.now();
   if(d.t==="hb"){if(c===conn){hostHb=1;if(d.b)LINK.rtt=Math.max(1,Date.now()-d.b)}return}
   if(d.t==="kick"){closed=1;stopAll();kh.forEach(h=>{try{h()}catch(e){}});return}
   if(d.t==="end"&&c===conn){closed=1;stopAll();lh.forEach(h=>{try{h()}catch(e){}});return}
   if(d.t==="all"&&Array.isArray(d.list)&&c===conn){const mine=list.find(x=>x.peer===me);list=d.list;if(mine&&!list.find(x=>x.peer===me))list.push(mine);fire()}};
  const hb=()=>{try{conn&&conn.open&&conn.send({t:"hb",a:Date.now()})}catch(e){}};
  hbT=setInterval(()=>{if(!conn||closed)return;if(hostHb&&Date.now()-rx>NET.DEAD){const c=conn;try{c.close()}catch(e){}down(c);return}hb()},NET.HB);
  /* back from the lock screen / network change: check the link right away instead of waiting for it to time out */
  const wake=()=>{if(closed)return;if(peer&&peer.disconnected&&!peer.destroyed)keep();if(conn&&hostHb&&Date.now()-rx>NET.HB*2){const c=conn;try{c.close()}catch(e){}down(c)}else hb()};
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)wake()});addEventListener("online",wake);
  if(Pc){let pt=0;const mk=id=>{try{peer=new Pc(id,popt)}catch(e){p2pDead=1;return}
    peer.on("open",()=>{p2pUp=1;const cur=dial.cur;if(cur&&cur.wait&&!conn){cur.wait=0;cur.p2pNow()}});
    peer.on("disconnected",keep);
    peer.on("error",e=>{const t=e&&e.type;
     if(t==="peer-unavailable"){const cur=dial.cur;if(cur&&cur.p2p&&conn!==cur.p2p){cur.p2p.lost=1;try{cur.p2p.close()}catch(x){}cur.p2p.emit&&cur.p2p.emit("error",e)}const u=dial.up;if(u&&conn!==u){dial.up=null;u.emit&&u.emit("error",e)}return}
     if(t==="unavailable-id"){try{peer.destroy()}catch(x){}p2pUp=0;if(++pt<3)setTimeout(()=>mk(me),1200*pt);else{p2pDead=1;const cur=dial.cur;if(cur&&!conn)cur.relayNow()}return}   // our id is still held by the page we just reloaded
     if(["browser-incompatible","ssl-unavailable","invalid-id"].includes(t)){p2pDead=1;const cur=dial.cur;if(cur&&!conn)cur.relayNow();return}
     if(["network","server-error","socket-error","socket-closed"].includes(t)){if(!p2pUp){p2pDead=1;const cur=dial.cur;if(cur&&cur.wait&&!conn)cur.relayNow()}return}})};
   mk(me)}
  dial(true);
 }
})}
