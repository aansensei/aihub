"use client";

import { useRef, useState } from "react";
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

  const compared = models.filter((m) => picked.includes(m.id));

  return (
    <section className="grid">
      <h1>{t.models}</h1>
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
        {models.map((model) => (
          <article key={model.id} className="panel card">
            <div className="meta">
              <span>{model.vendor}</span>
              <span>{new Date(model.releasedAt).toLocaleDateString()}</span>
            </div>
            <h2>{model.name}</h2>
            <p className="quiet">
              {model.kind} · ctx {model.contextTokens ?? t.unknown} · {model.license ?? t.unknown}
            </p>
            <p>
              in {model.priceIn ?? t.unknown} / out {model.priceOut ?? t.unknown}
            </p>
            <p className="quiet">{model.openWeights ? "open weights" : t.unknown}</p>
            {model.benchmarks.map((b) => (
              <p key={b.name}>
                {b.name}: {b.score} ({t.selfReported})
              </p>
            ))}
            <a href={model.url} target="_blank" rel="noreferrer">
              {t.source}
            </a>
            <button className="btn" type="button" onClick={() => toggle(model.id)}>
              {t.compare}
            </button>
          </article>
        ))}
      </div>
      {compared.length >= 2 ? (
        <div className="compare">
          {compared.map((model) => (
            <article key={model.id} className="panel">
              <h3>{model.name}</h3>
              <p>{model.vendor}</p>
              <p>context {model.contextTokens ?? t.unknown}</p>
              <p>{model.license ?? t.unknown}</p>
            </article>
          ))}
        </div>
      ) : null}
    </section>
  );
}
