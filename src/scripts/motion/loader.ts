import { $, $$, lenis } from "./core";

// Intro sequence: the odometer starts at 008 and counts real load progress
// (fonts, document load, the reel becoming playable) to 100; then the panel opens to full
// bleed (clip-path only) and slides up, uncovering the sound gate beneath it.
// The page stays locked until `hold` (the gate) resolves.
// A minimum duration keeps the word cycle visible on fast connections.
const MIN_MS = 2400;

const setValue = (ribbons: HTMLElement[], value: number) => {
  const digits = String(Math.min(100, Math.round(value))).padStart(3, "0").split("").map(Number);
  ribbons.forEach((r, i) => (r.style.transform = `translateY(${-(digits[i] ?? 0)}em)`));
};

export const runLoader = (hold: () => Promise<void> = () => Promise.resolve()) =>
  new Promise<void>((resolve) => {
    const root = document.documentElement;
    const el = $("[data-loader]");
    if (!el || !root.classList.contains("loading")) {
      el?.remove();
      void hold().then(() => resolve());
      return;
    }

    window.scrollTo(0, 0);
    lenis?.stop();
    const ribbons = $$("[data-ribbon]", el);
    const start = performance.now();
    let real = 0.08;
    setValue(ribbons, 8);

    const loaded = new Promise<void>((done) => (document.readyState === "complete" ? done() : addEventListener("load", () => done(), { once: true })));
    document.fonts.ready.then(() => (real = Math.max(real, 0.55)));
    loaded.then(() => (real = Math.max(real, 0.9)));

    const tick = window.setInterval(() => {
      const elapsed = Math.min(1, (performance.now() - start) / MIN_MS);
      setValue(ribbons, 100 * Math.min(real, Math.max(0.08, elapsed)));
    }, 180);

    Promise.all([loaded, document.fonts.ready, new Promise((r) => setTimeout(r, MIN_MS))]).then(() => {
      window.clearInterval(tick);
      setValue(ribbons, 100);
      setTimeout(() => {
        el.classList.add("loaded");
        setTimeout(() => {
          setTimeout(() => el.remove(), 1000);
          void hold().then(() => {
            root.classList.remove("loading");
            lenis?.start();
            resolve();
          });
        }, 1500);
      }, 700);
    });
  });
