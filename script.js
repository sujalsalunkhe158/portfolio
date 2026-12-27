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



  // Continuous scroll-linked portrait choreography.
  const movingPortrait = document.getElementById("scrolling-portrait");
  const pageSections = Array.from(document.querySelectorAll("main section[id]"));
  const pageNavLinks = document.querySelectorAll(".navbar nav a");
  if (movingPortrait && pageSections.length) {
    const poses = {
      home:          { right: 3.5, x: 0,   y: 0,   scale: .96, rotate: 0 },
      about:         { right: 2.5, x: -8,  y: -8,  scale: .92, rotate: -.4 },
      projects:      { right: 1.5, x: 0,   y: 8,   scale: .86, rotate: .3 },
      achievements:  { right: 3.5, x: 12,  y: -4,  scale: .88, rotate: -.3 },
      leadership:    { right: 2.0, x: -5,  y: 4,   scale: .9,  rotate: .2 },
      events:        { right: 3.0, x: 8,   y: -6,  scale: .86, rotate: -.2 },
      certifications:{ right: 1.8, x: -6,  y: 5,   scale: .88, rotate: .25 },
      orbit:         { right: 3.0, x: 10,  y: -8,  scale: .86, rotate: -.25 },
      skills:        { right: 2.0, x: -5,  y: 2,   scale: .9,  rotate: .2 },
      contact:       { right: 4.0, x: 0,   y: 0,   scale: .82, rotate: 0 }
    };
    const defaultPose = poses.home;
    let sectionStops = [];
    let lastActive = "";
    let ticking = false;
    const clamp01 = value => Math.max(0, Math.min(1, value));
    const smooth = value => { const t=clamp01(value); return t*t*(3-2*t); };
    const mix = (a,b,t) => a+(b-a)*t;
    const refreshStops = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      sectionStops = pageSections.map(section => ({
        id: section.id,
        at: clamp01((section.getBoundingClientRect().top + window.scrollY) / maxScroll),
        pose: poses[section.id] || defaultPose
      }));
      if (!sectionStops.length || sectionStops[0].id !== "home") {
        sectionStops.unshift({id:"home",at:0,pose:defaultPose});
      }
    };
    const paintPortrait = () => {
      ticking = false;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = clamp01(window.scrollY / maxScroll);
      let left = sectionStops[0] || {at:0,pose:defaultPose,id:"home"};
      let right = sectionStops[sectionStops.length-1] || left;
      for(let i=0;i<sectionStops.length-1;i++){
        if(progress >= sectionStops[i].at && progress <= sectionStops[i+1].at){
          left=sectionStops[i]; right=sectionStops[i+1]; break;
        }
      }
      const span = Math.max(.0001,right.at-left.at);
      const t = smooth((progress-left.at)/span);
      const pose = {};
      ["right","x","y","scale","rotate"].forEach(key=>pose[key]=mix(left.pose[key],right.pose[key],t));
      movingPortrait.style.setProperty("--portrait-right",pose.right+"vw");
      movingPortrait.style.setProperty("--portrait-x",pose.x+"px");
      movingPortrait.style.setProperty("--portrait-y",pose.y+"px");
      movingPortrait.style.setProperty("--portrait-scale",pose.scale);
      movingPortrait.style.setProperty("--portrait-rotate",pose.rotate+"deg");
      // Active section and navigation follow the same scroll position.
      const marker = window.scrollY + window.innerHeight*.38;
      let active = pageSections[0]?.id || "home";
      for(const section of pageSections){
        if(section.offsetTop <= marker) active=section.id;
      }
      if(active !== lastActive){
        lastActive=active;
        document.body.dataset.activeSection=active;
        pageNavLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+active));
      }
    };
    const requestPaint = () => { if(!ticking){ticking=true;requestAnimationFrame(paintPortrait);} };
    refreshStops();
    paintPortrait();
    window.addEventListener("scroll",requestPaint,{passive:true});
    window.addEventListener("resize",()=>{refreshStops();requestPaint();},{passive:true});
    window.addEventListener("load",()=>{refreshStops();requestPaint();},{once:true});
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>{refreshStops();requestPaint();});
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
