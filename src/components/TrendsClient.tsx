"use client";

import { formatUtcDate } from "@/lib/dates";
import type { TrendPoint } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";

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
  const { lang } = usePrefs();
  const prev = new Map(previous.map((row) => [row.topic, row.count]));
  const weekLabel = week ? formatUtcDate(`${week}T00:00:00.000Z`, lang) : t.unknown;
  const previousLabel = previousWeek ? formatUtcDate(`${previousWeek}T00:00:00.000Z`, lang) : "";
  const currentTotal = rows.reduce((sum, row) => sum + row.count, 0);
  const previousTotal = previous.reduce((sum, row) => sum + row.count, 0);
  // A thin previous week makes every topic look like a spike.
  const previousThin = !previousWeek || previous.length === 0 || previousTotal < currentTotal * 0.6;
  const max = Math.max(1, ...rows.map((row) => row.count), ...previous.map((row) => row.count));
  return (
    <section className="panel grid">
      <h1>{t.trends}</h1>
      <p className="quiet">
        {weekLabel}
        {previousLabel ? ` · ${t.lastWeek} ${previousLabel}` : ""}. {t.trendsLead}
      </p>
      {previousThin ? <p className="quiet">{t.missingPrev}</p> : null}
      {rows.map((row) => {
        const before = prev.get(row.topic);
        const missing = previousThin || before === undefined;
        const delta = missing ? 0 : row.count - before;
        const word = missing ? t.missingPrev : delta > 0 ? t.rose : delta < 0 ? t.fell : t.unchanged;
        return (
          <div className="trend-row trend-row-delta" key={`${row.topic}-${row.week}`}>
            <span>{row.topic}</span>
            <div className="bar" aria-hidden="true">
              <i style={{ width: `${(row.count / max) * 100}%` }} />
            </div>
            <span>{row.count}</span>
            <span className="quiet">
              {missing ? "" : `${word} ${Math.abs(delta)}`}
            </span>
          </div>
        );
      })}
    </section>
  );
}
