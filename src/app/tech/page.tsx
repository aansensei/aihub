import { catalogExists, listItems } from "@/lib/db";
import { TechClient } from "@/components/TechClient";

export const dynamic = "force-static";

export default function TechPage() {
  if (!catalogExists()) return <p>No catalog yet.</p>;
  return <TechClient items={listItems("tech", 60)} />;
}
