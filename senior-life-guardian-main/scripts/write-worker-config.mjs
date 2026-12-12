import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const serverDir = path.join(root, "dist/server");
const configPath = path.join(serverDir, "wrangler.json");

if (!fs.existsSync(configPath)) {
  console.error("Missing dist/server/wrangler.json. Run the production build first.");
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
const entryName = config.main;
if (!entryName || !fs.existsSync(path.join(serverDir, entryName))) {
  console.error(`Missing dist/server/${entryName || "main"}. Run the production build first.`);
  process.exit(1);
}

config.assets = {
  ...(config.assets && typeof config.assets === "object" ? config.assets : {}),
  binding: "ASSETS",
  directory: "../client",
  // Sin esto, Cloudflare sirve sitemap.xml y robots.txt antes del worker.
  run_worker_first: true,
};

fs.writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`);
console.log(`Wrote dist/server/wrangler.json with run_worker_first and main ${entryName}`);
