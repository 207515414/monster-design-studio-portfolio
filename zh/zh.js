document.documentElement.classList.add("js");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealTargets = document.querySelectorAll(".reveal, .hero");

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });
  revealTargets.forEach((element) => observer.observe(element));
}
(function(){var h=document.querySelector('.hero h1');if(h){h.innerHTML=h.innerHTML.replace(/([^<>\s]+)/g,function(m){return m.split('').map(function(c,i){return '<span class="w" style="animation-delay:'+(i*40)+'ms">'+c+'</span>';}).join('');});}
document.addEventListener('click',function(e){var b=e.target.closest('.button');if(!b)return;var r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';var d=Math.max(r.width,r.height);s.style.width=s.style.height=d+'px';s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';b.appendChild(s);setTimeout(function(){s.remove();},650);});})();
