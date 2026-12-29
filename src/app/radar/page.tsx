import { catalogExists, getItem, getItemByUrl, listClusters, listRadar } from "@/lib/db";
import { RadarClient } from "@/components/RadarClient";

export const dynamic = "force-static";

export default function RadarPage() {
  if (!catalogExists()) return <p>No catalog yet.</p>;
  const cards = listRadar().map((card) => ({
    ...card,
    title: getItem(card.itemId)?.title || getItemByUrl(card.url)?.title || card.problem,
  }));
  return <RadarClient cards={cards} clusters={listClusters()} />;
}
