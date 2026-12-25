"use client";

import type { HubItem } from "@/lib/types";
import { Constellation } from "./Constellation";
import { ItemCard } from "./ItemCard";
import { useCopy, usePrefs } from "./Providers";

export function HomeClient({
  items,
  recent,
  finding,
  topics,
  meta,
}: {
  items: HubItem[];
  recent: HubItem[];
  finding?: HubItem;
  topics: { topic: string; count: number }[];
  meta: { paperCount14d?: number; sourceOk?: number; tokensUsed?: number; tokenCap?: number } | null;
}) {
  const t = useCopy();
  const { lastVisit } = usePrefs();
  const fresh = recent.filter((item) => new Date(item.publishedAt).getTime() > lastVisit);
  const worth = items.slice(0, 5);

  return (
    <>
      <section className="hero panel">
        <p className="quiet">{t.finding}</p>
        <h1>{finding?.title ?? t.empty}</h1>
        <p className="readable">{finding?.excerpt}</p>
        <p>
          <span className="giant">{fresh.length}</span> {t.newSince}
        </p>
        <Constellation nodes={topics} />
        <p className="quiet">
          {meta?.paperCount14d ?? 0} papers / 14d · {meta?.sourceOk ?? 0} sources · {t.tokens}: {meta?.tokensUsed ?? 0}/{meta?.tokenCap ?? 0}
        </p>
      </section>
      <section className="grid">
        <h2>{t.worth}</h2>
        {worth.map((item) => (
          <ItemCard key={item.id} item={item} isNew={new Date(item.publishedAt).getTime() > lastVisit} />
        ))}
      </section>
    </>
  );
}
