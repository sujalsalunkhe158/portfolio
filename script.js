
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

});
