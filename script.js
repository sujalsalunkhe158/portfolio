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



  // Reference-style portrait: stays on the right, with continuous scroll-linked movement.
  const movingPortrait = document.getElementById("scrolling-portrait");
  const pageSections = Array.from(document.querySelectorAll("main section[id]"));
  const pageNavLinks = document.querySelectorAll(".navbar nav a");
  if (movingPortrait && pageSections.length) {
    const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
    const smooth = v => { const t=clamp(v,0,1); return t*t*(3-2*t); };
    const stops = {
      home:[0, 0, .98, 0],
      about:[.12,-10,.92,-.3],
      projects:[.24,8,.88,.25],
      achievements:[.36,-5,.88,-.2],
      leadership:[.49,8,.9,.2],
      events:[.60,-8,.86,-.2],
      certifications:[.70,6,.88,.2],
      orbit:[.81,-8,.86,-.2],
      skills:[.91,5,.9,.15],
      contact:[1,0,.84,0]
    };
    let ticking=false, maxScroll=1;
    const updateMax=()=>{maxScroll=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);};
    const paint=()=>{
      ticking=false;
      const progress=clamp(window.scrollY/maxScroll,0,1);
      const points=pageSections.map(section=>{
        const top=section.getBoundingClientRect().top+window.scrollY;
        const fallback=[progress,0,.9,0];
        const pose=stops[section.id]||fallback;
        return {id:section.id,at:clamp(top/maxScroll,0,1),x:pose[1],scale:pose[2],rotate:pose[3]};
      }).sort((a,b)=>a.at-b.at);
      if(!points.length)return;
      let a=points[0],b=points[points.length-1];
      for(let i=0;i<points.length-1;i++){if(progress>=points[i].at&&progress<=points[i+1].at){a=points[i];b=points[i+1];break;}}
      const t=smooth((progress-a.at)/Math.max(.0001,b.at-a.at));
      const x=a.x+(b.x-a.x)*t, scale=a.scale+(b.scale-a.scale)*t, rotate=a.rotate+(b.rotate-a.rotate)*t;
      const y=Math.sin(progress*Math.PI*pageSections.length)*7;
      movingPortrait.style.setProperty("--portrait-x",x+"px");
      movingPortrait.style.setProperty("--portrait-y",y+"px");
      movingPortrait.style.setProperty("--portrait-scale",scale);
      movingPortrait.style.setProperty("--portrait-rotate",rotate+"deg");
      movingPortrait.style.setProperty("--portrait-right","2.4vw");
      const marker=window.scrollY+window.innerHeight*.42;
      let active="home";
      for(const section of pageSections){if(section.offsetTop<=marker)active=section.id;}
      document.body.dataset.activeSection=active;
      pageNavLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+active));
    };
    const requestPaint=()=>{if(!ticking){ticking=true;requestAnimationFrame(paint);}};
    updateMax();paint();
    window.addEventListener("scroll",requestPaint,{passive:true});
    window.addEventListener("resize",()=>{updateMax();requestPaint();},{passive:true});
    window.addEventListener("load",()=>{updateMax();requestPaint();},{once:true});
    if(document.fonts?.ready)document.fonts.ready.then(()=>{updateMax();requestPaint();});
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
