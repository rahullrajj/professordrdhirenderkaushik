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
 const css=/^(color|background-color|font|text|line-height|letter-spacing|margin|padding|border|width|height|max-width|list-style|vertical-align|float|display)/;
 doc.body.querySelectorAll('*').forEach(n=>{const st=n.hasAttribute('style')?[...n.style].filter(k=>css.test(k)&&!/url\(/i.test(n.style.getPropertyValue(k))).map(k=>k+':'+n.style.getPropertyValue(k)).join(';'):'';
  for(const x of [...n.attributes]){const k=x.name,v=x.value;if(!((k==='href'&&/^(https?:|mailto:)/i.test(v))||(k==='src'&&/^(https?:|assets\/|data:image\/)/i.test(v))||/^(align|alt|width|height|colspan|rowspan|border|cellpadding|cellspacing|start|type)$/.test(k)))n.removeAttribute(k)}
  if(st)n.setAttribute('style',st)});
 d.append(...doc.body.childNodes);return d};
document.head.append(el('style',{textContent:`dialog.viewer.article{width:min(860px,94vw);max-height:92vh;padding:0;border:0;border-radius:18px;overflow:auto;text-align:left}
.article .cover{display:block;width:100%;max-height:440px;object-fit:cover;margin:0}.article .inner{padding:28px clamp(18px,5vw,56px) 40px}
.article .meta{color:#a17c24;font-weight:700;font-size:13px;text-transform:uppercase;letter-spacing:.08em;margin:0 0 8px}
.article h1{font:700 clamp(24px,4vw,36px)/1.25 'Playfair Display',serif;color:#082e4c;margin:0 0 18px;padding-bottom:18px;border-bottom:3px solid #e5bd59}
.article .text{font-size:17px;line-height:1.75;color:#263f52;overflow-wrap:break-word}.article .text img{max-width:100%;height:auto;border-radius:10px}
.article .text ul{list-style:disc;padding-left:26px}.article .text ol{list-style:decimal;padding-left:26px}.article .text table{border-collapse:collapse;max-width:100%}.article .text td,.article .text th{border:1px solid #c9d6e0;padding:6px 10px}
.article .shut{position:sticky;top:12px;float:right;margin:12px 12px -60px 0;z-index:2}`}));
const read=r=>{dlg.className='viewer article';const text=body(String(r[5]||r[2]||''));text.className='text';const x=close();x.classList.add('shut');
 dlg.replaceChildren(x,...(r[4]?[el('img',{className:'cover',src:r[4],alt:''})]:[]),el('div',{className:'inner'},el('p',{className:'meta',textContent:[r[0],r[3]].filter(Boolean).join(' · ')}),el('h1',{textContent:r[1]}),text));dlg.showModal();dlg.scrollTop=0};
const view=i=>{dlg.className='viewer';at=(i+shown.length)%shown.length;const r=shown[at];dlg.replaceChildren(el('img',{src:r[1],alt:r[0]}),el('p',{textContent:`${r[0]} (${at+1}/${shown.length})`}),btn('← Previous',()=>view(at-1)),btn('Next',()=>view(at+1)),close());if(!dlg.open)dlg.showModal()};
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
for(const c of ['All',...new Set(((page==='blog'&&C.blogCategories)||rows.map(catOf)).filter(Boolean))]){const b=btn(c,()=>{cat=c;tools.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});b.setAttribute('aria-pressed',c==='All');tools.append(b)}
if(page==='blog')tools.append(el('input',{type:'search',placeholder:'Search posts',ariaLabel:'Search posts',oninput:e=>{term=e.target.value.toLowerCase();draw()}}));
host.before(tools);draw();
})();
