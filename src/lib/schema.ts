import { profile, socials } from "../data/profile";
import { projects } from "../data/projects";
import { repoGroups, sortedContributions, contributionId } from "./contributions";
import { SITE_NAME } from "./site";

type Node = Record<string, unknown>;

export interface SchemaContext {
  site: URL;
  portraitUrl: string;
}

const ids = (site: URL) => ({
  person: new URL("/#person", site).href,
  website: new URL("/#website", site).href,
});

export const personNode = ({ site, portraitUrl }: SchemaContext): Node => ({
  "@type": "Person",
  "@id": ids(site).person,
  name: profile.name,
  givenName: profile.givenName,
  familyName: profile.familyName,
  jobTitle: profile.jobTitle,
  description: profile.summary,
  url: new URL("/", site).href,
  image: new URL(portraitUrl, site).href,
  email: `mailto:${profile.email}`,
  sameAs: socials.map((s) => s.url),
  knowsAbout: [...profile.stack],
  worksFor: { "@type": "Organization", name: "Seahawk Media", url: "https://seahawkmedia.com" },
});

// Non-home pages show only the name and the GitHub link, so they point to the full
// Person entity on the home page by @id instead of repeating facts they do not display.
export const personRefNode = ({ site }: SchemaContext): Node => ({
  "@type": "Person",
  "@id": ids(site).person,
  name: profile.name,
  url: new URL("/", site).href,
  sameAs: socials.filter((s) => s.label === "GitHub").map((s) => s.url),
});

export const websiteNode = ({ site }: SchemaContext): Node => ({
  "@type": "WebSite",
  "@id": ids(site).website,
  url: new URL("/", site).href,
  name: SITE_NAME,
  inLanguage: "en",
  publisher: { "@id": ids(site).person },
});

const repoNode = (slug: string, name: string, language: string, description: string, site: URL): Node => ({
  "@type": "SoftwareSourceCode",
  name,
  description,
  codeRepository: `https://github.com/${slug}`,
  programmingLanguage: language,
  contributor: { "@id": ids(site).person },
});

export const homeGraph = (ctx: SchemaContext, title: string, modified: string) => {
  const { site } = ctx;
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(ctx),
      personNode(ctx),
      {
        "@type": "ProfilePage",
        "@id": new URL("/#page", site).href,
        url: new URL("/", site).href,
        name: title,
        isPartOf: { "@id": ids(site).website },
        mainEntity: { "@id": ids(site).person },
        about: { "@id": ids(site).person },
        dateModified: modified,
      },
      {
        "@type": "ItemList",
        "@id": new URL("/#contributions", site).href,
        name: "Upstream repositories with merged pull requests",
        numberOfItems: repoGroups.length,
        itemListElement: repoGroups.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: repoNode(g.slug, g.name, g.language, g.description, site),
        })),
      },
      {
        "@type": "ItemList",
        "@id": new URL("/#projects", site).href,
        name: "Projects",
        numberOfItems: projects.length,
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: {
            "@type": "SoftwareSourceCode",
            name: p.name,
            description: p.summary,
            codeRepository: p.repoUrl,
            ...(p.liveUrl ? { url: p.liveUrl } : {}),
            author: { "@id": ids(site).person },
          },
        })),
      },
    ],
  };
};

export const contributionsGraph = (ctx: SchemaContext, title: string, description: string, path: string) => {
  const { site } = ctx;
  const pageUrl = new URL(path, site).href;
  return {
    "@context": "https://schema.org",
    "@graph": [
      websiteNode(ctx),
      personRefNode(ctx),
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#page`,
        url: pageUrl,
        name: title,
        description,
        isPartOf: { "@id": ids(site).website },
        about: { "@id": ids(site).person },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: new URL("/", site).href },
            { "@type": "ListItem", position: 2, name: "Open source contributions", item: pageUrl },
          ],
        },
        mainEntity: {
          "@type": "ItemList",
          name: "Merged pull requests",
          numberOfItems: sortedContributions.length,
          itemListOrder: "https://schema.org/ItemListOrderDescending",
          itemListElement: sortedContributions.map((c, i) => {
            const group = repoGroups.find((g) => g.slug === c.repo)!;
            return {
              "@type": "ListItem",
              position: i + 1,
              item: {
                "@type": "CreativeWork",
                "@id": `${pageUrl}#${contributionId(c)}`,
                name: c.title,
                url: c.url,
                datePublished: c.mergedAt,
                author: { "@id": ids(site).person },
                isPartOf: repoNode(group.slug, group.name, group.language, group.description, site),
              },
            };
          }),
        },
      },
    ],
  };
};
