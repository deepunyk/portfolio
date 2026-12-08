import type { Metadata } from "next";

import Link from "next/link";
import { notFound } from "next/navigation";

import { Markdown } from "@/components/markdown";
import { formatPostDate, getAllPostsMeta, getPostBySlug, getRelatedPosts } from "@/lib/blog";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllPostsMeta()
    .filter((post) => !post.externalUrl)
    .map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: "Post Not Found",
    };
  }

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      url: `/blog/${slug}`,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      authors: ["Deepak Nayak"],
      tags: post.tags,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const related = getRelatedPosts(slug);

  return (
    <main className="mx-auto w-full max-w-[640px] flex-1 px-5 pt-16 pb-20 md:pt-24">
      <Link href="/blog" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">
        ← Writing
      </Link>

      <article className="mt-8">
        <header className="border-b border-[var(--border)] pb-8">
          <p className="font-mono text-xs text-[var(--faint)]">
            {formatPostDate(post.date)} · {post.readingMinutes} min read
          </p>
          <h1 className="mt-3 text-3xl leading-tight md:text-4xl">{post.title}</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--muted)]">{post.description}</p>
        </header>

        <div className="pt-2">
          <Markdown>{post.content}</Markdown>
        </div>
      </article>

      {related.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-xl">Related</h2>
          <ul className="mt-4">
            {related.map((item) => (
              <li key={item.slug}>
                {item.externalUrl ? (
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group block border-t border-[var(--border)] py-3 text-[15px] leading-snug hover:text-[var(--accent)]"
                  >
                    {item.title} <span className="text-[var(--faint)]">↗</span>
                  </a>
                ) : (
                  <Link
                    href={`/blog/${item.slug}`}
                    className="group block border-t border-[var(--border)] py-3 text-[15px] leading-snug hover:text-[var(--accent)]"
                  >
                    {item.title}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <footer className="mt-16 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
        <Link href="/" className="hover:text-[var(--accent)]">
          Deepak Nayak
        </Link>{" "}
        · lead engineer in Bengaluru ·{" "}
        <a href="/feed.xml" className="hover:text-[var(--accent)]">
          RSS
        </a>
      </footer>
    </main>
  );
}
