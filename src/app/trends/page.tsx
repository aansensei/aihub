import { catalogExists, listTrends } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function TrendsPage() {
  if (!catalogExists()) return <section className="panel"><p>No catalog yet.</p></section>;
  const trends = listTrends();
  const latestWeek = trends[0]?.week;
  const rows = trends.filter((row) => row.week === latestWeek);
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <section className="panel grid">
      <h1>Trends</h1>
      <p className="quiet">Week starting {latestWeek ?? "n/a"}. Counts come from collected items only.</p>
      {rows.map((row) => (
        <div className="trend-row" key={`${row.topic}-${row.week}`}>
          <span>{row.topic}</span>
          <div className="bar">
            <i style={{ width: `${(row.count / max) * 100}%` }} />
          </div>
          <span>{row.count}</span>
        </div>
      ))}
    </section>
  );
}
