const $=id=>document.getElementById(id),CJS='assets/content.js';
const b64=b=>{if(typeof b==='string')b=new TextEncoder().encode(b);let r='';for(let i=0;i<b.length;i+=8192)r+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(r)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const parse=t=>new DOMParser().parseFromString(t,'text/html'),out=d=>'<!doctype html>\n'+d.documentElement.outerHTML;
let timer;const say=(t,bad)=>{clearTimeout(timer);$('msg').hidden=false;$('msg').textContent=t;$('msg').className=bad?'bad':'';timer=setTimeout(()=>$('msg').hidden=true,bad?15000:7000)};
const show=on=>{$('login').hidden=on;$('app').hidden=!on};
/* Talks to GitHub directly with the person's own token. Nothing is written until a Save / Publish / Upload / Delete button is used. */
let token=sessionStorage.getItem('gt')||'',repo=localStorage.getItem('repo')||'',branch='',prefix='';
async function gh(p,init={}){const r=await fetch(`https://api.github.com/repos/${repo}${p}`,{...init,cache:'no-store',headers:{authorization:'Bearer '+token,accept:'application/vnd.github+json'}});
 if(!r.ok){if(r.status===401)show(false);throw Error({401:'Token galat ya expire ho gaya hai.',403:'Token ko “Contents: Read and write” permission dein.',404:'Repo ya file nahi mili. username/repo aur token ka access check karein.',409:'File badal chuki hai. Dobara karein.'}[r.status]||'GitHub error '+r.status)}return r.json()}
const at=p=>'/contents/'+(prefix+p).split('/').map(encodeURIComponent).join('/');
async function tree(){branch||=(await gh('')).default_branch;return(await gh(`/git/trees/${encodeURIComponent(branch)}?recursive=1`)).tree.filter(x=>x.type==='blob').map(x=>x.path)}
async function api(u,method='GET',data){
 if(u==='files'){const all=await tree(),hit=all.find(p=>p.endsWith(CJS));if(!hit)throw Error('Is repo mein website ki assets/content.js nahi mili.');prefix=hit.slice(0,-CJS.length);
  return all.filter(p=>p.startsWith(prefix)).map(p=>p.slice(prefix.length)).filter(p=>/\.(html|css|js|json|txt|xml|md|webp|png|jpe?g|gif|svg|pdf)$/i.test(p)&&!p.startsWith('admin/')&&!p.startsWith('.'))}
 if(method==='GET'){const f=await gh(at(decodeURIComponent(u.split('path=')[1]))+'?ref='+encodeURIComponent(branch));if(!f.content)f.content=(await gh('/git/blobs/'+f.sha)).content;return f}
 return gh(at(data.path),{method,body:JSON.stringify({message:(method==='DELETE'?'Delete ':'Update ')+data.path,content:data.content,sha:data.sha,branch})})}
const get=async p=>{const f=await api('file?path='+encodeURIComponent(p));return{text:unb64(f.content),sha:f.sha}};
const put=(path,text,sha)=>api('file','PUT',{path,content:b64(text),sha});
const save=async(p,text)=>put(p,text,files.includes(p)?(await get(p)).sha:undefined);
const del=async p=>api('file','DELETE',{path:p,sha:(await get(p)).sha});
const guard=fn=>async e=>{e?.preventDefault();const b=e?.submitter||e?.currentTarget;if(b)b.disabled=true;try{await fn(e)}catch(x){say(x.message,true)}if(b)b.disabled=false};
const DONE='Save ho gaya. Website 1–2 minute mein update hogi.';
const META={description:'meta[name=description]',keywords:'meta[name=keywords]',robots:'meta[name=robots]',canonical:'link[rel=canonical]',schema:'script[type="application/ld+json"]'};
const isPost=p=>/^post-.+\.html$/.test(p),name=p=>p==='index.html'?'Home':p.replace(/^post-|\.html$/g,'').replace(/-/g,' ').replace(/^./,c=>c.toUpperCase());
const slugify=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
let files=[],page=null,post=null,dirty=false,picked=null,range=null,nodes=[],swaps=[],C=null;

async function content(){const w={};new Function('window',(await get(CJS)).text)(w);return w.SITE_CONTENT}
const writeContent=c=>save(CJS,'/* Edit from admin */\nwindow.SITE_CONTENT = '+JSON.stringify(c,null,2)+';\n');
/* Replace a string wherever it lives inside content.js: whole values first, then inside longer text */
function swap(o,old,neu){let n=0;const run=part=>(function walk(x){for(const k in x){const v=x[k];if(v&&typeof v==='object')walk(v);else if(typeof v==='string'&&(part?v.includes(old):v.trim()===old)){x[k]=part?v.split(old).join(neu):neu;n++}}})(o);run(false);if(!n&&old.length>3)run(true);return n}

async function list(){files=await api('files');show(true);C=await content();
 const pages=files.filter(p=>/^[^/]+\.html$/.test(p)&&!isPost(p)&&p!=='admin.html').sort((a,b)=>(b==='index.html')-(a==='index.html'));
 const tile=(a,t)=>`<button class="tile" ${a}><b>${esc(t)}</b><br>Edit</button>`;
 $('pages').innerHTML=pages.map(p=>tile(`data-open="${esc(p)}"`,name(p))).join('');
 $('posts').innerHTML=(C.blogs||[]).map((b,i)=>tile(`data-post="${i}"`,b[1])).join('');
 $('sel').innerHTML=pages.map(p=>`<option value="${esc(p)}">${esc(name(p))}</option>`).join('');
 $('file').innerHTML='<option value="">Choose a file…</option>'+files.filter(p=>!/\.(webp|png|jpe?g|gif|pdf)$/i.test(p)).map(p=>`<option>${esc(p)}</option>`).join('');
 $('media').innerHTML=files.filter(p=>/\.(webp|png|jpe?g|gif|svg|pdf)$/i.test(p)).map(p=>`<button class="tile" data-copy="${esc(p)}">${/pdf$/i.test(p)?'📄 '+esc(p):`<img src="/${esc(p)}" alt="" loading="lazy">`}<br>Copy link</button>`).join('')}
function tab(id){['dash','page','blog','up','code'].forEach(i=>$(i).hidden=i!==id);document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===id))}
const leave=()=>!dirty||confirm('Bina save kiye badlav chhod dein?');

