import { getEntries, getEntry } from "@/lib/content";

export type WorkData = { title: string; summary: string; role: string; period: string; order: number };

export function getWorkEntries() {
  return getEntries<WorkData>("work").sort((a, b) => a.data.order - b.data.order);
}

export function getWork(slug: string) {
  return getEntry<WorkData>("work", slug);
}
