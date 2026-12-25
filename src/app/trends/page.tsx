import { catalogExists, listTrends } from "@/lib/db";
import { TrendsClient } from "@/components/TrendsClient";

export const dynamic = "force-dynamic";

export default function TrendsPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const trends = listTrends();
  const weeks = [...new Set(trends.map((row) => row.week))].sort();
  const latestWeek = weeks.at(-1);
  const previousWeek = weeks.at(-2);
  const rows = trends.filter((row) => row.week === latestWeek).sort((a, b) => b.count - a.count);
  const previous = trends.filter((row) => row.week === previousWeek);
  return <TrendsClient rows={rows} previous={previous} week={latestWeek} previousWeek={previousWeek} />;
}