async function openPage(p){const f=await get(p),doc=parse(f.text);page={path:p};$('sel').value=p;picked=null;swaps=[];nodes=[];
 $('s_title').value=doc.title;for(const k in META){const el=doc.querySelector(META[k]);$('s_'+k).value=el?(k==='schema'?el.textContent:el.getAttribute(k==='canonical'?'href':'content')):''}
 $('frame').onload=()=>setTimeout(()=>{const d=$('frame').contentDocument,w=d.createTreeWalker(d.body,4);
  while(w.nextNode()){const n=w.currentNode;if(n.nodeValue.trim()&&!/SCRIPT|STYLE/.test(n.parentNode.tagName))nodes.push([n,n.nodeValue.trim()])}
  d.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important}.reveal,.tl-hide{opacity:1!important;transform:none!important;translate:none!important}[data-pick]{outline:3px solid #f2b84b!important}</style>');
  d.body.contentEditable=true;d.addEventListener('input',()=>dirty=true);
  d.addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault();d.querySelector('[data-pick]')?.removeAttribute('data-pick');picked=e.target;picked.setAttribute('data-pick','')},true)},1800);
 $('frame').src='/'+p+'?edit='+Date.now();dirty=false}
async function savePage(){const src=parse((await get(page.path)).text),c=await content(),missed=[];let changedC=false;
 const schema=$('s_schema').value.trim();if(schema)JSON.parse(schema);
 for(const [n,old] of nodes){const neu=n.nodeValue.trim();if(neu===old||!n.isConnected)continue;let hit=0;
  const w=src.createTreeWalker(src.body,4);while(w.nextNode()){const s=w.currentNode;if(s.nodeValue.trim()===old){s.nodeValue=s.nodeValue.replace(old,()=>neu);hit++}}
  if(swap(c,old,neu)){changedC=true;hit++}if(!hit)missed.push(old)}
 for(const [old,neu] of swaps){src.querySelectorAll('img,a').forEach(e=>{for(const a of['src','href'])if(e.getAttribute(a)===old)e.setAttribute(a,neu)});if(swap(c,old,neu))changedC=true;else if(!src.body.innerHTML.includes(neu))missed.push(old)}
 src.title=$('s_title').value;
 for(const k in META){const v=$('s_'+k).value.trim();let el=src.querySelector(META[k]);if(!v){el?.remove();continue}
  if(!el){el=src.createElement(k==='schema'?'script':k==='canonical'?'link':'meta');if(k==='schema')el.type='application/ld+json';else if(k==='canonical')el.rel=k;else el.name=k;src.head.append(el)}
  if(k==='schema')el.textContent=v.replace(/</g,'\\u003c');else el.setAttribute(k==='canonical'?'href':'content',v)}
 const before=out(parse((await get(page.path)).text));if(out(src)!==before)await save(page.path,out(src));if(changedC)await writeContent(c);
 nodes=nodes.map(([n])=>[n,n.nodeValue.trim()]);swaps=[];dirty=false;
 if(missed.length)say('Save hua, par ye text “Files & code” se badalna hoga: '+missed.join(' | '),true);else say(DONE)}

