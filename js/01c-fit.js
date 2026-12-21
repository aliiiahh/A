/* ===== FIT: small labels never break inside a word =====
   Chips and buttons keep their words whole (see .scr overflow-wrap in app.css). When a label still does not fit its box
   (a narrow phone, a long English word, the phone's large-text setting), its font is stepped down, at most to 62%,
   until the text fits on its line: «جديد»/«New» stays one word instead of N / e / w. Checks run after DOM changes and
   resizes, at most every 200 ms, and only touch labels that actually overflow. */
const Fit=(()=>{
 const SEL=".cnew,#dnew,.devb,.tg,.stk,.kick,.btn,#nav button,.chip,.cv,.cd,.tgt";
 let t=0,on=false;
 const over=e=>e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1&&getComputedStyle(e).whiteSpace==="nowrap";
 function one(e){if(!e.isConnected||!e.offsetWidth)return;const base=e.dataset.fz?+e.dataset.fz:0;
  if(base){e.style.fontSize="";}if(!over(e)){if(base)delete e.dataset.fz;return}
  const f0=parseFloat(getComputedStyle(e).fontSize)||14;let f=f0;
  while(over(e)&&f>f0*.62){f-=.5;e.style.fontSize=f+"px"}e.dataset.fz=f0}
 function run(){t=0;document.querySelectorAll(SEL).forEach(e=>{if(e.offsetParent!==null||e.dataset.fz)one(e)})}
 const soon=()=>{if(!t)t=setTimeout(run,200)};
 function start(){if(on)return;on=true;run();new MutationObserver(soon).observe(document.body,{childList:true,subtree:true,characterData:true});addEventListener("resize",soon);if(document.fonts)document.fonts.ready.then(soon)}
 if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
 return{run,one}})();
