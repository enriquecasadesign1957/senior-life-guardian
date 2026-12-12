import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const serverDir = path.join(root, "dist/server");
const entry = path.join(serverDir, "server.js");

if (!fs.existsSync(entry)) {
  console.error("Missing dist/server/server.js. Run the production build first.");
  process.exit(1);
}

const raw = fs.readFileSync(path.join(root, "wrangler.jsonc"), "utf8");
const config = JSON.parse(raw.replace(/^\s*\/\/.*$/gm, ""));
delete config.$schema;
delete config.env;

config.main = "server.js";
config.assets = {
  binding: "ASSETS",
  directory: "../client",
  // Sin esto, Cloudflare sirve sitemap.xml y robots.txt antes del worker.
  run_worker_first: true,
};

fs.writeFileSync(path.join(serverDir, "wrangler.json"), `${JSON.stringify(config, null, 2)}\n`);
console.log("Wrote dist/server/wrangler.json with main server.js");
