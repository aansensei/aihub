const TAG = /<\/?[^>]+>/g;
const SCRIPT = /<script[\s\S]*?>[\s\S]*?<\/script>/gi;
const STYLE = /<style[\s\S]*?>[\s\S]*?<\/style>/gi;

/** Strip markup so stored excerpts cannot inject HTML into the UI. */
export function stripHtml(input: string): string {
  return input
    .replace(SCRIPT, " ")
    .replace(STYLE, " ")
    .replace(TAG, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/\s+/g, " ")
    .trim();
}

export function clip(text: string, max: number): string {
  if (text.length <= max) return text;
  const budget = Math.max(1, max - 1);
  let sliced = text.slice(0, budget).trimEnd();
  const lastSpace = sliced.lastIndexOf(" ");
  // A hard cut often lands inside a word, which reads as a broken excerpt.
  if (lastSpace > 0) sliced = sliced.slice(0, lastSpace);
  return `${sliced.trim()}…`;
}

export function firstSentence(text: string): string {
  const clean = stripHtml(text);
  const match = clean.match(/(.+?[.!?])(\s|$)/);
  return clip(match?.[1] ?? clean, 240);
}
