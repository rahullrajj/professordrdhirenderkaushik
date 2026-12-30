(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar=document.createElement('div');bar.className='progress';
const top=document.createElement('button');top.className='to-top';top.textContent='Top';top.setAttribute('aria-label','Back to top');
top.onclick=()=>scrollTo({top:0,behavior:still?'auto':'smooth'});
document.body.append(bar,top);
const onScroll=()=>{const max=document.documentElement.scrollHeight-innerHeight;bar.style.transform=`scaleX(${max>0?scrollY/max:0})`;top.classList.toggle('show',scrollY>500);document.body.classList.toggle('scrolled',scrollY>30)};
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* Count up the profile numbers */
if(!still&&'IntersectionObserver'in window){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;io.unobserve(e.target);
  const el=e.target,text=el.textContent,n=parseInt(text,10),suf=text.replace(/^\d+/,'');let t0;
  const step=t=>{t0??=t;const p=Math.min((t-t0)/1400,1);el.textContent=Math.round(n*(1-(1-p)**3))+suf;if(p<1)requestAnimationFrame(step)};
  requestAnimationFrame(step)}),{threshold:.6});
 document.querySelectorAll('.metric strong').forEach(el=>{if(/^\d/.test(el.textContent))io.observe(el)});
}

/* Molecule network in page headers; reacts to the pointer */
document.querySelectorAll('.hero,.inner-hero').forEach(host=>{
 const c=document.createElement('canvas');c.className='molecules';c.setAttribute('aria-hidden','true');host.prepend(c);
 const x=c.getContext('2d');let w,h,dots,m={x:-999,y:-999},on=true;
 const size=()=>{w=c.width=host.offsetWidth;h=c.height=host.offsetHeight;
  dots=Array.from({length:Math.min(70,w*h/11000|0)},()=>({x:Math.random()*w,y:Math.random()*h,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:Math.random()*2.5+1.2}))};
 const line=(a,b,max,col)=>{const d=Math.hypot(a.x-b.x,a.y-b.y);if(d<max){x.strokeStyle=`rgba(${col},${(1-d/max)*.45})`;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}};
 const draw=()=>{x.clearRect(0,0,w,h);dots.forEach((a,i)=>{
   if(!still){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>w)a.vx*=-1;if(a.y<0||a.y>h)a.vy*=-1}
   x.fillStyle=i%5?'#5b9cc499':'#d5a23a';x.beginPath();x.arc(a.x,a.y,a.r,0,7);x.fill();
   for(let j=i+1;j<dots.length;j++)line(a,dots[j],115,'70,135,180');line(a,m,170,'200,150,40')});
  if(!still&&on)requestAnimationFrame(draw)};
 host.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();m={x:e.clientX-r.left,y:e.clientY-r.top}});
 host.addEventListener('pointerleave',()=>m={x:-999,y:-999});
 addEventListener('resize',()=>{size();if(still)draw()});
 size();draw();
 if(!still&&'IntersectionObserver'in window)new IntersectionObserver(([e])=>{const was=on;on=e.isIntersecting;if(on&&!was)draw()}).observe(host);
});
})();

/* Content managed from admin.html */
(()=>{
const C=window.SITE_CONTENT||{};
document.querySelectorAll('[data-list]').forEach(u=>u.replaceChildren(...(C[u.dataset.list]||[]).map(t=>Object.assign(document.createElement('li'),{textContent:t}))));
const g=document.querySelector('[data-page=about] .cards-grid:not([id])');
if(g&&C.approach)g.replaceChildren(...C.approach.map(([n,h,p])=>{const a=document.createElement('article');a.className='info-card';
 [['span',n],['h3',h],['p',p]].forEach(([t,v])=>a.append(Object.assign(document.createElement(t),{textContent:v})));a.firstChild.className='number';return a}));
if(C.portrait)document.querySelectorAll('img[src*="dhirender-kaushik"]').forEach(i=>i.src=C.portrait);
const sel={'Research Interests':'.interest-card','Contributions':'.metric','Qualifications':'#qualifications .info-card','Teaching':'[data-page=about] .cards-grid:not([id]) .info-card','Leadership':'#roles .info-card'};
const s=document.createElement('style');
s.textContent=(C.cardPhotos||[]).filter(r=>sel[r[0]]&&r[2]).map(([k,n,u])=>`${sel[k]}:nth-child(${parseInt(n)})::before{background-image:url("${String(u).replace(/["\\\n<]/g,'')}")}`).join('');
document.head.append(s);
})();

