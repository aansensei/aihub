import { catalogExists, getMeta, listSources } from "@/lib/db";
import { SourcesClient } from "@/components/SourcesClient";

export const dynamic = "force-dynamic";

export default function SourcesPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const meta = getMeta();
  return (
    <SourcesClient
      sources={listSources()}
      generatedAt={meta?.generatedAt}
      tokensUsed={meta?.tokensUsed}
      tokenCap={meta?.tokenCap}
    />
  );
}
