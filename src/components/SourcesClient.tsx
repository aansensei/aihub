"use client";

import type { SourceStatus } from "@/lib/types";
import { useCopy } from "./Providers";

export function SourcesClient({
  sources,
  generatedAt,
  tokensUsed,
  tokenCap,
}: {
  sources: SourceStatus[];
  generatedAt?: string;
  tokensUsed?: number;
  tokenCap?: number;
}) {
  const t = useCopy();
  return (
    <section className="grid">
      <h1>{t.sources}</h1>
      <p className="quiet">{t.sourcesLead}</p>
      <p className="quiet">
        {t.lastCatalog} {generatedAt ?? t.unknown} · {t.tokens} {tokensUsed ?? 0}/{tokenCap ?? 0}
      </p>
      <div className="panel source-table">
        <table>
          <thead>
            <tr>
              <th>{t.name}</th>
              <th>{t.status}</th>
              <th>{t.items}</th>
              <th>{t.lastRun}</th>
              <th>{t.url}</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((source) => (
              <tr key={source.id}>
                <td>
                  <strong>{source.name}</strong>
                  {source.error ? <p className="quiet">{source.error}</p> : null}
                </td>
                <td data-label={t.status}>{source.ok ? t.ok : t.failed}</td>
                <td data-label={t.items}>{source.itemCount}</td>
                <td data-label={t.lastRun}>{source.lastRunAt.slice(0, 19).replace("T", " ")}</td>
                <td>
                  <a href={source.url} target="_blank" rel="noreferrer">
                    {source.url}
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
