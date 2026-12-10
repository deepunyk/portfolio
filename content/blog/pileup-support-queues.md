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

## Using it on a real team

The sliders take the numbers any helpdesk already has: tickets per hour, average handle time, people on shift and the first-response target. Put those in and the utilization readout shows where the team sits on the curve, and the theory column shows the wait and SLA breach rate it settles at. Then the staffing questions become something you can try instead of argue about. How many people does it take to answer 90% of tickets inside 30 minutes? What does one person on leave do to next week? Is it worth merging two product queues into one? Each of those is a slider and a few seconds of watching.

It also explains the thing that usually starts the argument. A team at 90% looks almost exactly like a team at 80% from the inside, because everyone is busy most of the time either way. The difference only shows in the queue, and the queue is what Pileup puts in the middle of the screen.

## How it's built

The engine is a discrete-event simulation in TypeScript with an event heap for completions, two FIFO queues for urgent and normal tickets, and a seeded random generator so every run can be replayed. It handles a few days of simulated time per animation frame, and the benchmark script runs millions of simulated minutes in about half a minute. Wait times go into a fixed-size histogram, so memory stays flat even when an overloaded queue grows to tens of thousands of tickets.

Most of the work went into checking the simulation is right, because a simulator that shows the wrong curve is worse than none. The tests run long simulations and fail if the mean wait or the SLA breach rate drifts more than 10% from Erlang C, along with checks that tickets are never lost, that nobody waits while an agent is idle, and that urgent tickets really do wait less. The first full benchmark had the simulation slightly above theory at high load on every row. The cause was that every row reused the same eight seeds, so their errors moved together. With 32 fresh seeds the ratio to Erlang C came out at 0.997 at 80% load and 0.995 at 90%.

I built it with coding agents working in parallel against a shared set of types: one on the engine, its tests and the benchmark, one on the canvas floor, controls and charts. The app is React with hand-drawn SVG charts, no server, hosted on GitHub Pages. The code and the benchmark are on [GitHub](https://github.com/deepunyk/pileup).

What I haven't modelled is people. Real agents don't pick strictly the oldest ticket, they slow down when the queue is long, and customers who wait too long reply again or give up, which changes the arrival rate itself. Those are all knobs I could add. I don't know yet how much they would change the curve.
