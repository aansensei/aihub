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

  it("skips a marketing launch that never names a constraint", () => {
    const launch: HubItem = {
      id: "b3",
      kind: "blog",
      sourceId: "openai",
      sourceName: "OpenAI",
      title: "Introducing OpenAI Voyager",
      url: "https://example.com/voyager",
      publishedAt: "2026-12-20T00:00:00.000Z",
      company: "OpenAI",
      topics: ["agents"],
      excerpt: "OpenAI Voyager is a new program giving companies access to new capabilities.",
      body: "OpenAI Voyager is a new program giving companies and researchers access to the next major leaps in AI capabilities to solve longstanding problems.",
      lang: "en",
    };
    expect(extractRadar([launch]).radar).toHaveLength(0);
  });

  it("skips an incident write-up that never names a constraint", () => {
    const incident: HubItem = {
      id: "b4",
      kind: "blog",
      sourceId: "openai",
      sourceName: "OpenAI",
      title: "How we detect frontier model misalignment",
      url: "https://example.com/monitor",
      publishedAt: "2026-12-20T00:00:00.000Z",
      company: "OpenAI",
      topics: ["safety"],
      excerpt: "OpenAI uses layered monitoring to detect frontier model misalignment so responders can intervene before incidents escalate.",
      body: "OpenAI uses layered monitoring to detect frontier model misalignment so responders can intervene before incidents escalate.",
      lang: "en",
    };
    expect(extractRadar([incident]).radar).toHaveLength(0);
  });

  it("keeps a hiring card apart from blog constraints", () => {
    const job: HubItem = {
      id: "j1",
      kind: "job",
      sourceId: "ashby-openai",
      sourceName: "OpenAI jobs",
      title: "Research Engineer, Safety Training",
      url: "https://example.com/job",
      publishedAt: "2026-12-20T00:00:00.000Z",
      company: "OpenAI",
      topics: ["safety"],
      excerpt: "Conduct research on safety post-training methods, including RLHF.",
      body: "Conduct research on safety post-training methods, including RLHF.",
      lang: "en",
      hiringSignal: true,
    };
    const cards = extractRadar([job]).radar;
    expect(cards).toHaveLength(1);
    expect(cards[0]?.hiringSignal).toBe(true);
    expect(quoteInSource(cards[0]?.quote || "", `${job.title}. ${job.body}`)).toBe(true);
  });
});
