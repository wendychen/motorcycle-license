/**
 * Server functions for the admin account and progress sync. Their bodies run on the server
 * only; the client gets small RPC stubs.
 */
import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { parseProgressData, type ProgressData } from "@/lib/progress-file";
import {
  authConfigured,
  checkCredentials,
  clearFailures,
  endSession,
  isAdmin,
  noteFailure,
  startSession,
  tooManyAttempts,
} from "@/server/auth";
import { dbConfigured, loadProgress, saveProgress } from "@/server/db";

/**
 * Whose row to sync. Production uses "admin"; preview deployments and local development get
 * their own rows, so testing never touches real progress even if they share a database.
 */
function owner() {
  const env = process.env.VERCEL_ENV;
  return env === "production" ? "admin" : `admin-${env ?? "local"}`;
}

export const getSession = createServerFn({ method: "GET" }).handler(async () => ({
  admin: await isAdmin(),
  configured: authConfigured(),
  syncAvailable: dbConfigured(),
}));

export const signIn = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const d = (input ?? {}) as Record<string, unknown>;
    return {
      username: String(d.username ?? "").slice(0, 100),
      password: String(d.password ?? "").slice(0, 200),
    };
  })
  .handler(
    async ({
      data,
    }): Promise<{ ok: true } | { ok: false; reason: "invalid" | "locked" | "unconfigured" }> => {
      if (!authConfigured()) return { ok: false, reason: "unconfigured" };
      const ip = getRequestIP({ xForwardedFor: true }) ?? "unknown";
      if (tooManyAttempts(ip)) return { ok: false, reason: "locked" };
      if (!checkCredentials(data.username, data.password)) {
        noteFailure(ip);
        await new Promise((r) => setTimeout(r, 600)); // slow down guessing
        return { ok: false, reason: "invalid" };
      }
      clearFailures(ip);
      await startSession();
      return { ok: true };
    },
  );

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
  endSession();
  return { ok: true };
});

export const pullProgress = createServerFn({ method: "GET" }).handler(async () => {
  if (!(await isAdmin())) throw new Error("Not signed in");
  const row = await loadProgress(owner());
  return row ? { data: parseProgressData(row.data), updatedAt: row.updatedAt } : null;
});

export const pushProgress = createServerFn({ method: "POST" })
  .validator((input: unknown) => parseProgressData(input))
  .handler(async ({ data }): Promise<{ updatedAt: string }> => {
    if (!(await isAdmin())) throw new Error("Not signed in");
    return { updatedAt: await saveProgress(owner(), data satisfies ProgressData) };
  });
