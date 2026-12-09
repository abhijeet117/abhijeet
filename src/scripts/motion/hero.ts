import { $, gsap, isMobile, vh, vw } from "./core";
import { video } from "./reel";
import { initReelGL } from "./reel-gl";

const smoothstep = (t: number) => t * t * (3 - 2 * t);
const ease = (a: number, b: number, x: number) => smoothstep(Math.min(1, Math.max(0, (x - a) / (b - a))));

// The plane's per-vertex schedule (same constants as reel-gl.ts): a weight from the
// vertex's position sets when it starts and ends its move, so the right and top edges lead.
const weight = (u: number, v: number) => {
  const x = u * 0.286 + 0.08;
  const y = v * 0.487 + 0.286;
  return 2 - 0.5 * (x ** 0.4 + x ** 9 + y ** 0.02 + y ** -0.58);
};

// The resting window's rounded corners as a polygon. A rounded inset() over video needs its own
// GPU shader, which Chrome compiles on first sight (~230ms stall on the reveal, measured);
// the polygon uses the same path clip as the morph that follows.
const roundedWindow = (x0: number, y0: number, x1: number, y1: number, r: number) => {
  const pts: string[] = [];
  const arc = (cx: number, cy: number, from: number) => {
    for (let i = 0; i <= 6; i++) {
      const a = from + (i / 6) * (Math.PI / 2);
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)}px ${(cy + Math.sin(a) * r).toFixed(1)}px`);
    }
  };
  arc(x1 - r, y0 + r, -Math.PI / 2);
  arc(x1 - r, y1 - r, 0);
  arc(x0 + r, y1 - r, Math.PI / 2);
  arc(x0 + r, y0 + r, Math.PI);
  return `polygon(${pts.join(",")})`;
};

export const initHero = () => {
  const hero = $("[data-hero]");
  const stage = $("[data-stage]");
  const forText = $("[data-for-text]");
  const roles = $("[data-hero-roles]");
  const scrollLabel = $("[data-hero-scroll]");
  if (!hero || !stage || !forText) return;

  const reel = () => (isMobile() ? { w: vw() * 0.7, h: vh() * 0.6 } : { w: vw() * 0.5, h: vw() * 0.28 });

  // "SCROLL DOWN" slides off to the left during the first half viewport.
  if (scrollLabel) {
    gsap.to(scrollLabel, {
      x: -1000,
      opacity: 0,
      ease: "power4.inOut",
      scrollTrigger: { trigger: hero, start: "top top", end: "+=50%", scrub: true },
    });
  }

  // The lime copy's window widens from the reel to the full viewport width.
  const strip = { k: 0 };
  const paintStrip = () => {
    const { w, h } = reel();
    const side = ((vw() - w) / 2) * (1 - strip.k);
    forText.style.clipPath = `inset(${(vh() - h) / 2}px ${side}px)`;
  };
  gsap.to(strip, {
    k: 1,
    ease: "power4.inOut",
    onUpdate: paintStrip,
    scrollTrigger: { trigger: hero, start: "top top", end: "+=70%", scrub: true, onRefresh: paintStrip },
  });

  // The reel grows from its window to the full screen as a deforming plane.
  // With WebGL (reel-gl.ts) the video itself warps; without it, this clip-path traces the same
  // outline from the same formula: per-point schedule, a wave of three widths that carries the
  // plane off to the right and back, and a twist about its centre.
  const EDGE = 18;
  const edge: [number, number][] = [];
  for (let i = 0; i < EDGE; i++) edge.push([i / EDGE, 0]);
  for (let i = 0; i < EDGE; i++) edge.push([1, i / EDGE]);
  for (let i = 0; i < EDGE; i++) edge.push([1 - i / EDGE, 1]);
  for (let i = 0; i < EDGE; i++) edge.push([0, 1 - i / EDGE]);

  const point = (u: number, v: number, p: number, W: number, H: number, w: number, h: number) => {
    const wt = weight(u, v);
    const t = ease(wt * 0.3, 0.7 + wt * 0.3, p);
    const rw = w + (W - w) * t;
    const rh = h + (H - h) * t;
    const rx = ((W - w) / 2) * (1 - t) + 3 * rw * (0.5 - 0.5 * Math.cos(t * Math.PI * 2));
    const ry = ((H - h) / 2) * (1 - t);
    const lx = u * rw - rw / 2;
    const ly = v * rh - rh / 2;
    const a = -2 * (smoothstep(t) - t);
    return [rx + rw / 2 + lx * Math.cos(a) - ly * Math.sin(a), ry + rh / 2 + lx * Math.sin(a) + ly * Math.cos(a)] as const;
  };

  const morph = { p: 0 };
  const canvas = $<HTMLCanvasElement>("[data-reel-gl]");
  const gl = canvas && video ? initReelGL(canvas, video, reel) : null;
  const paintStage = () => {
    const p = morph.p;
    if (gl) {
      if (roles) roles.style.color = p > 0.55 ? "var(--white)" : "";
      gl.setProgress(p);
      return;
    }
    const W = vw();
    const H = vh();
    const { w, h } = reel();
    if (roles) roles.style.color = p > 0.55 ? "var(--white)" : "";
    // The video is scaled to just cover the window's current outline: the small window shows the
    // whole frame, and the warping ribbon never uncovers the panel behind the video.
    const s0 = Math.max(w / W, h / H);
    if (p <= 0.001) {
      stage.style.setProperty("--reel-scale", s0.toFixed(4));
      stage.style.transform = "";
      stage.style.clipPath = roundedWindow((W - w) / 2, (H - h) / 2, (W + w) / 2, (H + h) / 2, 16);
      return;
    }
    const shift = point(0.5, 0.5, p, W, H, w, h)[0] - W / 2;
    let reach = s0;
    const pts = edge.map(([u, v]) => {
      const [x, y] = point(u, v, p, W, H, w, h);
      reach = Math.max(reach, (2 * Math.abs(x - shift - W / 2)) / W, (2 * Math.abs(y - H / 2)) / H);
      return `${(x - shift).toFixed(1)}px ${y.toFixed(1)}px`;
    });
    stage.style.setProperty("--reel-scale", Math.min(1, reach).toFixed(4));
    stage.style.transform = `translateX(${shift.toFixed(1)}px)`;
    stage.style.clipPath = p >= 0.999 ? "none" : `polygon(${pts.join(",")})`;
  };
  gsap.to(morph, {
    p: 1,
    ease: "none",
    onUpdate: paintStage,
    scrollTrigger: { trigger: hero, start: "top top", end: "+=600%", scrub: true, onRefresh: paintStage },
  });

  // As the mission section slides in, the hero lags behind it.
  const mission = $("[data-mission]");
  if (mission) {
    gsap.to(hero, {
      top: 500,
      ease: "none",
      scrollTrigger: { trigger: mission, start: "top bottom", end: "top top", scrub: true },
    });
  }
};
