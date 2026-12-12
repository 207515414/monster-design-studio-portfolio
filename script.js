const projects = Array.isArray(window.PORTFOLIO_PROJECTS) ? window.PORTFOLIO_PROJECTS : [];
const drawingSets = Array.isArray(window.CONSTRUCTION_SETS) ? window.CONSTRUCTION_SETS : [];

const grid = document.querySelector("#projectGrid");
const drawingGrid = document.querySelector("#drawingGrid");
const dialog = document.querySelector("#projectDialog");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogType = document.querySelector("#dialogType");
const dialogSummary = document.querySelector("#dialogSummary");
const dialogMeta = document.querySelector("#dialogMeta");
const dialogTags = document.querySelector("#dialogTags");
const dialogNote = document.querySelector("#dialogNote");
const viewerImage = document.querySelector("#viewerImage");
const thumbRail = document.querySelector("#thumbRail");
const closeButton = document.querySelector(".dialog-close");
const nextProjectButton = document.querySelector("#nextProjectButton");
const navToggle = document.querySelector(".nav-toggle");
const primaryNav = document.querySelector("#primaryNav");

let activeCollection = [];
let activeIndex = 0;
let lastTrigger = null;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function appendList(parent, items) {
  const list = el("ul");
  items.forEach((item) => {
    const li = el("li", "", item);
    list.appendChild(li);
  });
  parent.appendChild(list);
}

function setImage(image, slide, fallbackAlt) {
  image.src = slide.image;
  image.alt = fallbackAlt;
  if (slide.width) image.width = slide.width;
  if (slide.height) image.height = slide.height;
}

function renderProjectCards() {
  if (!grid) return;
  grid.textContent = "";

  projects.forEach((project, index) => {
    const card = el("button", "project-card reveal");
    card.type = "button";
    card.dataset.category = project.category || "Other";
    card.setAttribute("aria-label", `Open project: ${project.title}`);
    card.style.transitionDelay = `${Math.min(index * 80, 320)}ms`;
    if (index === 0) card.classList.add("project-card-featured");

    const media = el("span", "project-media");
    const image = document.createElement("img");
    image.src = project.cover;
    image.alt = `${project.title} project preview`;
    image.width = project.slides?.[0]?.width || 1500;
    image.height = project.slides?.[0]?.height || 1000;
    image.loading = index === 0 ? "eager" : "lazy";
    media.appendChild(image);

    const body = el("span", "project-body");
    body.appendChild(el("span", "project-index", String(index + 1).padStart(2, "0")));
    body.appendChild(el("span", "section-label", project.projectType || project.type || "Project"));
    body.appendChild(el("strong", "project-title", project.title));
    body.appendChild(el("span", "project-summary", project.summary));

    const meta = el("span", "project-meta");
    [project.location, project.status, project.scope].filter(Boolean).forEach((item) => {
      meta.appendChild(el("span", "", item));
    });
    body.appendChild(meta);

    card.appendChild(media);
    card.appendChild(body);
    card.addEventListener("click", () => openItem(projects, index, card));
    grid.appendChild(card);
  });

  observeReveals();
}

function renderDrawingCards() {
  if (!drawingGrid) return;
  drawingGrid.textContent = "";

  drawingSets.forEach((set, index) => {
    const card = el("button", "drawing-card reveal");
    card.type = "button";
    card.setAttribute("aria-label", `Open drawing set: ${set.title}`);
    card.style.transitionDelay = `${Math.min(index * 80, 240)}ms`;

    const media = el("span", "drawing-media");
    const image = document.createElement("img");
    image.src = set.cover;
    image.alt = `${set.title} anonymized drawing preview`;
    image.width = set.slides?.[0]?.width || 1600;
    image.height = set.slides?.[0]?.height || 1236;
    image.loading = "lazy";
    media.appendChild(image);

    const body = el("span", "drawing-body");
    body.appendChild(el("span", "section-label", set.scope));
    body.appendChild(el("strong", "drawing-title", set.title));
    body.appendChild(el("span", "drawing-summary", set.summary));

    const meta = el("span", "drawing-meta");
    meta.appendChild(el("span", "", `${set.sheetCount} sheets`));
    meta.appendChild(el("span", "", `${set.previewCount || set.slides.length} public previews`));
    meta.appendChild(el("span", "", set.status));
    body.appendChild(meta);

    card.appendChild(media);
    card.appendChild(body);
    card.addEventListener("click", () => openItem(drawingSets, index, card));
    drawingGrid.appendChild(card);
  });

  observeReveals();
}

