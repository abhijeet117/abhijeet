import type { Repository } from "../lib/types";

// Descriptions and primary languages as listed on each GitHub repository (checked 2026-12-09).
export const repositories: readonly Repository[] = [
  { slug: "redis/node-redis", name: "node-redis", description: "Redis Node.js client", language: "TypeScript" },
  { slug: "tensorflow/tensorflow", name: "TensorFlow", description: "An open source machine learning framework", language: "C++" },
  { slug: "nodejs/undici", name: "Undici", description: "An HTTP/1.1 client, written from scratch for Node.js", language: "JavaScript" },
  { slug: "meriyah/meriyah", name: "Meriyah", description: "A 100% compliant, self-hosted JavaScript parser", language: "TypeScript" },
  { slug: "celery/kombu", name: "Kombu", description: "Messaging library for Python", language: "Python" },
  { slug: "PyCalendar/icalendar", name: "icalendar", description: "iCalendar parser library for Python", language: "Python" },
  { slug: "commenthol/date-holidays", name: "date-holidays", description: "Worldwide holidays", language: "JavaScript" },
  { slug: "reticlehq/reticle", name: "Reticle", description: "Proof for what your AI agent does", language: "TypeScript" },
  { slug: "zeroclaw-labs/zeroclaw", name: "ZeroClaw", description: "Autonomous AI personal assistant infrastructure", language: "Rust" },
  { slug: "openclaw/openclaw", name: "OpenClaw", description: "The AI that really does things. Any OS, any platform", language: "TypeScript" },
];
