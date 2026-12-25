import { catalogExists, listClusters, listRadar } from "@/lib/db";
import { RadarClient } from "@/components/RadarClient";

export const dynamic = "force-dynamic";

export default function RadarPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  return <RadarClient cards={listRadar()} clusters={listClusters()} />;
}
