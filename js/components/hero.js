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
      measureSwap();
      publishProgress();
      return;
    }

    document.body.classList.remove("is-page-light");
    headerLight = false;
    pin.style.removeProperty("--p");
    pin.style.removeProperty("--scene-g");
    pin.style.removeProperty("--scene-rx");
    pin.style.removeProperty("--scene-ry");
    unbindPointer();
    unbindPointer = () => {};
    stop();
  };

  const ensureWatch = () => {
    if (!watching) {
      watching = watchScene(pin, publishProgress);
    }

    unbindPointer();
    if (canTilt() && !prefersReducedMotion()) {
      unbindPointer = bindTilt(sticky, tilt, schedule);
    } else {
      unbindPointer = () => {};
    }
  };

  const measureSwap = () => {
    const messages = darkLayer.querySelectorAll(".hero-message");
    const travel = Math.max(0, ...[...messages].map((node) => node.offsetHeight));
    if (travel > 0) {
      pin.style.setProperty("--swap-travel", `${travel}px`);
    }
  };

  const placeClip = (element, origin) => {
    const stickyRect = sticky.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    element.style.setProperty("--clip-x", `${(origin.x - (rect.left - stickyRect.left)).toFixed(1)}px`);
    element.style.setProperty("--clip-y", `${(origin.y - (rect.top - stickyRect.top)).toFixed(1)}px`);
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
      const button = darkLayer.querySelector(".button");
      if (button) {
        placeClip(button, origin);
      }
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

  const onResize = () => {
    if (!document.documentElement.classList.contains("motion")) {
      return;
    }

    measureSwap();
    publishProgress();
  };

  watchMotionSpace(applyMotionMode);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);
  window.addEventListener("pageshow", onScroll);
  applyMotionMode();

  return () => {
    stop();
    unbindPointer();
    watching?.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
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
