(()=>{
const $=id=>document.getElementById(id);
const el=(t,p={},...k)=>{const n=Object.assign(document.createElement(t),p);n.append(...k);return n};
const btn=(t,f,c='')=>el('button',{type:'button',textContent:t,onclick:f,className:c});
const say=t=>$('msg').textContent=t;
const C=window.SITE_CONTENT||(window.SITE_CONTENT={});
C.blogs??=[];C.publications??=[];C.media??=[];C.menu??=[ ['Home','index.html'],['About','about.html'],['Professional Journey','journey.html'],['Publications','publications.html'],['Blog','blog.html'],['Media','media.html'],['Contact','contact.html'] ];
C.menu??=[['Home','index.html'],['About','about.html'],['Professional Journey','journey.html'],['Publications','publications.html'],['Blog','blog.html'],['Media','media.html'],['Contact','contact.html']];
const PAGES=[['index.html','Home'],['about.html','About'],['journey.html','Journey'],['publications.html','Publications'],['blog.html','Blog'],['media.html','Media'],['contact.html','Contact']];
const COLS={menu:['Menu name','Link'],facts:['Number','Label'],qualifications:['Degree','Year / University','Details'],interests:['No.','Title','Details'],publications:['Year','Title','Journal','Link'],media:['Caption','Image','Category'],journey:['Title','Details'],roles:['Title','Details'],approach:['No.','Title','Details'],phd:['Scholar · Year','Thesis'],themes:['Theme / Topic','Details'],administrative:['Position / Responsibility','Institution / Period','Details'],professionalBodies:['Body / Association','Role / Membership','Year / Details'],conferences:['Conference / Event','Role / Location','Date / Details'],visits:['Country / Institution','Purpose','Year / Details'],researchProjects:['Project title','Role / Funding','Period / Details','Link'],books:['Year','Book title','Publisher','Link'],chapters:['Year','Chapter title','Book / Publisher','Link'],awards:['Year','Award / Recognition','Awarding body','Details'],memberships:['Association / Body','Membership / Role','Details'],lectures:['Lecture / Talk','Event / Institution','Date / Details'],mentorship:['Programme / Activity','Details'],videos:['Title','Video URL','Description'],testimonials:['Name / Designation','Quote','Organisation'],blogs:['Category','Title','Short text','Date','Image','Article','Page address (slug)','Meta title','Meta description','Meta keywords']};
const NAMES={menu:'Top menu',facts:'Numbers',qualifications:'Qualifications',interests:'Research interests',publications:'Publications',media:'Gallery',journey:'Journey',roles:'Leadership',approach:'Teaching philosophy',phd:'Ph.D. guided',themes:'M.Pharm themes',blogs:'Blog posts',administrative:'Administrative experience',professionalBodies:'Professional bodies',conferences:'Conferences',visits:'Visits abroad',researchProjects:'Research projects',books:'Books',chapters:'Book chapters',awards:'Awards & honours',memberships:'Professional memberships',lectures:'Lectures & talks',mentorship:'Student mentorship',videos:'Videos',testimonials:'Testimonials',name:'Name',role:'Designation',institution:'Institution',email:'Email',heroText:'Home intro line',biography:'Biography',aboutText:'About text',portrait:'Main photo'};
const IDS={metrics:'facts',interests:'interests',publications:'publications',roles:'roles',qualifications:'qualifications',journey:'journey',blogs:'blogs',media:'media'};
const PHOTOS={facts:'Contributions',interests:'Research Interests',qualifications:'Qualifications',roles:'Leadership',approach:'Teaching'};
const docs={},files={};let logged=false,view='index.html',tab='content';
const dirty=(path,text)=>files[path]=text;
const saveContent=()=>dirty('assets/content.js','/* Edit from admin.html */\nwindow.SITE_CONTENT = '+JSON.stringify(C,null,2)+';\n');
const savePage=f=>dirty(f,()=>'<!doctype html>\n'+docs[f].documentElement.outerHTML);
let php=false,prefix='';
const gh=p=>`https://api.github.com/repos/${$('repo').value.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$|\/$/g,'')}/${p}`;
const auth=()=>php?{'X-Admin-Password':$('token').value}:{Authorization:'Bearer '+$('token').value.trim()};
const api=async(path,opt={})=>{const url=php?'save.php?path='+encodeURIComponent(path):gh('contents/'+prefix+path);
 const r=await fetch(url,{...opt,method:php&&opt.method?'POST':opt.method||'GET',cache:'no-store',headers:auth()});
 if(r.status===404&&!opt.method)return null;
 if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(php?(j.message||'Server error '+r.status):({401:'Token galat ya expire ho gaya hai.',403:'Token ko “Contents: Read and write” permission dein.',404:'Repo nahi mila ya token ko is repo ka access nahi hai.'}[r.status]||'GitHub error '+r.status+': '+(j.message||'')))}
 return r.json()};
const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
const dec=j=>new TextDecoder().decode(Uint8Array.from(atob(j.content.replace(/\n/g,'')),c=>c.charCodeAt(0)));
const read=async f=>{if(f in files)return typeof files[f]==='function'?files[f]():files[f];if(logged){const j=await api(f);return j?dec(j):''}const r=await fetch(f,{cache:'no-store'});return r.ok?r.text():''};
const upload=async file=>{if(!logged)throw Error('Photo upload ke liye pehle login karein, ya image ka link likhein.');if(file.size>900000)throw Error('Photo 900 KB se chhoti honi chahiye.');
 const p=`assets/uploads/${Date.now()}.${file.type.split('/')[1]}`;await api(p,{method:'PUT',body:JSON.stringify({message:'Upload image',content:b64(new Uint8Array(await file.arrayBuffer()))})});return p};

function field(label,value,set,kind){
 const long=kind==='long'||String(value??'').length>70,i=el(long?'textarea':'input',{value:value??''});if(long)i.rows=4;
 const w=el('label',{},label,i);i.oninput=()=>set(i.value);
 if(kind==='image'){const pv=el('img',{className:'pv',src:value||'',hidden:!value,alt:''}),f=el('input',{type:'file',accept:'image/*'});
  i.oninput=()=>{set(i.value);pv.src=i.value;pv.hidden=!i.value};
  f.onchange=async()=>{if(!f.files[0])return;try{say('Uploading…');i.value=await upload(f.files[0]);i.oninput();say('Photo upload ho gayi. Publish dabayein.')}catch(e){say(e.message)}};w.append(pv,f)}
 return w}
const clean=h=>{
 const d=new DOMParser().parseFromString(h,'text/html');
 d.querySelectorAll('script,style,iframe,object,embed,form, input,button').forEach(n=>n.remove());
 const allowedStyle=['color','background-color','font-size','font-family','font-weight','font-style','text-align','text-decoration','line-height','margin-left','margin-right'];
 d.body.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{
  const k=a.name.toLowerCase(),v=a.value.trim();
  if(k.startsWith('on')||k==='srcdoc'){n.removeAttribute(a.name);return;}
  if(k==='style'){
   const safe=v.split(';').map(x=>x.trim()).filter(Boolean).filter(rule=>{const i=rule.indexOf(':');if(i<1)return false;const prop=rule.slice(0,i).trim().toLowerCase(),val=rule.slice(i+1).trim();return allowedStyle.includes(prop)&&!/(url\s*\(|expression\s*\(|javascript:|behavior:)/i.test(val)}).join(';');
   if(safe)n.setAttribute('style',safe);else n.removeAttribute('style');return;
  }
  if(['href','src'].includes(k)&&/^(\s*javascript:|\s*data:)/i.test(v)){n.removeAttribute(a.name);return;}
  if(!['href','src','alt','title','target','rel','colspan','rowspan','width','height','class','style'].includes(k))n.removeAttribute(a.name);
 }));
 d.body.querySelectorAll('a[href]').forEach(a=>{a.setAttribute('rel','noopener noreferrer');if(a.getAttribute('target')==='_blank')a.setAttribute('target','_blank')});
 return d.body.innerHTML;
};
function editor(value,set){
 const wrap=el('div',{className:'rte-wrap'}),label=el('div',{className:'rte-label',textContent:'BLOG ARTICLE · FORMATTED CONTENT'}),bar=el('div',{className:'rte-toolbar'});
 const box=el('div',{className:'rte',contentEditable:'true',spellcheck:true,innerHTML:clean(value||'')}),hint=el('div',{className:'editor-hint',textContent:'Formatting is saved as rich text. Use headings, paragraphs, lists, links, images and tables. Preview below matches the saved article content.'});
 const preview=el('div',{className:'preview-pane'}),previewTitle=el('h3',{textContent:'Live article preview'}),previewBody=el('div',{className:'preview-content'});preview.append(previewTitle,previewBody);preview.hidden=true;
 let savedRange=null;const remember=()=>{const sel=getSelection();if(sel&&sel.rangeCount)savedRange=sel.getRangeAt(0).cloneRange()};box.addEventListener('keyup',remember);box.addEventListener('mouseup',remember);box.addEventListener('input',()=>{set(clean(box.innerHTML));if(!preview.hidden)previewBody.innerHTML=clean(box.innerHTML)});
 const run=(cmd,arg)=>{box.focus();if(savedRange){const sel=getSelection();sel.removeAllRanges();sel.addRange(savedRange)}document.execCommand(cmd,false,arg??null);remember();set(clean(box.innerHTML));if(!preview.hidden)previewBody.innerHTML=clean(box.innerHTML)};
 const tool=(label,cmd,arg,title)=>{const b=btn(label,()=>{const x=typeof arg==='function'?arg():arg;if(typeof arg==='function'&&x===null)return;run(cmd,x)});b.title=title||label;bar.append(b)};
 tool('B','bold',null,'Bold');tool('I','italic',null,'Italic');tool('U','underline',null,'Underline');tool('S','strikeThrough',null,'Strikethrough');
 bar.append(el('span',{className:'tool-sep'}));
 const format=el('select',{title:'Text style'});[['Paragraph','p'],['Heading 1','h1'],['Heading 2','h2'],['Heading 3','h3'],['Quote','blockquote'],['Preformatted','pre']].forEach(([t,v])=>format.append(el('option',{value:v,textContent:t})));format.onchange=()=>run('formatBlock',format.value);bar.append(format);
 bar.append(el('span',{className:'tool-sep'}));tool('• List','insertUnorderedList');tool('1. List','insertOrderedList');tool('↤','outdent');tool('↦','indent');
 bar.append(el('span',{className:'tool-sep'}));tool('Left','justifyLeft');tool('Center','justifyCenter');tool('Right','justifyRight');
 bar.append(el('span',{className:'tool-sep'}));tool('Link','createLink',()=>{const u=prompt('Paste full link (https://…)');return u&&/^https?:\/\//i.test(u)?u:null});tool('Unlink','unlink');
 tool('Image','insertImage',()=>{const u=prompt('Image URL or website image path:');return u&&!/^\s*javascript:/i.test(u)?u:null});
 tool('Table','insertHTML',()=>'<table><tbody><tr><th>Heading</th><th>Heading</th></tr><tr><td>Text</td><td>Text</td></tr></tbody></table>');
 bar.append(el('span',{className:'tool-sep'}));tool('Undo','undo');tool('Redo','redo');tool('Clear','removeFormat');
 const actions=el('div',{className:'bar'},btn('Show preview',()=>{preview.hidden=!preview.hidden;if(!preview.hidden){previewBody.innerHTML=clean(box.innerHTML);actions.firstChild.textContent='Hide preview'}else actions.firstChild.textContent='Show preview'}));
 wrap.append(label,bar,box,hint,actions,preview);return wrap;
}
const slug=s=>String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
const photoRow=(sec,n)=>{let r=C.cardPhotos?.find(x=>x[0]===sec&&+x[1]===n);return {value:r?.[2]||'',set:v=>{C.cardPhotos??=[];if(!r)C.cardPhotos.push(r=[sec,String(n),'']);r[2]=v;saveContent()}}};

let open=null;
function list(key){
 const d=el('details',{},el('summary',{textContent:'📋 '+(NAMES[key]||key)})),body=el('div');d.append(body);
 const draw=()=>{const v=C[key]??=[],cols=COLS[key];body.replaceChildren();
  v.forEach((row,n)=>{const ti=Array.isArray(row)?(row[{facts:1,interests:1,publications:1,blogs:1,approach:1}[key]||0]||'Nayi entry'):(row||'Nayi entry');const box=el('details',{className:'row',open:open===row&&Array.isArray(row)||!row},el('summary',{textContent:`${n+1}. ${String(ti).slice(0,70)}`}));
   if(cols)cols.forEach((c,j)=>{const set=x=>{row[j]=key==='blogs'&&j===6?slug(x):x;saveContent()};
     if(key==='blogs'&&j===5)box.append(editor(row[j],set));else box.append(field(c,row[j],set,c==='Image'?'image':''))});
   else box.append(field('Text',row,x=>{v[n]=x;saveContent()}));
   if(PHOTOS[key]){const p=photoRow(PHOTOS[key],n+1);box.append(field('Card photo',p.value,p.set,'image'))}
   const move=to=>{v.splice(to,0,v.splice(n,1)[0]);
     if(PHOTOS[key]){const a=v.map((_,i)=>photoRow(PHOTOS[key],i+1).value),m=a.splice(n,1)[0];a.splice(to,0,m);a.forEach((x,i)=>photoRow(PHOTOS[key],i+1).set(x))}saveContent();draw()};
   const bar=el('div',{className:'bar'});if(n)bar.append(btn('↑ Upar',()=>move(n-1)));if(n<v.length-1)bar.append(btn('↓ Neeche',()=>move(n+1)));
   bar.append(btn('Delete',()=>{if(!confirm('Delete karein?'))return;if(PHOTOS[key])for(let i=n+1;i<=v.length;i++)photoRow(PHOTOS[key],i).set(i<v.length?photoRow(PHOTOS[key],i+1).value:'');v.splice(n,1);saveContent();draw()}));
   box.append(bar);body.append(box)});
  body.append(el('div',{className:'bar'},btn('+ Naya add karein',()=>{v.push(open=cols?cols.map(()=>''):'');saveContent();draw()},'main')))};
 draw();return d}

const TAG={H1:'Main heading',H2:'Heading',H3:'Sub heading',P:'Paragraph',A:'Button / link',LI:'List item',SPAN:'Small text',LABEL:'Form label',BUTTON:'Button',SMALL:'Small text',STRONG:'Bold text',DIV:'Text'};
function walk(node,out,f,seen){
 for(const n of node.children){
  if(/^(SCRIPT|STYLE|INPUT|TEXTAREA|BR)$/.test(n.tagName)||['header','footer'].includes(n.id))continue;
  const key=n.dataset.list||n.dataset.tiles||n.dataset.chips||IDS[n.id]||(f==='about.html'&&n.matches('.cards-grid:not([id])')?'approach':'');
  if(key){out.append(list(key));continue}
  const c=n.dataset.c;if(c){if(!seen.has(c)){seen.add(c);out.append(field(NAMES[c]||c,C[c],x=>{C[c]=x;saveContent()}))}continue}
  if(n.tagName==='IMG'){out.append(field('Image',n.getAttribute('src'),x=>{n.setAttribute('src',x);savePage(f)},'image'),field('Image description (alt)',n.alt,x=>{n.alt=x;savePage(f)}));continue}
  const inline=[...n.children].every(k=>/^(EM|STRONG|B|I|BR|SPAN)$/.test(k.tagName)&&!k.dataset.c);
  if(TAG[n.tagName]&&inline&&n.textContent.trim()){const html=n.children.length>0;
    out.append(field(TAG[n.tagName]+(html?' (<em> = golden style)':''),html?n.innerHTML.trim():n.textContent.trim(),x=>{if(html)n.innerHTML=clean(x);else n.textContent=x;savePage(f)}));
    if(n.tagName==='A')out.append(field('Link address',n.getAttribute('href'),x=>{n.setAttribute('href',x);savePage(f)}));continue}
  walk(n,out,f,seen)}}

const meta=(doc,name)=>doc.querySelector(`meta[name="${name}"]`);
const setMeta=(doc,name,v)=>{let m=meta(doc,name);if(!m){m=doc.createElement('meta');m.name=name;doc.head.append(m)}m.content=v};
function seo(f,doc){
 const box=el('div',{className:'card'}),ch=()=>savePage(f);
 box.append(field('Meta title',doc.title,v=>{doc.title=v;ch()}),field('Meta description (150–160 letters)',meta(doc,'description')?.content,v=>{setMeta(doc,'description',v);ch()},'long'),field('Meta keywords (comma se alag karein)',meta(doc,'keywords')?.content,v=>{setMeta(doc,'keywords',v);ch()}));
 box.append(field('Canonical URL',doc.querySelector('link[rel=canonical]')?.getAttribute('href'),v=>{let l=doc.querySelector('link[rel=canonical]');if(!l){l=doc.createElement('link');l.rel='canonical';doc.head.append(l)}l.setAttribute('href',v);ch()}));
 let s=doc.querySelector('script[type="application/ld+json"]');const note=el('small');
 box.append(field('Schema (JSON-LD)',s?.textContent,v=>{try{if(v.trim())JSON.parse(v)}catch{note.textContent='JSON galat hai, abhi save nahi hua.';return}note.textContent='Schema sahi hai.';if(!s){s=doc.createElement('script');s.type='application/ld+json';doc.head.append(s)}s.textContent=v.replace(/</g,'\\u003c');ch()},'long'),note);
 const t=doc.getElementById('adm-banner');
 box.append(field('Top banner image (khali = purani)',t?.dataset.src,v=>{let x=doc.getElementById('adm-banner');if(!x){x=doc.createElement('style');x.id='adm-banner';doc.head.append(x)}x.dataset.src=v;x.textContent=v?`body .inner-hero,body .hero{background:linear-gradient(90deg,#f7fbfef2 35%,#f7fbfe55),url("${v.replace(/["\\<\n]/g,'')}") center/cover}`:'';ch()},'image'));
 return box}

function filesView(){
 const box=el('div',{className:'card'}),url=()=>(C.siteUrl||'').replace(/\/+$/,'');
 box.append(field('Website ka address (https://www.example.com)',C.siteUrl,v=>{C.siteUrl=v;saveContent()}));
 for(const name of ['robots.txt','sitemap.xml']){const w=el('div');box.append(w);
  read(name).then(text=>{const f=field(name,text,v=>dirty(name,v),'long'),i=f.querySelector('textarea,input');
   w.append(f,btn('Auto banayein',()=>{if(!url())return say('Pehle website ka address likhein.');
    const pages=[...PAGES.map(p=>p[0]),...C.blogs.filter(b=>b[6]).map(b=>`post-${b[6]}.html`)];
    i.value=name==='robots.txt'?`User-agent: *\nAllow: /\nDisallow: /admin.html\n\nSitemap: ${url()}/sitemap.xml\n`:`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p=>`  <url><loc>${url()}/${p==='index.html'?'':p}</loc></url>`).join('\n')}\n</urlset>\n`;i.oninput()}))})}
 return box}

const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function posts(){
 const used=new Set();
 C.blogs.forEach((b,n)=>{let s=b[6]||slug(b[1])||'post-'+(n+1);while(used.has(s))s+='-2';used.add(s);b[6]=s});saveContent();
 for(const b of C.blogs){const [cat,title,short,date,img,body,s,mt,md,mk]=b;
  const ld=JSON.stringify({'@context':'https://schema.org','@type':'BlogPosting',headline:title,description:md||short,author:{'@type':'Person',name:C.name}}).replace(/</g,'\\u003c');
  dirty(`post-${s}.html`,`<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(mt||title)}</title><meta name="description" content="${esc(md||short)}"><meta name="keywords" content="${esc(mk)}">${C.siteUrl?`<link rel="canonical" href="${esc(C.siteUrl.replace(/\/+$/,''))}/post-${s}.html">`:''}<link rel="stylesheet" href="assets/site.css"><link rel="stylesheet" href="assets/enhance.css"><script type="application/ld+json">${ld}</script></head>\n<body data-page="blog"><div id="header"></div><main><section class="inner-hero"><div class="container"><p>${esc([cat,date].filter(Boolean).join(' · '))}</p><h1>${esc(title)}</h1></div></section><article style="max-width:780px;margin:36px auto;padding:0 20px;line-height:1.8">${img?`<img src="${esc(img)}" alt="${esc(title)}" style="width:100%;border-radius:16px">`:''}${clean(body||esc(short))}<p><a href="blog.html">Back to Blog</a></p></article></main><div id="footer"></div><script src="assets/content.js"></script><script src="assets/site.js"></script><script src="assets/enhance.js"></script></body></html>\n`)}}

const PH=[];const ph=(g,l,s)=>PH.push([g,l,s]);
['about','journey','publications','blog','media','contact'].forEach(p=>ph('Page top banners',p+' page banner',`[data-page=${p}] .inner-hero`));
for(let i=1;i<=6;i++)ph('Professional Journey photos','Journey entry '+i,`.journey-item:nth-child(${i})::after`);
for(let i=1;i<=4;i++)ph('Ph.D. thesis cards','Thesis card '+i,`.tiles article:nth-child(${i})::before`);
['Administration','Professional bodies','Conferences','Visits abroad'].forEach((t,i)=>ph('About tabs',t+' tab',`.cv-tabs .tabbar button:nth-child(${i+1})::before`));
['administrative','professionalBodies','conferences','visits'].forEach(k=>ph('About list side photos',NAMES[k],`[data-page=about] .cv-tabs [data-list=${k}]::before`));
['1st, 4th…','2nd, 5th…','3rd, 6th…'].forEach((t,i)=>ph('Publication thumbnails',t+' publication',`.publication:nth-child(3n${['+1','+2',''][i]})::before`));
ph('Other photos','Contact box photo','[data-page=contact] .contact-panel::before');ph('Other photos','Home bottom banner','.lead-banner');
const UI={footerText:['Footer: introduction line','Teaching, research and mentorship in pharmaceutical sciences.'],footerLinks:['Footer: links heading','Explore'],footerContact:['Footer: contact heading','Get in touch'],footerDept:['Footer: department','Department of Pharmaceutical Sciences'],footerRights:['Footer: copyright line','All rights reserved.'],tab1:['About tab 1','Administration'],tab2:['About tab 2','Professional bodies'],tab3:['About tab 3','Conferences'],tab4:['About tab 4','Visits abroad'],readMore:['Blog: button text','Read more'],search:['Blog: search box text','Search posts']};
const card=(title,...k)=>el('details',{},el('summary',{textContent:title}),...k);
function photos(){C.photos??={};return [...new Set(PH.map(p=>p[0]))].map(g=>card(g,...PH.filter(p=>p[0]===g).map(([,l,s])=>field(l+' (khali = purani photo)',C.photos[s],v=>{C.photos[s]=v;saveContent()},'image'))))}
function texts(){C.ui??={};return el('div',{className:'card'},...Object.entries(UI).map(([k,[l,d]])=>field(l,C.ui[k]??d,v=>{C.ui[k]=v;saveContent()})))}
async function show(){
 [...$('menu').children].forEach(b=>b.classList.toggle('on',b.dataset.k===view));
 const v=$('view'),cur=view;
 if(!logged){v.replaceChildren(el('div',{className:'card'},el('p',{textContent:'Editing shuru karne ke liye pehle upar login karein.'})));return}
v.replaceChildren(el('p',{textContent:'Loading…'}));
 const head=(t,s)=>[el('h2',{textContent:t}),el('p',{className:'hint',textContent:s})];
 if(cur==='photos'){v.replaceChildren(...head('Design photos','Background aur card ke peeche wali photos.'),...photos());return}
 if(cur==='texts'){v.replaceChildren(...head('Footer aur button texts','Jo text har page par fixed dikhta hai.'),texts());return}
 if(cur==='posts'){v.replaceChildren(...head('Blog studio','Create and format complete articles. Your headings, paragraphs, lists, links, images and text styling are retained in the published article.'),list('blogs'));v.querySelector('details').open=true;return}
 if(COLS[cur]){v.replaceChildren(...head(NAMES[cur]||cur,'Add, edit, reorder or remove entries. Changes are staged until you publish.'),list(cur));v.querySelector('details').open=true;return}
 if(cur==='settings'){C.siteSettings??={};v.replaceChildren(...head('Website settings','Manage core identity and contact details.'),el('div',{className:'card'},...['name','role','institution','email','siteUrl','portrait'].map(k=>field(NAMES[k]||k,C[k],x=>{C[k]=x;saveContent()},k==='portrait'?'image':''))));return}
 if(cur==='common'){v.replaceChildren(el('h2',{textContent:'Header, footer aur profile'}),list('menu'),el('div',{className:'card'},...['name','role','institution','email','portrait'].map(k=>field(NAMES[k],C[k],x=>{C[k]=x;saveContent()},k==='portrait'?'image':''))));return}
 if(cur==='seo'||cur==='robots'){v.replaceChildren(el('h2',{textContent:cur==='seo'?'Page SEO':'Robots & Sitemap'}),filesView());return}
 if(!docs[cur]){const text=await read(cur);if(!text){v.replaceChildren(el('p',{textContent:'Page load nahi hua. Website ko online ya local server par kholein, ya login karein.'}));return}docs[cur]=new DOMParser().parseFromString(text,'text/html')}
 if(cur!==view)return;const doc=docs[cur],body=el('div');
 const tabs=el('div',{className:'bar'},btn('Page content',()=>{tab='content';show()},tab==='content'?'on':''),btn('SEO settings',()=>{tab='seo';show()},tab==='seo'?'on':''));
 if(tab==='seo')body.append(seo(cur,doc));else{
  const seen=new Set(),root=doc.querySelector('main')||doc.body;let n=0;
  for(const sec of [...root.children]){if(/^(SCRIPT|STYLE)$/.test(sec.tagName)||['header','footer'].includes(sec.id))continue;
   const inner=el('div');walk({children:[sec]},inner,cur,seen);if(!inner.children.length)continue;
   const title=sec.querySelector('h1,h2')?.textContent.trim()||sec.textContent.trim().slice(0,45)||'List';
   const hide=btn(sec.hidden?'Section dikhayein':'Section chhupayein',()=>{sec.hidden=!sec.hidden;savePage(cur);hide.textContent=sec.hidden?'Section dikhayein':'Section chhupayein'});
   body.append(el('details',{},el('summary',{textContent:`${++n}. ${title}`}),inner,el('div',{className:'bar'},hide)))}}
 v.replaceChildren(el('h2',{textContent:PAGES.find(p=>p[0]===cur)[1]+' page'}),el('a',{href:cur,target:'_blank',className:'hint',textContent:'Live page dekhein'}),tabs,body)}

let num=0;for(const [group,items] of [['Website pages',PAGES],['Academic content',[['researchProjects','Research projects'],['publications.html','Publications page'],['books','Books'],['chapters','Book chapters'],['awards','Awards & honours'],['phd','Ph.D. guided'],['themes','M.Pharm themes']]],['Professional profile',[['administrative','Administration'],['professionalBodies','Professional bodies'],['conferences','Conferences'],['visits','International visits'],['memberships','Memberships'],['lectures','Lectures & talks'],['mentorship','Student mentorship']]],['Website content',[['posts','Blog studio'],['media.html','Media gallery'],['videos','Videos'],['photos','Design photos'],['common','Navigation & profile'],['texts','Footer & labels'],['settings','Website settings']]],['SEO & tools',[['seo','Page SEO'],['robots','Robots & Sitemap']]]]){
 $('menu').append(el('h5',{textContent:group}));for(const [k,t] of items){const b=btn(`${++num}. ${t}`,()=>{view=k;tab='content';$('find').value='';show()});b.dataset.k=k;$('menu').append(b)}}
$('find').oninput=()=>{const q=$('find').value.toLowerCase().trim();
 $('view').querySelectorAll('label').forEach(l=>{const hit=!q||(l.textContent+' '+(l.querySelector('input,textarea')?.value||'')).toLowerCase().includes(q);l.hidden=!hit;if(q&&hit)for(let p=l.parentElement;p&&p!==$('view');p=p.parentElement)if(p.tagName==='DETAILS')p.open=true})};
setInterval(()=>{const n=Object.keys(files).length;$('count').textContent=n?n+' file(s) publish hona baaki':'Sab saved'},800);
$('login').onclick=async()=>{
 if(!$('token').value)return say(php?'Password likhein.':'Token likhein.');
 try{say('Login ho raha hai…');prefix='';let j=await api('assets/content.js');
  if(!j&&!php){const r=await fetch(gh('git/trees/HEAD?recursive=1'),{headers:auth()});if(!r.ok)throw Error('Repo nahi mila. username/repo aur token ka access check karein.');
   const hit=(await r.json()).tree.find(x=>x.path.endsWith('assets/content.js'));if(hit){prefix=hit.path.slice(0,-'assets/content.js'.length);j=await api('assets/content.js')}}
  if(!j)throw Error('Website ki assets/content.js file nahi mili. Sahi repo / folder check karein.');
  const w={};new Function('window',dec(j))(w);Object.assign(C,w.SITE_CONTENT);logged=true;
  localStorage.setItem('repo',$('repo').value);$('loginbox').open=false;say('Login ho gaya. Ab badlav karein aur “Publish” dabayein.');show()}catch(e){say(e.message)}};
const prepare=()=>{if('assets/content.js' in files)posts()};
$('pub').onclick=async()=>{if(!logged)return say('Publish ke liye login karein.');$('pub').disabled=true;
 try{prepare();for(const p of Object.keys(files)){say('Publishing '+p+'…');const old=await api(p),text=typeof files[p]==='function'?files[p]():files[p];
   await api(p,{method:'PUT',body:JSON.stringify({message:'Update '+p,sha:old?.sha,content:b64(new TextEncoder().encode(text))})});delete files[p]}
  say('Publish ho gaya. Website 1–2 minute mein update hogi.')}catch(e){say(e.message)}$('pub').disabled=false};
$('dl').onclick=()=>{prepare();const all=Object.entries(files);if(!all.length)return say('Koi badlav nahi hai.');all.forEach(([p,t])=>el('a',{href:URL.createObjectURL(new Blob([typeof t==='function'?t():t])),download:p.split('/').pop()}).click());say(all.length+' files download hui. content.js ko assets folder mein rakhein.')};
addEventListener('beforeunload',e=>{if(Object.keys(files).length)e.preventDefault()});
$('repo').value=localStorage.getItem('repo')||'';
fetch('save.php?ping=1',{cache:'no-store'}).then(r=>r.json()).then(j=>{if(j.php){php=true;$('repo').parentElement.hidden=true;$('token').parentElement.firstElementChild.textContent='Admin password'}}).catch(()=>{}).finally(show);
})();
