const REDUCED = "(prefers-reduced-motion: reduce)";
const MOTION_SPACE = "(min-width: 801px) and (min-height: 521px)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

export function prefersReducedMotion() {
  return window.matchMedia(REDUCED).matches;
}

export function motionSpaceMatches() {
  return window.matchMedia(MOTION_SPACE).matches;
}

export function canTilt() {
  return window.matchMedia(FINE_POINTER).matches;
}

export function watchMotionSpace(onChange) {
  const query = window.matchMedia(MOTION_SPACE);
  const reduced = window.matchMedia(REDUCED);
  const notify = () => onChange();

  bind(query, notify);
  bind(reduced, notify);

  return () => {
    unbind(query, notify);
    unbind(reduced, notify);
  };
}

function bind(query, listener) {
  if (typeof query.addEventListener === "function") {
    query.addEventListener("change", listener);
    return;
  }

  query.addListener(listener);
}

function unbind(query, listener) {
  if (typeof query.removeEventListener === "function") {
    query.removeEventListener("change", listener);
    return;
  }

  query.removeListener(listener);
}
