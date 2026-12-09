// The hero showreel video: when it downloads, how it loops, when it plays.
//
// Download: prefetched after the page's load event, so it never competes with the fonts and
// scripts the first paint needs (preloading it cost about 1s of mobile LCP). The prefetch is
// handled by the network layer; reading the clip into the page (a 2-4 MB fetch) waits until the
// sound gate is answered, because doing it during load showed up as main-thread blocking.
// Loop: the native `loop` attribute seeks back to 0 at the end, which held a frame for ~83ms
// and stalled playback (measured). Instead the same fragmented MP4 is fed to Media Source
// Extensions again and again with continuous timestamps, so the loop has no seam. Browsers
// without MSE (iOS Safari before ManagedMediaSource support) keep the native loop.
import { withBase } from "../../lib/paths";

export const video = document.querySelector<HTMLVideoElement>("[data-reel]");

const DURATION = 26.2;
const SOURCES = [
  { media: "(max-width: 768px)", src: withBase("/media/reel-480.mp4"), type: 'video/mp4; codecs="avc1.640028"' },
  { media: "all", src: withBase("/media/reel-720.mp4"), type: 'video/mp4; codecs="avc1.640032"' },
];

const nativeLoop = (v: HTMLVideoElement) => {
  v.removeAttribute("src");
  v.loop = true;
  v.preload = "auto";
  v.load();
};

const pick = () => SOURCES.find((s) => matchMedia(s.media).matches) ?? SOURCES[SOURCES.length - 1]!;

const prefetch = () => {
  const link = document.createElement("link");
  link.rel = "prefetch";
  link.href = pick().src;
  document.head.append(link);
};

const gaplessLoop = async (v: HTMLVideoElement) => {
  const source = pick();
  if (!("MediaSource" in window) || !MediaSource.isTypeSupported(source.type)) return nativeLoop(v);
  const response = await fetch(source.src);
  if (!response.ok) return nativeLoop(v);
  const clip = await response.arrayBuffer();
  const ms = new MediaSource();
  v.src = URL.createObjectURL(ms);
  await new Promise((r) => ms.addEventListener("sourceopen", r, { once: true }));
  const buffer = ms.addSourceBuffer(source.type);
  let copies = 0;

  // Keep the next copy queued ahead of the playhead and drop what has already played.
  const topUp = () => {
    if (buffer.updating || ms.readyState !== "open") return;
    const end = buffer.buffered.length ? buffer.buffered.end(buffer.buffered.length - 1) : 0;
    if (v.currentTime > DURATION && buffer.buffered.length && buffer.buffered.start(0) < v.currentTime - DURATION) {
      buffer.remove(0, v.currentTime - DURATION / 2);
      return;
    }
    if (end - v.currentTime > DURATION * 0.6) return;
    buffer.timestampOffset = copies * DURATION;
    buffer.appendBuffer(clip);
    copies++;
  };
  buffer.addEventListener("updateend", topUp);
  v.addEventListener("timeupdate", topUp);
  topUp();
};

let setup: Promise<void> | null = null;

/** Begins streaming the reel into the video element (once); resolves when its source is set. */
const startReel = (v: HTMLVideoElement) => (setup ??= gaplessLoop(v).catch(() => nativeLoop(v)));

if (video) {
  video.addEventListener("playing", () => video.classList.add("playing"), { once: true });
  if (document.readyState === "complete") prefetch();
  else addEventListener("load", prefetch, { once: true });
}

/** Starts the reel as the sound gate lifts. It is muted, so autoplay is allowed; if the
 *  browser still refuses (data saver), the window keeps the dark panel instead of the video. */
export const playReel = () => {
  const v = video;
  if (!v?.paused) return;
  v.classList.add("on");
  // play() only after the stream has its source: setting src cancels a pending play().
  void startReel(v)
    .then(() => v.play())
    .catch(() => undefined);
};
