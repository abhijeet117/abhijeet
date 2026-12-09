// The site is served from a sub-path on GitHub Pages, so root paths need the base in front.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const withBase = (path: string) => `${BASE}${path}`;
