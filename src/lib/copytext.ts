import { sameText } from "./digest";
import { clip, stripHtml } from "./sanitize";

const READ_MORE = /\s*(?:\[\s*(?:\.{3}|…)\s*\]|\(\s*(?:\.{3}|…)\s*\))\s*(?:Read More\.?\.?\.?)?/gi;
const READ_MORE_WORDS = /\s*(?:Read More|Continue Reading|Continue reading)\.?\s*$/i;
const WP_FOOTER = /\s*The post\b[\s\S]{0,280}?appeared first on\b[\s\S]*$/i;
const WP_FOOTER_CUT = /\s*The post\b[\s\S]{0,220}$/i;
const ELLIPSIS_TAIL = /\s*(?:\.{3}|…)\s*$/;

/** Strip feed trailers so stored excerpts can be shown without a second cleanup pass. */
export function cleanRssTail(input: string): string {
  let text = stripHtml(input);
  text = text.replace(READ_MORE, " ");
  text = text.replace(WP_FOOTER, "");
  // Truncated WordPress snippets often end mid-footer after the clip length.
  if (/appeared first on/i.test(text) || /\sThe post\b[\s\S]{0,220}(?:\.{3}|…)\s*$/i.test(text)) {
    text = text.replace(WP_FOOTER_CUT, "");
  }
  text = text.replace(READ_MORE_WORDS, "");
  // Feed clips often stop inside the last word, then add an ellipsis.
  const cutMidWord = /\S(?:…|\.\.\.)\s*$/.test(text);
  text = text.replace(ELLIPSIS_TAIL, "");
  text = text.replace(/\s+/g, " ").trim();
  if (cutMidWord && text) {
    const lastSpace = text.lastIndexOf(" ");
    if (lastSpace > 0) text = text.slice(0, lastSpace).trim();
    if (text) text = `${text}…`;
  }
  return text;
}

function leadingTitleRest(title: string, summary: string): string {
  const cleanTitle = title.replace(/\s+/g, " ").trim();
  if (!cleanTitle) return summary;
  const pattern = new RegExp(`^${cleanTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:\\s*[.:\\-]\\s*|\\s+)`, "i");
  return summary.replace(pattern, "").trim();
}

/** True when the summary adds nothing beyond the headline. */
export function repeatsTitle(title: string, summary: string): boolean {
  const cleaned = cleanRssTail(summary);
  if (!title || !cleaned) return false;
  if (sameText(title, cleaned)) return true;
  const rest = leadingTitleRest(title, cleaned);
  if (!rest) return true;
  if (sameText(title, rest)) return true;
  return false;
}

/** One-line deck for lists. Empty means the UI should stay silent. */
export function displaySummary(title: string, summary?: string | null, max = 220): string {
  if (!summary) return "";
  const cleaned = cleanRssTail(summary);
  if (!cleaned || repeatsTitle(title, cleaned)) return "";
  const rest = leadingTitleRest(title, cleaned);
  const useful = rest && !repeatsTitle(title, rest) ? rest : cleaned;
  if (!useful || repeatsTitle(title, useful)) return "";
  // Category labels such as "General Science" are not a summary.
  if (useful.length < 28) return "";
  return clip(useful, max);
}

/** Detail copy: keep source sentences, never invent a missing summary. */
export function displayBody(title: string, body?: string | null, excerpt?: string | null): string {
  const cleaned = cleanRssTail(body || excerpt || "");
  if (!cleaned) return "";
  if (repeatsTitle(title, cleaned)) return displaySummary(title, excerpt || body, 1200);
  const rest = leadingTitleRest(title, cleaned);
  const useful = rest && rest.length >= 28 ? rest : cleaned;
  if (repeatsTitle(title, useful)) return "";
  return useful;
}

export function itemSummary(item: { title: string; excerpt: string; summaryAi?: { one: string }; summaryVi?: { one: string }; summaryEn?: { one: string } }, lang: "vi" | "en"): string {
  const preferred = lang === "vi" ? item.summaryVi?.one || item.summaryAi?.one : item.summaryEn?.one || item.summaryAi?.one;
  return displaySummary(item.title, preferred || item.excerpt);
}