function fillMeta(item) {
  dialogMeta.textContent = "";
  const rows = [
    ["Location", item.location],
    ["Project Type", item.projectType || item.type],
    ["Status", item.status],
    ["Scope of Work", item.scope],
  ];
  if (item.sheetCount) rows.push(["Drawing Set", `${item.sheetCount} sheets / ${item.previewCount || item.slides.length} public preview pages`]);

  rows.forEach(([label, value]) => {
    if (!value) return;
    const dt = el("dt", "", label);
    const dd = el("dd", "", value);
    dialogMeta.appendChild(dt);
    dialogMeta.appendChild(dd);
  });
}

function fillTags(item) {
  dialogTags.textContent = "";
  const tags = item.tags || item.services || [];
  tags.forEach((tag) => {
    dialogTags.appendChild(el("span", "", tag));
  });
}

function selectSlide(item, slide, button) {
  if (!slide) return;
  setImage(viewerImage, slide, `${item.title} preview image`);
  thumbRail.querySelectorAll("button").forEach((thumb) => {
    thumb.classList.remove("active");
    thumb.removeAttribute("aria-current");
  });
  button.classList.add("active");
  button.setAttribute("aria-current", "true");
}

function fillThumbnails(item) {
  thumbRail.textContent = "";
  const slides = item.slides || [];
  slides.forEach((slide, index) => {
    const button = el("button");
    button.type = "button";
    button.setAttribute("aria-label", `View image ${index + 1} of ${slides.length}`);
    const image = document.createElement("img");
    image.src = slide.thumb || slide.image;
    image.alt = "";
    image.width = 240;
    image.height = 156;
    image.loading = "lazy";
    button.appendChild(image);
    button.addEventListener("click", () => selectSlide(item, slide, button));
    thumbRail.appendChild(button);
    if (index === 0) selectSlide(item, slide, button);
  });
}

function openItem(collection, index, trigger) {
  const item = collection[index];
  if (!item || !dialog) return;

  activeCollection = collection;
  activeIndex = index;
  lastTrigger = trigger || document.activeElement;

  dialogTitle.textContent = item.title;
  dialogType.textContent = item.category === "Technical" ? "Technical Documentation" : item.projectType || item.type || "Project";
  dialogSummary.textContent = item.description || item.summary || "";
  fillMeta(item);
  fillTags(item);
  dialogNote.textContent = item.technicalNote || "Selected images are shown for portfolio review. Complete source files and confidential proposal materials are not published.";
  fillThumbnails(item);
  nextProjectButton.textContent = item.category === "Technical" ? "Next Drawing Set" : "Next Project";

  document.body.classList.add("dialog-open");
  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
    dialog.classList.add("fallback-open");
  }
  closeButton.focus();
}

function closeProject() {
  if (!dialog) return;
  if (typeof dialog.close === "function" && dialog.open) {
    dialog.close();
  } else {
    dialog.removeAttribute("open");
    dialog.classList.remove("fallback-open");
    document.body.classList.remove("dialog-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }
}

function openNextItem() {
  if (!activeCollection.length) return;
  const nextIndex = (activeIndex + 1) % activeCollection.length;
  openItem(activeCollection, nextIndex, lastTrigger);
}

function bindFilters() {
  document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;
      document.querySelectorAll(".filter").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      document.querySelectorAll(".project-card").forEach((card) => {
        card.hidden = filter !== "all" && card.dataset.category !== filter;
      });
    });
  });
}

