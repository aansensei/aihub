"use client";

import { useState } from "react";
import Link from "next/link";
import { useCopy } from "./Providers";

type Hit = { id: string; title: string; kind: string; excerpt: string; url: string };

export function SearchClient() {
  const t = useCopy();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [company, setCompany] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);

  async function run() {
    const params = new URLSearchParams({ q, kind, company });
    const res = await fetch(`/api/search?${params.toString()}`);
    const data = (await res.json()) as { items: Hit[] };
    setHits(data.items);
  }

  return (
    <section className="panel grid">
      <h1>{t.search}</h1>
      <input className="field" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.searchHint} />
      <input className="field" value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Company" />
      <select className="field" value={kind} onChange={(e) => setKind(e.target.value)}>
        <option value="">all</option>
        <option value="paper">paper</option>
        <option value="blog">blog</option>
        <option value="model">model</option>
        <option value="tech">tech</option>
        <option value="job">job</option>
      </select>
      <button className="btn main" type="button" onClick={run}>
        {t.search}
      </button>
      {hits.map((hit) => (
        <article key={hit.id} className="card">
          <h3>
            <Link href={`/item/${hit.id}`}>{hit.title}</Link>
          </h3>
          <p className="readable">{hit.excerpt}</p>
        </article>
      ))}
    </section>
  );
}
