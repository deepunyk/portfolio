import type { Metadata } from "next";

import { profile } from "@/content/site";

// Open Graph and Twitter metadata for a page that is not the home page or a post.
// Setting openGraph on a page replaces the root one, so the site name and
// shared image have to be repeated here or link previews lose their picture.
export function pageSocial(url: string, title: string, description: string): Pick<Metadata, "openGraph" | "twitter"> {
  const fullTitle = `${title} | ${profile.name}`;
  return {
    openGraph: {
      type: "website",
      url,
      siteName: profile.name,
      locale: "en_US",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: ["/opengraph-image"] },
  };
}
