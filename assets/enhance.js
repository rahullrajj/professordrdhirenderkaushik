(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const bar=document.createElement('div');bar.className='progress';
const top=document.createElement('button');top.className='to-top';top.textContent='↑';top.setAttribute('aria-label','Back to top');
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
