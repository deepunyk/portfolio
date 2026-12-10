---
title: "The event pipeline"
summary: "The backend that takes in every message and webhook ClearFeed depends on, built from the first commit and still the same system."
role: "Founding engineer"
period: "2021 – 2024"
order: 1
published: true
---

I joined ClearFeed in August 2021 as the only engineer, and the first thing the product needed was somewhere for events to land. Messages in Slack, changes in the tools we sync with, things our own scheduler decided to do. Everything else in the product, tickets, SLAs, analytics, automations, hangs off that stream.

I wrote the first version myself and we never replaced it. It grew. It now takes in more than 10 million events a day at 99.99% uptime, and a good part of why that number holds is a short list of decisions I made early, mostly because I assumed the platforms on the other end would misbehave.

## What it had to survive

Slack, Teams and the helpdesks we sync with all retry, reorder, duplicate and go quiet, each in their own way. So an event can't be trusted to arrive once, and processing one can't be allowed to have side effects twice. Every event gets handled in a way that is safe to repeat. Retries are expected rather than exceptional, and calls out to third-party APIs respect their rate limits instead of discovering them through errors.

None of that is clever. It is a lot of small decisions about what counts as the same event and what to do when the answer is unclear.

## Where it got tested

Most of what I learned came from specific nights. In a Slack Connect channel a single delivery can matter to two installations of the app, and our workspace-scoped processing quietly assumed it mattered to one. I ended up expanding that one delivery into several internal events at the edge of the processor, so the rest of the code could keep believing it handled one event in one workspace. I wrote that up as [Slack Connect and the one event problem](/blog/slack-connect-the-one-event-problem).

Later in 2023 a poller reading from an SQS queue started stopping with no error and no crash. We ended up forcing the failure locally to reproduce it, and the cause was a long poll with no client-side timeout when the network died after the request had reached AWS. The 20-second watchdog we shipped as a stopgap turned out to be a reasonable permanent answer too. The full story is in [The SQS long poll that never came back](/blog/the-sqs-long-poll-that-never-came-back).

Scheduled work was the third. Cron jobs spread across several app instances and many customers' data needed coordination, which I wrote about in [Making cron jobs boring in distributed systems](/blog/making-cron-jobs-boring-in-distributed-systems). In 2026 I hit the same problem again with a scheduler that could fire twice, and solved it with a single `UPDATE … RETURNING` that claims a row, described in [When the scheduler can fire twice](/blog/claiming-scheduled-work-atomically-so-concurrent-runs-do-not-duplicate).

The hardest lessons came later, when one conversation could hold up everyone else's: a poison message that crashed the service every eight minutes, and a bot that kept talking to our bot until the queue held over 170,000 messages. Both are in [One noisy conversation and a FIFO queue](/blog/one-noisy-conversation-and-a-fifo-queue).

## What it let us do

We never rewrote it, even as Microsoft Teams, more helpdesks, WhatsApp and Telegram arrived on top of it. That mattered a lot when there was one engineer.

## What I'd do differently

The failures that hurt were the ones I hadn't thought to test: a connection dying while a request was in flight, an event that was visible to more than one installation. I had coverage for the failures I could imagine, and production supplied the others. The SQS stall only reproduced once we cut the connection after the request had reached the server, not before.
