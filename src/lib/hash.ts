import { createHash } from "node:crypto";

export function sha1(text: string): string {
  return createHash("sha1").update(text).digest("hex");
}

export function itemId(sourceId: string, url: string): string {
  return `${sourceId}-${sha1(url).slice(0, 12)}`;
}
