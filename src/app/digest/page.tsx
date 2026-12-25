import { catalogExists, listItems, listRadar } from "@/lib/db";
import { DigestClient } from "@/components/DigestClient";

export const dynamic = "force-dynamic";

export default function DigestPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  return <DigestClient items={listItems(undefined, 30)} radar={listRadar().filter((card) => !card.hiringSignal).slice(0, 8)} />;
}
