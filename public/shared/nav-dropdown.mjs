// Wiring dos dropdowns de categoria no header (.nav-dropdown/.nav-trigger/.nav-menu)
// — abre um por vez, fecha ao clicar fora ou apertar Escape. DOM wiring puro.
const triggers = document.querySelectorAll(".nav-trigger");

function closeAll(except) {
  triggers.forEach((trigger) => {
    if (trigger === except) return;
    trigger.setAttribute("aria-expanded", "false");
    trigger.nextElementSibling?.classList.remove("open");
  });
}

triggers.forEach((trigger) => {
  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    const menu = trigger.nextElementSibling;
    const isOpen = trigger.getAttribute("aria-expanded") === "true";
    closeAll(trigger);
    trigger.setAttribute("aria-expanded", String(!isOpen));
    menu?.classList.toggle("open", !isOpen);
  });
});

document.addEventListener("click", () => closeAll());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAll();
});
