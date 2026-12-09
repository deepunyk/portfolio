---
title: "AI agents"
summary: "Taking agents from an early prototype to a core product that customers configure, with tools, workflows and their own docs."
role: "Lead engineer"
period: "2021 – present"
order: 3
published: true
---

The early automation I built as the founding engineer classified requests and drafted replies. It was useful and small. Over the years it turned into something customers build on: agents made of tools, workflows and their own documentation, which now resolve up to 40% of incoming tickets without a person touching them.

I started this as the founding engineer and carried it through as lead, so the dates on this page run longer than on the others.

## What a customer builds

An agent is a model plus the things it is allowed to do. Tools are the actions, like looking up an order or filing a ticket in another system. Workflows string those together and can run hooks after an action finishes. Retrieval over a customer's own docs supplies the answers that don't need an action at all. The customer assembles these; we make sure they behave.

## Actions that touch real accounts

The tools that need the most care are the ones that change something. An agent that can reset a password is useful and also exactly the thing you don't want talked into resetting someone else's. In the first version, whoever was chatting with an agent had the reach of the admin who had connected Okta.

My answer was a restricted mode where the model never gets to choose whose account it acts on. The user ID is removed from the tool's schema, and our code fills it in from the requester's own email. Tools that can't be scoped that way, like searching users or changing group membership, aren't available in restricted mode at all, and saving an agent that includes one fails loudly. I built it for BambooHR in January and turned it on for Okta two weeks later, because identity lookup sits in one handler that wraps every tool. The full reasoning is in [Scoping an AI agent's tools to the person asking](/blog/scoping-ai-agent-tools-to-the-person-asking).

## A conversational agent

I also built a conversational support agent for Slack and web chat. It hands off to a human when a session times out or the person asks for one, and it meters tokens for each session, so usage feeds billing.

## What came of it

Agents went from a prototype to a core part of the product. Customers configure their own, and a real share of their tickets close without a person.

## Still unsolved

Restricted mode depends on the Slack email matching the Okta or BambooHR email. At most companies it does, because both come from the same identity provider. When it doesn't, the lookup fails and the agent says it couldn't find you. That's safe, and it doesn't help the person. I still don't have a good answer for contractors or people with a different address in each system.
