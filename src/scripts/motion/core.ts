import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

// Smooth wheel scrolling everywhere. Lenis leaves finger scrolling native (syncTouch is off),
// so laptops with touchscreens still get smooth mouse-wheel scrolling.
export const lenis: Lenis | null = new Lenis({ wheelMultiplier: 0.8, touchMultiplier: 0.7 });

if (lenis) {
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => [...root.querySelectorAll<T>(sel)];

export const vw = () => window.innerWidth;
export const vh = () => window.innerHeight;
export const isMobile = () => window.innerWidth <= 768;

const easeInOut = gsap.parseEase("power2.inOut");

/** Smooth-scroll to an element or y position: 2s, power2.inOut. */
export const scrollToTarget = (target: string | HTMLElement | number) => {
  if (lenis) {
    lenis.scrollTo(target, { duration: 2, easing: (t: number) => easeInOut(t) });
    return;
  }
  gsap.to(window, { scrollTo: target, duration: 2, ease: "power2.inOut" });
};

export { gsap, ScrollTrigger };
