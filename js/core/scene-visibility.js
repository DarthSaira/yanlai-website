export function watchScene(element, onChange) {
  let onScreen = true;

  const observer = new IntersectionObserver((entries) => {
    onScreen = entries.some((entry) => entry.isIntersecting);
    onChange();
  });

  observer.observe(element);

  const onVisibility = () => onChange();
  document.addEventListener("visibilitychange", onVisibility);

  return {
    isActive() {
      return onScreen && !document.hidden;
    },
    disconnect() {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
