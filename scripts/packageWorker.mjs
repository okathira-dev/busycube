import { deepStrictEqual } from "node:assert";
import { cp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

// Vite plugin v2 の Build Output から Wrangler と CI が使う構成を作る。
const root = join(import.meta.dirname, "..");
const output = join(root, "src/.cloudflare/output/v1/workers/default");
const client = join(root, "dist/client");
const worker = join(root, "dist/busycube");
const { $schema, ...config } = JSON.parse(
  await readFile(join(root, "wrangler.jsonc"), "utf8"),
);
const metadata = JSON.parse(
  await readFile(join(output, "worker.config.json"), "utf8"),
);
if (
  metadata.name !== config.name ||
  metadata.compatibilityDate !== config.compatibility_date ||
  metadata.manifest?.mainModule !== "index.js" ||
  !(await stat(join(output, "bundle/index.js"))).isFile() ||
  !(await stat(join(output, "assets/index.html"))).isFile() ||
  metadata.env?.[config.assets.binding]?.type !== "assets"
) {
  throw new Error("Expected the busycube Worker bundle and ASSETS binding.");
}
deepStrictEqual(
  metadata.assets?.runWorkerFirst,
  config.assets.run_worker_first,
);
deepStrictEqual(
  await readFile(join(output, "assets/_headers")),
  await readFile(join(root, "public/_headers")),
  "The Worker assets must preserve public/_headers.",
);

await rm(client, { recursive: true, force: true });
await rm(worker, { recursive: true, force: true });
await cp(join(output, "assets"), client, { recursive: true });
await cp(join(output, "bundle"), worker, { recursive: true });
await writeFile(
  join(worker, "wrangler.json"),
  JSON.stringify({
    ...config,
    main: "./index.js",
    no_bundle: true,
    assets: { ...config.assets, directory: "../client" },
  }),
);
