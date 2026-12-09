// Shots 0.00s to 5.24s: type pattern, giant word, monogram, eyes, ring tunnel, spheres,
// crossing tapes, glitch word, banners, outlined headline.
import { C, E, F, NAME, center, frame, h, lerp, rep, rnd, seg, shot, svg, word } from "./engine.js";

const ROWS = (bg, color, text, size, rows, speed) => () => {
  const el = frame(bg);
  const list = Array.from({ length: rows }, (_, i) => {
    const r = word(rep(text, 8), `left:0;top:${-size * 0.35 + i * size * 1.08}px;font:900 ${size}px/1 ${F.wide};letter-spacing:-0.02em;color:${color}`);
    el.append(r);
    return r;
  });
  return { el, draw: (p, t) => list.forEach((r, i) => (r.style.transform = `translateX(${-700 + (i % 2 ? 1 : -1) * t * speed - i * 140}px)`)) };
};

shot(0, 0.5, ROWS(C.yellow, C.brown, "OPEN SOURCE ", 104, 7, 520));

shot(0.5, 0.965, () => {
  const el = frame(C.red);
  const w = word("Abhi", `left:0;top:50%;font:900 1050px/0.78 ${F.display};letter-spacing:-0.03em;color:${C.brown}`);
  el.append(w);
  return { el, draw: (p) => (w.style.transform = `translate(${lerp(-30, -330, E.inOut(p))}px,-50%)`) };
});

const monogram = (size, glow) =>
  word("AK", `left:50%;top:50%;font:900 ${size}px/1 ${F.wide};color:${C.white};text-shadow:0 0 ${glow}px ${C.lime},0 0 ${glow * 2}px rgba(204,235,0,.45)`);

shot(0.965, 1.132, () => {
  const el = frame(`radial-gradient(ellipse at 50% 60%,#1b1b1b,#000 60%)`);
  const m = monogram(150, 30);
  const floor = h("div", `position:absolute;left:0;right:0;bottom:0;height:34%;background:linear-gradient(#000,#111)`);
  el.append(floor, m);
  return { el, draw: (p) => (m.style.transform = `translate(-50%,-55%) scale(${lerp(0.9, 1, E.out(p))})`) };
});

const eyes = (scale) => () => {
  const el = frame(`radial-gradient(ellipse 60% 80% at 50% 45%,#262626,#090909 55%,#000)`);
  const face = center(`width:900px;height:900px;margin:-430px 0 0 -450px;border-radius:50%;background:radial-gradient(circle at 50% 35%,#2c2c2c,#101010 60%,#050505)`);
  const mk = (x, r) =>
    center(
      `width:300px;height:70px;margin:-35px 0 0 ${x}px;border-radius:50%;transform:rotate(${r}deg);background:radial-gradient(ellipse at 50% 50%,#fff 0,#f3ff9a 18%,${C.lime} 40%,rgba(204,235,0,.15) 66%,transparent 72%);box-shadow:0 0 80px 20px rgba(204,235,0,.35)`,
    );
  const rig = center(`width:0;height:0`);
  rig.append(face, mk(-360, 8), mk(60, -8));
  el.append(rig);
  return { el, draw: (p) => (rig.style.transform = `scale(${scale * lerp(1, 1.18, E.out(p))})`) };
};

shot(1.132, 1.549, eyes(1));

