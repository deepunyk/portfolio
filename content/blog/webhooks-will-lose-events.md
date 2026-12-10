---
title: "Webhooks Will Lose Events"
description: "Lessons from ClearFeed's first months in production: an exception queue nobody read, a bot that was gone from a channel we thought was active, and the reconciliation crons that fixed both."
date: "2022-01-24"
tags: ["slack", "sqs", "crons", "reliability"]
published: true
---

I joined ClearFeed in July 2021, and within a few weeks we had our first version of message processing in production. Slack sent us events, we put them on an SQS queue, and a consumer classified each message and stored it. In the first week, some messages simply never made it into the database, and we couldn't tell why.

The next six months taught me something I've built around ever since: event-driven state will drift, so every piece of it needs something that checks it against the source.

## Silent drops

The first thing I did was make failures visible. I changed the consumer so an event that failed was taken off the main queue and pushed to a separate exception queue, where we could look at it. I also built a small test endpoint that read a channel's history and replayed it into the queue, so we could push real conversations through the pipeline again.

One cause turned out to be our own logic, not Slack. The classifier decided whether a message started a new story or continued an existing one. In one channel it had never classified any message as a new story, so every message was "part of an existing story" that didn't exist, and there was nothing to attach it to.

Our CTO pushed back on the replay endpoint. His point was that whatever broke once would break again, and the real investment should be end-to-end tests. The replay endpoint stayed a debugging tool, not a safety net.

A few months later we noticed the exception queue had the same problem in a different shape. Events went there when a service was down, and nobody processed that queue. A dead-letter queue is only useful if something drains it.

## The bot that wasn't there

In November 2021 a customer's message never showed up in the product. The channel was marked active on our side, but when I checked, our bot was no longer in it. Someone had removed it, and removing the bot didn't mark the channel inactive.

Worse, the drift made other things fail. Removing that channel from our UI threw an exception, because the backend tried to remove the bot from a channel it wasn't in, inside a database transaction, and the whole operation rolled back.

The immediate fixes were small. The Slack call moved outside the transaction, and a `not_in_channel` error from Slack now counts as success, since the bot being absent is exactly the state we wanted. Before processing a message, we also checked that the bot was still a member and cleaned up if it wasn't.

Our CTO put the larger lesson in one line in that thread: we need crons that periodically reconcile these things, because it is bound to happen that we lose events.

## Reconcilers

Over the next two months I wrote three:

- **Bot membership.** A cron asks Slack which channels the bot is in and marks any channel we think is active, but where the bot isn't present, as inactive.
- **Stuck processing.** Channels could get stuck in a "processing" state and stay there. A second cron finds them and recovers them.
- **Leftover data.** When a channel goes inactive, its data should be deleted. If the application fails partway through, a cron finishes the job.

None of these are clever. Each is a query, a comparison with the source of truth, and a correction. When I later reviewed tests for the bot-membership cron, the rule was the same: mock the Slack API to return two channels, and check that the third one, which Slack didn't return, becomes inactive.

## What I took from it

- Webhooks are lossy. Pair every piece of state that events change with a periodic job that compares it against the source.
- Keep calls to other services outside database transactions, and treat "already in the state I wanted" as success.
- Anything with an intermediate state like "processing" needs a sweeper for when the process handling it dies.
- A dead-letter or exception queue without an owner is just a slower way to lose data.

Later, the same thinking shaped how we ran [crons across several instances](/blog/making-cron-jobs-boring-in-distributed-systems) and [rolled out risky ones](/blog/how-i-roll-out-risky-crons-in-production).
