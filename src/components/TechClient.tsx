"use client";

import type { HubItem } from "@/lib/types";
import { ItemCard } from "./ItemCard";
import { useCopy } from "./Providers";

export function TechClient({ items }: { items: HubItem[] }) {
  const t = useCopy();
  return (
    <section className="grid">
      <div className="page-head">
        <h1>{t.tech}</h1>
        <span className="count-inline">{items.length} {t.items}</span>
      </div>
      <p className="quiet">{t.techLead}</p>
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </section>
  );
}
