"use client";

import Link from "next/link";
import { useCopy, usePrefs } from "@/components/Providers";

export default function NotFound() {
  const t = useCopy();
  const { lang } = usePrefs();
  return (
    <section className="empty-state">
      <h1 className="page-name">{lang === "vi" ? "Không tìm thấy trang" : "Page not found"}</h1>
      <p>{lang === "vi" ? "Mục này không có trên trang hiện tại." : "This page is not in the current catalog."}</p>
      <Link className="btn main" href="/">
        {t.today}
      </Link>
      <Link className="btn" href="/search">
        {t.search}
      </Link>
    </section>
  );
}
