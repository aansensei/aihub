"use client";

import { useMemo, useState } from "react";
import type { HubItem } from "@/lib/types";
import { ItemCard } from "./ItemCard";
import { useCopy } from "./Providers";

export function PapersClient({ items, total }: { items: HubItem[]; total?: number }) {
  const t = useCopy();
  const [topic, setTopic] = useState("all");
  const topics = useMemo(() => ["all", ...new Set(items.flatMap((item) => item.topics))], [items]);
  const shown = items.filter((item) => topic === "all" || item.topics.includes(topic));
  return (
    <section className="grid">
      <h1>{t.papers}</h1>
      <p>
        <span className="giant">{total ?? shown.length}</span> {t.papers}
      </p>
      <p className="quiet">{t.papersLead}</p>
      <div className="meta">
        {topics.map((name) => (
          <button key={name} className="btn" type="button" onClick={() => setTopic(name)} aria-pressed={topic === name}>
            {name === "all" ? t.all : name}
          </button>
        ))}
      </div>
      {shown.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </section>
  );
}