function closeMobileNav() {
  if (!navToggle || !primaryNav) return;
  navToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("nav-open");
}

function bindMobileNav() {
  if (!navToggle || !primaryNav) return;
  navToggle.addEventListener("click", () => {
    const isOpen = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!isOpen));
    document.body.classList.toggle("nav-open", !isOpen);
  });
  primaryNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMobileNav));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileNav();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) closeMobileNav();
  });
}

function observeReveals() {
  const reveals = document.querySelectorAll(".reveal:not(.visible)");
  if (!("IntersectionObserver" in window)) {
    reveals.forEach((item) => item.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("visible", entry.isIntersecting);
      });
    },
    { threshold: 0.12 },
  );
  reveals.forEach((item) => observer.observe(item));
}

closeButton?.addEventListener("click", closeProject);
nextProjectButton?.addEventListener("click", openNextItem);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && dialog?.open) {
    event.preventDefault();
    closeProject();
  }
});
dialog?.addEventListener("click", (event) => {
  if (event.target === dialog) closeProject();
});
dialog?.addEventListener("close", () => {
  dialog.classList.remove("fallback-open");
  document.body.classList.remove("dialog-open");
  if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
});
dialog?.querySelector('a[href="#contact"]')?.addEventListener("click", (event) => {
  event.preventDefault();
  closeProject();
  window.location.hash = "contact";
});

renderProjectCards();
renderDrawingCards();
bindFilters();
bindMobileNav();
observeReveals();

document.querySelectorAll("[data-track]").forEach((link) => {
  link.addEventListener("click", () => {
    document.documentElement.dataset.lastCta = link.dataset.track;
  });
});


