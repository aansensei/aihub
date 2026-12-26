import { describe, expect, it } from "vitest";
import { buildDigest, inLastDays, pickDigestRadar, pickWorthReading, sameText } from "../src/lib/digest";
import type { HubItem, RadarItem } from "../src/lib/types";

function item(partial: Partial<HubItem> & Pick<HubItem, "id" | "kind" | "title" | "url" | "publishedAt">): HubItem {
  return {
    sourceId: partial.sourceId ?? partial.kind,
    sourceName: partial.sourceName ?? partial.kind,
    excerpt: partial.excerpt ?? partial.title,
    body: partial.body ?? partial.title,
    topics: partial.topics ?? ["general"],
    lang: "en",
    ...partial,
  };
}

function card(partial: Partial<RadarItem> & Pick<RadarItem, "id" | "company" | "problem" | "url" | "itemId">): RadarItem {
  return {
    clusterId: "c1",
    whyPain: "unknown",
    tried: "unknown",
    missing: "unknown",
    skills: ["systems"],
    developerMove: "Reproduce the constraint.",
    quote: partial.quote ?? partial.problem,
    sourceId: "blog",
    confidence: "medium",
    claimKind: "company",
    ...partial,
  };
}

describe("digest selection", () => {
  it("treats a trailing period as the same quote", () => {
    expect(sameText("Reducing Rollout Bottlenecks.", "Reducing Rollout Bottlenecks")).toBe(true);
  });

  it("keeps at most two radar cards per company and only the last seven days", () => {
    const catalog = [
      item({ id: "n1", kind: "blog", title: "NVIDIA one", url: "https://n.example/1", publishedAt: "2026-12-24T00:00:00.000Z", company: "NVIDIA" }),
      item({ id: "n2", kind: "blog", title: "NVIDIA two", url: "https://n.example/2", publishedAt: "2026-12-23T00:00:00.000Z", company: "NVIDIA" }),
      item({ id: "n3", kind: "blog", title: "NVIDIA three", url: "https://n.example/3", publishedAt: "2026-12-22T00:00:00.000Z", company: "NVIDIA" }),
      item({ id: "o1", kind: "blog", title: "OpenAI now", url: "https://o.example/1", publishedAt: "2026-12-21T00:00:00.000Z", company: "OpenAI" }),
      item({ id: "old", kind: "blog", title: "March 20 ChatGPT outage", url: "https://o.example/old", publishedAt: "2023-03-24T07:00:00.000Z", company: "OpenAI" }),
    ];
    const cards = [
      card({ id: "r1", company: "NVIDIA", problem: "A", url: catalog[0].url, itemId: "n1" }),
      card({ id: "r2", company: "NVIDIA", problem: "B", url: catalog[1].url, itemId: "n2" }),
      card({ id: "r3", company: "NVIDIA", problem: "C", url: catalog[2].url, itemId: "n3" }),
      card({ id: "r4", company: "OpenAI", problem: "D", url: catalog[3].url, itemId: "o1" }),
      card({ id: "r5", company: "OpenAI", problem: "Old outage", url: catalog[4].url, itemId: "old" }),
    ];
    const picked = pickDigestRadar(cards, catalog, "2026-12-25T23:05:41.773Z");
    expect(picked.map((row) => row.title)).toEqual(["NVIDIA one", "NVIDIA two", "OpenAI now"]);
    expect(picked.filter((row) => row.company === "NVIDIA")).toHaveLength(2);
  });

  it("picks five mixed worth-reading items and skips anonymous Hugging Face models", () => {
    const catalog = [
      item({ id: "p1", kind: "paper", title: "A paper", url: "https://arxiv.org/1", publishedAt: "2026-12-24T00:00:00.000Z", sourceName: "arXiv cs.AI" }),
      item({ id: "b1", kind: "blog", title: "Lab post", url: "https://openai.com/1", publishedAt: "2026-12-23T00:00:00.000Z", company: "OpenAI", sourceName: "OpenAI" }),
      item({ id: "m1", kind: "model", title: "OpenAI: GPT-6.2 Cyber", url: "https://openrouter.ai/1", publishedAt: "2026-12-22T00:00:00.000Z", company: "openai", sourceName: "OpenRouter" }),
      item({ id: "t1", kind: "tech", title: "A tool", url: "https://news.example/1", publishedAt: "2026-12-25T00:00:00.000Z", sourceName: "Hacker News" }),
      item({ id: "p2", kind: "paper", title: "Another paper", url: "https://arxiv.org/2", publishedAt: "2026-12-21T00:00:00.000Z", sourceName: "arXiv cs.LG" }),
      item({ id: "hf", kind: "model", title: "anon/model", url: "https://hf.example/1", publishedAt: "2026-12-25T00:00:00.000Z", sourceName: "Hugging Face Models", company: "anon" }),
    ];
    const picked = pickWorthReading(catalog, "2026-12-25T23:05:41.773Z");
    expect(picked).toHaveLength(5);
    expect(new Set(picked.map((row) => row.kind))).toEqual(new Set(["paper", "blog", "model", "tech"]));
    expect(picked.some((row) => row.id === "hf")).toBe(false);
  });

  it("records the seven-day window from the catalog timestamp", () => {
    const pack = buildDigest([], [], "2026-12-25T23:05:41.773Z");
    expect(pack.to).toBe("2026-12-25T23:05:41.773Z");
    expect(pack.from.startsWith("2026-12-18")).toBe(true);
    expect(inLastDays("2026-12-18T16:45:08.000Z", "2026-12-25T23:05:41.773Z")).toBe(true);
    expect(inLastDays("2023-03-24T07:00:00.000Z", "2026-12-25T23:05:41.773Z")).toBe(false);
  });
});
