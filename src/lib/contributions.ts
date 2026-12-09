import { contributions } from "../data/contributions";
import { repositories } from "../data/repositories";
import type { Contribution, RepoGroup } from "./types";

const byMergedDesc = (a: Contribution, b: Contribution) => b.mergedAt.localeCompare(a.mergedAt);

export const sortedContributions: readonly Contribution[] = [...contributions].sort(byMergedDesc);

export const repoGroups: readonly RepoGroup[] = repositories.map((repo) => {
  const prs = contributions.filter((c) => c.repo === repo.slug).sort(byMergedDesc);
  if (prs.length === 0) throw new Error(`No contributions recorded for ${repo.slug}`);
  return {
    ...repo,
    url: `https://github.com/${repo.slug}`,
    prs,
    firstMerged: prs[prs.length - 1]!.mergedAt,
    lastMerged: prs[0]!.mergedAt,
    additions: prs.reduce((n, c) => n + c.additions, 0),
    deletions: prs.reduce((n, c) => n + c.deletions, 0),
  };
});

const orphan = contributions.find((c) => !repositories.some((r) => r.slug === c.repo));
if (orphan) throw new Error(`Contribution ${orphan.url} has no repository entry`);

export const totals = {
  prs: contributions.length,
  repos: repoGroups.length,
  additions: contributions.reduce((n, c) => n + c.additions, 0),
  deletions: contributions.reduce((n, c) => n + c.deletions, 0),
  latest: sortedContributions[0]!,
  earliest: sortedContributions[sortedContributions.length - 1]!,
} as const;

export const repoGroup = (slug: string): RepoGroup => {
  const group = repoGroups.find((g) => g.slug === slug);
  if (!group) throw new Error(`Unknown repository ${slug}`);
  return group;
};

const slugify = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").toLowerCase();

export const contributionKey = (c: Contribution) => `${c.repo}#${c.number}`;
export const contributionId = (c: Contribution) => `pr-${slugify(c.repo)}-${c.number}`;
export const repoAnchor = (slug: string) => `repo-${slugify(slug)}`;

const dateFmt = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });
const monthFmt = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", timeZone: "UTC" });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));
export const formatMonth = (iso: string) => monthFmt.format(new Date(iso));
export const isoDate = (iso: string) => iso.slice(0, 10);
export const pad3 = (n: number) => String(n).padStart(3, "0");
export const formatCount = (n: number) => n.toLocaleString("en-US");
