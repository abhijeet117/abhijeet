// Shots 5.24s to 14.51s: the 1-to-0 numeral run, sphere with a text ring, liquid word,
// 3D word field, name stack, text cube, red type patterns, grid floors.
import { C, E, F, NAME, REPOS, center, frame, grid, h, lerp, rep, rnd, seg, shot, svg, word } from "./engine.js";

const digit = (ch, css) => word(ch, `font:400 ${css.size}px/0.8 ${F.cond};color:${css.color};left:50%;top:50%`);

shot(5.243, 5.41, () => {
  const el = frame(C.yellow);
  const d = digit("1", { size: 620, color: C.brown });
  el.append(d);
  return { el, draw: (p) => (d.style.transform = `translate(-50%,-46%) scale(${lerp(0.92, 1.04, p)})`) };
});

shot(5.41, 5.743, () => {
  const el = frame(C.red);
  const ds = [0, 1].map(() => {
    const d = digit("2", { size: 640, color: C.brown });
    el.append(d);
    return d;
  });
  return { el, draw: (p) => ds.forEach((d, i) => (d.style.transform = `translate(${-50 + (i ? 60 : -70)}%,-48%) rotate(${(i ? 1 : -1) * lerp(20, 60, E.inOut(p))}deg)`)) };
});

const ring = (bg, chars, color, size, radius, n, spin) => () => {
  const el = frame(bg);
  const g = center();
  const list = Array.from({ length: n }, (_, i) => {
    const d = word(chars[i % chars.length], `left:0;top:0;font:400 ${size}px/0.8 ${F.cond};color:${color}`);
    g.append(d);
    return d;
  });
  el.append(g);
  return {
    el,
    draw: (p) =>
      list.forEach((d, i) => {
        const a = (i / n) * Math.PI * 2 + spin * E.inOut(p);
        d.style.transform = `translate(${Math.cos(a) * radius}px,${Math.sin(a) * radius}px) translate(-50%,-50%) rotate(${a + Math.PI / 2}rad)`;
      }),
  };
};

shot(5.743, 5.965, ring(C.grey, ["3"], C.brown, 240, 115, 3, 1.4));
shot(5.965, 6.049, ring(C.blue, ["4"], "#dfe4ff", 230, 120, 4, 0.3));

shot(6.049, 6.632, () => {
  const el = frame(C.teal);
  const plane = h("div", `position:absolute;left:-400px;top:-300px;width:2400px;height:1500px;font:400 260px/0.9 ${F.cond};color:${C.brown};white-space:pre;letter-spacing:-0.02em`);
  plane.textContent = Array.from({ length: 6 }, (_, i) => (i % 2 ? "  " : "") + rep("5", 18)).join("\n");
  el.append(plane);
  return { el, draw: (p, t) => (plane.style.transform = `translate(${-t * 260}px,${-t * 160}px)`) };
});

shot(6.632, 6.972, ring(C.yellow, ["6", "9"], C.brown, 210, 250, 10, -1.2));

shot(6.972, 7.306, () => {
  const el = frame(C.brown);
  const d = word("7", `left:50%;top:50%;font:900 560px/0.8 ${F.wide};color:${C.teal}`);
  el.append(d);
  return {
    el,
    draw: (p) => {
      d.style.transform = `translate(-50%,-50%)`;
      d.style.clipPath = `inset(0 0 ${100 - 100 * E.outExpo(seg(p, 0, 0.6))}% 0)`;
    },
  };
});

shot(7.306, 7.6, () => {
  const el = frame(C.blue);
  const list = Array.from({ length: 11 }, (_, i) => {
    const s = 160 + rnd(i) * 260;
    const outline = i % 3 === 0;
    const d = word("8", `left:${((i % 4) + 0.5) * 320 + (rnd(i + 1) - 0.5) * 160}px;top:${(Math.floor(i / 4) + 0.5) * 240 + (rnd(i + 2) - 0.5) * 120}px;font:400 ${s}px/0.8 ${F.cond};color:${outline ? "transparent" : "#e4e8ff"};-webkit-text-stroke:${outline ? 6 : 0}px #e4e8ff`);
    el.append(d);
    return d;
  });
  return { el, draw: (p, t) => list.forEach((d, i) => (d.style.transform = `translate(-50%,-50%) rotate(${(i % 2 ? 1 : -1) * (20 + t * 90)}deg)`)) };
});

