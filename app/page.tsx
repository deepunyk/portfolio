import Image from "next/image";
import Link from "next/link";

import { featuredPosts, nav, profile } from "@/content/site";
import { getAllPostsMeta } from "@/lib/blog";
import { getWorkEntries } from "@/lib/work";

function shortDate(date: string) {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function PostLink({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <Link href={`/blog/${slug}`} className="prose-link">
      {children}
    </Link>
  );
}

export default function Home() {
  const posts = getAllPostsMeta();
  const latestPosts = posts.filter((post) => featuredPosts.includes(post.slug));
  const work = getWorkEntries();

  return (
    <main className="mx-auto w-full max-w-[640px] flex-1 px-5 pt-16 pb-20 md:pt-24">
      <header className="flex items-center gap-4">
        <Image
          src="/deepak-nayak.png"
          alt="Deepak Nayak"
          width={112}
          height={112}
          priority
          className="h-14 w-14 rounded-full object-cover"
        />
        <div>
          <h1 className="text-2xl leading-tight">{profile.name}</h1>
          <p className="text-sm text-[var(--muted)]">
            {profile.role}, {profile.location}
          </p>
        </div>
      </header>

      <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--muted)]">
        {nav.map((item) => (
          <Link key={item.href} href={item.href} className="hover:text-[var(--accent)]">
            {item.label}
          </Link>
        ))}
      </nav>

      <section className="mt-10 space-y-5 text-[16px] leading-[1.75]">
        <p>
          I build ClearFeed, a support desk that lives where people already talk. A customer asks
          something in a shared Slack channel, a Teams chat, WhatsApp, Discord, Telegram, email or a
          web widget, and on our side it becomes a ticket with an owner, an SLA, a reply that lands
          back in the same place, and a twin in Zendesk, Jira or Salesforce that stays in sync both
          ways. More and more often an AI agent answers it before a person sees it.
        </p>
        <p>
          We sell against support platforms many times our size, including some of the helpdesks we
          sync with, and we keep taking customers from them with a fraction of their headcount. That
          only works if we ship faster than they do and get the awkward details right, like a
          shared channel with two companies in it, where a bigger product&apos;s integration tends
          to give up.
        </p>
        <p>
          Underneath, that means a backend which assumes every platform it talks to will
          eventually lie to it. I&apos;ve chased a{" "}
          <PostLink slug="slack-connect-the-one-event-problem">
            Slack event that arrived once for two companies
          </PostLink>
          , a <PostLink slug="the-sqs-long-poll-that-never-came-back">long poll that never came back</PostLink>
          , and a{" "}
          <PostLink slug="claiming-scheduled-work-atomically-so-concurrent-runs-do-not-duplicate">
            scheduler that fired the same job twice
          </PostLink>
          . Most of what I know came from nights like those, and I write some of it up{" "}
          <Link href="/blog" className="prose-link">here</Link>.
        </p>
        <p>
          I joined in 2021 as the only engineer and wrote the first version of that backend myself.
          We never rewrote it; it grew. It now takes in over 10 million events a day at 99.99%
          uptime, and I&apos;ve{" "}
          <Link href="/work/leading-the-team" className="prose-link">
            led the team
          </Link>{" "}
          working on it, now 15+ engineers, since 2024.
        </p>
        <p>
          Day to day I work on whatever is most on fire or most unclear, from AI agents to slow
          queries to build tooling, and review the designs that are hard to undo. The current list
          is on my{" "}
          <Link href="/now" className="prose-link">
            now page
          </Link>
          , and how I go about it is on{" "}
          <Link href="/how-i-work" className="prose-link">
            how I work
          </Link>
          .
        </p>
      </section>

      {work.length > 0 ? (
        <section className="mt-16">
          <h2 className="text-xl">Selected work</h2>
          <ul className="mt-4">
            {work.map((entry) => (
              <li key={entry.slug}>
                <Link
                  href={`/work/${entry.slug}`}
                  className="group block border-t border-[var(--border)] py-3"
                >
                  <span className="text-[15px] leading-snug group-hover:text-[var(--accent)]">
                    {entry.data.title}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-[var(--muted)]">
                    {entry.data.summary}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-16">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl">Writing</h2>
          <Link href="/blog" className="text-sm text-[var(--muted)] hover:text-[var(--accent)]">
            All {posts.length} posts →
          </Link>
        </div>
        <ul className="mt-4">
          {latestPosts.map((post) => {
            const className = "group flex gap-4 border-t border-[var(--border)] py-3 sm:gap-6";
            const body = (
              <>
                <span className="w-[4.5rem] shrink-0 pt-0.5 font-mono text-xs text-[var(--faint)]">
                  {shortDate(post.date)}
                </span>
                <span className="text-[15px] leading-snug group-hover:text-[var(--accent)]">
                  {post.title}
                  {post.externalUrl && post.source ? (
                    <span className="text-[var(--faint)]"> · {post.source} ↗</span>
                  ) : null}
                </span>
              </>
            );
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

      <section className="mt-16">
        <h2 className="text-xl">On the side</h2>
        <p className="mt-4 text-[15px] leading-[1.75] text-[var(--muted)]">
          <a href="https://github.com/deepunyk/afterthought" target="_blank" rel="noopener noreferrer" className="prose-link">
            Afterthought
          </a>{" "}
          started in October 2025 because my screenshot folder had become a place
          things went to die. It&apos;s a Rust and Tauri desktop app that watches the folder, reads
          each capture with a vision model, and turns the ones that matter into a task with a
          reminder, plus semantic search over everything else.{" "}
          <PostLink slug="afterthought-screenshots-that-remember">How it works</PostLink>, or{" "}
          <a href="https://github.com/deepunyk/afterthought/releases/latest" target="_blank" rel="noopener noreferrer" className="prose-link">
            download it
          </a>
          .
        </p>
        <p className="mt-4 text-[15px] leading-[1.75] text-[var(--muted)]">
          <a href="https://deepunyk.github.io/runway/" target="_blank" rel="noopener noreferrer" className="prose-link">
            Runway
          </a>{" "}
          is a startup strategy game, and the place where my love of games meets my love of
          building companies. You take one founder from a bedroom to an IPO, and bots play it
          hundreds of times to keep the balance honest.{" "}
          <PostLink slug="runway-a-startup-game">How it came together</PostLink>.
        </p>
        <p className="mt-4 text-[15px] leading-[1.75] text-[var(--muted)]">
          <a href="https://deepunyk.github.io/pileup/" target="_blank" rel="noopener noreferrer" className="prose-link">
            Pileup
          </a>{" "}
          simulates a support team in the browser, to show why a queue that is 85% busy feels fine
          and one that is 95% busy does not.{" "}
          <PostLink slug="pileup-support-queues">What the numbers show</PostLink>.{" "}
          <a href="https://deepunyk.github.io/retrylab/" target="_blank" rel="noopener noreferrer" className="prose-link">
            Retrylab
          </a>{" "}
          does the same for clients retrying against a struggling API, and shows why jitter alone
          doesn&apos;t bring it back after an outage.{" "}
          <PostLink slug="retrylab-retry-storms">The results</PostLink>.
        </p>
        <p className="mt-4 text-[15px] leading-[1.75] text-[var(--muted)]">
          <a href="https://deepunyk.github.io/deload/" target="_blank" rel="noopener noreferrer" className="prose-link">
            Deload
          </a>{" "}
          is for people who lift and have jobs that sometimes eat a week. It uses the
          fitness-fatigue model to show what a missed week costs and how long it takes to win back,
          and it can fit that model to your own Strong or Hevy log.{" "}
          <PostLink slug="deload-what-a-missed-week-costs">What the model shows</PostLink>.
        </p>
        <p className="mt-4 text-[15px] leading-[1.75] text-[var(--muted)]">
          The rest are smaller and mostly came out of work.{" "}
          <a href="https://github.com/deepunyk/slack-sim" target="_blank" rel="noopener noreferrer" className="prose-link">
            slack-sim
          </a>{" "}
          fires signed Slack events at a local app, so a bot can be tested without a workspace or a
          tunnel.{" "}
          <a href="https://github.com/deepunyk/async-context-store" target="_blank" rel="noopener noreferrer" className="prose-link">
            async-context-store
          </a>{" "}
          is typed, isolated async context for Node.js, the problem behind my post on{" "}
          <PostLink slug="business-context-logging-with-async-hooks">business-context logging</PostLink>.
          I&apos;ve also had small fixes merged into Slack&apos;s{" "}
          <a href="https://github.com/slackapi/node-slack-sdk/pull/2693" target="_blank" rel="noopener noreferrer" className="prose-link">
            Node SDK
          </a>{" "}
          and{" "}
          <a href="https://github.com/slackapi/slack-github-action/pull/666" target="_blank" rel="noopener noreferrer" className="prose-link">
            GitHub Action
          </a>, and into{" "}
          <a href="https://github.com/phasespace-labs/palinode/pull/94" target="_blank" rel="noopener noreferrer" className="prose-link">
            palinode
          </a> and{" "}
          <a href="https://github.com/bogdancolceriu/ansible-rehearse/pull/8" target="_blank" rel="noopener noreferrer" className="prose-link">
            ansible-rehearse
          </a>.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="text-xl">Before ClearFeed</h2>
        <p className="mt-4 text-[15px] leading-[1.75] text-[var(--muted)]">
          I spent my college years at VTU building whatever people would let me: a string of small
          Flutter apps for my college, a local temple and anyone else who asked, a few hardware
          hacks, and some contracts that went further. Two of those stand out. At 3D Usher I built an
          instant-quoting engine that priced 3D parts from their actual geometry, holes and grooves
          included. It{" "}
          <a href="https://www.businesswire.com/news/home/20210722005519/en/3D-Usher-launches-an-online-instant-quoting-tool-for-Injection-Molding-3D-Printing-and-Vacuum-Casting" target="_blank" rel="noopener noreferrer" className="prose-link">
            launched publicly in July 2021
          </a>
          , and Zetwerk later cited it as a key reason for acqui-hiring the company. I{" "}
          <PostLink slug="using-threejs-for-instant-quoting-at-3d-usher">wrote about how it works</PostLink>.
          At JaanSay I was one of two engineers on a hyperlocal community app in Flutter and Node.js
          that got to 10,000 users and 300 local businesses on a small DigitalOcean budget. Before
          either, an internship had me getting a Flutter app to talk to a Unity story engine for a
          children&apos;s reading app.
        </p>
      </section>

      <footer className="mt-16 border-t border-[var(--border)] pt-6 text-sm text-[var(--muted)]">
        <p>
          The best way to reach me is email:{" "}
          <a href={`mailto:${profile.email}`} className="prose-link">
            {profile.email}
          </a>
        </p>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {[...profile.links, { label: "RSS", url: "/feed.xml" }].map((link) => (
            <a
              key={link.url}
              href={link.url}
              title={link.title}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[var(--accent)]"
            >
              {link.label}
            </a>
          ))}
        </p>
      </footer>
    </main>
  );
}
