"use client";

import { useMemo, useState } from "react";
import type { RadarItem } from "@/lib/types";
import { useCopy } from "./Providers";

export function RadarClient({ cards }: { cards: RadarItem[] }) {
  const t = useCopy();
  const [topic, setTopic] = useState("all");
  const topics = useMemo(() => ["all", ...new Set(cards.flatMap((c) => c.skills))], [cards]);
  const shown = cards.filter((card) => topic === "all" || card.skills.includes(topic));

  return (
    <section className="grid">
      <h1>{t.radar}</h1>
      <div className="meta">
        {topics.map((name) => (
          <button key={name} className="btn" type="button" onClick={() => setTopic(name)} aria-pressed={topic === name}>
            {name}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="panel">{t.radarEmpty}</p> : null}
      <div className="grid cards">
        {shown.map((card) => (
          <article key={card.id} className="panel card">
            <div className="meta">
              <span>{card.company}</span>
              {card.hiringSignal ? <span>{t.hiring}</span> : null}
              <span>{card.claimKind === "company" ? t.companySaid : t.inferred}</span>
              <span>{card.confidence}</span>
            </div>
            <h2>{card.problem}</h2>
            <p className="readable">{card.whyPain}</p>
            <p className="quiet">{card.tried}</p>
            <p>
              {t.unknown}: {card.missing}
            </p>
            {card.skills.length ? <p className="quiet">{card.skills.join(" · ")}</p> : null}
            <p className="readable">{card.developerMove}</p>
            <blockquote className="readable">“{card.quote}”</blockquote>
            <a href={card.url} target="_blank" rel="noreferrer">
              {t.source}
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
