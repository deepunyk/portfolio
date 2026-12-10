---
title: "Finding Postgres Deadlocks in a Node App"
description: "Three lock problems from a Sequelize codebase: a row lock that waited instead of failing, a transaction that deadlocked against itself, and a real deadlock between two flows."
date: "2024-06-24"
tags: ["postgres", "nodejs", "sequelize", "debugging"]
published: true
---

Most lock problems I've debugged at ClearFeed looked like something else first: a request that hung, a job that never finished, a Sentry error naming a query that turned out to be innocent. These are three of them, from 2022 to 2024, and the method I settled on for the hardest kind.

## A lock that waits

In 2022 I was building a feature where two nodes could receive the same Slack event, and I wanted the second one to fail immediately if the first had already locked the row. Postgres doesn't do that by default. A `SELECT ... FOR UPDATE` on a locked row waits for the lock to be released.

That's the right default for most code and the wrong one for deduplication. If you want the second worker to give up, use `NOWAIT` or `SKIP LOCKED`, or let it wait and fail on a unique constraint. In our case the unique constraint already did the job: the second node waited, then failed to insert the duplicate. I wrote about that feature in [collapsing a burst of Slack messages](/blog/collapsing-a-burst-of-slack-messages).

## A transaction that deadlocks against itself

In early 2023 a teammate's change hung forever on a simple update. The code opened a transaction, inserted rows with `bulkCreate` inside it, and then called `topic.update(...)` on a row the insert had locked.

The update wasn't passed the transaction. In Sequelize, a query without `{ transaction }` runs on a different connection, so it waited for the transaction's lock, and the transaction waited for the update to finish. Postgres can't see that as a deadlock, because the cycle runs through the application. It just hangs.

Running the update inside the transaction fixed it. Inside a transaction, every query should either take the transaction or have a reason not to.

## A real deadlock

In June 2024 Sentry reported `deadlock detected` from message processing. The query in the error inserted tags for a request, which couldn't plausibly deadlock on its own.

The cause was two flows changing the same request at the same moment. Someone marked a request as "not a request" in the UI, while a new message in the same conversation was being processed and classified as a request. One flow was converting it to a request and the other was converting it away, and each held a lock the other needed. Postgres picked one to kill, and the query it happened to be running was the tag insert.

The message was processed correctly on retry, and the race is hard to reproduce on purpose. What I wrote down for the team was the method:

1. Open the RDS log files from just after the deadlock was detected. Postgres logs both sides of a deadlock, not only the one it killed.
2. Look for the statements that take locks, the inserts and updates, in both transactions.
3. Search the codebase for other code that locks the same tables.
4. Check the application logs around that moment for two flows touching the same entity at the same time.

The query in the error is only where the deadlock was noticed. Any earlier statement in the same transaction can hold the lock that caused it.

## What I took from it

- Decide whether a worker should wait for a lock or fail fast, and say so in the query.
- With Sequelize, a query that forgets `{ transaction }` can hang against its own transaction, and Postgres won't call it a deadlock.
- For a real deadlock, read the database's log of both transactions and reason about each transaction as a whole, not just the statement that was killed.
