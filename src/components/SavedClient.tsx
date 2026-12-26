"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ItemCard } from "./ItemCard";
import { useCopy, usePrefs } from "./Providers";
import { readBrowserCatalog } from "@/lib/browser-catalog";
import type { HubItem } from "@/lib/types";

export function SavedClient() {
  const t = useCopy();
  const { saved, follows } = usePrefs();
  const needsItems = saved.length > 0 || follows.length > 0;
  const [items, setItems] = useState<HubItem[]>();
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!needsItems) return;
    let active = true;
    readBrowserCatalog().then((data) => {
      if (active) { setItems(data); setError(false); }
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [needsItems]);

  const shown = (items ?? []).filter(
    (item) => saved.includes(item.id) || follows.includes(item.company || "") || item.topics.some((topic) => follows.includes(topic)),
  );
  return (
    <section className="grid">
      <h1>{t.saved}</h1>
      {needsItems && !items ? <p className="panel" role="status">{error ? t.loadError : t.loading}</p> :
        shown.length === 0 ? <div className="panel empty-state grid"><div className="orbit-mark" aria-hidden="true">✦</div><p>{t.savedEmpty}</p><Link className="btn main" href="/papers">{t.papers}</Link></div> :
        shown.map((item) => <ItemCard key={item.id} item={item} />)}
    </section>
  );
}
