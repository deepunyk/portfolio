import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Markdown } from "@/components/markdown";
import { getWork, getWorkEntries } from "@/lib/work";
import { pageSocial } from "@/lib/seo";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getWorkEntries().map((entry) => ({ slug: entry.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = getWork(slug);
  if (!entry) {
    return { title: "Not Found" };
  }
  return {
    title: entry.data.title,
    description: entry.data.summary,
    alternates: { canonical: `/work/${slug}` },
    ...pageSocial(`/work/${slug}`, entry.data.title, entry.data.summary),
  };
}

export default async function WorkPage({ params }: PageProps) {
  const { slug } = await params;
  const entry = getWork(slug);
  if (!entry) {
    notFound();
  }
  return (
    <main className="mx-auto w-full max-w-[640px] flex-1 px-5 pt-16 pb-20 md:pt-24">
      <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">
        ← Deepak Nayak
      </Link>
      <article className="mt-8">
        <header className="border-b border-[var(--border)] pb-8">
          <p className="font-mono text-xs text-[var(--faint)]">
            {entry.data.role} · ClearFeed · {entry.data.period}
          </p>
          <h1 className="mt-3 text-3xl leading-tight md:text-4xl">{entry.data.title}</h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--muted)]">{entry.data.summary}</p>
        </header>
        <div className="pt-2">
          <Markdown>{entry.content}</Markdown>
        </div>
      </article>
    </main>
  );
}
