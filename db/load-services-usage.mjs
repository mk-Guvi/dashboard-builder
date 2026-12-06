import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { Pool } = require("pg");

const here = path.dirname(fileURLToPath(import.meta.url));
const rows = JSON.parse(readFileSync(path.join(here, "../../service-usage.json"), "utf8"));
const pool = new Pool({ connectionString: process.env.DATABASE_URL ?? "postgresql://user@localhost:5432/zt_reports" });

await pool.query("TRUNCATE services_usage RESTART IDENTITY");
for (const row of rows) {
  await pool.query(
    `INSERT INTO services_usage (usage_date, service, region, requests, errors, p95_ms, cost_usd)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [row.date, row.service, row.region, row.requests, row.errors, row.p95_ms, row.cost_usd],
  );
}
await pool.query(`UPDATE datasets SET row_count = $1 WHERE slug = 'services-usage'`, [rows.length]);
const check = await pool.query(
  `SELECT slug, name, table_name, row_count FROM datasets WHERE slug = 'services-usage'`,
);
console.log(check.rows[0]);
await pool.end();
