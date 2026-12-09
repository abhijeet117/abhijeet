export interface Contribution {
  repo: string;
  number: number;
  title: string;
  url: string;
  mergedAt: string;
  openedAt: string;
  additions: number;
  deletions: number;
  files: number;
}

export interface Repository {
  slug: string;
  name: string;
  description: string;
  language: string;
}

export interface Project {
  name: string;
  summary: string;
  stack: readonly string[];
  repoUrl: string;
  liveUrl?: string;
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
}

export interface RepoGroup extends Repository {
  url: string;
  prs: readonly Contribution[];
  firstMerged: string;
  lastMerged: string;
  additions: number;
  deletions: number;
}

export interface ProofCardData {
  kicker: string;
  title: string;
  body?: string;
  facts: string[];
  href: string;
  linkLabel: string;
  date: string;
}

export type WorkCategory = "fixes" | "features" | "security" | "performance" | "accessibility" | "seo" | "tests";

export interface WorkItem {
  id: string;
  name: string;
  org: string;
  what: string;
  from: string;
  to: string;
  count: number;
  unit: "merged PRs" | "commits";
  categories: Partial<Record<WorkCategory, number>>;
  highlights: readonly string[];
  stack: readonly string[];
  url?: string;
}
