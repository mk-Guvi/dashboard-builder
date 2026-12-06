import { Pool } from "pg";
import { attachDatabasePool } from "@vercel/functions";

const connectionString = process.env.DATABASE_URL ?? "postgresql://user@localhost:5432/zt_reports";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool = globalForPg.pgPool ?? new Pool({
  connectionString,
  max: 5,
  idleTimeoutMillis: 5000,
  connectionTimeoutMillis: 10000,
});

if (!globalForPg.pgPool && process.env.VERCEL) {
  attachDatabasePool(pool);
}

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export function dbError(error: unknown) {
  const pgError = error as { code?: string; message?: string };
  return {
    code: pgError.code ?? "DB_ERROR",
    message: process.env.NODE_ENV === "production"
      ? "Database request failed."
      : pgError.message ?? "Database request failed.",
  };
}
