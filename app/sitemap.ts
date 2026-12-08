import type { MetadataRoute } from "next";

import { siteUrl } from "@/content/site";
import { getAllPostsMeta } from "@/lib/blog";

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? siteUrl;

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
    },
  ];

  const postRoutes: MetadataRoute.Sitemap = getAllPostsMeta()
    .filter((post) => !post.externalUrl)
    .map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
  }));

  return [...staticRoutes, ...postRoutes];
}
