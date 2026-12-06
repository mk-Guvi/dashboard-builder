import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL ?? "postgresql://user@localhost:5432/zt_reports";

const globalForPg = globalThis as unknown as { pgPool?: Pool };

export const pool = globalForPg.pgPool ?? new Pool({ connectionString });

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export function dbError(error: unknown) {
  const pgError = error as { code?: string; message?: string };
  return {
    code: pgError.code ?? "DB_ERROR",
    message: pgError.message ?? "Database request failed.",
  };
}
