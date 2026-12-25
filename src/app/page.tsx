import { catalogExists, getMeta, listItems, topicCounts } from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function TodayPage() {
  if (!catalogExists()) {
    return <section className="panel"><p>No catalog yet. Run the ingest workflow on GitHub, then git pull.</p></section>;
  }
  const items = listItems(undefined, 40);
  const finding = items[0];
  const meta = getMeta();
  return <HomeClient items={items} finding={finding} topics={topicCounts()} meta={meta} />;
}
