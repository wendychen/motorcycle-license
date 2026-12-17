import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { useT } from "@/i18n";
import { OFFICIAL_EXAM_URL, pickExam } from "@/lib/bank";
import type { Question } from "@/lib/types";

export const Route = createFileRoute("/exam")({
  component: ExamPage,
});

function ExamPage() {
  const t = useT();
  const [round, setRound] = useState(0);
  const [list, setList] = useState<Question[] | null>(null);

  useEffect(() => {
    setList(pickExam());
  }, [round]);

  const retake = () => {
    setList(null);
    setRound((n) => n + 1);
  };

  if (!list) return <p className="text-sm text-muted">{t.exam.loading}</p>;

  return (
    <div className="flex flex-col gap-4">
      <p className="mx-auto w-full max-w-5xl text-sm text-muted">{t.exam.intro}</p>
      <Session
        key={list.map((q) => q.id).join("-")}
        questions={list}
        mode="exam"
        title={t.exam.title}
        subtitle={t.exam.subtitle}
        onRetake={retake}
      />
      <a
        href={OFFICIAL_EXAM_URL}
        target="_blank"
        rel="noreferrer"
        className="mx-auto inline-flex min-h-11 w-full max-w-5xl items-center text-sm text-primary underline"
      >
        {t.exam.officialLink}
      </a>
    </div>
  );
}
