// @ts-check
import { createHash } from "node:crypto";
import { defineConfig, fontProviders } from "astro/config";
import { LOADING_GATE } from "./src/lib/inline-scripts.mjs";

const site = process.env.SITE_URL ?? "https://abhijeet117.github.io";
// GitHub Pages serves a project repo from /<repo>/. Set BASE_PATH=/ for a root domain.
const base = process.env.BASE_PATH ?? "/abhijeet";

const google = fontProviders.google();
/** @param {string} code */
const sha256 = (code) => /** @type {`sha256-${string}`} */ (`sha256-${createHash("sha256").update(code).digest("base64")}`);

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  build: { format: "directory", inlineStylesheets: "always" },
  compressHTML: true,
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        // The hero reel streams through Media Source Extensions, which plays from a blob: URL.
        "media-src 'self' blob:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "upgrade-insecure-requests",
      ],
      scriptDirective: { hashes: [sha256(LOADING_GATE)] },
      // Bundled styles stay hash-locked; only inline style attributes (CSS custom properties
      // such as --i, set from data at build time) are allowed.
      styleDirective: {
        resources: [
          { resource: "'self'", kind: "element" },
          { resource: "'unsafe-inline'", kind: "attribute" },
        ],
      },
    },
  },
  fonts: [
    { provider: google, name: "Inter Tight", cssVariable: "--font-sans", weights: ["400 600"], styles: ["normal"], subsets: ["latin"], fallbacks: ["Arial", "sans-serif"] },
    { provider: google, name: "Big Shoulders", cssVariable: "--font-display", weights: [800], styles: ["normal"], subsets: ["latin"], fallbacks: ["Impact", "sans-serif"] },
    // Hero headline: League Gothic (OFL), variable width 75-100%, latin subset, self-hosted so
    // the width axis ships (see Hero.astro).
    {
      provider: fontProviders.local(),
      name: "League Gothic",
      cssVariable: "--font-hero",
      fallbacks: ["Impact", "sans-serif"],
      options: { variants: [{ src: ["./src/assets/fonts/league-gothic-wdth.woff2"], weight: 400, style: "normal", stretch: "75% 100%" }] },
    },
    { provider: google, name: "Orbitron", cssVariable: "--font-wide", weights: [700], styles: ["normal"], subsets: ["latin"], fallbacks: ["Arial", "sans-serif"] },
    { provider: google, name: "IBM Plex Mono", cssVariable: "--font-mono", weights: [400, 600], styles: ["normal"], subsets: ["latin"], fallbacks: ["monospace"] },
    { provider: google, name: "Silkscreen", cssVariable: "--font-pixel", weights: [400], styles: ["normal"], subsets: ["latin"], fallbacks: ["monospace"] },
    { provider: google, name: "Dekko", cssVariable: "--font-hand", weights: [400], styles: ["normal"], subsets: ["latin"], fallbacks: ["cursive"] },
    { provider: google, name: "Permanent Marker", cssVariable: "--font-marker", weights: [400], styles: ["normal"], subsets: ["latin"], fallbacks: ["cursive"] },
  ],
});
