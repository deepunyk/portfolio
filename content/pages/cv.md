---
title: "CV"
description: "Deepak Nayak: lead engineer, backend, AI agents and product. Experience, skills and education."
updated: "December 2026"
---

Lead engineer in Bengaluru. Email [deepaknayak.work@gmail.com](mailto:deepaknayak.work@gmail.com) · [LinkedIn](https://www.linkedin.com/in/deepak-nayak-in) · [GitHub](https://github.com/deepunyk)

I joined ClearFeed as its first engineer and have spent five years building it into a product used by teams at Epic Games, Sentry, LaunchDarkly, CoreWeave and Unity. I've built or shaped most of it: the backend and event pipeline, integrations with seven ticketing and dev tools, new channels from Microsoft Teams to WhatsApp, and AI agents that resolve tickets on their own. I now lead backend engineering and still ship most days.

## ClearFeed, Bengaluru

### Lead Engineer, Backend · Mar 2024 – present

- Lead backend engineering as the engineering team grew to 15+: turn customer asks into PRDs and implementation plans, review hard designs, keep releases moving. [How I lead the team](/work/leading-the-team).
- Run the hiring loop and wrote most of its questions (extend a codebase, debug a broken app, build a load balancer), plus a paid work trial and demo round. Wrote the engineer onboarding guide.
- Run the weekly release process. After a June 2025 outage caused by a hotfix, wrote the hotfix rules and mandatory post-release smoke tests now in the release doc.
- Took AI agents from prototype to a core product. Customers build agents from tools, workflows and their own docs (RAG). They auto-resolve up to 40% of incoming tickets and run real actions such as Okta password resets, [scoped to the person asking](/blog/scoping-ai-agent-tools-to-the-person-asking).
- Built a conversational support agent for Slack and web chat that hands off to a human on timeout or request, with per-session token metering that feeds usage billing.
- Grew the product beyond Slack: customer portal, web chat, Telegram and WhatsApp, all on one shared classification and ticketing pipeline.
- Brought AI-driven development to the team: coding agents for implementation, review, tests and draft PRs, with engineers owning design and final validation.
- Led incident response and follow-ups on the event pipeline and API server, including a [60-day out-of-memory hunt](/blog/sixty-days-of-out-of-memory-crashes) and [FIFO queue fairness](/blog/one-noisy-conversation-and-a-fifo-queue).
- Made shipping faster and safer: parallel QA automation on GitHub Actions, [ESLint to oxlint](/blog/moving-from-eslint-to-oxlint), and a CI guard against freshly published npm packages.

### Founding Engineer · Aug 2021 – Mar 2024

- First engineer. Built the backend end to end, taking a Slack-native helpdesk from nothing to a product used by teams at Epic Games, Sentry and LaunchDarkly.
- Designed the event pipeline behind the product, now 10M+ events a day at 99.99% uptime, with idempotency, retries and rate-limit handling against flaky third-party APIs.
- Built the core product on top of chat: tickets, assignment, triage, SLAs, workflows, automations and role-based access.
- Built two-way sync with Zendesk, Jira, Salesforce, HubSpot, GitHub, Linear and Freshdesk.
- Added [Microsoft Teams](/blog/building-on-top-of-microsoft-teams) support from scratch: Graph API client, OAuth, event ingestion.
- Shipped the first ML features: urgency and issue detection, and the classification rules that decide what counts as a request.

## Before ClearFeed

### JaanSay · Full-Stack Engineer, contract · Aug 2020 – Jul 2021

One of two engineers on a hyperlocal community platform (events, RSVPs, donations, rewards) in Node.js and Flutter. Owned product, deployment, scaling and onboarding on a small budget; reached 300+ local businesses and 10,000+ users.

### 3D Usher · Full-Stack Engineer, contract · Dec 2020 – Feb 2021

An instant-quoting engine that priced 3D parts from their actual geometry, holes and grooves included, with a Three.js interface, [launched publicly in July 2021](https://www.businesswire.com/news/home/20210722005519/en/3D-Usher-launches-an-online-instant-quoting-tool-for-Injection-Molding-3D-Printing-and-Vacuum-Casting). Cited as a key reason Zetwerk acqui-hired the company. [Write-up](/blog/using-threejs-for-instant-quoting-at-3d-usher).

### Dreamsoft Innovations · Software Engineer Intern · Apr 2020 – Oct 2020

Integrated a Flutter app with a Unity story engine for MojiBooks, a children's reading app.

## Skills

- **Languages:** TypeScript, JavaScript, Python, Dart, SQL
- **Backend:** Node.js, NestJS, REST APIs, event-driven and distributed systems, queues, webhooks
- **AI:** LLM tool-calling agents, RAG, LangChain, LangGraph, vector databases, prompt and eval loops, coding agents
- **Data and infra:** PostgreSQL, MySQL, Redis, AWS (SQS, CloudWatch), Terraform, Docker, CI/CD
- **Frontend and mobile:** React, Next.js, Flutter

## Open source

[slack-sim](https://github.com/deepunyk/slack-sim), [async-context-store](https://github.com/deepunyk/async-context-store), [Afterthought](https://github.com/deepunyk/afterthought), [Runway](https://github.com/deepunyk/runway), [Pileup](https://github.com/deepunyk/pileup), [Retrylab](https://github.com/deepunyk/retrylab), [Deload](https://github.com/deepunyk/deload). More on the [projects page](/projects). Merged fixes in [slackapi/node-slack-sdk](https://github.com/slackapi/node-slack-sdk/pull/2693), [slackapi/slack-github-action](https://github.com/slackapi/slack-github-action/pull/666), [palinode](https://github.com/phasespace-labs/palinode/pull/94) and [ansible-rehearse](https://github.com/bogdancolceriu/ansible-rehearse/pull/8).

## Education

B.E. in Computer Science, Visvesvaraya Technological University (VTU), Karnataka, 2017 – 2021
