"use client";

import { useMemo, useRef, useState } from "react";

type Node = { topic: string; count: number };

export function Constellation({ nodes }: { nodes: Node[] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);

  const placed = useMemo(() => {
    return nodes.slice(0, 12).map((node, i) => {
      const ang = (i / Math.max(nodes.length, 1)) * Math.PI * 2 - Math.PI / 2;
      const r = 90 + (i % 3) * 36;
      return { ...node, x: 210 + Math.cos(ang) * r, y: 180 + Math.sin(ang) * r };
    });
  }, [nodes]);

  function draw() {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.clientWidth * dpr;
    canvas.height = canvas.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);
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
    for (const node of placed) {
      const radius = 6 + Math.min(18, node.count);
      ctx.fillStyle = "#0a6b85";
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#16323f";
      ctx.font = "14px Inter, sans-serif";
      ctx.fillText(`${node.topic} ${node.count}`, node.x + radius + 6, node.y + 4);
    }
    ctx.restore();
  }

  return (
    <canvas
      ref={(el) => {
        ref.current = el;
        if (el) draw();
      }}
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
  );
}
