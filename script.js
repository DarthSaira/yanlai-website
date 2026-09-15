const menuButton = document.getElementById("menuButton");
const mainNavigation = document.getElementById("mainNavigation");

function closeMenu() {
  if (!menuButton || !mainNavigation) {
    return;
  }

  mainNavigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");
  menuButton.textContent = "Menu";
  document.body.classList.remove("menu-open");
}

if (menuButton && mainNavigation) {
  menuButton.addEventListener("click", () => {
    const menuIsOpen = mainNavigation.classList.toggle("is-open");

    menuButton.setAttribute("aria-expanded", String(menuIsOpen));
    menuButton.setAttribute(
      "aria-label",
      menuIsOpen ? "Close menu" : "Open menu"
    );
    menuButton.textContent = menuIsOpen ? "Close" : "Menu";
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
const revealElements = document.querySelectorAll(".reveal");

if (prefersReducedMotion) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.05,
      rootMargin: "0px 0px -6% 0px",
    }
  );

  revealElements.forEach((element) => {
    const rect = element.getBoundingClientRect();
    const alreadyVisible =
      rect.top < window.innerHeight && rect.bottom > 0;

    if (alreadyVisible) {
      element.classList.add("is-visible");
      return;
    }

    observer.observe(element);
  });
}

document.documentElement.classList.add("js");
