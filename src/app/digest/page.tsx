import { catalogExists, getMeta, listRadar, loadCatalogFile } from "@/lib/db";
import { DigestClient } from "@/components/DigestClient";
import { buildDigest } from "@/lib/digest";

export const dynamic = "force-static";

export default function DigestPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const catalog = loadCatalogFile();
  const meta = getMeta();
  const pack = buildDigest(listRadar(), catalog?.items ?? [], meta?.generatedAt ?? catalog?.meta.generatedAt ?? "2026-12-25T00:00:00.000Z");
  return <DigestClient items={pack.items} radar={pack.radar} from={pack.from} to={pack.to} />;
}
