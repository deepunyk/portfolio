---
title: "Three Months of Database Fixes"
description: "About ninety database fixes went into our backend this autumn, from me and most of the team. Some were indexes, some were rewrites, one was a cache key. The pattern was in picking what to fix, not how."
date: "2026-12-01"
tags: ["postgres", "performance", "backend"]
published: true
---

Since September, around ninety database changes have merged into our backend. I wrote some of them. Most of the team wrote the rest. I went back through all of them last week, partly to see whether we'd been fixing the same thing over and over, and partly because I keep getting asked "should we add an index for this?" and I wanted a better answer than "maybe".

We hadn't been fixing the same thing. Similar-looking problems got very different fixes, and when I lined them up, the choice was almost always about the same question: what work is the database doing that it doesn't need to? Scanning, joining, rewriting, or waiting. Each one has its own kind of fix.

## Finding them

Very few of these started as a bug report. A handful did: a modal that took twenty seconds to open, a search that took fifteen while the plain list loaded in a quarter of a second. The rest came from reading Postgres's own statistics views, like `pg_stat_user_tables`, and asking why a number was so big.

One table had been sequentially scanned almost a million times. It only had about a hundred thousand rows, so nobody had noticed. Each scan was cheap. All of them together weren't.

My rule for anything I fix now is that the PR has the query before and after, and the plan for each, run against data shaped like production. A local database with eleven rows will happily tell you a sequential scan is the best plan, and it'll be right, for eleven rows. Most of the numbers below come from those PRs.

## Scanning: sometimes it really is an index

The million-scan table was a child table with a foreign key to a parent, and a cascade on delete. Its primary key was a composite that started with a different column, so every time a parent was deleted, Postgres walked the whole child table to find rows to cascade. Deletes happen in batches, so a 500-row batch was 500 full scans.

That one's the textbook case and it got the textbook fix: an index on the foreign key column, built `CONCURRENTLY`. A seeded batch of deletes went from 3.1 seconds to 0.21. Its sibling table had the same bug; a 5,000-row delete there went from 19 seconds to 2.3, and from five thousand sequential scans to none.

The detail that took longer than the index was the migration. A `CREATE INDEX CONCURRENTLY` that fails leaves an invalid index behind, and a naive retry sees the name already exists and skips it. Both migrations now check the index is valid and rebuild it if it isn't.

Not every scan needs a new index, though. A teammate found a membership lookup scanning nearly ten million rows because the primary key started with the wrong column for that query. They tried two indexes. The one matching the query's full filter read 14 pages for a heavy account's count; the obvious one read over 8,000. That's 280 MB of index, and it was worth it for an endpoint everyone hits.

## Scanning: sometimes the index was already there

A surprising number of slow queries had a perfectly good index that the planner wasn't using.

In one, the ORM generated an optional join under a `LIMIT`, so Postgres decided a parallel scan of the whole table was cheaper. Making the join required let it use the index. Four seconds became just over a millisecond.

In another, the query was missing one predicate that was always true in practice: it filtered by topic but not by the topic's source type, and the composite index started with source type. Adding the redundant filter cut the buffers read by about eight times.

My favourite of these involved no query change at all. A message lookup filtered on two columns that are strongly correlated, and the planner, assuming they were independent, thought the combined filter would match almost nothing and picked a timestamp scan across a whole channel instead of the index. A teammate added extended statistics on the pair (`CREATE STATISTICS ... (dependencies)`), ran `ANALYZE`, and the same query went back to index seeks. On synthetic data that was thousands of pages down to a few hundred at worst. I didn't know `CREATE STATISTICS` existed before that PR.

## Joining: shape the query before you index it

Our ORM makes it very easy to ask for a row and everything attached to it. That's the source of most of our slowest endpoints.

A form-loading modal joined two `HasMany` associations side by side, which multiplies rows: on staging it pulled about 12 MB to return 146 KB of useful data, and in production it sometimes ran out of memory. The fix was two queries instead of one.

A list endpoint had a new partial index that should have made it fast and didn't, because the query selected wide joined rows and the planner preferred to sort those. The fix was to page the IDs first using the index, then load full rows for just those IDs. That's more statements, and less total time: 23.8 ms became 3.2 for the IDs plus 4.6 for the rows.

A login-path lookup I worked on was starting from the user table and joining memberships, which turned into a correlated scan of every user. Starting from the membership row, which is indexed by the value we actually had, took it from 308 ms to 0.16. I did the same thing for a few message lookups: find the row by the key we have, then load its parent by primary key. One teammate then went through and replaced three more lookups that had the same backwards shape. One of them dropped from 1.8 seconds to 1.5 milliseconds.

## Rewriting: stop doing work you've already done

Some of the worst load wasn't reads at all.

A nightly job redacted old message history. It had no record of what it had already redacted, so it rewrote the same rows every night, about 950,000 writes a day that changed nothing. I added a version stamp: the row records which version of the redaction rules it was processed with, and the job skips rows that match. In a benchmark, 263,412 writes became 432.

I considered a boolean "redacted" flag first. It's simpler, but it misses edits made after redaction. A watermark ("everything before this time is done") is cheaper still, but if one window fails partway it quietly never gets retried. The version stamp costs one column and one full pass the first time it runs.

A teammate fixed a profile sync with the same idea from a different angle: checksum the incoming profile and skip the write if it matches. With 2% of profiles actually changing, WAL went from 125 MB to 7 MB. The first sync after deploy costs about one and a half times the usual CPU, while every checksum is computed for the first time.

And one fix was just a cache key. A config lookup was supposed to be cached per account, but a list endpoint loaded accounts without the column the cache used as its key, so every item missed. Connections went from around 48 to 110 after a deploy before anyone traced it. Selecting one extra column took config queries from 77 per request to 1.

## Waiting: memory, timeouts and locks

Deleting a whole account is the most expensive thing our backend does. One deletion of about 35,000 records got close to the Node heap limit, because it loaded every ID up front. The fix was keyset-paged batches of 500, which a couple of months later became the default for every delete. That makes small deletes slightly slower and big ones possible. When even that outlasted the HTTP timeout, account deletion moved onto a queue with a status you can poll.

The rest of this category is races, and here the fix is usually not performance at all. A deadlock came from two code paths locking the same pair of rows in opposite orders; the fix was a consistent order. Duplicate tickets came from two workers inserting at once; the unique constraint already caught it, so the fix was to roll back the loser and reload the winner. Several "row not found" errors came from a delete winning a race against an insert, and the fix was to catch that exact foreign key error and drop the stale event, and nothing broader than that.

## What I tell people now

When someone asks whether to add an index, I ask what the database is wasting. If it's scanning rows it doesn't need, an index might be right, or the index might already exist and the query is hiding it. If it's building rows nobody reads, change the query. If it's rewriting the same data, keep track of what's done. If it's waiting, it's often not a database problem at all.

The thing I haven't figured out is how to catch these earlier. Every fix above was found after the fact, in production statistics or by a customer's patience running out. The plan-before-and-after rule helps with new code, but that one million scans of a small table sat there for a long time because each one looked fine.
