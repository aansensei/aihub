"use client";

import Link from "next/link";
import { formatUtcDate } from "@/lib/dates";
import type { HubItem } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";

export function ItemDetail({ item }: { item: HubItem }) {
  const t = useCopy();
  const { lang, follows, saved, read, toggleFollow, toggleSaved, toggleRead } = usePrefs();
  const summary = (lang === "vi" ? item.summaryVi : item.summaryEn) ?? item.summaryAi;
  const fields = summary ? [[t.whyPain, summary.problem], [t.tried, summary.method], [t.result, summary.result], [t.missing, summary.limits]].filter(([, value]) => value) : [];
  return (
    <article className="panel grid">
      <p className="meta">{item.sourceName} · {formatUtcDate(item.publishedAt, lang)}</p>
      <h1>{item.title}</h1>
      {summary ? <>
        <p className="readable">{summary.one}</p>
        <details open><summary>{t.paragraph}</summary><p className="readable">{summary.paragraph}</p></details>
        {fields.length ? <details><summary>{t.evidenceDetails}</summary><dl className="radar-fields">{fields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl></details> : null}
      </> : <><p className="quiet">{t.noAi}</p><p className="readable">{item.excerpt}</p></>}
      <div className="meta">
        <a className="btn main" href={item.url} target="_blank" rel="noreferrer">{t.source} ↗</a>
        <button className="btn" type="button" aria-pressed={saved.includes(item.id)} onClick={() => toggleSaved(item.id)}>{saved.includes(item.id) ? t.savedOn : t.save}</button>
        <button className="btn" type="button" aria-pressed={read.includes(item.id)} onClick={() => toggleRead(item.id)}>{t.read}</button>
      </div>
      <div className="meta">
        {[...new Set([item.company, ...item.topics].filter((key): key is string => Boolean(key)))].map((key) => <button key={key} className="btn" type="button" aria-pressed={follows.includes(key)} onClick={() => toggleFollow(key)}>{t.follow} {key}</button>)}
        <Link className="btn" href="/search">{t.search}</Link>
      </div>
    </article>
  );
}
