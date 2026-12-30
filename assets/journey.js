/* Professional Journey timeline. Text comes from the website: C.journey = [Title, Details] */
(()=>{
const C=window.SITE_CONTENT;
const host=document.body.dataset.page==='journey'&&document.getElementById('journey');if(!host)return;
const el=(t,c,x)=>Object.assign(document.createElement(t),{className:c,textContent:x||''});
const css=el('style','',`
.tl{position:relative;max-width:1100px;margin:0 auto;padding:10px 0 20px}
.tl::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;border-radius:4px;background:linear-gradient(#8fa9c9,#0d2a4f 50%,#c99b36)}
.tl-item{position:relative;width:calc(50% - 44px);margin:-34px 0 0}
.tl-item:first-child{margin-top:0}.tl-item:nth-child(even){margin-left:calc(50% + 44px)}
.tl-dot{box-sizing:border-box;position:absolute;top:50%;translate:0 -50%;right:-64px;width:40px;height:40px;border-radius:50%;background:#132c52;border:3px solid #fdfaf3;display:grid;place-items:center}
.tl-item:nth-child(even) .tl-dot{right:auto;left:-64px}
.tl-dot svg{width:17px;height:17px;fill:none;stroke:#fff;stroke-width:2;stroke-linejoin:round}
.tl-card{background:#fff;border-radius:26px;padding:26px 28px;box-shadow:0 18px 40px #0d2a4f1c;border-bottom:4px solid transparent;transition:transform .3s,border-color .3s,box-shadow .3s}
.tl-card:hover{transform:translateY(-6px);border-color:#e5bd59;box-shadow:0 26px 50px #0d2a4f2e}
.tl-card span{display:inline-block;margin:0 8px 8px 0;padding:6px 15px;border-radius:30px;font-size:12px;font-weight:700;background:#f4e9cf;color:#76591a}
.tl-card span+span{background:#e8eef8;color:#0d2a4f}
.tl-card h3{margin:6px 0 4px;font:700 20px/1.35 'Playfair Display',serif;color:#0d2a4f}
.tl-card h4{margin:0 0 10px;font-size:13.5px;color:#96701c}
.tl-card p{margin:0;line-height:1.75;font-size:14.5px;color:#46596f}
.tl-hide{opacity:0;translate:0 34px}.tl-item{transition:opacity .6s,translate .6s}
@media(max-width:800px){.tl::before{left:12px}.tl-item,.tl-item:nth-child(even){width:auto;margin:0 0 22px 44px}.tl-dot,.tl-item:nth-child(even) .tl-dot{left:-52px;right:auto}.tl-card{padding:20px}}`);
document.head.append(css);
host.className='tl';
/* Website text as it is: "Period: Post" and the details (first sentence in gold) */
host.replaceChildren(...(C.journey||[]).map(([head,text])=>{const item=el('div','tl-item'),card=el('article','tl-card'),dot=el('i','tl-dot'),
 m=String(head).match(/^(.*?):\s*(.*)$/),d=String(text||'').match(/^(.*?[a-z)]{3,}\.)\s+(.*)$/);
 dot.setAttribute('aria-hidden','true');dot.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 8h18v12H3zM9 8V5h6v3M8 8v12M16 8v12"/></svg>';
 if(m)card.append(el('span','',m[1]));card.append(el('h3','',m?m[2]:head),el('h4','',d?d[1]:text));if(d)card.append(el('p','',d[2]));
 item.append(card,dot);return item}));
const sec=host.closest('section');if(sec)sec.style.background='#fdfaf3';
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('tl-hide');io.unobserve(e.target)}}),{threshold:.12});
 [...host.children].forEach(c=>{c.classList.add('tl-hide');io.observe(c)})}
})();
