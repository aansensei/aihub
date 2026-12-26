import { catalogExists, getMeta, listItems } from "@/lib/db";
import { PapersClient } from "@/components/PapersClient";

export const dynamic = "force-static";

export default function PapersPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  return <PapersClient items={listItems("paper", 800)} total={getMeta()?.paperCount14d} />;
}
