"use client";

import { useMemo, useState } from "react";
import type { HubItem } from "@/lib/types";
import { NewsRow } from "./NewsItem";
import { useCopy } from "./Providers";

const PAGE = 24;

export function PapersClient({ items, total }: { items: HubItem[]; total?: number }) {
  const t = useCopy();
  const [topic, setTopic] = useState("all");
  const [count, setCount] = useState(PAGE);
  const topics = useMemo(() => ["all", ...new Set(items.flatMap((item) => item.topics))], [items]);
  const shown = items.filter((item) => topic === "all" || item.topics.includes(topic));
  return (
    <section>
      <div className="page-head">
        <h1 className="page-name">{t.papers}</h1>
        <span className="count-inline">
          {total ?? shown.length} {t.papers}
        </span>
      </div>
      <p className="quiet">{t.papersLead}</p>
      <div className="filters">
        {topics.map((name) => (
          <button
            key={name}
            className="topic"
            type="button"
            onClick={() => {
              setTopic(name);
              setCount(PAGE);
            }}
            aria-pressed={topic === name}
          >
            {name === "all" ? t.all : name}
          </button>
        ))}
      </div>
      {shown.slice(0, count).map((item) => (
        <NewsRow key={item.id} item={item} compact />
      ))}
      {shown.length > count ? (
        <p>
          <button className="btn main" type="button" onClick={() => setCount((value) => value + PAGE)}>
            {t.more}
          </button>
        </p>
      ) : null}
    </section>
  );
}
