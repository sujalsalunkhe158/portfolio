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



  // Single GSAP motion system for the full portfolio.
  if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    const character = document.querySelector("#scrolling-portrait");
    const sections = gsap.utils.toArray("main section[id]");
    const navLinks = document.querySelectorAll(".navbar nav a");

    // One-time cinematic preloader.
    if (!reduceMotion && !sessionStorage.getItem("sujal-intro-seen")) {
      const intro = document.createElement("div");
      intro.className = "cinematic-loader";
      intro.setAttribute("role", "status");
      intro.setAttribute("aria-label", "Portfolio loading");
      intro.innerHTML = '<div class="loader-topline">SUJAL SALUNKHE / PORTFOLIO <span>2026</span></div><div class="loader-number">0</div><div class="loader-bottomline">BUILDING INTELLIGENCE · CREATING IMPACT</div>';
      document.body.appendChild(intro);
      const counter = { value: 0 };
      const number = intro.querySelector(".loader-number");
      gsap.to(counter, {
        value: 100, duration: 1.05, ease: "power2.inOut",
        onUpdate: () => number.textContent = Math.round(counter.value),
        onComplete: () => gsap.to(intro, {
          yPercent: -105, duration: .8, ease: "power4.inOut", delay: .12,
          onComplete: () => { intro.remove(); sessionStorage.setItem("sujal-intro-seen", "1"); }
        })
      });
    }

    if (!reduceMotion) {
      // Full-body animated WebP is the character source; GSAP moves the whole character
      // between story scenes. Use only numeric transform values so ScrollTrigger can scrub.
      if (character) {
        const media = gsap.matchMedia();
        media.add("(min-width: 761px)", () => {
          const rightShift = 0;
          const leftShift = () => {
            const width = character.getBoundingClientRect().width || innerWidth * .21;
            const right = Math.max(0, Math.min(42, innerWidth * .026));
            return -(innerWidth - width - right - innerWidth * .035);
          };
          const centerShift = () => {
            const width = character.getBoundingClientRect().width || innerWidth * .21;
            const right = Math.max(0, Math.min(42, innerWidth * .026));
            return -(innerWidth / 2 - width / 2 - (innerWidth - right - width));
          };
          const scene = {
            home:          {x:rightShift, scale:1,    y:0,   rotation:0},
            about:         {x:leftShift,  scale:.94, y:-8,  rotation:-.6},
            projects:      {x:rightShift, scale:.88, y:4,   rotation:.5},
            achievements:  {x:leftShift,  scale:.86, y:-5,  rotation:-.5},
            leadership:    {x:rightShift, scale:.88, y:3,   rotation:.4},
            events:        {x:leftShift,  scale:.84, y:-6,  rotation:-.5},
            certifications:{x:rightShift, scale:.86, y:2,   rotation:.4},
            orbit:         {x:leftShift,  scale:.82, y:-5,  rotation:-.4},
            skills:        {x:rightShift, scale:.84, y:0,   rotation:.3},
            contact:       {x:centerShift,scale:.78, y:-4,  rotation:0}
          };
          gsap.set(character,{x:0,y:0,scale:1,rotation:0,transformOrigin:"50% 100%",force3D:true});
          // Every scene gets its own ScrollTrigger, so movement lines up with the
          // real section boundaries instead of arbitrary percentages of page height.
          sections.forEach(section=>{
            const pose=scene[section.id];
            if(!pose || section.id==="home") return;
            gsap.to(character,{
              x:pose.x,y:pose.y,scale:pose.scale,rotation:pose.rotation,
              ease:"none",
              scrollTrigger:{
                trigger:section,start:"top 84%",end:"top 36%",
                scrub:1.05,invalidateOnRefresh:true
              }
            });
          });
          return () => {
            gsap.killTweensOf(character);
            gsap.set(character,{clearProps:"transform"});
          };
        });
        media.add("(max-width: 760px)",()=>{
          gsap.set(character,{clearProps:"transform"});
        });
      }

      // Staggered title entrances, card reveals and hover depth.
      gsap.utils.toArray(".hero-index,.reference-title .hero-line,.hero-role,.hero-tagline,.hero-actions,.hero-bottom").forEach((el, i) => {
        gsap.fromTo(el, { y: 42, autoAlpha: 0, clipPath: "inset(0 0 100% 0)" }, {
          y: 0, autoAlpha: 1, clipPath: "inset(0 0 0% 0)", duration: .95,
          delay: i * .08, ease: "power3.out", clearProps: "clipPath"
        });
      });

      gsap.utils.toArray(".section .eyebrow,.section h2,.about-intro p,.about-detail,.about-stats > div,.project,.achievement-card,.leadership-copy,.leadership-facts > div,.skill-list span,.certificate-card,.social-links a").forEach((el) => {
        gsap.fromTo(el, { y: 42, autoAlpha: 0 }, {
          y: 0, autoAlpha: 1, duration: .8, ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 88%", once: true }
        });
      });

      // Parallax depth for oversized editorial headings.
      gsap.utils.toArray(".manifesto-band h2,.orbit-heading h2,.reference-contact h2").forEach(el => {
        gsap.fromTo(el, { y: 75, scale: .95 }, {
          y: 0, scale: 1, ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "center center", scrub: .75 }
        });
      });

      // Magnetic button feel and custom cursor for pointer devices.
      if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
        const cursor = document.createElement("div");
        cursor.className = "custom-cursor";
        cursor.setAttribute("aria-hidden", "true");
        document.body.appendChild(cursor);
        window.addEventListener("pointermove", e => gsap.to(cursor, {
          x: e.clientX, y: e.clientY, duration: .16, ease: "power2.out", overwrite: true
        }), { passive: true });
        document.querySelectorAll("a,button").forEach(el => {
          el.addEventListener("pointerenter", () => cursor.classList.add("cursor-active"));
          el.addEventListener("pointerleave", () => cursor.classList.remove("cursor-active"));
        });
        gsap.utils.toArray(".hero-actions a,.nav-button,.social-links a").forEach(el => {
          el.addEventListener("pointermove", e => {
            const r = el.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            gsap.to(el, { x: dx * .12, y: dy * .12, duration: .25, overwrite: true });
          });
          el.addEventListener("pointerleave", () => gsap.to(el, { x: 0, y: 0, duration: .35, overwrite: true }));
        });
      }

      // Active navigation follows the section crossing the visual midpoint.
      sections.forEach(section => ScrollTrigger.create({
        trigger: section, start: "top 45%", end: "bottom 45%",
        onEnter: () => setActive(section.id),
        onEnterBack: () => setActive(section.id)
      }));
      function setActive(id) {
        document.body.dataset.activeSection = id;
        navLinks.forEach(link => link.classList.toggle("active", link.getAttribute("href") === "#" + id));
      }
    } else {
      gsap.set(".motion-reveal,.reference-title .hero-line", { clearProps: "all" });
      if (character) gsap.set(character, { clearProps: "transform" });
    }

    ScrollTrigger.refresh();
    window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
    if (document.fonts?.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
