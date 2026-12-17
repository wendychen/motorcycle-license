/**
 * Server functions for the admin account and progress sync. Their bodies run on the server
 * only; the client gets small RPC stubs.
 */
import { createServerFn } from "@tanstack/react-start";
import { getRequestIP } from "@tanstack/react-start/server";
import { buildMessages, type AiQuestion } from "@/lib/ai-prompt";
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
import {
  dbConfigured,
  loadExplanations,
  loadProgress,
  saveExplanation as saveExplanationRow,
  saveProgress,
} from "@/server/db";

/**
 * Whose row to sync. Production uses "admin"; preview deployments and local development get
 * their own rows, so testing never touches real progress even if they share a database.
 */
function owner() {
  const env = process.env.VERCEL_ENV;
  return env === "production" ? "admin" : `admin-${env ?? "local"}`;
}

/** AI works with any OpenAI-compatible endpoint (Groq, OpenRouter, Gemini, a local Ollama…). */
function aiConfigured() {
  return !!process.env.AI_MODEL && (!!process.env.AI_API_KEY || !!process.env.AI_BASE_URL);
}

export const getSession = createServerFn({ method: "GET" }).handler(async () => ({
  admin: await isAdmin(),
  configured: authConfigured(),
  syncAvailable: dbConfigured(),
  aiAvailable: aiConfigured(),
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

/** Explanations are shared content: production reads/writes its own rows, testing others. */
function contentScope() {
  return process.env.VERCEL_ENV ?? "local";
}

export const getExplanations = createServerFn({ method: "GET" }).handler(async () => {
  if (!dbConfigured()) return [];
  try {
    return await loadExplanations(contentScope());
  } catch {
    return [];
  }
});

export const saveExplanation = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const d = (input ?? {}) as Record<string, unknown>;
    const id = Number(d.id);
    if (!Number.isInteger(id) || id < 1 || id > 2000) throw new Error("bad question id");
    return { id, zh: String(d.zh ?? "").slice(0, 4000), en: String(d.en ?? "").slice(0, 4000) };
  })
  .handler(async ({ data }) => {
    if (!(await isAdmin())) throw new Error("Not signed in");
    await saveExplanationRow(contentScope(), data.id, data.zh, data.en);
    return { ok: true };
  });

export const askAi = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    const d = (input ?? {}) as { question?: AiQuestion; ask?: unknown; locale?: unknown };
    const q = d.question;
    if (!q || !Array.isArray(q.options) || q.options.length !== 3) throw new Error("bad question");
    return {
      question: {
        id: Number(q.id),
        stem: String(q.stem ?? "").slice(0, 1000),
        options: q.options.map((o) => String(o).slice(0, 300)) as [string, string, string],
        answer: ([1, 2, 3].includes(Number(q.answer)) ? Number(q.answer) : 1) as 1 | 2 | 3,
        explanation: q.explanation ? String(q.explanation).slice(0, 2000) : undefined,
      },
      ask: String(d.ask ?? "").slice(0, 1000),
      locale: d.locale === "en" ? ("en" as const) : ("zh-TW" as const),
    };
  })
  .handler(
    async ({ data }): Promise<{ ok: true; text: string } | { ok: false; reason: string }> => {
      // Admin only: the API key belongs to the site owner.
      if (!(await isAdmin())) return { ok: false, reason: "not signed in" };
      if (!aiConfigured()) return { ok: false, reason: "AI is not configured" };
      const base = (process.env.AI_BASE_URL || "https://api.groq.com/openai/v1").replace(/\/$/, "");
      try {
        const res = await fetch(`${base}/chat/completions`, {
          method: "POST",
          headers: {
            "content-type": "application/json",
            ...(process.env.AI_API_KEY
              ? { authorization: `Bearer ${process.env.AI_API_KEY}` }
              : {}),
          },
          body: JSON.stringify({
            model: process.env.AI_MODEL,
            messages: buildMessages(data.question, data.ask, data.locale),
            temperature: 0.3,
            max_tokens: 600,
          }),
          signal: AbortSignal.timeout(30_000),
        });
        if (!res.ok) return { ok: false, reason: `AI service error ${res.status}` };
        const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
        const text = json.choices?.[0]?.message?.content?.trim();
        return text ? { ok: true, text } : { ok: false, reason: "empty answer" };
      } catch (e) {
        return { ok: false, reason: e instanceof Error ? e.message : "request failed" };
      }
    },
  );
