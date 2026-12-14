const SCENES = [
  { id: "separated", label: "Separado" },
  { id: "assembled", label: "Ensamblado" },
];

export function initHeroReview() {
  if (new URLSearchParams(window.location.search).get("revision") !== "1") {
    return;
  }

  const bar = document.createElement("div");
  bar.className = "revision-bar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Revisión del hero");

  SCENES.forEach((scene) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.scene = scene.id;
    button.textContent = scene.label;
    button.addEventListener("click", () => {
      applyScene(scene.id);
    });
    bar.appendChild(button);
  });

  document.body.append(bar);
  applyScene(document.body.dataset.scene || "separated");
}

function applyScene(scene) {
  document.body.dataset.scene = scene;

  document.querySelectorAll(".revision-bar button").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.scene === scene));
  });
}