/* Duplicate / remove the list entry that contains the clicked card */
async function item(remove){if(!picked)return say('Pehle page mein kisi card ya entry par click karein.',true);
 const box=picked.closest('article,li,figure,.metric,.publication,.journey-item')||picked,texts=[...box.querySelectorAll('h2,h3,h4,p,strong,span')].map(e=>e.textContent.trim()).filter(t=>t.length>3);
 if(!texts.length)texts.push(box.textContent.trim());const c=await content();let best=null;
 for(const k in c)if(Array.isArray(c[k]))c[k].forEach((row,i)=>{const s=[].concat(row).join(' ');const score=texts.filter(t=>s.includes(t)).reduce((a,t)=>a+t.length,0);if(score&&(!best||score>best.score))best={k,i,score,row}});
 if(!best)return say('Is jagah ki list nahi mili.',true);
 if(!confirm((remove?'Hataayein: ':'Copy banayein: ')+[].concat(best.row)[0]+' …?'))return;
 if(remove)c[best.k].splice(best.i,1);else c[best.k].splice(best.i+1,0,JSON.parse(JSON.stringify(best.row)));
 await writeContent(c);say(DONE+' 2 minute baad page dobara kholein.')}

async function upload(file){if(file.size>3e6)throw Error('File 3 MB se chhoti honi chahiye.');const path=`assets/uploads/${Date.now()}-${file.name.toLowerCase().replace(/[^a-z0-9.]+/g,'-')}`;await api('file','PUT',{path,content:b64(new Uint8Array(await file.arrayBuffer()))});files.push(path);return path}
function choose(fn){$('chooser').value='';$('chooser').onchange=guard(async()=>{const f=$('chooser').files[0];if(f)await fn(f)});$('chooser').click()}

function clean(html){const d=parse(html);d.querySelectorAll('script,style,meta,link,iframe,object,form,title').forEach(e=>e.remove());d.body.querySelectorAll('*').forEach(e=>{for(const a of[...e.attributes])if(/^on|^class$|^id$/i.test(a.name)||/^\s*javascript:/i.test(a.value))e.removeAttribute(a.name)});return d.body.innerHTML}
const F=['category','title','excerpt',null,'cover',null,null,'mtitle','meta','keyword'];
function openPost(i){const b=i==null?[]:C.blogs[i];post=i==null?null:{i,row:b};F.forEach((id,j)=>{if(id)$(id).value=b[j]||''});if(i==null)$('category').value='Research';
 $('ed').innerHTML=clean(b[5]||'<p><br></p>');$('bh').textContent=post?'Edit post':'New post';$('publish').textContent=post?'Update post':'Publish post';$('delpost').hidden=!post;dirty=false;tab('blog')}
