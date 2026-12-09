---
title: "Two-way ticket sync"
summary: "Keeping a ticket in ClearFeed and its twin in Zendesk, Jira, Salesforce and four other tools in step, and giving new channels the same pipeline."
role: "Founding engineer"
period: "2021 – 2024"
order: 2
published: true
---

A ClearFeed ticket usually has a twin somewhere else. A support team lives in Zendesk or Salesforce, an engineering team lives in Jira or Linear, and the customer is in a Slack channel that neither of them looks at. The promise is that a comment, a status change or an assignment on any one of them shows up on the others without anyone copying it over.

I built that sync for Zendesk, Jira and Salesforce first, then HubSpot, GitHub, Linear and Freshdesk. Each one is a different API with different ideas about what a comment is, who an author is, and how a status is spelled.

## One shape in the middle

My aim was that vendor quirks stay inside the integration, and that the rest of the product deals with our own idea of a ticket, a comment and a status. When there is one engineer and seven integrations, every shortcut that lets one vendor's payload leak into shared code turns into a bug that shows up in all of them. I made a similar argument for Microsoft Teams in [Building on top of Microsoft Teams](/blog/building-on-top-of-microsoft-teams): bot events tell you something happened, Graph tells you what, and neither one is allowed to leak.

Sync in both directions means a change can echo back: what we write to another system can come back to us as an event. The idempotency and retry work in the [event pipeline](/work/event-pipeline) is what sits underneath all of it.

## Teams from scratch

Microsoft Teams was the first time ClearFeed had to work somewhere other than Slack. I wrote the Graph API client, the OAuth flow and the event ingestion. The part I underestimated was shared channels. A bot in a shared channel can be installed correctly, read messages through Graph, and still receive no event unless someone mentions it. That is a platform boundary, not a missing permission, and I spent longer than I'd like to admit looking for one. The answer was a scheduled poller on Graph's delta feed, with a stored checkpoint for each channel, plus re-reading threads whenever the parent message reappears. It's in [What shared channels actually change for a Teams bot](/blog/teams-shared-channels-bot-message-behavior).

## More channels

Later, as the team grew, ClearFeed picked up a customer portal, web chat, Telegram and WhatsApp. They run on the same classification and ticketing pipeline as Slack and Teams, so a message from any of them becomes the same kind of ticket, with the same SLAs and the same sync to whichever helpdesk the customer uses. I led that work rather than writing all of it.

## What came of it

Seven integrations and a handful of channels, all on one pipeline. A support team can stay in Zendesk, an engineering team in Linear, and a customer in Slack or WhatsApp, and they see the same ticket.
