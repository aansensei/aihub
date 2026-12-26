import { NextResponse } from "next/server";
import { loadCatalogFile } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-static";

export function GET() {
  const items = (loadCatalogFile()?.items ?? []).map(({ id, title, kind, excerpt, url }) => ({ id, title, kind, excerpt, url }));
  return NextResponse.json({ items });
}