shot(7.6, 7.89, () => {
  const el = frame(C.red);
  const rows = Array.from({ length: 5 }, (_, i) => {
    const r = word(rep("9999 ", 8), `left:0;top:${-40 + i * 170}px;font:400 210px/0.8 ${F.cond};color:${C.brown}`);
    el.append(r);
    return r;
  });
  return { el, draw: (p, t) => rows.forEach((r, i) => (r.style.transform = `translateX(${-300 + (i % 2 ? 1 : -1) * t * 700}px)`)) };
});

shot(7.89, 8.1, () => {
  const el = frame(C.brown);
  for (let i = 0; i < 40; i++) {
    const c = i % 2 ? C.teal : C.yellow;
    el.append(h("div", `position:absolute;left:${(i % 8) * 170 - 30}px;top:${Math.floor(i / 8) * 170 - 40}px;width:150px;height:150px;border-radius:50%;border:22px solid ${c}`));
  }
  const z = word("0", `left:50%;top:50%;font:900 340px/0.8 ${F.wide};color:#fff`);
  el.append(z);
  return { el, draw: (p) => (z.style.transform = `translate(-50%,-50%) scale(${lerp(0.8, 1.08, E.out(p))})`) };
});

shot(8.1, 8.821, () => {
  const el = frame(C.red);
  el.append(grid("80,0,0", 70, 0.35));
  const root = svg("svg", { width: 1280, height: 720, viewBox: "-640 -360 1280 720" });
  const rx = 300;
  const ry = 78;
  const d = `M ${-rx},0 a ${rx},${ry} 0 1,1 ${2 * rx},0 a ${rx},${ry} 0 1,1 ${-2 * rx},0`;
  const len = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  const band = (clip, id) => {
    const t = svg("textPath", { href: `#${id}`, textLength: len, lengthAdjust: "spacingAndGlyphs" }, rep("OPEN SOURCE • ", 6));
    const g = svg("g", { "clip-path": `url(#${clip})` }, [
      svg("path", { id, d, fill: "none", stroke: "#3a0a06", "stroke-width": 54 }),
      svg("text", { fill: "#fff", "font-family": "Unbounded", "font-weight": 900, "font-size": 30, dy: 11 }, [t]),
    ]);
    return { g, t };
  };
  const defs = svg("defs", {}, [
    svg("clipPath", { id: "back" }, [svg("rect", { x: -700, y: -400, width: 1400, height: 400 })]),
    svg("clipPath", { id: "front" }, [svg("rect", { x: -700, y: 0, width: 1400, height: 400 })]),
    svg("radialGradient", { id: "ball", cx: "38%", cy: "32%", r: "70%" }, [
      svg("stop", { offset: "0", "stop-color": "#ffffff" }),
      svg("stop", { offset: ".25", "stop-color": "#a99" }),
      svg("stop", { offset: ".7", "stop-color": "#2a0a08" }),
      svg("stop", { offset: "1", "stop-color": "#120202" }),
    ]),
  ]);
  const back = band("back", "rb");
  const front = band("front", "rf");
  const tilt = svg("g", {}, [back.g, svg("circle", { r: 150, fill: "url(#ball)" }), front.g]);
  root.append(defs, tilt);
  el.append(root);
  return {
    el,
    draw: (p, t) => {
      tilt.setAttribute("transform", `rotate(${lerp(-24, -8, p)}) translate(${lerp(-60, 60, E.inOut(p))},0)`);
      [back.t, front.t].forEach((n) => n.setAttribute("startOffset", `${-((t * 40) % 100)}%`));
    },
  };
});

