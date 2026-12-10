---
title: "One Noisy Conversation and a FIFO Queue"
description: "Two incidents where a single conversation held up event processing for everyone, and what they taught us about visibility timeouts, retries and fairness in SQS FIFO queues."
date: "2026-07-13"
tags: ["aws", "sqs", "incidents", "reliability", "debugging"]
published: true
---

Every Slack event ClearFeed receives goes through an SQS FIFO queue. The message group is the workspace and channel, so events in one conversation are processed in order and different conversations can run in parallel. A set of pollers reads the queue, a few events at a time, and hands each one to the code that turns messages into tickets.

That design has held up since 2021. Two incidents, eight months apart, showed us the same weak spot from different sides: one conversation can hold up everyone else, and the queue's own safety nets don't notice.

## Crashing every eight minutes

Early one morning in October 2025 the event-processing service started restarting over and over. CPU hit 100%, the task died, a new one came up, and a few minutes later it died too. Events were delayed for a little over four hours.

The useful clue was in the timing. The service went down about once every eight minutes, and eight minutes is the visibility timeout on our queue. When a poller receives a message, SQS hides it from everyone else for that long. If the message isn't deleted in time, it becomes visible again and the next poller gets it.

So the pattern meant one message group was killing the service each time it was picked up. A burst of events in one group arrived, the task tried to process them all at once and ran out of memory, and the messages went back on the queue. Eight minutes later a fresh task picked them up, and the cycle started again. Comparing the logs of each process just before it died pointed to the common events.

What surprised us was that the dead-letter queue didn't save us. We had a redrive policy with a maximum receive count of three, which should move a message that keeps failing out of the way. But a task killed for running out of memory doesn't record a failed receive the way an error does. It just disappears. Only a few messages made it to the dead-letter queue after hours of cycling.

The immediate fix was more memory. The lesson stayed with us: a crash interval that matches a queue timeout points to a poison message, and a DLQ only protects you from failures your code gets to report.

## A bot that talked to our bot

In June 2026 a co-founder opened a thread with "We have an outage". The Slack events queue had over 170,000 unprocessed messages, and the oldest was about 17 hours old. Some customers' messages were arriving late, and some weren't reaching their triage channels at all.

The source was a single direct-message conversation. In a trial workspace, another company's follow-up bot was messaging our app about once a second with "Hi! Do you need help?". Our app replied to every DM with a prompt and a reminder. Each reply produced more events, and each of those produced more replies. In one half-hour window, that conversation accounted for about 86% of everything we enqueued.

Three things then compounded.

- **Slack rate-limited us.** Our Slack client retried rate-limited calls for up to five minutes. Inside the event pipeline, that meant one event could take longer than the eight-minute visibility timeout, so another poller picked it up again while the first was still working on it.
- **FIFO queues don't share fairly at this size.** The AWS documentation says FIFO queues scan the first 120,000 messages to find available message groups. Once one group's backlog passes that, messages from other groups sent later stay blocked behind it. A noisy conversation stops being one customer's problem.
- **The alarm was muted.** We should have been alerted when the queue first spiked. The on-call alarm was stuck behind an older incident nobody had resolved, so it never fired for this one.

I found the bot from the conversation payload and closed the DM conversation with it. The team turned off the DM reminder for that workspace, a co-founder wrote a script to purge the noisy group's messages, and I redrove the dead-letter queue. The only cost there was processing those events out of order. We kept the event handlers running during the purge on purpose: only the task holding the noisy group was stuck, and the others could keep working through everyone else's conversations.

## What we changed

Both incidents came down to the same gap. The pollers pulled work faster than they could finish it, and nothing bounded how long or how much one conversation could take.

- **Bounded concurrency.** A poller used to pull messages and move on without waiting for them to be processed. With a hundred messages from different groups in the queue, a task would take all hundred in a short burst. We stopped creating a new SQS client on every poll and now reuse one per poller, and the next step caps how many events each task has in flight.
- **Retries that fit inside the timeout.** Each poll takes up to three events and processes them one after another. With five-minute Slack retries, that can run far past eight minutes. The plan is shorter retry windows in the event path only, smaller batches, and a visibility timeout that is raised for slow work and shortened on failure so a retry doesn't wait the full eight minutes.
- **Per-user rate detection.** We already alerted when a channel produced more than 250 message events in five minutes. The proposal is an hourly limit per user and channel, with a person in the loop deciding whether to block the source, because some legitimate channels are genuinely that busy. Blocked sources are rejected at the edge, before they reach the queue.

## What I'd tell myself earlier

A FIFO queue gives you ordering inside a group. It does not give you fairness across groups once the backlog is large enough, so anything that lets one group grow without limit is a shared outage waiting to happen.

Retries belong to the caller's time budget. A retry policy that is sensible for a web request is wrong inside a queue consumer whose message comes back after eight minutes.

Two bots that each reply to messages will reply to each other. Any automatic response needs a way to notice it is talking to a machine.

And an alarm that is already firing tells you nothing about the next incident.
