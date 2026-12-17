import { describe, expect, it } from "vitest";
import rawQuestions from "@/data/questions.json";
import englishQuestions from "@/data/questions.en.json";
import {
  ARCHES,
  getQuestion,
  numberCards,
  pickExam,
  questionText,
  searchQuestions,
  selectQuestions,
  TEXT_BANK_TOTAL,
  TOPIC_IDS,
} from "@/lib/bank";
import { needsReview, nextStat } from "@/lib/progress";

describe("question bank data", () => {
  it("has all 808 questions with ids 1..808 and three non-empty options", () => {
    expect(TEXT_BANK_TOTAL).toBe(808);
    for (let id = 1; id <= 808; id++) {
      const q = getQuestion(id);
      expect(q, `#${id}`).toBeDefined();
      expect(
        q!.options.every((o) => o.length > 0),
        `#${id} options`,
      ).toBe(true);
      expect([1, 2, 3]).toContain(q!.answer);
    }
  });

  it("has no section headings glued onto option text", () => {
    const topics = Object.keys(TOPIC_IDS);
    for (let id = 1; id <= 808; id++) {
      for (const option of getQuestion(id)!.options) {
        for (const topic of topics) expect(option.endsWith(topic), `#${id}`).toBe(false);
      }
    }
  });

  it("keeps each question inside its arch's id range", () => {
    for (const arch of ARCHES) {
      for (let id = arch.from; id <= arch.to; id++) expect(getQuestion(id)!.arch).toBe(arch.id);
    }
  });

  it("figure questions without a stem all have an image", () => {
    for (let id = 1; id <= 808; id++) {
      const q = getQuestion(id)!;
      if (!q.stem) expect(q.image, `#${id}`).toBeTruthy();
    }
  });
});

describe("mistakes book", () => {
  it("adds a question on a wrong answer and removes it after one right answer", () => {
    let s = nextStat(undefined, false);
    s = nextStat(s, false);
    s = nextStat(s, false);
    expect(needsReview(s)).toBe(true);
    s = nextStat(s, true);
    expect(needsReview(s)).toBe(false);
  });

  it("never lists questions that were only answered correctly", () => {
    expect(needsReview(nextStat(undefined, true))).toBe(false);
    expect(needsReview(undefined)).toBe(false);
  });

  it("selects only questions whose last answer was wrong", () => {
    const stats = {
      5: nextStat(undefined, false),
      6: nextStat(nextStat(undefined, false), true),
    };
    const list = selectQuestions({ mode: "mistakes", n: 20, stats, bookmarks: {} });
    expect(list.map((q) => q.id)).toEqual([5]);
  });
});

describe("selection", () => {
  it("builds a 35-question exam with the official 12/12/11 arch split", () => {
    const exam = pickExam();
    expect(exam).toHaveLength(35);
    expect(new Set(exam.map((q) => q.id)).size).toBe(35);
    for (const arch of ARCHES) {
      expect(exam.filter((q) => q.arch === arch.id)).toHaveLength(arch.examQuestions);
    }
  });

  it("filters by sub-topic", () => {
    const list = selectQuestions({
      mode: "topic",
      topic: "cargo",
      n: 40,
      stats: {},
      bookmarks: {},
    });
    expect(list.length).toBe(17);
    expect(list.every((q) => q.topic === "cargo")).toBe(true);
  });
});

describe("search", () => {
  it("ignores whitespace differences", () => {
    expect(searchQuestions("死亡的機率", "zh-TW").map((q) => q.id)).toContain(805);
    expect(searchQuestions("30 公 里", "zh-TW").length).toBeGreaterThan(0);
  });

  it("looks up a question by number", () => {
    expect(searchQuestions("42", "zh-TW").map((q) => q.id)).toEqual([42]);
    expect(searchQuestions("9999", "zh-TW")).toEqual([]);
  });
});

describe("English edition", () => {
  it("covers every question with the same answer", () => {
    expect(englishQuestions).toHaveLength(rawQuestions.length);
    englishQuestions.forEach((q, i) => {
      expect(q.id).toBe(rawQuestions[i].id);
      expect(q.answer, `#${q.id}`).toBe(rawQuestions[i].answer);
      expect(
        q.options.every((o) => o.length > 0),
        `#${q.id}`,
      ).toBe(true);
    });
  });

  it("has a stem exactly where the Chinese bank has one", () => {
    englishQuestions.forEach((q, i) => expect(!!q.stem, `#${q.id}`).toBe(!!rawQuestions[i].stem));
  });

  it("returns English text for English and Chinese otherwise", () => {
    const q = getQuestion(1)!;
    expect(questionText(q, "en").options).toEqual(["head", "shoulder", "waist"]);
    expect(questionText(q, "zh-TW").options).toEqual(["頭部", "肩部", "腰部"]);
  });

  it("searches the English text", () => {
    expect(searchQuestions("license plate", "en").map((q) => q.id)).toContain(263);
    expect(searchQuestions("license plate", "zh-TW")).toEqual([]);
  });

  it("reads number cards from the displayed language", () => {
    const card = numberCards("en").find((c) => c.q.id === 3);
    expect(card?.keep).toEqual(["80"]);
  });
});
