"use client";

import Link from "next/link";
import { itemHref } from "@/lib/browser-catalog";
import { itemSummary } from "@/lib/copytext";
import { formatUtcDate } from "@/lib/dates";
import type { HubItem } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";
import { SaveButton } from "./SaveButton";

export function NewsKicker({ item, showNew }: { item: HubItem; showNew?: boolean }) {
  const t = useCopy();
  const { lang } = usePrefs();
  return (
    <p className="kicker">
      {item.sourceName} · {formatUtcDate(item.publishedAt, lang)}
      {showNew ? (
        <>
          {" "}
          · <span className="lamp">{t.newItem}</span>
        </>
      ) : null}
    </p>
  );
}

export function NewsLead({ item, showNew }: { item: HubItem; showNew?: boolean }) {
  const { lang, read } = usePrefs();
  const deck = itemSummary(item, lang);
  return (
    <article className={`lead${read.includes(item.id) ? " is-read" : ""}`}>
      <NewsKicker item={item} showNew={showNew} />
      <h1 className="hed">
        <Link href={itemHref(item.id)}>{item.title}</Link>
      </h1>
      {deck ? <p className="deck">{deck}</p> : null}
    </article>
  );
}

export function NewsSecondary({ item, showNew }: { item: HubItem; showNew?: boolean }) {
  const { lang, read } = usePrefs();
  const deck = itemSummary(item, lang);
  return (
    <article className={read.includes(item.id) ? "is-read" : undefined}>
      <NewsKicker item={item} showNew={showNew} />
      <h2 className="hed">
        <Link href={itemHref(item.id)}>{item.title}</Link>
      </h2>
      {deck ? <p className="deck">{deck}</p> : null}
    </article>
  );
}

export function NewsRow({ item, showNew, compact }: { item: HubItem; showNew?: boolean; compact?: boolean }) {
  const t = useCopy();
  const { lang, read } = usePrefs();
  const deck = compact ? "" : itemSummary(item, lang);
  return (
    <article className={`${compact ? "paper-row" : "news-row row"}${read.includes(item.id) ? " is-read" : ""}`}>
      {compact ? null : (
        <p className="when">
          {item.sourceName}
          <br />
          {formatUtcDate(item.publishedAt, lang)}
        </p>
      )}
      <div>
        {compact ? <NewsKicker item={item} showNew={showNew} /> : null}
        <h3 className="hed">
          <Link href={itemHref(item.id)}>{item.title}</Link>
        </h3>
        {deck ? <p className="deck">{deck}</p> : null}
        {!compact && showNew ? <p className="kicker"><span className="lamp">{t.newItem}</span></p> : null}
      </div>
      <SaveButton id={item.id} />
    </article>
  );
}
