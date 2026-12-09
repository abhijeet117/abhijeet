import { $, $$, gsap, lenis, vw } from "./core";

// Projects strip: it slides left by its own width while each item drops on an
// arc the further it is from the centre. Clicking an item grows it into a full-screen view and
// releases the page frame; closing shrinks it back into the item.
export const initProjects = () => {
  const section = $("[data-projects]");
  const strip = $("[data-strip]");
  const top = $("[data-projects-top]");
  if (!section || !strip) return;
  const slots = $$(".slot", strip);
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);

  const arc = () =>
    slots.forEach((slot) => {
      const { left, width } = slot.getBoundingClientRect();
      const half = vw() / 2;
      const d = (left + width / 2 - half) / half;
      gsap.set(slot, { y: Math.abs(3.5 * d) * rem() });
    });

  gsap.set(strip, { x: -0.1 * vw() });
  gsap.to(strip, {
    xPercent: -100,
    x: 75,
    ease: "none",
    onUpdate: arc,
    scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: true, onRefresh: arc },
  });

  const body = document.body;
  const rectInset = (el: Element) => {
    const r = el.getBoundingClientRect();
    return `inset(${r.top}px ${window.innerWidth - r.right}px ${window.innerHeight - r.bottom}px ${r.left}px round 10px)`;
  };

  $$<HTMLButtonElement>("[data-open-dialog]", section).forEach((poster) => {
    const view = document.getElementById(poster.dataset.openDialog ?? "");
    if (!(view instanceof HTMLDialogElement)) return;
    const content = $("[data-view-body]", view);
    let closing = false;

    const open = () => {
      view.showModal();
      lenis?.stop();
      top?.classList.add("is-hidden");
      if (body.classList.contains("clipped")) gsap.to(body, { "--clip-size": "0rem", "--clip-round": "0rem", ease: "power2", duration: 0.3 });
      gsap.fromTo(view, { clipPath: rectInset(poster) }, { clipPath: "inset(0px 0px 0px 0px round 0px)", ease: "power2", duration: 1 });
      // Opacity only: hiding with visibility would pull focus out of the dialog.
      if (content) gsap.fromTo(content, { opacity: 0, y: 30 }, { opacity: 1, y: 0, delay: 0.45, duration: 0.6, ease: "power2.out" });
    };

    const close = () => {
      if (closing || !view.open) return;
      closing = true;
      top?.classList.remove("is-hidden");
      if (body.classList.contains("clipped")) {
        gsap.to(body, {
          "--clip-size": vw() > 700 ? "1.5rem" : "0.8rem",
          "--clip-round": "1rem",
          ease: "power2",
          duration: 0.3,
          onComplete: () => gsap.set(body, { clearProps: "--clip-size,--clip-round" }),
        });
      }
      if (content) gsap.to(content, { opacity: 0, duration: 0.25 });
      gsap.to(view, {
        clipPath: rectInset(poster),
        ease: "power2",
        duration: 1,
        onComplete: () => {
          view.close();
          gsap.set(view, { clearProps: "clipPath" });
          lenis?.start();
          closing = false;
        },
      });
    };

    poster.addEventListener("click", open);
    view.addEventListener("cancel", (e) => {
      e.preventDefault();
      close();
    });
    $("[data-view-close]", view)?.addEventListener("submit", (e) => {
      e.preventDefault();
      close();
    });
  });
};
