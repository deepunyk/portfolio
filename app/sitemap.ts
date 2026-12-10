import type { MetadataRoute } from "next";

import { siteUrl } from "@/content/site";
import { getAllPostsMeta } from "@/lib/blog";
import { getEntry } from "@/lib/content";
import { getWorkEntries } from "@/lib/work";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? siteUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
    },
    ...["/blog", "/notes", ...["now", "projects", "uses", "cv", "how-i-work"].filter((slug) => getEntry("pages", slug)).map((slug) => `/${slug}`)].map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date(),
    })),
    ...getWorkEntries().map((entry) => ({
      url: `${baseUrl}/work/${entry.slug}`,
      lastModified: new Date(),
    })),
  ];

  const postRoutes: MetadataRoute.Sitemap = getAllPostsMeta()
    .filter((post) => !post.externalUrl)
    .map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
  }));

  return [...staticRoutes, ...postRoutes];
}
