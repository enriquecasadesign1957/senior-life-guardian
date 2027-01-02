import fs from "node:fs";
import pg from "pg";
import { readScriptEnv } from "./script-env.mjs";

const env = {};
for (const line of fs.readFileSync(".env", "utf8").split("\n")) {
  const m = line.match(/^([A-Z0-9_]+)="(.*)"/);
  if (m) env[m[1]] = m[2];
}

const client = new pg.Client({
  host: "aws-1-us-east-1.pooler.supabase.com",
  port: 6543,
  database: "postgres",
  user: `postgres.${readScriptEnv("SUPABASE_PROJECT_REF")}`,
  password: env.SUPABASE_DB_PASSWORD,
  ssl: { rejectUnauthorized: false },
});

await client.connect();
await client.query("NOTIFY pgrst, 'reload schema'");
await client.end();
console.log("PostgREST schema reload notified");
