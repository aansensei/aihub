import { clip } from "../lib/sanitize";
import { sha1 } from "../lib/hash";
import type { HubItem, RadarCluster, RadarItem } from "../lib/types";

const PROBLEM_HINTS = [
  "latency", "bottleneck", "outage", "hallucin", "privacy", "security",
  "cold start", "throughput", "incident", "challenge", "problem",
  "failure", "limitation", "does not scale", "too slow", "too expensive",
  "we need", "still missing", "unsolved", "cannot", "unable to",
  "reliab", "alignment", "eval gap", "memory pressure",
];

/** Quotes must appear in the source text after whitespace is normalized. */
export function quoteInSource(quote: string, source: string): boolean {
  const q = quote.replace(/\s+/g, " ").trim().toLowerCase();
  const s = source.replace(/\s+/g, " ").trim().toLowerCase();
  return q.length >= 12 && s.includes(q);
}

function looksLikeProblem(text: string): boolean {
  const hay = text.toLowerCase();
  return PROBLEM_HINTS.some((hint) => hay.includes(hint));
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter((part) => part.length >= 24);
}

export function problemSentence(text: string): string | undefined {
  return sentences(text).find((part) => looksLikeProblem(part));
}

export function extractRadar(items: HubItem[]): { radar: RadarItem[]; clusters: RadarCluster[] } {
  const radar: RadarItem[] = [];
  for (const item of items) {
    if (item.kind !== "blog" && item.kind !== "job") continue;
    const text = `${item.title}. ${item.body}`;
    const found = problemSentence(text);
    if (item.kind === "blog" && !found) continue;
    if (item.kind === "job" && !item.hiringSignal) continue;
    const quote = item.quote && quoteInSource(item.quote, text) ? item.quote : found || item.title;
    if (!quoteInSource(quote, text) && !quoteInSource(quote, item.title)) continue;
    const company = item.company || item.sourceName;
    const problem = clip(item.hiringSignal ? item.title : found || item.title, 180);
    radar.push({
      id: `radar-${item.id}`,
      clusterId: "",
      company,
      problem,
      whyPain: item.hiringSignal
        ? "Hiring signal: the company is staffing this area."
        : clip(found || item.excerpt, 220),
      tried: clip(item.excerpt, 220),
      missing: "unknown",
      skills: item.topics,
      developerMove: item.hiringSignal
        ? "Read the job post and map the required skills to a small public demo."
        : "Reproduce the constraint in a small benchmark and publish the numbers.",
      quote,
      url: item.url,
      sourceId: item.sourceId,
      itemId: item.id,
      confidence: item.hiringSignal ? "low" : "medium",
      claimKind: "company",
      hiringSignal: item.hiringSignal,
    });
  }

  const groups = new Map<string, RadarItem[]>();
  for (const card of radar) {
    const key = card.skills[0] || "general";
    const list = groups.get(key) ?? [];
    list.push(card);
    groups.set(key, list);
  }

  const clusters: RadarCluster[] = [];
  for (const [topic, cards] of groups) {
    const id = `cluster-${sha1(topic).slice(0, 8)}`;
    const companies = [...new Set(cards.map((c) => c.company))];
    for (const card of cards) card.clusterId = id;
    clusters.push({
      id,
      title: topic,
      companies,
      itemIds: cards.map((c) => c.id),
    });
  }

  return { radar, clusters };
}
