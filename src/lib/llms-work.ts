import { work, workTotals as t } from "../data/work";
import { formatMonth } from "./contributions";

const period = (from: string, to: string) => `${formatMonth(from)} to ${formatMonth(to)}`;
const cats = (c: Record<string, number | undefined>) =>
  Object.entries(c)
    .map(([k, n]) => `${k} ${n}`)
    .join(", ");

export const workSummary = `Production work since ${formatMonth(t.since)}: ${t.changes} changes shipped to ${t.products} products (six at Seahawk Media, plus Brandy, Stylebase's brand asset manager), including ${t.fixes} bug fixes, ${t.security} security changes, ${t.performance} performance changes and ${t.accessibility} accessibility changes. Counts are merged pull requests (Hostlist: commits); categories are read from titles and can overlap. The codebases are private.`;

export const workIndex = () => [
  "## Production work",
  "",
  workSummary,
  "",
  ...work.map((w) => `- ${w.url ? `[${w.name}](${w.url})` : w.name} (${w.org}): ${w.count} ${w.unit}, ${period(w.from, w.to)}. ${w.what}`),
  "",
];

export const workFull = () => [
  "## Production work",
  "",
  workSummary,
  "",
  ...work.flatMap((w) => [
    `### ${w.name} (${w.org})`,
    "",
    w.what,
    "",
    `- Shipped: ${w.count} ${w.unit}, ${period(w.from, w.to)}`,
    `- Categories: ${cats(w.categories)}`,
    `- Stack: ${w.stack.join(", ")}`,
    ...(w.url ? [`- Live: ${w.url}`] : []),
    ...w.highlights.map((h) => `- ${h}`),
    "",
  ]),
];
