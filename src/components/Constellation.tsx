"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Node = { topic: string; count: number };

const LAYOUT = [
  [0.18, 0.34],
  [0.38, 0.2],
  [0.64, 0.2],
  [0.84, 0.36],
  [0.22, 0.62],
  [0.5, 0.46],
  [0.76, 0.64],
  [0.48, 0.8],
] as const;

const LABEL_DIR = [
  [-1, 0.05],
  [0, -1],
  [0, -1],
  [1, 0.05],
  [-1, 0.2],
  [0, -1],
  [1, 0.15],
  [0, -1],
] as const;

const EDGES = [
  [0, 1],
  [1, 2],
  [2, 3],
  [0, 4],
  [1, 5],
  [2, 5],
  [3, 6],
  [4, 5],
  [5, 6],
  [4, 7],
  [5, 7],
  [6, 7],
] as const;

export function Constellation({ nodes }: { nodes: Node[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 320, height: 280 });
  const [night, setNight] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const shown = useMemo(() => nodes.slice(0, 8), [nodes]);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight });
    update();
    const obs = new ResizeObserver(update);
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setNight(root.dataset.sky === "night");
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ["data-sky"] });
    return () => obs.disconnect();
  }, []);

  const placed = shown.map((node, i) => {
    const [nx, ny] = LAYOUT[i] ?? [0.5, 0.5];
    const x = size.width * nx * scale + offset.x;
    const y = size.height * ny * scale + offset.y;
    return { ...node, x, y, r: 5 + Math.min(10, Math.sqrt(node.count) / 2) };
  });

  const labels: { topic: string; count: number; lx: number; ly: number }[] = [];
  const dirs = [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const;
  placed.forEach((node, i) => {
    const preferred = LABEL_DIR[i] ?? [0, -1];
    const order = [preferred, ...dirs.filter((dir) => dir[0] !== preferred[0] || dir[1] !== preferred[1])];
    let chosen = { lx: node.x, ly: Math.max(18, node.y - node.r - 36) };
    for (const [dx, dy] of order) {
      const len = Math.hypot(dx, dy) || 1;
      const lx = node.x + (dx / len) * (node.r + 44);
      const ly = node.y + (dy / len) * (node.r + 30);
      // Skip a direction that would clamp the label back onto its node.
      if (lx < 44 || lx > size.width - 44 || ly < 14 || ly > size.height - 14) continue;
      // Label boxes are centered on lx/ly, so keep a gap past the node radius.
      const hitsNode = placed.some((other) => Math.hypot(other.x - lx, other.y - ly) < other.r + 20);
      const hitsLabel = labels.some((other) => Math.abs(other.lx - lx) < 82 && Math.abs(other.ly - ly) < 18);
      if (!hitsNode && !hitsLabel) {
        chosen = { lx, ly };
        break;
      }
    }
    labels.push({ topic: node.topic, count: node.count, ...chosen });
  });

  const ink = night ? "#8fe6f1" : "#0a6b85";
  const line = night ? "rgba(143, 230, 241, 0.45)" : "rgba(10, 107, 133, 0.45)";

  return (
    <div className="constellation-wrap">
      <div
        ref={wrap}
        className="constellation"
        onWheel={(e) => {
          e.preventDefault();
          setScale((s) => Math.min(2.4, Math.max(0.6, s + (e.deltaY > 0 ? -0.08 : 0.08))));
        }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX - offset.x, y: e.clientY - offset.y };
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          setOffset({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y });
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <svg viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
          {EDGES.map(([a, b]) => {
            const from = placed[a];
            const to = placed[b];
            if (!from || !to) return null;
            return <line key={`${a}-${b}`} x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={line} strokeWidth="1.2" />;
          })}
          {placed.map((node) => (
            <circle key={node.topic} cx={node.x} cy={node.y} r={node.r} fill={ink} />
          ))}
        </svg>
        {labels.map((node) => (
          <span key={node.topic} className="constellation-label" style={{ left: node.lx, top: node.ly }}>
            {node.topic} {node.count}
          </span>
        ))}
      </div>
    </div>
  );
}
