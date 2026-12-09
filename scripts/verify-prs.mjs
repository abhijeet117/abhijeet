// Re-checks every contribution in src/data/contributions.ts against the GitHub REST API:
// merged, authored by the expected user, and title/merge date unchanged.
// Usage: npm run verify:prs   (set GITHUB_TOKEN to avoid the 60 requests/hour anonymous limit)

import { contributions } from "../src/data/contributions.ts";

const AUTHOR = "abhijeet117";
const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-pr-verifier" };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

let failures = 0;

for (const c of contributions) {
  const res = await fetch(`https://api.github.com/repos/${c.repo}/pulls/${c.number}`, { headers });
  if (!res.ok) {
    failures++;
    console.log(`FAIL ${c.repo}#${c.number}  HTTP ${res.status}`);
    continue;
  }
  const pr = await res.json();
  const problems = [];
  if (!pr.merged) problems.push("not merged");
  if (pr.user?.login !== AUTHOR) problems.push(`author ${pr.user?.login}`);
  if (pr.title !== c.title) problems.push(`title is now "${pr.title}"`);
  if (pr.merged_at !== c.mergedAt) problems.push(`merged_at ${pr.merged_at}`);
  if (pr.html_url !== c.url) problems.push(`url ${pr.html_url}`);
  if (problems.length) failures++;
  console.log(`${problems.length ? "FAIL" : "ok  "} ${c.repo}#${c.number}${problems.length ? `  ${problems.join("; ")}` : ""}`);
}

console.log(`\n${contributions.length - failures}/${contributions.length} verified`);
process.exit(failures ? 1 : 0);
