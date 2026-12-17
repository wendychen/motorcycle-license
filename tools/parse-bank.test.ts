import { describe, expect, it } from "vitest";
import { normalizeText, parseBank } from "./parse-bank";

const SAMPLE = `機車駕照筆試題庫 115.1
— 1 —
━━━━━━━━
正確觀念與態度
━━━━━━━━
貨物裝載
題號 答案
題目內容
1
2
機車附載物品，高度不可超過駕駛人
(1)頭部(2)肩部(3)腰部。
2
1
機車附載人員或物品未依規定者，將處駕駛人
多少罰鍰？
(1)新臺幣 300 元~600 元罰鍰(2)600 元(3)1,200 元罰鍰
事故預防及處理
題號 答案
3
3 騎乘電動機車行經住宅區巷弄時？
（1）可以（2)不可以 (3） 不一定。
`;

describe("parseBank", () => {
  const { questions, warnings } = parseBank(SAMPLE);

  it("parses every question without warnings", () => {
    expect(warnings).toEqual([]);
    expect(questions.map((q) => q.id)).toEqual([1, 2, 3]);
  });

  it("assigns arch and sub-topic from headings", () => {
    expect(questions[0]).toMatchObject({ arch: "arch1", topic: "貨物裝載", answer: 2 });
    expect(questions[2].topic).toBe("事故預防及處理");
  });

  it("does not glue the next heading onto the last option", () => {
    expect(questions[1].options[2]).toBe("1,200 元罰鍰");
  });

  it("joins wrapped CJK lines without a space", () => {
    expect(questions[1].stem).toBe("機車附載人員或物品未依規定者，將處駕駛人多少罰鍰？");
  });

  it("handles full-width option markers and an answer sharing the stem line", () => {
    expect(questions[2]).toMatchObject({ answer: 3, options: ["可以", "不可以", "不一定"] });
  });
});

describe("normalizeText", () => {
  it("keeps spaces between numbers and CJK but drops CJK-CJK gaps", () => {
    expect(normalizeText("吊銷駕 照 3 年")).toBe("吊銷駕照 3 年");
  });
});
