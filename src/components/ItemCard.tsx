"use client";

import Link from "next/link";
import { itemHref } from "@/lib/browser-catalog";
import type { HubItem } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";

export function ItemCard({ item, isNew, reason }: { item: HubItem; isNew?: boolean; reason?: string }) {
  const t = useCopy();
  const { lang, saved, read, toggleSaved, toggleRead } = usePrefs();
  const summary = lang === "vi" ? item.summaryVi?.one || item.summaryAi?.one : item.summaryEn?.one || item.summaryAi?.one;
  return (
    <article className="panel card">
      <div className="meta">
        <span>{item.sourceName}</span>
        <span>{new Date(item.publishedAt).toLocaleDateString(lang === "vi" ? "vi-VN" : "en-US", { timeZone: "UTC" })}</span>
        {isNew ? <span className="lamp">{t.newItem}</span> : null}
        {item.hiringSignal ? <span>{t.hiring}</span> : null}
      </div>
      <h3>
        <Link href={itemHref(item.id)}>{item.title}</Link>
      </h3>
      {reason ? (
        <p className="quiet">
          {t.why}: {reason}
        </p>
      ) : null}
      <p className="readable">{summary || item.excerpt}</p>
      {!item.summaryAi ? <p className="quiet">{t.noAi}</p> : null}
      <div className="meta">
        <a href={item.url} target="_blank" rel="noreferrer">
          {t.source}
        </a>
        <button className="btn" type="button" aria-pressed={saved.includes(item.id)} onClick={() => toggleSaved(item.id)}>
          {saved.includes(item.id) ? t.savedOn : t.save}
        </button>
        <button className="btn" type="button" aria-pressed={read.includes(item.id)} onClick={() => toggleRead(item.id)}>
          {t.read}
        </button>
      </div>
    </article>
  );
}
