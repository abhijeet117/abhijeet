import { $, $$, gsap, isMobile, vh } from "./core";

// Repo carousel: tiles start full height and shrink while the sheet above rolls away,
// then the circle turns one item per step with snapping. Tiles leaving or entering the
// active position curl over.
export const initWheel = () => {
  const section = $("[data-wheel]");
  const circle = $("[data-wheel-circle]");
  if (!section || !circle) return;
  const tiles = $$("[data-wheel-tile]", section);
  const n = tiles.length;
  gsap.set(circle, { xPercent: -50, yPercent: -50, x: 0, y: 0 });

  const finalSize = () => {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    return isMobile() ? Math.min(15 * rem, window.innerWidth * 0.4) : Math.min(30 * rem, vh() * 0.33);
  };
  gsap.fromTo(
    section,
    { "--size": () => `${vh()}px` },
    {
      "--size": () => `${finalSize()}px`,
      ease: "power4.inOut",
      immediateRender: false,
      scrollTrigger: { trigger: section, start: "top top", end: "+=100%", scrub: true, invalidateOnRefresh: true },
    },
  );

  const curl = (progress: number) => {
    const pos = progress * (n - 1);
    tiles.forEach((tile, i) => {
      const d = i - pos;
      const angle = gsap.utils.clamp(-90, 90, -d * 75);
      tile.style.transformOrigin = d > 0 ? "50% 0%" : "50% 100%";
      tile.style.transform = `perspective(900px) rotateX(${angle}deg)`;
      tile.style.opacity = String(1 - gsap.utils.clamp(0, 1, Math.abs(1.5 * d) - 1));
    });
  };
  curl(0);

  gsap.to(circle, {
    rotation: (-(n - 1) / n) * 360,
    ease: "none",
    onUpdate() {
      curl(this.progress());
    },
    scrollTrigger: {
      trigger: section,
      start: "top -100%",
      end: "bottom bottom",
      scrub: 1,
      snap: { snapTo: 1 / (n - 1), duration: 0.3, ease: "linear" },
    },
  });
};
