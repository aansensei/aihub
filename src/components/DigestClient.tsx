"use client";

import Link from "next/link";
import { itemHref } from "@/lib/browser-catalog";
import { cleanRssTail, displaySummary } from "@/lib/copytext";
import { formatUtcDate } from "@/lib/dates";
import { sameText, type DigestRadarCard } from "@/lib/digest";
import type { HubItem } from "@/lib/types";
import { NewsRow } from "./NewsItem";
import { useCopy, usePrefs } from "./Providers";

export function DigestClient({
  items,
  radar,
  from,
  to,
}: {
  items: HubItem[];
  radar: DigestRadarCard[];
  from: string;
  to: string;
}) {
  const t = useCopy();
  const { lang } = usePrefs();
  const range = `${formatUtcDate(from, lang)} - ${formatUtcDate(to, lang)}`;
  const md = [
    `# AI HUB weekly digest`,
    ``,
    range,
    ``,
    `## Radar`,
    ...radar.map((card) => `- **${card.company}**: [${card.title}](${card.url}). ${card.problem}`),
    ``,
    `## Worth reading`,
    ...items.map((item) => `- [${item.title}](${item.url}) · ${item.sourceName} · ${item.publishedAt.slice(0, 10)}`),
  ].join("\n");

  function download() {
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aihub-digest.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section>
      <div className="digest-head">
        <div>
          <h1 className="page-name">{t.digest}</h1>
          <p className="quiet">{range}</p>
          <p className="quiet">{t.digestLead}</p>
        </div>
        <div className="digest-actions">
          <button className="btn main" type="button" onClick={download}>
            {t.exportMd}
          </button>
        </div>
      </div>
      <section>
        <h2 className="section-label">{t.radar}</h2>
        {radar.length === 0 ? <p className="quiet">{t.digestRadarEmpty}</p> : null}
        {radar.map((card) => {
          const problem = displaySummary(card.title, card.problem, 240);
          const quote = card.quote && !sameText(card.quote, card.problem) && !sameText(card.quote, card.title) ? cleanRssTail(card.quote) : "";
          return (
            <article key={card.id} className="radar-case">
              <p className="radar-company">{card.company}</p>
              <h3 className="hed">
                <Link href={itemHref(card.itemId)}>{card.title}</Link>
              </h3>
              {problem ? <p className="deck">{problem}</p> : null}
              {quote ? <blockquote className="readable">{quote}</blockquote> : null}
              <p className="kicker">{card.publishedAt ? formatUtcDate(card.publishedAt, lang) : null}</p>
            </article>
          );
        })}
      </section>
      <section>
        <h2 className="section-label">{t.worth}</h2>
        {items.map((item) => (
          <NewsRow key={item.id} item={item} />
        ))}
      </section>
    </section>
  );
}
