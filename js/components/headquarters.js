const HEADINGS = {
  vestibulo: "vestibulo-heading",
  productos: "productos-heading",
  products: "productos-heading",
  soluciones: "soluciones-heading",
  solutions: "soluciones-heading",
  servicios: "soluciones-heading",
  estudio: "estudio-heading",
  contacto: "contacto-heading",
};

const CURRENT = {
  productos: "#productos",
  products: "#productos",
  soluciones: "#soluciones",
  solutions: "#soluciones",
  servicios: "#soluciones",
  estudio: "#estudio",
  contacto: "#contacto",
};

export function initHeadquarters() {
  const links = document.querySelectorAll(".main-navigation a, .footer-links a");

  const sync = () => {
    const id = location.hash.replace("#", "");
    const headingId = HEADINGS[id];
    const currentHref = CURRENT[id] || "";

    links.forEach((link) => {
      if (currentHref && link.getAttribute("href") === currentHref) {
        link.setAttribute("aria-current", "true");
        return;
      }

      link.removeAttribute("aria-current");
    });

    if (!headingId) {
      return;
    }

    const heading = document.getElementById(headingId);
    if (!heading) {
      return;
    }

    if (!heading.hasAttribute("tabindex")) {
      heading.setAttribute("tabindex", "-1");
    }

    heading.focus({ preventScroll: true });
  };

  window.addEventListener("hashchange", sync);

  if (location.hash) {
    sync();
  }
}
