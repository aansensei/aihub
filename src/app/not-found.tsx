"use client";

import Link from "next/link";
import { useCopy, usePrefs } from "@/components/Providers";

export default function NotFound() {
  const t = useCopy();
  const { lang } = usePrefs();
  return (
    <section className="panel empty-state grid">
      <div className="orbit-mark" aria-hidden="true">?</div>
      <h1>{lang === "vi" ? "Không tìm thấy trang" : "Page not found"}</h1>
      <p>{lang === "vi" ? "Ngôi sao này không có trên bản đồ hiện tại." : "This star is not on the current map."}</p>
      <Link className="btn main" href="/">{t.today}</Link>
      <Link className="btn" href="/search">{t.search}</Link>
    </section>
  );
}
