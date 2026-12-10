# Portfolio Site

Deepak Nayak's personal site and blog, deepaknayak.online. Next.js App Router with file-based content.

## Stack

- Next.js 16 + TypeScript
- Tailwind CSS v4
- Markdown blog posts with `gray-matter`, `react-markdown`, `remark-gfm`

## Run Locally

```bash
npm install
npm run dev
```

App runs at `http://localhost:3000`.

## Content Model

- Home page, featured posts and topics: `app/page.tsx`, `content/site.ts`
- Pages (CV, Now, Projects, Uses, How I work): `content/pages/*.md`
- Case studies: `content/work/*.md`
- Blog posts: `content/blog/*.md`, images in `public/blog/<post>/`
- Short notes: `content/notes/*.md`
- Posts published elsewhere: `content/external-writing.ts`

Writing rules are in `PORTFOLIO_CONTENT.md`; read it before changing any copy.

Each post uses front matter:

```md
---
title: "Post Title"
description: "Short summary"
date: "2026-03-31"
tags: ["backend", "ai"]
published: true
---
```

## Maintenance Flow

1. Update experience in `content/pages/cv.md` and profile details in `content/site.ts`.
2. Add a markdown post file in `content/blog`.
3. Run `npm run lint` and `npm run build` before deploying.

## Optional Environment

- `NEXT_PUBLIC_SITE_URL`: overrides the sitemap base URL (defaults to `siteUrl` in `content/site.ts`).
