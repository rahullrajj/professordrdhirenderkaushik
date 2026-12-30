(()=>{const C=window.SITE_CONTENT||{},$=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));const page=document.body.dataset.page;const links=C.menu?C.menu.map(([n,u])=>[n,u,u==="index.html"?"home":u.replace(".html","")]):[["Home","index.html","home"],["About","about.html","about"],["Professional Journey","journey.html","journey"],["Publications","publications.html","publications"],["Blog","blog.html","blog"],["Media","media.html","media"],["Contact","contact.html","contact"]];const header=$("#header");if(header)header.innerHTML=`<header class="site-header"><div class="container nav"><a class="brand" href="index.html"><img class="brand-mark" src="assets/dhirender-kaushik.webp" alt=""><span>${esc(C.name)}</span></a><button class="nav-toggle" aria-label="Open menu">☰</button><nav class="nav-links">${links.map(([n,u,k])=>`<a class="${page===k?"active":""}" href="${esc(u)}">${esc(n)}</a>`).join("")}</nav></div></header>`;const toggle=$(".nav-toggle");if(toggle)toggle.onclick=()=>$(".nav-links").classList.toggle("open");const footer=$("#footer");if(footer)footer.innerHTML=`<footer class="footer"><div class="container footer-row"><span class="footer-brand">${esc(C.name)}</span><span>${esc(C.role)}</span><span>© ${new Date().getFullYear()} · <a href="index.html">Academic Portfolio</a></span></div></footer>`;document.querySelectorAll("[data-c]").forEach(n=>n.textContent=C[n.dataset.c]||"");const fill=(id,items,fn)=>{const el=$(id);if(el)el.innerHTML=(items||[]).map(fn).join("")};fill("#metrics",C.facts,x=>`<div class="metric"><strong>${esc(x[0])}</strong><span>${esc(x[1])}</span></div>`);fill("#interests",C.interests,x=>`<article class="interest-card"><span class="interest-num">${esc(x[0])}</span><div><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></div></article>`);fill("#research",C.research,x=>`<article class="info-card"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></article>`);fill("#publications",C.publications,x=>`<article class="publication"><span class="pub-year">${esc(x[0])}</span><div><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></div><a href="${esc(x[3])}" target="_blank" rel="noopener">Details</a></article>`);fill("#blogs",C.blogs,x=>`<article class="info-card"><span class="mini-kicker">${esc(x[0])}</span><h3>${esc(x[1])}</h3><p>${esc(x[2])}</p></article>`);fill("#media",C.media,x=>`<figure class="gallery-card"><img loading="lazy" src="${esc(x[1])}" alt="${esc(x[0])}"><figcaption>${esc(x[0])}</figcaption></figure>`);fill("#qualifications",C.qualifications,x=>`<article class="info-card"><h3>${esc(x[0])} · ${esc(x[1])}</h3><p>${esc(x[2])}</p></article>`);fill("#journey",C.journey,x=>`<article class="journey-item"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></article>`);fill("#roles",C.roles,x=>`<article class="info-card"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></article>`);if(page==="contact"){const email=$("#email");if(email){email.textContent=C.email;email.href="mailto:"+C.email}const form=$("#contact-form");if(form)form.onsubmit=ev=>{ev.preventDefault();const d=new FormData(form);location.href=`mailto:${C.email}?subject=${encodeURIComponent(d.get("subject"))}&body=${encodeURIComponent("Name: "+d.get("name")+"\\nEmail: "+d.get("email")+"\\n\\n"+d.get("message"))}`}}
// Premium scroll-entry animations and staggered card reveals.
document.documentElement.classList.add("js-motion");
const revealTargets = [
  ".section-head", ".about-grid", ".metric-grid", ".interest-grid",
  ".research-band .band-inner", ".publication-list", ".cards-grid",
  ".gallery", ".journey-list", ".contact-grid", ".lead-banner .container"
];
revealTargets.forEach(selector => {
  document.querySelectorAll(selector).forEach(el => {
    if (el.classList.contains("metric-grid") || el.classList.contains("interest-grid") ||
        el.classList.contains("cards-grid") || el.classList.contains("gallery")) {
      el.classList.add("stagger");
    } else {
      el.classList.add("reveal");
    }
  });
});
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
  document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .stagger").forEach(el => observer.observe(el));
} else {
  document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .stagger").forEach(el => el.classList.add("is-visible"));
}
})();
;(()=>{let f=location.pathname.split('/').pop()||'index.html';if(!f.includes('.'))f+='.html';const C=window.SITE_CONTENT||{},map=(C.texts||{})[f]||{},pics=(C.images||{})[f]||{};
document.querySelectorAll('img[src]').forEach(n=>{const k=n.getAttribute('src');if(Object.hasOwn(pics,k))n.src=pics[k]});
const w=document.createTreeWalker(document.body,4);while(w.nextNode()){const x=w.currentNode,t=x.nodeValue.trim();if(Object.hasOwn(map,t)&&!x.parentElement.closest('script,style'))x.nodeValue=x.nodeValue.replace(t,()=>map[t])}})();
