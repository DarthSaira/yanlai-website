import { bindTilt, createTilt, stepTilt } from "../core/pointer-tilt.js";
import { canTilt, motionSpaceMatches, prefersReducedMotion, watchMotionSpace } from "../core/motion-preferences.js";
import { readProgress, readRevealOrigin } from "../core/scroll-progress.js";
import { watchScene } from "../core/scene-visibility.js";

const HEADER_LIGHT_AT = 0.55;

export function initHero() {
  const pin = document.getElementById("heroPin");
  const sticky = document.getElementById("heroSticky");
  const darkLayer = sticky?.querySelector(".hero-layer-dark");

  if (!pin || !sticky || !darkLayer) {
    return;
  }

  const tilt = createTilt();
  let lightScene = null;
  let frame = 0;
  let dirty = true;
  let headerLight = false;
  let unbindPointer = () => {};
  let watching = null;

  const applyMotionMode = () => {
    const enabled = motionSpaceMatches() && !prefersReducedMotion();
    document.documentElement.classList.toggle("motion", enabled);

    if (enabled) {
      lightScene = lightScene || mountLightLayer(sticky, darkLayer);
      ensureWatch();
      publishProgress();
      return;
    }

    document.body.classList.remove("is-page-light");
    headerLight = false;
    stop();
  };

  const ensureWatch = () => {
    if (watching) {
      return;
    }

    watching = watchScene(pin, publishProgress);

    if (canTilt() && !prefersReducedMotion()) {
      unbindPointer = bindTilt(sticky, tilt, schedule);
    }
  };

  const publishProgress = () => {
    if (!document.documentElement.classList.contains("motion")) {
      return;
    }

    const progress = readProgress(pin);
    const scene = lightScene || darkLayer.querySelector(".scene");
    const origin = scene ? readRevealOrigin(sticky, scene) : null;

    pin.style.setProperty("--p", progress.p.toFixed(4));
    pin.style.setProperty("--scene-g", progress.g.toFixed(4));

    if (origin) {
      pin.style.setProperty("--ox", `${origin.x.toFixed(1)}px`);
      pin.style.setProperty("--oy", `${origin.y.toFixed(1)}px`);
    }

    const nextLight = progress.p > HEADER_LIGHT_AT;
    if (nextLight !== headerLight) {
      headerLight = nextLight;
      document.body.classList.toggle("is-page-light", nextLight);
    }
  };

  const writeTilt = () => {
    const pointerMoved = tilt.pointerDirty;
    tilt.pointerDirty = false;
    const moving = canTilt() && !prefersReducedMotion() ? stepTilt(tilt) : false;

    pin.style.setProperty("--scene-rx", `${tilt.x.toFixed(2)}deg`);
    pin.style.setProperty("--scene-ry", `${tilt.y.toFixed(2)}deg`);
    pin.style.setProperty("--mx", tilt.pointerX);
    pin.style.setProperty("--my", tilt.pointerY);

    if ((pointerMoved || moving) && watching?.isActive()) {
      schedule();
    }
  };

  const schedule = () => {
    if (frame) {
      return;
    }

    frame = window.requestAnimationFrame(() => {
      frame = 0;
      if (dirty) {
        dirty = false;
        publishProgress();
      }
      writeTilt();
    });
  };

  const stop = () => {
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
  };

  const onScroll = () => {
    if (!document.documentElement.classList.contains("motion")) {
      return;
    }

    publishProgress();
  };

  watchMotionSpace(applyMotionMode);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  window.addEventListener("pageshow", onScroll);
  applyMotionMode();

  return () => {
    stop();
    unbindPointer();
    watching?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    window.removeEventListener("pageshow", onScroll);
  };
}

function mountLightLayer(sticky, darkLayer) {
  const lightLayer = darkLayer.cloneNode(true);
  lightLayer.classList.remove("hero-layer-dark");
  lightLayer.classList.add("hero-layer-light");
  lightLayer.setAttribute("aria-hidden", "true");
  lightLayer.querySelector(".hero-glow")?.remove();
  lightLayer.querySelector(".hero-ambient")?.remove();

  lightLayer.querySelectorAll("[id]").forEach((node) => {
    node.removeAttribute("id");
  });

  lightLayer.querySelectorAll("h1").forEach((heading) => {
    const paragraph = document.createElement("p");
    paragraph.className = heading.className;
    while (heading.firstChild) {
      paragraph.append(heading.firstChild);
    }
    heading.replaceWith(paragraph);
  });

  lightLayer.querySelectorAll("a").forEach((link) => {
    const span = document.createElement("span");
    span.className = link.className;
    while (link.firstChild) {
      span.append(link.firstChild);
    }
    link.replaceWith(span);
  });

  const scene = lightLayer.querySelector(".scene");
  if (scene) {
    scene.classList.remove("scene-dark");
    scene.classList.add("scene-light");
  }

  sticky.append(lightLayer);
  return scene;
}
