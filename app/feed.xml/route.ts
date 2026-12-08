import { profile, siteUrl } from "@/content/site";
import { getAllPostsMeta } from "@/lib/blog";

export const dynamic = "force-static";

function escape(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function GET() {
  const posts = getAllPostsMeta();
  const updated = posts[0] ? `${posts[0].date}T00:00:00Z` : new Date().toISOString();

  const entries = posts
    .map((post) => {
      const url = post.externalUrl ?? `${siteUrl}/blog/${post.slug}`;
      return `  <entry>
    <title>${escape(post.title)}</title>
    <link href="${escape(url)}"/>
    <id>${escape(url)}</id>
    <updated>${post.date}T00:00:00Z</updated>
    <summary>${escape(post.description)}</summary>
  </entry>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escape(profile.name)}: Writing</title>
  <link href="${siteUrl}/blog"/>
  <link rel="self" href="${siteUrl}/feed.xml"/>
  <id>${siteUrl}/</id>
  <updated>${updated}</updated>
  <author><name>${escape(profile.name)}</name></author>
${entries}
</feed>
`;

  return new Response(xml, { headers: { "Content-Type": "application/atom+xml; charset=utf-8" } });
}
