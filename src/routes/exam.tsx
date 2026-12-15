import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Session } from "@/components/session";
import { pickExam } from "@/lib/bank";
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
      <p className="text-sm text-muted">50 題 · 30 分鐘 · 每題 2 分 · 85 分及格。作答中不顯示對錯。</p>
      <Session
        key={list.map((q) => q.id).join("-")}
        questions={list}
        mode="exam"
        title="模擬考"
        subtitle="50 題 · 及格 85 分"
        onRetake={retake}
      />
    </div>
  );
}
