import type { Metadata } from "next";
import Link from "next/link";

import { formatPostDate, getAllPostsMeta, groupByTopic } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Writing",
  description: "Write-ups of production bugs, integration quirks, and tooling changes from my own work.",
  alternates: { canonical: "/blog" },
  openGraph: {
    url: "/blog",
    title: "Writing | Deepak Nayak",
    description: "Write-ups of production bugs, integration quirks, and tooling changes from my own work.",
  },
};

export default function BlogPage() {
  const groups = groupByTopic(getAllPostsMeta());

  return (
    <main className="mx-auto w-full max-w-[640px] flex-1 px-5 pt-16 pb-20 md:pt-24">
      <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">
        ← Deepak Nayak
      </Link>
      <h1 className="mt-8 text-3xl">Writing</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
        Write-ups of production bugs, integration quirks, and tooling changes from my own work,
        mostly at ClearFeed.
      </p>

      <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--muted)]">
        {groups.map((group) => (
          <a key={group.id} href={`#${group.id}`} className="hover:text-[var(--accent)]">
            {group.title} <span className="text-[var(--faint)]">{group.posts.length}</span>
          </a>
        ))}
      </nav>

      {groups.map((group) => (
        <section key={group.id} id={group.id} className="mt-12 scroll-mt-8">
          <h2 className="text-xl">{group.title}</h2>
          <ul className="mt-3">
        {group.posts.map((post) => {
          const meta = post.externalUrl
            ? `${formatPostDate(post.date)}${post.source ? ` · ${post.source} ↗` : ""}`
            : `${formatPostDate(post.date)}${post.readingMinutes ? ` · ${post.readingMinutes} min` : ""}`;
          const body = (
            <>
              <p className="font-mono text-xs text-[var(--faint)]">{meta}</p>
              <h3 className="mt-1.5 font-sans text-[17px] leading-snug font-medium tracking-normal group-hover:text-[var(--accent)]">
                {post.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">{post.description}</p>
            </>
          );
          const className = "group block border-t border-[var(--border)] py-5";
          return (
            <li key={post.slug}>
              {post.externalUrl ? (
                <a href={post.externalUrl} target="_blank" rel="noopener noreferrer" className={className}>
                  {body}
                </a>
              ) : (
                <Link href={`/blog/${post.slug}`} className={className}>
                  {body}
                </Link>
              )}
            </li>
          );
        })}
          </ul>
        </section>
      ))}
      <p className="mt-12 text-sm text-[var(--muted)]">
        Also as an{" "}
        <a href="/feed.xml" className="prose-link">
          RSS feed
        </a>
        , and shorter things in{" "}
        <Link href="/notes" className="prose-link">
          notes
        </Link>
        .
      </p>
    </main>
  );
}
