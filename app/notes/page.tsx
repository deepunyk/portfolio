import type { Metadata } from "next";
import Link from "next/link";

import { Markdown } from "@/components/markdown";
import { formatPostDate } from "@/lib/blog";
import { getEntries } from "@/lib/content";
import { pageSocial } from "@/lib/seo";

const description = "Short notes on things I learned at work, too small for a post.";

export const metadata: Metadata = {
  title: "Notes",
  description,
  alternates: { canonical: "/notes" },
  ...pageSocial("/notes", "Notes", description),
};

type NoteData = { title: string; date: string };

export default function NotesPage() {
  const notes = getEntries<NoteData>("notes").sort(
    (a, b) => +new Date(b.data.date) - +new Date(a.data.date),
  );

  return (
    <main className="mx-auto w-full max-w-[640px] flex-1 px-5 pt-16 pb-20 md:pt-24">
      <Link href="/" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">
        ← Deepak Nayak
      </Link>
      <h1 className="mt-8 text-3xl">Notes</h1>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">{description}</p>

      <div className="mt-6">
        {notes.map((note) => (
          <section key={note.slug} id={note.slug} className="scroll-mt-8 border-t border-[var(--border)] pt-6 pb-4">
            <p className="font-mono text-xs text-[var(--faint)]">
              <a href={`#${note.slug}`} className="hover:text-[var(--accent)]">
                {formatPostDate(note.data.date)}
              </a>
            </p>
            <h2 className="mt-2 text-xl">{note.data.title}</h2>
            <Markdown>{note.content}</Markdown>
          </section>
        ))}
      </div>
    </main>
  );
}
