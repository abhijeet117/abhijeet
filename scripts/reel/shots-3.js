// Shots 14.51s to 26.2s: diagonal pattern zoom, gradient fields, petals, orbit, type wipes,
// chevrons, lines, ray burst, 3D text tunnel, eyes, and the monogram that cuts back to 0s.
import { C, E, F, NAME, center, frame, grid, h, lerp, rep, rnd, seg, shot, svg, word } from "./engine.js";
import { eyes, monogram } from "./shots-1.js";

shot(14.511, 15.7, () => {
  const el = frame(C.brown);
  const block = (x, y) => h("div", `position:absolute;left:${x}px;top:${y}px;font:900 26px/1.05 ${F.wide};color:${C.yellow};white-space:pre;text-align:center`, "FULL-STACK\nENGINEER");
  const plane = center(`width:0;height:0`);
  for (let r = -7; r <= 7; r++) for (let c = -5; c <= 5; c++) if (r || c) plane.append(block(c * 250 + (r % 2) * 125 - 110, r * 76 - 28));
  const hero = block(-110, -28);
  plane.append(hero);
  el.append(plane);
  return {
    el,
    draw: (p) => {
      const out = E.inOut(seg(p, 0.08, 0.3));
      const back = E.inOut(seg(p, 0.72, 0.95));
      const k = out * (1 - back);
      plane.style.transform = `scale(${lerp(1.6, 1, k)}) rotate(${-16 * k}deg) skewX(${-12 * k}deg) translate(${k * p * -160}px,${k * p * 90}px)`;
      [...plane.children].forEach((n) => n !== hero && (n.style.opacity = String(k)));
    },
  };
});

const field = (colors, circle) => () => {
  const el = frame(C.brown);
  const bg = h("div", "position:absolute;inset:-10%;filter:blur(40px)");
  const g = grid("0,0,0", 90, 0.25);
  const dot = circle ? center(`width:430px;height:430px;margin:-215px 0 0 -215px;border-radius:50%;background:${C.brown}`) : null;
  el.append(bg, g);
  if (dot) el.append(dot);
  return {
    el,
    draw: (p, t) => {
      bg.style.background = colors
        .map((c, i) => `radial-gradient(circle at ${50 + Math.cos(t * 1.4 + i * 2.1) * 38}% ${50 + Math.sin(t * 1.1 + i * 1.7) * 36}%,${c},transparent 45%)`)
        .concat(C.blue)
        .join(",");
      if (dot) dot.style.transform = `scale(${1 + Math.sin(t * 5) * 0.03})`;
    },
  };
};

shot(15.7, 16.49, field([C.yellow, C.red, "#00c2ff", C.yellow], true));

const petals = (bg, fill, n, len, inner) => () => {
  const el = frame(bg);
  const root = svg("svg", { width: 1280, height: 720, viewBox: "-640 -360 1280 720" });
  root.append(
    svg("defs", {}, [
      svg("linearGradient", { id: "pg" }, fill.map((c, i) => svg("stop", { offset: i / (fill.length - 1), "stop-color": c }))),
    ]),
  );
  const leaf = (l, w) => `M0,0 C${l * 0.25},${-w} ${l * 0.75},${-w} ${l},0 C${l * 0.75},${w} ${l * 0.25},${w} 0,0`;
  const layer = (count, l, w) => {
    const g = svg("g");
    for (let i = 0; i < count; i++) g.append(svg("path", { d: leaf(l, w), fill: "url(#pg)", transform: `rotate(${(i * 360) / count})`, opacity: 0.95 }));
    root.append(g);
    return g;
  };
  const a = layer(n, len, len * 0.22);
  const b = inner ? layer(n, len * 0.55, len * 0.16) : null;
  el.append(root);
  return {
    el,
    draw: (p, t) => {
      a.setAttribute("transform", `rotate(${t * 70}) scale(${lerp(0.85, 1.15, E.inOut(p))})`);
      b?.setAttribute("transform", `rotate(${-t * 120 + 22})`);
    },
  };
};

shot(16.49, 17.5, petals(C.brown, [C.brown, C.blue, "#7fa0ff", "#ffe6a0", C.orange], 8, 560, true));

shot(17.5, 18.002, () => {
  const base = field([C.yellow, C.blue, C.yellow], false)();
  const balls = [C.red, C.blue].map((c, i) => {
    const b = center(`width:300px;height:300px;margin:-150px 0 0 -150px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,${c} 35%,#0b0b3a 80%)`);
    base.el.append(b);
    return b;
  });
  return {
    el: base.el,
    draw: (p, t) => {
      base.draw(p, t);
      balls.forEach((b, i) => (b.style.transform = `translate(${(i ? 1 : -1) * lerp(700, 320, E.outExpo(p))}px,${i ? -40 : 60}px)`));
    },
  };
});

