import { catalogExists, listItems } from "@/lib/db";
import { SavedClient } from "@/components/SavedClient";

export const dynamic = "force-dynamic";

export default function SavedPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  return <SavedClient items={listItems(undefined, 400)} />;
}
