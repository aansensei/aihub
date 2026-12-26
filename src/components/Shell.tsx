"use client";

import Image from "next/image";
import Link from "next/link";
import { basePath } from "@/lib/browser-catalog";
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

const MOBILE_MAIN = [
  ["/", "today"],
  ["/radar", "radar"],
  ["/papers", "papers"],
  ["/search", "search"],
] as const;

const MOBILE_MORE = LINKS.filter(([href]) => !MOBILE_MAIN.some(([main]) => main === href));

function current(path: string, href: string) {
  return path.replace(/\/$/, "") === href.replace(/\/$/, "") ? "page" : undefined;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const t = useCopy();
  const { lang, setLang } = usePrefs();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
        setMore(false);
      }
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
          <Image className="brand-mark" src={basePath + "/favicon.svg"} alt="" width={44} height={44} unoptimized />
          <span className="brand-text">
            <strong>{t.brand}</strong>
            <span>{t.place}</span>
          </span>
        </Link>
        <nav className="pages" aria-label="Primary">
          {LINKS.map(([href, key]) => (
            <Link key={href} href={href} aria-current={current(path, href)}>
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
      <main id="main-content">{children}</main>
      {more ? (
        <nav className="more-sheet panel" aria-label={t.moreNav}>
          {MOBILE_MORE.map(([href, key]) => (
            <Link key={href} className="btn" href={href} aria-current={current(path, href)} onClick={() => setMore(false)}>
              {t[key]}
            </Link>
          ))}
        </nav>
      ) : null}
      <nav className="mobile-nav panel" aria-label="Mobile">
        {MOBILE_MAIN.map(([href, key]) => (
          <Link key={href} className="btn" href={href} aria-label={t[key]} aria-current={current(path, href)}>
            {t[key]}
          </Link>
        ))}
        <button className="btn" type="button" aria-expanded={more} onClick={() => setMore((value) => !value)}>
          {t.moreNav}
        </button>
      </nav>
      {open ? <CommandPalette onClose={() => setOpen(false)} /> : null}
    </>
  );
}
