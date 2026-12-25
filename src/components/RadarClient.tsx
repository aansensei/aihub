"use client";

import { useMemo, useState } from "react";
import type { RadarCluster, RadarItem } from "@/lib/types";
import { useCopy } from "./Providers";

function label(value: string, unknown: string) {
  return !value || value === "unknown" ? unknown : value;
}

function confidenceLabel(card: RadarItem, t: ReturnType<typeof useCopy>) {
  if (card.confidence === "high") return t.confidenceHigh;
  if (card.confidence === "low") return t.confidenceLow;
  return t.confidenceMedium;
}

function moveLabel(card: RadarItem, t: ReturnType<typeof useCopy>) {
  if (card.hiringSignal) return t.moveHiring;
  const hay = `${card.problem} ${card.quote}`.toLowerCase();
  if (hay.includes("outage") || hay.includes("downtime")) return t.moveOutage;
  if (hay.includes("cold start")) return t.moveCold;
  return t.moveBench;
}

function RadarFields({ card }: { card: RadarItem }) {
  const t = useCopy();
  return (
    <dl className="radar-fields">
      <div>
        <dt>{t.whyPain}</dt>
        <dd>{card.hiringSignal ? t.hiringLead : label(card.whyPain, t.unknown)}</dd>
      </div>
      <div>
        <dt>{t.tried}</dt>
        <dd>{label(card.tried, t.unknown)}</dd>
      </div>
      <div>
        <dt>{t.missing}</dt>
        <dd>{label(card.missing, t.unknown)}</dd>
      </div>
      <div>
        <dt>{t.skills}</dt>
        <dd>{card.skills.join(" · ") || t.unknown}</dd>
      </div>
      <div>
        <dt>{t.developerMove}</dt>
        <dd>
          {moveLabel(card, t)} <span className="quiet">({t.suggestion})</span>
        </dd>
      </div>
    </dl>
  );
}

export function RadarClient({ cards, clusters }: { cards: RadarItem[]; clusters: RadarCluster[] }) {
  const t = useCopy();
  const [topic, setTopic] = useState("all");
  const blogCards = cards.filter((card) => !card.hiringSignal);
  const hiringCards = cards.filter((card) => card.hiringSignal);
  const topics = useMemo(() => ["all", ...new Set(blogCards.flatMap((card) => card.skills))], [blogCards]);
  const shown = blogCards.filter((card) => topic === "all" || card.skills.includes(topic));
  const featured = shown[0];
  const cluster = clusters.find((row) => row.id === featured?.clusterId);

  return (
    <section className="grid">
      <h1>{t.radar}</h1>
      <p className="quiet">{t.radarLead}</p>
      <div className="meta">
        {topics.map((name) => (
          <button key={name} className="btn" type="button" onClick={() => setTopic(name)} aria-pressed={topic === name}>
            {name === "all" ? t.all : name}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <p className="panel">{t.radarEmpty}</p> : null}
      {featured ? (
        <article className="panel radar-feature">
          <p className="radar-company">{featured.company}</p>
          <div className="meta">
            <span>{featured.claimKind === "company" ? t.companySaid : t.inferred}</span>
            <span>{confidenceLabel(featured, t)}</span>
            {featured.publishedAt ? <span>{featured.publishedAt.slice(0, 10)}</span> : null}
          </div>
          <h2>{featured.problem}</h2>
          {cluster && cluster.companies.length > 1 ? (
            <p className="quiet">
              {t.cluster}: {cluster.title} · {cluster.companies.join(" · ")}
            </p>
          ) : null}
          <RadarFields card={featured} />
          {featured.quote !== featured.problem ? (
            <>
              <p className="quiet">{t.quote}</p>
              <blockquote className="readable">“{featured.quote}”</blockquote>
            </>
          ) : (
            <blockquote className="readable">“{featured.quote}”</blockquote>
          )}
          <a href={featured.url} target="_blank" rel="noreferrer">
            {t.source}
          </a>
        </article>
      ) : null}
      <div className="grid cards">
        {shown.slice(1).map((card) => (
          <article key={card.id} className="panel card">
            <p className="radar-company">{card.company}</p>
            <div className="meta">
              <span>{card.claimKind === "company" ? t.companySaid : t.inferred}</span>
            </div>
            <h2>{card.problem}</h2>
            <p>
              <strong>{t.whyPain}:</strong> {label(card.whyPain, t.unknown)}
            </p>
            <p className="quiet">
              <strong>{t.tried}:</strong> {label(card.tried, t.unknown)}
            </p>
            <p className="quiet">
              <strong>{t.missing}:</strong> {label(card.missing, t.unknown)}
            </p>
            <blockquote className="readable">“{card.quote}”</blockquote>
            <a href={card.url} target="_blank" rel="noreferrer">
              {t.source}
            </a>
          </article>
        ))}
      </div>
      {hiringCards.length ? (
        <section className="grid">
          <h2>{t.hiring}</h2>
          <p className="quiet">{t.hiringLead}</p>
          <div className="grid cards">
            {hiringCards.slice(0, 12).map((card) => (
              <article key={card.id} className="panel card">
                <div className="meta">
                  <span>{card.company}</span>
                  <span>{t.hiring}</span>
                </div>
                <h2>{card.problem}</h2>
                <p className="quiet">{card.skills.join(" · ") || t.unknown}</p>
                <blockquote className="readable">“{card.quote}”</blockquote>
                <a href={card.url} target="_blank" rel="noreferrer">
                  {t.source}
                </a>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </section>
  );
}
