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



  // GSAP + ScrollTrigger cinematic timeline. Motion is scrubbed directly by scroll position.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);
    const character = document.querySelector("#scrolling-portrait");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (character && !reduce) {
      gsap.set(character, { transformOrigin: "50% 100%", force3D: true });
      const story = gsap.timeline({
        scrollTrigger: {
          trigger: "main",
          start: "top top",
          end: "bottom bottom",
          scrub: 1.15,
          invalidateOnRefresh: true
        }
      });
      story
        .to(character, { "--char-right":"3vw", "--char-x":"0px", "--char-y":"0px", "--char-scale":1, "--char-rotate":"0deg", duration:.12, ease:"none" })
        .to(character, { "--char-right":"auto", "--char-x":"-38vw", "--char-y":"-1vh", "--char-scale":.94, "--char-rotate":"-1deg", duration:.12, ease:"none" })
        .to(character, { "--char-right":"2vw", "--char-x":"0px", "--char-y":"1vh", "--char-scale":.88, "--char-rotate":"1deg", duration:.16, ease:"none" })
        .to(character, { "--char-right":"auto", "--char-x":"-34vw", "--char-y":"0px", "--char-scale":.86, "--char-rotate":"-1deg", duration:.16, ease:"none" })
        .to(character, { "--char-right":"2vw", "--char-x":"0px", "--char-y":"-1vh", "--char-scale":.88, "--char-rotate":"1deg", duration:.16, ease:"none" })
        .to(character, { "--char-right":"auto", "--char-x":"-32vw", "--char-y":"0px", "--char-scale":.84, "--char-rotate":"-1deg", duration:.12, ease:"none" })
        .to(character, { "--char-right":"2vw", "--char-x":"0px", "--char-y":"0px", "--char-scale":.82, "--char-rotate":"0deg", duration:.16, ease:"none" });

      // Depth/parallax layers move at different rates while scrolling.
      gsap.utils.toArray(".manifesto-band,.orbit-section,.reference-contact").forEach((panel) => {
        const heading=panel.querySelector("h2");
        if(heading) gsap.fromTo(heading,{y:70,opacity:.45},{y:0,opacity:1,ease:"none",scrollTrigger:{trigger:panel,start:"top 85%",end:"center center",scrub:.7}});
      });
    }

    // Staggered, per-element entrances; no all-at-once page-load animation.
    gsap.utils.toArray(".section .eyebrow,.section h2,.about-intro p,.about-detail,.about-stats > div,.project,.achievement-card,.leadership-facts > div,.skill-list span,.certificate-card,.social-links a").forEach((el) => {
      gsap.fromTo(el,{y:38,autoAlpha:0},{y:0,autoAlpha:1,duration:.85,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 88%",once:true}});
    });
    gsap.utils.toArray(".project,.achievement-card,.certificate-card").forEach((el)=>{
      el.addEventListener("mouseenter",()=>gsap.to(el,{y:-8,duration:.3,ease:"power2.out"}));
      el.addEventListener("mouseleave",()=>gsap.to(el,{y:0,duration:.35,ease:"power2.out"}));
    });
    // Reference-style opening counter, played once per browser session.
    if (!reduce && !sessionStorage.getItem("sujal-intro-seen")) {
      const intro=document.createElement("div");
      intro.className="cinematic-loader";
      intro.setAttribute("role","status");
      intro.setAttribute("aria-label","Portfolio loading");
      intro.innerHTML='<div class="loader-topline">SUJAL SALUNKHE / PORTFOLIO <span>2026</span></div><div class="loader-number">0</div><div class="loader-bottomline">AIML STUDENT · DEVELOPER · BUILDER</div>';
      document.body.appendChild(intro);
      const number=intro.querySelector(".loader-number");
      const count={value:0};
      gsap.to(count,{value:100,duration:1.25,ease:"power2.inOut",onUpdate:()=>number.textContent=Math.round(count.value),onComplete:()=>{
        gsap.to(intro,{yPercent:-105,duration:.85,ease:"power4.inOut",delay:.18,onComplete:()=>intro.remove()});
        sessionStorage.setItem("sujal-intro-seen","1");
      }});
    }
    ScrollTrigger.refresh();
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
