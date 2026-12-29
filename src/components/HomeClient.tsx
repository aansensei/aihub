"use client";

import { useMemo, useState } from "react";
import { formatUtcDate } from "@/lib/dates";
import type { HubItem } from "@/lib/types";
import { NewsLead, NewsRow, NewsSecondary } from "./NewsItem";
import { useCopy, usePrefs } from "./Providers";

export function HomeClient({ items, generatedAt }: { items: HubItem[]; generatedAt?: string }) {
  const t = useCopy();
  const { lang, lastVisit } = usePrefs();
  const [topic, setTopic] = useState("");
  const topics = useMemo(() => [...new Set(items.flatMap((item) => item.topics))].slice(0, 8), [items]);
  const shown = items.filter((item) => !topic || item.topics.includes(topic));
  const lead = shown[0];
  const pair = shown.slice(1, 3);
  const rest = shown.slice(3);
  const flags = shown.map((item) => new Date(item.publishedAt).getTime() > lastVisit);
  const mixedAge = flags.some(Boolean) && flags.some((flag) => !flag);
  const isNew = (item: HubItem) => mixedAge && new Date(item.publishedAt).getTime() > lastVisit;
  const when = generatedAt || lead?.publishedAt;

  return (
    <>
      <div className="dateline">
        <p className="page-name">{t.today}</p>
        {when ? <p className="when">{formatUtcDate(when, lang)}</p> : null}
      </div>
      {!lead ? <p className="quiet">{t.empty}</p> : <NewsLead item={lead} showNew={isNew(lead)} />}
      {pair.length ? (
        <div className="pair">
          {pair.map((item) => (
            <NewsSecondary key={item.id} item={item} showNew={isNew(item)} />
          ))}
        </div>
      ) : null}
      {rest.length ? (
        <section className="wire">
          <h2 className="section-label">{t.otherNews}</h2>
          {rest.map((item) => (
            <NewsRow key={item.id} item={item} showNew={isNew(item)} />
          ))}
        </section>
      ) : null}
      {topics.length ? (
        <nav className="topics" aria-label={t.topicHint}>
          {topics.map((name) => (
            <button
              key={name}
              className="topic"
              type="button"
              aria-pressed={topic === name}
              onClick={() => setTopic((cur) => (cur === name ? "" : name))}
            >
              {name}
            </button>
          ))}
        </nav>
      ) : null}
    </>
  );
}
