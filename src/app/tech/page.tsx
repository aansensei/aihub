import { catalogExists, listItems } from "@/lib/db";
import { TechClient } from "@/components/TechClient";

export const dynamic = "force-dynamic";

export default function TechPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  return <TechClient items={listItems("tech", 60)} />;
}
