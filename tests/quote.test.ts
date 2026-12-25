import { describe, expect, it } from "vitest";
import { extractRadar, problemSentence, quoteInSource } from "../src/ingest/radar";
import type { HubItem } from "../src/lib/types";

describe("radar quotes", () => {
  it("accepts a quote that appears in the source", () => {
    expect(quoteInSource("We cut latency by 40 percent.", "The team said: We cut latency by 40 percent. Then they shipped.")).toBe(true);
  });

  it("rejects a fabricated quote", () => {
    expect(quoteInSource("We solved AGI.", "We improved retrieval quality on a small set.")).toBe(false);
  });

  it("keeps a blog only when a source sentence names a problem", () => {
    const blog: HubItem = {
      id: "b1",
      kind: "blog",
      sourceId: "openai",
      sourceName: "OpenAI",
      title: "Serving notes",
      url: "https://example.com/serving",
      publishedAt: "2026-12-20T00:00:00.000Z",
      company: "OpenAI",
      topics: ["systems"],
      excerpt: "GPU serving still hits a latency bottleneck at peak traffic.",
      body: "GPU serving still hits a latency bottleneck at peak traffic. The team added a queue.",
      lang: "en",
    };
    const fluff: HubItem = { ...blog, id: "b2", title: "Hello world", excerpt: "We launched a new homepage.", body: "We launched a new homepage for customers." };
    expect(problemSentence(blog.body)).toContain("latency bottleneck");
    expect(extractRadar([blog, fluff]).radar).toHaveLength(1);
  });
});
