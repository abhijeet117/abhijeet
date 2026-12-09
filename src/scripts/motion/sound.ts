import { $, $$, gsap, lenis } from "./core";
import { withBase } from "../../lib/paths";

// Background music: an entry gate offers music or silence (the click is
// also the gesture browsers require before playing sound), then a record button toggles it.
// The track is only fetched if music is chosen. It pauses while the tab is hidden.
const TRACK = withBase("/media/music.mp3");
const VOLUME = 0.6;

let audio: HTMLAudioElement | null = null;
let on = false;

const toggle = () => $<HTMLButtonElement>("[data-sound-toggle]");

const setMusic = (play: boolean) => {
  on = play;
  const button = toggle();
  button?.classList.toggle("playing", play);
  button?.setAttribute("aria-pressed", String(play));
  if (!play) {
    audio?.pause();
    return;
  }
  if (!audio) {
    audio = new Audio(TRACK);
    audio.loop = true;
  }
  audio.volume = 0;
  gsap.to(audio, { volume: VOLUME, duration: 1.5, ease: "power1.out" });
  audio.play().catch(() => setMusic(false));
};

document.addEventListener("visibilitychange", () => {
  if (!audio || !on) return;
  if (document.hidden) audio.pause();
  else void audio.play().catch(() => setMusic(false));
});

/** Shows the gate and resolves once a choice is made (at once if there is no gate). */
export const askForSound = () =>
  new Promise<void>((resolve) => {
    const gate = $("[data-sound-gate]");
    const root = document.documentElement;
    if (!gate || !root.classList.contains("loading")) {
      gate?.remove();
      resolve();
      return;
    }
    window.scrollTo(0, 0);
    lenis?.stop();
    gate.inert = false;
    const choose = (music: boolean) => {
      if (gate.classList.contains("chosen")) return;
      if (music) setMusic(true);
      gate.classList.add("chosen");
      setTimeout(() => gate.remove(), 900);
      resolve();
    };
    $("[data-sound-with]", gate)?.addEventListener("click", () => choose(true));
    $("[data-sound-without]", gate)?.addEventListener("click", () => choose(false));
    gate.addEventListener("keydown", (e) => e.key === "Escape" && choose(false));
    $<HTMLButtonElement>("[data-sound-with]", gate)?.focus();
  });

/** Everything but the gate is inert while it is open, so focus cannot wander behind it. */
// The loader stays hit-testable so it blocks clicks during the countdown; the gate under it is
// inert too until it is uncovered.
export const setPageInert = (inert: boolean) => {
  $$(":scope > *", document.body).forEach((n) => {
    if (!n.matches("[data-loader]") && !(n instanceof HTMLScriptElement)) n.inert = inert;
  });
};

export const showSoundToggle = () => {
  const button = toggle();
  if (!button) return;
  button.hidden = false;
  button.addEventListener("click", () => setMusic(!on));
};
