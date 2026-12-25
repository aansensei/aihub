import { catalogExists, listModels } from "@/lib/db";
import { ModelsClient } from "@/components/ModelsClient";

export const dynamic = "force-dynamic";

export default function ModelsPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const seen = new Set<string>();
  const models = listModels().filter((model) => {
    if (!(model.sourceId === "openrouter" || model.contextTokens || model.priceIn)) return false;
    const key = model.name.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 60);
  return <ModelsClient models={models} />;
}