shot(8.821, 9.41, () => {
  const el = frame(C.yellow);
  const root = svg("svg", { width: 1280, height: 720 });
  const blobs = Array.from({ length: 9 }, (_, i) => svg("circle", { r: 70 + rnd(i) * 90, fill: i % 3 ? "#ffd84a" : "#fff1a8" }));
  root.append(
    svg("defs", {}, [
      svg("filter", { id: "goo" }, [svg("feGaussianBlur", { stdDeviation: 22 }), svg("feColorMatrix", { values: "1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 30 -12" })]),
      svg("filter", { id: "melt", x: "-10%", y: "-30%", width: "120%", height: "160%" }, [
        svg("feTurbulence", { id: "turb", type: "fractalNoise", baseFrequency: "0.012 0.03", numOctaves: 2, seed: 4 }),
        svg("feDisplacementMap", { in: "SourceGraphic", scale: 26 }),
      ]),
    ]),
    svg("g", { filter: "url(#goo)" }, blobs),
    svg("text", { x: 640, y: 400, "text-anchor": "middle", "font-family": "Unbounded", "font-weight": 900, "font-size": 150, fill: C.brown, filter: "url(#melt)" }, "MERGED"),
    svg("text", { x: 640, y: 450, "text-anchor": "middle", "font-family": "IBM Plex Mono", "font-weight": 600, "font-size": 16, fill: C.brown }, "CODE REVIEW PASSED"),
    svg("text", { x: 1240, y: 40, "text-anchor": "end", "font-family": "IBM Plex Mono", "font-weight": 600, "font-size": 12, fill: C.brown }, `${NAME}117`),
  );
  el.append(root);
  const turb = root.querySelector("#turb");
  return {
    el,
    draw: (p, t) => {
      blobs.forEach((b, i) => {
        b.setAttribute("cx", String(640 + Math.cos(t * 1.8 + i * 1.7) * (260 + i * 30)));
        b.setAttribute("cy", String(360 + Math.sin(t * 2.2 + i) * (150 + i * 8)));
      });
      turb.setAttribute("baseFrequency", `${0.012 + Math.sin(t * 6) * 0.004} ${0.03 + Math.cos(t * 5) * 0.01}`);
    },
  };
});

shot(9.41, 10.7, () => {
  const el = frame(C.night);
  const cam = h("div", `position:absolute;inset:0;perspective:700px;perspective-origin:50% 22%`);
  const worldEl = h("div", `position:absolute;left:50%;top:80%;transform-style:preserve-3d`);
  const words = [...REPOS, "TYPESCRIPT", "RUST", "TESTS", "PATCH", "DEBUG", "REVIEW", "SHIP", "MERGE", "BUILD", "FIX"];
  for (let i = 0; i < 42; i++) {
    const x = (rnd(i) - 0.5) * 3400;
    const z = -rnd(i + 50) * 3600;
    const s = 150 + rnd(i + 9) * 170;
    worldEl.append(
      word(words[i % words.length], `left:0;bottom:0;writing-mode:vertical-rl;font:400 ${s}px/0.9 ${F.cond};color:#e0261b;opacity:${0.55 + rnd(i + 4) * 0.45};transform:translate3d(${x}px,0,${z}px) rotate(180deg)`),
    );
  }
  for (let i = 0; i < 16; i++) {
    worldEl.append(word(REPOS[i % REPOS.length], `left:0;top:0;font:400 34px/1 ${F.cond};color:${C.teal};transform:translate3d(${(rnd(i + 80) - 0.5) * 2600}px,10px,${-rnd(i + 90) * 3000}px) rotateX(90deg)`));
  }
  cam.append(worldEl);
  el.append(cam);
  return { el, draw: (p) => (worldEl.style.transform = `translate3d(${lerp(120, -160, p)}px,0,${lerp(0, 900, E.inOut(p))}px) rotateY(${lerp(-6, 6, p)}deg)`) };
});

shot(10.7, 11.1, () => {
  const el = frame(C.black);
  const lines = [["ABHIJEET", -60], ["KUMAR", 40], ["SAH", -10], [NAME, 50]].map(([t, x], i) => {
    const w = word(t, `left:50%;top:${170 + i * 98}px;font:900 92px/1 ${F.wide};color:#fff;margin-left:${x}px`);
    el.append(w);
    return w;
  });
  return { el, draw: (p) => lines.forEach((w, i) => (w.style.transform = `translateX(-50%) scaleY(${E.outBack(seg(p, i * 0.12, i * 0.12 + 0.4))})`)) };
});

