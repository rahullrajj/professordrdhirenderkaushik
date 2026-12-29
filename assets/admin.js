(()=>{
const $=i=>document.getElementById(i),el=(t,p={},...k)=>{const n=Object.assign(document.createElement(t),p);n.append(...k);return n};
let C=window.SITE_CONTENT,sha,dirty=false,page=0;
const say=t=>{$('msg').textContent=$('msg2').textContent=t},touch=()=>{dirty=true;say('Unpublished changes')};
const api=async(path,o={})=>{const r=await fetch(`https://api.github.com/repos/${$('repo').value.trim()}/contents/${path}`,{...o,cache:'no-store',headers:{Authorization:'Bearer '+$('token').value.trim(),Accept:'application/vnd.github+json'}});
 if(!r.ok)throw Error({401:'Token galat ya expired hai.',403:'Token mein Read and write permission nahi hai.',404:'Repository ya file nahi mili.',409:'File GitHub par badal gayi hai. Backup lekar page reload karein.'}[r.status]||'GitHub error '+r.status);return r.json()};
const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
async function upload(f){say('Photo upload ho rahi hai…');
 const im=await createImageBitmap(f),k=Math.min(1,1600/Math.max(im.width,im.height)),c=el('canvas',{width:im.width*k,height:im.height*k});c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 const blob=await new Promise(r=>c.toBlob(r,'image/webp',.85)),path=`assets/uploads/${Date.now()}.${blob.type.split('/')[1]}`;
 await api(path,{method:'PUT',body:JSON.stringify({message:'Upload photo',content:b64(new Uint8Array(await blob.arrayBuffer()))})});
 say('Photo upload ho gayi. Ab Publish dabayein.');return path}
const pick=done=>{const i=el('input',{type:'file',accept:'image/*'});i.onchange=async()=>{try{if(i.files[0])done(await upload(i.files[0]),i.files[0])}catch(e){say(e.message)}};i.click()};
const local={};
function photo(get,set,label='Photo'){const img=el('img',{src:local[get()]||get()||'',alt:''});
 return el('div',{},el('label',{textContent:label}),el('div',{className:'pic'},img,el('button',{type:'button',textContent:'Change photo',onclick:()=>pick((p,f)=>{local[p]=img.src=URL.createObjectURL(f);set(p);touch()})})))}
function input(o,k,label,long){const i=el(long?'textarea':'input',{value:o[k]??''});if(long)i.rows=3;i.oninput=()=>{o[k]=i.value;touch()};return el('label',{textContent:label},i)}
const card=(sec,n)=>C.cardPhotos.find(r=>r[0]===sec&&r[1]===String(n));
const setCard=(sec,n,v)=>{const r=card(sec,n);r?r[2]=v:C.cardPhotos.push([sec,String(n),v])};
function category(row){const s=el('select',{style:'width:100%;padding:10px;border:1px solid #c9d6e0;border-radius:8px;font:inherit;background:#fff'});
 const fill=()=>{const v=row[0]||'';s.replaceChildren(el('option',{value:'',textContent:'-- Category chunein --'}),...[...new Set([...C.blogCategories,v])].filter(Boolean).map(c=>el('option',{value:c,textContent:c})));s.value=v};
 fill();s.onfocus=fill;s.onchange=()=>{row[0]=s.value;touch()};return el('label',{textContent:'Category'},s)}
function editor(row){const t=el('textarea',{rows:12}),box=el('div',{},el('label',{textContent:'Poora article'}),t);
 const old=row[5]||'';t.value=!old||old.trim().startsWith('<')?old:old.split('\n').map(x=>'<p>'+x.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</p>').join('');
 t.oninput=()=>{row[5]=t.value;touch()};
 box.start=()=>{if(box.ed||!window.Jodit)return;box.ed=Jodit.make(t,{height:460,toolbarAdaptive:false,removeButtons:['video','file','ai-commands','ai-assistant','print','about','preview'],askBeforePasteHTML:false,askBeforePasteFromWord:false,defaultActionOnPaste:'insert_as_html',uploader:{insertImageAsBase64URI:true}});
  let last=box.ed.value;box.ed.events.on('change',v=>{if(v!==last){last=v;row[5]=v;touch()}})};
 return box}
async function uploadPasted(){for(const row of C.blogs){if(!String(row[5]).includes('data:image'))continue;
 const d=new DOMParser().parseFromString(row[5],'text/html');
 for(const im of d.querySelectorAll('img[src^="data:image"]'))im.setAttribute('src',await upload(await(await fetch(im.getAttribute('src'))).blob()));
 row[5]=d.body.innerHTML}}
function list(title,key,cols,o={}){const rows=C[key],box=el('section',{className:'box'},el('h3',{textContent:title}),el('p',{className:'hint',textContent:o.hint||''}));
 const swap=(a,b)=>{[rows[a],rows[b]]=[rows[b],rows[a]];if(o.sec){const x=card(o.sec,a+1)?.[2]||'',y=card(o.sec,b+1)?.[2]||'';setCard(o.sec,a+1,y);setCard(o.sec,b+1,x)}};
 rows.forEach((row,n)=>{const it=el(o.fold?'details':'div',{className:'item'});
  if(o.fold)it.append(el('summary',{textContent:row[1]||'New post'}));
  if(!cols){const f=input(rows,n,key==='blogCategories'?'Category ka naam':'Entry '+(n+1));if(key==='blogCategories'){const i=f.querySelector('input');let old=row;i.onchange=()=>{if(old)C.blogs.forEach(b=>{if(b[0]===old)b[0]=i.value});old=i.value}}it.append(f)}
  else cols.forEach((c,j)=>{if(!c)return;it.append(c==='Category'&&key==='blogs'?category(row):c[0]==='!'?photo(()=>row[j],v=>row[j]=v,c.slice(1)):input(row,j,c.replace('*',''),c.includes('*')))});
  if(o.fold){const e=editor(row);it.append(e);it.ontoggle=()=>{if(it.open)e.start()}}
  if(o.sec)it.append(photo(()=>card(o.sec,n+1)?.[2],v=>setCard(o.sec,n+1,v),'Card photo'));
  const act=(t,fn)=>el('button',{type:'button',textContent:t,onclick:()=>{fn();touch();draw()}}),a=el('div',{className:'acts'});
  if(n)a.append(act('↑',()=>swap(n,n-1)));if(n<rows.length-1)a.append(act('↓',()=>swap(n,n+1)));
  let sure=false;const del=el('button',{type:'button',textContent:'Delete',onclick:()=>{if(!sure){sure=true;del.textContent='Pakka delete?';return}for(let i=n;i<rows.length-1;i++)swap(i,i+1);rows.pop();touch();draw()}});a.append(del);it.append(a);box.append(it)});
 const add=el('p',{},el('button',{type:'button',className:'gold',textContent:o.fold?'+ Nayi blog post likhein':'+ Naya add karein',onclick:()=>{const r=cols?Array(cols.length).fill(''):'';o.top?rows.unshift(r):rows.push(r);touch();
  if(o.fold)$('view').querySelectorAll('details').forEach(d=>d.open=false);draw();
  if(o.fold){const d=$('view').querySelector('details');d.open=true;d.scrollIntoView()}}}));
 o.fold?box.insertBefore(add,box.children[2]||null):box.append(add);return box}
const fields=(title,arr)=>el('section',{className:'box'},el('h3',{textContent:title}),...arr.map(([k,l,long])=>input(C,k,l,long)));
const pages=[
['1. Profile & Contact',()=>[fields('Basic details',[['name','Naam'],['role','Designation'],['institution','Institution'],['email','Email']]),el('section',{className:'box'},photo(()=>C.portrait,v=>C.portrait=v,'Main photo'))]],
['2. Home',()=>[fields('Intro',[['heroText','Intro line',1],['aboutText','About text',1]]),list('Numbers','facts',['Number','Label'],{sec:'Contributions'}),list('Research interests','interests',['No.','Title','Details*'],{sec:'Research Interests'})]],
['3. About',()=>[fields('Biography',[['biography','Biography',1]]),list('Qualifications','qualifications',['Degree','University / year','Details*'],{sec:'Qualifications'}),list('Teaching approach','approach',['No.','Title','Details*'],{sec:'Teaching'}),list('Leadership & mentorship','roles',['Title','Details*'],{sec:'Leadership'}),list('Ph.D. guided','phd',['Scholar · Year','Thesis*'])]],
['4. Journey',()=>[list('Professional journey','journey',['Title','Details*']),list('Administrative experience','administrative'),list('Professional bodies','professionalBodies'),list('Conferences organized','conferences'),list('Academic visits','visits')]],
['5. Publications',()=>[list('Publications','publications',['Year','Title','Journal','Link'],{top:1})]],
['6. Blog',()=>[list('Blog posts','blogs',['Category','Title','Short summary*','Date','!Cover photo',null],{fold:1,top:1,hint:'Title par click karke post kholein.'}),list('Blog categories','blogCategories',null,{hint:'Yeh categories Blog page par hamesha dikhengi.'})]],
['7. Media',()=>[list('Media gallery','media',['Title','!Photo','Category'])]]];
function draw(){const open=[...$('view').querySelectorAll('details')].map(d=>d.open),y=scrollY;$('nav').replaceChildren(...pages.map((p,i)=>el('button',{textContent:p[0],className:i===page?'on':'',onclick:()=>{page=i;$('view').replaceChildren();draw();scrollTo(0,0)}})));$('title').textContent=pages[page][0];$('view').replaceChildren(...pages[page][1]());$('view').querySelectorAll('details').forEach((d,i)=>d.open=!!open[i]);scrollTo(0,y)}
$('login').onclick=async()=>{try{say('Loading…');const f=await api('assets/content.js'),w={};new Function('window',new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')),c=>c.charCodeAt(0))))(w);C=w.SITE_CONTENT;C.cardPhotos??=[];C.blogCategories??=[...new Set((C.blogs||[]).map(b=>b[0]).filter(Boolean))];sha=f.sha;localStorage.setItem('repo',$('repo').value);$('gate').hidden=true;$('app').hidden=false;say('');draw()}catch(e){say(e.message)}};
const file=()=>'/* Edit from admin.html */\nwindow.SITE_CONTENT = '+JSON.stringify(C,null,2)+';\n';
$('pub').onclick=async()=>{try{$('pub').disabled=true;say('Publishing…');await uploadPasted();const r=await api('assets/content.js',{method:'PUT',body:JSON.stringify({message:'Update website content',sha,content:b64(new TextEncoder().encode(file()))})});sha=r.content.sha;dirty=false;say('Saved ✓ 1-2 minute mein website update hogi.')}catch(e){say(e.message)}$('pub').disabled=false};
$('down').onclick=()=>el('a',{href:URL.createObjectURL(new Blob([file()])),download:'content.js'}).click();
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
$('repo').value=localStorage.getItem('repo')||'';
})();