// 2026-12-12 motion
(function(){var bar=document.querySelector('.scroll-progress');addEventListener('scroll',function(){var h=document.documentElement;if(bar)bar.style.width=(h.scrollTop/(h.scrollHeight-h.clientHeight)*100)+'%';},{passive:true});var items=document.querySelectorAll('.work-card,.capability-card,.promise-bar div,.production-method li');items.forEach(function(el,i){el.classList.add('reveal-up');el.style.transitionDelay=(i%4*90)+'ms';});if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('in',e.isIntersecting);});},{threshold:.12});items.forEach(function(el){io.observe(el);});}else{items.forEach(function(el){el.classList.add('in');});}document.querySelectorAll('[data-count]').forEach(function(el){var end=+el.dataset.count,start=0;var t=setInterval(function(){start++;el.textContent=start;if(start>=end)clearInterval(t);},220);});})();
// preview parity: word title, parallax, magnetic, ripple, process line
(function(){var h=document.querySelector('.conversion-hero h1');if(h&&!h.dataset.split){h.dataset.split=1;var words=h.textContent.trim().split(/\s+/);h.innerHTML=words.map(function(w,i){return '<span class="w" style="animation-delay:'+(i*90)+'ms">'+w+'</span>';}).join(' ');}
if(matchMedia('(pointer:fine)').matches){addEventListener('scroll',function(){var y=scrollY;document.querySelectorAll('.work-card img').forEach(function(img){var r=img.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)img.style.translate='0 '+((r.top-innerHeight/2)*-.03)+'px';});var ol=document.querySelector('.production-method ol');if(ol){var r=ol.getBoundingClientRect();var p=Math.min(100,Math.max(0,(innerHeight-r.top)/r.height*100));ol.style.setProperty('--line',p+'%');}},{passive:true});
document.querySelectorAll('.button,.contact-whatsapp,.whatsapp-float').forEach(function(b){b.addEventListener('mousemove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.12)+'px '+((e.clientY-r.top-r.height/2)*.18)+'px';});b.addEventListener('mouseleave',function(){b.style.translate='';});});}
document.addEventListener('click',function(e){var b=e.target.closest('.button,.contact-whatsapp');if(!b)return;var r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';var d=Math.max(r.width,r.height);s.style.width=s.style.height=d+'px';s.style.left=(e.clientX-r.left-d/2)+'px';s.style.top=(e.clientY-r.top-d/2)+'px';b.appendChild(s);setTimeout(function(){s.remove();},650);});})();

// perf: pause hero video offscreen, throttle parallax with rAF
(function(){var v=document.querySelector('.conversion-hero-media video');if(v&&'IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){v.play&&v.play().catch(function(){});}else{v.pause&&v.pause();}});}).observe(v);}document.addEventListener('visibilitychange',function(){if(v){if(document.hidden)v.pause();else v.play&&v.play().catch(function(){});}});})();

// Preview parity: replay every scroll, hero words, counters, process line, video pause
(function(){
  var h=document.querySelector('.preview-home h1');
  if(h&&!h.dataset.split){h.dataset.split='1';var idx=0;
    var walk=function(n){Array.prototype.slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){var f=document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(function(part){
          if(!part)return;
          if(/^\s+$/.test(part)){f.appendChild(document.createTextNode(part));}
          else{var sp=document.createElement('span');sp.className='w';sp.style.animationDelay=(idx++*85)+'ms';sp.textContent=part;f.appendChild(sp);}
        });n.replaceChild(f,c);}
      else if(c.nodeType===1){walk(c);}
    });};walk(h);}
  if(h&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){h.classList.toggle('play',e.isIntersecting);});},{threshold:.25}).observe(h);
  }else if(h){h.classList.add('play');}

  var items=document.querySelectorAll('.preview-home .work-card,.preview-home .capability-card,.preview-home .walk-card,.preview-home .promise-bar div,.preview-home .production-method li,.preview-home .section-intro,.preview-home .project-brief');
  items.forEach(function(el,i){el.classList.add('reveal-up');el.style.transitionDelay=((i%4)*110)+'ms';});
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('in',e.isIntersecting);});},{threshold:.12,rootMargin:'0px 0px -8% 0px'});
    items.forEach(function(el){io.observe(el);});
  }else{items.forEach(function(el){el.classList.add('in');});}

  var bar=document.querySelector('.scroll-progress');
  var ol=document.querySelector('.preview-home .production-method ol');
  var ticking=false;
  function onScroll(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(function(){
      var d=document.documentElement;
      if(bar)bar.style.width=(d.scrollTop/Math.max(1,d.scrollHeight-d.clientHeight)*100)+'%';
      if(ol){var r=ol.getBoundingClientRect();var p=Math.min(100,Math.max(0,(window.innerHeight-r.top)/Math.max(1,r.height)*100));ol.style.setProperty('--line',p+'%');}
      ticking=false;
    });
  }
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();

  var v=document.querySelector('.preview-home .conversion-hero-media video');
  if(v&&'IntersectionObserver' in window){
    new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){});}
      else if(v.pause)v.pause();
    });}).observe(v);
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){if(v.pause)v.pause();}
      else{var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){});}
    });
  }

  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('.preview-home .button');
    if(!b)return;
    var r=b.getBoundingClientRect(),s=document.createElement('span');
    s.className='ripple';var d=Math.max(r.width,r.height);
    s.style.width=s.style.height=d+'px';
    s.style.left=(e.clientX-r.left-d/2)+'px';
    s.style.top=(e.clientY-r.top-d/2)+'px';
    b.appendChild(s);setTimeout(function(){s.remove();},650);
  });
})();

// Aesthetic fix: hide WhatsApp float while hero (with its own CTA) is on screen
(function(){
  var hero=document.querySelector('.preview-home .conversion-hero');
  if(!hero||!('IntersectionObserver' in window)){document.body.classList.remove('hero-inview');return;}
  new IntersectionObserver(function(es){
    es.forEach(function(e){document.body.classList.toggle('hero-inview',e.isIntersecting);});
  },{threshold:.18}).observe(hero);
})();
