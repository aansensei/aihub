"use client";

import { sameText } from "@/lib/digest";
import type { HubItem, RadarItem } from "@/lib/types";
import { Constellation } from "./Constellation";
import { ItemCard } from "./ItemCard";
import { useCopy, usePrefs } from "./Providers";

export function HomeClient({
  items,
  recent,
  finding,
  radarFinding,
  findingTitle,
  topics,
  meta,
}: {
  items: HubItem[];
  recent: HubItem[];
  finding?: HubItem;
  radarFinding?: RadarItem;
  findingTitle?: string;
  topics: { topic: string; count: number }[];
  meta: { paperCount14d?: number; sourceOk?: number; tokensUsed?: number; tokenCap?: number } | null;
}) {
  const t = useCopy();
  const { lastVisit } = usePrefs();
  const fresh = recent.filter((item) => new Date(item.publishedAt).getTime() > lastVisit);
  const worth = items.slice(0, 5);

  return (
    <>
      <section className="hero panel today-hero">
        <div className="today-copy">
          <p className="quiet">{t.finding}</p>
          {radarFinding ? (
            <>
              <p className="radar-company">{radarFinding.company}</p>
              <h1>{findingTitle || radarFinding.problem}</h1>
              {sameText(radarFinding.problem, findingTitle || "") ? null : (
                <p className="readable">{radarFinding.problem}</p>
              )}
              <a className="btn" href={radarFinding.url} target="_blank" rel="noreferrer">
                {t.source}
              </a>
            </>
          ) : (
            <>
              <h1>{finding?.title ?? t.empty}</h1>
              <p className="readable">{finding?.excerpt}</p>
            </>
          )}
          <p>
            <span className="giant">{fresh.length}</span> {t.newSince}
          </p>
          <p className="quiet">
            {meta?.paperCount14d ?? 0} papers / 14d · {meta?.sourceOk ?? 0} sources · {t.tokens}: {meta?.tokensUsed ?? 0}/{meta?.tokenCap ?? 0}
          </p>
        </div>
        <Constellation nodes={topics} />
      </section>
      <section className="grid">
        <h2>{t.worth}</h2>
        {worth.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            isNew={new Date(item.publishedAt).getTime() > lastVisit}
            reason={`${item.sourceName} · ${item.topics.join(" · ")}`}
          />
        ))}
      </section>
    </>
  );
}
