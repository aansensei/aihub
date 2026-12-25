import { catalogExists, listModels } from "@/lib/db";
import { ModelsClient } from "@/components/ModelsClient";

export const dynamic = "force-dynamic";

export default function ModelsPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  return <ModelsClient models={listModels()} />;
}
