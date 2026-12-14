const REST_X = 10;
const REST_Y = -16;
const LERP = 0.08;

export function createTilt() {
  return {
    x: REST_X,
    y: REST_Y,
    targetX: REST_X,
    targetY: REST_Y,
    pointerX: "72%",
    pointerY: "38%",
  };
}

export function bindTilt(target, tilt, onChange) {
  const move = (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;

    tilt.targetY = x * 40;
    tilt.targetX = REST_X - y * 30;
    tilt.pointerX = `${event.clientX}px`;
    tilt.pointerY = `${event.clientY}px`;
    tilt.pointerDirty = true;
    onChange();
  };

  const leave = () => {
    tilt.targetX = REST_X;
    tilt.targetY = REST_Y;
    tilt.pointerDirty = true;
    onChange();
  };

  target.addEventListener("pointermove", move);
  target.addEventListener("pointerleave", leave);

  return () => {
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerleave", leave);
  };
}

export function stepTilt(tilt) {
  tilt.x += (tilt.targetX - tilt.x) * LERP;
  tilt.y += (tilt.targetY - tilt.y) * LERP;

  return Math.abs(tilt.targetX - tilt.x) > 0.04 || Math.abs(tilt.targetY - tilt.y) > 0.04;
}
