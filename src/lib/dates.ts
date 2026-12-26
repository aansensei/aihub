/** Catalog timestamps stay in UTC so server HTML and the browser agree. */
export function formatUtcDate(iso: string, lang: string): string {
  return new Date(iso).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatUtcDateTime(iso: string, lang: string): string {
  return new Date(iso).toLocaleString(lang === "vi" ? "vi-VN" : "en-US", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
