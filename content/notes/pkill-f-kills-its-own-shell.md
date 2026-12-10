---
title: "pkill -f can kill the shell that runs it"
date: "2026-11-30"
---

Agents like to restart a dev server with `pkill -f node`. The agent's own shell is running a command line that contains "node", so `pkill` matches that shell too and kills it. The tool call just disappears with no useful error.

Put one character of the pattern in brackets:

```bash
pkill -f '[n]ode'
```

The regex `[n]ode` still matches `node`, but the literal text `[n]ode` in the command line doesn't match it, so the shell survives. My agent hook now denies a bare `pkill -f` and suggests this instead. More in [Letting Agents QA and Ship Hotfixes](/blog/letting-agents-qa-and-ship-hotfixes).
