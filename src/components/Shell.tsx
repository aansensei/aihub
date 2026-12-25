"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCopy, usePrefs } from "./Providers";
import { CommandPalette } from "./CommandPalette";

const LINKS = [
  ["/", "today"],
  ["/radar", "radar"],
  ["/models", "models"],
  ["/papers", "papers"],
  ["/tech", "tech"],
  ["/trends", "trends"],
  ["/search", "search"],
  ["/sources", "sources"],
  ["/saved", "saved"],
  ["/digest", "digest"],
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const t = useCopy();
  const { lang, setLang } = usePrefs();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function turnSky() {
    const next = document.documentElement.dataset.sky === "night" ? "day" : "night";
    const apply = () => {
      document.documentElement.dataset.sky = next;
      localStorage.setItem("sky", next);
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }

  return (
    <>
      <header className="top">
        <Link className="brand" href="/">
          {/* Slot for the mark AanSensei will provide. Wordmark stays until that file exists. */}
          <span className="brand-mark" data-logo-slot="header" hidden />
          <strong>{t.brand}</strong>
          <span>{t.place}</span>
        </Link>
        <nav className="pages" aria-label="Primary">
          {LINKS.map(([href, key]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined}>
              {t[key]}
            </Link>
          ))}
        </nav>
        <div className="meta">
          <button className="btn" type="button" onClick={() => setOpen(true)}>
            Ctrl+K
          </button>
          <button className="btn" type="button" onClick={() => setLang(lang === "vi" ? "en" : "vi")}>
            {t.lang}
          </button>
          <button className="btn" type="button" onClick={turnSky} aria-label={t.night}>
            {t.night}/{t.day}
          </button>
        </div>
      </header>
      <main>{children}</main>
      <nav className="mobile-nav panel" aria-label="Mobile">
        {LINKS.slice(0, 6).map(([href, key]) => (
          <Link key={href} className="btn" href={href}>
            {t[key]}
          </Link>
        ))}
      </nav>
      {open ? <CommandPalette onClose={() => setOpen(false)} /> : null}
    </>
  );
}
