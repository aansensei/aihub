import { catalogExists, getItem, getMeta, listItems, listRadar, topicCounts } from "@/lib/db";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-static";

export default function TodayPage() {
  if (!catalogExists()) {
    return <section className="panel"><p>No catalog yet. Run the ingest workflow on GitHub, then git pull.</p></section>;
  }
  const papers = listItems("paper", 20);
  const blogs = listItems("blog", 20);
  const recent = [...papers, ...blogs].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const finding = recent[0];
  const worth = recent.slice(0, 5);
  const radarFinding = listRadar().find((card) => !card.hiringSignal);
  const findingTitle = radarFinding ? getItem(radarFinding.itemId)?.title : undefined;
  const meta = getMeta();
  return <HomeClient items={worth} recent={recent} finding={finding} radarFinding={radarFinding} findingTitle={findingTitle} topics={topicCounts()} meta={meta} />;
}