shot(18.002, 18.461, petals(`linear-gradient(120deg,${C.orange},${C.yellow})`, [C.brown, "#1a6b5e", C.teal], 3, 700, false));

shot(18.461, 19.589, () => {
  const el = frame(C.brown);
  el.append(grid("255,140,80", 80, 0.08));
  const root = svg("svg", { width: 1280, height: 720, viewBox: "-640 -360 1280 720" });
  const orbits = [[C.yellow, 520, 150, -18], [C.red, 470, 200, 24], [C.teal, 600, 110, 6]].map(([c, rx, ry, a]) => {
    const g = svg("g", { transform: `rotate(${a})` }, [svg("ellipse", { rx, ry, fill: "none", stroke: c, "stroke-width": 1.5, opacity: 0.8 })]);
    const dots = [0, 1, 2].map(() => {
      const d = svg("circle", { r: 6, fill: c });
      g.append(d);
      return d;
    });
    root.append(g);
    return { dots, rx, ry };
  });
  root.append(
    svg("defs", {}, [svg("linearGradient", { id: "tor", x1: 0, y1: 0, x2: 1, y2: 1 }, [svg("stop", { offset: 0, "stop-color": C.blue }), svg("stop", { offset: 0.5, "stop-color": C.yellow }), svg("stop", { offset: 1, "stop-color": C.red })])]),
  );
  const torus = svg("circle", { r: 70, fill: "none", stroke: "url(#tor)", "stroke-width": 46 });
  root.append(torus);
  el.append(root);
  return {
    el,
    draw: (p, t) => {
      orbits.forEach(({ dots, rx, ry }, j) =>
        dots.forEach((d, i) => {
          const a = t * (0.9 + j * 0.3) + (i * Math.PI * 2) / 3;
          d.setAttribute("cx", String(Math.cos(a) * rx));
          d.setAttribute("cy", String(Math.sin(a) * ry));
        }),
      );
      torus.setAttribute("transform", `rotate(${t * 160}) scale(${1 + Math.sin(t * 4) * 0.08})`);
    },
  };
});

shot(19.589, 19.89, () => {
  const el = frame(C.blue);
  const w = word(NAME, `left:120px;top:50%;font:900 120px/1 ${F.wide};color:#fff;transform:translateY(-50%)`);
  const bar = h("div", "position:absolute;top:50%;height:44px;margin-top:-22px;background:#fff;width:1400px");
  el.append(w, bar);
  return {
    el,
    draw: (p) => {
      const k = E.outExpo(p);
      w.style.clipPath = `inset(0 ${100 - k * 100}% 0 0)`;
      bar.style.left = `${120 + k * 1000}px`;
    },
  };
});

shot(19.89, 20.432, () => {
  const el = frame(C.teal);
  const row = center(`display:flex;gap:6px;transform:translate(-50%,-50%)`);
  const letters = [..."DEBUG"].map((ch) => {
    const s = h("div", `font:400 260px/0.8 ${F.cond};color:${C.brown};transform-origin:50% 100%`, ch);
    row.append(s);
    return s;
  });
  el.append(row);
  return { el, draw: (p, t) => letters.forEach((s, i) => (s.style.transform = `scaleY(${1 + 1.1 * Math.abs(Math.sin(t * 6 + i * 0.6))})`)) };
});

shot(20.432, 20.683, () => {
  const el = frame(C.blue);
  const list = [..."FIXSHIPDONE"].map((ch, i) => {
    const s = 180 + rnd(i) * 260;
    const outline = i % 3 === 1;
    const d = word(ch, `left:${rnd(i + 3) * 1280}px;top:${rnd(i + 5) * 720}px;font:900 ${s}px/0.8 ${F.wide};color:${outline ? "transparent" : i % 2 ? C.yellow : "#dfe4ff"};-webkit-text-stroke:${outline ? 5 : 0}px #dfe4ff`);
    el.append(d);
    return d;
  });
  return { el, draw: (p, t) => list.forEach((d, i) => (d.style.transform = `translate(-50%,-50%) translate(${(i % 2 ? 1 : -1) * t * 300}px,${(i % 3 ? -1 : 1) * t * 120}px)`)) };
});

