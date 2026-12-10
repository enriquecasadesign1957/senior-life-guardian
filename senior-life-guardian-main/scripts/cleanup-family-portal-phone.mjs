/**
 * Limpia registros de portal familia para teléfonos de prueba.
 *
 * Uso:
 *   node scripts/cleanup-family-portal-phone.mjs +56912345678
 *   node scripts/cleanup-family-portal-phone.mjs +56911111111 +56922222222
 *   node scripts/cleanup-family-portal-phone.mjs --all-test
 */
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";

const SYSTEM_PHONES = new Set();

function candidates(raw) {
  const s = String(raw).replace(/[^\d+]/g, "");
  const out = new Set([s]);
  if (s.startsWith("+")) out.add(s.slice(1));
  if (/^\+56\d{9}$/.test(s)) out.add(s.slice(3));
  if (/^9\d{8}$/.test(s)) {
    out.add(`+56${s}`);
    out.add(`56${s}`);
  }
  if (/^56\d{9}$/.test(s)) out.add(`+${s}`);
  return [...out];
}

function expandPhones(list) {
  const out = new Set();
  for (const p of list) for (const c of candidates(p)) out.add(c);
  return [...out];
}

function isSystemPhone(phone) {
  const variants = candidates(phone);
  return variants.some((p) => SYSTEM_PHONES.has(p));
}

const args = process.argv.slice(2);
const cleanAll = args.includes("--all-test");
const phoneArgs = args.filter((a) => !a.startsWith("--"));

if (!cleanAll && phoneArgs.length === 0) {
  console.error("Uso:");
  console.error("  node scripts/cleanup-family-portal-phone.mjs +56912345678 [+569...]");
  console.error("  node scripts/cleanup-family-portal-phone.mjs --all-test");
  process.exit(1);
}

function loadEnvFile() {
  const file = {};
  const envPath = new URL("../.env", import.meta.url);
  if (!fs.existsSync(envPath)) return file;
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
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
  return file;
}

function addSystemPhone(raw) {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return;
  SYSTEM_PHONES.add(digits);
  SYSTEM_PHONES.add(`+${digits}`);
}

const env = { ...loadEnvFile(), ...process.env };
for (const key of [
  "TWILIO_SMS_FROM",
  "TWILIO_VOICE_FROM",
  "TWILIO_WHATSAPP_FROM",
  "TWILIO_WHATSAPP_COMMERCIAL_FROM",
]) {
  addSystemPhone(env[key]);
}
const twilioSource = fs.readFileSync(new URL("../src/lib/twilio.ts", import.meta.url), "utf8");
const commercialFallback = twilioSource.match(
  /SENIOR_SAFE_WHATSAPP_COMMERCIAL_E164 = "(\d+)"/,
);
if (commercialFallback) addSystemPhone(commercialFallback[1]);

const sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

let phonesToClean = expandPhones(phoneArgs);

if (cleanAll) {
  const discovered = new Set();
  for (const table of ["family_members", "family_login_codes"]) {
    const { data, error } = await sb.from(table).select("telefono");
    if (error) {
      console.error(`${table} list:`, error.message);
      continue;
    }
    for (const row of data ?? []) {
      if (row.telefono && !isSystemPhone(row.telefono)) discovered.add(row.telefono);
    }
  }
  phonesToClean = expandPhones([...discovered]);
  console.log("Modo --all-test: teléfonos únicos encontrados (sin números Twilio oficiales):");
  for (const p of [...discovered].sort()) console.log(" ", p);
  if (discovered.size === 0) {
    console.log("Nada que limpiar.");
    process.exit(0);
  }
}

console.log("\nVariantes a limpiar:", phonesToClean.join(", "));

for (const table of ["family_login_codes", "family_members"]) {
  const { data, error } = await sb.from(table).delete().in("telefono", phonesToClean).select("id, telefono");
  if (error) {
    console.error(`${table}:`, error.message);
  } else {
    console.log(`${table}: eliminados ${data?.length ?? 0}`);
    for (const row of data ?? []) console.log(`  - ${row.telefono}`);
  }
}

console.log("\nListo. Los guardianes se recrearán al pedir código en /familia.");
