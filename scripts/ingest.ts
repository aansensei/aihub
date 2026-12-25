import { runIngest } from "../src/ingest/run";

const catalog = await runIngest();
console.log(
  JSON.stringify({
    papers14d: catalog.meta.paperCount14d,
    models90d: catalog.meta.modelCount90d,
    radar: catalog.meta.radarCount,
    sourcesOk: catalog.meta.sourceOk,
    sourcesFail: catalog.meta.sourceFail,
    items: catalog.items.length,
  }),
);
