import { readFileSync } from "node:fs";
import { Pool } from "pg";

const inputPath = process.argv[2];
if (!inputPath) throw new Error("Usage: node db/load-services-usage.mjs /path/to/service-usage.json");
const connectionString = process.env.DATABASE_URL_UNPOOLED ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error("A database connection URL is required.");
const rows = JSON.parse(readFileSync(inputPath, "utf8"));
if (!Array.isArray(rows) || rows.length === 0) throw new Error("Expected a nonempty JSON array.");
for (const [index, row] of rows.entries()) {
  if (!row || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
      typeof row.service !== "string" || !row.service.trim() ||
      typeof row.region !== "string" || !row.region.trim() ||
      ![row.requests, row.errors].every(value => Number.isSafeInteger(value) && value >= 0) ||
      !(row.p95_ms === null || (Number.isSafeInteger(row.p95_ms) && row.p95_ms >= 0)) ||
      !(row.cost_usd === null || (typeof row.cost_usd === "number" && Number.isFinite(row.cost_usd)))) {
    throw new Error(`Invalid service usage record at index ${index}.`);
  }
}

const pool = new Pool({ connectionString, max: 1, connectionTimeoutMillis: 10000 });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  await client.query("LOCK TABLE services_usage IN SHARE ROW EXCLUSIVE MODE");
  const existing = await client.query("SELECT count(*)::int AS count FROM services_usage");
  if (existing.rows[0].count !== 0) {
    throw new Error("Services usage already contains data; refusing to overwrite or duplicate it.");
  }
  for (const row of rows) {
    await client.query(
      `INSERT INTO services_usage (usage_date, service, region, requests, errors, p95_ms, cost_usd)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [row.date, row.service, row.region, row.requests, row.errors, row.p95_ms, row.cost_usd],
    );
  }
  await client.query(
    `UPDATE datasets SET row_count = $1, description = $2 WHERE slug = 'services-usage'`,
    [rows.length, "Service usage records imported from service-usage.json."],
  );
  await client.query("COMMIT");
  console.log(`Imported ${rows.length} service usage records.`);
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
