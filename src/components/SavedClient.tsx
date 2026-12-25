"use client";

import { ItemCard } from "./ItemCard";
import { useCopy, usePrefs } from "./Providers";
import type { HubItem } from "@/lib/types";

export function SavedClient({ items }: { items: HubItem[] }) {
  const t = useCopy();
  const { saved, follows } = usePrefs();
  const shown = items.filter(
    (item) => saved.includes(item.id) || follows.includes(item.company || "") || item.topics.some((topic) => follows.includes(topic)),
  );
  return (
    <section className="grid">
      <h1>{t.saved}</h1>
      {shown.length === 0 ? <p className="panel">{t.savedEmpty}</p> : shown.map((item) => <ItemCard key={item.id} item={item} />)}
    </section>
  );
}
