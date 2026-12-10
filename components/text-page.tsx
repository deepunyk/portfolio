import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Markdown } from "@/components/markdown";
import { getEntry } from "@/lib/content";
import { pageSocial } from "@/lib/seo";

type PageData = { title: string; description: string; updated?: string };

export function textPageMetadata(slug: string): Metadata {
  const page = getEntry<PageData>("pages", slug);
  if (!page) {
    return {};
  }
  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: `/${slug}` },
    ...pageSocial(`/${slug}`, page.data.title, page.data.description),
  };
}

// A plain single-column page rendered from content/pages/<slug>.md.
export function TextPage({ slug }: { slug: string }) {
  const page = getEntry<PageData>("pages", slug);
  if (!page) {
    notFound();
  }
  return (
    <main className="mx-auto w-full max-w-[640px] flex-1 px-5 pt-16 pb-20 md:pt-24">
      <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">
        ← Deepak Nayak
      </Link>
      <article className="mt-8">
        <h1 className="text-3xl leading-tight md:text-4xl">{page.data.title}</h1>
        {page.data.updated ? (
          <p className="mt-3 font-mono text-xs text-[var(--faint)]">Updated {page.data.updated}</p>
        ) : null}
        <div className="pt-2">
          <Markdown>{page.content}</Markdown>
        </div>
      </article>
    </main>
  );
}
