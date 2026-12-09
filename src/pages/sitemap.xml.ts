import type { APIRoute } from "astro";
import { totals, isoDate } from "../lib/contributions";
import { withBase } from "../lib/paths";

const pages = [
  { path: "/", priority: "1.0" },
  { path: "/contributions/", priority: "0.8" },
];

export const GET: APIRoute = ({ site }) => {
  const lastmod = isoDate(totals.latest.mergedAt);
  const urls = pages
    .map((p) => `  <url>\n    <loc>${new URL(withBase(p.path), site).href}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${p.priority}</priority>\n  </url>`)
    .join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
