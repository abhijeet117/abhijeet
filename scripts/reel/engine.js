// Frame engine for the hero showreel. Every shot is a pure function of time, so any frame can
// be rendered on demand and the capture is deterministic. Shots follow a fixed 26.2s cut
// timeline; render.mjs screenshots each frame and ffmpeg encodes the file.
export const W = 1280;
export const H = 720;
export const DURATION = 26.2;

export const C = {
  yellow: "#ffb800",
  red: "#ff2d1f",
  blue: "#1f4bff",
  teal: "#0fa38a",
  brown: "#2a0904",
  night: "#150302",
  grey: "#d9d9d9",
  white: "#ffffff",
  black: "#000000",
  lime: "#cceb00",
  orange: "#ff7a00",
};

export const F = {
  wide: "'Unbounded'",
  cond: "'Anton'",
  display: "'Big Shoulders Display'",
  sans: "'Inter Tight'",
  mono: "'IBM Plex Mono'",
};

export const NAME = "ABHIJEET";
export const REPOS = ["NODE-REDIS", "TENSORFLOW", "UNDICI", "MERIYAH", "KOMBU", "ICALENDAR", "DATE-HOLIDAYS", "RETICLE", "ZEROCLAW", "OPENCLAW"];

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (p, a, b) => clamp((p - a) / (b - a));
export const rnd = (i) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const E = {
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2),
  outExpo: (t) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t)),
  inExpo: (t) => (t <= 0 ? 0 : 2 ** (10 * t - 10)),
  outBack: (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
};

export const h = (tag, css = "", kids = []) => {
  const n = document.createElement(tag);
  if (css) n.style.cssText = css;
  for (const k of [].concat(kids)) n.append(k);
  return n;
};

export const svg = (tag, attrs = {}, kids = []) => {
  const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  for (const k of [].concat(kids)) n.append(k);
  return n;
};

export const frame = (bg) => h("div", `position:absolute;inset:0;overflow:hidden;background:${bg}`);
export const rep = (s, n) => Array(n).fill(s).join("");
export const center = (css = "") => h("div", `position:absolute;left:50%;top:50%;${css}`);
export const word = (text, css) => h("div", `position:absolute;white-space:pre;${css}`, text);
export const grid = (color, size = 80, alpha = 0.18) =>
  h(
    "div",
    `position:absolute;inset:0;background-image:linear-gradient(rgba(${color},${alpha}) 1px,transparent 1px),linear-gradient(90deg,rgba(${color},${alpha}) 1px,transparent 1px);background-size:${size}px ${size}px`,
  );

const shots = [];
export const shot = (a, b, make) => shots.push({ a, b, make });

let current = null;
let live = null;
export const renderAt = (root, t) => {
  const s = shots.find((x) => t >= x.a && t < x.b) ?? shots[shots.length - 1];
  if (s !== current) {
    root.replaceChildren();
    live = s.make();
    root.append(live.el);
    current = s;
  }
  const d = s.b - s.a;
  live.draw?.(clamp((t - s.a) / d), t - s.a, d);
};

export const checkTimeline = () => {
  const sorted = [...shots].sort((x, y) => x.a - y.a);
  const gaps = [];
  sorted.forEach((s, i) => {
    const next = sorted[i + 1];
    if (next && Math.abs(next.a - s.b) > 1e-6) gaps.push(`${s.b} -> ${next.a}`);
  });
  if (sorted[0]?.a !== 0 || Math.abs(sorted.at(-1).b - DURATION) > 1e-6) gaps.push("ends");
  return { count: shots.length, gaps };
};
