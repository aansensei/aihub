"use client";

import type { HubItem } from "@/lib/types";
import { ItemCard } from "./ItemCard";
import { useCopy } from "./Providers";

export function TechClient({ items }: { items: HubItem[] }) {
  const t = useCopy();
  return (
    <section className="grid">
      <h1>{t.tech}</h1>
      <p>
        <span className="giant">{items.length}</span>
      </p>
      <p className="quiet">{t.techLead}</p>
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </section>
  );
}
