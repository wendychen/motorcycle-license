import { describe, expect, it } from "vitest";
import { photosFor } from "@/data/question-photos";
import { getQuestion } from "@/lib/bank";

describe("photosFor", () => {
  it("keeps a question's hand-picked photos first", () => {
    const photos = photosFor(getQuestion(715)!);
    expect(photos[0].src).toBe("/photos/articulated-truck-taiwan.jpg");
  });

  it("adds keyword photos without question-specific tips, max three", () => {
    const q = { id: 99999, stem: "聯結車與大型車右轉時要注意內輪差", options: ["a", "b", "c"] };
    const photos = photosFor(q);
    expect(photos.length).toBeLessThanOrEqual(3);
    expect(photos.map((p) => p.src)).toContain("/photos/articulated-truck-taiwan.jpg");
    expect(photos.every((p) => !p.tip)).toBe(true);
  });

  it("gives no photos when nothing matches", () => {
    expect(photosFor({ id: 99998, stem: "安全帽", options: ["a", "b", "c"] })).toEqual([]);
  });
});
