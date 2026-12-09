// Renders the showreel composition (index.html) frame by frame and encodes it with ffmpeg.
//   node scripts/reel/render.mjs sheet <dir>      contact sheet at 4 fps, for review
//   node scripts/reel/render.mjs video <dir>      every frame at 30 fps, then public/media/reel-*.mp4
// Needs Google Chrome, ffmpeg on PATH and playwright-core (npm i --no-save playwright-core).
import { chromium } from "playwright-core";
import { readFile, mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, extname, join, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const [mode = "sheet", outArg = join(root, ".reel-frames")] = process.argv.slice(2);
const out = resolve(outArg);
const chrome = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const types = { ".html": "text/html", ".js": "text/javascript" };

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ executablePath: chrome });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (e) => console.error("pageerror", e.message));
await page.route("http://reel.local/**", async (route) => {
  const file = join(here, new URL(route.request().url()).pathname);
  route.fulfill({ body: await readFile(file), contentType: types[extname(file)] ?? "application/octet-stream" });
});
await page.goto("http://reel.local/index.html");
await page.waitForFunction(() => window.reel);
const { duration, timeline } = await page.evaluate(() => window.reel);
console.log(`shots: ${timeline.count}, gaps: ${timeline.gaps.length ? timeline.gaps.join(", ") : "none"}`);

const fps = mode === "video" ? 30 : 4;
const frames = Math.round(duration * fps);
const thumbs = [];
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.renderAt(t), i / fps);
  const clip = { x: 0, y: 0, width: 1280, height: 720 };
  if (mode === "video") await page.screenshot({ path: join(out, `${String(i).padStart(5, "0")}.png`), clip });
  else thumbs.push({ t: i / fps, src: `data:image/jpeg;base64,${(await page.screenshot({ type: "jpeg", quality: 70, clip })).toString("base64")}` });
}
console.log(`${frames} frames rendered`);

// Review sheets are laid out in the browser: ffmpeg's tile filter dropped frames here.
if (mode === "sheet") {
  const cols = 10;
  const rows = Math.ceil(thumbs.length / cols);
  await page.setViewportSize({ width: cols * 256, height: rows * 144 });
  await page.setContent(
    `<body style="margin:0;display:grid;grid-template-columns:repeat(${cols},256px);background:#000">${thumbs
      .map(({ t, src }) => `<div style="position:relative;width:256px;height:144px"><img src="${src}" width="256" height="144"><b style="position:absolute;left:3px;top:2px;font:12px monospace;color:#fff;background:#000a">${t.toFixed(2)}</b></div>`)
      .join("")}</body>`,
  );
  await page.screenshot({ path: join(out, "sheet.png"), fullPage: true });
  console.log(`sheet -> ${join(out, "sheet.png")}`);
}
await browser.close();

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args], { stdio: "inherit" });
const pattern = join(out, "%05d.png");
if (mode === "video") {
  const media = join(root, "public", "media");
  await mkdir(media, { recursive: true });
  // CRF 30 / 31 measured SSIM 0.989 against the source frames at about 3.7 MB / 2.0 MB.
  const x264 = ["-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-preset", "veryslow", "-tune", "animation", "-g", "60", "-movflags", "+faststart", "-an"];
  ff(["-framerate", "30", "-start_number", "0", "-i", pattern, ...x264, "-crf", "30", join(media, "reel-720.mp4")]);
  ff(["-framerate", "30", "-start_number", "0", "-i", pattern, "-vf", "scale=854:480:flags=lanczos", ...x264, "-crf", "31", join(media, "reel-480.mp4")]);
  console.log(`video -> ${media}`);
}
