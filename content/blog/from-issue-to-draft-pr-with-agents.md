---
title: "From Issue to Draft PR With Agents"
description: "Each issue gets its own worktree, database and ports, a few critics that argue with the plan, and a test matrix someone else checks. Most of the rules came from PRs I didn't want to read."
date: "2026-11-30"
tags: ["agentic-development", "developer-tools", "testing"]
published: true
---

After `agent-task start <issue>` there is a folder for that issue on my dev box, a git worktree of our backend on its own branch, a database that belongs only to that folder, and a thread in T3 Code where an agent has already started reading the issue.

A few days later there's usually a draft PR assigned to me. Getting from the first to the second without me having to rewrite the PR took about three weeks of changes, most of them prompted by PRs I didn't want to read.

## A slot per issue

The first day was almost entirely environment work. Our backend needs a database, a cache, a local cloud emulator and a few services that call each other by URL. Two agents sharing one database will eventually run a migration under each other, so every slot gets its own copy of everything.

Each slot gets its own block of ports, so several can run side by side. The database is cloned from a template I keep migrated to main, so a new slot starts from a copy instead of a seed.

The early commits are all small things that went wrong on the first run. The agent rewrote a checked-in `.env` file instead of only ignored ones. A service kept calling the default port for an internal URL. Claude Code showed a folder-trust prompt on startup and the session sat there waiting for a keypress nobody would send. Each of those took a commit, and none of them are interesting except as a reminder that the agent's environment is a product too.

Inside a slot the agent gets a script called `stack` for everything it might need: start a service, tail its logs, open psql, reset the database, capture every SQL statement a request runs and EXPLAIN each one. A local database with eleven rows gives misleading query plans, so query changes also get checked against realistic data before I believe them.

## Critics

The skill walks the agent through a sequence. Check the issue's premise still holds on main. Write a problem brief that traces the issue back to whoever asked for it. Decide whether it's worth building. Plan. Implement. Test. Open a draft PR and run an automated review on it.

Several of those steps are checked by a subagent that only reads:

- a context gatherer writes the brief from the issue's comments, linked discussions and related issues
- a product critic asks whether the issue is worth doing as written, whether the product already handles it, and what the smallest useful version is
- a plan challenger sketches its own approach before it sees the plan, then argues with the plan for up to three rounds
- a delivery critic reads the diff and the test matrix and lists what's missing

The plan challenger sketches its own approach before it reads the plan, so it has something to disagree from. A few weeks in I added one more thing for both critics to check: whether the change fits the code around it. That came from my own review of a PR that added a new service where an existing pattern already did the job.

Not every issue needs all of that. A copy fix or a one-line config change is "trivial" and skips the product critic and the plan challenger, but keeps the premise check and the delivery critic. Migrations, auth, and anything on the product's core data paths is "risky" and gets every gate with no shortcuts. The main session runs Opus at medium effort, and the gatherer runs on Sonnet, since reading old discussions doesn't need much more.

I had no idea whether the critics were worth their tokens, so I made the agent tell me. Whenever a gate changes something, the agent writes one line into the slot's feedback file: `gate=<name> caught: …`. A few of my favourites:

- The plan was to drop a dependency resolution while bumping a package in one service. The plan challenger noticed that the lockfile entry was shared with two other services, and that dropping it would quietly revert an earlier fix in both.
- The delivery critic pointed out that our ORM's `INSERT … RETURNING` lists every column on the model. Deploying the code before the migration would have broken inserts on that table outright, not just the new feature. The PR's deploy note had said the order didn't matter much.
- On a multi-round plan, round two caught a new bug that round one's fix had introduced.
- The product critic looked at an inline error message the issue asked for and showed the path that triggered it couldn't be reached anymore. We closed silently and logged instead, then deleted the old path entirely.

There are also plenty of lines that say the gate found nothing. I haven't counted the ratio properly. Even the misses tell me something, because a gate that only ever finds nothing on trivial issues is a gate I can skip there.

## PRs I didn't want to read

Most of the skill's rules about PRs came from me reacting to one. Some of my notes, more or less verbatim:

> the PRs are now too noisy. It has too many things.

The agent was posting a full test report as a PR comment, plus the review, plus a summary. Now the test report updates the description and nothing else gets posted.

> In the PR description, it is never clear on why we are doing something.

This was the one that changed the most. Every PR now opens with a short What and Why. The Why describes the problem for a reviewer who has never seen the issue, and leaves out where the work came from internally. If the PR departs from what the issue asked for, that goes in the issue, not the PR, because a reviewer reading "not doing X" starts wondering about X.

> why are there always very less number of test cases

Something in the PR template the agent followed was capping the list. Now every executed case is listed, grouped, with no cap.

> why dont i see before and after raw query? that is important for the review right?

> screenshots dont have how it looks in light mode.. you are just testing the happy case

That last one is recent. I keep finding new versions of it.

Testing is where the agent does the most work I would otherwise skip. For a chat-facing change it posts in a sandbox chat workspace through a real browser, waits for the backend to actually process the event, and screenshots the result cropped to one message. Incoming webhooks get routed to whichever slot is testing. Screenshots of a live session get stitched into an MP4 so I can watch a flow instead of reading about it. For a query change it captures the raw SQL before and after and the plan for each.

## What I still do

The agent opens the PR as a draft, assigned to me. I comment on it, the agent addresses the comments and replies on each thread, and I mark it ready and pick the reviewer. A hook stops the agent from marking it ready itself. Once a human approves and checks are green, the agent can merge, and after a merge it cleans up its own slot. If anything would be lost, like unpushed commits or another PR stacked on the branch, the cleanup refuses.

Every few days I ask an agent to read the accumulated feedback notes and turn them into changes to the skill. That is the loop that produced everything above. It's also why the skill keeps getting longer, and eventually I rewrote it from scratch against a word budget.
