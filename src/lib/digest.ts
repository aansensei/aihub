import type { HubItem, RadarItem } from "./types";

const MAJOR_LAB =
  /openai|anthropic|google|deepmind|meta|nvidia|microsoft|apple|amazon|xai|x\.ai|mistral|deepseek|qwen|moonshot|cohere/i;

export type DigestRadarCard = RadarItem & { title: string };

export type DigestPack = {
  radar: DigestRadarCard[];
  items: HubItem[];
  from: string;
  to: string;
};

/** Compare quotes and titles after spacing and punctuation are ignored. */
export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .replace(/\s+/g, " ")
    .replace(/[\p{P}\p{S}]+/gu, "")
    .trim()
    .toLowerCase();
}

export function sameText(a: string, b: string): boolean {
  return Boolean(a && b && normalizeText(a) === normalizeText(b));
}

export function inLastDays(iso: string, endIso: string, days = 7): boolean {
  const endDay = endIso.slice(0, 10);
  const atDay = iso.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(endDay) || !/^\d{4}-\d{2}-\d{2}$/.test(atDay)) return false;
  const start = new Date(`${endDay}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() - days);
  const startDay = start.toISOString().slice(0, 10);
  return atDay >= startDay && atDay <= endDay;
}

function itemDate(card: RadarItem, items: Map<string, HubItem>, byUrl: Map<string, HubItem>): string | undefined {
  return card.publishedAt || items.get(card.itemId)?.publishedAt || byUrl.get(card.url)?.publishedAt;
}

function articleTitle(card: RadarItem, items: Map<string, HubItem>, byUrl: Map<string, HubItem>): string {
  return items.get(card.itemId)?.title || byUrl.get(card.url)?.title || card.problem;
}

function isMajorLab(item: HubItem): boolean {
  return MAJOR_LAB.test(`${item.company ?? ""} ${item.sourceName}`);
}

function isAnonymousModel(item: HubItem): boolean {
  return item.kind === "model" && (item.sourceName === "Hugging Face Models" || !isMajorLab(item));
}

/** Pick five mixed catalog items from the digest window. */
export function pickWorthReading(items: HubItem[], endIso: string): HubItem[] {
  const recent = items
    .filter((item) => item.kind !== "job" && inLastDays(item.publishedAt, endIso) && !isAnonymousModel(item))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const picked: HubItem[] = [];
  const take = (predicate: (item: HubItem) => boolean) => {
    const hit = recent.find((item) => predicate(item) && !picked.some((row) => row.id === item.id));
    if (hit) picked.push(hit);
  };
  take((item) => item.kind === "paper");
  take((item) => item.kind === "blog" && isMajorLab(item));
  take((item) => item.kind === "model" && isMajorLab(item) && item.sourceName !== "Hugging Face Models" && !/\(batch\)/i.test(item.title));
  take((item) => item.kind === "tech");
  for (const item of recent) {
    if (picked.length >= 5) break;
    if (picked.some((row) => row.id === item.id)) continue;
    if (item.kind === "model") continue;
    picked.push(item);
  }
  return picked.slice(0, 5);
}

export function pickDigestRadar(cards: RadarItem[], catalog: HubItem[], endIso: string, limit = 8): DigestRadarCard[] {
  const byId = new Map(catalog.map((item) => [item.id, item]));
  const byUrl = new Map(catalog.map((item) => [item.url, item]));
  const dated = cards
    .filter((card) => !card.hiringSignal)
    .map((card) => ({ card, publishedAt: itemDate(card, byId, byUrl) }))
    .filter((row) => row.publishedAt && inLastDays(row.publishedAt, endIso))
    .sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));
  const counts = new Map<string, number>();
  const picked: DigestRadarCard[] = [];
  for (const row of dated) {
    const used = counts.get(row.card.company) ?? 0;
    if (used >= 2) continue;
    counts.set(row.card.company, used + 1);
    picked.push({
      ...row.card,
      publishedAt: row.publishedAt,
      title: articleTitle(row.card, byId, byUrl),
    });
    if (picked.length >= limit) break;
  }
  return picked;
}

export function buildDigest(cards: RadarItem[], catalog: HubItem[], generatedAt: string): DigestPack {
  const to = generatedAt;
  const start = new Date(`${generatedAt.slice(0, 10)}T00:00:00.000Z`);
  start.setUTCDate(start.getUTCDate() - 7);
  const from = start.toISOString();
  return {
    radar: pickDigestRadar(cards, catalog, to),
    items: pickWorthReading(catalog, to),
    from,
    to,
  };
}
