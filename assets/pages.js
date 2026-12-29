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
const read=r=>{dlg.replaceChildren(close(),el('h2',{textContent:r[1]}),el('p',{textContent:[r[0],r[3]].filter(Boolean).join(' · ')}),...(r[4]?[el('img',{src:r[4],alt:''})]:[]),...String(r[5]||r[2]||'').split('\n').map(t=>el('p',{textContent:t})));dlg.showModal()};
const view=i=>{at=(i+shown.length)%shown.length;const r=shown[at];dlg.replaceChildren(el('img',{src:r[1],alt:r[0]}),el('p',{textContent:`${r[0]} (${at+1}/${shown.length})`}),btn('← Previous',()=>view(at-1)),btn('Next',()=>view(at+1)),close());if(!dlg.open)dlg.showModal()};
dlg.onkeydown=e=>{if(page==='media'&&e.key==='ArrowRight')view(at+1);if(page==='media'&&e.key==='ArrowLeft')view(at-1)};
function draw(){
 shown=rows.filter(r=>(cat==='All'||catOf(r)===cat)&&r.join(' ').toLowerCase().includes(term));
 host.replaceChildren(...shown.map((r,i)=>{
  if(page==='blog')return el('article',{className:'post'},...(r[4]?[el('img',{src:r[4],alt:'',loading:'lazy'})]:[]),el('div',{},el('small',{textContent:[r[0],r[3]].filter(Boolean).join(' · ')}),el('h3',{textContent:r[1]}),el('p',{textContent:r[2]}),(r[6]?el('a',{href:`post-${r[6]}.html`,textContent:C.ui?.readMore||'Read more'}):btn(C.ui?.readMore||'Read more',()=>read(r)))));
  const f=el('figure',{className:'gallery-card',tabIndex:0},el('img',{src:r[1],alt:r[0],loading:'lazy'}),el('figcaption',{textContent:r[0]}));
  f.onclick=e=>{e.stopPropagation();view(i)};f.onkeydown=e=>{if(e.key==='Enter')view(i)};return f}));
 if(!shown.length)host.append(el('p',{textContent:'No results found.'}));
}
const tools=el('div',{className:'tools'});
for(const c of ['All',...new Set(rows.map(catOf).filter(Boolean))]){const b=btn(c,()=>{cat=c;tools.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});b.setAttribute('aria-pressed',c==='All');tools.append(b)}
if(page==='blog')tools.append(el('input',{type:'search',placeholder:C.ui?.search||'Search posts',ariaLabel:'Search posts',oninput:e=>{term=e.target.value.toLowerCase();draw()}}));
host.before(tools);draw();
})();
