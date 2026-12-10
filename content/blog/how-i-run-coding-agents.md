---
title: "How I Run Coding Agents"
description: "Two machines, a phone, and an assistant called Chai that turns every request into its own agent thread. The first version polled everything; the one I use now waits until I ask."
date: "2026-12-08"
tags: ["agentic-development", "developer-tools", "claude-code"]
published: true
---

For most of this year I merged somewhere between 2 and 21 pull requests a month at work. In the last four weeks I merged 84. Most of them were written by agents, and almost all of that came from a set of scripts and skills I've been rewriting nearly every day for weeks.

This is what that setup looks like now, including the first version, which was wrong in a way I suspect is common.

## Two machines

I sit at a desktop running Omarchy Linux. None of the agents run there. They run on a second machine under the desk, which I call predator, an Ubuntu box with enough RAM to hold a dozen Postgres databases and a few Chrome instances at once. Everything talks over Tailscale, so I can reach the same agents from my phone.

The agents are Claude Code and Codex sessions, and I talk to them through T3 Code, which gives each session a thread in a desktop app or on my phone. On predator, repositories live under `~/Code`. The global instructions both tools read grew out of the ones I wrote about [earlier this year](/blog/one-source-of-truth-global-instructions-for-coding-agents), back when they lived on a Windows machine.

That split mattered more than I expected. A session on predator keeps running when I close my laptop, and a session I start from my phone is the same one I pick up at my desk.

## The first week

The first thing I built was `agent-task`. You give it an issue and it creates a slot: a git worktree on its own branch, its own database, cache and ports. Then it starts an agent in that slot with a skill that takes the issue all the way to a draft PR. That one deserves its own post, so I wrote [one](/blog/from-issue-to-draft-pr-with-agents).

Two days later I started on an assistant. It was called Peeker for exactly one day and then Chai, which is also what my dictation software turns into "beaker" about half the time.

The first Chai was ambitious. It had pollers for GitHub and chat, a classifier that read every chat message mentioning me and decided whether it was an ask, a commitment or noise, a to-do ledger fed by that classifier, reminders, a morning brief sent as a DM, a nightly job that tried to learn from my corrections, and systemd timers to run all of it. By the end of that week it also had a PR digest at 10:00 and 15:00, a "review accelerator" that pre-read PRs waiting on me, and a prework agent that drafted replies to asks before I'd seen them, capped at eight a day.

It worked, technically. The trouble was that I spent the week tuning it. The classifier called things commitments that weren't, so I added a rule that a commitment needs a concrete promise to a person. Asks lingered, so asks with no activity for seven days started closing themselves. The DMs got noisy, so I cut them down to the brief, the digest and reminders. Every fix was reasonable, and every fix was another rule about what a background process should do while I wasn't looking.

A week in, I moved everything onto T3 Code and deleted all of it. The commit removed 3,162 lines. Pollers, timers, classifier, prework, the accelerator, reminders, DMs. The README now has a line in bold near the top: nothing runs in the background.

## What Chai does now

Chai is one long-running thread on Sonnet with manual permissions, so anything it does that touches another person prompts me first. When I ask "what's on me", it looks things up right then: PRs waiting on my review, my open PRs and their checks, mentions since I last asked, my issues for the current cycle. It's slower than reading a precomputed list, and I don't miss the list.

The more useful half is that Chai doesn't do work. Every request, even a small one, becomes a job, and a job is its own T3 thread. "Find out why this CI run failed" is a job. "Review this PR" is a job. "Build this issue" is a job that starts an agent-task slot. Chai's own thread stays short enough that I can scroll it on my phone.

The kind of job picks the model, in code rather than in a prompt:

- lookups, pointed edits and internal automation run on Sonnet
- builds and reviews run on Opus at medium effort
- anything marked critical runs at high effort and also gets an independent review from Codex

Going above the default needs an `--approved` flag, which prompts me. It used to be a line in the prompt, and a line in a prompt is a suggestion.

There is one push left in the whole system. When a job finishes it writes a structured result, and that wakes Chai's thread, which relays it to me in a few lines and marks it seen. I've reworked that handoff several times. Jobs used to close their own threads, which meant I lost the thread I wanted to reply in. Then a job that re-ran its last step to fix its report would wake Chai twice. Small things, and each one took a commit.

So far Chai has started 204 jobs. Fifty were plain tasks, 49 research, 41 builds, 20 lookups and 19 PR reviews; the rest are a mix of audits, edits and drafts. Twenty-four of the builds were agent-task slots.

## Corrections become rules

When I correct Chai or a job, the correction becomes a one-line rule in a file, tagged by who it applies to: Chai itself, jobs, slots, QA runs, or everyone. A session-start hook prints the rules that apply to that session. "Reports and docs: readable in 30 to 60 seconds, just the answer" is one. "On a disk-quota error, clear Claude Code temp files older than a day, then retry" is another.

The file grew fast and the rules started to overlap and contradict each other. Eventually I capped it at 15. Adding one warns about overlaps, and a rule that has been turned into a hook or a check in code graduates out of the file. Fifteen is arbitrary, but it's small enough that I still read the whole file.

The same file-based loop exists for agent-task: when I say `feedback: …` in a slot, it lands in a notes file, the agent adds its own friction notes there too, and every few days I ask an agent to turn the pile into changes to the skill. There are 59 of those notes so far.

## What 84 PRs means

I don't want to oversell the number. A lot of those PRs are small: better input validation, a missing index, a stale doc. That kind of work used to sit in the backlog because it was never worth an afternoon. Now it's worth a sentence to Chai. A big chunk of the rest was one larger feature split into a stack of PRs, run by a "program lead" thread that planned the work and started one slot per PR.

The months before also weren't normal. June and July were 21 and 13 PRs; August to October were in single digits for reasons that have more to do with what I was doing than how fast I could type. So I can't tell you the speedup is four times, or ten. I can tell you that my review time is now the constraint, and the agents are mostly waiting on me.

That is also the part I haven't solved. I still read every diff before it goes to someone else, and marking a PR ready for review is still my call; a hook makes sure of it. Some days the queue of drafts waiting on me is longer than the queue of issues waiting on agents, and I haven't decided yet whether the fix is better gates before the PR or trusting the gates I have.
