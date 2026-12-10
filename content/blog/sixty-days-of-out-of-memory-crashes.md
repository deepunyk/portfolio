---
title: "Sixty Days of Out-of-Memory Crashes"
description: "Our API server kept running out of memory for two months with no single cause. It took a row explosion from LEFT JOINs, off-heap buffers, repeated decryption, client retries and a single task in production."
date: "2026-06-22"
tags: ["nodejs", "postgres", "memory", "incidents", "reliability"]
published: true
---

For about sixty days in the spring of 2026, ClearFeed's API server kept running out of memory. It wasn't one endpoint or one customer. Different flows took it down on different days, and there was no single root cause to find. When the crashes finally stopped, five separate problems had been fixed, and most of them only mattered because of the others.

## Two servers going down together

The first pattern we noticed was that crashes came in pairs. One task would die, and the second one would follow within a short interval.

The reason was the UI. When an API call fails, the web app retries it. If a request was heavy enough to kill one task, the retry landed on the other task and killed that one too. A retry that is harmless for a flaky network becomes a way to carry a crash from one node to the next.

## 182 × 19 × 11

The biggest single cause was one ticket. A customer had linked about ten tickets from another tool to one request, and loading that request took down whichever task served it.

The query that loaded a request joined its messages, its users and its linked tickets, all with LEFT JOINs. The request had 182 messages, 19 users and 11 linked tickets. Because each join multiplies the rows of the others, Postgres returned 182 × 19 × 11, about 38,000 rows, and Node built an object for every one of them before collapsing them back into one request.

I cross-checked the logs of the tasks that went down that day. Every one of them had served the API call for that request. Once the hotfix stopped that multiplication, the request that used to crash the server loaded in one to two seconds.

A LEFT JOIN across several one-to-many relations looks harmless with test data, where each relation has a row or two. It only shows its shape on the one record that has a lot of everything.

## Memory outside the heap

To understand the rest, I ran a stress test on staging and logged `process.memoryUsage()` while calling the stories API with its largest page size.

Idle, the process sat at about 407 MB RSS with 263 MB of heap in use. Under the stress test, RSS climbed to 933 MB, but heap use only went to 369 MB. Most of the growth was in `external` and `arrayBuffers`, which went from a few megabytes to about 390 MB.

That memory lives outside the V8 heap: buffers for data coming back from Postgres and buffers used for decryption. Heap snapshots don't show it well, and tuning the heap size doesn't limit it. It also explained some earlier crashes, where every CPU spike we debugged ended in an out-of-memory kill. While the CPU was busy, memory wasn't being cleaned up fast enough.

## Decrypting the same message eight times

Message bodies are stored encrypted, and the model exposes the body through a getter that decrypts it. The getter was being called about eight times per message while building a response, and it decrypted every time. For a page of 1,000 requests with two messages each, that was 16,000 decryptions where 2,000 were enough.

A teammate added caching to the getter. Because this sits on a critical path, we scoped the change to the stories endpoint first. On that endpoint, p95 latency dropped by 39% and the average by 20%.

## One task in production

The last piece was capacity. Production had been running a single API server task for some time. Every deploy or scale-in event disconnected every client at once. They all reconnected at the same moment and fired their most expensive queries together, which made a cold start the worst time for memory.

I raised the minimum to two tasks. It doesn't fix any query, but it means a deploy no longer drops everyone together.

## Where it ended

Other fixes landed in the same stretch: a user-sync cron and a channel-sync cron were rewritten by teammates, and the stories API got lighter. We rolled the risky ones out gradually. After all of it, the API server went two weeks without a crash, after two months of frequent ones.

What I took from it:

- When there is no single root cause, look for the things that turn a slow request into a dead server. Retries and a single task were multipliers, not causes.
- Log the full `process.memoryUsage()` in Node, not just heap size. Our problem was mostly off-heap.
- Check row counts for queries that join several one-to-many tables, using your biggest records rather than typical ones.
- A getter that does real work will be called more often than you expect.
