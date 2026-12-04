// Uploads the current site's images to the Supabase Storage `photos` bucket
// under the site/ prefix, so the deployed app can serve them without binary
// files in git (the GitHub connector's push_files only accepts UTF-8 text).
// Reads credentials from .env.local. Never prints secrets.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const line of readFileSync(join(root, ".env.local"), "utf8").split("\n")) {
  const m = line.match(/^([A-Z_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});

const types = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp" };
function walk(dir, base) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...walk(p, `${base}/${name}`));
    else if (types[extname(name).toLowerCase()]) out.push([p, `${base}/${name}`]);
  }
  return out;
}

// Create the bucket over the Storage API (the SQL migration that also
// creates it is waiting on direct database access).
const { error: bucketErr } = await supabase.storage.createBucket("photos", { public: true });
if (bucketErr && !/already exists/i.test(bucketErr.message)) {
  console.log(`Bucket create note: ${bucketErr.message}`);
}

const files = walk(join(root, "public/assets"), "site");
let ok = 0;
for (const [path, key] of files) {
  const { error } = await supabase.storage
    .from("photos")
    .upload(key, readFileSync(path), { contentType: types[extname(path).toLowerCase()], upsert: true });
  if (error) console.log(`FAIL ${key}: ${error.message}`);
  else { ok++; console.log(`up ${key}`); }
}
console.log(`Uploaded ${ok}/${files.length} assets.`);
