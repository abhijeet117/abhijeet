import { $, $$, gsap, vw } from "./core";

// Proof cards: the stack rides from the top to the centre, the cards
// fan out (tilt + horizontal spread + floating), then flip one after another with an
// elastic ease. On phones each card flips as it scrolls through the viewport.
export const initCards = () => {
  const section = $("[data-cards]");
  const stack = $("[data-card-stack]");
  if (!section || !stack) return;
  const cards = $$("[data-card]", section);
  const mid = (cards.length - 1) / 2;

  // Keyboard users never land on a card that is still face down.
  cards.forEach((card) =>
    card.addEventListener("focusin", () => gsap.to(card, { rotationY: 180, rotationZ: 0, duration: 0.6, ease: "power2.out" })),
  );

  gsap.matchMedia()
    .add("(min-width: 769px)", () => {
      gsap.set(cards, { xPercent: -50, yPercent: -50 });

      gsap.fromTo(
        stack,
        { top: "5svh", "--y": "0%" },
        { top: "50%", "--y": "-50%", ease: "power4.inOut", scrollTrigger: { trigger: stack, start: "top 80%", end: "+=100%", scrub: true } },
      );

      const floats = cards.map((card, i) =>
        gsap.to(card, { y: "+=20", yoyo: true, repeat: -1, duration: 2, delay: 0.5 * i, ease: "sine.inOut", paused: true }),
      );
      const spread = () => vw() / 4.5;
      let fan = 0;
      const setX = cards.map((card) => gsap.quickSetter(card, "x", "px"));
      const place = () => setX.forEach((set, i) => set((i - mid) * spread() * fan));

      const tl = gsap.timeline({ scrollTrigger: { trigger: section, start: "top -10%", end: "+=500%", scrub: 1, onRefresh: place } });
      tl.to(cards, { rotationZ: (i: number) => 7 * (i - mid), ease: "sine.out", duration: 0.3 }, 0)
        .to(
          cards,
          {
            rotationY: 12,
            ease: "power4.inOut",
            duration: 0.3,
            onUpdate() {
              fan = this.progress();
              place();
            },
            onStart: () => floats.forEach((f) => f.play()),
            onReverseComplete: () => {
              floats.forEach((f) => f.restart(true).pause());
              gsap.to(cards, { y: 0, duration: 0.3, ease: "sine.out" });
            },
          },
          0.05,
        )
        .to(cards, { rotationY: 180, rotationZ: 0, ease: "elastic.out(1, 0.6)", duration: 0.4, stagger: 0.05 }, 0.35);

      return () => floats.forEach((f) => f.kill());
    })
    .add("(max-width: 768px)", () => {
      gsap.set(cards, { yPercent: -50 });
      cards.forEach((card) =>
        gsap.to(card, {
          rotationY: 180,
          ease: "sine.inOut",
          scrollTrigger: { trigger: card.parentElement, start: "0% 100%", end: "center center", scrub: 1 },
        }),
      );
    });
};
