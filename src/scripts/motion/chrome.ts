import { $, gsap } from "./core";

// Cursor follower physics: it tracks the pointer with a springy vertical
// bob, tilts with horizontal velocity and swells with speed (both on elastic eases).
export const initFollower = () => {
  const el = $("[data-follower]");
  const label = $("[data-follower-label]");
  if (!el) return;

  const mouse = { x: -100, y: -100 };
  const last = { x: -100, y: -100 };
  const v = { x: 0, y: 0 };
  const spring = { position: 0, velocity: 0 };
  let rotation = 0;
  gsap.set(el, { xPercent: -50, yPercent: -50 });
  const rotateTo = gsap.quickTo(el, "rotation", { duration: 3, ease: "elastic.out(1, 0.1)" });
  const scaleXTo = gsap.quickTo(el, "scaleX", { duration: 6, ease: "elastic.out(1, 0.1)" });
  const scaleYTo = gsap.quickTo(el, "scaleY", { duration: 6, ease: "elastic.out(1, 0.1)" });

  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      document.documentElement.classList.add("has-mouse");
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      setState(e.target as Element);
    },
    { passive: true },
  );
  addEventListener("scroll", () => setState(document.elementFromPoint(mouse.x, mouse.y)), { passive: true });

  function setState(target: Element | null) {
    const hit = target?.closest<HTMLElement>("[data-cursor], [data-cursor-mini]");
    const text = hit?.dataset.cursor;
    el!.classList.toggle("mini", !text);
    el!.classList.toggle("extra", Boolean(hit) && !text);
    if (text && label) label.textContent = text;
  }

  gsap.ticker.add(() => {
    v.x = mouse.x - last.x;
    v.y = mouse.y - last.y;
    last.x = mouse.x;
    last.y = mouse.y;
    spring.velocity += 1.3 * (1 - spring.position);
    spring.velocity *= 0.8;
    spring.position += spring.velocity;
    const speed = Math.sqrt(v.x ** 2 / 10 + v.y ** 2);
    rotation += 0.1 * (5 * speed - rotation);
    gsap.set(el, { left: mouse.x, top: mouse.y + 10 * Math.sin(spring.position * Math.PI) });
    rotateTo(rotation * Math.sign(v.x) * 0.4);
    const scale = 1 + Math.min(5, (speed / 30) * spring.position);
    scaleXTo(scale);
    scaleYTo(scale);
  });
};

// Progress bar: visible only while the page is moving, height follows document progress.
export const initProgress = () => {
  const wrap = $("[data-progress]");
  const bar = $("[data-progress-bar]");
  if (!wrap || !bar) return;
  let hide = 0;
  addEventListener(
    "scroll",
    () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.height = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
      wrap.classList.add("active");
      clearTimeout(hide);
      hide = window.setTimeout(() => wrap.classList.remove("active"), 100);
    },
    { passive: true },
  );
};
