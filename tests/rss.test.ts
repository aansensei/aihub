import { readFileSync } from "node:fs";
import path from "node:path";
import Parser from "rss-parser";
import { describe, expect, it } from "vitest";
import { extractRadar } from "../src/ingest/radar";
import type { HubItem } from "../src/lib/types";

describe("rss fixture", () => {
  it("parses a tiny feed", async () => {
    const xml = readFileSync(path.join(__dirname, "fixtures/sample-rss.xml"), "utf8");
    const feed = await new Parser().parseString(xml);
    expect(feed.items[0]?.title).toContain("latency");
  });

  it("builds radar cards only when the quote is in the source", () => {
    const item: HubItem = {
      id: "x",
      kind: "blog",
      sourceId: "sample",
      sourceName: "Sample",
      title: "Serving latency is the bottleneck",
      url: "https://example.com/latency",
      publishedAt: "2026-12-24T00:00:00.000Z",
      company: "Sample",
      topics: ["systems"],
      excerpt: "We cut p99 latency after the cache failed under load.",
      body: "We cut p99 latency after the cache failed under load.",
      quote: "We cut p99 latency after the cache failed under load.",
      lang: "en",
    };
    const { radar } = extractRadar([item]);
    expect(radar.length).toBe(1);
    expect(radar[0]?.quote).toContain("latency");
  });
});
