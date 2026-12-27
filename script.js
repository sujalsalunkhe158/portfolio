
// SUJAL SALUNKHE - PORTFOLIO JAVASCRIPT

document.addEventListener("DOMContentLoaded", () => {

    // Scroll reveal animation
    const revealElements = document.querySelectorAll(
        ".section, .project, .skill-list span"
    );

    revealElements.forEach(element => {
        element.classList.add("reveal");
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12
    });

    revealElements.forEach(element => {
        observer.observe(element);
    });

    // Active navigation link
    const sections = document.querySelectorAll("main section");
    const navLinks = document.querySelectorAll(".navbar nav a");

    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                navLinks.forEach(link => {
                    link.classList.toggle(
                        "active",
                        link.getAttribute("href") === "#" + entry.target.id
                    );
                });
            }
        });
    }, {
        threshold: 0.35
    });

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    // Automatically update footer year
    const footer = document.querySelector("footer p");

    if (footer) {
        footer.textContent =
            `© ${new Date().getFullYear()} SUJAL SALUNKHE`;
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

});
