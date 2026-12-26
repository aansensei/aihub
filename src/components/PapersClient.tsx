"use client";

import { useMemo, useState } from "react";
import type { HubItem } from "@/lib/types";
import { ItemCard } from "./ItemCard";
import { useCopy } from "./Providers";

const PAGE = 20;

export function PapersClient({ items, total }: { items: HubItem[]; total?: number }) {
  const t = useCopy();
  const [topic, setTopic] = useState("all");
  const [count, setCount] = useState(PAGE);
  const topics = useMemo(() => ["all", ...new Set(items.flatMap((item) => item.topics))], [items]);
  const shown = items.filter((item) => topic === "all" || item.topics.includes(topic));
  return (
    <section className="grid">
      <div className="page-head">
        <h1>{t.papers}</h1>
        <span className="count-inline">{total ?? shown.length} {t.papers}</span>
      </div>
      <p className="quiet">{t.papersLead}</p>
      <div className="meta">
        {topics.map((name) => (
          <button
            key={name}
            className="btn"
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
        <ItemCard key={item.id} item={item} />
      ))}
      {shown.length > count ? (
        <button className="btn main" type="button" onClick={() => setCount((value) => value + PAGE)}>
          {t.more}
        </button>
      ) : null}
    </section>
  );
}
