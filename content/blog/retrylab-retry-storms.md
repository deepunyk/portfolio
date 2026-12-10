---
title: "Retrylab: Jitter Won't Save You From a Retry Storm"
description: "A simulator of many clients retrying against a struggling API. Exponential backoff and jitter both stayed down after a 20-second outage. A retry budget recovered in under a second, and so did a longer timeout."
date: "2026-09-16"
tags: ["side-project", "simulation", "reliability", "distributed-systems", "react"]
published: true
---

A lot of what I build calls someone else's API. Slack, HubSpot, GitHub, Linear, Freshdesk: each sync sends and receives on behalf of many customers, and every one of those APIs has bad minutes, rate limits and the occasional outage. So every client we write has a retry policy, and the standard advice for that policy is exponential backoff with jitter.

[Retrylab](https://deepunyk.github.io/retrylab/) tests how far that advice goes. It simulates a population of clients calling one server, puts the server through an outage or a rate limit, and runs two client configurations side by side on the same random seed so the only difference is the client settings.

![Two timelines through a 20-second outage: exponential backoff stays saturated with 503s and timeouts afterwards, full jitter with a retry budget returns to normal](/blog/retrylab/compare.png "Same server, same outage, same seed. Left: exponential backoff. Right: full jitter with a 10% retry budget.")

## The model

The server has 40 workers, each request takes 70 ms on average, and it sits at about 70% busy under normal traffic of 400 jobs a second. Requests that can't get a worker wait in a queue of up to 2,000, and anything beyond that gets a 503 straight away. Optionally there's a shared token-bucket rate limit that answers 429 with a Retry-After header, and an outage window during which every new request gets a 503.

The clients send each request with a 2-second timeout and up to 8 attempts. When a client times out, it gives up on that attempt, but the server doesn't know that. The request stays in the queue and a worker still processes it later, for nobody. That one detail drives most of the results below.

The client side has the usual policies: no retries, immediate, fixed delay, exponential backoff, full jitter and decorrelated jitter, each with a base delay and a cap. On top of those, a client can honor Retry-After, and it can have a retry budget, which allows retries only up to a fraction of first attempts over the last 10 seconds. When the budget is spent, a failed request is dropped instead of retried.

## A 20-second outage

The benchmark runs each configuration ten times with different seeds, for two minutes of simulated time, with the outage from second 30 to 50.

| Client | Requests per job | Recovered after outage | Jobs completed | Server time spent on abandoned requests |
| --- | --- | --- | --- | --- |
| No retries | 1.00x | 0.2 s | 83% | 0% |
| Fixed 1 s | 5.82x | never | 28% | 74% |
| Exponential, 100 ms base | 5.86x | never | 28% | 74% |
| Full jitter, 100 ms base | 5.95x | never | 29% | 74% |
| Decorrelated jitter | 5.87x | never | 28% | 74% |
| Full jitter + 10% budget | 1.02x | 0.3 s | 83% | 0% |

None of the retrying clients recovered, in any of the ten runs. When the outage ends, every job that has been backing off for 20 seconds comes back at once, on top of new traffic. The queue fills to its limit. A full queue of 2,000 at this service rate is about 3.5 seconds of waiting, longer than the 2-second timeout, so most requests that get in time out before a worker reaches them. The clients retry those, which keeps the queue full, and the server spends three quarters of its time on answers nobody is waiting for. The outage is over and the system stays down anyway. The literature calls this a metastable failure. It lasts until load drops by some other means.

Jitter doesn't help here because it changes when retries happen, not how many there are. With a 100 ms base and 8 attempts, the whole backoff schedule spans about 13 seconds, so a 20-second outage outlasts all of it and every policy ends up with roughly six requests per job. The spread that jitter buys is real, it just isn't the problem in this scenario.

## What did work

**A retry budget.** Capping retries at 10% of first attempts brought every policy back within a fraction of a second, including immediate retries. During the outage the budget runs out within seconds, so failed jobs are dropped rather than retried, and when the server comes back it sees normal traffic plus a trickle. The cost is that the 17% of jobs that arrived during the outage are lost, exactly as with no retries at all. Retries that would have succeeded after a short blip are lost too, which is why the budget is a percentage and not zero.

**A timeout longer than the worst queue wait.** With the same full jitter but a 5-second timeout, the client waits long enough for a full queue to drain, so nothing it sends is wasted. It recovered 13 seconds after the outage ended and completed 89% of jobs, more than the budget did, because jobs from the outage eventually got through. With a 1- or 2-second timeout it never recovered. Halving the queue limit to 1,000 has the same effect from the server side: a full queue is then 1.75 seconds of waiting, under the timeout, and every policy recovered in 11 to 17 seconds, with full jitter the fastest.

Put another way, the question to ask about a client and a server isn't which backoff formula they use. It's whether the server's worst-case queue wait fits inside the client's timeout, and whether anything limits the total number of retries when it doesn't.

## Rate limits and Retry-After

The second scenario sends 390 jobs a second at a rate limit of 300 a second, forever. Honoring Retry-After barely changed the request rate. With exponential backoff, requests per second went from 1,410 to 1,428 with a 1-second Retry-After, and to 1,379 with a 10-second one. Each job still makes up to 8 attempts before giving up, so honoring the header only moves those attempts later in time. When the overload never ends, the server still sees the same number of requests per job. Retry-After helps when the limit is temporary. Against permanent overload, the only things that help are fewer attempts or less traffic.

Something else in that table I haven't fully explained: without Retry-After, full jitter sent about 27% more requests than plain exponential backoff, 1,791 a second against 1,410. Synchronised exponential retries collide with each other and leave more tokens for new jobs, so first attempts succeed more often. That depends on the simulation having no network latency, and I'd want to check it with latency added before believing it.

## How it's built

The engine is a discrete-event simulation in TypeScript over a binary heap in typed arrays, with ties broken by insertion order so a seed always replays the same run. A run of 100,000 jobs takes between 0.1 and 0.4 seconds, slower when a storm multiplies the attempts. The UI runs both lanes in a Web Worker whenever a setting changes, draws the timelines as SVG on a shared y-scale so the storm is visibly bigger, and can replay the run over six seconds. The tests check that jobs are never lost from the accounting, that exponential delays respect the cap, that no client retries a 429 earlier than Retry-After allows when it honors the header, and that a retry budget keeps amplification near 1 + budget under sustained failure.

The model has gaps that change some answers. Network latency is zero, so immediate retries burn all 8 attempts within the same millisecond during an outage and give up, which makes them look as harmless as no retries. With real round trips they would keep hitting the server for the whole outage. The rate limit can't change over time, so a limit that tightens for a minute and then lifts isn't modelled yet, and that's the case where Retry-After should matter most.

The code, the benchmark and its full output are on [GitHub](https://github.com/deepunyk/retrylab).
