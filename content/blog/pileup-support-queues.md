---
title: "Pileup: Why Support Queues Explode at 85%"
description: "A small browser simulator of a support queue, checked against Erlang C. Five people at 80% busy is fine. Five people at 95% busy means a six-times longer wait, and one more person brings it back."
date: "2026-12-10"
tags: ["side-project", "simulation", "queueing-theory", "react", "agentic-development"]
published: true
---

Most of my work since 2021 has been on support tooling at ClearFeed: getting requests out of Slack and other channels, into tickets, and in front of the right person. Underneath all of that is a queue, and queues have a habit that surprises people: a team that isn't fully busy can still leave customers waiting hours for a first reply.

The reason is old and well known. It comes from queueing theory, and Erlang worked out most of it for telephone exchanges in 1917. I knew the curve but had never played with it, so I built [Pileup](https://deepunyk.github.io/pileup/), a simulator of a support team that runs in the browser. Tickets arrive at random, a few people pick them up, and you can watch the line in front of their desks.

![Pileup running at 90% load: eight agent desks and a queue of tickets in front of them](/blog/pileup/hero.png "The \"Running hot\" preset: eight agents, 90% busy. The line in front of the desks is the part customers feel.")

## What's in it

The simulation is a discrete-event loop in plain TypeScript with no UI code. Arrivals are Poisson, so tickets come in at a steady average but in clumps. Each ticket gets a handle time when it arrives, and a free agent picks up the oldest waiting ticket, with urgent tickets ahead of everyone else. The clock jumps from event to event, so the browser can run a few days of simulated time every frame and a script can run years of it in seconds.

You control the arrival rate, the team size, the average handle time and how much it varies, the share of urgent tickets, the first-response SLA and whether tickets arrive evenly or follow a working day. The number Pileup shows most prominently is utilization: arrivals per hour times handle time, divided by the number of agents. That is how busy the team is on average.

For the simple case, exponential handle times and a steady arrival rate, there is a closed-form answer. That's the Erlang C formula, and it gives the chance a ticket waits at all, the average wait and the chance it waits past the SLA. Pileup shows its prediction next to the simulated numbers, which was the main check that the simulation is right. Over long runs the two agree within about a percent.

## The curve

Every number below comes from the repo's benchmark script: five agents, a 20-minute average handle time and a 15-minute first-response SLA. Each row is eight runs of about four simulated years each.

| Utilization | Mean wait | 90th percentile | Breach SLA |
| --- | --- | --- | --- |
| 50% | 1 min | 2 min | 2% |
| 70% | 5 min | 18 min | 12% |
| 80% | 11 min | 35 min | 26% |
| 85% | 18 min | 51 min | 38% |
| 90% | 31 min | 82 min | 53% |
| 95% | 72 min | 179 min | 73% |
| 97.5% | 160 min | 389 min | 86% |

Between 50% and 80% busy the average wait goes from one minute to eleven. Between 80% and 97.5% it goes from eleven to 160. Nothing about the team changes along that table except how much work arrives, and the people in it are never fully busy.

That's because the arrivals clump. When three tickets land in the same five minutes while everyone is mid-conversation, they wait, and an hour that's busier than average leaves a backlog for the next one. At 60% busy the team has enough slack to clear a clump before the next one. At 95% it doesn't, so backlogs build on top of each other.

![The hockey-stick chart: Erlang C mean wait against utilization, with a marker at the current setting](/blog/pileup/curve.png "Erlang C wait against utilization for the current team. The marker is where the sliders put you.")

## More from the benchmark

**One person makes a huge difference near the top.** At 14.25 tickets an hour, five agents are 95% busy and the average wait is 72 minutes. Add a sixth and they're 79% busy, and the average wait drops to 8 minutes. That's 20% more capacity for a nine-times shorter wait. The same works in reverse, which is the "one person off sick" preset: take one agent out of a team running at 90% and it is past 100%, where the queue grows until the day ends.

**Splitting a team costs a lot.** Six agents in one pool at 85% busy have a 14-minute average wait. The same six people, split into three pairs that each take a third of the tickets, have a 52-minute average wait, even though every pair is exactly as busy as the pool. In a pair, when both people are on long tickets, nobody else can pick up the next one. This is the case for one shared queue over per-product or per-region queues, unless the split is buying something real, like expertise.

**Variable work makes it worse at the same load.** At 90% busy with the same 20-minute average, fixed-length tickets wait 16 minutes on average, exponential ones 31, and a long-tailed mix (most tickets quick, a few taking hours) waits 71. Real support work looks a lot more like the long tail than the fixed case. Erlang C assumes exponential handle times, so for the long-tail case it gives a wait less than half the simulated one.

**The daily average hides the peak.** With a working-day pattern, quiet at night and busiest from 10 to 2, a team that is 75% busy on average breaches the SLA on 80% of tickets, against 18% for the same volume spread evenly. In my curve the midday peak is more than double the average, so for those four hours the team is at 158% and a queue builds every day. The curve is something I made up and real ones vary a lot, so take the exact number lightly. The point holds anyway: staffing to the daily average says nothing about what happens at 11 in the morning.

## How it was built

I built this in an afternoon with coding agents. I wrote the types the engine and UI would share, then two agents worked in parallel: one on the simulation, its tests and the benchmark script, the other on the canvas floor, the controls and the charts. The engine's tests run long simulations and fail if the results drift more than 10% from Erlang C, so a broken change to the simulation shows up straight away. The first full benchmark run had the simulation slightly above theory at high load on every row. The agent reran it with fresh seeds and the gap went away, because every row had shared the same eight seeds and so moved together.

The app is React with hand-drawn SVG charts and a canvas for the floor, no server, hosted on GitHub Pages. The code is on [GitHub](https://github.com/deepunyk/pileup).

What I haven't modelled is people. Real agents don't pick strictly the oldest ticket, they slow down when the queue is long, and customers who wait too long reply again or give up, which changes the arrival rate itself. Those are all knobs I could add. I don't know yet how much they would change the curve.
