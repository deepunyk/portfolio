---
title: "Letting Agents QA and Ship Hotfixes"
description: "A QA agent that checks what's actually deployed before it tests anything, a hotfix agent that does everything except deploy, and the hook that says no."
date: "2026-12-03"
tags: ["agentic-development", "testing", "developer-tools"]
published: true
---

An issue isn't finished when its PR merges. Someone still has to check the change on staging. If agents were going to open most of my PRs, that check was going to be the next queue, so the day after the first agent-task slot ran, I wrote `agent-qa`. Give it issues, or nothing, and it takes every merged issue of mine from the current cycle. For each one it checks the change is deployed, tests it on staging the way a QA engineer would, and either posts the evidence on the issue and marks it verified, or brings the failure back to me without touching the issue.

## Is it even deployed

The first step is the easiest one to skip by hand. Before testing anything, `agent-qa deployed` looks up which commit each staging service is running and compares it with each of the issue's PRs.

The simple version, checking whether the PR's merge commit is the deployed commit or an ancestor of it, broke on the first day with stacked PRs. With squash merges, a PR merged into another PR's branch has a merge commit that never shows up on main; what lands on main is the bottom PR's merge, carrying everything above it. The gate now asks whether the deployed commit contains the change, not whether it contains that exact commit. Later it also learned to ignore PRs that were linked to an issue but merged before the issue existed, which kept showing up as not deployed.

Testing is real. The agent drives the web app through a browser, sends real messages, calls the API, reads the database read-only and searches the logs. It names everything it creates after the issue, so its mess is easy to find, and it stays out of the test data that automated suites depend on.

What passes gets a comment on the issue with screenshots, a recording if a flow needs one, and the log lines or rows that prove the backend did what the UI claims. An early fix: keep unrelated bugs the agent noticed out of that comment. They're useful, just not on that issue.

## Who checks the checker

QA runs are long and mostly mechanical, so they run on Sonnet at high effort. At the end, a separate verifier on Opus reads the whole run folder and checks it independently: every issue tested, every claim backed by real evidence, nothing skipped and reported as passed, the issue comments and statuses correct. It returns "confirmed" or a list of gaps, and the run isn't done until it says confirmed.

The verifier never saw the run happen. It only has the folder, so a screenshot that doesn't show what the report says it shows is just a screenshot to it.

## Hotfixes

`agent-hotfix` came a couple of weeks later. A hotfix at work means taking commits already on main and shipping them to production outside the regular release. By hand it's a long checklist with a few steps that are easy to forget.

The agent cuts a release branch from what's in production and cherry-picks the commits. It puts that branch on staging, runs the same QA flow as above plus the end-to-end suite, creates the release, cleans up staging, and drafts the announcement. Every step is gated in the CLI, so it can't skip ahead.

The announcement draft was wrong the first time, in the sense that it didn't look like what I post. Mine are a link and three short lines: why, how it was tested, what it touches. The agent's version had headings and placeholders. That's in the conventions file now.

The agent doesn't deploy. The first run tried to trigger the production deploy itself. Agents don't have that access and shouldn't, so now the run ends by handing me the exact deploy step, and I run it.

## The hook

That last fix isn't a line in a prompt. It's in `guard`, a Claude Code PreToolUse hook that sees every shell command and every chat message from every agent on predator, and answers allow, ask or deny.

It asks before:

- any query against the production database, so I see the exact SQL first
- anything that reaches production infrastructure
- a force push without `--force-with-lease`, or a push straight to main
- merging into main unless the PR is approved and every check is green; merges inside a stack pass
- marking a PR ready for review, which stays my call
- deleting container images, or pruning Docker volumes, since the slot databases live in them
- sending a chat message, outside of QA runs

It denies two things outright. One is AI attribution in commits and PR text, which I don't want anywhere. The other is `pkill -f` with a bare pattern.

That second one is easy to miss. Agents like to restart a Node process with `pkill -f node`. But the agent's own shell is running a command line that contains the word "node", so `pkill` matches that shell and kills it, and the session loses the tool call with no useful error. The hook now denies it and tells the agent to use `pkill -f '[n]ode'`, where the brackets keep the pattern from matching the command line that contains it, or to kill by PID.

Any error inside the hook allows the command. A safety hook that crashes and blocks every command would stop all work, and I'd rather find a gap in the hook than lose a day of agent sessions to it. It has a self-test with sample commands for each rule.

The hook works for Claude Code. Codex has hooks too, but they only support deny, so the hook has a `--codex` mode that turns every "ask" into a deny that says it needs my OK. I haven't wired it up yet, because I couldn't find documentation for where the config goes or what the input looks like, and I'm not going to trust a safety hook I guessed at.
