import { loadCatalogFile } from "@/lib/db";

export const dynamic = "force-static";

export function GET() {
  return Response.json({ items: loadCatalogFile()?.items ?? [] });
}
