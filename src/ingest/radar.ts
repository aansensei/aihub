import { clip } from "../lib/sanitize";
import { sha1 } from "../lib/hash";
import { inferTopics } from "./topics";
import type { HubItem, RadarCluster, RadarItem } from "../lib/types";

const STRONG_HINTS = [
  "bottleneck",
  "outage",
  "cold start",
  "does not scale",
  "too slow",
  "too expensive",
  "still missing",
  "unsolved",
  "unable to",
  "memory pressure",
  "eval gap",
  "high latency",
  "latency bottleneck",
  "fails to",
  "failed to",
  "cannot simply",
  "cannot establish",
  "root cause",
  "downtime",
];

const WEAK_HINTS = ["cannot", "limitation", "limitations", "incident", "hallucin", "we need"];

const TRIED_HINTS = ["we built", "we use", "we added", "we ship", "our system", "the team added", "we introduced", "we put", "we deployed"];

const MISSING_HINTS = ["still missing", "remains", "lack", "not yet", "unsolved", "cannot yet", "open problem", "still cannot", "left unsolved"];

const SKIP_TITLE =
  /^(introducing|announcing|meet|understanding|teaching with)\b|how it works|benefits, and limitations|you cannot win|beyond the bottleneck/i;

const BOILERPLATE = [
  /the post .+ appeared first on .+$/i,
  /\s*source$/i,
  /learn what happened.*$/i,
];

/** Quotes must appear in the source text after whitespace is normalized. */
export function quoteInSource(quote: string, source: string): boolean {
  const q = quote.replace(/\s+/g, " ").trim().toLowerCase();
  const s = source.replace(/\s+/g, " ").trim().toLowerCase();
  return q.length >= 12 && s.includes(q);
}

function cleanText(text: string): string {
  let out = text.replace(/\s+/g, " ").trim();
  for (const rule of BOILERPLATE) out = out.replace(rule, "").trim();
  return out;
}

function sentences(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of cleanText(text)
    .split(/(?<=[.!?])\s+/)
    .map((piece) => piece.replace(/\s+/g, " ").trim())
    .filter((piece) => piece.length >= 24)) {
    const key = part.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(part);
  }
  return out;
}

