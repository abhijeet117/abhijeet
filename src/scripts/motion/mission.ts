import { $, $$, gsap, ScrollTrigger, isMobile } from "./core";
import { playReel, video } from "./reel";

const SVG_NS = "http://www.w3.org/2000/svg";

// The zoom flies into a letter stroke near the screen centre: this finds a point deep inside
// a glyph by drawing the same lines on
// a canvas and measuring, around candidate points, how far the ink reaches in every direction.
const strokePoint = (lines: string[], font: string, spacing: number, xs: number, ys: number[], w: number, h: number) => {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.font = font;
  ctx.letterSpacing = `${spacing}px`;
  ctx.textAlign = "center";
  lines.forEach((l, i) => ctx.fillText(l, xs, ys[i]!));
  const x0 = Math.round(w * 0.3);
  const y0 = Math.round(h * 0.3);
  const bw = Math.round(w * 0.4);
  const bh = Math.round(h * 0.4);
  const ink = ctx.getImageData(x0, y0, bw, bh).data;
  const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < bw && y < bh && ink[(Math.round(y) * bw + Math.round(x)) * 4 + 3]! > 160;
  // Thick enough to fill the screen at a scale of 500, nearest the centre wins;
  // failing that, the thickest point.
  const need = (0.6 * Math.max(w, h)) / 500;
  let near = { x: w / 2, y: h / 2, r: 0, d: Infinity };
  let thick = near;
  for (let y = 0; y < bh; y += 1)
    for (let x = 0; x < bw; x += 1) {
      if (!inside(x, y)) continue;
      let r = 0;
      ring: for (let k = 0.5; k <= 8; k += 0.5) {
        for (let a = 0; a < 16; a++) if (!inside(x + Math.cos((a * Math.PI) / 8) * k, y + Math.sin((a * Math.PI) / 8) * k)) break ring;
        r = k;
      }
      const d = Math.hypot(x0 + x - w / 2, y0 + y - h / 2);
      const point = { x: x0 + x, y: y0 + y, r, d };
      if (r >= need && d < near.d) near = point;
      if (r > thick.r) thick = point;
    }
  return near.d < Infinity ? near : thick;
};

// Lays the paragraph out as small centred lines in user units equal to CSS pixels, so the
// zoom can shrink the viewBox: always crisp, no giant raster layers.
const layout = (svg: SVGSVGElement, text: SVGTextElement, sentence: string) => {
  const w = svg.clientWidth;
  const h = svg.clientHeight;
  const size = isMobile() ? Math.max(20, w * 0.058) : Math.min(40, Math.max(20, w * 0.021));
  const maxWidth = isMobile() ? w * 0.88 : size * 16;
  const font = `500 ${size}px ${getComputedStyle(text).fontFamily}`;
  const spacing = -0.03 * size;
  const ctx = document.createElement("canvas").getContext("2d")!;
  ctx.font = font;
  ctx.letterSpacing = `${spacing}px`;

  const lines: string[] = [];
  let line = "";
  for (const word of sentence.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);

  const lineHeight = size * 1.2;
  const top = h / 2 - ((lines.length - 1) * lineHeight) / 2 + size * 0.35;
  const ys = lines.map((_, i) => top + i * lineHeight);
  text.replaceChildren(
    ...lines.map((l, i) => {
      const span = document.createElementNS(SVG_NS, "tspan");
      span.setAttribute("x", String(w / 2));
      span.setAttribute("y", String(ys[i]));
      span.textContent = l;
      return span;
    }),
  );
  text.setAttribute("font-size", String(size));

  // Explicit mask bounds: the default region is relative to the (zoomed) viewBox and would
  // stop covering the screen once the zoom moves away from the origin.
  $$<SVGElement>("[data-cutout-mask], [data-cutout-bg], [data-cutout-paper]", svg).forEach((r) => {
    r.setAttribute("width", String(w));
    r.setAttribute("height", String(h));
  });
  svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

  // Scale to 500 (550 on phones); go further only if the stroke is too thin
  // for the letter to cover the whole screen at that scale.
  const p = strokePoint(lines, font, spacing, w / 2, ys, w, h);
  const reach = Math.max(p.x, w - p.x, p.y, h - p.y);
  return { w, h, x: p.x, y: p.y, max: Math.max(isMobile() ? 550 : 500, (1.1 * reach) / Math.max(0.5, p.r)) };
};

export const initMission = () => {
  const section = $("[data-mission]");
  const svg = $<SVGSVGElement>("[data-cutout]");
  const text = $<SVGTextElement>("[data-cutout-text]");
  const hint = $("[data-keep-scrolling]");
  const stage = $("[data-stage]");
  if (!section || !svg || !text) return;

  const sentence = text.dataset.text ?? "";
  let geo = layout(svg, text, sentence);
  const zoom = { s: 1 };
  const paint = () => {
    const { w, h, x, y } = geo;
    const vw = w / zoom.s;
    const vh = h / zoom.s;
    // Zoom about the chosen point: it stays put on screen while everything grows around it.
    svg.setAttribute("viewBox", `${x - (x / w) * vw} ${y - (y / h) * vh} ${vw} ${vh}`);
  };

  // Timing: from one screen into the section until its bottom leaves the top;
  // scale 1 to 500 with power4.inOut; the reel fades over the first quarter (4 x progress)
  // and the hint over the first seventh.
  gsap.to(zoom, {
    s: () => geo.max,
    ease: "power4.inOut",
    onUpdate() {
      paint();
      const p = this.progress();
      if (hint) hint.style.opacity = String(Math.max(0, 0.3 - 7 * p));
      const alpha = Math.max(0, 1 - 4 * p);
      if (stage) gsap.set(stage, { autoAlpha: alpha });
      // Once faded the reel stops decoding; it resumes if scrolled back (only after the gate started it).
      if (alpha === 0) video?.pause();
      else if (video?.classList.contains("on")) playReel();
    },
    scrollTrigger: { trigger: section, start: "top -100%", end: "bottom top", scrub: true, invalidateOnRefresh: true },
  });

  ScrollTrigger.addEventListener("refreshInit", () => {
    geo = layout(svg, text, sentence);
    paint();
  });
  document.fonts.ready.then(() => {
    geo = layout(svg, text, sentence);
    paint();
  });
};
