(()=>{
const $=id=>document.getElementById(id),el=(t,p={})=>Object.assign(document.createElement(t),p);
let C=window.SITE_CONTENT,sha=null,dirty=false;
const titles={name:'Name',role:'Designation',institution:'Institution',email:'Email',heroText:'Home intro line',biography:'Biography',aboutText:'About text',portrait:'Main photo',facts:'Numbers (Contributions)',qualifications:'Qualifications',interests:'Research interests (Home)',research:'Research page',publications:'Publications',blogs:'Blog',media:'Media gallery',journey:'Professional journey',roles:'Leadership & Mentorship',administrative:'Administrative experience',professionalBodies:'Professional bodies',conferences:'Conferences organized',visits:'Academic visits',approach:'Teaching philosophy',cardPhotos:'Card photos',phd:'Ph.D. guided',themes:'M.Pharm. themes'};
const cols={facts:['Number','Label'],qualifications:['Degree','University / year','Details'],interests:['No.','Title','Details'],research:['Title','Details','Tag'],publications:['Year','Title','Journal','Link'],blogs:['Category','Title','Short text','Date','Image','Full article'],media:['Title','Image','Category'],journey:['Title','Details'],roles:['Title','Details'],approach:['No.','Title','Details'],phd:['Scholar · Year','Thesis'],cardPhotos:['Section (do not change)','Card number','Image']};
const say=t=>$('msg').textContent=t;
const api=async(path,opt={})=>{const r=await fetch(`https://api.github.com/repos/${$('repo').value.trim()}/contents/${path}`,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+$('token').value.trim(),Accept:'application/vnd.github+json'}});
 if(!r.ok)throw Error({401:'Token is wrong or expired.',403:'Token does not have write permission.',404:'Repository or file not found. Check the name and token access.',409:'File changed on GitHub. Login again and redo the change.',422:'GitHub rejected the file. Login again and retry.'}[r.status]||'GitHub error '+r.status);return r.json()};
const b64=bytes=>{let s='';for(let i=0;i<bytes.length;i+=32768)s+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(s)};
const file=()=>'/* Edit from admin.html */\nwindow.SITE_CONTENT = '+JSON.stringify(C,null,2)+';\n';

function field(obj,key,label,isImage){
 const w=el('label',{textContent:label}),long=String(obj[key]).length>60,i=el(long?'textarea':'input',{value:obj[key]??''});
 if(long)i.rows=3;i.oninput=()=>{obj[key]=i.value;dirty=true};w.append(i);
 if(isImage){const f=el('input',{type:'file',accept:'image/png,image/jpeg,image/webp'});
  f.onchange=async()=>{const p=f.files[0];if(!p)return;if(!sha)return say('Login first to upload photos.');if(p.size>900000)return say('Photo must be under 900 KB.');
   try{say('Uploading photo…');const path=`assets/uploads/${Date.now()}.${p.type.split('/')[1]}`;
    await api(path,{method:'PUT',body:JSON.stringify({message:'Upload photo',content:b64(new Uint8Array(await p.arrayBuffer()))})});
    obj[key]=i.value=path;dirty=true;say('Photo uploaded. Press “Publish to website” to use it.')}catch(e){say(e.message)}};
  w.append(f)}
 return w}

function render(open){
 $('editor').replaceChildren(...Object.keys(C).map(k=>{
  const d=el('details',{open:k===open});d.append(el('summary',{textContent:titles[k]||k}));
  const v=C[k];
  if(!Array.isArray(v)){d.append(field(C,k,titles[k]||k,k==='portrait'));return d}
  v.forEach((row,n)=>{const box=el('div',{className:'row'});
   if(Array.isArray(row))row.forEach((_,j)=>box.append(field(row,j,cols[k]?.[j]||'Field '+(j+1),cols[k]?.[j]==='Image')));
   else box.append(field(v,n,'Entry '+(n+1)));
   const act=(text,fn)=>box.append(el('button',{textContent:text,onclick:()=>{fn();dirty=true;render(k)}}));
   if(n)act('↑ Move up',()=>v.splice(n-1,0,v.splice(n,1)[0]));
   act('Delete',()=>v.splice(n,1));d.append(box)});
  d.append(el('button',{textContent:'+ Add new',onclick:()=>{const t=v[0];v.push(Array.isArray(t)||cols[k]?Array((cols[k]||t).length).fill(''):'');dirty=true;render(k)}}));
  return d}))}

$('login').onclick=async()=>{
 if(dirty&&!$('login').dataset.again){$('login').dataset.again=1;return say('Unsaved changes will be lost. Click login again to continue.')}
 try{say('Loading…');const f=await api('assets/content.js');
  const text=new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')),c=>c.charCodeAt(0)));
  const w={};new Function('window',text)(w);C=w.SITE_CONTENT;sha=f.sha;dirty=false;delete $('login').dataset.again;
  localStorage.setItem('repo',$('repo').value);render();say('Logged in. Latest content loaded.')}catch(e){say(e.message)}};
$('pub').onclick=async()=>{
 if(!sha)return say('Login first.');
 try{say('Publishing…');const r=await api('assets/content.js',{method:'PUT',body:JSON.stringify({message:'Update website content',sha,content:b64(new TextEncoder().encode(file()))})});
  sha=r.content.sha;dirty=false;say('Saved. The website updates in 1–2 minutes.')}catch(e){say(e.message)}};
$('down').onclick=()=>{const a=el('a',{href:URL.createObjectURL(new Blob([file()],{type:'text/javascript'})),download:'content.js'});a.click();dirty=false};
addEventListener('beforeunload',e=>{if(dirty)e.preventDefault()});
$('repo').value=localStorage.getItem('repo')||'';
render();
})();
