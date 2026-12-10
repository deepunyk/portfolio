---
title: "Collapsing a Burst of Slack Messages Into One"
description: "People split one question across several quick Slack messages. Treating them as one meant debouncing at the domain level, row locks across nodes, one transaction per message, and teaching every other event about the wait."
date: "2022-04-20"
tags: ["slack", "postgres", "concurrency", "design"]
published: true
---

People rarely ask a question in one Slack message. They write "hey", then the question, then a screenshot, then "it's urgent", all within a minute. In early 2022, ClearFeed classified each of those messages on its own, deciding whether it started a new request or continued an existing one. A single question often ended up split across several requests.

The fix sounds simple: wait briefly, collapse consecutive messages from the same author into one, and classify that. I built it between February and April 2022, and most of the work turned out to be in the edges.

## Two nodes, one event

Slack can deliver the same event more than once, and we ran several consumers. If two nodes received the same message, both might try to collapse it.

My first instinct was a row lock that made the second node fail immediately if the first had the row. Postgres doesn't do that by default: a plain `SELECT ... FOR UPDATE` on a locked row waits until the lock is released. So I tested what actually happened. If two nodes got the same event, the first processed it, the second waited for the lock, and then failed on the unique constraint on the message. That was the behaviour we wanted, just reached by a different path, and our CTO confirmed it was what we'd hoped for.

The lesson I kept: when you deduplicate, decide whether the second worker should wait or fail fast. Postgres gives you both, through `NOWAIT` or a unique constraint, but the default is to wait.

## Where the waiting messages live

Collapsing needs state: which messages are waiting to be classified. My first version kept that in the database, and our CTO pointed out that it cost two extra queries on every incoming message.

I suggested keeping it in our Redis-backed job queue instead. If the queue had no job for a conversation, there was nothing pending. His answer was that Redis always ends up failing at some point, and if a job went missing we'd lose the pending message forever. The database stayed the source of truth, and the job queue only scheduled the work. Losing a scheduled job would delay a message; losing the only record of it would drop it.

## One transaction per message

The first bug after launch was in the transaction boundaries. If two collapsed messages were processed together and the second one failed, the whole transaction rolled back, including the first message's changes. I moved the classification of each pending message into its own transaction, so one failure couldn't undo the other.

A later fix added a retry cap. A message whose classification kept failing would be retried forever, so after three failures the job is dropped. It's a small rule, and the same one I'd later rely on for every queue: a poison message needs a way out.

## Every other event needs to know

The part I underestimated was everything that isn't a new message. During the wait, a message can be edited, deleted or reacted to. Each of those events assumed the message had already been processed.

- A message deleted during the wait left behind a request that should never have existed.
- An edit had to be merged into the collapsed text, not applied to a message we hadn't stored yet.
- A threaded reply from the same author raised the question of whether it belonged to the pending message at all.

The fix was the same for each: when an edit, delete or reaction arrives for a pending message, process the pending message first, then apply the event. Collapsed messages also keep the Slack timestamps of the messages they came from, so later edits can find them.

The wait itself had side effects too. Our automated QA tests assumed messages were processed within 30 seconds, and the wait broke that assumption. The feature shipped behind a setting, so it could be turned off.

## What I took from it

- Debouncing belongs in the domain, not only at the transport. The unit that matters is "one person asking one thing", not "one event".
- Keep the source of truth in the database and use queues only to schedule work.
- Give each independent unit of work its own transaction, and give every retry loop a cap.
- Once you add a waiting state, every other event type has to be taught about it.
