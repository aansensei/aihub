"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { copy, type Lang } from "@/lib/i18n";

type Prefs = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  saved: string[];
  read: string[];
  follows: string[];
  toggleSaved: (id: string) => void;
  toggleRead: (id: string) => void;
  toggleFollow: (key: string) => void;
  lastVisit: number;
};

const Ctx = createContext<Prefs | null>(null);

function loadList(key: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]") as string[];
  } catch {
    return [];
  }
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("vi");
  const [saved, setSaved] = useState<string[]>([]);
  const [read, setRead] = useState<string[]>([]);
  const [follows, setFollows] = useState<string[]>([]);
  const [lastVisit, setLastVisit] = useState(0);

  useEffect(() => {
    const storedLang = (localStorage.getItem("lang") as Lang) || "vi";
    const storedSaved = loadList("saved");
    const storedRead = loadList("read");
    const storedFollows = loadList("follows");
    const prev = Number(localStorage.getItem("lastVisit") || 0);
    queueMicrotask(() => {
      setLangState(storedLang);
      document.documentElement.lang = storedLang;
      setSaved(storedSaved);
      setRead(storedRead);
      setFollows(storedFollows);
      setLastVisit(prev);
    });
    localStorage.setItem("lastVisit", String(Date.now()));
    const sky = localStorage.getItem("sky");
    if (sky === "night" || sky === "day") document.documentElement.dataset.sky = sky;
  }, []);

  const value = useMemo<Prefs>(
    () => ({
      lang,
      setLang: (next) => {
        setLangState(next);
        document.documentElement.lang = next;
        localStorage.setItem("lang", next);
      },
      saved,
      read,
      follows,
      toggleSaved: (id) => {
        setSaved((cur) => {
          const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
          localStorage.setItem("saved", JSON.stringify(next));
          return next;
        });
      },
      toggleRead: (id) => {
        setRead((cur) => {
          const next = cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
          localStorage.setItem("read", JSON.stringify(next));
          return next;
        });
      },
      toggleFollow: (key) => {
        setFollows((cur) => {
          const next = cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key];
          localStorage.setItem("follows", JSON.stringify(next));
          return next;
        });
      },
      lastVisit,
    }),
    [lang, saved, read, follows, lastVisit],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrefs() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("Providers missing");
  return ctx;
}

export function useCopy() {
  const { lang } = usePrefs();
  return copy[lang];
}
