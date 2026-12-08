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
  "moving-from-eslint-to-oxlint",
  "building-on-top-of-microsoft-teams",
  "scoping-ai-agent-tools-to-the-person-asking",
  "making-cloudwatch-logs-actually-queryable",
];
