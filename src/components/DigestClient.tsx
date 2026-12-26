"use client";

import { formatUtcDate } from "@/lib/dates";
import { sameText, type DigestRadarCard } from "@/lib/digest";
import type { HubItem } from "@/lib/types";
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
    <section className="grid">
      <div className="digest-head">
        <div>
          <h1>{t.digest}</h1>
          <p className="quiet">{range}</p>
          <p className="quiet">{t.digestLead}</p>
        </div>
        <div className="digest-actions">
          <button className="btn main" type="button" onClick={download}>
            {t.exportMd}
          </button>
        </div>
      </div>
      <section className="panel grid">
        <h2>{t.radar}</h2>
        {radar.length === 0 ? <p className="quiet">{t.digestRadarEmpty}</p> : null}
        {radar.map((card) => (
          <article key={card.id} className="card digest-card">
            <p className="radar-company">{card.company}</p>
            <h3>
              <a href={card.url} target="_blank" rel="noreferrer">
                {card.title}
              </a>
            </h3>
            {sameText(card.problem, card.title) ? null : <p className="readable">{card.problem}</p>}
            {sameText(card.quote, card.problem) || sameText(card.quote, card.title) ? null : (
              <blockquote className="readable">“{card.quote}”</blockquote>
            )}
            <div className="meta">
              {card.publishedAt ? <span>{formatUtcDate(card.publishedAt, lang)}</span> : null}
              <a className="btn" href={card.url} target="_blank" rel="noreferrer">
                {t.source}
              </a>
            </div>
          </article>
        ))}
      </section>
      <section className="panel grid">
        <h2>{t.worth}</h2>
        {items.map((item) => (
          <article key={item.id} className="card digest-card">
            <p className="quiet">
              {item.sourceName} · {formatUtcDate(item.publishedAt, lang)}
            </p>
            <h3>
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.title}
              </a>
            </h3>
            <p className="readable">{item.excerpt}</p>
            <div className="meta">
              <a className="btn" href={item.url} target="_blank" rel="noreferrer">
                {t.source}
              </a>
            </div>
          </article>
        ))}
      </section>
    </section>
  );
}
