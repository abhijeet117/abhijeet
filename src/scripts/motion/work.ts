import { $, $$, gsap, ScrollTrigger } from "./core";
import { initScramble } from "./scramble";

// Headings flicker in like the ledger. The stat band rises cell by cell and each number counts
// up to the value already in the HTML, so the figures stay correct without script.
export const initWork = () => {
  const section = $("[data-work]");
  if (!section) return;
  initScramble("#work");

  const cells = $$(".stat", section);
  const nums = $$<HTMLElement>("[data-count]", section);
  const play = () => {
    gsap.from(cells, { yPercent: 30, opacity: 0, duration: 0.8, ease: "power3.out", stagger: 0.08 });
    nums.forEach((el, i) => {
      const end = Number(el.dataset.count);
      const n = { v: 0 };
      gsap.to(n, {
        v: end,
        duration: 1.4,
        delay: i * 0.08,
        ease: "power2.out",
        onUpdate: () => (el.textContent = String(Math.round(n.v))),
      });
    });
  };
  const band = $(".stats", section);
  if (band) ScrollTrigger.create({ trigger: band, start: "top 85%", once: true, onEnter: play });
};
