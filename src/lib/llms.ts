import { profile, socials, writeups } from "../data/profile";
import { projects } from "../data/projects";
import { repoGroups, totals, formatMonth, isoDate, contributionKey } from "./contributions";
import { workIndex, workFull } from "./llms-work";
import { withBase } from "./paths";

const url = (path: string, site: URL | undefined) => new URL(withBase(path), site).href;

const header = (site: URL | undefined) => [
  `# ${profile.name}`,
  "",
  `> ${profile.name} (GitHub: ${profile.username}) is a ${profile.roles.join(", ").toLowerCase()}. ${profile.summary} ${totals.prs} merged pull requests to ${totals.repos} open source projects between ${formatMonth(totals.earliest.mergedAt)} and ${formatMonth(totals.latest.mergedAt)}.`,
  "",
  `- Website: ${url("/", site)}`,
  `- Email: ${profile.email}`,
  ...socials.map((s) => `- ${s.label}: ${s.url}`),
  `- Stack (from the GitHub profile README): ${profile.stack.join(", ")}`,
];

export const llmsTxt = (site: URL | undefined) =>
  [
    ...header(site),
    "",
    "## Pages",
    "",
    `- [Home](${url("/", site)}): profile, working principles, production work, contribution ledger grouped by repository, projects, contact`,
    `- [Open source contributions](${url("/contributions/", site)}): all ${totals.prs} merged pull requests in a searchable table with merge dates and line counts`,
    `- [Full plain-text profile](${url("/llms-full.txt", site)}): every contribution and project as plain Markdown`,
    "",
    ...workIndex(),
    "## Upstream repositories",
    "",
    ...repoGroups.map((g) => `- [${g.slug}](https://github.com/${g.slug}): ${g.prs.length} merged ${g.prs.length === 1 ? "PR" : "PRs"}; ${g.description}`),
    "",
    "## Projects",
    "",
    ...projects.map((p) => `- [${p.name}](${p.repoUrl}): ${p.summary}`),
    "",
  ].join("\n");

export const llmsFullTxt = (site: URL | undefined) =>
  [
    ...header(site),
    "",
    "## How I work",
    "",
    ...profile.pipeline.map((p, i) => `${i + 1}. ${p}`),
    "",
    ...workFull(),
    `## Merged pull requests (${totals.prs})`,
    "",
    "Every entry below was verified as merged via the GitHub REST API. Dates are merge dates (UTC).",
    "",
    ...repoGroups.flatMap((g) => [
      `### ${g.slug} (${g.prs.length})`,
      "",
      `${g.description}. Primary language: ${g.language}. Repository: https://github.com/${g.slug}`,
      "",
      ...g.prs.map((c) => {
        const w = writeups[contributionKey(c)];
        const line = `- #${c.number} ${c.title} (merged ${isoDate(c.mergedAt)}, +${c.additions}/-${c.deletions}): ${c.url}`;
        return w ? `${line}\n  - ${w.headline}. ${w.body}` : line;
      }),
      "",
    ]),
    "## Projects",
    "",
    ...projects.flatMap((p) => [
      `### ${p.name}`,
      "",
      p.summary,
      "",
      `- Stack: ${p.stack.join(", ")}`,
      `- Source: ${p.repoUrl}`,
      ...(p.liveUrl ? [`- Live: ${p.liveUrl}`] : []),
      "",
    ]),
  ].join("\n");
