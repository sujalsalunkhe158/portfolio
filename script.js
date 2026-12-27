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



  // Premium scene choreography: one pinned character travels between editorial scenes.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const character = document.querySelector("#scrolling-portrait");
    const mobile = window.matchMedia("(max-width: 760px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Use numeric transform values only. Avoid animating "auto", "left" or custom properties.
    if (character && !reduce) {
      gsap.set(character, { xPercent:0, x:0, y:0, scale:1, rotation:0, transformOrigin:"50% 100%", force3D:true });
      const travel = gsap.timeline({
        scrollTrigger: {
          trigger: "main",
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          invalidateOnRefresh: true
        }
      });
      const poses = [
        {x:0, y:0, scale:1, rotation:0},
        {x:()=>-Math.min(innerWidth*.34,470), y:-10, scale:.92, rotation:-1},
        {x:0, y:5, scale:.88, rotation:1},
        {x:()=>-Math.min(innerWidth*.30,410), y:-6, scale:.86, rotation:-.8},
        {x:0, y:0, scale:.9, rotation:.8},
        {x:()=>-Math.min(innerWidth*.28,380), y:-5, scale:.84, rotation:-.8},
        {x:0, y:0, scale:.82, rotation:0}
      ];
      poses.forEach((pose,index)=>{
        const vars={...pose, duration:[.12,.12,.16,.16,.16,.12,.16][index], ease:"none"};
        if(index===0) travel.to(character,vars);
        else travel.to(character,vars);
      });
      // Character has a reserved foreground lane; text remains readable beneath it.
      gsap.set(character,{position:"fixed",right:0,bottom:0,left:"auto",zIndex:14,pointerEvents:"none"});
    }

    // Scroll-scrubbed section parallax and oversized typography.
    gsap.utils.toArray(".manifesto-band,.orbit-section,.reference-contact").forEach(panel=>{
      const heading=panel.querySelector("h2");
      if(heading && !reduce){
        gsap.fromTo(heading,{y:85,scale:.94,autoAlpha:.55},{y:0,scale:1,autoAlpha:1,ease:"none",
          scrollTrigger:{trigger:panel,start:"top bottom",end:"center center",scrub:.8}});
      }
    });

    // Per-element reveals, staggered across the scroll journey.
    if(!reduce){
      gsap.utils.toArray(".hero-index,.reference-title .hero-line,.hero-role,.hero-actions,.hero-bottom").forEach((el,i)=>{
        gsap.fromTo(el,{y:48,autoAlpha:0,clipPath:"inset(0 0 100% 0)"},{y:0,autoAlpha:1,clipPath:"inset(0 0 0% 0)",duration:1,ease:"power3.out",delay:i*.08});
      });
      gsap.utils.toArray(".section .eyebrow,.section h2,.about-intro p,.about-detail,.about-stats > div,.project,.achievement-card,.leadership-facts > div,.skill-list span,.certificate-card,.social-links a").forEach(el=>{
        gsap.fromTo(el,{y:42,autoAlpha:0},{y:0,autoAlpha:1,duration:.85,ease:"power3.out",
          scrollTrigger:{trigger:el,start:"top 88%",once:true}});
      });
    } else {
      gsap.set(".motion-reveal",{clearProps:"all"});
    }

    // Hover depth on desktop only; touch devices retain simple tap interactions.
    if(window.matchMedia("(hover:hover) and (pointer:fine)").matches && !reduce){
      gsap.utils.toArray(".project,.achievement-card,.certificate-card").forEach(el=>{
        el.addEventListener("pointerenter",()=>gsap.to(el,{y:-9,duration:.32,ease:"power2.out",overwrite:true}));
        el.addEventListener("pointerleave",()=>gsap.to(el,{y:0,duration:.4,ease:"power2.out",overwrite:true}));
      });
      const cursor=document.createElement("div");
      cursor.className="custom-cursor";
      cursor.setAttribute("aria-hidden","true");
      document.body.appendChild(cursor);
      window.addEventListener("pointermove",e=>gsap.to(cursor,{x:e.clientX,y:e.clientY,duration:.18,ease:"power2.out",overwrite:true}),{passive:true});
      document.querySelectorAll("a,button").forEach(el=>{
        el.addEventListener("pointerenter",()=>cursor.classList.add("cursor-active"));
        el.addEventListener("pointerleave",()=>cursor.classList.remove("cursor-active"));
      });
    }

    // Brief 0–100 intro, once per tab session; reduced-motion users skip it.
    if(!reduce && !sessionStorage.getItem("sujal-intro-seen")){
      const intro=document.createElement("div");
      intro.className="cinematic-loader";
      intro.setAttribute("role","status");
      intro.setAttribute("aria-label","Portfolio loading");
      intro.innerHTML='<div class="loader-topline">SUJAL SALUNKHE / PORTFOLIO <span>2026</span></div><div class="loader-number">0</div><div class="loader-bottomline">BUILDING INTELLIGENCE · CREATING IMPACT</div>';
      document.body.appendChild(intro);
      const counter={value:0}, number=intro.querySelector(".loader-number");
      gsap.to(counter,{value:100,duration:1.05,ease:"power2.inOut",onUpdate:()=>number.textContent=Math.round(counter.value),onComplete:()=>{
        gsap.to(intro,{yPercent:-105,duration:.8,ease:"power4.inOut",delay:.12,onComplete:()=>intro.remove()});
        sessionStorage.setItem("sujal-intro-seen","1");
      }});
    }
    ScrollTrigger.refresh();
    window.addEventListener("load",()=>ScrollTrigger.refresh(),{once:true});
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
