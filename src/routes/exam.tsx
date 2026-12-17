import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { OFFICIAL_EXAM_URL, pickExam } from "@/lib/bank";
import type { Question } from "@/lib/types";

export const Route = createFileRoute("/exam")({
  component: ExamPage,
});

function ExamPage() {
  const [round, setRound] = useState(0);
  const [list, setList] = useState<Question[] | null>(null);

  useEffect(() => {
    setList(pickExam());
  }, [round]);

  const retake = () => {
    setList(null);
    setRound((n) => n + 1);
  };

  if (!list) return <p className="text-sm text-muted">正在組卷。</p>;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        正式筆試為 50 題、30 分鐘、85 分及格，其中 15 題為危險感知題（30%）。此處只練 35
        題文字題，按官方文字類別配比抽題，不包含影片題，也不計正式及格分數。
      </p>
      <Session
        key={list.map((q) => q.id).join("-")}
        questions={list}
        mode="exam"
        title="文字題練習"
        subtitle="35 題 · 文字題限時練習"
        onRetake={retake}
      />
      <a
        href={OFFICIAL_EXAM_URL}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        前往監理服務網完整新制模擬考
      </a>
    </div>
  );
}
