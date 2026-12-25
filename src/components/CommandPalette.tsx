"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCopy } from "./Providers";

type Hit = { id: string; title: string; kind: string };

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const t = useCopy();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);

  useEffect(() => {
    const handle = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
      const data = (await res.json()) as { items: Hit[] };
      setHits(data.items ?? []);
    }, 120);
    return () => clearTimeout(handle);
  }, [q]);

  return (
    <div className="palette" role="dialog" aria-label={t.search}>
      <input
        className="field"
        autoFocus
        value={q}
        placeholder={t.searchHint}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="grid" style={{ marginTop: 10 }}>
        {hits.map((hit) => (
          <button
            key={hit.id}
            className="btn"
            type="button"
            onClick={() => {
              router.push(`/item/${hit.id}`);
              onClose();
            }}
          >
            {hit.title}
          </button>
        ))}
      </div>
      <button className="btn" type="button" onClick={onClose}>
        Esc
      </button>
    </div>
  );
}
