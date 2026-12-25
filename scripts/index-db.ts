import { catalogExists, ensureIndex } from "../src/lib/db";

ensureIndex();
if (!catalogExists()) {
  console.log("No data/catalog.json yet. The UI will show an empty observatory until ingest runs in GitHub Actions.");
} else {
  console.log("SQLite index is ready.");
}
