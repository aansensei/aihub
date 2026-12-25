import type { HubItem, TrendPoint } from "../lib/types";

function weekKey(iso: string): string {
  const date = new Date(iso);
  const day = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const weekday = day.getUTCDay() || 7;
  day.setUTCDate(day.getUTCDate() - weekday + 1);
  return day.toISOString().slice(0, 10);
}

export function buildTrends(items: HubItem[]): TrendPoint[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const week = weekKey(item.publishedAt);
    for (const topic of item.topics) {
      const key = `${topic}|${week}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()].map(([key, count]) => {
    const [topic, week] = key.split("|");
    return { topic, week, count };
  });
}
