// SUJAL SALUNKHE — CINEMATIC PORTFOLIO INTERACTIONS
document.addEventListener("DOMContentLoaded", () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Thin scroll progress indicator
  const progress = document.createElement("div");
  progress.id = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  document.body.appendChild(progress);

  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? (window.scrollY / max) * 100 : 0;
    progress.style.width = percent + "%";
  };
  updateProgress();
  window.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress);

  // Reveal sections and their content as they enter the viewport
  const revealElements = document.querySelectorAll(
    ".section .eyebrow, .section h2, .about-intro > p, .about-detail, .about-stats > div, .project, .achievement-card, .leadership-facts > div, .skill-list span, .certificate-card, .contact .social-links a, .hero .eyebrow, .hero-main, .hero-bottom"
  );
  revealElements.forEach((element, index) => {
    element.classList.add("reveal");
    if (index % 4 === 1) element.style.transitionDelay = "80ms";
    if (index % 4 === 2) element.style.transitionDelay = "150ms";
    if (index % 4 === 3) element.style.transitionDelay = "220ms";
  });

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealElements.forEach(element => revealObserver.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("visible"));
  }

  // Animate community statistics when they first appear
  const numberElements = document.querySelectorAll(".about-stats strong, .leadership-facts strong");
  const animateNumber = element => {
    const target = Number(element.textContent.trim());
    if (!Number.isFinite(target) || reduceMotion) return;
    const start = performance.now();
    const duration = 1100;
    const tick = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      element.textContent = String(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const numberObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    numberElements.forEach(element => numberObserver.observe(element));
  }

  // One observer controls both navigation and the floating portrait.
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".navbar nav a");
  document.body.dataset.activeSection = "home";
  if ("IntersectionObserver" in window) {
    const visibleSections = new Map();
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => visibleSections.set(entry.target.id, entry.intersectionRatio));
      let activeId = "home";
      let highest = 0;
      visibleSections.forEach((ratio, id) => {
        if (ratio > highest) { highest = ratio; activeId = id; }
      });
      document.body.dataset.activeSection = activeId;
      navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + activeId));
    }, { threshold: [0, .12, .25, .4, .55, .7], rootMargin: "-14% 0px -14% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }

  // Certificate image lightbox
  const certificateButtons = document.querySelectorAll("[data-certificate-image]");
  if (certificateButtons.length) {
    const lightbox = document.createElement("div");
    lightbox.className = "certificate-lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Certificate preview");
    lightbox.innerHTML = '<button class="certificate-lightbox-close" type="button">CLOSE ✕</button><img alt="Expanded certificate preview">';
    document.body.appendChild(lightbox);
    const preview = lightbox.querySelector("img");
    const closeButton = lightbox.querySelector(".certificate-lightbox-close");
    let lastTrigger = null;
    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      document.body.style.overflow = "";
      if (lastTrigger) lastTrigger.focus();
    };
    certificateButtons.forEach(button => {
      button.addEventListener("click", () => {
        lastTrigger = button;
        preview.src = button.dataset.certificateImage;
        preview.alt = button.querySelector("img").alt;
        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
        closeButton.focus();
      });
    });
    closeButton.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", event => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && lightbox.classList.contains("is-open")) closeLightbox();
    });
  }



  // Count-up cards when visible, plus animate the decorative progress bar.
  const countCards = document.querySelectorAll(".number-cards [data-count-to]");
  const countCard = el => {
    const target = Number(el.dataset.countTo);
    if(reduceMotion){el.textContent=String(target);return;}
    const start=performance.now(), dur=1300;
    const tick=now=>{const t=Math.min((now-start)/dur,1);el.textContent=String(Math.round(target*(1-Math.pow(1-t,3))));if(t<1)requestAnimationFrame(tick);};
    requestAnimationFrame(tick);
  };
  if("IntersectionObserver" in window){
    const statsObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){if(entry.target.matches("[data-count-to]"))countCard(entry.target);else entry.target.classList.add("is-visible");statsObserver.unobserve(entry.target);}
    }),{threshold:.35});
    countCards.forEach(el=>statsObserver.observe(el));
    const bar=document.querySelector(".number-strip-bar");if(bar)statsObserver.observe(bar);
  } else countCards.forEach(countCard);

  // Gentle pointer parallax on the portrait (disabled for touch/reduced-motion).
  const portrait = document.querySelector(".hero-portrait-wrap");
  if (portrait && !reduceMotion && window.matchMedia("(pointer:fine)").matches) {
    portrait.addEventListener("pointermove", event => {
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      portrait.style.transform = `translate3d(${x * 9}px,${y * 9}px,0)`;
    });
    portrait.addEventListener("pointerleave", () => { portrait.style.transform = ""; });
  }



  // Reference-video motion system: persistent animated character + scroll-scrubbed composition.
  const character = document.getElementById("scrolling-portrait");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = document.querySelectorAll(".navbar nav a");
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const ease = t => { t=clamp(t,0,1); return t*t*(3-2*t); };

  // Reveal text and cards as they enter view; each item gets its own stagger.
  const revealTargets = document.querySelectorAll(
    ".hero-index,.reference-title .hero-line,.hero-role,.hero-actions,.hero-bottom,"+
    ".manifesto-top,.manifesto-band h2,.manifesto-bottom,.section .eyebrow,.section h2,"+
    ".about-intro p,.about-detail,.about-stats > div,.project,.achievement-card,"+
    ".leadership-copy,.leadership-facts > div,.skill-list span,.certificate-card,.social-links a"
  );
  revealTargets.forEach((el,i) => {
    el.classList.add("motion-reveal");
    el.style.setProperty("--reveal-delay", Math.min(i%6,5)*75+"ms");
  });
  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealIO = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){ entry.target.classList.add("motion-in"); observer.unobserve(entry.target); }
      });
    }, {threshold:.12, rootMargin:"0px 0px -8% 0px"});
    revealTargets.forEach(el => revealIO.observe(el));
  } else revealTargets.forEach(el => el.classList.add("motion-in"));

  // Animate the real 8-frame WebP walk cycle; scroll scrubs its placement and scale.
  if (character && sections.length) {
    const keyframes = [
      {at:0, x:0, y:0, scale:1, rotate:0, right:3.2},
      {at:.12,x:-12,y:-9,scale:.94,rotate:-.5,right:3.2},
      {at:.28,x:-24,y:2,scale:.90,rotate:.4,right:2.6},
      {at:.45,x:-6,y:-10,scale:.88,rotate:-.3,right:2.4},
      {at:.63,x:-26,y:0,scale:.86,rotate:.4,right:2.2},
      {at:.80,x:-10,y:-8,scale:.88,rotate:-.3,right:2.4},
      {at:1,x:-4,y:0,scale:.82,rotate:0,right:2.8}
    ];
    let raf=0, maxScroll=1;
    const measure=()=>{maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);};
    const render=()=>{
      raf=0;
      const p=clamp(scrollY/maxScroll,0,1);
      let a=keyframes[0], b=keyframes[keyframes.length-1];
      for(let i=0;i<keyframes.length-1;i++){if(p>=keyframes[i].at&&p<=keyframes[i+1].at){a=keyframes[i];b=keyframes[i+1];break;}}
      const t=ease((p-a.at)/(b.at-a.at||1));
      const mix=(k)=>a[k]+(b[k]-a[k])*t;
      character.style.setProperty("--char-x",mix("x")+"px");
      character.style.setProperty("--char-y",mix("y")+"px");
      character.style.setProperty("--char-scale",mix("scale"));
      character.style.setProperty("--char-rotate",mix("rotate")+"deg");
      character.style.setProperty("--char-right",mix("right")+"vw");
      const focusY=innerHeight*.43;
      let active="home", best=Infinity;
      sections.forEach(section=>{
        const r=section.getBoundingClientRect();
        const distance=Math.abs((r.top+r.height*.35)-focusY);
        if(distance<best){best=distance;active=section.id;}
      });
      document.body.dataset.activeSection=active;
      navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+active));
    };
    const queue=()=>{if(!raf)raf=requestAnimationFrame(render);};
    measure();render();
    addEventListener("scroll",queue,{passive:true});
    addEventListener("resize",()=>{measure();queue();},{passive:true});
    addEventListener("load",()=>{measure();queue();},{once:true});
    if(document.fonts?.ready)document.fonts.ready.then(()=>{measure();queue();});
  }

  // One-shot 100% opening sequence, matching the reference without replaying on scroll.
  if (!reduceMotion && !sessionStorage.getItem("sujal-intro-seen")) {
    const loader=document.createElement("div");
    loader.className="cinematic-loader";
    loader.setAttribute("aria-label","Portfolio loading");
    loader.innerHTML='<div class="loader-topline">SUJAL SALUNKHE / PORTFOLIO <span>2026</span></div><div class="loader-number">0</div><div class="loader-bottomline">AIML STUDENT · DEVELOPER · BUILDER</div>';
    document.body.appendChild(loader);
    const number=loader.querySelector(".loader-number");
    const began=performance.now(), duration=1050;
    const count=now=>{
      const t=clamp((now-began)/duration,0,1);
      number.textContent=String(Math.round(100*ease(t)));
      if(t<1)requestAnimationFrame(count);
      else setTimeout(()=>{loader.classList.add("loader-out");sessionStorage.setItem("sujal-intro-seen","1");setTimeout(()=>loader.remove(),850);},120);
    };
    requestAnimationFrame(count);
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
