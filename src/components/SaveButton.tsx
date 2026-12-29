"use client";

import { useCopy, usePrefs } from "./Providers";

export function SaveButton({ id }: { id: string }) {
  const t = useCopy();
  const { saved, toggleSaved } = usePrefs();
  const on = saved.includes(id);
  return (
    <button className="save" type="button" aria-pressed={on} aria-label={on ? t.savedOn : t.save} onClick={() => toggleSaved(id)}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M7 4h10v16l-5-3-5 3z" />
      </svg>
    </button>
  );
}
