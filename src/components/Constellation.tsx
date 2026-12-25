"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Node = { topic: string; count: number };

export function Constellation({ nodes }: { nodes: Node[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [skyTick, setSkyTick] = useState(0);
  const [compact, setCompact] = useState(false);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const shown = useMemo(() => nodes.slice(0, 8), [nodes]);

  useEffect(() => {
    const update = () => setCompact(window.innerWidth < 700);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const obs = new MutationObserver(() => setSkyTick((n) => n + 1));
    obs.observe(root, { attributes: true, attributeFilter: ["data-sky"] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    const cx = width / 2;
    const cy = height / 2;
    const placed = shown.map((node, i) => {
      const ang = (i / Math.max(shown.length, 1)) * Math.PI * 2 - Math.PI / 2;
      const r = Math.min(width, height) * (0.22 + (i % 2) * 0.08);
      return { ...node, x: cx + Math.cos(ang) * r, y: cy + Math.sin(ang) * r, ang };
    });

    ctx.strokeStyle = "rgba(10, 107, 133, 0.55)";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < placed.length; i++) {
      const a = placed[i];
      const b = placed[(i + 1) % placed.length];
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    const night = document.documentElement.dataset.sky === "night";
    for (const node of placed) {
      const radius = 6 + Math.min(12, Math.sqrt(node.count) / 2);
      ctx.fillStyle = night ? "#8fe6f1" : "#0a6b85";
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fill();
      if (!compact) {
        ctx.fillStyle = night ? "#e6f7fa" : "#16323f";
        ctx.font = "13px Inter, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${node.topic} ${node.count}`, node.x, Math.min(height - 8, node.y + radius + 14));
      }
    }
    ctx.restore();
  }, [shown, scale, offset, skyTick, compact]);

  return (
    <div className="constellation-wrap">
      <canvas
        ref={ref}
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
      />
      {compact ? (
        <p className="quiet constellation-legend">
          {shown.map((node) => `${node.topic} ${node.count}`).join(" · ")}
        </p>
      ) : null}
    </div>
  );
}