shot(20.683, 21.225, () => {
  const el = frame(C.red);
  const cols = [C.teal, C.yellow, C.red, C.brown, C.blue];
  const rings = Array.from({ length: 12 }, (_, i) => {
    const r = center(`width:0;height:0;border-radius:6%;background:${cols[i % cols.length]}`);
    el.append(r);
    return r;
  });
  const dot = center(`width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:#fff`);
  el.append(dot);
  return {
    el,
    draw: (p, t) => {
      rings.forEach((r, i) => {
        const s = (((t * 0.9 + (12 - i) / 12) % 1) * 2400) | 0;
        r.style.width = r.style.height = `${s}px`;
        r.style.margin = `${-s / 2}px 0 0 ${-s / 2}px`;
        r.style.zIndex = String(10000 - s);
        r.style.transform = `rotate(45deg) scaleX(0.62)`;
      });
      dot.style.transform = `translate(${lerp(-260, 240, E.inOut(p))}px,${lerp(220, -180, E.inOut(p))}px)`;
    },
  };
});

shot(21.225, 21.652, () => {
  const el = frame(C.brown);
  const root = svg("svg", { width: 1280, height: 720 });
  const paths = [C.yellow, C.red, C.teal, "#ffffff", C.blue].map((c) => {
    const n = svg("path", { fill: "none", stroke: c, "stroke-width": 3, "stroke-linecap": "round" });
    root.append(n);
    return n;
  });
  el.append(root);
  return {
    el,
    draw: (p, t) =>
      paths.forEach((n, i) => {
        const pts = [];
        for (let x = 0; x <= 1280 * E.out(seg(p, i * 0.08, 0.7 + i * 0.05)); x += 16) pts.push(`${x},${300 + i * 30 + Math.sin(x / (140 + i * 30) + t * 4 + i) * (60 + i * 12)}`);
        n.setAttribute("d", pts.length > 1 ? `M${pts.join(" L")}` : "");
      }),
  };
});

shot(21.652, 21.986, () => {
  const el = frame(C.blue);
  const rays = center(`width:2400px;height:2400px;margin:-1200px 0 0 -1200px;border-radius:50%`);
  const dot = center(`width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:#fff`);
  el.append(rays, dot);
  const stops = Array.from({ length: 16 }, (_, i) => `${[C.blue, C.yellow, C.brown, C.red][i % 4]} ${i * 22.5}deg ${(i + 1) * 22.5}deg`).join(",");
  rays.style.background = `conic-gradient(${stops})`;
  return { el, draw: (p, t) => (rays.style.transform = `rotate(${t * 240}deg)`) };
});

shot(21.986, 24.4, () => {
  const el = frame(C.black);
  const cam = h("div", "position:absolute;inset:0;perspective:420px");
  const tube = h("div", "position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d");
  const N = 14;
  const R = 330;
  const strips = Array.from({ length: N }, (_, i) => {
    // Each strip runs from the screen plane into the distance along the wall of the tube,
    // facing the axis, so its text reads toward the camera.
    const plane = h("div", `position:absolute;left:-4200px;top:-60px;width:4200px;height:120px;transform-origin:100% 50%;transform:rotateZ(${(i * 360) / N}deg) translateX(${R}px) rotateY(-90deg);overflow:hidden`);
    const txt = word(rep(i % 2 ? "OPEN SOURCE  " : `${NAME}  CODING  `, 16), `left:0;top:0;font:900 108px/120px ${F.wide};color:${i % 3 ? "#fff" : "#cfcfcf"}`);
    plane.append(txt);
    tube.append(plane);
    return txt;
  });
  cam.append(tube);
  el.append(cam);
  return {
    el,
    draw: (p, t) => {
      tube.style.transform = `translateZ(300px) rotateZ(${t * 38}deg)`;
      strips.forEach((s, i) => (s.style.transform = `translateX(${-16000 + t * 1300 + i * 160}px)`));
    },
  };
});

shot(24.4, 25.039, eyes(1.35));

shot(25.039, 26.2, () => {
  const el = frame(`radial-gradient(ellipse at 50% 70%,#151515,#000 60%)`);
  const m = monogram(210, 34);
  const mirror = monogram(210, 34);
  mirror.style.opacity = "0.18";
  const floorLine = h("div", "position:absolute;left:0;right:0;top:62%;height:1px;background:linear-gradient(90deg,transparent,#333,transparent)");
  const tag = word("FULL-STACK • OPEN SOURCE", `left:50%;top:72%;font:600 14px ${F.mono};color:#8a8a8a;letter-spacing:.3em;transform:translateX(-50%)`);
  el.append(floorLine, mirror, m, tag);
  return {
    el,
    draw: (p) => {
      const s = lerp(0.85, 1.05, E.inOut(p));
      m.style.transform = `translate(-50%,-80%) scale(${s})`;
      mirror.style.transform = `translate(-50%,${-80 + 80 * s + 24}%) scale(${s},${-s})`;
    },
  };
});
