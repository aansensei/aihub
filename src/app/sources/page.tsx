import { catalogExists, getMeta, listSources } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function SourcesPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const sources = listSources();
  const meta = getMeta();
  return (
    <section className="grid">
      <h1>Sources</h1>
      <p className="quiet">
        Last catalog {meta?.generatedAt ?? ""} · LLM tokens {meta?.tokensUsed ?? 0}/{meta?.tokenCap ?? 0}
      </p>
      {sources.map((source) => (
        <article key={source.id} className="panel card">
          <h2>{source.name}</h2>
          <p className="meta">
            <span>{source.ok ? "ok" : "failed"}</span>
            <span>{source.itemCount} items</span>
            <span>{source.lastRunAt}</span>
          </p>
          {source.error ? <p className="quiet">{source.error}</p> : null}
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.url}
          </a>
        </article>
      ))}
    </section>
  );
}
