import { $, $$, gsap, vh } from "./core";

// The parchment unrolls, its text is typed in as you scroll, then it rolls back up from the
// other side. A clip-path does the unrolling and a cylinder rides the edge.
// Positions are in viewport heights from the section top (section 640svh, sticky travel 540svh).
const at = (v: number) => () => `top+=${Math.round(v * vh())} top`;

export const initManifesto = () => {
  const section = $("[data-manifesto]");
  const sheet = $("[data-sheet]");
  const roll = $("[data-roll]");
  if (!section || !sheet || !roll) return;

  const chars = $$(".ch", section);
  const state = { open: 0, close: 0 };
  const paint = () => {
    sheet.style.clipPath = `inset(0 ${(1 - state.open) * 100}% 0 ${state.close * 100}%)`;
    const opening = state.open > 0 && state.open < 1;
    const closing = state.close > 0 && state.close < 1;
    roll.style.opacity = opening || closing ? "1" : "0";
    roll.style.left = `${(opening ? state.open : state.close) * 100}%`;
  };
  const scrub = (start: number, end: number) => ({ trigger: section, start: at(start), end: at(end), scrub: true, invalidateOnRefresh: true });

  gsap.to(state, { open: 1, ease: "power4.inOut", onUpdate: paint, scrollTrigger: scrub(0, 1.1) });

  // Typing: the share of characters shown follows scroll progress.
  let shown = 0;
  gsap.to(
    {},
    {
      scrollTrigger: {
        ...scrub(1.2, 4),
        onUpdate: (self) => {
          const next = Math.floor(self.progress * chars.length);
          if (next === shown) return;
          const on = next > shown;
          for (let i = Math.min(shown, next); i < Math.max(shown, next); i++) chars[i]!.classList.toggle("on", on);
          shown = next;
        },
      },
    },
  );

  gsap.to(state, { close: 1, ease: "power4.inOut", onUpdate: paint, scrollTrigger: scrub(4.4, 5.3) });
};
