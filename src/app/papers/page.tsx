import { catalogExists, listItems } from "@/lib/db";
import { ItemCard } from "@/components/ItemCard";

export const dynamic = "force-dynamic";

export default function PapersPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const papers = listItems("paper", 80);
  return (
    <section className="grid">
      <h1>Paper</h1>
      {papers.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </section>
  );
}
