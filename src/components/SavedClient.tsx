"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { NewsRow } from "./NewsItem";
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
    readBrowserCatalog()
      .then((data) => {
        if (active) {
          setItems(data);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [needsItems]);

  const shown = (items ?? []).filter(
    (item) => saved.includes(item.id) || follows.includes(item.company || "") || item.topics.some((topic) => follows.includes(topic)),
  );
  return (
    <section>
      <h1 className="page-name">{t.saved}</h1>
      {needsItems && !items ? (
        <p role="status">{error ? t.loadError : t.loading}</p>
      ) : shown.length === 0 ? (
        <div className="empty-state">
          <p>{t.savedEmpty}</p>
          <Link className="btn main" href="/papers">
            {t.papers}
          </Link>
        </div>
      ) : (
        shown.map((item) => <NewsRow key={item.id} item={item} />)
      )}
    </section>
  );
}
