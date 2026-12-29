"use client";

import Image from "next/image";
import Link from "next/link";
import { basePath } from "@/lib/browser-catalog";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCopy, usePrefs } from "./Providers";
import { CommandPalette } from "./CommandPalette";
import { LangIcon, MoonIcon, SunIcon } from "./Icons";
import { Scene } from "./Scene";

const MAIN = [
  ["/", "today"],
  ["/radar", "radar"],
  ["/papers", "papers"],
  ["/digest", "digest"],
] as const;

const MORE = [
  ["/models", "models"],
  ["/tech", "tech"],
  ["/trends", "trends"],
  ["/search", "search"],
  ["/sources", "sources"],
  ["/saved", "saved"],
] as const;

const MOBILE_MAIN = [
  ["/", "today"],
  ["/radar", "radar"],
  ["/papers", "papers"],
  ["/search", "search"],
] as const;

const MOBILE_MORE = [
  ["/digest", "digest"],
  ["/models", "models"],
  ["/tech", "tech"],
  ["/trends", "trends"],
  ["/sources", "sources"],
  ["/saved", "saved"],
] as const;

function current(path: string, href: string) {
  return path.replace(/\/$/, "") === href.replace(/\/$/, "") ? "page" : undefined;
}

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const t = useCopy();
  const { lang, setLang } = usePrefs();
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [night, setNight] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [sheetLeft, setSheetLeft] = useState(0);

  useEffect(() => {
    const sync = () => {
      setNight(document.documentElement.dataset.sky === "night");
      setNarrow(window.innerWidth <= 820);
    };
    sync();
    const skyWatch = new MutationObserver(sync);
    skyWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sky"] });
    window.addEventListener("resize", sync);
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
    return () => {
      skyWatch.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", sync);
    };
  }, []);

  function turnSky() {
    const next = document.documentElement.dataset.sky === "night" ? "day" : "night";
    const apply = () => {
      document.documentElement.dataset.sky = next;
      localStorage.setItem("sky", next);
      setNight(next === "night");
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }

  const extra = narrow ? MOBILE_MORE : MORE;

  return (
    <>
      <a className="skip" href="#main-content">
        {t.skip}
      </a>
      <header className="mast">
        <Link className="brand" href="/">
          <Image className="brand-mark" src={basePath + "/favicon.svg"} alt="" width={44} height={44} unoptimized />
          <span className="brand-text">
            <strong>{t.brand}</strong>
            <span>{t.place}</span>
          </span>
        </Link>
        <nav className="pages" aria-label="Primary">
          {MAIN.map(([href, key]) => (
            <Link key={href} href={href} aria-current={current(path, href)} onClick={() => setMore(false)}>
              {t[key]}
            </Link>
          ))}
          <button
            className="more-link"
            type="button"
            aria-expanded={more}
            onClick={(event) => {
              setSheetLeft(event.currentTarget.offsetLeft);
              setMore((value) => !value);
            }}
          >
            {t.moreNav}
          </button>
        </nav>
        <div className="tools">
          <button
            className="tool"
            type="button"
            onClick={turnSky}
            aria-label={night ? t.day : t.night}
            title={night ? t.day : t.night}
          >
            {night ? <SunIcon /> : <MoonIcon />}
          </button>
          <button
            className="tool"
            type="button"
            onClick={() => setLang(lang === "vi" ? "en" : "vi")}
            aria-label={t.lang}
            title={t.lang}
          >
            <LangIcon code={lang === "vi" ? "EN" : "VI"} />
          </button>
        </div>
      </header>
      <Scene />
      {more ? (
        <nav className="more-sheet" aria-label={t.moreNav} style={narrow ? undefined : { left: sheetLeft, right: "auto" }}>
          {extra.map(([href, key]) => (
            <Link key={href} href={href} aria-current={current(path, href)} onClick={() => setMore(false)}>
              {t[key]}
            </Link>
          ))}
        </nav>
      ) : null}
      <main id="main-content">{children}</main>
      <nav className="dock" aria-label="Mobile">
        {MOBILE_MAIN.map(([href, key]) => (
          <Link key={href} href={href} aria-label={t[key]} aria-current={current(path, href)} onClick={() => setMore(false)}>
            {t[key]}
          </Link>
        ))}
        <button type="button" aria-expanded={more} onClick={() => setMore((value) => !value)}>
          {t.moreNav}
        </button>
      </nav>
      {open ? <CommandPalette onClose={() => setOpen(false)} /> : null}
    </>
  );
}
