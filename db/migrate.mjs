import { readFile } from "node:fs/promises";
import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) throw new Error("DATABASE_URL_UNPOOLED is required for migrations.");
if (new URL(connectionString).hostname.includes("-pooler")) {
  throw new Error("Migrations require a direct, unpooled database connection.");
}

const pool = new Pool({ connectionString, max: 1 });
const client = await pool.connect();
try {
  await client.query("BEGIN");
  for (const file of ["001_init.sql", "003_services_usage.sql", "004_auth.sql"]) {
    await client.query(await readFile(new URL(file, import.meta.url), "utf8"));
  }
  await client.query("COMMIT");
  console.log("Database schema initialized.");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
