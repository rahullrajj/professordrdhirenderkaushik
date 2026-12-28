/* Blog: search, filter, read more. Media: filter and viewer. */
(()=>{
const C=window.SITE_CONTENT||{},page=document.body.dataset.page,host=document.getElementById(page==='blog'?'blogs':'media');if(!host)return;
const el=(t,p={},...kids)=>{const n=Object.assign(document.createElement(t),p);n.append(...kids);return n};
const rows=page==='blog'?C.blogs||[]:C.media||[],catOf=r=>page==='blog'?r[0]:r[2];
let cat='All',term='',shown=rows,at=0;
const dlg=el('dialog',{className:'viewer'});document.body.append(dlg);
dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
const btn=(t,fn)=>el('button',{type:'button',textContent:t,onclick:fn});
const close=()=>btn('Close',()=>dlg.close());
const body=t=>{const d=el('div');if(!t.trim().startsWith('<')){d.append(...t.split('\n').map(x=>el('p',{textContent:x})));return d}
 const doc=new DOMParser().parseFromString(t,'text/html');doc.querySelectorAll('script,style,iframe,object,embed,form,meta,link,svg').forEach(n=>n.remove());
 doc.body.querySelectorAll('*').forEach(n=>{for(const x of [...n.attributes]){const ok=(x.name==='href'&&/^(https?:|mailto:)/i.test(x.value))||(x.name==='src'&&/^(https:|assets\/)/i.test(x.value))||(x.name==='style'&&/^text-align:\s*\w+;?$/.test(x.value))||x.name==='align';if(!ok)n.removeAttribute(x.name)}if(n.tagName==='IMG')n.style.maxWidth='100%'});
 d.append(...doc.body.childNodes);return d};
const read=r=>{dlg.replaceChildren(close(),el('h2',{textContent:r[1]}),el('p',{textContent:[r[0],r[3]].filter(Boolean).join(' · ')}),...(r[4]?[el('img',{src:r[4],alt:''})]:[]),body(String(r[5]||r[2]||'')));dlg.showModal()};
const view=i=>{at=(i+shown.length)%shown.length;const r=shown[at];dlg.replaceChildren(el('img',{src:r[1],alt:r[0]}),el('p',{textContent:`${r[0]} (${at+1}/${shown.length})`}),btn('← Previous',()=>view(at-1)),btn('Next',()=>view(at+1)),close());if(!dlg.open)dlg.showModal()};
dlg.onkeydown=e=>{if(page==='media'&&e.key==='ArrowRight')view(at+1);if(page==='media'&&e.key==='ArrowLeft')view(at-1)};
function draw(){
 shown=rows.filter(r=>(cat==='All'||catOf(r)===cat)&&r.join(' ').toLowerCase().includes(term));
 host.replaceChildren(...shown.map((r,i)=>{
  if(page==='blog')return el('article',{className:'post'},...(r[4]?[el('img',{src:r[4],alt:'',loading:'lazy'})]:[]),el('div',{},el('small',{textContent:[r[0],r[3]].filter(Boolean).join(' · ')}),el('h3',{textContent:r[1]}),el('p',{textContent:r[2]}),btn('Read more',()=>read(r))));
  const f=el('figure',{className:'gallery-card',tabIndex:0},el('img',{src:r[1],alt:r[0],loading:'lazy'}),el('figcaption',{textContent:r[0]}));
  f.onclick=e=>{e.stopPropagation();view(i)};f.onkeydown=e=>{if(e.key==='Enter')view(i)};return f}));
 if(!shown.length)host.append(el('p',{textContent:'No results found.'}));
}
const tools=el('div',{className:'tools'});
for(const c of ['All',...new Set(rows.map(catOf).filter(Boolean))]){const b=btn(c,()=>{cat=c;tools.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});b.setAttribute('aria-pressed',c==='All');tools.append(b)}
if(page==='blog')tools.append(el('input',{type:'search',placeholder:'Search posts',ariaLabel:'Search posts',oninput:e=>{term=e.target.value.toLowerCase();draw()}}));
host.before(tools);draw();
})();
