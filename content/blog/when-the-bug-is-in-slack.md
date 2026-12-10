---
title: "When the Bug Is in Slack"
description: "Messages we posted with a custom name and avatar showed our app's identity on Slack for iOS. Getting it fixed meant proving it wasn't us, narrowing it down, and following up until Slack shipped a fix."
date: "2024-12-23"
tags: ["slack", "integrations", "debugging"]
published: true
---

ClearFeed often posts a message into Slack on someone's behalf. When an agent replies from our dashboard, the reply should look like it came from that agent, with their name and photo, not from the ClearFeed app. Slack supports this through `chat.postMessage` with a custom `username` and `icon_url`, using the `chat:write.customize` scope.

In December 2024 several customers reported that these messages showed up as the ClearFeed app instead. It affected every message we posted with a custom name and image. For a product whose whole point is that replies land in the same place and look natural, that mattered.

## Is it us?

The first question with any integration bug is whose bug it is. Comparing clients narrowed it down: the custom name and avatar were missing only in the Slack app on iOS, and showed correctly on Android.

I found a community thread from an automation platform's users describing the same behaviour about two years earlier. So it wasn't new, and it wasn't specific to us.

## Getting it to the right people

I raised a ticket with Slack's support, with the fact that only iOS was affected. Their reply confirmed it was a known issue on their side, escalated to engineering.

Then it went quiet, so I kept following up. A few days later I emailed support again and got an answer the same morning: Slack had fixed it in version 24.12.21 of the iOS app. The timing was funny. I'd just connected with their iOS lead on LinkedIn and was typing a message to ask for an ETA when the email arrived.

Slack's first response had taken about three days. Later replies came in under half a day. After customers updated the app, it was fixed.

## What I took from it

- Before escalating, rule yourself out. Show that your payload is unchanged and narrow the bug to a specific client or platform.
- Search for others hitting the same thing. A two-year-old report tells you it's a platform bug, and helps the platform's support find it.
- A clear, reproducible report gets prioritised much faster than "it's broken for our customers".
- Keep following up. A small company can still get a fix from a large platform if the report is good and someone keeps asking.
