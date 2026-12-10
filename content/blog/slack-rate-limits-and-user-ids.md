---
title: "Slack Rate Limits, and Why Users Are Keyed on IDs, Not Emails"
description: "A user-sync cron that hit Slack's rate limits on large workspaces, and a quieter bug that created a duplicate user whenever someone changed their email."
date: "2022-03-30"
tags: ["slack", "crons", "rate-limits", "data-modeling"]
published: true
---

ClearFeed needs to know who people are: their names, avatars and which company they belong to. In early 2022 we got that from Slack in two places. A cron synced users for each workspace, and message processing looked up anyone it didn't recognise. Two bugs in March of that year came from those two paths, and both changed how I've handled external identities since.

## Calling `users.info` in a loop

I found the first while debugging something else. We were calling Slack's `users.info` for a lot of messages while working out who had responded to a request, because those users weren't stored in our database. The sync cron had the same pattern at a larger scale: it called `users.info` for every external user in a workspace. For a workspace with more than about a hundred of them, Slack rate-limited the cron before it finished.

The fix was to stop trying to finish in one run. Each cron cycle now syncs a hundred external users for a workspace, and the next cycle picks up from where it stopped. After the last page it starts again from the first. A large workspace takes a few cycles to refresh completely, which is fine for names and avatars.

Storing those profiles also meant message processing could look people up locally instead of calling Slack on the hot path.

## The user who changed their email

The second bug was quieter. Our sync matched Slack users to ClearFeed users by email. When someone changed their email in Slack, the next sync didn't find a match and created a new user. From then on, that person existed twice, with their history split across both.

The fix was to match on what doesn't change. Slack's user ID stays the same for the life of the account, so the sync now compares the Slack user ID with the external ID stored on the profile, and email becomes just another field to update. Cleaning up the duplicates took two more fixes, including one for profiles where several records shared an email.

## What I took from it

- For per-item APIs with rate limits, page through them across cron runs with a cursor that wraps around, rather than trying to finish in one pass.
- Cache external profiles locally so the hot path doesn't depend on someone else's rate limit.
- Key identities on the provider's immutable ID, never on email. Emails change, and two accounts can share one.
