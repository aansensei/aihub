import { describe, expect, it } from "vitest";
import { cleanRssTail, displayBody, displaySummary, repeatsTitle } from "../src/lib/copytext";
import { pickFrontPage, pickRelated } from "../src/lib/front";
import type { HubItem } from "../src/lib/types";

function item(partial: Partial<HubItem> & Pick<HubItem, "id" | "title">): HubItem {
  return {
    kind: "blog",
    sourceId: "blog",
    sourceName: "Blog",
    url: `https://example.com/${partial.id}`,
    publishedAt: "2026-12-23T00:00:00.000Z",
    topics: ["systems"],
    excerpt: partial.excerpt ?? partial.title,
    body: partial.body ?? partial.title,
    lang: "en",
    ...partial,
  };
}

describe("copy text", () => {
  it("strips WordPress and Read More trailers", () => {
    const raw =
      "We plan to keep systems secure. We plan [...] Read More... The post Accelerating Meta's Migration appeared first on Engineering at Meta.";
    expect(cleanRssTail(raw)).toBe("We plan to keep systems secure. We plan");
    expect(cleanRssTail(raw)).not.toMatch(/Read More|appeared first/i);
  });

  it("strips a truncated footer left by excerpt clipping", () => {
    const raw = "Battery work continues. The post Battery Life Engineering for AI Glasses appeared first on Engineering at…";
    expect(cleanRssTail(raw)).toBe("Battery work continues.");
  });

  it("drops a trailing word fragment left by a hard clip", () => {
    const raw =
      "A problem in the resolver, authoritative DNS server, or record synchronization system could pro… The post Re-architecting GitHub's DNS appeared first on The GitHub Blog.";
    expect(cleanRssTail(raw)).toBe("A problem in the resolver, authoritative DNS server, or record synchronization system could…");
    expect(displaySummary("Re-architecting GitHub's DNS", raw)).not.toMatch(/\bpro\b/);
  });

  it("hides a summary that only repeats the title", () => {
    expect(repeatsTitle("Inside Genebench-Pro", "Inside Genebench-Pro")).toBe(true);
    expect(displaySummary("Inside Genebench-Pro", "Inside Genebench-Pro")).toBe("");
    expect(displaySummary("A Sonnet for Another Machine", "A Sonnet for Another Machine.")).toBe("");
  });

  it("keeps a real sentence and drops a leading title echo", () => {
    const title = "From Nine Hours to One";
    const summary = "From Nine Hours to One. Netflix cut catalog training from nine hours to one.";
    expect(displaySummary(title, summary)).toBe("Netflix cut catalog training from nine hours to one.");
  });

  it("stays silent for a category label", () => {
    expect(displaySummary("Transforming raw NMR spectra into precise molecular structures", "General Science")).toBe("");
  });

  it("does not cut a displayed summary inside a word", () => {
    const title = "Astryx: Building a Design System With the Community";
    const summary =
      "In June 2026, we open-sourced Astryx, a design system built from eight years of lessons learned from our own internal usage at Meta. Astryx rebuilds that foundation for customization, open contribution, and interfaces created by both people and AI agents.";
    const shown = displaySummary(title, summary);
    expect(shown.endsWith("…")).toBe(true);
    expect(shown).not.toMatch(/\binterfaces c…$/);
    expect(shown).toMatch(/interfaces…$/);
  });

  it("returns source body on the detail page without inventing text", () => {
    const title = "Serving notes";
    expect(displayBody(title, "GPU serving still hits a latency bottleneck at peak traffic.")).toContain("latency bottleneck");
    expect(displayBody(title, title)).toBe("");
  });
});

describe("front page picks", () => {
  it("never repeats an item and prefers blogs", () => {
    const rows = [
      item({ id: "p1", kind: "paper", title: "Paper", publishedAt: "2026-12-24T00:00:00.000Z" }),
      item({ id: "b1", title: "Blog one", publishedAt: "2026-12-23T00:00:00.000Z" }),
      item({ id: "b1", title: "Blog one duplicate", publishedAt: "2026-12-23T00:00:00.000Z" }),
      item({ id: "b2", title: "Blog two", publishedAt: "2026-12-22T00:00:00.000Z" }),
    ];
    const picked = pickFrontPage(rows, 3);
    expect(picked.map((row) => row.id)).toEqual(["b1", "b2", "p1"]);
  });

  it("returns three related items and skips the current one", () => {
    const current = item({ id: "a", title: "A", topics: ["agents"], sourceId: "meta" });
    const catalog = [
      current,
      item({ id: "b", title: "B", topics: ["agents"], sourceId: "meta" }),
      item({ id: "c", title: "C", topics: ["agents"] }),
      item({ id: "d", title: "D", topics: ["vision"] }),
      item({ id: "e", title: "E", topics: ["agents"] }),
    ];
    const related = pickRelated(current, catalog, 3);
    expect(related).toHaveLength(3);
    expect(related.some((row) => row.id === "a")).toBe(false);
  });

  it("keeps one related slot for the same source when others match", () => {
    const current = item({ id: "a", title: "A", topics: ["general"], sourceId: "openai" });
    const catalog = [
      current,
      item({ id: "b", title: "B", topics: ["general"], sourceId: "openai" }),
      item({ id: "c", title: "C", topics: ["general"], sourceId: "openai" }),
      item({ id: "d", title: "D", topics: ["general"], sourceId: "meta" }),
      item({ id: "e", title: "E", topics: ["general"], sourceId: "github" }),
    ];
    const related = pickRelated(current, catalog, 3);
    expect(related.filter((row) => row.sourceId === "openai")).toHaveLength(1);
    expect(related).toHaveLength(3);
  });
});
