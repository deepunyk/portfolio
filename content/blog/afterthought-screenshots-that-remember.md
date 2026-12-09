---
title: "Afterthought: Screenshots That Remember"
description: "A weekend desktop app that watches my screenshot folder, reads each capture with a vision model, and turns the ones that matter into tasks with reminders."
date: "2025-10-26"
tags: ["side-project", "rust", "tauri", "ai"]
published: true
---

I take a lot of screenshots. A bug someone reported, a graph during an incident, a line from a design doc, a flight time. I almost never open the folder again. It's full of files named like `Screenshot 2025-09-14 223104.png`, and the only one I can ever find is the newest.

So one Saturday morning in October I started [Afterthought](https://github.com/deepunyk/afterthought). The first commit is at 8:44 a.m. By the end of Sunday it watched my screenshot folder, read each new capture with a vision model, filed it under a category, pulled out a task if there was one, and reminded me about it. I spent the next few evenings making it something I'd actually keep open.

## What it does

It's a desktop app built with Tauri: Rust for the backend, React for the UI, SQLite for storage. Everything lives on my machine. A screenshot only leaves it when it's sent to OpenAI for analysis. The screenshots in this post use example captures I made up, so my own folder stays private.

When a new image lands in a watched folder, a small prompt asks whether it should go in the vault. The first version imported everything automatically. I added the prompt late on the first night, because half of what I screenshot is a meme or something I'm sending to someone and will never need again. Auto-importing all of it made the vault as useless as the folder.

![The New Image Detected prompt showing a sprint retro board, with an optional notes box and Skip or Add to Vault buttons](/blog/afterthought/pending.webp "The prompt for a new screenshot. Notes typed here, like “follow up Monday”, go to the model along with the image.")

Once accepted, the image goes on a background queue. The model gets the image and a prompt, and returns JSON: the visible text, a category, a short title and summary, and at most one task with a priority and a reminder time. Categories are mine. Each one has a description the model reads, a color, and a switch for whether it should produce tasks at all. "Receipts" never should. "Bugs" always should.

![The vault grid with screenshots tagged Bugs, Work, Receipts, Travel, Ideas and Memes](/blog/afterthought/vault.webp "The vault. Every accepted screenshot, filed under a category the model picked.")

![Editing the Receipts category: a prompt telling the model to extract vendor, date and total, and the create-tasks checkbox turned off](/blog/afterthought/category.webp "A category is a name, a color and a prompt the model reads. Receipts never create tasks.")

## One task per screenshot

The first version asked for "any actionable tasks", and the model was generous. A screenshot of a review with a few comments became a few tasks. A board screenshot became a backlog. I'd open the app to a list longer than the one I was trying to escape.

By Sunday morning the prompt said, in capitals, to create exactly one task per screenshot and fold everything else into its description. That turned out to match how I actually use screenshots. I take one because there's one thing I need to come back to, even when the image shows ten.

![Detail view of a terminal screenshot with a webhook signature error, its extracted text, a note, and one related high-priority task](/blog/afterthought/detail.webp "One screenshot, one task. A stack trace becomes a single high-priority fix, with the extracted text kept alongside.")

## Reminders that know what time it is

I wanted to screenshot a message that says "can you send this by Thursday" and get a reminder on Thursday without typing anything. The model can read "Thursday" fine. What it doesn't know is what today is, or which timezone I'm in.

So every request carries the current local time, both as ISO 8601 and in plain words, and the prompt tells the model to calculate every reminder from that. Without it, the model guesses today's date from whatever it last saw in training, and "EOD" has no timezone to belong to. With it, the reminders were right often enough that I stopped double-checking them. Native notifications fire when one is due, and clicking one opens the task with its screenshot beside it.

![The task list sorted by priority, each task with a category, a due date and a reminder](/blog/afterthought/tasks.webp "The task list. Due dates and reminders come from the screenshot, like a flight's check-in window or a “by Friday” in a message.")

## Search

Plain text search over the OCR output works when I remember a word that was in the image. Mostly I don't. I remember "that error about the webhook signature" or "the pricing table from that call."

Each processed screenshot gets an embedding of its extracted text, stored in SQLite next to the row. A search embeds the query and computes cosine similarity against every stored vector in Rust. No vector database, no index, just a loop. With a few thousand screenshots it comes back faster than the search box finishes animating, and I'd rather have that than another service to run on a laptop. If I ever have a hundred thousand screenshots I'll have other problems.

![Search for 'that webhook error' returning the webhook signature task first](/blog/afterthought/search.webp "A vague query is enough. “that webhook error” brings back the task that came from the stack trace.")

## The queue

Importing an old folder means hundreds of images at once, so the processor was rate-limited from the first commit: it keeps a sliding window of recent request times and sleeps when it hits the limit. A failed job retries up to three times and then stays failed, visible in the vault, so I can run it again by hand once I'm back online. I didn't want something that silently retried forever on a plane.

## What I'd change

It only talks to OpenAI. I'd like it to run on a local model so nothing leaves the machine, and the provider is the main thing I'd make swappable. On Windows the notification action buttons don't work, which is a Tauri limitation I couldn't get around.

Mostly, though, it does the one thing I built it for. The screenshot folder is still a mess. I just don't have to look at it anymore.

*Update: installers for macOS, Windows and Linux are on the [releases page](https://github.com/deepunyk/afterthought/releases/latest). You'll need your own OpenAI API key.*
