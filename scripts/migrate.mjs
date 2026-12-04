// Applies db/migrations/*.sql to the live Supabase project, in order.
// Reads credentials from .env.local. Never prints secrets.
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}
const password = env.SUPABASE_DB_PASSWORD;
const ref = new URL(env.NEXT_PUBLIC_SUPABASE_URL).hostname.split(".")[0];

const attempts = [
  { host: `db.${ref}.supabase.co`, port: 5432, user: "postgres", label: "direct" },
  { host: "aws-0-eu-central-1.pooler.supabase.com", port: 5432, user: `postgres.${ref}`, label: "session pooler" },
  { host: "aws-0-eu-central-1.pooler.supabase.com", port: 6543, user: `postgres.${ref}`, label: "transaction pooler" },
];

let client = null;
for (const a of attempts) {
  try {
    const c = new pg.Client({
      host: a.host, port: a.port, user: a.user, password,
      database: "postgres", ssl: { rejectUnauthorized: false },
      connectionTimeoutMillis: 15000,
    });
    await c.connect();
    await c.query("select 1");
    client = c;
    console.log(`Connected via ${a.label}`);
    break;
  } catch (e) {
    console.log(`Connection via ${a.label} failed: ${e.code || e.message}`);
  }
}
if (!client) { console.error("Could not connect to the database."); process.exit(1); }

await client.query(`
  create table if not exists public._migrations (
    name text primary key, applied_at timestamptz not null default now()
  )`);
const { rows } = await client.query("select name from public._migrations");
const done = new Set(rows.map((r) => r.name));

const files = readdirSync(join(root, "db/migrations")).filter((f) => f.endsWith(".sql")).sort();
for (const f of files) {
  if (done.has(f)) { console.log(`skip ${f} (already applied)`); continue; }
  const sql = readFileSync(join(root, "db/migrations", f), "utf8");
  try {
    await client.query("begin");
    await client.query(sql);
    await client.query("insert into public._migrations (name) values ($1)", [f]);
    await client.query("commit");
    console.log(`applied ${f}`);
  } catch (e) {
    await client.query("rollback");
    console.error(`FAILED ${f}: ${e.message}`);
    process.exit(1);
  }
}
await client.end();
console.log("Migrations complete.");
