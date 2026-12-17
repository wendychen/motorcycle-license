import { describe, expect, it } from "vitest";
import { buildMessages } from "@/lib/ai-prompt";

describe("buildMessages", () => {
  const q = {
    id: 572,
    stem: "大型車右轉怎麼辦？",
    options: ["加速超越", "保持距離在後方", "跟著右轉"] as [string, string, string],
    answer: 2 as const,
  };

  it("includes the question, options and official answer, in the chosen language", () => {
    const [system, user] = buildMessages(q, "為什麼？", "zh-TW");
    expect(system.content).toContain("繁體中文");
    expect(user.content).toContain("官方題號 572");
    expect(user.content).toContain("(2) 保持距離在後方");
    expect(user.content).toContain("官方答案: (2) 保持距離在後方");
    expect(user.content.endsWith("為什麼？")).toBe(true);
  });

  it("adds the explanation when there is one, and caps the user's text", () => {
    const [, user] = buildMessages({ ...q, explanation: "內輪差" }, "x".repeat(5000), "en");
    expect(user.content).toContain("Explanation: 內輪差");
    expect(user.content.length).toBeLessThan(1400);
  });
});
