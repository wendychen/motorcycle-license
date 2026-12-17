import type { HotspotId, SceneId } from "@/lib/scenes";

type Vec3 = [number, number, number];

/**
 * Where each hotspot's label attaches in its 3D scene, keyed by the hotspot's id within
 * the scene. Pure data (no three.js), so the landing page can use it without loading 3D code.
 * Hotspots without a physical spot (e.g. phone use) appear in the list panel only.
 */
export const SCENE_ANCHORS: Record<SceneId, Partial<Record<string, Vec3>>> = {
  intersection: {
    signal: [-0.8, 5.4, -23.4],
    "stop-line": [-1.2, 0.2, 2.2],
    crosswalk: [-4, 0.2, -3],
    "two-stage-left": [0.9, 0.2, -17.3],
    turning: [-1, 0.2, -12],
    "large-vehicle": [-3.3, 3.4, 8],
  },
  "city-street": {
    lanes: [1.5, 0.2, -6],
    "following-distance": [0.6, 1.6, -14],
    "lane-change": [-0.6, 0.2, -8],
    speed: [4.2, 2.9, -4],
    roadside: [2.4, 1.6, -28],
    roadworks: [-1.9, 1.2, -24],
    alley: [9, 0.5, -48.5],
  },
  "open-road": {
    "two-lane-overtaking": [-1.5, 0.2, -8],
    tunnel: [-1.5, 4.2, -45],
    "guide-signs": [0.2, 6.4, -26],
    breakdown: [2.8, 1.6, -15],
  },
  mountain: {
    curve: [2.5, 0.2, -14],
    slope: [-6, 4, -30],
    hazards: [6.2, 2.5, -10],
  },
  railway: {
    crossing: [2.9, 3.6, -5.4],
    stuck: [-1.5, 0.4, -9],
  },
  "night-rain": {
    headlights: [0, 1.2, -2.2],
    "signals-lights": [-0.25, 1.2, -12.9],
    "wet-road": [0.4, 0.2, -17],
    visibility: [-4.4, 2, -30],
  },
  parking: {
    "parking-rules": [2.2, 0.4, -11],
    sidewalk: [6.5, 1.5, -6],
  },
  accident: {
    "scene-safety": [0.2, 0.6, -5],
    "first-aid": [4, 1, -15],
    "cpr-aed": [3.6, 0.7, -15],
    "after-crash": [0, 1.6, -14.5],
  },
  checkpoint: {
    alcohol: [1.4, 2, -12],
    license: [-0.6, 2, -14.5],
    enforcement: [2.6, 1.8, -19],
    "license-admin": [7.5, 6.5, -30],
  },
  garage: {
    "helmet-gear": [-2.1, 2.7, -5.1],
    "load-passenger": [1.3, 0.6, 0.8],
    inspection: [3.8, 1.2, -4.6],
    "vehicle-specs": [0, 0.7, 1],
    "riding-skills": [0, 1.3, -0.6],
    paperwork: [-4.5, 1.1, -1.4],
    "eco-ev": [2.2, 2.3, -5],
  },
};

export function anchorFor(place: HotspotId): Vec3 | undefined {
  const [scene, hotspot] = place.split("/") as [SceneId, string];
  return SCENE_ANCHORS[scene]?.[hotspot];
}