shot(1.549, 1.95, () => {
  const el = frame(C.black);
  const root = svg("svg", { width: 1280, height: 720, viewBox: "-640 -360 1280 720" });
  const rings = [];
  for (let i = 0; i < 12; i++) {
    const r = 34 * 1.32 ** i;
    const id = `ring${i}`;
    const size = r * 0.3;
    const len = 2 * Math.PI * r;
    const reps = Math.max(1, Math.round(len / (size * 6.2)));
    const path = svg("path", { id, d: `M ${-r},0 a ${r},${r} 0 1,1 ${2 * r},0 a ${r},${r} 0 1,1 ${-2 * r},0`, fill: "none" });
    const text = svg("text", { fill: i % 2 ? "#fff" : "#e8e8e8", "font-family": "Unbounded", "font-weight": 900, "font-size": size }, [
      svg("textPath", { href: `#${id}`, textLength: len - 2, lengthAdjust: "spacingAndGlyphs" }, rep(`${NAME}•`, reps)),
    ]);
    const g = svg("g", {}, [path, text]);
    root.append(g);
    rings.push(g);
  }
  el.append(root);
  return {
    el,
    draw: (p, t) => {
      root.style.transform = `scale(${lerp(1, 1.7, E.in(p))})`;
      rings.forEach((g, i) => g.setAttribute("transform", `rotate(${(i % 2 ? 1 : -1) * t * (60 + i * 6)})`));
    },
  };
});

shot(1.95, 2.652, () => {
  const el = frame(C.black);
  const balls = Array.from({ length: 7 }, (_, i) => {
    const s = 90 + rnd(i) * 170;
    const b = center(
      `width:${s}px;height:${s}px;margin:${-s / 2}px 0 0 ${-s / 2}px;border-radius:50%;background:radial-gradient(circle at 34% 28%,#fff 0,#d0d0d0 7%,#6b6b6b 26%,#1d1d1d 55%,#000 72%);box-shadow:inset -8px -12px 30px rgba(255,255,255,.12)`,
    );
    el.append(b);
    return { b, x: (rnd(i + 9) - 0.5) * 320, y: (rnd(i + 21) - 0.5) * 220 };
  });
  const label = word("SHIPPED", `left:50%;top:50%;font:900 64px/1 ${F.wide};color:#fff;letter-spacing:.02em`);
  const foot = word("github.com/abhijeet117", `left:24px;bottom:18px;font:600 13px ${F.mono};color:#9a9a9a`);
  const site = word("abhijeet117.github.io", `right:24px;bottom:18px;font:600 13px ${F.mono};color:#9a9a9a`);
  el.append(label, foot, site);
  return {
    el,
    draw: (p, t) => {
      balls.forEach(({ b, x, y }, i) => (b.style.transform = `translate(${x + Math.sin(t * 2 + i) * 18}px,${y + Math.cos(t * 1.6 + i) * 14}px) scale(${lerp(0.7, 1.05, E.out(p))})`));
      const n = Math.round(7 * E.out(seg(p, 0.1, 0.7)));
      label.style.clipPath = `inset(0 ${100 - (n / 7) * 100}% 0 0)`;
      label.style.transform = `translate(-50%,-50%)`;
    },
  };
});

const tapes = (bg, specs, speed) => () => {
  const el = frame(bg);
  const list = specs.map(([angle, y, fill, ink, delay], i) => {
    const band = center(`width:2600px;height:78px;margin:-39px 0 0 -1300px;background:${fill};overflow:hidden;box-shadow:0 8px 24px rgba(0,0,0,.35)`);
    const txt = word(rep(`${NAME}117 ● OPEN SOURCE ● MERGED ● `, 7), `left:0;top:50%;transform:translateY(-50%);font:900 40px/1 ${F.wide};color:${ink}`);
    band.append(txt);
    el.append(band);
    return { band, txt, angle, y, delay, i };
  });
  return {
    el,
    draw: (p, t) =>
      list.forEach(({ band, txt, angle, y, delay, i }) => {
        const k = E.outExpo(seg(p, delay, delay + 0.35));
        band.style.transform = `rotate(${angle}deg) translate(${lerp(i % 2 ? 2400 : -2400, 0, k)}px,${y}px)`;
        txt.style.left = `${-400 - (i % 2 ? -1 : 1) * t * speed}px`;
      }),
  };
};

