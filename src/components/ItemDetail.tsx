"use client";

import type { HubItem } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";

export function ItemDetail({ item }: { item: HubItem }) {
  const t = useCopy();
  const { lang, toggleFollow } = usePrefs();
  const summary = item.summaryAi;
  return (
    <article className="panel grid">
      <p className="quiet">{item.sourceName}</p>
      <h1>{item.title}</h1>
      <p className="readable">{summary?.paragraph || item.excerpt}</p>
      {!summary ? <p className="quiet">{t.noAi}</p> : null}
      {summary ? (
        <div className="readable">
          <p>{summary.problem}</p>
          <p>{summary.method}</p>
          <p>{summary.result}</p>
          <p>{summary.limits}</p>
        </div>
      ) : (
        <p className="readable">{item.body}</p>
      )}
      <div className="meta">
        <a href={item.url} target="_blank" rel="noreferrer">
          {t.source}
        </a>
        {item.company ? (
          <button className="btn" type="button" onClick={() => toggleFollow(item.company!)}>
            {t.follow} {item.company}
          </button>
        ) : null}
        {item.topics.map((topic) => (
          <button key={topic} className="btn" type="button" onClick={() => toggleFollow(topic)}>
            {t.follow} {topic}
          </button>
        ))}
      </div>
      <p className="quiet">{lang === "vi" ? "Mở một mục là trải bản đồ sao của nguồn gốc." : "Opening an item unfolds the source map."}</p>
    </article>
  );
}
