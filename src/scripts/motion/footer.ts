import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { $, $$, gsap, ScrollTrigger, vw, vh } from "./core";

gsap.registerPlugin(Draggable, InertiaPlugin);

// One throwable sticker. A hidden proxy is what Draggable moves (with inertia); the sticker
// follows it through short quickTo tweens and skews with horizontal velocity.
class Sticker {
  el: HTMLElement;
  box: HTMLElement;
  proxy = document.createElement("div");
  xTo: gsap.QuickToFunc;
  yTo: gsap.QuickToFunc;
  skewTo: gsap.QuickToFunc;
  drag: Draggable;
  tracker: { get: (p: string) => number };

  constructor(el: HTMLElement, box: HTMLElement) {
    this.el = el;
    this.box = box;
    this.xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power2.out" });
    this.yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power2.out" });
    this.skewTo = gsap.quickTo(el, "skewX", { duration: 0.3 });
    this.proxy.style.position = "absolute";
    box.append(this.proxy);
    const clampSkew = gsap.utils.clamp(-20, 20);
    const updateSkew = () => {
      const v = this.tracker.get("x");
      this.skewTo(clampSkew(v / -50));
      if (!v && !this.drag.isPressed) gsap.ticker.remove(updateSkew);
    };
    this.drag = Draggable.create(this.proxy, {
      type: "x,y",
      trigger: el,
      bounds: box,
      edgeResistance: 0.15,
      inertia: true,
      onPressInit: () => {
        this.align();
        gsap.ticker.add(updateSkew);
      },
      onDrag: () => this.follow(),
      onThrowUpdate: () => this.follow(),
    })[0]!;
    this.tracker = InertiaPlugin.track(this.proxy, "x,y")[0] as unknown as { get: (p: string) => number };
  }

  follow() {
    this.xTo(this.drag.x);
    this.yTo(this.drag.y);
  }

  align() {
    gsap.set(this.proxy, {
      x: gsap.getProperty(this.el, "x"),
      y: gsap.getProperty(this.el, "y"),
      width: this.el.offsetWidth,
      height: this.el.offsetHeight,
      pointerEvents: "none",
      top: 0,
      left: 0,
    });
  }

  bounds() {
    const r = this.box.getBoundingClientRect();
    return { width: r.width - this.el.offsetWidth, height: r.height - this.el.offsetHeight };
  }

  moveTo(x: number, y: number, duration = 1.2) {
    const b = this.bounds();
    gsap.to(this.proxy, {
      duration,
      x: gsap.utils.clamp(0, Math.max(0, b.width), x),
      y: gsap.utils.clamp(0, Math.max(0, b.height), y),
      ease: "power2.out",
      onUpdate: () => {
        this.xTo(Number(gsap.getProperty(this.proxy, "x")));
        this.yTo(Number(gsap.getProperty(this.proxy, "y")));
      },
      onComplete: () => this.skewTo(0),
    });
  }
}

export const initFooter = () => {
  const footer = $("[data-footer]");
  const mid = $("[data-footer-mid]");
  const box = $("[data-stickers]");
  if (!footer || !mid) return;

  gsap.fromTo(mid, { "--height": "0%" }, { "--height": "50%", ease: "none", scrollTrigger: { trigger: footer, start: "top 60%", end: "top 0%", scrub: 1 } });

  const stickers = box ? $$(".sticker", box).map((el) => new Sticker(el, box)) : [];
  const spots = () => [
    { x: 0.8 * vw(), y: 0.2 * vh() * 0.5 },
    { x: 0.05 * vw(), y: 0.2 * vh() * 0.5 },
    { x: 0.17 * vw(), y: 0.5 * vh() * 0.5 },
    { x: 0.65 * vw(), y: 0.5 * vh() * 0.5 },
  ];
  // First arrival: stickers fly in to their spots once the grid band has opened up.
  let placed = false;
  const place = () => {
    stickers.forEach((s, i) => {
      const spot = spots()[i % 4]!;
      s.align();
      s.moveTo(spot.x, spot.y);
    });
    placed = true;
  };
  window.addEventListener("resize", () => stickers.forEach((s) => s.align()));

  // While the footer is on screen, one sticker drifts to a new spot every three seconds.
  let wander = 0;
  let last: Sticker | undefined;
  const drift = () => {
    const pool = stickers.filter((s) => s !== last && !s.drag.isPressed && !s.drag.isThrowing);
    const s = pool[Math.floor(Math.random() * pool.length)];
    if (!s) return;
    last = s;
    const b = s.bounds();
    const x = Number(gsap.getProperty(s.proxy, "x"));
    const y = Number(gsap.getProperty(s.proxy, "y"));
    const step = gsap.utils.random(150, 300);
    s.moveTo(x + (x < b.width / 2 ? 1 : -1) * step, y + (y < b.height / 2 ? 1 : -1) * step);
  };

  ScrollTrigger.create({
    trigger: footer,
    start: "top 10%",
    onEnter: () => {
      document.body.classList.add("footer");
      if (!placed) place();
      window.clearInterval(wander);
      wander = window.setInterval(drift, 3000);
    },
    onLeaveBack: () => {
      document.body.classList.remove("footer");
      window.clearInterval(wander);
    },
  });
};
