"use client";

import type { HubItem } from "@/lib/types";
import { NewsRow } from "./NewsItem";
import { useCopy } from "./Providers";

export function TechClient({ items }: { items: HubItem[] }) {
  const t = useCopy();
  return (
    <section>
      <div className="page-head">
        <h1 className="page-name">{t.tech}</h1>
        <span className="count-inline">
          {items.length} {t.items}
        </span>
      </div>
      <p className="quiet">{t.techLead}</p>
      {items.map((item) => (
        <NewsRow key={item.id} item={item} />
      ))}
    </section>
  );
}
