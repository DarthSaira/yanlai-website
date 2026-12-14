const WORDMARK_VARIANTS = ["sans", "serif", "wide"];

const WORDMARK_LABELS = {
  sans: "Wordmark sans semibold. Activar para probar otra versión.",
  serif: "Wordmark serif. Activar para probar otra versión.",
  wide: "Wordmark sans ancho y ligero. Activar para probar otra versión.",
};

export function initHeader() {
  initMenu();
  initWordmarkReview();
}

function initMenu() {
  const menuButton = document.getElementById("menuButton");
  const navigation = document.getElementById("mainNavigation");

  if (!menuButton || !navigation) {
    return;
  }

  const label = menuButton.querySelector(".menu-button-label");

  const closeMenu = () => {
    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Abrir menú");
    if (label) {
      label.textContent = "Menú";
    }
    document.body.classList.remove("menu-open");
  };

  const openMenu = () => {
    navigation.classList.add("is-open");
    menuButton.setAttribute("aria-expanded", "true");
    menuButton.setAttribute("aria-label", "Cerrar menú");
    if (label) {
      label.textContent = "Cerrar";
    }
    document.body.classList.add("menu-open");
  };

  menuButton.addEventListener("click", () => {
    if (navigation.classList.contains("is-open")) {
      closeMenu();
      return;
    }

    openMenu();
    const firstLink = navigation.querySelector("a");
    if (firstLink) {
      firstLink.focus();
    }
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (!navigation.classList.contains("is-open")) {
      return;
    }

    if (event.key === "Escape") {
      closeMenu();
      menuButton.focus();
      return;
    }

    if (event.key !== "Tab") {
      return;
    }

    const focusable = [menuButton, ...navigation.querySelectorAll("a")];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  const desktopNavigation = window.matchMedia("(min-width: 801px)");
  const closeOnDesktop = (event) => {
    if (event.matches) {
      closeMenu();
    }
  };

  if (typeof desktopNavigation.addEventListener === "function") {
    desktopNavigation.addEventListener("change", closeOnDesktop);
  } else if (typeof desktopNavigation.addListener === "function") {
    desktopNavigation.addListener(closeOnDesktop);
  }
}

function initWordmarkReview() {
  const revision = new URLSearchParams(window.location.search).get("revision");

  if (revision !== "1") {
    return;
  }

  const link = document.querySelector("[data-wordmark]");

  if (!link) {
    return;
  }

  const button = document.createElement("button");
  button.type = "button";
  button.className = link.className;
  button.dataset.wordmark = "";
  button.dataset.variant = link.dataset.variant || "sans";
  button.innerHTML = link.innerHTML;
  button.setAttribute("aria-label", WORDMARK_LABELS[button.dataset.variant]);
  link.replaceWith(button);

  button.addEventListener("click", () => {
    const current = button.dataset.variant || "sans";
    const index = WORDMARK_VARIANTS.indexOf(current);
    const next = WORDMARK_VARIANTS[(index + 1) % WORDMARK_VARIANTS.length];

    document.querySelectorAll(".wordmark").forEach((mark) => {
      mark.dataset.variant = next;
    });

    button.setAttribute("aria-label", WORDMARK_LABELS[next]);
  });
}
