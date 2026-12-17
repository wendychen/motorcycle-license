import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useT } from "@/i18n";
import { useProgress } from "@/lib/progress";
import {
  buildExport,
  exportFilename,
  ImportError,
  parseImport,
  type ProgressData,
} from "@/lib/progress-file";

/** Export progress to a file and import it on another device. */
export function ProgressTransfer() {
  const t = useT();
  const replaceAll = useProgress((s) => s.replaceAll);
  const input = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<{ name: string; data: ProgressData } | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function exportFile() {
    const { stats, bookmarks, memos, exams, daily, plan } = useProgress.getState();
    const blob = new Blob(
      [JSON.stringify(buildExport({ stats, bookmarks, memos, exams, daily, plan }), null, 1)],
      {
        type: "application/json",
      },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = exportFilename();
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setMessage(null);
    try {
      setPending({ name: file.name, data: parseImport(await file.text()) });
    } catch (e) {
      setMessage({
        ok: false,
        text: t.home.transfer.error(e instanceof ImportError ? e.message : String(e)),
      });
    } finally {
      if (input.current) input.current.value = "";
    }
  }

  return (
    <section className="rounded-xl bg-surface p-4 ring-1 ring-line">
      <h2 className="text-sm font-semibold">{t.home.transfer.title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{t.home.transfer.hint}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={exportFile}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-surface"
        >
          <Download className="size-4" aria-hidden="true" />
          {t.home.transfer.export}
        </button>
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-medium ring-1 ring-line hover:bg-paper"
        >
          <Upload className="size-4" aria-hidden="true" />
          {t.home.transfer.import}
        </button>
        <input
          ref={input}
          type="file"
          accept="application/json,.json"
          className="hidden"
          aria-label={t.home.transfer.import}
          onChange={(e) => onFile(e.currentTarget.files?.[0])}
        />
      </div>
      {pending && (
        <div
          role="alertdialog"
          aria-label={t.home.transfer.import}
          className="mt-3 rounded-lg bg-amber-soft p-3 ring-1 ring-amber"
        >
          <p className="text-sm font-medium">{t.home.transfer.confirm(pending.name)}</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => {
                replaceAll(pending.data);
                setPending(null);
                setMessage({ ok: true, text: t.home.transfer.done });
              }}
              className="inline-flex min-h-10 items-center rounded-lg bg-ink px-3 text-sm font-medium text-surface"
            >
              {t.home.transfer.replace}
            </button>
            <button
              type="button"
              onClick={() => setPending(null)}
              className="inline-flex min-h-10 items-center px-3 text-sm"
            >
              {t.home.transfer.cancel}
            </button>
          </div>
        </div>
      )}
      {message && (
        <p role="status" className={`mt-3 text-sm ${message.ok ? "text-primary" : "text-bad"}`}>
          {message.text}
        </p>
      )}
    </section>
  );
}
