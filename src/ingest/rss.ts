import Parser from "rss-parser";
import { fetchText } from "./http";
import { cleanRssTail } from "../lib/copytext";
import { clip, firstSentence } from "../lib/sanitize";
import { itemId } from "../lib/hash";
import { inferTopics } from "./topics";
import type { HubItem } from "../lib/types";
import type { FeedSource } from "./sources";

const parser = new Parser({ timeout: 25000 });

type JsonFeed = {
  items?: {
    id?: string;
    url?: string;
    title?: string;
    summary?: string;
    content_text?: string;
    date_published?: string;
  }[];
};

function toIso(value?: string): string {
  if (!value) return new Date().toISOString();
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return new Date().toISOString();
  return date.toISOString();
}

export async function readFeed(source: FeedSource): Promise<HubItem[]> {
  if (source.kind === "jsonfeed") {
    const raw = await fetchText(source.url);
    const feed = JSON.parse(raw) as JsonFeed;
    return (feed.items ?? []).flatMap((entry) => {
      const url = entry.url;
      const title = entry.title?.trim();
      if (!url || !title) return [];
      const body = cleanRssTail(entry.content_text || entry.summary || title);
      return [makeBlogItem(source, title, url, toIso(entry.date_published), body)];
    });
  }

  const xml = await fetchText(source.url);
  const feed = await parser.parseString(xml);
  return (feed.items ?? []).flatMap((entry) => {
    const url = entry.link || entry.guid;
    const title = entry.title?.trim();
    if (!url || !title) return [];
    // Full content is longer than the snippet, so Radar can quote more than a lead.
    const body = cleanRssTail(entry.content || entry.contentSnippet || entry.summary || title);
    return [makeBlogItem(source, title, url, toIso(entry.isoDate || entry.pubDate), body)];
  });
}

function makeBlogItem(source: FeedSource, title: string, url: string, publishedAt: string, body: string): HubItem {
  const excerpt = clip(body || title, 420);
  return {
    id: itemId(source.id, url),
    kind: "blog",
    sourceId: source.id,
    sourceName: source.name,
    title,
    url,
    publishedAt,
    company: source.company,
    topics: inferTopics(`${title} ${excerpt}`),
    excerpt,
    body: clip(body || title, 4000),
    quote: firstSentence(body || title),
    lang: "en",
  };
}
