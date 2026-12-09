---
title: "Runway: A Game About Starting a Company"
description: "I love games and I love building companies. Runway is where the two meet: a browser strategy game where you take one founder from a bedroom to an IPO."
date: "2026-11-16"
tags: ["side-project", "game", "react", "phaser", "agentic-development"]
published: true
---

I've spent a lot of my life on two things. One is games. For years that meant playing Dota 2 and Counter-Strike, a lot of both. The other is building companies.

That started in college, with a few very small companies. One was an event management company, Gutthu Events and Management. Another was a grocery app that delivered from local stores, much like what Blinkit and Zepto do now. In 2021 I joined ClearFeed as its first engineer, and I've watched it grow into a team of 15 that sells against companies many times its size.

[Runway](https://deepunyk.github.io/runway/) is where those two meet. It's a startup strategy game that runs in the browser, and you can play it now. You make a founder, pick an idea, choose a city, and start in your bedroom with $12k of savings. Each turn is a month. If it goes well you end up with a few offices, a board that is pleased with you and enough revenue to go public. If it doesn't, you run out of cash or get fired by your own board.

![The startup step of setup: category, audience and sales motion, with the idea written out as one sentence](/blog/runway/setup.webp "Setup. Category, audience and sales motion combine into one idea, and each choice changes how the game plays.")

## Starting from other games

A game about building a company is a management game, so that's where I looked first. Before writing any game code I put together a document of what the ones I like did well. RollerCoaster Tycoon's guests telling you what was wrong in a sentence each. Football Manager's inbox, where most of the game happens through messages. Age of Empires' ages, which change what you can do as a match goes on. Frostpunk's choices that have no right answer. Game Dev Tycoon, which is the closest to this theme and gets solved after a few runs.

Each of those turned into something in Runway. Most decisions arrive in an inbox from people in the company. Stages work like ages: bedroom, garage, seed, Series A and onward, each with a target to reach. Employees say what's bothering them in speech bubbles over their desks. And the idea you pick at the start, say a developer tool for mid-size companies sold self-serve, changes prices, sales cycles and which events show up, so the second run plays differently from the first.

The same document also listed what to avoid, mostly from existing startup sims: assigning individual tasks to individual people, and screens full of numbers you can't trace back to anything. You never assign a task in Runway. You choose what the founder spends the month on, build rooms, hire into seats and make the calls in the inbox.

![The founder alone in a bedroom office, with a welcome card describing the first goals](/blog/runway/bedroom.webp "Month one. A bedroom in Bangalore, $12k, and an idea.")

## Starting from nothing

The first playable version was a dashboard of numbers with a company already in a garage. Half an hour later the dashboard was gone and the company lived in a pixel-art office, and by the end of the night the run started a step earlier, in your bedroom. There's no rent, a small living cost, and the founder's 80 hours a month are the only resource. You build, look for a first customer, or freelance to stretch your savings. Your first hire moves you into a garage.

The founder matters more than I expected. Four presets set the starting skills: a hacker builds faster, a hustler sells and raises better, and a bootstrapper has a smaller set of skills and more savings. Skills grow with whatever you spend the month doing. A founder who has spent two years selling is a better salesperson than the one who started.

![A small office with an engineering pod, a sales floor, a support desk and candidates waiting at the entrance](/blog/runway/seed-office.webp "Month 34. A seed-stage office with nine people and $46k in monthly revenue, and candidates waiting at the door.")

## How it was built

I built it the way I build most things now, with coding agents working in parallel on their own branches while I decided what the game should be. At one point five of them landed in the same minute: rooms, a rival company, a product roadmap, a mobile layout and "juice", the small celebrations that make a turn feel like something happened. Merging them, playing the result and writing down what was broken became the rhythm of the whole project.

That loop shaped most of the game. Play a run, notice that decisions didn't register on the first click or that two marks stacked over the same desk, and that list becomes the next batch. The commit that fixed the first round of playtest bugs touches decision clicks, stale markers, the funding history on the end screen, headcounts and the chapter text, which gives a fair idea of what a first playtest finds.

The game has no server. A simulation module with no UI code runs each month, React draws the panels, Phaser draws the office, and saves go to IndexedDB in the browser. The sprites are from Kenney's free asset packs. Because the simulation doesn't know there is a screen, a script can play it as fast as the CPU allows, which is what the next part depends on.

## Balancing with bots

A strategy game is only fun if good play usually works and lazy play usually doesn't. I can't play a hundred runs a night to check that, so the repo has a script where bots play the game.

One bot is passive. It takes whatever comes and never makes a real decision. The other is "sensible". It hires when it can afford to, prices with the market, builds rooms when seats run out, and raises before the runway gets short. Both play hundreds of runs with each kind of founder, and the script prints how they ended.

When I ran it while writing this, the passive bot never reached an IPO in 1,600 runs. The sensible bot reached one in 38% to 54% of runs depending on the founder, went bankrupt in about 16% to 21%, and was fired by its board in most of the rest. It found its first customer around month six and raised a seed round in month 20 to 25.

The first rebalance names its targets: first customer around month six, and an IPO in roughly half of the runs with good play. Without the bots, a change to a price or a salary could only be checked by playing another hour. With them, a change to the cost of a hire shows up in the IPO rate a minute later, and a fix for one founder that breaks another shows up in the same table. The all-cash founder, who starts with the fewest skills, is still the weakest.

![A large office with engineering pods, sales floors and support desks, with speech bubbles over the team](/blog/runway/growth-office.webp "Month 60. A growth-stage HQ with 66 people, offices in three more cities and $1.92M in monthly revenue, past the $1.5M needed to go public.")

## A world around you

A startup doesn't grow alone, so the game has 117 fictional companies around yours, from a few parody megacaps down to seed-stage startups. They raise money, launch products, buy each other and show up in the news. A leaderboard ranks you against them. You can buy smaller companies once you're big enough, and if you get big enough to matter, a giant may offer to buy you. One rival in your category telegraphs its next move, whether a price cut, a launch, a funding round or poaching your people, and you get a turn to counter it.

![The inbox open over the office, with messages about an acquisition, a promotion request, rising support tickets and a valuation milestone](/blog/runway/inbox.webp "The inbox. A promotion request, 140 open support tickets and a feature a salesperson may have promised.")

The inbox is where most of this reaches you. Your head of support wants to talk about a promotion. An account executive has promised a customer a feature that doesn't exist. Support tickets are climbing. Some of these are short storylines: each company draws two multi-step arcs, and later steps depend on what you chose earlier.

## Where it is now

You can [play Runway in the browser](https://deepunyk.github.io/runway/), and the code is on [GitHub](https://github.com/deepunyk/runway). Saves stay in your browser, and a run fits in an evening.

Most commits added a feature. The ones that changed how the game felt were the rebalances, and every one of those came from a table the bots printed.
