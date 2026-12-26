import { copyFile, readdir } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const root = "out";

async function aliasSegments(route, directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await aliasSegments(route, path);
    else if (entry.name.endsWith(".txt")) {
      const flat = relative(route, path).split(sep).join(".");
      await copyFile(path, join(route, flat));
    }
  }
}

async function visit(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const path = join(directory, entry.name);
    // Next's static client requests dotted segment paths on a plain file host.
    if (entry.name.startsWith("__next.")) await aliasSegments(directory, path);
    else await visit(path);
  }
}

await visit(root);
