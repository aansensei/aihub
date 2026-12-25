import { firstSentence, clip } from "../lib/sanitize";
import { sha1 } from "../lib/hash";
import type { HubItem, RadarCluster, RadarItem } from "../lib/types";

const PROBLEM_HINTS = [
  "latency", "cost", "scale", "scaling", "bottleneck", "fail", "failure", "outage",
  "hallucin", "eval", "safety", "privacy", "security", "cold start", "throughput",
  "memory", "gpu", "serving", "retrieval", "drift", "bias", "alignment", "reliab",
  "challenge", "problem", "need", "hard", "slow", "expensive", "incident",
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

export function extractRadar(items: HubItem[]): { radar: RadarItem[]; clusters: RadarCluster[] } {
  const radar: RadarItem[] = [];
  for (const item of items) {
    if (item.kind !== "blog" && item.kind !== "job") continue;
    const text = `${item.title}. ${item.body}`;
    if (!looksLikeProblem(text) && !item.hiringSignal) continue;
    const quote = item.quote && quoteInSource(item.quote, text) ? item.quote : firstSentence(item.body || item.title);
    if (!quoteInSource(quote, text) && !quoteInSource(quote, item.title)) continue;
    const company = item.company || item.sourceName;
    const problem = clip(item.title, 180);
    radar.push({
      id: `radar-${item.id}`,
      clusterId: "",
      company,
      problem,
      whyPain: item.hiringSignal
        ? "Hiring signal: the company is staffing this area."
        : clip(item.excerpt, 220),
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
