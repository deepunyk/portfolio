---
title: "Rules Around an ML Classifier Should Not Ask the Model First"
description: "A message sent days later kept attaching itself to an old request. The cause was rule order: a secondary flag from the model decided which deterministic rules ran."
date: "2022-03-28"
tags: ["machine-learning", "design", "debugging"]
published: true
---

In 2022, every message that reached ClearFeed went through a classifier that decided whether it started a new request or belonged to an existing one. A machine-learning model made the main call, and a set of deterministic rules in our backend could override it. A rapid reply in a thread is obviously part of the same request. A message that mentions the whole channel is probably a new one.

In March we found a message sent days later, outside any thread, had been attached to an old request. Debugging it with the engineer who owned the model taught me something about how rules and models should fit together.

## Two sets of rules, chosen by the model

The rules ran in two groups, and which group ran depended on the model's answer. If the model said "new request", one group could pull the message back into an old one. If it said "old request", a different group could split it out.

For this message the model said "new request", which was right. But it also flagged the message as a promise, someone saying they'd get back to you. A promise from the person handling a request usually belongs to that request, so the promise rule ran and attached the message to the old one.

The model's main answer was correct. A secondary flag from the same model had decided which rules got to override it.

## A fixed order instead

I proposed running every rule regardless of the model's output, in one fixed order, with the first rule that applies deciding:

1. Rapid reply: old request.
2. Channel mention: new request.
3. A request from someone who isn't a responder: new request.
4. A threaded reply to a previous request: new request.
5. An author who isn't part of the previous request: new request.
6. Consecutive messages from the same author: old request.
7. Promise or closure: old request.

The promise rule moved to the end. It now only applies if nothing more specific has already decided, so a promise flag can no longer pull a message into an old request ahead of the other rules.

The model owner agreed, and I reordered the rules.

## What I took from it

When deterministic rules sit around a model, they shouldn't branch on the model's own output. If they do, the model is deciding which rules are allowed to correct it, and any secondary signal it produces can quietly change that. A single, explicit order makes every decision traceable: you can point at the rule that fired.

It also makes the rules testable without the model. Each rule is a function of the message and its context, and the order is a list you can read.
