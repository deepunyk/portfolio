---
title: "Making Cron Jobs Boring In Distributed Systems"
description: "Once scheduled work runs across multiple app instances and tenant data, the hard part stops being cron syntax and starts being coordination."
date: "2023-08-16"
tags: ["cron", "distributed-systems", "backend", "reliability"]
published: true
---

The cron syntax was never the hard part. The trouble started once a job was no longer a single timer inside a single process.

In one backend, cron jobs started out the way they usually do: a few scheduled cleanups, a few periodic syncs, a "run this every day" task or two. Then the system grew up. The app ran on multiple nodes. Some jobs needed to run per account instead of globally, some touched a lot of data, some had to stop cleanly if the process was shutting down. At that point the hard questions were about coordination between nodes, so the backend got a shared cron coordinator instead of ad hoc safety logic scattered through every service.

## Failure modes

Once scheduled work is running in a real backend, the problems aren't exotic:

- two app instances run the same job at the same time
- every node wakes up on the same second and creates a small thundering herd
- tenant-scoped jobs treat every account uniformly when they should not
- one bad account aborts the whole run
- the process starts shutting down halfway through a large batch
- an exception escapes a cron callback and takes down more than it should

None of these are about whether the cron expression was valid. They're about policy: who should run, when, how much in parallel, and what happens when the app is unhealthy or going away.

## One shared utility

Rather than rebuild the reliability logic in every job, this backend put it in one place. The shared utility handles duplicate suppression across instances, exception containment and logging, per-account eligibility checks, bounded concurrent fan-out, and shutdown-aware batch execution.

With that in place, individual jobs stay close to their actual logic. The cleanup code focuses on deleting old rows. The announcement code focuses on collapsing announcements. The automation code focuses on scheduling automation work. The coordinator handles the "how do we run this safely enough" part.

## Duplicate Suppression With A TTL

The first thing a multi-node cron setup needs is protection against duplicate execution. A shared helper uses the cache as a distributed "recently ran" lock:

```ts
if (await cacheManager.get(jobName)) return true;
await cacheManager.set(jobName, true, { ttl });
return false;
```

If one node gets there first, the others see the key and skip the run. Two nodes can still both read an empty key in the same instant, so this only narrows the window, but for cleanup and scheduling work that was enough and leader election would have been overkill.

If cache access throws, the method logs the error and returns `true`, meaning "treat this as already run and skip it." That's a deliberate choice to prefer skipped runs over duplicate runs. A missed cleanup pass is easier to live with than two nodes both deciding they own the same work.

## Randomized Schedules

Cron jobs tend to get scheduled on clean wall-clock boundaries, like the top of the hour, because that's how people think about time. It's also how a whole fleet ends up waking up together.

This backend avoided that in a few places by randomizing the exact schedule inside a safe window: a log cleanup job picked a random second and minute in its maintenance window, an announcement cleanup ran at a random time in the first hour after midnight, a billing cleanup flow used a randomized schedule inside a longer cadence, and an automation scheduler started at a random offset a few minutes after boot.

The obvious benefit is load spreading. The less obvious one is that randomization also cuts down on synchronized duplicate behavior across replicas — even with duplicate suppression in place, it helps when the cluster isn't racing for the same cache key at the same instant every time.

## Tenant-scoped jobs

Many jobs shouldn't run uniformly for every account. Some tenants don't have the feature enabled, some need the job paused, some are still in rollout, some are excluded while debugging a production issue. So there's a tenant-selection step: read the account list, check whether the job is enabled for each tenant, filter out the ones that shouldn't run, log the skipped ones, and shuffle the remaining list before returning it.

The shuffle is a small thing but worth calling out — it keeps the same tenants from always sitting at the front of the batch order, which matters when runs can be interrupted or cut short. The log cleanup job follows this shape: it fetches all accounts, asks the cron utility which ones should actually participate, and only then starts deleting old rows account by account. That's a cleaner boundary than hiding the tenant policy inside the cleanup query itself.

## Fan-out

Once a job becomes "run this for many accounts," concurrency is the next question. The account-processing helper reads a concurrency limit from configuration, chunks the accounts into batches, and runs each batch with `Promise.allSettled`. The limit is configurable so the load a job puts on the system can be tuned without touching job logic, and `Promise.allSettled` means one bad account gets logged while the rest of the batch keeps going instead of the whole run failing fast.

Each account run is also wrapped in its own try/catch with job and account metadata in the logs, so both the batch executor and the per-account handler are built around containment rather than assuming success.

## Shutdown And Crash Containment

The account-processing helper checks whether shutdown has started before launching each batch. If it has, it logs the unprocessed account IDs and exits early — no new work starts, whatever's already running in the current batch finishes, and there's a clear log trail for what didn't get processed. Every deploy replaces the running containers, so any job that runs for more than a moment will sooner or later be mid-batch when its process is told to stop.

The utility also wraps the cron callback itself in two layers: one that logs start and finish and catches errors so nothing leaks out of the scheduled callback, and a second defensive catch around that wrapper — the kind of comment that says "this shouldn't happen, but if it does, the app still shouldn't crash." Cron code runs outside the normal request path, often when nobody's watching, which is reason enough to be a little paranoid about it.

## Job Identity In The Logs

Some jobs write their flow name into the execution context store before doing work — one billing archival path sets a flow name before touching records, and that context follows the async execution path into logs and error reports. Without that, cron observability tends to degrade into vague background noise, especially in a service that's doing both request-driven and background work at once.

## Reuse

The clearest sign this pattern was worth having is that it stopped being tied to one cleanup task. The same utility ended up reused across log cleanup, announcements, automation scheduling, billing work, trial notifications, and sync jobs. It never became a separate service. It stayed a small shared module that encodes the rules the backend kept needing.

None of it is a perfect scheduler. If I did it again I'd write tests for the awkward cases up front: two instances racing for the same job, the cache failing mid-run, one tenant throwing inside a batch, and shutdown arriving halfway through.
