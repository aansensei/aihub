"use client";

import type { TrendPoint } from "@/lib/types";
import { useCopy } from "./Providers";

export function TrendsClient({
  rows,
  previous,
  week,
  previousWeek,
}: {
  rows: TrendPoint[];
  previous: TrendPoint[];
  week?: string;
  previousWeek?: string;
}) {
  const t = useCopy();
  const prev = new Map(previous.map((row) => [row.topic, row.count]));
  const max = Math.max(1, ...rows.map((row) => row.count), ...previous.map((row) => row.count));
  return (
    <section className="panel grid">
      <h1>{t.trends}</h1>
      <p className="quiet">
        {week ?? t.unknown}
        {previousWeek ? ` · ${t.lastWeek} ${previousWeek}` : ""}. {t.trendsLead}
      </p>
      {rows.map((row) => {
        const before = prev.get(row.topic) ?? 0;
        const delta = row.count - before;
        const word = delta > 0 ? t.rose : delta < 0 ? t.fell : t.unchanged;
        return (
          <div className="trend-row trend-row-delta" key={`${row.topic}-${row.week}`}>
            <span>{row.topic}</span>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${(row.count / max) * 100}%` }} />
            </div>
            <span>{row.count}</span>
            <span className="quiet">
              {word} {delta > 0 ? `+${delta}` : delta}
            </span>
          </div>
        );
      })}
    </section>
  );
}
