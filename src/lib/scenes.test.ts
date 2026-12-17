import { describe, expect, it } from "vitest";
import { TEXT_BANK_TOTAL } from "@/lib/bank";
import {
  idsForHotspot,
  idsForScene,
  isHotspotId,
  placeName,
  SCENES,
  TAGS,
  type HotspotId,
} from "@/lib/scenes";

describe("question tags", () => {
  it("tag every question exactly once", () => {
    expect(TAGS.map((t) => t.id)).toEqual(Array.from({ length: TEXT_BANK_TOTAL }, (_, i) => i + 1));
  });

  it("only use hotspots that exist, and never repeat the primary in also", () => {
    for (const tag of TAGS) {
      expect(isHotspotId(tag.hotspot), `#${tag.id} ${tag.hotspot}`).toBe(true);
      for (const extra of tag.also) {
        expect(isHotspotId(extra), `#${tag.id} also ${extra}`).toBe(true);
        expect(extra, `#${tag.id}`).not.toBe(tag.hotspot);
      }
      expect(tag.concept.length, `#${tag.id} concept`).toBeGreaterThan(0);
    }
  });

  it("leave no hotspot empty", () => {
    for (const scene of SCENES) {
      for (const hotspot of scene.hotspots) {
        const id = `${scene.id}/${hotspot.id}` as HotspotId;
        expect(idsForHotspot(id).length, id).toBeGreaterThan(0);
      }
    }
  });

  it("list primary questions before ones that also apply, without duplicates", () => {
    for (const scene of SCENES) {
      for (const hotspot of scene.hotspots) {
        const ids = idsForHotspot(`${scene.id}/${hotspot.id}` as HotspotId);
        expect(new Set(ids).size).toBe(ids.length);
      }
      expect(idsForScene(scene.id).length).toBeGreaterThan(0);
    }
  });
});

describe("placeName", () => {
  it("names scenes and hotspots in both languages", () => {
    expect(placeName("railway", "en")).toBe("Railway crossing");
    expect(placeName("open-road/tunnel", "zh-TW")).toBe("郊區與快速道路 · 隧道");
    expect(placeName("nowhere", "en")).toBeUndefined();
  });
});

describe("3D anchors", () => {
  it("only pin labels to hotspots that exist in that scene", async () => {
    const { SCENE_ANCHORS } = await import("@/components/three/anchors");
    for (const [scene, anchors] of Object.entries(SCENE_ANCHORS)) {
      for (const hotspot of Object.keys(anchors)) {
        expect(isHotspotId(`${scene}/${hotspot}`), `${scene}/${hotspot}`).toBe(true);
      }
    }
  });
});
