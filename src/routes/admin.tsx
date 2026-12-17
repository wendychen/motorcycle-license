import { createFileRoute } from "@tanstack/react-router";
import { Cloud, CloudAlert, LoaderCircle, LogOut, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useT } from "@/i18n";
import { signIn, signOut, syncNow, useAccount } from "@/lib/sync";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function AdminPage() {
  const t = useT();
  const { checked, admin, configured } = useAccount();
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-4">
      <header>
        <h1 className="text-2xl font-semibold">{t.admin.title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">{t.admin.intro}</p>
      </header>
      {!checked ? (
        <p className="text-sm text-muted">…</p>
      ) : !configured ? (
        <p className="rounded-xl bg-amber-soft p-4 text-sm leading-relaxed ring-1 ring-amber">
          {t.admin.notConfigured}
        </p>
      ) : admin ? (
        <AccountPanel />
      ) : (
        <SignInForm />
      )}
    </div>
  );
}

function SignInForm() {
  const t = useT();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const result = await signIn(username, password);
      if (!result.ok) setError(t.admin.errors[result.reason]);
    } catch {
      setError(t.admin.errors.network);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-3 rounded-xl bg-surface p-5 ring-1 ring-line"
    >
      <label className="flex flex-col gap-1 text-sm font-medium">
        {t.admin.username}
        <input
          value={username}
          onChange={(e) => setUsername(e.currentTarget.value)}
          autoComplete="username"
          required
          className="h-11 rounded-lg bg-paper px-3 font-normal ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        {t.admin.password}
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          autoComplete="current-password"
          required
          className="h-11 rounded-lg bg-paper px-3 font-normal ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </label>
      {error && (
        <p role="alert" className="text-sm text-bad">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-surface disabled:opacity-60"
      >
        {busy && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
        {t.admin.signIn}
      </button>
      <p className="text-xs leading-relaxed text-faint">{t.admin.guestNote}</p>
    </form>
  );
}

function AccountPanel() {
  const t = useT();
  const { status, lastSynced, syncAvailable } = useAccount();
  const time = lastSynced ? new Date(lastSynced).toLocaleTimeString() : null;
  return (
    <section className="flex flex-col gap-4 rounded-xl bg-surface p-5 ring-1 ring-line">
      <p className="font-semibold">{t.admin.signedIn}</p>
      {syncAvailable ? (
        <div className="flex items-center gap-2 text-sm" role="status">
          {status === "syncing" ? (
            <LoaderCircle className="size-4 animate-spin text-muted" aria-hidden="true" />
          ) : status === "error" ? (
            <CloudAlert className="size-4 text-bad" aria-hidden="true" />
          ) : (
            <Cloud className="size-4 text-primary" aria-hidden="true" />
          )}
          {status === "syncing"
            ? t.admin.syncing
            : status === "error"
              ? t.admin.syncError
              : t.admin.synced(time)}
        </div>
      ) : (
        <p className="text-sm text-muted">{t.admin.noDatabase}</p>
      )}
      <p className="text-sm leading-relaxed text-muted">{t.admin.syncExplained}</p>
      <div className="flex flex-wrap gap-2">
        {syncAvailable && (
          <button
            type="button"
            onClick={() => void syncNow()}
            disabled={status === "syncing"}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-surface disabled:opacity-60"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            {t.admin.syncNow}
          </button>
        )}
        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium ring-1 ring-line hover:bg-paper"
        >
          <LogOut className="size-4" aria-hidden="true" />
          {t.admin.signOut}
        </button>
      </div>
      <p className="text-xs leading-relaxed text-faint">{t.admin.comingSoon}</p>
    </section>
  );
}
