"use client";

import { useMemo, useState } from "react";
import { formatUtcDate } from "@/lib/dates";
import { sameText } from "@/lib/digest";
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
  return Boolean(value && value !== "unknown" && value !== card.quote && value !== card.problem);
}

function RadarFields({ card }: { card: RadarItem }) {
  const t = useCopy();
  const fields = [
    [t.relatedPassage, card.whyPain],
    [t.tried, card.tried],
    [t.missing, card.missing],
  ].filter(([, value]) => supported(value, card));
  const absent = [t.relatedPassage, t.tried, t.missing].filter((name) => !fields.some(([label]) => label === name));
  return <div className="grid">
    <dl className="radar-fields">
      {fields.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
      <div><dt>{t.skills}</dt><dd>{card.skills.join(" · ") || t.unknown}</dd></div>
      <div><dt>{t.developerMove} ({t.suggestion})</dt><dd>{moveLabel(card, t)}</dd></div>
    </dl>
    {absent.length ? <p className="radar-unknown">{t.unreported}: {absent.join(", ")}.</p> : null}
  </div>;
}

function Evidence({ card }: { card: RadarCardView }) {
  const t = useCopy();
  const { lang } = usePrefs();
  return <>
    <p className="quiet">{t.quote} · {card.sourceId}</p>
    <blockquote className="readable">{card.quote}</blockquote>
    {card.whyPain && card.whyPain !== "unknown" && !sameText(card.whyPain, card.quote) ? <p className="readable">{card.whyPain}</p> : null}
    {card.publishedAt ? <p className="quiet">{formatUtcDate(card.publishedAt, lang)}</p> : <p className="quiet">{t.unknown}</p>}
    <a className="btn" href={card.url} target="_blank" rel="noreferrer">{t.source} ↗</a>
  </>;
}

function CaseMeta({ card }: { card: RadarItem }) {
  const t = useCopy();
  const { lang } = usePrefs();
  return <><p className="radar-company">{card.company}</p><div className="meta"><span>{card.claimKind === "company" ? t.companySaid : t.inferred}</span>{card.claimKind === "company" ? <span>{t.noAi}</span> : null}<span>{confidenceLabel(card, t)}</span>{card.publishedAt ? <span>{formatUtcDate(card.publishedAt, lang)}</span> : null}</div></>;
}

function ProblemLine({ card }: { card: RadarCardView }) {
  if (sameText(card.problem, card.title) || sameText(card.problem, card.quote)) return null;
  return <p className="readable">{card.problem}</p>;
}

export function RadarClient({ cards, clusters }: { cards: RadarCardView[]; clusters: RadarCluster[] }) {
  const t = useCopy();
  const [topic, setTopic] = useState("");
  const [clusterId, setCluster] = useState("");
  const [count, setCount] = useState(12);
  const blogCards = useMemo(() => cards.filter((card) => !card.hiringSignal), [cards]);
  const hiringCards = cards.filter((card) => card.hiringSignal);
  const topics = [...new Set(blogCards.flatMap((card) => card.skills))].sort();
  const shown = blogCards.filter((card) => (!topic || card.skills.includes(topic)) && (!clusterId || card.clusterId === clusterId));
  const featured = shown[0];
  const groups = clusters.filter((row) => row.companies.length > 1 && blogCards.some((card) => card.clusterId === row.id)).sort((a, b) => b.companies.length - a.companies.length);
  const cluster = clusters.find((row) => row.id === clusterId);
  return (
    <section className="grid">
      <h1>{t.radar}</h1>
      <div className="panel grid">
        <div className="radar-toolbar radar-intro"><strong className="radar-count">{blogCards.length} {t.items}</strong><p className="quiet">{t.radarLead}</p></div>
        <div className="radar-toolbar">
          <label>{t.topicHint}<select className="field" value={topic} onChange={(event) => { setTopic(event.target.value); setCount(12); }}><option value="">{t.all}</option>{topics.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>{t.cluster}<select className="field" value={clusterId} onChange={(event) => { setCluster(event.target.value); setCount(12); }}><option value="">{t.all}</option>{groups.map((row) => <option value={row.id} key={row.id}>{row.title} ({row.companies.length})</option>)}</select></label>
        </div>
        {cluster ? <p className="quiet">{cluster.companies.join(" · ")}</p> : null}
        {shown.length !== blogCards.length ? <p aria-live="polite">{shown.length} {t.items}</p> : null}
      </div>
      {!featured ? <p className="panel">{t.radarEmpty}</p> : <article className="panel radar-feature">
        <div className="radar-main"><CaseMeta card={featured}/><h2>{featured.title}</h2><ProblemLine card={featured}/><RadarFields card={featured}/></div>
        <aside className="radar-evidence"><Evidence card={featured}/></aside>
      </article>}
      <div className="grid cards">
        {shown.slice(1, count).map((card) => <article key={card.id} className="panel radar-case">
          <CaseMeta card={card}/><h2>{card.title}</h2>
          <ProblemLine card={card}/>
          {sameText(card.quote, card.problem) || sameText(card.quote, card.title) ? null : <blockquote>{card.quote}</blockquote>}
          <details><summary>{t.evidenceDetails}</summary><RadarFields card={card}/></details>
          <a className="btn" href={card.url} target="_blank" rel="noreferrer">{t.source} ↗</a>
        </article>)}
      </div>
      {shown.length > count ? <button className="btn main" type="button" onClick={() => setCount((value) => value + 12)}>{t.more}</button> : null}
      {hiringCards.length ? <section className="grid"><h2>{t.hiring}</h2><p className="panel">{t.hiringLead}</p><div className="grid cards">
        {hiringCards.slice(0,12).map((card) => <article className="panel radar-case" key={card.id}><CaseMeta card={card}/><h2>{card.title}</h2><ProblemLine card={card}/><Evidence card={card}/></article>)}
      </div></section> : null}
    </section>
  );
}
