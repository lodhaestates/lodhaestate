const menuButton = document.getElementById("menuButton");
const menuClose = document.getElementById("menuClose");
const menuPanel = document.getElementById("menuPanel");

const welcomeIntro = document.getElementById("welcomeIntro");

if (welcomeIntro) {
  document.body.classList.add("intro-active");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.setTimeout(() => {
    welcomeIntro.classList.add("is-leaving");
    window.setTimeout(() => {
      welcomeIntro.remove();
      document.body.classList.remove("intro-active");
    }, 850);
  }, reducedMotion ? 800 : 2200);
}

function setMenu(open) {
  menuPanel.classList.toggle("open", open);
  menuPanel.setAttribute("aria-hidden", String(!open));
  menuButton.setAttribute("aria-expanded", String(open));
  document.body.style.overflow = open ? "hidden" : "";
}

menuButton.addEventListener("click", () => setMenu(true));
menuClose.addEventListener("click", () => setMenu(false));

menuPanel.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenu(false);
});

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  revealItems.forEach((item) => item.classList.add("waiting-reveal"));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.remove("waiting-reveal");
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("revealed"));
}

document.addEventListener("click", (event) => {
  const button = event.target.closest(".favorite");
  if (!button) return;
  button.classList.toggle("active");
  button.textContent = button.classList.contains("active") ? "♥" : "♡";
});

