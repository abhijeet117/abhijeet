import { profile } from "../data/profile";
import { totals } from "./contributions";
import { withBase } from "./paths";

export const SITE_NAME = `${profile.name}, ${profile.jobTitle}`;
export const SITE_LOCALE = "en_US";
export const OG_IMAGE = {
  path: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: `${profile.name}: software engineer and open source contributor, ${totals.prs} merged pull requests across ${totals.repos} upstream projects`,
};

export const absolute = (path: string, site: URL | undefined) => new URL(withBase(path), site ?? "https://abhijeet117.github.io").href;
