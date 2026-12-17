/**
 * Progress sync for the signed-in admin (guests stay local-only).
 *
 * The client remembers which cloud version it last synced with and whether local progress
 * changed since. On each sync:
 *   - no cloud copy yet       → upload this device's progress
 *   - cloud unchanged         → upload if this device changed
 *   - cloud changed           → take it as-is if this device didn't change, otherwise merge
 *                               both (nothing is lost) and upload the result
 */
import { create } from "zustand";
import {
  getSession,
  pullProgress,
  pushProgress,
  signIn as signInFn,
  signOut as signOutFn,
} from "@/lib/account";
import { useProgress } from "@/lib/progress";
import type { ProgressData } from "@/lib/progress-file";
import { mergeProgress } from "@/lib/progress-merge";

export type SyncStatus = "off" | "syncing" | "synced" | "error";

type AccountState = {
  checked: boolean;
  admin: boolean;
  configured: boolean;
  syncAvailable: boolean;
  aiAvailable: boolean;
  status: SyncStatus;
  lastSynced: number | null;
};

export const useAccount = create<AccountState>(() => ({
  checked: false,
  admin: false,
  configured: false,
  syncAvailable: false,
  aiAvailable: false,
  status: "off",
  lastSynced: null,
}));

const META_KEY = "motorcycle-license-sync";
type Meta = { updatedAt: string | null; dirty: boolean };

function readMeta(): Meta {
  try {
    const m = JSON.parse(localStorage.getItem(META_KEY) ?? "null");
    if (m && typeof m === "object") return { updatedAt: m.updatedAt ?? null, dirty: !!m.dirty };
  } catch {
    /* fall through */
  }
  return { updatedAt: null, dirty: false };
}

function writeMeta(meta: Meta) {
  try {
    localStorage.setItem(META_KEY, JSON.stringify(meta));
  } catch {
    /* private mode: sync still works for this session */
  }
}

function snapshot(): ProgressData {
  const { stats, bookmarks, memos, exams, daily, plan } = useProgress.getState();
  return { stats, bookmarks, memos, exams, daily, plan };
}

const hasProgress = (d: ProgressData) =>
  Object.keys(d.stats).length + Object.keys(d.memos).length + Object.keys(d.bookmarks).length > 0;

let applying = false;
let running: Promise<void> | null = null;
let pushTimer: ReturnType<typeof setTimeout> | undefined;
let unsubscribe: (() => void) | null = null;

function apply(data: ProgressData) {
  applying = true;
  useProgress.getState().replaceAll(data);
  applying = false;
}

async function upload(data: ProgressData) {
  const { updatedAt } = await pushProgress({ data });
  writeMeta({ updatedAt, dirty: false });
}

async function doSync() {
  useAccount.setState({ status: "syncing" });
  try {
    const remote = await pullProgress();
    const meta = readMeta();
    const local = snapshot();
    if (!remote) {
      await upload(local);
    } else if (remote.updatedAt === meta.updatedAt) {
      if (meta.dirty) await upload(local);
    } else if (meta.dirty || (meta.updatedAt === null && hasProgress(local))) {
      const merged = mergeProgress(local, remote.data);
      apply(merged);
      await upload(merged);
    } else {
      apply(remote.data);
      writeMeta({ updatedAt: remote.updatedAt, dirty: false });
    }
    useAccount.setState({ status: "synced", lastSynced: Date.now() });
  } catch {
    useAccount.setState({ status: "error" });
  }
}

/** Runs one sync; concurrent calls share the run in progress. */
export function syncNow() {
  if (!useAccount.getState().admin || !useAccount.getState().syncAvailable)
    return Promise.resolve();
  running ??= doSync().finally(() => {
    running = null;
  });
  return running;
}

function onFocus() {
  const last = useAccount.getState().lastSynced ?? 0;
  if (Date.now() - last > 30_000) void syncNow();
}

function onHide() {
  if (document.visibilityState === "hidden" && readMeta().dirty) void syncNow();
}

function startWatching() {
  if (unsubscribe) return;
  // Any change to saved progress marks this device dirty and schedules an upload.
  unsubscribe = useProgress.subscribe((state, prev) => {
    if (applying) return;
    const changed =
      state.stats !== prev.stats ||
      state.bookmarks !== prev.bookmarks ||
      state.memos !== prev.memos ||
      state.exams !== prev.exams ||
      state.daily !== prev.daily ||
      state.plan !== prev.plan;
    if (!changed) return;
    writeMeta({ ...readMeta(), dirty: true });
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => void syncNow(), 3000);
  });
  window.addEventListener("focus", onFocus);
  document.addEventListener("visibilitychange", onHide);
}

function stopWatching() {
  unsubscribe?.();
  unsubscribe = null;
  clearTimeout(pushTimer);
  window.removeEventListener("focus", onFocus);
  document.removeEventListener("visibilitychange", onHide);
}

/** Called once on app start (after saved progress has loaded). */
export async function startSync() {
  try {
    const session = await getSession();
    useAccount.setState({ ...session, checked: true });
    if (session.admin && session.syncAvailable) {
      startWatching();
      await syncNow();
    }
  } catch {
    useAccount.setState({ checked: true });
  }
}

export async function signIn(username: string, password: string) {
  const result = await signInFn({ data: { username, password } });
  if (result.ok) {
    useAccount.setState({ admin: true });
    if (useAccount.getState().syncAvailable) {
      startWatching();
      await syncNow();
    }
  }
  return result;
}

export async function signOut() {
  stopWatching();
  await signOutFn();
  // This device keeps its copy; the next sign-in compares it with the cloud again.
  writeMeta({ updatedAt: null, dirty: false });
  useAccount.setState({ admin: false, status: "off", lastSynced: null });
}
