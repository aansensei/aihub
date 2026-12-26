"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { filterCatalog, itemHref, readBrowserCatalog } from "@/lib/browser-catalog";
import { useCopy } from "./Providers";
import type { HubItem } from "@/lib/types";

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const t = useCopy();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [q, setQ] = useState("");
  const [items, setItems] = useState<HubItem[]>();
  const [error, setError] = useState(false);
  useEffect(() => {
    dialog.current?.showModal();
    let active = true;
    readBrowserCatalog().then((data) => { if (active) setItems(data); }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, []);
  const hits = items ? filterCatalog(items, q, {}, 12) : [];
  return (
    <dialog ref={dialog} className="palette" aria-label={t.search} onCancel={(event) => { event.preventDefault(); onClose(); }}>
      <input className="field" autoFocus value={q} aria-label={t.searchHint} placeholder={t.searchHint} onChange={(e) => setQ(e.target.value)} />
      <div className="grid palette-results">
        {!items ? <p role="status">{error ? t.loadError : t.loading}</p> : !hits.length ? <p role="status">{t.noResults}</p> : null}
        {hits.map((hit) => <button key={hit.id} className="btn" type="button" onClick={() => { router.push(itemHref(hit.id)); onClose(); }}>{hit.title}</button>)}
      </div>
      <button className="btn" type="button" onClick={onClose}>Esc</button>
    </dialog>
  );
}
