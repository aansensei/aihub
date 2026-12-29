import Parser from "rss-parser";
import { fetchJson, fetchText, sleep } from "./http";
import { cleanRssTail } from "../lib/copytext";
import { clip, firstSentence } from "../lib/sanitize";
import { itemId } from "../lib/hash";
import { inferTopics } from "./topics";
import { ARXIV_CATS } from "./sources";
import type { HubItem } from "../lib/types";

const parser = new Parser({ timeout: 25000 });

type HfPaperFields = {
  id?: string;
  title?: string;
  summary?: string;
  publishedAt?: string;
  authors?: { name?: string }[];
};

type HfPaper = HfPaperFields & { paper?: HfPaperFields };

function arxivUrl(id: string): string {
  return `https://arxiv.org/abs/${id.replace(/v\d+$/, "")}`;
}

export async function fetchArxivCategory(cat: string): Promise<HubItem[]> {
  // arXiv asks for at most one request every 3 seconds.
  await sleep(3000);
  const since = new Date(Date.now() - 14 * 24 * 3600 * 1000);
  const stamp = (d: Date) =>
    `${d.getUTCFullYear()}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}0000`;
  const query = encodeURIComponent(`cat:${cat} AND submittedDate:[${stamp(since)} TO ${stamp(new Date())}]`);
  const url = `https://export.arxiv.org/api/query?search_query=${query}&start=0&max_results=80&sortBy=submittedDate&sortOrder=descending`;
  const xml = await fetchText(url, 40000);
  const feed = await parser.parseString(xml);
  return (feed.items ?? []).flatMap((entry) => {
    const link = entry.link || entry.id;
    const title = entry.title?.replace(/\s+/g, " ").trim();
    if (!link || !title) return [];
    const body = cleanRssTail(entry.contentSnippet || entry.content || entry.summary || title);
    const publishedAt = entry.isoDate || entry.pubDate || new Date().toISOString();
    return [{
      id: itemId(`arxiv-${cat}`, link),
      kind: "paper" as const,
      sourceId: `arxiv-${cat}`,
      sourceName: `arXiv ${cat}`,
      title,
      url: link,
      publishedAt: new Date(publishedAt).toISOString(),
      authors: entry.creator ? [String(entry.creator)] : undefined,
      topics: inferTopics(`${title} ${body} ${cat}`),
      excerpt: clip(body, 420),
      body: clip(body, 4000),
      quote: firstSentence(body),
      lang: "en" as const,
    }];
  });
}

export async function fetchArxivRssFallback(cat: string): Promise<HubItem[]> {
  await sleep(3000);
  const xml = await fetchText(`https://rss.arxiv.org/rss/${cat}`);
  const feed = await parser.parseString(xml);
  return (feed.items ?? []).flatMap((entry) => {
    const link = entry.link || entry.guid;
    const title = entry.title?.replace(/\s+/g, " ").trim();
    if (!link || !title) return [];
    const body = cleanRssTail(entry.contentSnippet || entry.content || title);
    return [{
      id: itemId(`arxiv-${cat}`, link),
      kind: "paper" as const,
      sourceId: `arxiv-${cat}`,
      sourceName: `arXiv ${cat}`,
      title,
      url: link,
      publishedAt: new Date(entry.isoDate || entry.pubDate || Date.now()).toISOString(),
      topics: inferTopics(`${title} ${body} ${cat}`),
      excerpt: clip(body, 420),
      body: clip(body, 4000),
      quote: firstSentence(body),
      lang: "en" as const,
    }];
  });
}

export async function fetchHfDailyPapers(): Promise<HubItem[]> {
  const rows = await fetchJson<HfPaper[]>("https://huggingface.co/api/daily_papers");
  return rows.flatMap((row) => {
    const paper = row.paper ?? row;
    const id = paper.id;
    const title = paper.title?.trim();
    if (!id || !title) return [];
    const url = arxivUrl(id);
    const body = cleanRssTail(paper.summary || title);
    const authors = paper.authors?.map((author) => author.name || "").filter(Boolean);
    return [{
      id: itemId("hf-daily", url),
      kind: "paper" as const,
      sourceId: "hf-daily",
      sourceName: "Hugging Face Daily Papers",
      title,
      url,
      publishedAt: new Date(paper.publishedAt || row.publishedAt || Date.now()).toISOString(),
      authors,
      topics: inferTopics(`${title} ${body}`),
      excerpt: clip(body, 420),
      body: clip(body, 4000),
      quote: firstSentence(body),
      lang: "en" as const,
    }];
  });
}

export { ARXIV_CATS };
