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

  // Active navigation state
  const sections = document.querySelectorAll("main section[id]");
  document.body.dataset.activeSection = "home";
  const navLinks = document.querySelectorAll(".navbar nav a");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          document.body.dataset.activeSection = entry.target.id;
          navLinks.forEach(link => {
            link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { threshold: 0.35 });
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



  // Animated opening counter and loader exit.
  const loader = document.querySelector(".intro-loader");
  if (loader) {
    const counter = loader.querySelector(".intro-loader-number");
    const started = performance.now();
    const duration = reduceMotion ? 0 : 1450;
    const countTick = now => {
      const t = duration ? Math.min((now-started)/duration,1) : 1;
      counter.textContent = String(Math.round(100*(1-Math.pow(1-t,3))));
      if(t<1) requestAnimationFrame(countTick);
      else window.setTimeout(()=>loader.classList.add("is-done"), reduceMotion?0:350);
    };
    requestAnimationFrame(countTick);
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


  // Move the same transparent full-body portrait between page sections.
  const floatingPortrait = document.getElementById("scrolling-portrait");
  const choreographySections = document.querySelectorAll("main section[id]");
  if (floatingPortrait && "IntersectionObserver" in window) {
    const sectionVisibility = new Map();
    const portraitObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => sectionVisibility.set(entry.target.id, entry.intersectionRatio));
      let activeId = "", highest = 0;
      sectionVisibility.forEach((ratio, id) => {
        if (ratio > highest) { highest = ratio; activeId = id; }
      });
      if (activeId) document.body.dataset.activeSection = activeId;
    }, { threshold: [0, .15, .3, .45, .6, .75], rootMargin: "-12% 0px -12% 0px" });
    choreographySections.forEach(section => portraitObserver.observe(section));
  } else if (floatingPortrait) {
    document.body.dataset.activeSection = "home";
  }

  // Current year in footer
  const footer = document.querySelector("footer p");
  if (footer) footer.textContent = `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
});
