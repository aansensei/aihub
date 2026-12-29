"use client";

import { useMemo, useState } from "react";
import { formatUtcDate } from "@/lib/dates";
import { sameText } from "@/lib/digest";
import { cleanRssTail, displaySummary } from "@/lib/copytext";
import type { RadarCluster, RadarItem } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";

export type RadarCardView = RadarItem & { title: string };

function confidenceLabel(card: RadarItem, t: ReturnType<typeof useCopy>) {
  return card.confidence === "high" ? t.confidenceHigh : card.confidence === "low" ? t.confidenceLow : t.confidenceMedium;
}

function moveLabel(card: RadarItem, t: ReturnType<typeof useCopy>) {
  const hay = `${card.problem} ${card.quote}`.toLowerCase();
  if (card.hiringSignal) return t.moveHiring;
  if (hay.includes("outage") || hay.includes("downtime")) return t.moveOutage;
  if (hay.includes("cold start")) return t.moveCold;
  return t.moveBench;
}

function supported(value: string, card: RadarItem) {
  return Boolean(
    value &&
      value !== "unknown" &&
      !sameText(value, cleanRssTail(card.quote)) &&
      !sameText(value, cleanRssTail(card.problem)),
  );
}

function quoteOnce(card: RadarCardView) {
  if (!card.quote) return "";
  const quote = cleanRssTail(card.quote);
  if (!quote) return "";
  if (sameText(quote, cleanRssTail(card.problem)) || sameText(quote, card.title) || sameText(quote, cleanRssTail(card.whyPain))) return "";
  return quote;
}

function shownField(value: string) {
  return value === "unknown" ? value : cleanRssTail(value) || value;
}

function RadarFields({ card }: { card: RadarItem }) {
  const t = useCopy();
  const fields = [
    [t.relatedPassage, shownField(card.whyPain)],
    [t.tried, shownField(card.tried)],
    [t.missing, shownField(card.missing)],
  ].filter(([, value]) => supported(value, card));
  const absent = [t.relatedPassage, t.tried, t.missing].filter((name) => !fields.some(([label]) => label === name));
  return (
    <div>
      <dl className="radar-fields">
        {fields.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
        <div>
          <dt>{t.skills}</dt>
          <dd>{card.skills.join(" · ") || t.unknown}</dd>
        </div>
        <div>
          <dt>
            {t.developerMove} ({t.suggestion})
          </dt>
          <dd>{moveLabel(card, t)}</dd>
        </div>
      </dl>
      {absent.length ? (
        <p className="radar-unknown">
          {t.unreported}: {absent.join(", ")}.
        </p>
      ) : null}
    </div>
  );
}

function ProblemLine({ card }: { card: RadarCardView }) {
  const text = displaySummary(card.title, card.problem, 280);
  if (!text) return null;
  return <p className="readable">{text}</p>;
}

export function RadarClient({ cards, clusters }: { cards: RadarCardView[]; clusters: RadarCluster[] }) {
  const t = useCopy();
  const { lang } = usePrefs();
  const [topic, setTopic] = useState("");
  const [clusterId, setCluster] = useState("");
  const [count, setCount] = useState(12);
  const blogCards = useMemo(() => cards.filter((card) => !card.hiringSignal), [cards]);
  const hiringCards = cards.filter((card) => card.hiringSignal);
  const topics = [...new Set(blogCards.flatMap((card) => card.skills))].sort();
  const shown = blogCards.filter((card) => (!topic || card.skills.includes(topic)) && (!clusterId || card.clusterId === clusterId));
  const featured = shown[0];
  const groups = clusters
    .filter((row) => row.companies.length > 1 && blogCards.some((card) => card.clusterId === row.id))
    .sort((a, b) => b.companies.length - a.companies.length);
  const cluster = clusters.find((row) => row.id === clusterId);
  const featuredQuote = featured ? quoteOnce(featured) : "";

  return (
    <section>
      <div className="page-head">
        <h1 className="page-name">{t.radar}</h1>
        <span className="count-inline">
          {blogCards.length} {t.items}
        </span>
      </div>
      <p className="quiet">{t.radarLead}</p>
      <div className="radar-toolbar">
        <label>
          {t.topicHint}
          <select
            className="field"
            value={topic}
            onChange={(event) => {
              setTopic(event.target.value);
              setCount(12);
            }}
          >
            <option value="">{t.all}</option>
            {topics.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          {t.cluster}
          <select
            className="field"
            value={clusterId}
            onChange={(event) => {
              setCluster(event.target.value);
              setCount(12);
            }}
          >
            <option value="">{t.all}</option>
            {groups.map((row) => (
              <option value={row.id} key={row.id}>
                {row.title} ({row.companies.length})
              </option>
            ))}
          </select>
        </label>
      </div>
      {cluster ? <p className="quiet">{cluster.companies.join(" · ")}</p> : null}
      {!featured ? (
        <p>{t.radarEmpty}</p>
      ) : (
        <article className="radar-lead radar-feature">
          <p className="radar-company">{featured.company}</p>
          <p className="kicker">
            {featured.claimKind === "company" ? t.companySaid : t.inferred} · {confidenceLabel(featured, t)}
            {featured.publishedAt ? ` · ${formatUtcDate(featured.publishedAt, lang)}` : ""}
          </p>
          <h2 className="hed">{featured.title}</h2>
          <ProblemLine card={featured} />
          {featuredQuote ? <blockquote className="readable">{featuredQuote}</blockquote> : null}
          <p>
            <a className="origin" href={featured.url} target="_blank" rel="noreferrer">
              {t.readOrigin}
            </a>
          </p>
          <RadarFields card={featured} />
        </article>
      )}
      {shown.slice(1, count).map((card) => {
        const quote = quoteOnce(card);
        return (
          <article key={card.id} className="radar-case">
            <p className="radar-company">{card.company}</p>
            <h2 className="hed">{card.title}</h2>
            <ProblemLine card={card} />
            {quote ? <blockquote>{quote}</blockquote> : null}
            <details>
              <summary>{t.evidenceDetails}</summary>
              <RadarFields card={card} />
            </details>
            <p>
              <a href={card.url} target="_blank" rel="noreferrer">
                {t.source}
              </a>
            </p>
          </article>
        );
      })}
      {shown.length > count ? (
        <p>
          <button className="btn main" type="button" onClick={() => setCount((value) => value + 12)}>
            {t.more}
          </button>
        </p>
      ) : null}
      {hiringCards.length ? (
        <section>
          <h2 className="section-label">{t.hiring}</h2>
          <p className="quiet">{t.hiringLead}</p>
          {hiringCards.slice(0, 12).map((card) => (
            <article className="radar-case" key={card.id}>
              <p className="radar-company">{card.company}</p>
              <h2 className="hed">{card.title}</h2>
              <ProblemLine card={card} />
              {quoteOnce(card) ? <blockquote>{quoteOnce(card)}</blockquote> : null}
              <p>
                <a href={card.url} target="_blank" rel="noreferrer">
                  {t.source}
                </a>
              </p>
            </article>
          ))}
        </section>
      ) : null}
    </section>
  );
}
