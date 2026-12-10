---
title: "Projects"
description: "Side projects, small open-source tools and upstream fixes."
updated: "December 2026"
---

Most of my work happens in ClearFeed's private repositories. These are the things I build in the open.

## Apps

**[Runway](https://deepunyk.github.io/runway/)** is a startup strategy game that runs in the browser. You take one founder from a bedroom to an IPO, one month per turn, with most decisions arriving through an inbox. Bots play it hundreds of times to keep the balance honest. React and Phaser, no server, saves in the browser. [Play it](https://deepunyk.github.io/runway/), read [how it came together](/blog/runway-a-startup-game), or see the [code](https://github.com/deepunyk/runway).

**[Afterthought](https://github.com/deepunyk/afterthought)** is a desktop app that watches the screenshot folder, reads each capture with a vision model, and turns the ones that matter into tasks with reminders, with semantic search over everything else. Rust, Tauri and SQLite, with installers for macOS, Windows and Linux. [Download it](https://github.com/deepunyk/afterthought/releases/latest) or read [how it works](/blog/afterthought-screenshots-that-remember).

**[Pileup](https://deepunyk.github.io/pileup/)** is a browser simulator of a support team, built to show why a queue that is 85% busy feels fine and one that is 95% busy does not. Tickets arrive at random, agents pick them up, and the simulated waits sit next to the Erlang C prediction. Read [what the numbers show](/blog/pileup-support-queues) or see the [code](https://github.com/deepunyk/pileup).

**[Deload](https://deepunyk.github.io/deload/)** shows what a missed week at the gym costs, using the fitness-fatigue model. Mark the weeks work eats in a training block and see the dip, how long it takes to win back and the best day to test a max. It can also fit the model to your own Strong or Hevy export, in the browser. Read [what the model shows](/blog/deload-what-a-missed-week-costs) or see the [code](https://github.com/deepunyk/deload).

**[Retrylab](https://deepunyk.github.io/retrylab/)** simulates many clients retrying against an API through an outage or a rate limit, with two client configurations side by side. It shows why backoff and jitter alone can leave a server down after the outage ends, and what does bring it back: retry budgets and timeouts that fit the server's queue. Read [the results](/blog/retrylab-retry-storms) or see the [code](https://github.com/deepunyk/retrylab).

## Tools

**[slack-sim](https://github.com/deepunyk/slack-sim)** fires signed Slack events at a local app, so a bot can be tested without a workspace or a tunnel.

**[async-context-store](https://github.com/deepunyk/async-context-store)** is typed, isolated async context for Node.js, built on AsyncLocalStorage. It comes from the problem in [business-context logging](/blog/business-context-logging-with-async-hooks).

## Upstream fixes

- [slackapi/node-slack-sdk#2693](https://github.com/slackapi/node-slack-sdk/pull/2693): add the optional `action_id` to the `WorkflowButton` type.
- [slackapi/slack-github-action#666](https://github.com/slackapi/slack-github-action/pull/666): log the reason a request failed when errors are not fatal.
- [phasespace-labs/palinode#94](https://github.com/phasespace-labs/palinode/pull/94): fix the test suite on native Windows.
- [bogdancolceriu/ansible-rehearse#8](https://github.com/bogdancolceriu/ansible-rehearse/pull/8): add a Fedora 44 distro profile.

## Earlier

At [3D Usher](/blog/using-threejs-for-instant-quoting-at-3d-usher) I built an instant-quoting engine that priced 3D parts from their geometry. It [launched publicly in July 2021](https://www.businesswire.com/news/home/20210722005519/en/3D-Usher-launches-an-online-instant-quoting-tool-for-Injection-Molding-3D-Printing-and-Vacuum-Casting).
