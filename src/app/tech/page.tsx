import { catalogExists, listItems } from "@/lib/db";
import { ItemCard } from "@/components/ItemCard";

export const dynamic = "force-dynamic";

export default function TechPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const items = listItems("tech", 60);
  return (
    <section className="grid">
      <h1>Tech</h1>
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </section>
  );
}
