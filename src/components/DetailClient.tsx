"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { readBrowserCatalog } from "@/lib/browser-catalog";
import { pickRelated } from "@/lib/front";
import type { HubItem } from "@/lib/types";
import { ItemDetail } from "./ItemDetail";
import { useCopy, usePrefs } from "./Providers";

export function DetailClient() {
  const t = useCopy();
  const { markRead } = usePrefs();
  const id = useSearchParams().get("id");
  const [result, setResult] = useState<{ id: string | null; item: HubItem | null; related: HubItem[]; error?: boolean }>();
  useEffect(() => {
    let active = true;
    readBrowserCatalog()
      .then((items) => {
        if (!active) return;
        const item = items.find((row) => row.id === id) ?? null;
        setResult({ id, item, related: item ? pickRelated(item, items, 3) : [] });
        if (item) markRead(item.id);
      })
      .catch(() => {
        if (active) setResult({ id, item: null, related: [], error: true });
      });
    return () => {
      active = false;
    };
  }, [id, markRead]);
  if (!result || result.id !== id) return <p role="status">{t.loading}</p>;
  if (!result.item) {
    return (
      <section className="empty-state">
        <h1 className="page-name">{result.error ? t.loadError : t.notFound}</h1>
        <Link className="btn main" href="/search">
          {t.search}
        </Link>
      </section>
    );
  }
  return <ItemDetail item={result.item} related={result.related} />;
}
