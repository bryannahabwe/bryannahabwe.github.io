/**
 * Progressive enhancement only: every section, link and the menu content
 * stay usable without this script.
 */

// ---- Mobile menu ---------------------------------------------------------
const menuButton = document.querySelector<HTMLButtonElement>("[data-menu-toggle]");
const menu = document.getElementById("mnav");

function setMenu(open: boolean) {
  if (!menuButton || !menu) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  menu.hidden = !open;
}

menuButton?.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
menu?.addEventListener("click", (e) => {
  if ((e.target as HTMLElement).closest("a")) setMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    menuButton.focus();
  }
});

// ---- Kampala clock -------------------------------------------------------
const clock = document.querySelector<HTMLElement>("[data-clock]");
if (clock) {
  const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kampala" });
  const tick = () => (clock.textContent = `Kampala ${fmt.format(new Date())}`);
  tick();
  window.setInterval(tick, 30_000);
}

// ---- Reveal on scroll ----------------------------------------------------
const revealables = document.querySelectorAll<HTMLElement>(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  revealables.forEach((el) => io.observe(el));
} else {
  revealables.forEach((el) => el.classList.add("in"));
}

// ---- Case study "On this page" highlight --------------------------------
const tocLinks = [...document.querySelectorAll<HTMLAnchorElement>("[data-toc]")];
const tocTargets = tocLinks
  .map((a) => document.getElementById(a.hash.slice(1)))
  .filter((el): el is HTMLElement => el !== null);
if (tocTargets.length) {
  let queued = false;
  const update = () => {
    queued = false;
    const line = window.innerHeight * 0.35;
    let active = tocTargets[0].id;
    for (const t of tocTargets) if (t.getBoundingClientRect().top <= line) active = t.id;
    tocLinks.forEach((a) => (a.hash.slice(1) === active ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  window.addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
  update();
}
