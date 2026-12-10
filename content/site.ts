export const siteUrl = "https://www.deepaknayak.online";

export const profile = {
  name: "Deepak Nayak",
  role: "Lead Engineer at ClearFeed",
  location: "Bengaluru, India",
  email: "deepaknayak.work@gmail.com",
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/deepak-nayak-in" },
    { label: "GitHub", url: "https://github.com/deepunyk" },
  ] as { label: string; url: string; title?: string }[],
};

// Posts shown on the home page, picked to cover the range of the work rather than the
// most recent few. The full list is on /blog.
export const featuredPosts = [
  "three-months-of-database-fixes",
  "how-i-run-coding-agents",
  "from-issue-to-draft-pr-with-agents",
  "one-noisy-conversation-and-a-fifo-queue",
  "building-on-top-of-microsoft-teams",
  "scoping-ai-agent-tools-to-the-person-asking",
  "sixty-days-of-out-of-memory-crashes",
];

// Topics for the writing page and for "related posts". A post not listed here lands in the
// last topic.
export const topics = [
  {
    id: "integrations",
    title: "Integrations",
    slugs: [
      "slack-connect-the-one-event-problem",
      "building-on-top-of-microsoft-teams",
      "teams-shared-channels-bot-message-behavior",
      "when-the-bug-is-in-slack",
      "slack-rate-limits-and-user-ids",
      "collapsing-a-burst-of-slack-messages",
      "slack-developer-sandboxes",
    ],
  },
  {
    id: "reliability",
    title: "Backend, databases and reliability",
    slugs: [
      "three-months-of-database-fixes",
      "claiming-scheduled-work-atomically-so-concurrent-runs-do-not-duplicate",
      "making-cron-jobs-boring-in-distributed-systems",
      "how-i-roll-out-risky-crons-in-production",
      "webhooks-will-lose-events",
      "the-sqs-long-poll-that-never-came-back",
      "finding-postgres-deadlocks-in-a-node-app",
      "the-memory-leak-in-our-logging-context",
      "one-noisy-conversation-and-a-fifo-queue",
      "sixty-days-of-out-of-memory-crashes",
      "making-cloudwatch-logs-actually-queryable",
      "making-sentry-alerts-better-for-http-exceptions",
      "business-context-logging-with-async-hooks",
      "making-production-deployments-easier-through-slack",
    ],
  },
  {
    id: "agents",
    title: "AI agents and developer tooling",
    slugs: [
      "how-i-run-coding-agents",
      "letting-agents-qa-and-ship-hotfixes",
      "from-issue-to-draft-pr-with-agents",
      "moving-from-eslint-to-oxlint",
      "rethinking-typescript-checks-for-agentic-development",
      "one-source-of-truth-global-instructions-for-coding-agents",
      "scoping-ai-agent-tools-to-the-person-asking",
      "rules-around-an-ml-classifier",
    ],
  },
  {
    id: "side",
    title: "Side projects and earlier work",
    slugs: ["runway-a-startup-game", "pileup-support-queues", "retrylab-retry-storms", "deload-what-a-missed-week-costs", "afterthought-screenshots-that-remember", "using-threejs-for-instant-quoting-at-3d-usher"],
  },
];

export const nav = [
  { label: "Writing", href: "/blog" },
  { label: "Notes", href: "/notes" },
  { label: "Projects", href: "/projects" },
  { label: "Now", href: "/now" },
  { label: "Uses", href: "/uses" },
  { label: "CV", href: "/cv" },
];
