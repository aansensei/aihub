"use client";

import { useCopy } from "./Providers";
import type { HubItem, RadarItem } from "@/lib/types";

export function DigestClient({ items, radar }: { items: HubItem[]; radar: RadarItem[] }) {
  const t = useCopy();
  const md = [
    `# AI HUB weekly digest`,
    ``,
    `## Radar`,
    ...radar.map((card) => `- **${card.company}**: ${card.problem} ([source](${card.url}))`),
    ``,
    `## Worth reading`,
    ...items.slice(0, 12).map((item) => `- [${item.title}](${item.url}) · ${item.sourceName}`),
  ].join("\n");

  function download() {
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aihub-digest.md";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel grid">
      <h1>{t.digest}</h1>
      <pre className="readable">{md}</pre>
      <button className="btn main" type="button" onClick={download}>
        {t.exportMd}
      </button>
    </section>
  );
}
