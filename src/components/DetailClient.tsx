"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { readBrowserCatalog } from "@/lib/browser-catalog";
import type { HubItem } from "@/lib/types";
import { ItemDetail } from "./ItemDetail";
import { useCopy } from "./Providers";

export function DetailClient() {
  const t = useCopy();
  const id = useSearchParams().get("id");
  const [result, setResult] = useState<{ id: string | null; item: HubItem | null; error?: boolean }>();
  useEffect(() => {
    let active = true;
    readBrowserCatalog().then((items) => {
      if (active) setResult({ id, item: items.find((item) => item.id === id) ?? null });
    }).catch(() => {
      if (active) setResult({ id, item: null, error: true });
    });
    return () => { active = false; };
  }, [id]);
  if (!result || result.id !== id) return <p className="panel" role="status">{t.loading}</p>;
  if (!result.item) return <section className="panel empty-state grid"><div className="orbit-mark" aria-hidden="true">?</div><h1>{result.error ? t.loadError : t.notFound}</h1><Link className="btn main" href="/search">{t.search}</Link></section>;
  return <ItemDetail item={result.item} />;
}
