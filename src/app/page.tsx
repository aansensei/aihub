import { catalogExists, getMeta, listItems } from "@/lib/db";
import { pickFrontPage } from "@/lib/front";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-static";

export default function TodayPage() {
  if (!catalogExists()) {
    return <p className="quiet">No catalog yet. Run the ingest workflow on GitHub, then git pull.</p>;
  }
  const pool = [...listItems("blog", 40), ...listItems("paper", 20), ...listItems("tech", 12)];
  const items = pickFrontPage(pool, 12);
  return <HomeClient items={items} generatedAt={getMeta()?.generatedAt} />;
}
