import type { HubItem } from "./types";

function uniqueById(items: HubItem[]): HubItem[] {
  const seen = new Set<string>();
  const out: HubItem[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

/** Front page prefers dated blog posts, then fills from other non-job items. */
export function pickFrontPage(items: HubItem[], limit = 12): HubItem[] {
  const ranked = uniqueById(items)
    .filter((item) => item.kind !== "job")
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const blogs = ranked.filter((item) => item.kind === "blog");
  const rest = ranked.filter((item) => item.kind !== "blog");
  return uniqueById([...blogs, ...rest]).slice(0, limit);
}

export function pickRelated(item: HubItem, catalog: HubItem[], limit = 3): HubItem[] {
  const scored = catalog
    .filter((other) => other.id !== item.id && other.kind !== "job")
    .map((other) => {
      const shared = other.topics.filter((topic) => item.topics.includes(topic)).length;
      const score = shared * 3 + Number(other.sourceId === item.sourceId) * 2 + Number(other.kind === item.kind);
      return { other, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || b.other.publishedAt.localeCompare(a.other.publishedAt));
  // One slot for the same source, so a generic post still links across publishers.
  const ranked = uniqueById(scored.map((row) => row.other));
  const own = ranked.filter((other) => other.sourceId === item.sourceId);
  const outside = ranked.filter((other) => other.sourceId !== item.sourceId);
  const spare = outside.length ? own.slice(0, 1) : own;
  const picked = ranked.filter((other) => other.sourceId !== item.sourceId || spare.includes(other)).slice(0, limit);
  if (picked.length >= limit) return picked;
  const fill = catalog
    .filter((other) => other.id !== item.id && other.kind === item.kind && !picked.some((row) => row.id === other.id))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return uniqueById([...picked, ...fill]).slice(0, limit);
}
