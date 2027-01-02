import fs from "node:fs";
import path from "node:path";

let cached;

function envMap() {
  if (cached) return cached;
  const file = {};
  const envPath = path.resolve(process.cwd(), ".env");
  if (fs.existsSync(envPath)) {
    for (const line of fs.readFileSync(envPath, "utf8").split(/\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq < 1) continue;
      const key = trimmed.slice(0, eq).trim();
      let value = trimmed.slice(eq + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      file[key] = value;
    }
  }
  cached = { ...file, ...process.env };
  return cached;
}

export function readScriptEnv(name) {
  const value = envMap()[name]?.trim();
  if (!value) {
    console.error(`Falta ${name} en el entorno o en .env`);
    process.exit(1);
  }
  return value;
}
