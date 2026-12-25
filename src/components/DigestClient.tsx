"use client";

import { useCopy } from "./Providers";
import type { HubItem, RadarItem } from "@/lib/types";

export function DigestClient({ items, radar }: { items: HubItem[]; radar: RadarItem[] }) {
  const t = useCopy();
  const md = [
    `# AI HUB weekly digest`,
    ``,
    `## Radar`,
    ...radar.map((card) => `- **${card.company}**: ${card.problem} ([source](${card.url}))`),
    ``,
    `## Worth reading`,
    ...items.slice(0, 12).map((item) => `- [${item.title}](${item.url}) · ${item.sourceName}`),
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
      <h1>{t.digest}</h1>
      <p className="quiet">{t.digestLead}</p>
      <section className="panel grid">
        <h2>{t.radar}</h2>
        {radar.map((card) => (
          <article key={card.id} className="card">
            <p className="radar-company">{card.company}</p>
            <h3>{card.problem}</h3>
            {card.quote !== card.problem ? <blockquote className="readable">“{card.quote}”</blockquote> : null}
            <a href={card.url} target="_blank" rel="noreferrer">{t.source}</a>
          </article>
        ))}
      </section>
      <section className="panel grid">
        <h2>{t.worth}</h2>
        {items.slice(0, 12).map((item) => (
          <article key={item.id} className="card">
            <p className="quiet">{item.sourceName}</p>
            <h3>{item.title}</h3>
            <a href={item.url} target="_blank" rel="noreferrer">{t.source}</a>
          </article>
        ))}
      </section>
      <button className="btn main" type="button" onClick={download}>
        {t.exportMd}
      </button>
    </section>
  );
}