/* Footer */
(()=>{
const C=window.SITE_CONTENT||{},f=document.querySelector('footer');if(!f)return;
const el=(t,cls,text)=>Object.assign(document.createElement(t),{className:cls||'',textContent:text||''});
const box=(cls,...c)=>{const d=el('div',cls);d.append(...c);return d};
const link=(t,href,cls)=>Object.assign(el('a',cls,t),{href});
const name=C.name||'Prof. (Dr.) Dhirender Kaushik';
const links=box('sf-links',...(C.menu||[['Home','index.html'],['About','about.html'],['Journey','journey.html'],['Publications','publications.html'],['Blog','blog.html'],['Media','media.html'],['Contact','contact.html']]).map(([t,h])=>link(t,h)));
const contact=box('',el('h4','',C.ui?.footerContact??'Get in touch'),el('p','',C.ui?.footerDept??'Department of Pharmaceutical Sciences'),el('p','',C.institution||'Gurugram University, Gurugram'));
if(C.email)contact.append(link(C.email,'mailto:'+C.email));
f.replaceChildren(

 box('sf-main',box('',Object.assign(el('img','sf-mark'),{src:C.portrait||'assets/dhirender-kaushik.webp',alt:''}),el('h3','',name),el('p','',C.role||'Professor'),el('p','',C.ui?.footerText??'Teaching, research and mentorship in pharmaceutical sciences.')),box('',el('h4','',C.ui?.footerLinks??'Explore'),links),contact),
 el('div','sf-bottom',`© ${new Date().getFullYear()} ${name}. ${C.ui?.footerRights??'All rights reserved.'}`));
})();

/* Extra content */
(()=>{const C=window.SITE_CONTENT||{},el=(t,x)=>Object.assign(document.createElement(t),{textContent:x||''});
document.querySelectorAll('[data-tiles]').forEach(d=>d.replaceChildren(...(C[d.dataset.tiles]||[]).map(([h,p])=>{const a=el('article');a.append(el('h3',h),el('p',p));return a})));
document.querySelectorAll('[data-chips]').forEach(d=>d.replaceChildren(...(C[d.dataset.chips]||[]).map(t=>el('li',t))))})();

/* About: four long lists become one tabbed block */
(()=>{if(document.body.dataset.page!=='about')return;const lists=[...document.querySelectorAll('.cv-list[data-list]')];if(!lists.length)return;
const names={administrative:'Administration',professionalBodies:'Professional bodies',conferences:'Conferences',visits:'Visits abroad'};
const sec=document.createElement('section');sec.className='section metrics cv-tabs';sec.id='experience';
const wrap=document.createElement('div');wrap.className='container';const bar=document.createElement('div');bar.className='tabbar';wrap.append(bar);sec.append(wrap);
const old=lists.map(l=>l.closest('section'));old[0].before(sec);
const show=i=>{lists.forEach((l,j)=>l.hidden=i!==j);[...bar.children].forEach((b,j)=>b.setAttribute('aria-selected',i===j))};
lists.forEach((l,i)=>{const b=document.createElement('button');b.type='button';b.textContent=window.SITE_CONTENT.ui?.['tab'+(i+1)]||names[l.dataset.list];b.onclick=()=>show(i);bar.append(b);l.removeAttribute('id');wrap.append(l)});
old.forEach(s=>s.remove());show(0);
document.querySelectorAll('.subnav a').forEach(a=>{if(a.hash!=='#qualifications')a.remove()});
document.querySelector('.subnav')?.remove()})();

/* Photos chosen in the admin panel */
(()=>{const s=document.createElement('style');s.textContent=Object.entries(window.SITE_CONTENT?.photos||{}).filter(x=>x[1]).map(([k,u])=>`body ${k}{background-image:url("${String(u).replace(/["\\\n<]/g,'')}")!important;background-size:cover!important}`).join('');document.head.append(s)})();

/* Journey page timeline */
if(document.body.dataset.page==='journey')document.body.append(Object.assign(document.createElement('script'),{src:'assets/journey.js'}));
