import { $, $$, gsap, ScrollTrigger } from "./core";

// A frame sequence scrubbed over 350% of the viewport, one frame per merge, after which the
// page gains its black frame ("clipped") for the next section.
export const initTimelapse = () => {
  const section = $("[data-timelapse]");
  if (!section) return;
  const cells = $$("[data-tl-cell]", section);
  const count = $("[data-tl-count]", section);
  const date = $("[data-tl-date]", section);
  const pr = $("[data-tl-pr]", section);
  const title = $("[data-tl-title]", section);
  let frame = -1;

  const show = (k: number) => {
    if (k === frame) return;
    cells.forEach((c, i) => {
      c.classList.toggle("on", i <= k);
      c.classList.toggle("now", i === k);
    });
    const cell = cells[Math.max(0, k)];
    if (cell && count && date && pr && title) {
      count.textContent = String(Math.max(0, k + 1)).padStart(2, "0");
      date.textContent = cell.dataset.date ?? "";
      pr.textContent = cell.dataset.pr ?? "";
      title.textContent = cell.dataset.title ?? "";
    }
    frame = k;
  };
  show(-1);

  ScrollTrigger.create({
    trigger: section,
    start: "top top",
    end: "+=350%",
    scrub: true,
    onUpdate: (self) => show(Math.min(cells.length - 1, Math.floor(self.progress * cells.length) - (self.progress === 0 ? 1 : 0))),
    onLeave: () => document.body.classList.add("clipped"),
    onEnterBack: () => document.body.classList.remove("clipped"),
  });

  // The closing text rises over a gradient; the readout steps back so the two never collide.
  const frameEl = $("[data-tl-frame]", section);
  const join = $("[data-tl-join]", section);
  if (frameEl && join) {
    gsap.to(frameEl, { autoAlpha: 0.12, y: -60, ease: "none", scrollTrigger: { trigger: join, start: "top bottom", end: "top 30%", scrub: true } });
  }
};
