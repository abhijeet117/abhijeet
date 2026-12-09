import { $, $$, gsap, ScrollTrigger } from "./core";

// Ledger headings: when they enter the viewport each character flickers in,
// one after another (opacity 0 to 1, repeated twice), across the whole line in about a second.
const split = (el: HTMLElement) => {
  const text = el.textContent ?? "";
  const frag = document.createDocumentFragment();
  // Screen readers get the sentence once; the per-character spans are hidden from them.
  const label = document.createElement("span");
  label.className = "sr-only";
  label.textContent = text;
  frag.append(label);
  const chars: HTMLElement[] = [];
  text.split(/(\s+)/).forEach((part) => {
    if (!part) return;
    if (/^\s+$/.test(part)) {
      frag.append(part);
      return;
    }
    const word = document.createElement("span");
    word.style.display = "inline-block";
    word.style.whiteSpace = "nowrap";
    word.setAttribute("aria-hidden", "true");
    for (const ch of part) {
      const c = document.createElement("span");
      c.textContent = ch;
      word.append(c);
      chars.push(c);
    }
    frag.append(word);
  });
  el.replaceChildren(frag);
  return chars;
};

export const initScramble = (root: string) => {
  const scope = $(root);
  if (!scope) return;
  $$("[data-scramble]", scope).forEach((el) => {
    const chars = split(el);
    const step = 1 / Math.max(1, chars.length);
    const play = () =>
      chars.forEach((c, i) =>
        gsap.fromTo(c, { opacity: 0 }, { opacity: 1, duration: 0.1, repeat: 2, repeatDelay: 0.05, delay: (i + 1) * step, overwrite: true }),
      );
    ScrollTrigger.create({ trigger: el, start: "top bottom", onEnter: play });
  });
};
