import { Lightbulb, X } from "lucide-react";
import { useEffect, useState } from "react";
import { photosFor, type QuestionPhoto } from "@/data/question-photos";
import type { Question } from "@/lib/types";
import { useLocale, useT } from "@/i18n";

/** Reference photos for a question; tips appear once it has been answered. */
export function QuestionPhotos({ q, revealed }: { q: Question; revealed: boolean }) {
  const t = useT();
  const locale = useLocale();
  const photos = photosFor(q);
  const [open, setOpen] = useState<QuestionPhoto | null>(null);
  if (!photos?.length) return null;

  return (
    <section aria-label={t.photos.title} className="flex flex-col gap-3">
      <h2 className="text-xs font-semibold tracking-wide text-muted">{t.photos.title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        {photos.map((photo) => (
          <li key={photo.src} className="overflow-hidden rounded-xl bg-surface ring-1 ring-line">
            <button
              type="button"
              onClick={() => setOpen(photo)}
              aria-label={t.photos.enlarge}
              className="block w-full cursor-zoom-in"
            >
              <img
                src={photo.src}
                alt={photo.caption[locale]}
                loading="lazy"
                className={`aspect-[4/3] w-full bg-paper transition hover:opacity-90 ${photo.contain ? "object-contain p-2" : "object-cover"}`}
              />
            </button>
            <div className="px-3 py-2.5">
              <p className="text-sm leading-relaxed">{photo.caption[locale]}</p>
              {revealed && photo.tip && (
                <p className="mt-2 flex gap-1.5 rounded-lg bg-good-soft px-2.5 py-2 text-sm leading-relaxed text-ink">
                  <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {photo.tip[locale]}
                </p>
              )}
              <Credit photo={photo} />
            </div>
          </li>
        ))}
      </ul>
      {open && <Lightbox photo={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Credit({ photo }: { photo: QuestionPhoto }) {
  const t = useT();
  return (
    <p className="mt-1.5 text-[11px] text-faint">
      {t.photos.credit(photo.credit.author, photo.credit.license)} ·{" "}
      <a href={photo.credit.source} target="_blank" rel="noreferrer" className="underline">
        Wikimedia Commons
      </a>
    </p>
  );
}

function Lightbox({ photo, onClose }: { photo: QuestionPhoto; onClose: () => void }) {
  const t = useT();
  const locale = useLocale();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.caption[locale]}
      onClick={onClose}
      className="fixed inset-0 z-50 grid place-items-center bg-ink/90 p-4 backdrop-blur-sm"
    >
      <figure className="max-h-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <img
          src={photo.src}
          alt={photo.caption[locale]}
          className="max-h-[80dvh] w-auto rounded-lg"
        />
        <figcaption className="mt-3 text-sm text-surface/90">
          {photo.caption[locale]}
          <span className="mt-1 block text-xs text-surface/60">
            {t.photos.credit(photo.credit.author, photo.credit.license)}
          </span>
        </figcaption>
      </figure>
      <button
        type="button"
        onClick={onClose}
        aria-label={t.photos.close}
        autoFocus
        className="absolute right-4 top-4 grid size-11 place-items-center rounded-full bg-surface/10 text-surface ring-1 ring-surface/30"
      >
        <X className="size-5" aria-hidden="true" />
      </button>
    </div>
  );
}