shot(2.652, 3.653, tapes(C.blue, [[-16, -170, C.yellow, C.brown, 0], [10, 40, C.brown, C.yellow, 0.08], [-5, 200, C.yellow, C.brown, 0.16], [22, -60, C.yellow, C.brown, 0.24], [-28, 120, C.brown, C.yellow, 0.3]], 260));

shot(3.653, 4.112, tapes(C.night, [[-22, -200, C.red, C.yellow, 0], [14, -90, C.yellow, C.red, 0], [-8, 20, C.red, C.yellow, 0.05], [30, 140, C.yellow, C.brown, 0.1], [-35, 230, C.red, C.yellow, 0.12], [6, -260, C.yellow, C.brown, 0.15], [-14, 300, C.brown, C.yellow, 0.18]], 420));

shot(4.112, 4.534, () => {
  const el = frame(C.red);
  const base = `left:50%;top:50%;font:900 116px/1 ${F.wide};color:#fff`;
  const slices = Array.from({ length: 7 }, (_, i) => {
    const s = word("DEBUGGING", `${base};clip-path:inset(${(i * 100) / 7}% 0 ${100 - ((i + 1) * 100) / 7}% 0)`);
    el.append(s);
    return s;
  });
  const bits = Array.from({ length: 90 }, (_, i) => {
    const s = 3 + rnd(i) * 9;
    const b = center(`width:${s}px;height:${s}px;background:#fff`);
    el.append(b);
    return { b, a: rnd(i + 3) * Math.PI * 2, d: 80 + rnd(i + 7) * 420, x: (rnd(i + 11) - 0.5) * 260, y: (rnd(i + 13) - 0.5) * 90 };
  });
  return {
    el,
    draw: (p, t) => {
      const g = seg(p, 0.35, 1);
      slices.forEach((s, i) => {
        const jit = g > 0 ? (rnd(i * 31 + Math.floor(t * 30)) - 0.5) * 90 * g : 0;
        s.style.transform = `translate(calc(-50% + ${jit}px),-50%)`;
      });
      bits.forEach(({ b, a, d, x, y }) => {
        const k = E.out(g);
        b.style.opacity = g > 0 ? String(1 - k * 0.6) : "0";
        b.style.transform = `translate(${x + Math.cos(a) * d * k}px,${y + Math.sin(a) * d * k}px)`;
      });
    },
  };
});

shot(4.534, 4.75, () => {
  const el = frame(C.teal);
  const rows = Array.from({ length: 9 }, (_, i) => {
    const big = i === 4;
    const r = h("div", `position:absolute;left:0;right:0;top:${i * 80}px;height:80px;background:${i % 2 ? C.blue : C.teal};overflow:hidden`);
    const t = word(rep(big ? "FIX THE BUG   " : "EXPLAIN THE BUG   ", 12), `left:0;top:50%;transform:translateY(-50%);font:900 ${big ? 40 : 18}px/1 ${F.wide};color:#fff`);
    r.append(t);
    el.append(r);
    return t;
  });
  return { el, draw: (p, t) => rows.forEach((r, i) => (r.style.left = `${-300 + (i % 2 ? 1 : -1) * t * 900}px`)) };
});

shot(4.75, 5.243, () => {
  const el = frame(C.red);
  const style = `left:50%;font:900 150px/0.95 ${F.wide};color:#fff;-webkit-text-stroke:5px ${C.brown};text-shadow:-8px 8px 0 ${C.brown}`;
  const a = word("SHIP", `${style};top:calc(50% - 140px)`);
  const b = word("FIXES", `${style};top:calc(50% + 4px)`);
  el.append(a, b);
  return {
    el,
    draw: (p) => {
      const k = E.outBack(seg(p, 0.3, 0.7));
      [a, b].forEach((n, i) => {
        n.style.opacity = p < 0.3 ? "0" : "1";
        n.style.transform = `translateX(-50%) scale(${lerp(0.6, 1, k)}) rotate(${(i ? 1 : -1) * 2 * (1 - k)}deg)`;
      });
    },
  };
});

export { eyes, monogram };
