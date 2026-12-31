// Client behavior shared by both layouts. Bundled to an external module so the
// site can serve a strict CSP without 'unsafe-inline' in script-src.

export const enableFontStylesheet = () => {
  document.querySelectorAll<HTMLLinkElement>("link[data-font-stylesheet]").forEach((link) => {
    link.media = "all";
  });
};

export const startReveal = () => {
  const revealTargets = document.querySelectorAll(".reveal, .reveal-stagger");
  if (!revealTargets.length) return;
  if (!("IntersectionObserver" in window)) {
    requestAnimationFrame(() => {
      revealTargets.forEach((target) => target.classList.add("is-visible"));
    });
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    // Never a share of the target: on a phone a stacked section is many screens
    // tall, so a ratio such as 0.2 is unreachable and it would stay invisible.
    { threshold: 0, rootMargin: "0px 0px -10% 0px" }
  );
  revealTargets.forEach((target) => observer.observe(target));
};

export const initSite = () => {
  enableFontStylesheet();
  if ("requestIdleCallback" in window) {
    requestIdleCallback(startReveal, { timeout: 1500 });
  } else {
    setTimeout(startReveal, 1);
  }
};
