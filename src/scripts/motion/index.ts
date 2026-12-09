// Home page motion (GSAP + ScrollTrigger + Lenis).
// Order of the intro: the loader's countdown, then the sound gate it
// uncovers, then the page. The heavy start-up work (hero and mission triggers) waits for the
// gate, a still screen, so it never stutters the countdown; the reel starts as the gate lifts.
// Every other section sets up its ScrollTriggers only when it comes within two viewports.
import { $, ScrollTrigger } from "./core";
import { runLoader } from "./loader";
import { initHero } from "./hero";
import { playReel } from "./reel";
import { askForSound, setPageInert, showSoundToggle } from "./sound";
import { initMission } from "./mission";
import { initManifesto } from "./manifesto";
import { initWheel } from "./wheel";
import { initCards } from "./cards";
import { initTimelapse } from "./timelapse";
import { initProjects } from "./projects";
import { initScramble } from "./scramble";
import { initWork } from "./work";
import { initFooter } from "./footer";
import { initFollower, initProgress } from "./chrome";
import { initLinks } from "./links";

document.documentElement.classList.add("motion");
const fontsWereReady = document.fonts.status === "loaded";
setPageInert(true);
initLinks();
initFollower();
initProgress();
runLoader(async () => {
  initHero();
  initMission();
  await askForSound();
  playReel();
}).then(() => {
  setPageInert(false);
  showSoundToggle();
});

const lazy: [string, () => void][] = [
  ["[data-manifesto]", initManifesto],
  ["[data-wheel]", initWheel],
  ["[data-cards]", initCards],
  ["[data-timelapse]", initTimelapse],
  ["[data-projects]", initProjects],
  ["#work", initWork],
  ["#contributions", () => initScramble("#contributions")],
  ["[data-footer]", initFooter],
];

const io = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      io.unobserve(entry.target);
      lazy.find(([sel]) => entry.target.matches(sel))?.[1]();
      ScrollTrigger.sort();
    }
  },
  { rootMargin: "200% 0px 200% 0px" },
);
lazy.forEach(([sel]) => {
  const el = $(sel);
  if (el) io.observe(el);
});

// Late web fonts can change the height of text-sized sections; re-measure once if so.
if (!fontsWereReady) document.fonts.ready.then(() => ScrollTrigger.refresh());
