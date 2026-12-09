import type { SocialLink } from "../lib/types";

export const profile = {
  name: "Abhijeet Kumar Sah",
  givenName: "Abhijeet",
  familyName: "Kumar Sah",
  username: "abhijeet117",
  // Hero headline (shown in capitals).
  heroLine: "Build Beyond Reality",
  roles: ["Software Engineer", "Full-Stack Developer", "Open Source Contributor"],
  jobTitle: "Software Engineer",
  email: "justabhijeet69@gmail.com",
  // Profile README, github.com/abhijeet117/abhijeet117
  summary:
    "I'm a software developer who enjoys working on existing codebases, figuring out why something breaks, and fixing it properly.",
  summaryExtra:
    "Outside open source, I build full-stack applications and work on my own products.",
  ledger: ["Green squares are cheap.", "Merged diffs in repos people actually run are the ledger."],
  discipline: "One fix was three lines. The other was four hundred and forty-four. The discipline was identical.",
  motto:
    "I was never meant to follow the blueprint. I'm here to question it, break it, understand it, and build something better.",
  pipeline: [
    "Understand before you change",
    "Scope minimally",
    "Test aggressively",
    "Ship reversibly",
    "Keep prod happy",
  ],
  stack: ["TypeScript", "JavaScript", "Rust", "Swift", "React", "Next.js", "Node.js", "Vite", "Supabase", "Netlify", "Git", "Stripe"],
} as const;

export const socials: readonly SocialLink[] = [
  { label: "GitHub", handle: "abhijeet117", url: "https://github.com/abhijeet117" },
  { label: "X", handle: "@abhijeet117_", url: "https://x.com/abhijeet117_" },
  { label: "LinkedIn", handle: "abhijeet-kumar-sah", url: "https://www.linkedin.com/in/abhijeet-kumar-sah-35890a353/" },
  { label: "Instagram", handle: "@abhijeet117_", url: "https://www.instagram.com/abhijeet117_" },
];

// Write-ups from the profile README. No other PR gets descriptive text.
export const writeups: Readonly<Record<string, { headline: string; body: string; language: string }>> = {
  "openclaw/openclaw#3304": {
    headline: "Subprocess hang, fixed in five lines",
    body: "A subprocess helper piped stderr but never read it, so any child noisy enough to fill the pipe buffer deadlocked and hung forever. The fix redirects stderr to FileHandle.nullDevice so the buffer can never fill.",
    language: "Swift",
  },
  "zeroclaw-labs/zeroclaw#5790": {
    headline: "Tool approvals, delivered to Telegram",
    body: "The Telegram channel silently auto-denied every tool approval request because no operator had a way to answer. I built the cross-crate approval flow and surfaced it as inline keyboard buttons, so approving or denying a tool call is one tap in chat.",
    language: "Rust",
  },
};
