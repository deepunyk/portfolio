---
title: "How I work"
description: "How I turn a vague ask into something shipped, review designs, keep releases moving and work with coding agents."
published: true
---

I lead backend engineering at ClearFeed, and most of my week is some mix of writing code, reading other people's designs and sorting out what is blocking someone.

## From a vague ask to something shipped

A lot of what lands on my desk starts as a customer ask. I turn it into a PRD and an implementation plan. I like starting from something messy and getting it to a system people rely on.

## Reviewing designs

I review the designs that are hard to undo, and I'd rather spend my time there than on the ones that are cheap to change.

## Keeping releases moving

The team went from one engineer to more than 15. Along the way I put effort into the unglamorous parts of shipping: QA automation that runs in parallel on GitHub Actions, a move from ESLint and Prettier to oxlint and oxfmt, and a CI guard that blocks npm packages that were published a moment ago.

## With coding agents

I set up AI-driven development for the team. Agents write first drafts, review code, generate tests and open draft pull requests. Engineers own the design and the final validation, and I still read every diff before it reaches someone else. I wrote about the pieces in [How I run coding agents](/blog/how-i-run-coding-agents), [From issue to draft PR with agents](/blog/from-issue-to-draft-pr-with-agents) and [Letting agents QA and ship hotfixes](/blog/letting-agents-qa-and-ship-hotfixes). The queue of drafts waiting on me is sometimes longer than the queue of issues waiting for an agent, and I haven't solved that.