function hasHint(text: string, hints: string[]): boolean {
  const hay = text.toLowerCase();
  return hints.some((hint) => {
    if (hint.includes(" ")) return hay.includes(hint);
    // Short stems must start on a word boundary so "lack" does not match "Blackwell".
    return new RegExp(`\\b${hint.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "i").test(hay);
  });
}

function usableSentence(part: string): boolean {
  if (/\b(delivers|enables|introducing|newest|unveil|cuts incident|investigate incidents)\b/i.test(part)) return false;
  if (/incident responders|investigating misalignment incidents|security incident during/i.test(part) && !hasHint(part, STRONG_HINTS)) {
    return false;
  }
  if (/^(in this post|here we|this post|here is)\b/i.test(part)) return false;
  return true;
}

export function problemSentence(text: string): string | undefined {
  const parts = sentences(text);
  const strong = parts.find((part) => hasHint(part, STRONG_HINTS) && usableSentence(part));
  if (strong) return strong;
  return parts.find((part) => hasHint(part, WEAK_HINTS) && usableSentence(part) && /\b(outage|failure|bug|risk|cost|slow|lack|gap)\b/i.test(part));
}

function otherSentence(text: string, hints: string[], skip: string): string | undefined {
  return sentences(text).find((part) => part !== skip && hasHint(part, hints) && usableSentence(part));
}

function nextSentence(text: string, current: string): string | undefined {
  const parts = sentences(text);
  const index = parts.findIndex((part) => part === current);
  const next = index >= 0 ? parts[index + 1] : undefined;
  if (!next || next === current) return undefined;
  if (/appeared first on/i.test(next) || !usableSentence(next)) return undefined;
  return next;
}

function clusterKey(card: RadarItem): string {
  const hay = `${card.problem} ${card.quote}`.toLowerCase();
  const hit = STRONG_HINTS.find((hint) => hay.includes(hint)) || WEAK_HINTS.find((hint) => hay.includes(hint));
  return hit || card.skills[0] || "general";
}

function headingFor(item: HubItem, found: string): string {
  const title = cleanText(item.title);
  // Prefer the title only when it already names the constraint.
  if (title.length >= 18 && title.length <= 140 && (hasHint(title, STRONG_HINTS) || hasHint(title, WEAK_HINTS))) {
    return clip(title, 140);
  }
  return clip(found, 180);
}

function developerMove(found: string, hiring: boolean): string {
  if (hiring) return "Read the job post and map the required skills to a small public demo.";
  const hay = found.toLowerCase();
  if (hay.includes("outage") || hay.includes("downtime")) return "Write a short postmortem checklist from the public notes and test one recovery step.";
  if (hay.includes("cold start")) return "Measure cold-start time on a small replica and publish the numbers.";
  if (hay.includes("bottleneck") || hay.includes("latency")) return "Reproduce the constraint in a small benchmark and publish the numbers.";
  return "Reproduce the constraint in a small benchmark and publish the numbers.";
}

function evidenceScore(card: RadarItem, item: HubItem): number {
  let score = 0;
  if (card.whyPain !== "unknown") score += 3;
  if (card.tried !== "unknown") score += 2;
  if (card.missing !== "unknown") score += 2;
  if (item.body.length > 180) score += 1;
  if (hasHint(`${card.problem} ${card.quote}`, STRONG_HINTS)) score += 3;
  const ageDays = (Date.now() - Date.parse(item.publishedAt)) / 86400000;
  if (Number.isFinite(ageDays)) score += Math.max(0, 4 - ageDays / 40);
  return score;
}

export function extractRadar(items: HubItem[]): { radar: RadarItem[]; clusters: RadarCluster[] } {
  const ranked: { card: RadarItem; score: number }[] = [];

  for (const item of items) {
    if (item.kind !== "blog" && item.kind !== "job") continue;
    const text = cleanText(`${item.title}. ${item.body}`);
    if (item.kind === "job") {
      if (!item.hiringSignal) continue;
      const roleLine = sentences(item.body).find((part) => /\b(you will|in this role|looking for)\b/i.test(part) && quoteInSource(part, text));
      const quote = roleLine || sentences(item.body).find((part) => quoteInSource(part, text)) || item.title;
      if (!quoteInSource(quote, text) && !quoteInSource(quote, item.title)) continue;
      ranked.push({
        score: 0,
        card: {
          id: `radar-${item.id}`,
          clusterId: "",
          company: item.company || item.sourceName,
          problem: clip(item.title, 180),
          whyPain: "Hiring signal: the company is staffing this area.",
          tried: "unknown",
          missing: "unknown",
          skills: inferTopics(item.title),
          developerMove: developerMove(item.title, true),
          quote,
          url: item.url,
          sourceId: item.sourceId,
          itemId: item.id,
          confidence: "low",
          claimKind: "company",
          hiringSignal: true,
          publishedAt: item.publishedAt,
        },
      });
      continue;
    }

    if (SKIP_TITLE.test(item.title) && !problemSentence(item.body)) continue;
    if (/\b(address bottlenecks|new papers from)\b/i.test(`${item.title} ${item.body}`) && !/\b(we |our )\b/i.test(item.body)) continue;
    const found = problemSentence(item.body) || problemSentence(text);
    if (!found) continue;
    const quote = quoteInSource(found, text) ? found : item.quote && quoteInSource(item.quote, text) ? item.quote : "";
    if (!quote) continue;
    const pain = nextSentence(item.body, found) || nextSentence(text, found);
    const distinctPain = pain && pain !== found && !pain.toLowerCase().includes(found.toLowerCase().slice(0, 48)) ? pain : undefined;
    const tried = otherSentence(text, TRIED_HINTS, found);
    const missing = otherSentence(text, MISSING_HINTS, found);
    const card: RadarItem = {
      id: `radar-${item.id}`,
      clusterId: "",
      company: item.company || item.sourceName,
      problem: headingFor(item, found),
      whyPain: clip(distinctPain || "unknown", 220),
      tried: clip(tried || "unknown", 220),
      missing: clip(missing || "unknown", 220),
      skills: item.topics,
      developerMove: developerMove(found, false),
      quote,
      url: item.url,
      sourceId: item.sourceId,
      itemId: item.id,
      confidence: item.body.length > 180 ? "medium" : "low",
      claimKind: "company",
      hiringSignal: false,
      publishedAt: item.publishedAt,
    };
    ranked.push({ card, score: evidenceScore(card, item) });
  }

  ranked.sort((a, b) => {
    const hiring = Number(Boolean(a.card.hiringSignal)) - Number(Boolean(b.card.hiringSignal));
    if (hiring) return hiring;
    return b.score - a.score;
  });

  const radar = ranked.map((row) => row.card);
  const groups = new Map<string, RadarItem[]>();
  for (const card of radar) {
    const key = clusterKey(card);
    const list = groups.get(key) ?? [];
    list.push(card);
    groups.set(key, list);
  }

  const clusters: RadarCluster[] = [];
  for (const [topic, cards] of groups) {
    const id = `cluster-${sha1(topic).slice(0, 8)}`;
    const companies = [...new Set(cards.map((card) => card.company))];
    for (const card of cards) card.clusterId = id;
    clusters.push({
      id,
      title: topic,
      companies,
      itemIds: cards.map((card) => card.id),
    });
  }

  return { radar, clusters };
}
