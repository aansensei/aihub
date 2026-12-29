import { catalogExists, getMeta, listSources } from "@/lib/db";
import { SourcesClient } from "@/components/SourcesClient";

export const dynamic = "force-static";

export default function SourcesPage() {
  if (!catalogExists()) return <p>No catalog yet.</p>;
  const meta = getMeta();
  return <SourcesClient sources={listSources()} generatedAt={meta?.generatedAt} />;
}
