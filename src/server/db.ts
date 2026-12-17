/**
 * Synced progress storage (server only): one row per owner in Neon Postgres. Only the
 * admin syncs today, so the owner is always "admin"; the column leaves room for more.
 */
import { neon } from "@neondatabase/serverless";

let ready: Promise<void> | null = null;

function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

export function dbConfigured() {
  return !!process.env.DATABASE_URL;
}

function ensureTable() {
  ready ??= sql()`
    CREATE TABLE IF NOT EXISTS progress (
      owner text PRIMARY KEY,
      data jsonb NOT NULL,
      updated_at timestamptz NOT NULL DEFAULT now()
    )`.then(() => undefined);
  return ready;
}

export async function loadProgress(
  owner: string,
): Promise<{ data: unknown; updatedAt: string } | null> {
  await ensureTable();
  const rows = await sql()`SELECT data, updated_at FROM progress WHERE owner = ${owner}`;
  if (!rows.length) return null;
  return { data: rows[0].data, updatedAt: new Date(rows[0].updated_at as string).toISOString() };
}

export async function saveProgress(owner: string, data: unknown): Promise<string> {
  await ensureTable();
  const rows = await sql()`
    INSERT INTO progress (owner, data, updated_at) VALUES (${owner}, ${JSON.stringify(data)}::jsonb, now())
    ON CONFLICT (owner) DO UPDATE SET data = EXCLUDED.data, updated_at = now()
    RETURNING updated_at`;
  return new Date(rows[0].updated_at as string).toISOString();
}
