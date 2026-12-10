---
title: "Uses"
description: "The machines, tools and agent setup I work with."
updated: "December 2026"
---

## Machines

I sit at a desktop running [Omarchy](https://omarchy.org), an opinionated Arch Linux setup with Hyprland. Almost nothing runs on it. The real work happens on a second box under the desk: Ubuntu, 12 threads, 30 GB of RAM, enough to hold a dozen Postgres databases and a few Chrome instances at once.

The two talk over Tailscale SSH, and the second machine's home directory is mounted on the desktop over sshfs, so files open locally while processes stay remote. The same setup means I can pick up any session from my phone.

## Agents

- **Claude Code and Codex**, both reading one set of [global instructions](/blog/one-source-of-truth-global-instructions-for-coding-agents).
- **T3 Code** to run them. Every session is a thread I can open on the desktop or the phone, and a session started on one is the same session on the other.
- **An assistant thread** that turns each request into its own agent thread and only reports back when a job is done. The [longer version](/blog/how-i-run-coding-agents) covers what it used to do and why I deleted most of it.
- **A PreToolUse hook** that sees every shell command and chat message the agents send and allows, asks or denies. It's in the [QA and hotfix post](/blog/letting-agents-qa-and-ship-hotfixes).
- **agent-browser** and Chrome DevTools MCP when an agent needs a real browser, for QA screenshots and recordings.

## Code

- TypeScript on Node.js for almost everything at work, Postgres and Redis underneath, Docker for local services.
- Node versions through mise, pnpm or yarn depending on the repo.
- [oxlint](/blog/moving-from-eslint-to-oxlint) instead of ESLint, and no always-on type checker in the editor; the [reasons](/blog/rethinking-typescript-checks-for-agentic-development) are mostly about memory.
- `rg`, `jq`, `psql` and `gh` in the terminal.

## Side projects

Rust and Tauri for [Afterthought](/blog/afterthought-screenshots-that-remember). React and Phaser for [Runway](/blog/runway-a-startup-game). Plain TypeScript engines with hand-drawn SVG charts for the simulators ([Pileup](/blog/pileup-support-queues), [Retrylab](/blog/retrylab-retry-storms), [Deload](/blog/deload-what-a-missed-week-costs)), hosted on GitHub Pages. Next.js for this site.
