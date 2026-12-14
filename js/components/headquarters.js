const ALIAS = {
  vestibulo: "vestibulo",
  productos: "productos",
  products: "productos",
  soluciones: "soluciones",
  solutions: "soluciones",
  servicios: "soluciones",
  estudio: "estudio",
  contacto: "contacto",
};

const ORDER = ["vestibulo", "productos", "soluciones", "estudio", "contacto"];

const NAMES = {
  vestibulo: "Vestíbulo",
  productos: "Products",
  soluciones: "Solutions",
  estudio: "Estudio",
  contacto: "Contacto",
};

const CURRENT = {
  productos: "#productos",
  soluciones: "#soluciones",
  estudio: "#estudio",
  contacto: "#contacto",
};

const MODULE_COPY = [
  "Una vista de las operaciones del taller en un solo lugar.",
  "El registro de cada vehículo que entra al taller.",
  "Órdenes de reparación, clientes y vehículos organizados.",
  "Planificación del trabajo y organización del equipo.",
];

let started = false;

export function initHeadquarters() {
  const stage = document.getElementById("sede");
  if (!stage || started) {
    return;
  }

  started = true;

  const panels = {};
  ORDER.forEach((id) => {
    panels[id] = document.getElementById(id);
  });

  const strip = stage.querySelector(".hq-strip");
  const stripLabel = stage.querySelector(".hq-strip-label");
  const links = document.querySelectorAll(".main-navigation a, .footer-links a");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = motion.matches;
  let current = "vestibulo";
  let previous = null;
  let focusTimer = 0;
  let sphereFrame = 0;

  const alias = (value) => ALIAS[value] || "";

  const place = (id, state, instant) => {
    const panel = panels[id];
    if (!panel) {
      return;
    }

    if (instant) {
      panel.style.transition = "none";
    }

    panel.classList.remove("is-current", "is-previous", "is-off-left", "is-off-right");
    panel.classList.add(state);

    if (instant) {
      void panel.offsetWidth;
      panel.style.transition = "";
    }
  };

  const setAccess = () => {
    ORDER.forEach((id) => {
      const panel = panels[id];
      const active = id === current;
      panel.inert = !active;
      panel.setAttribute("aria-hidden", active ? "false" : "true");
    });
  };

  const updateChrome = () => {
    document.documentElement.dataset.hq = current;
    stage.dataset.space = current;
    stage.classList.toggle("is-open", current !== "vestibulo");

    if (strip) {
      if (previous) {
        strip.hidden = false;
        strip.setAttribute("aria-label", `Volver a ${NAMES[previous]}`);
        stage.dataset.prev = previous;
        if (stripLabel) {
          stripLabel.textContent = NAMES[previous];
        }
      } else {
        strip.hidden = true;
        strip.removeAttribute("aria-label");
        delete stage.dataset.prev;
      }
    }

    const currentHref = CURRENT[current] || "";
    links.forEach((link) => {
      if (currentHref && link.getAttribute("href") === currentHref) {
        link.setAttribute("aria-current", "true");
        return;
      }

      link.removeAttribute("aria-current");
    });
  };

  const reveal = () => {
    const top = stage.getBoundingClientRect().top;
    if (top >= 0 && top < window.innerHeight * 0.35) {
      return;
    }

    stage.scrollIntoView({
      block: "start",
      behavior: reduced ? "auto" : "smooth",
    });
  };

  const focusHeading = (id) => {
    window.clearTimeout(focusTimer);
    const heading = panels[id] && panels[id].querySelector("h2");
    if (!heading) {
      return;
    }

    focusTimer = window.setTimeout(() => {
      if (current !== id) {
        return;
      }

      const active = document.activeElement;
      if (active && panels[id].contains(active) && active !== heading) {
        return;
      }

      heading.focus({ preventScroll: true });
    }, reduced ? 0 : 620);
  };

  const go = (next, fromHash) => {
    next = alias(next);
    if (!panels[next] || next === current) {
      return;
    }

    const from = current;
    const returning = next === "vestibulo" || next === previous;
    stage.style.minHeight = `${stage.offsetHeight}px`;

    if (returning) {
      place(next, "is-current");
      place(from, "is-off-right");
      ORDER.forEach((id) => {
        if (id !== next && id !== from) {
          place(id, "is-off-left");
        }
      });
      previous = next === "vestibulo" ? null : "vestibulo";
      if (previous) {
        place(previous, "is-previous");
      }
    } else {
      place(next, "is-off-right", true);
      if (previous && previous !== next) {
        place(previous, "is-off-left");
      }
      place(from, "is-previous");
      place(next, "is-current");
      previous = from;
    }

    stage.style.minHeight = "";
    current = next;
    stage.scrollLeft = 0;
    updateChrome();
    setAccess();

    if (!fromHash) {
      const hash = `#${next}`;
      if (location.hash !== hash) {
        history.pushState(null, "", hash);
      }
    }

    reveal();
    focusHeading(next);
  };

  const start = alias(location.hash.replace("#", "")) || "vestibulo";
  ORDER.forEach((id) => place(id, "is-off-right", true));
  place(panels[start] ? start : "vestibulo", "is-current", true);
  current = panels[start] ? start : "vestibulo";
  if (current !== "vestibulo") {
    previous = "vestibulo";
    place("vestibulo", "is-previous", true);
  }
  updateChrome();
  setAccess();
  if (current !== "vestibulo") {
    reveal();
    focusHeading(current);
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("a[href^='#'], [data-go]");
    if (!trigger) {
      return;
    }

    const next = alias(trigger.dataset.go || (trigger.getAttribute("href") || "").replace("#", ""));
    if (!next || !panels[next]) {
      return;
    }

    event.preventDefault();
    go(next);
  });

  if (strip) {
    strip.addEventListener("click", () => {
      if (previous) {
        go(previous);
      }
    });
  }

  window.addEventListener("hashchange", () => {
    const next = alias(location.hash.replace("#", "")) || "vestibulo";
    if (panels[next]) {
      go(next, true);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || current === "vestibulo") {
      return;
    }

    if (document.body.classList.contains("menu-open")) {
      return;
    }

    go("vestibulo");
  }, true);

  window.addEventListener("resize", () => {
    stage.scrollLeft = 0;
  });

  document.addEventListener("visibilitychange", () => {
    stage.classList.toggle("is-paused", document.hidden);
    if (document.hidden && sphereFrame) {
      window.cancelAnimationFrame(sphereFrame);
      sphereFrame = 0;
    }
  });

  motion.addEventListener("change", () => {
    reduced = motion.matches;
  });

  const moduleButtons = stage.querySelectorAll("[data-module]");
  const moduleViews = stage.querySelectorAll("[data-module-view]");
  const moduleCopy = document.getElementById("orvia-module-copy");

  const showModule = (index) => {
    moduleButtons.forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.module === String(index) ? "true" : "false");
    });
    moduleViews.forEach((view) => {
      view.classList.toggle("is-on", view.dataset.moduleView === String(index));
    });
    if (moduleCopy) {
      moduleCopy.textContent = MODULE_COPY[index] || "";
    }
  };

  moduleButtons.forEach((button) => {
    button.addEventListener("click", () => showModule(Number(button.dataset.module)));
  });
  showModule(0);

  const solutionButtons = stage.querySelectorAll("[data-solution]");
  const solutionDetails = stage.querySelectorAll("[data-solution-detail]");
  const graphics = stage.querySelectorAll("[data-graphic]");

  const showSolution = (key) => {
    solutionButtons.forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.solution === key ? "true" : "false");
    });
    solutionDetails.forEach((detail) => {
      detail.classList.toggle("is-on", detail.dataset.solutionDetail === key);
    });
    graphics.forEach((graphic) => {
      graphic.classList.toggle("is-on", graphic.dataset.graphic === key);
    });
  };

  solutionButtons.forEach((button) => {
    button.addEventListener("click", () => showSolution(button.dataset.solution));
  });
  showSolution("web");

  const principleButtons = stage.querySelectorAll("[data-principle]");
  const figures = stage.querySelectorAll(".hq-figure");

  const showPrinciple = (index) => {
    principleButtons.forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", buttonIndex === index ? "true" : "false");
    });
    figures.forEach((figure, figureIndex) => {
      figure.classList.toggle("is-on", figureIndex === index);
    });
  };

  principleButtons.forEach((button) => {
    const select = () => showPrinciple(Number(button.dataset.principle));
    button.addEventListener("click", select);
    button.addEventListener("mouseenter", select);
  });
  showPrinciple(0);

  const sphere = stage.querySelector(".hq-sphere");
  const contact = panels.contacto;
  const copyButton = stage.querySelector(".hq-copy");
  const copyStatus = stage.querySelector(".hq-copy-status");

  if (sphere && contact && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let point = null;

    contact.addEventListener("pointermove", (event) => {
      if (reduced || current !== "contacto" || document.hidden) {
        return;
      }

      point = { x: event.clientX, y: event.clientY };
      if (sphereFrame) {
        return;
      }

      sphereFrame = window.requestAnimationFrame(() => {
        sphereFrame = 0;
        if (!point || current !== "contacto" || document.hidden) {
          return;
        }

        const x = (point.x / window.innerWidth - 0.5) * -30;
        const y = (point.y / window.innerHeight - 0.5) * -30;
        sphere.style.transform = `translate(${x}px, ${y}px)`;
        point = null;
      });
    });
  }

  if (copyButton && copyStatus) {
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("hello@yanlaihq.com");
        copyStatus.textContent = "Correo copiado.";
      } catch (error) {
        copyStatus.textContent = "Copia manualmente: hello@yanlaihq.com";
      }
    });
  }
}
