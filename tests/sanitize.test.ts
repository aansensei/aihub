import { describe, expect, it } from "vitest";
import { clip, firstSentence, stripHtml } from "../src/lib/sanitize";

describe("sanitize", () => {
  it("strips tags and scripts", () => {
    expect(stripHtml('<p>Hello <script>alert(1)</script>world</p>')).toBe("Hello world");
  });

  it("clips long text", () => {
    expect(clip("abcdef", 4).endsWith("…")).toBe(true);
  });

  it("takes the first sentence", () => {
    expect(firstSentence("One thing. Two thing.")).toBe("One thing.");
  });

  it("decodes numeric entities left in feed text", () => {
    expect(stripHtml("I&#x27;ve seen A&#x2F;B")).toBe("I've seen A/B");
  });
});