async function sitemap(file,add){if(!files.includes('sitemap.xml'))return;const s=await get('sitemap.xml'),base=s.text.match(/<loc>(https?:\/\/[^/<]+)/)?.[1];if(!base)return;const tag=`<url><loc>${base}/${file}</loc></url>`;let t=s.text.replace(tag,'');if(add)t=t.replace('</urlset>',tag+'</urlset>');if(t!==s.text)await put('sitemap.xml',t,s.sha)}
async function publish(){const [cat,title,short,cover,mt,md,kw]=['category','title','excerpt','cover','mtitle','meta','keyword'].map(i=>$(i).value.trim());
 if(!title||!cat||!short||!($('ed').textContent.trim()||$('ed').querySelector('img,table')))throw Error('Title, category, description aur article zaroori hain.');
 const c=await content();c.blogs??=[];const at=post?c.blogs.findIndex(b=>b[1]===post.row[1]):-1;
 const slug=post?.row[6]||slugify(title)||'post-'+Date.now(),path=`post-${slug}.html`;if(!post&&files.includes(path))throw Error('Is title ki post pehle se hai.');
 const date=post?.row[3]||new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'long',year:'numeric'}),body=clean($('ed').innerHTML),desc=md||short;
 const ld=JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting',headline:title,description:desc,author:{'@type':'Person',name:c.name}}).replace(/</g,'\\u003c');
 await save(path,`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(mt||title)}</title><meta name="description" content="${esc(desc)}"><meta name="keywords" content="${esc(kw)}"><link rel="stylesheet" href="assets/site.css"><link rel="stylesheet" href="assets/enhance.css"><script type="application/ld+json">${ld}</script></head>\n<body data-page="blog"><div id="header"></div><main><section class="inner-hero"><div class="container"><p>${esc(cat)} · ${esc(date)}</p><h1>${esc(title)}</h1></div></section><article style="max-width:780px;margin:36px auto;padding:0 20px;line-height:1.8">${cover?`<img src="${esc(cover)}" alt="${esc(title)}" style="width:100%;border-radius:16px">`:''}${body}<p><a href="blog.html">Back to Blog</a></p></article></main><div id="footer"></div><script src="assets/content.js"></script><script src="assets/site.js"></script><script src="assets/enhance.js"></script></body></html>\n`);
 const row=[cat,title,short,date,cover,body,slug,mt,md,kw];if(at>=0)c.blogs[at]=row;else c.blogs.unshift(row);
 await writeContent(c);await sitemap(path,true);await list();openPost(c.blogs.indexOf(row));say(DONE)}

$('login').onsubmit=guard(async()=>{repo=$('repo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$|\/$/g,'');token=$('pw').value.trim();branch='';prefix='';
 await list();localStorage.setItem('repo',repo);sessionStorage.setItem('gt',token);$('pw').value='';$('msg').hidden=true;tab('dash')});
$('logout').onclick=()=>{if(!leave())return;sessionStorage.removeItem('gt');dirty=false;location.reload()};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=guard(async()=>{const t=b.dataset.tab;if(t==='page'&&!page)await openPage('index.html');if(t==='blog'&&!post&&!$('ed').innerHTML)return openPost(null);tab(t)}));
document.addEventListener('click',e=>{const o=e.target.closest('[data-open]'),c=e.target.closest('[data-copy]'),p=e.target.closest('[data-post]');
 if(c)navigator.clipboard.writeText(c.dataset.copy).then(()=>say('Link copy ho gaya: '+c.dataset.copy));
 if(p&&leave())openPost(+p.dataset.post);
 if(o&&leave())openPage(o.dataset.open).then(()=>tab('page')).catch(x=>say(x.message,true))});
$('sel').onchange=guard(async()=>{if(leave())await openPage($('sel').value);else $('sel').value=page.path});
['s_title','s_description','s_keywords','s_robots','s_canonical','s_schema','title','category','excerpt','cover','mtitle','meta','keyword','ed','src'].forEach(i=>$(i).addEventListener('input',()=>dirty=true));
$('savepage').onclick=guard(savePage);$('dup').onclick=guard(()=>item(false));$('rm').onclick=guard(()=>item(true));
$('img').onclick=()=>{if(!picked)return say('Pehle page mein image ya card par click karein.',true);
 const w=$('frame').contentWindow;let el=picked,old=el.tagName==='IMG'?el.getAttribute('src'):null,css=false;
 for(;!old&&el&&el!==w.document.body;el=el.parentElement){const m=w.getComputedStyle(el,'::before').backgroundImage.match(/url\("([^"]+)"\)/);if(m){old=m[1];css=true;break}}
 if(!old)return say('Yahan badalne wali image nahi mili.',true);
 choose(async f=>{const neu=await upload(f);
  if(!css){picked.setAttribute('src',neu);swaps.push([old,neu]);dirty=true;return say('Upload ho gayi. Save & publish dabayein.')}
  const file=old.split('?')[0].split('/').pop(),ext=old.startsWith(location.origin)?null:old;const c=await content(),sheet=await get('assets/enhance.css');
  let hit=swap(c,ext||old.replace(location.origin+'/',''),neu);if(hit)await writeContent(c);
  const key=ext||file,esc2=key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),css2=sheet.text.replace(new RegExp(`url\\((["']?)(?:${esc2}|(?:\\.\\./|assets/)?${esc2})\\1\\)`,'g'),`url("${neu.replace('assets/','')}")`);
  if(css2!==sheet.text){await put('assets/enhance.css',css2,sheet.sha);hit++}
  say(hit?DONE:'Ye photo badal nahi payi. Files & code se badlein.',!hit)})};