shot(11.1, 12.074, () => {
  const el = frame(C.black);
  const cam = h("div", `position:absolute;inset:0;perspective:1300px`);
  const cube = h("div", `position:absolute;left:50%;top:50%;width:0;height:0;transform-style:preserve-3d`);
  const faces = [["OPEN", "SOURCE"], ["FULL", "STACK"], ["ABHI", "JEET"], ["FIX", "SHIP"], ["TYPE", "SCRIPT"], ["NODE", "REDIS"]];
  const rot = ["", "rotateY(90deg)", "rotateY(180deg)", "rotateY(-90deg)", "rotateX(90deg)", "rotateX(-90deg)"];
  faces.forEach(([a, b], i) => {
    const f = h("div", `position:absolute;left:-210px;top:-210px;width:420px;height:420px;background:#000;display:flex;flex-direction:column;justify-content:center;align-items:center;font:900 64px/1.05 ${F.wide};color:#fff;outline:2px solid #fff;transform:${rot[i]} translateZ(210px);backface-visibility:hidden`, [h("div", "", a), h("div", "", b), h("div", "font-size:20px;margin-top:14px", "ABHIJEET117")]);
    cube.append(f);
  });
  cam.append(cube);
  el.append(cam);
  return { el, draw: (p) => (cube.style.transform = `rotateX(${lerp(-30, 40, E.inOut(p))}deg) rotateY(${lerp(-40, 220, E.inOut(p))}deg) rotateZ(${lerp(8, -8, p)}deg)`) };
});

const redType = (rows, size, tilt) => () => {
  const el = frame(C.night);
  const cam = h("div", `position:absolute;inset:0;perspective:900px`);
  const plane = h("div", `position:absolute;left:-1200px;top:-700px;width:3600px;transform:${tilt}`);
  const list = rows.map((t, i) => {
    const r = h("div", `white-space:pre;font:900 ${size}px/1.15 ${F.wide};color:${i % 2 ? "transparent" : "#d8251a"};-webkit-text-stroke:${i % 2 ? 2 : 0}px #d8251a`, rep(t, 10));
    plane.append(r);
    return r;
  });
  cam.append(plane);
  el.append(cam);
  return { el, draw: (p, t) => list.forEach((r, i) => (r.style.transform = `translateX(${(i % 2 ? 1 : -1) * t * 300 - 200}px)`)) };
};

shot(12.074, 13.3, redType(Array.from({ length: 22 }, (_, i) => ["MERGE FIX SHIP ", "CODING SCHOOL OF ONE ", `${NAME} `][i % 3]), 58, "rotateX(48deg) rotateZ(-24deg)"));
shot(13.3, 13.802, redType(Array.from({ length: 14 }, (_, i) => [`${NAME} `, "OPEN SOURCE ", "ENGINEER "][i % 3]), 72, "translateY(560px)"));

const floor = (bg, line, ball) => () => {
  const el = frame(bg);
  const cam = h("div", `position:absolute;inset:0;perspective:600px;perspective-origin:50% 30%`);
  const f = h("div", `position:absolute;left:-1400px;right:-1400px;top:52%;height:1600px;transform-origin:50% 0;transform:rotateX(78deg);background-image:linear-gradient(${line} 2px,transparent 2px),linear-gradient(90deg,${line} 2px,transparent 2px);background-size:90px 90px`);
  cam.append(f);
  el.append(cam);
  const b = ball(el);
  return { el, draw: (p, t) => b?.(p, t) };
};

shot(13.802, 13.927, floor(C.yellow, "#e0261b", (el) => {
  const disc = h("div", `position:absolute;left:50%;top:50%;width:460px;height:460px;margin:-260px 0 0 -230px;border-radius:50%;background:radial-gradient(circle,${C.yellow} 0 32px,#1a0402 34px)`);
  el.append(disc);
  return (p) => (disc.style.transform = `scale(${lerp(0.94, 1.04, p)})`);
}));

const sphere = (el, size, top) => {
  const s = h("div", `position:absolute;left:50%;top:${top}%;width:${size}px;height:${size}px;margin-left:${-size / 2}px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#6b2a22,#1c0402 55%,#0a0101)`);
  el.append(s);
  return s;
};

shot(13.927, 14.135, floor(C.red, "#b8160d", (el) => {
  const s = sphere(el, 90, 36);
  return (p) => (s.style.transform = `translateY(${-30 * p}px)`);
}));

shot(14.135, 14.511, floor("#d6d6d6", "#8f8f8f", (el) => {
  const s = sphere(el, 110, 30);
  return (p) => (s.style.transform = `translateY(${-Math.abs(Math.sin(p * Math.PI * 1.5)) * 90}px)`);
}));
