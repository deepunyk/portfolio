---
title: "The Memory Leak in Our Logging Context"
description: "App-server memory grew 20% every 13 hours. The cause was an archived context library that added an entry for every async operation and never removed it."
date: "2023-05-24"
tags: ["nodejs", "memory", "async-hooks", "debugging"]
published: true
---

In early 2023 our API server's memory went up steadily and didn't come back down. Nothing crashed yet, but it was clear a server running for long enough would eventually be killed. This is the leak hunt I promised in [the post on business-context logging](/blog/business-context-logging-with-async-hooks).

## What the heap showed

When I inspected the application's memory, the growth was dominated by small objects holding our logging context: account IDs, user IDs and similar values that every log line carried automatically. There were far more of them than there were requests in flight, and the garbage collector never cleared them.

The context came from `async-local-storage`, a small package that let us `set` values at the start of a request and `get` them anywhere further down the call chain. Under the hood it kept everything in a single map keyed by async operation. For every async function invoked, it added an entry to that map, whether or not we stored anything in it. Some async operations never finish, like the root of the process, and they keep creating new ones, so the map only grew.

The package was also no longer maintained and had been archived.

## A small replacement

The fix I wrote kept the same `get` and `set` interface and changed when entries are created. An entry is only added for async operations that actually call `set`, and its data is discarded when that operation's lifecycle ends. Operations that never store context don't cost anything.

To check the change, I ran staging with and without it. Without the fix, app-server memory usually rose by about 20% over 13 hours. With it, the rise was about 3%, and the rest looked like it came from a cron that ran at midnight.

I was deliberate about scope. Node's documentation discourages using `async_hooks` directly, so this was a cheap fix for the leak rather than a long-term design. I enabled it in app-server and the events handler first, and left the service that receives Slack webhooks alone until it had run cleanly for a while, because a bug there would mean dropped events. It moved to that service later.

## What I took from it

- When memory only goes up, look at what is filling the heap, not just how big it is. The leak was a huge number of tiny, identical objects.
- Any library that hooks into the async lifecycle is infrastructure. Check whether it's maintained, and read how it cleans up.
- Roll fixes to the riskiest service last, even when the fix is small.
- Today, `AsyncLocalStorage` from `node:async_hooks` does this job and is the right default. The [async-context-store](https://github.com/deepunyk/async-context-store) package I wrote later builds on it.
