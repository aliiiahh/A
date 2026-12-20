/* ===== LANGUAGE: Arabic (default) or English ("fz_lang" in localStorage).
   The game keeps ALL its data in Arabic (scenes, items, the 3D director, the judge, party sync), so every player in a room
   plays the same game whatever their language. English is a DISPLAY layer: every Arabic text that reaches the screen
   (DOM text, attributes, canvas fillText) is looked up in EN_DICT (js/i18n-en.js, built from scripts/i18n/*.tsv).
   Lookup order: whole string → template with {n} (item lists) → known phrases inside the string → leftovers kept. ===== */
const I18N=(()=>{
 let lang="ar";try{lang=localStorage.getItem("fz_lang")==="en"?"en":"ar"}catch(e){}
 const AR=/[\u0600-\u06FF]/,DIG=s=>s.replace(/[\u0660-\u0669]/g,d=>String(d.charCodeAt(0)-0x660)).replace(/[\u06F0-\u06F9]/g,d=>String(d.charCodeAt(0)-0x6F0));
 const miss=new Set(),cache=new Map();let dict=null,tpl=[],frag=null;
 function init(){if(dict)return;dict=new Map(typeof EN_DICT!=="undefined"?EN_DICT:[]);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),keys=[];
  for(const [a,e] of dict){if(a.includes("{n}")){tpl.push([new RegExp(esc(a).replace(/\\\{n\\\}/g,"([^—:!?؟.«»\\n]+?)")),e]);continue}
   if(a.length>=2&&!/^[\s،,.!؟?«»:()<>\/"=-]+$/.test(a)&&!/[<>]/.test(a))keys.push(a)}
  keys.sort((x,y)=>y.length-x.length);const L="[\\u0621-\\u064A\\u0671-\\u06D3]",isL=c=>/[\u0621-\u064A\u0671-\u06D3]/.test(c);
  // a phrase only matches as whole words: no Arabic letter right before/after it (only checked on sides that ARE letters)
  const pat=k=>(isL(k[0])?"(?<!"+L+")":"")+esc(k)+(isL(k[k.length-1])?"(?!"+L+")":"");
  try{frag=new RegExp(keys.map(pat).join("|"),"g")}catch(e){frag=new RegExp(keys.map(esc).join("|"),"g")}}   // old Safari: no look-behind
 // an item list such as «مظلة، حبل و لزق» → "Umbrella, Rope and Tape"
 const items=s=>s.split(/\s*،\s*|\s+و\s*(?=\S)/).map(x=>x.trim()).filter(Boolean).map(x=>one(x)).join(", ").replace(/, ([^,]+)$/," and $1");
 function one(t){const e=dict.get(t);if(e!=null)return e;
  let r=t;for(const [re,en] of tpl)r=r.replace(re,(m,g)=>m.match(/^\s*/)[0]+en.replace("{n}",items(g)));
  r=r.replace(frag,m=>dict.get(m));
  r=r.replace(/(^|\s)و(?=\s|$)/g,"$1and").replace(/(^|\s)و(?=[A-Za-z])/g,"$1and ").replace(/،/g,",").replace(/؟/g,"?").replace(/؛/g,";");
  return r}
 function tr(s){if(lang!=="en"||typeof s!=="string"||!s)return s;if(!AR.test(s))return/[\u0660-\u0669]/.test(s)?DIG(s):s;
  const c=cache.get(s);if(c!==undefined)return c;init();
  const m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2].replace(/\s+/g," ");let r=one(core);
  if(r===core){const w=core.replace(/[\s!.،؟?…]+$/,""),tail=core.slice(w.length);const e=w!==core&&dict.get(w);if(e)r=e+tail.replace(/،/g,",").replace(/؟/g,"?")}
  r=DIG(m[1]+r+m[3]);if(AR.test(r)&&miss.size<500)miss.add(core);if(cache.size>4000)cache.clear();cache.set(s,r);return r}
 const ATTR=["placeholder","title","aria-label","alt"];
 /* set a translated attribute only when it changes: writing the same value back would queue another mutation and loop forever */
 const sa=(e,a,v)=>{const t=tr(v);if(t!==v)e.setAttribute(a,t)};
 function node(n){if(n.nodeType===3){const v=n.nodeValue;if(v&&AR.test(v)){const p=n.parentNode;if(p&&(p.closest&&p.closest("[data-notr],script,style")))return;const t=tr(v);if(t!==v)n.nodeValue=t}return}
  if(n.nodeType!==1||n.closest("[data-notr]")||/^(SCRIPT|STYLE)$/.test(n.tagName))return;
  for(const a of ATTR){const v=n.getAttribute(a);if(v&&AR.test(v))sa(n,a,v)}
  if((n.tagName==="INPUT"&&/^(button|submit)$/.test(n.type))&&AR.test(n.value))n.value=tr(n.value);
  const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);let c;while((c=w.nextNode())){if(c.nodeType===3)node(c);else{if(c.closest("[data-notr]"))continue;for(const a of ATTR){const v=c.getAttribute(a);if(v&&AR.test(v))sa(c,a,v)}}}}
 function start(){if(lang!=="en")return;const d=document.documentElement;d.lang="en";d.dir="ltr";d.classList.add("en");
  document.title="faz3ah";const md=document.querySelector('meta[name=description]');if(md)md.content=tr(md.content);
  // canvas text (the 2D stage, speech bubbles and comic words in the 3D view)
  const P=CanvasRenderingContext2D.prototype;for(const f of["fillText","strokeText","measureText"]){const o=P[f];P[f]=function(t,...a){if(typeof t==="string"){t=tr(t);if(this.direction==="rtl"&&!AR.test(t))this.direction="ltr"}return o.call(this,t,...a)}}
  if(document.body)node(document.body);
  new MutationObserver(L=>{for(const m of L){if(m.type==="characterData")node(m.target);else if(m.type==="attributes"){const v=m.target.getAttribute(m.attributeName);if(v&&AR.test(v)&&!m.target.closest("[data-notr]"))sa(m.target,m.attributeName,v)}else m.addedNodes.forEach(node)}})
   .observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR});d.classList.add("trok")}
 function set(l){try{localStorage.setItem("fz_lang",l==="en"?"en":"ar")}catch(e){}location.reload()}
 return{get lang(){return lang},tr,start,set,miss,en:()=>lang==="en"}})();
I18N.start();
