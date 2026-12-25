"use client";

import { useMemo, useRef, useState } from "react";
import type { ModelRecord } from "@/lib/types";
import { useCopy } from "./Providers";

export function ModelsClient({ models }: { models: ModelRecord[] }) {
  const t = useCopy();
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number; vx: number; t: number } | null>(null);
  const [picked, setPicked] = useState<string[]>([]);

  function toggle(id: string) {
    setPicked((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 4 ? cur : [...cur, id]));
  }

  const compared = models.filter((model) => picked.includes(model.id));
  const groups = useMemo(() => {
    const map = new Map<string, ModelRecord[]>();
    for (const model of models) {
      const day = model.releasedAt.slice(0, 10);
      const list = map.get(day) ?? [];
      list.push(model);
      map.set(day, list);
    }
    return [...map.entries()];
  }, [models]);

  function weights(model: ModelRecord) {
    if (model.openWeights === true) return t.openWeights;
    if (model.openWeights === false) return t.closedWeights;
    return t.unknown;
  }

  return (
    <section className="grid">
      <h1>{t.models}</h1>
      <p>
        <span className="giant">{models.length}</span> {t.modelCount}
      </p>
      <p className="quiet">{t.modelsLead}</p>
      <div
        className="timeline"
        ref={scroller}
        onPointerDown={(e) => {
          const el = scroller.current;
          if (!el) return;
          drag.current = { x: e.clientX, left: el.scrollLeft, vx: 0, t: performance.now() };
        }}
        onPointerMove={(e) => {
          const el = scroller.current;
          if (!el || !drag.current) return;
          const dx = e.clientX - drag.current.x;
          el.scrollLeft = drag.current.left - dx;
          const now = performance.now();
          drag.current.vx = dx / Math.max(16, now - drag.current.t);
          drag.current.t = now;
        }}
        onPointerUp={() => {
          const el = scroller.current;
          const state = drag.current;
          drag.current = null;
          if (!el || !state) return;
          let v = state.vx * 18;
          const step = () => {
            v *= 0.95;
            el.scrollLeft -= v;
            if (Math.abs(v) > 0.4) requestAnimationFrame(step);
          };
          if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(step);
        }}
      >
        {groups.map(([day, rows]) => (
          <div key={day} className="timeline-day">
            <p className="timeline-date">{day}</p>
            <div className="timeline-cards">
              {rows.map((model) => (
                <article key={model.id} className={`panel card model-card${picked.includes(model.id) ? " picked" : ""}`}>
                  <div className="meta">
                    <span>{model.vendor}</span>
                    <span>{model.sourceId}</span>
                  </div>
                  <h2>{model.name}</h2>
                  <p className="quiet">{model.kind}</p>
                  <p>{t.context}: {model.contextTokens ?? t.unknown}</p>
                  <p>{t.price}: {model.priceIn ?? t.unknown} / {model.priceOut ?? t.unknown}</p>
                  <p className="quiet">{t.license}: {model.license ?? t.unknown}</p>
                  <p className="quiet">{t.weights}: {weights(model)}</p>
                  <button className="btn" type="button" onClick={() => toggle(model.id)} aria-pressed={picked.includes(model.id)}>
                    {t.compare}
                  </button>
                  {model.benchmarks.map((bench) => (
                    <p key={bench.name}>
                      {bench.name}: {bench.score} ({t.selfReported})
                    </p>
                  ))}
                  <a href={model.url} target="_blank" rel="noreferrer">
                    {t.source}
                  </a>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
      {compared.length >= 2 ? (
        <div className="panel compare-table">
          <table>
            <thead>
              <tr>
                <th>{t.models}</th>
                {compared.map((model) => (
                  <th key={model.id}>{model.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>{t.context}</th>
                {compared.map((model) => (
                  <td key={model.id}>{model.contextTokens ?? t.unknown}</td>
                ))}
              </tr>
              <tr>
                <th>{t.price}</th>
                {compared.map((model) => (
                  <td key={model.id}>{model.priceIn ?? t.unknown} / {model.priceOut ?? t.unknown}</td>
                ))}
              </tr>
              <tr>
                <th>{t.license}</th>
                {compared.map((model) => (
                  <td key={model.id}>{model.license ?? t.unknown}</td>
                ))}
              </tr>
              <tr>
                <th>{t.openWeights}</th>
                {compared.map((model) => (
                  <td key={model.id}>{weights(model)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      ) : (
        <p className="quiet">{t.compare}: 2-4</p>
      )}
    </section>
  );
}
