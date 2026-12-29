"use client";

import { useState } from "react";
import { filterCatalog, readBrowserCatalog } from "@/lib/browser-catalog";
import type { HubItem } from "@/lib/types";
import { NewsRow } from "./NewsItem";
import { useCopy } from "./Providers";

export function SearchClient() {
  const t = useCopy();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("");
  const [company, setCompany] = useState("");
  const [topic, setTopic] = useState("");
  const [source, setSource] = useState("");
  const [from, setFrom] = useState("");
  const [hits, setHits] = useState<HubItem[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");

  async function run() {
    setStatus("loading");
    try {
      const items = await readBrowserCatalog();
      setHits(filterCatalog(items, q, { kind, company, topic, source, from }));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section>
      <h1 className="page-name">{t.search}</h1>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          void run();
        }}
      >
        <label>
          {t.searchHint}
          <input className="field" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="search-filters">
          <label>
            {t.companyHint}
            <input className="field" value={company} onChange={(e) => setCompany(e.target.value)} />
          </label>
          <label>
            {t.topicHint}
            <input className="field" value={topic} onChange={(e) => setTopic(e.target.value)} />
          </label>
          <label>
            {t.source}
            <input className="field" value={source} onChange={(e) => setSource(e.target.value)} />
          </label>
          <label>
            {t.fromHint}
            <input className="field" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label>
            {t.kind}
            <select className="field" value={kind} onChange={(e) => setKind(e.target.value)}>
              <option value="">{t.all}</option>
              {["paper", "blog", "model", "tech", "job"].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button className="btn main" type="submit" disabled={status === "loading"}>
          {t.search}
        </button>
      </form>
      {status !== "idle" ? (
        <p role="status">{status === "loading" ? t.loading : status === "error" ? t.loadError : hits.length ? hits.length + " " + t.items : t.noResults}</p>
      ) : null}
      {hits.map((hit) => (
        <NewsRow key={hit.id} item={hit} />
      ))}
    </section>
  );
}
