import { describe, expect, it } from "vitest";
import { quoteInSource } from "../src/ingest/radar";

describe("radar quotes", () => {
  it("accepts a quote that appears in the source", () => {
    expect(quoteInSource("We cut latency by 40 percent.", "The team said: We cut latency by 40 percent. Then they shipped.")).toBe(true);
  });

  it("rejects a fabricated quote", () => {
    expect(quoteInSource("We solved AGI.", "We improved retrieval quality on a small set.")).toBe(false);
  });
});
