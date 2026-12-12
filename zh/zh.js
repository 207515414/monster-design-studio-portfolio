document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(".reveal, .hero");

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  }, { threshold: 0.16 });
  revealTargets.forEach((element) => observer.observe(element));
}
(function(){var h=document.querySelector('.hero h1');if(h){var idx=0;var walk=function(n){Array.from(n.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split('').forEach(function(ch){if(/\s/.test(ch)){f.appendChild(document.createTextNode(ch));}else{var sp=document.createElement('span');sp.className='w';sp.style.animationDelay=(idx++*40)+'ms';sp.textContent=ch;f.appendChild(sp);}});n.replaceChild(f,c);}else if(c.nodeType===1&&c.tagName!=='BR'){walk(c);}});};walk(h);}var bar=document.createElement('div');bar.className='scroll-progress';document.body.appendChild(bar);addEventListener('scroll',function(){var d=document.documentElement;bar.style.width=(d.scrollTop/(d.scrollHeight-d.clientHeight)*100)+'%';},{passive:true});
document.addEventListener('click',function(e){var b=e.target.closest('.button');if(!b)return;var r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';var d=Math.max(r.width,r.height);s.style.width=s.style.height=d+'px';s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';b.appendChild(s);setTimeout(function(){s.remove();},650);});})();

(function(){var v=document.querySelector('.hero-media video');if(v&&'IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){v.play&&v.play().catch(function(){});}else{v.pause&&v.pause();}});}).observe(v);}})();
