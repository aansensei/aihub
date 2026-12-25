import { NextRequest, NextResponse } from "next/server";
import { searchItems } from "@/lib/db";

export const runtime = "nodejs";

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") ?? "";
  const kind = req.nextUrl.searchParams.get("kind") ?? undefined;
  const company = req.nextUrl.searchParams.get("company") ?? undefined;
  const topic = req.nextUrl.searchParams.get("topic") ?? undefined;
  const from = req.nextUrl.searchParams.get("from") ?? undefined;
  const items = searchItems(q, { kind, company, topic, from }).map((item) => ({
    id: item.id,
    title: item.title,
    kind: item.kind,
    excerpt: item.excerpt,
    url: item.url,
  }));
  return NextResponse.json({ items });
}
