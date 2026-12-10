---
title: "Leading the team"
summary: "How I hire, onboard and run releases for ClearFeed's engineering team, and what changed after the outage that was ours."
role: "Engineering lead"
period: "2024 – now"
order: 4
published: true
---

I was ClearFeed's only engineer for a while, and I've led the engineering team since 2024. It is 15+ engineers today. Most of the job is the same as it was with one engineer: keep the product working and keep shipping. The difference is that I now do it through how we hire, how people learn the system, and how code gets to production.

## Hiring

I've interviewed since 2022 and wrote most of the questions we use. None of them depend on a framework, so candidates spend their time thinking rather than searching.

- **Extend a codebase.** The candidate gets a working application and builds a small feature on top of it. It shows whether they can find their way around code they didn't write, which is most of the job.
- **Debug a broken app.** A repository full of bugs: a missing config load, a case-sensitive cache, a crash in error handling, a header that isn't forwarded and a slow memory leak.
- **Build a load balancer.** A smaller question for interns and junior engineers.

The current loop has three steps. First, the candidate reads a product configuration document and answers the same eight questions as everyone else. Fixed questions make candidates comparable, and the first four already tell us whether someone can understand a system from its documentation. Then a paid work trial on a real task, with a channel of their own and PR reviews from me. Finally a demo, where they show what they built and the panel questions it.

New engineers shadow interviews and write feedback before they run their own, so the bar doesn't depend on who happens to be interviewing that day. People who join straight from college start with an internship of two to three months before converting.

## Onboarding

New engineers learn the product before they get the code. I ask them to use it thoroughly first, and give them access to the codebase once they know it well.

I also wrote an onboarding cheatsheet that covers how we plan, build, review and ship. A few of its rules:

- Keep PRs small. A small PR should usually reach main within a day.
- Respond to review comments within a few hours, and get on a 30-minute call when a thread goes back and forth.
- Test the flows you changed end to end. Unit tests alone aren't enough.
- If you've been stuck for a couple of hours, ask. Don't stay blocked on your own.
- AI help is welcome, but you review its output. Low-quality AI-generated work isn't acceptable.

## Releases

We release every Wednesday. The branch freezes on Tuesday afternoon, manual testing on staging finishes by the end of Tuesday, and Wednesday belongs to the on-call engineers doing the release. Wednesdays also go to clearing bugs, so the rest of the sprint stays focused on features.

That process grew in steps. In 2024 I reworked on-call and the release process together, made QA own major releases, and set a rule that nothing merges into a release after the cut without QA's approval. Production deploys moved into Slack, with the same flow as staging. UI automation runs at every branch freeze, and the on-call engineer owns the bugs it finds.

## The outage that was ours

In June 2025 a hotfix stopped every message with an attachment from becoming a ticket, for every customer. The change was meant to stop announcement messages from being processed twice, but one check sat outside the branch it belonged to. It had gone out as a hotfix, so it skipped the regression suite.

I found the pattern by asking what the missed messages had in common: they all had attachments. We reverted within minutes of finding it. I set up the incident channel, pulled the list of affected conversations and started the root-cause document that evening.

The fix that mattered was in the process, not the code. Hotfixes are now only for small, critical fixes. Anything large or touching a core feature waits for a release, and every hotfix needs an approved thread first. After every release and every hotfix, someone runs smoke tests in production on login, message processing and ticket creation. A customer report that tickets aren't being created is treated as P0. There was also no test that processed a message with an attachment.

## Coding agents

In 2026 I started standardising how the team uses coding agents, because everyone had found their own way. I ran an anonymous survey of how people actually worked, and found small and medium tasks still had a lot of manual steps. So I published a default workflow: clarify the requirements, let the agent open a draft PR, review it and have the agent fix what you find, test it by hand, then mark it ready. I showed it end to end on a real feature PR, including a script that lets the agent fake Slack events for its own testing. The details are in [From issue to draft PR with agents](/blog/from-issue-to-draft-pr-with-agents).

## Teaching in the open

Much of the teaching happens in public threads. When there's a good problem to debug, like a slow cron with a bad query plan, I walk through it in the team channel instead of fixing it quietly. When a long piece of work lands, such as the [database fixes](/blog/three-months-of-database-fixes) almost everyone contributed to, I list what each fix did so people can see the whole picture.

Every two weeks there's an all-hands where engineers demo what they've built.
