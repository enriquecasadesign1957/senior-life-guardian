import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const serverDir = path.join(root, "dist/server");
const entry = path.join(serverDir, "server.js");

if (!fs.existsSync(entry)) {
  console.error(
    "Missing dist/server/server.js. Run the production build first. index.mjs is Nitro's wrapper: it serves sitemap, robots and other public files before the host redirect.",
  );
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
  // true, no una lista. La lista mira la ruta y no el host: excluir
  // /assets o /images dejaría www y http respondiendo 200.
  run_worker_first: true,
};

fs.writeFileSync(path.join(serverDir, "wrangler.json"), `${JSON.stringify(config, null, 2)}\n`);
console.log("Wrote dist/server/wrangler.json with main server.js and run_worker_first true");
