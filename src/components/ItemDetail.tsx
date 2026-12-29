"use client";

import Link from "next/link";
import { itemHref } from "@/lib/browser-catalog";
import { displayBody, displaySummary } from "@/lib/copytext";
import { formatUtcDate } from "@/lib/dates";
import type { HubItem } from "@/lib/types";
import { SaveButton } from "./SaveButton";
import { useCopy, usePrefs } from "./Providers";

export function ItemDetail({ item, related }: { item: HubItem; related: HubItem[] }) {
  const t = useCopy();
  const { lang, read, toggleRead } = usePrefs();
  const layered = (lang === "vi" ? item.summaryVi : item.summaryEn) ?? item.summaryAi;
  const one = displaySummary(item.title, layered?.one || item.excerpt, 400);
  const paragraph = displayBody(item.title, layered?.paragraph || item.body, item.excerpt);
  const fields = layered
    ? [
        [t.whyPain, layered.problem],
        [t.tried, layered.method],
        [t.result, layered.result],
        [t.missing, layered.limits],
      ].filter(([, value]) => value)
    : [];
  const showParagraph = Boolean(paragraph && paragraph !== one);

  return (
    <article className="detail">
      <p>
        <Link className="back" href="/">
          {t.backToday}
        </Link>
      </p>
      <p className="kicker">
        {item.sourceName} · {formatUtcDate(item.publishedAt, lang)}
        {item.topics[0] ? ` · ${item.topics[0]}` : ""}
      </p>
      <h1 className="hed">{item.title}</h1>
      {one ? <p className="body">{one}</p> : null}
      {showParagraph ? <p className="body">{paragraph}</p> : null}
      {fields.length ? (
        <dl className="radar-fields">
          {fields.map(([name, value]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="actions">
        <a className="origin" href={item.url} target="_blank" rel="noreferrer">
          {t.readOrigin}
        </a>
        <SaveButton id={item.id} />
        {read.includes(item.id) ? (
          <button className="btn" type="button" onClick={() => toggleRead(item.id)}>
            {t.unread}
          </button>
        ) : null}
      </div>
      {related.length ? (
        <section className="related">
          <h2 className="section-label">{t.related}</h2>
          {related.map((row) => (
            <Link key={row.id} href={itemHref(row.id)}>
              <p className="kicker">
                {row.sourceName} · {formatUtcDate(row.publishedAt, lang)}
              </p>
              <p className="hed">{row.title}</p>
            </Link>
          ))}
        </section>
      ) : null}
    </article>
  );
}
