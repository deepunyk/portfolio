---
title: "Deload: What a Missed Week at the Gym Really Costs"
description: "A browser tool built on the fitness-fatigue model. Mark the weeks work eats, see the dip and how long it takes to win back, and fit the model to your own Strong or Hevy log."
date: "2026-09-21"
tags: ["side-project", "simulation", "fitness", "react", "agentic-development"]
published: true
---

The weeks people lose at the gym are rarely the weeks they stop caring. A release slips and the evenings go with it. An on-call week turns into a long incident. There's a work trip, and then the cold you bring back from it. Then you walk back in and wonder how much you lost: should you drop the weight, start the block again, or pretend it never happened?

There's an old model that answers that question with real numbers. In 1975 Banister and colleagues described training as two responses to every session. One is fitness, which builds slowly and fades slowly. The other is fatigue, which builds fast and clears fast. Performance on a given morning is your baseline plus some multiple of fitness minus some multiple of fatigue. Sports scientists have used it for decades to plan tapers for swimmers and runners. I wanted it for the ordinary case of someone who lifts three times a week and has a job, so I built [Deload](https://deepunyk.github.io/deload/).

![The planner: a 12-week block with weeks 6 and 7 marked on-call, the performance line against the same plan with no break, and fitness and fatigue below](/blog/deload/planner.png "Weeks 6 and 7 lost to on-call. The dashed line is the same plan with no break.")

## The planner

You pick a program and a block length, then click the weeks you're going to miss and mark them on-call, travel or sick. There are four programs: the same work three times a week, three weeks building with a fourth at half the work, adding about 5% every week forever, and two longer sessions a week for when work is busy. The chart shows performance as an estimated one-rep max, next to a ghost line for the same plan with nothing missed, with fitness and fatigue drawn underneath so you can see why the line moves.

The first thing the model shows surprised me, though it shouldn't have. During a short break you get *stronger* for a few days. Fatigue has a time constant of about a week and fitness about six, so when the sessions stop, fatigue drains first. Then the slower loss of fitness catches up, and the dip arrives *after* you're back, once training adds fatigue on top of a smaller fitness base.

Under the default parameters, missing weeks in the middle of a 12-week block works out like this:

| Missed | First day back | Low point after return | Days to get back | End of block vs no miss |
| --- | --- | --- | --- | --- |
| 1 week | +2.6% | −0.6% | 6 | −1.3% |
| 2 weeks | +2.7% | −1.3% | 14 | −2.9% |
| 3 weeks | +2.0% | −2.1% | 21 | −3.7% |

The practical reading is a little backwards from how it feels. If you want to test a heavy single, the first session back is a good day for it, and the sessions a week or two later are the bad ones. Getting back to where you were takes about a week per week missed. Even three weeks off leaves you under 4% behind by the end of the block.

That table assumes the defaults, a fitness time constant of 42 days and fatigue of 7. People differ, and the result moves with them. With a 30-day fitness constant, two weeks off takes 28 days to recover instead of 14. That's the reason for the second half of the tool.

## Fitting it to your own log

Most people who lift already have the data. Strong and Hevy both export CSV, and Deload reads either one (Strong with commas or semicolons, kg or lbs; Hevy with warm-up sets skipped) or a plain `date,exercise,weight,reps` file. The file is parsed in the browser and never leaves the tab.

For each lift it builds two daily series. The first is load: every working set counts as reps times the weight's share of that day's best estimated max, divided by five, so a hard set of five near your real 5RM counts as a bit under one unit. The second is the best estimated max each day, from the Epley formula with reps in reserve added when an RPE is logged. Then it fits all five parameters of the model to those two series.

![Fitting a sample log: logged e1RM dots, the fitted model line, daily load bars, and the fitted parameters next to the true ones](/blog/deload/your-log.png "The sample log. It was generated from known parameters, so the fit can be checked against them.")

The fit uses one trick. For a fixed pair of time constants the model is linear in the other three parameters, so each candidate pair is a closed-form least-squares solve on a 3×3 system. A grid over the two time constants plus a refinement step finds the best pair, and the whole fit takes about 20 ms on six months of data.

Most of the engineering went into the next question: does it fit the right numbers? The app ships with a synthetic six-month log for three lifts, generated from known parameters with 1.5% day-to-day noise, weights rounded to 2.5 kg and a two-week break in the middle. On noise-free data the fit recovers all five parameters almost exactly, and a test fails if it drifts more than 2%. On the noisy log it doesn't, and plain least squares was worse than I expected. On some seeds it found two huge exponentials, fitness and fatigue both several times too large, that cancel each other out and fit the noise slightly better than the truth does. Across 20 seeds, the 90th percentile fitted fitness gain was six to ten times the true value.

A small ridge penalty on the two gains, scaled to the measured noise, fixes the blow-ups. It does nothing on clean data. With it, the 90th percentile comes down to about 1.1× the truth. Even so, only 6 or 7 of 20 seeds land all four of the main parameters within 25%. What does hold up is the fitted *curve*: across every seed for bench press it stays closer to the true curve than the noise does. So the app leads with the curve and the forecast, and shows the parameters in plain language as half-lives, with a caution.

Deadlift was a different failure. In the sample it's trained once a week, and a measurement once a week never sees fatigue rise and fall, because fatigue has mostly cleared by the next session. The fit pins the fatigue time constant to one end of its range and makes the gain whatever it likes. Deload now warns when a lift is trained less than about one and a half times a week.

## When to test a max

The last section forecasts three weeks forward from the end of a plan or a log: keep training, rest completely, or taper to 40% of the work on the same days. It marks the best day for each.

![Forecast after the block: taper, rest and keep-training lines, with the peak day marked](/blog/deload/test-max.png "Three ways to spend the next three weeks. Rest edges out the taper in this model.")

After eight weeks of steady training, rest peaks 12 days out at 2.2% above the Monday after the block, a 40% taper peaks at 1.7%, and training straight through reaches the same 2.2% only after 24 days. I expected the taper to win. In the basic model it can't: fatigue is weighted about two and a half times fitness, so removing all of the training always clears fatigue fastest. Taper research usually moves to Busso's variable-dose model for this reason, where hard training also makes fatigue stick around longer. I left the basic model in and said so on the page.

The same limit shows up in the program comparison. "Always add more" beats the 3-weeks-on, 1-easy block at week 12 (+15.6% against +12.9%) and pulls further ahead by week 16, because it does 35 to 47% more total work and the model rewards work linearly, with no ceiling and no injuries. The deload block does beat steady training on about the same total work, +12.9% against +11.9%. The tests assert the results the model actually gives rather than the ones I'd like it to give.

## How it's built

The engine is plain TypeScript with no UI code: the model, the four programs, the CSV parsers, the fitter and a seeded generator for the sample log. 39 tests cover it, including a check of the recursive update against a brute-force sum of exponentials, every parser format, and parameter recovery on clean and noisy data. A benchmark script prints every table in this post. The app is React with hand-drawn SVG charts and no server, hosted on GitHub Pages. I built it with coding agents working in parallel against a shared file of types, one on the engine and benchmark and one on the interface. The code is on [GitHub](https://github.com/deepunyk/deload).

The thing it can't see is everything outside the log. A week of bad sleep and a week off look different to a body and identical to this model, and so do an on-call week where you trained tired and one where you didn't train at all. Logged RPE gets a little of that in. I don't know yet whether adding sleep or a daily readiness score would make the fit better, or just give the noise more places to hide.
