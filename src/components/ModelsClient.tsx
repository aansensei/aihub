"use client";

import { useMemo, useRef, useState } from "react";
import { formatUtcDate } from "@/lib/dates";
import type { ModelRecord } from "@/lib/types";
import { useCopy, usePrefs } from "./Providers";

export function ModelsClient({ models }: { models: ModelRecord[] }) {
  const t = useCopy();
  const { lang } = usePrefs();
  const scroller = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; vx: number; t: number } | null>(null);
  const frame = useRef(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [vendor, setVendor] = useState("");
  const compared = models.filter((model) => picked.includes(model.id));
  const vendors = [...new Set(models.map((model) => model.vendor))].sort();
  const groups = useMemo(() => {
    const map = new Map<string, ModelRecord[]>();
    for (const model of models.filter((row) => !vendor || row.vendor === vendor)) {
      const day = model.releasedAt.slice(0, 10);
      map.set(day, [...(map.get(day) ?? []), model]);
    }
    return [...map.entries()];
  }, [models, vendor]);

  function weights(model: ModelRecord) {
    return model.openWeights === true ? t.openWeights : model.openWeights === false ? t.closedWeights : t.unknown;
  }

  function scroll(direction: number) {
    const el = scroller.current;
    if (el) el.scrollBy({ left: direction * Math.min(el.clientWidth, 640), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  function toggle(id: string) {
    setPicked((cur) => cur.includes(id) ? cur.filter((x) => x !== id) : cur.length >= 4 ? cur : [...cur, id]);
  }

  const unit = lang === "vi" ? "USD / triệu token" : "USD / million tokens";
  const price = (model: ModelRecord) => `${model.priceIn ?? t.unknown} / ${model.priceOut ?? t.unknown}`;

  return (
    <section>
      <h1 className="page-name">{t.models}</h1>
      <div className="model-stage">
        <div className="model-toolbar">
          <div>
            <p className="page-head"><span className="count-inline">{models.length}</span> <span className="quiet">{t.modelCount}</span></p>
          </div>
          <div className="model-controls">
            <button className="btn" type="button" onClick={() => scroll(-1)} aria-label={t.previous}>←</button>
            <button className="btn" type="button" onClick={() => scroll(1)} aria-label={t.next}>→</button>
          </div>
        </div>
        <p className="quiet">{t.modelsLead}</p>
        <div className="model-toolbar">
          <label>{t.companyHint} <select className="field" value={vendor} onChange={(event) => { setVendor(event.target.value); if (scroller.current) scroller.current.scrollLeft = 0; }}>
            <option value="">{t.all}</option>
            {vendors.map((name) => <option key={name}>{name}</option>)}
          </select></label>
          {picked.length ? <a className="btn" href="#comparison">{t.compare} {picked.length}/4</a> : null}
        </div>
        <div className="timeline" ref={scroller} tabIndex={0} aria-label={t.modelsLead}
          onPointerDown={(event) => {
            cancelAnimationFrame(frame.current);
            if (event.pointerType !== "mouse" || event.button !== 0 || (event.target as HTMLElement).closest("a,button")) return;
            drag.current = { x: event.clientX, vx: 0, t: performance.now() };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            const el = scroller.current, state = drag.current;
            if (!el || !state) return;
            const now = performance.now(), dx = event.clientX - state.x;
            el.scrollLeft -= dx;
            state.vx = dx / Math.max(8, now - state.t);
            state.x = event.clientX;
            state.t = now;
          }}
          onPointerCancel={() => { drag.current = null; }}
          onPointerUp={() => {
            const el = scroller.current, state = drag.current;
            drag.current = null;
            if (!el || !state || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            let v = Math.max(-40, Math.min(40, state.vx * 16));
            const step = () => {
              if (document.hidden || !el.isConnected) return;
              v *= .92;
              el.scrollLeft -= v;
              if (Math.abs(v) > .5) frame.current = requestAnimationFrame(step);
            };
            frame.current = requestAnimationFrame(step);
          }}>
          {groups.map(([day, rows]) => <section key={day} className="timeline-day">
            <h2 className="timeline-date">{formatUtcDate(`${day}T00:00:00.000Z`, lang)}</h2>
            <div className="timeline-cards">
              {rows.map((model) => <article key={model.id} className={`model-card${picked.includes(model.id) ? " picked" : ""}`}>
                <div className="meta">{model.vendor} · {model.sourceId}</div>
                <h2 className="hed">{model.name}</h2>
                <p className="quiet">{model.kind}</p>
                <dl>
                  <div><dt>{t.context}</dt><dd>{model.contextTokens?.toLocaleString(lang) ?? t.unknown}</dd></div>
                  <div><dt>{t.price}</dt><dd>{price(model)}<br/><small>{unit}</small></dd></div>
                  <div><dt>{t.license}</dt><dd>{model.license ?? t.unknown}</dd></div>
                  <div><dt>{t.weights}</dt><dd>{weights(model)}</dd></div>
                </dl>
                {model.benchmarks.length > 0 ? <details><summary>{t.selfReported}</summary>{model.benchmarks.map((bench) => <p key={bench.name}>{bench.name}: {bench.score}</p>)}</details> : null}
                <div className="model-actions">
                  <button className="btn" type="button" aria-pressed={picked.includes(model.id)} disabled={picked.length === 4 && !picked.includes(model.id)} onClick={() => toggle(model.id)}>{t.compare}</button>
                  <a href={model.url} target="_blank" rel="noreferrer">{t.source}</a>
                </div>
              </article>)}
            </div>
          </section>)}
        </div>
      </div>
      <section id="comparison" className="compare-table" hidden={!picked.length}>
        <div className="model-toolbar"><h2 className="section-label">{t.compare}</h2><span aria-live="polite">{picked.length}/4</span>{picked.length ? <button type="button" className="btn" onClick={() => setPicked([])}>{t.clear}</button> : null}</div>
        {compared.length >= 2 ? (
          <table><thead><tr><th scope="col">{t.models}</th>{compared.map((model) => <th scope="col" key={model.id}>{model.name}</th>)}</tr></thead>
            <tbody>{[
              [t.context, (model: ModelRecord) => model.contextTokens?.toLocaleString(lang) ?? t.unknown],
              [t.price, price],
              [t.license, (model: ModelRecord) => model.license ?? t.unknown],
              [t.weights, weights],
            ].map(([label, value]) => <tr key={String(label)}><th scope="row">{String(label)}</th>{compared.map((model) => <td key={model.id}>{(value as (model: ModelRecord) => string)(model)}</td>)}</tr>)}</tbody>
          </table>
        ) : <p className="quiet">{t.compare}: 2-4</p>}
      </section>
    </section>
  );
}
