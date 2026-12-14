document.documentElement.classList.add("js");

const menuButton = document.getElementById("menuButton");
const mainNavigation = document.getElementById("mainNavigation");

function closeMenu() {
  if (!menuButton || !mainNavigation) {
    return;
  }

  mainNavigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Abrir menú");
  menuButton.textContent = "Menú";
  document.body.classList.remove("menu-open");
}

if (menuButton && mainNavigation) {
  menuButton.addEventListener("click", () => {
    const menuIsOpen = mainNavigation.classList.toggle("is-open");

    menuButton.setAttribute("aria-expanded", String(menuIsOpen));
    menuButton.setAttribute(
      "aria-label",
      menuIsOpen ? "Cerrar menú" : "Abrir menú"
    );
    menuButton.textContent = menuIsOpen ? "Cerrar" : "Menú";
    document.body.classList.toggle("menu-open", menuIsOpen);
  });

  mainNavigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });
}

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

function revealOnEnter(elements, options) {
  if (!elements.length) {
    return;
  }

  if (prefersReducedMotion || typeof IntersectionObserver !== "function") {
    elements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver((entries, revealObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, options);

  elements.forEach((element) => {
    const rect = element.getBoundingClientRect();
    const alreadyVisible = rect.top < window.innerHeight && rect.bottom > 0;

    if (alreadyVisible) {
      element.classList.add("is-visible");
      return;
    }

    observer.observe(element);
  });
}

revealOnEnter(document.querySelectorAll(".reveal"), {
  threshold: 0.05,
  rootMargin: "0px 0px -6% 0px",
});

revealOnEnter(document.querySelectorAll(".principle"), {
  threshold: 0.01,
  rootMargin: "0px 0px 0px 0px",
});

if (document.documentElement.classList.contains("logo-intro")) {
  const brandLogo = document.querySelector(".brand-logo");

  const clearLogoIntro = () => {
    document.documentElement.classList.remove("logo-intro");
  };

  if (brandLogo) {
    brandLogo.addEventListener("animationend", (event) => {
      if (event.animationName === "logo-accent-in") {
        clearLogoIntro();
      }
    });
  }

  window.setTimeout(clearLogoIntro, 1500);
}

const atelierArt = document.querySelector(".atelier-art");

if (
  atelierArt &&
  !prefersReducedMotion &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches
) {
  const atelier = atelierArt.closest(".atelier");

  atelier.addEventListener("pointermove", (event) => {
    const bounds = atelier.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    atelierArt.style.transform = `translate3d(${(x * 12).toFixed(2)}px, ${(y * 8).toFixed(2)}px, 0)`;
  });

  atelier.addEventListener("pointerleave", () => {
    atelierArt.style.transform = "";
  });
}
