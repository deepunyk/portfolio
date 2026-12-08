import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

const contentRoot = path.join(process.cwd(), "content");

// Drafts (published: false) render in `next dev` so they can be previewed, never in a build.
const showDrafts = process.env.NODE_ENV === "development";

export type Entry<T> = {
  slug: string;
  data: T & { published?: boolean };
  content: string;
};

function readEntry<T>(dir: string, slug: string): Entry<T> | null {
  const filePath = path.join(contentRoot, dir, `${slug}.md`);
  if (!fs.existsSync(filePath)) {
    return null;
  }
  const { data, content } = matter(fs.readFileSync(filePath, "utf8"));
  const entry = { slug, data: data as Entry<T>["data"], content };
  return entry.data.published === false && !showDrafts ? null : entry;
}

export function getEntries<T>(dir: string): Entry<T>[] {
  const fullDir = path.join(contentRoot, dir);
  if (!fs.existsSync(fullDir)) {
    return [];
  }
  return fs
    .readdirSync(fullDir)
    .filter((fileName) => fileName.endsWith(".md"))
    .map((fileName) => readEntry<T>(dir, fileName.replace(/\.md$/, "")))
    .filter((entry): entry is Entry<T> => entry !== null);
}

export function getEntry<T>(dir: string, slug: string) {
  return readEntry<T>(dir, slug);
}
