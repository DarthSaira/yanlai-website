export function readProgress(pin) {
  const rect = pin.getBoundingClientRect();
  const range = rect.height - window.innerHeight;
  const p = range <= 0 ? 0 : Math.min(1, Math.max(0, -rect.top / range));

  return {
    p,
    g: Math.max(0, 1 - p * 1.6),
  };
}

export function readRevealOrigin(sticky, scene) {
  const stickyRect = sticky.getBoundingClientRect();
  const sceneRect = scene.getBoundingClientRect();

  return {
    x: sceneRect.left - stickyRect.left + sceneRect.width * 0.88,
    y: sceneRect.top - stickyRect.top + sceneRect.height * 0.2,
  };
}