$('link').onclick=()=>{const a=picked?.closest('a');if(!a)return say('Pehle page mein link ya button par click karein.',true);const old=a.getAttribute('href'),v=prompt('Link address',old);if(v&&v!==old&&!/^\s*javascript:/i.test(v)){a.setAttribute('href',v);swaps.push([old,v]);dirty=true}};
$('newpost').onclick=()=>{if(leave())openPost(null)};$('publish').onclick=guard(publish);
$('delpost').onclick=guard(async()=>{if(!confirm('Ye post delete karein?'))return;const c=await content(),slug=post.row[6];c.blogs=c.blogs.filter(b=>b[1]!==post.row[1]);await writeContent(c);const p=`post-${slug}.html`;if(slug&&files.includes(p)){await del(p);await sitemap(p,false)}dirty=false;await list();openPost(null);tab('dash');say(DONE)});
$('newpage').onclick=guard(async()=>{const t=prompt('Naye page ka naam');if(!t)return;const p=slugify(t)+'.html';if(files.includes(p))throw Error('Ye page pehle se hai.');const d=parse((await get('contact.html')).text);d.title=t;d.body.dataset.page=slugify(t);d.querySelector('main').innerHTML=`<section class="inner-hero"><div class="container"><h1>${esc(t)}</h1></div></section><section class="section"><div class="container"><p>Yahan apna text likhein.</p></div></section>`;await save(p,out(d));await list();say('Page ban gaya. 2 minute baad kholein. Menu mein jodne ke liye content.js mein menu badlein.')});
$('delpage').onclick=guard(async()=>{if(page.path==='index.html')throw Error('Home page delete nahi ho sakta.');if(!confirm(page.path+' delete karein?'))return;await del(page.path);page=null;dirty=false;await list();tab('dash')});
$('file').onchange=guard(async()=>{$('src').value=$('file').value?(await get($('file').value)).text:''});
$('savecode').onclick=guard(async()=>{const p=$('file').value;if(!p)throw Error('File chunein.');await save(p,$('src').value);dirty=false;say(DONE)});
$('upload').onclick=guard(async()=>{const f=$('pick').files[0];if(!f)throw Error('File chunein.');await upload(f);await list();say('Upload ho gaya.')});
document.querySelectorAll('[data-cmd]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{document.execCommand(b.dataset.cmd);dirty=true}});
document.addEventListener('selectionchange',()=>{const s=getSelection();if(s.rangeCount&&$('ed').contains(s.anchorNode))range=s.getRangeAt(0).cloneRange()});
const exec=(c,v)=>{$('ed').focus();if(range){const s=getSelection();s.removeAllRanges();s.addRange(range)}document.execCommand(c,false,v);dirty=true};
$('block').onchange=()=>exec('formatBlock',$('block').value);$('color').oninput=()=>exec('foreColor',$('color').value);
$('alink').onclick=()=>{const v=prompt('Link (https://…)');if(v&&!/^\s*javascript:/i.test(v))exec('createLink',v)};
$('aimg').onclick=()=>choose(async f=>exec('insertImage',await upload(f)));
$('atable').onclick=()=>exec('insertHTML','<table style="border-collapse:collapse;width:100%"><tr><th>Heading</th><th>Heading</th></tr><tr><td>Text</td><td>Text</td></tr></table><p><br></p>');
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
$('repo').value=repo;if(token&&repo)list().then(()=>tab('dash')).catch(()=>show(false));else show(false);
