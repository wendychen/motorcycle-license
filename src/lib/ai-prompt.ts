/**
 * Builds the tutor prompt for "Ask AI": the question, its options, the official answer and
 * any explanation, so the model explains rather than guesses. Pure, so it can be tested.
 */
export type AiQuestion = {
  id: number;
  stem: string;
  options: [string, string, string];
  answer: 1 | 2 | 3;
  explanation?: string;
};

export function buildMessages(q: AiQuestion, ask: string, locale: "zh-TW" | "en") {
  const zh = locale === "zh-TW";
  const system = zh
    ? "你是台灣機車駕照筆試的家教。用繁體中文、簡潔清楚地回答（200 字內）。以官方題庫答案為準；若你認為法規已更新，可補充說明但不要否定官方答案。"
    : "You are a tutor for Taiwan's motorcycle written license test. Answer clearly and briefly in English (under 150 words). Treat the official answer as correct; if you believe the law has since changed, you may add a note, but don't contradict the official answer.";
  const context = [
    zh ? `官方題號 ${q.id}` : `Official question ${q.id}`,
    `${zh ? "題目" : "Question"}: ${q.stem || (zh ? "（圖示題）" : "(picture question)")}`,
    ...q.options.map((o, i) => `(${i + 1}) ${o}`),
    `${zh ? "官方答案" : "Official answer"}: (${q.answer}) ${q.options[q.answer - 1]}`,
    ...(q.explanation ? [`${zh ? "解說" : "Explanation"}: ${q.explanation}`] : []),
  ].join("\n");
  return [
    { role: "system" as const, content: system },
    { role: "user" as const, content: `${context}\n\n${ask.trim().slice(0, 1000)}` },
  ];
}
