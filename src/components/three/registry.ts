import type { ComponentType } from "react";
import type { Vec3 } from "@/components/three/kit";
import {
  AccidentScene,
  CheckpointScene,
  CityStreetScene,
  IntersectionScene,
  NightRainScene,
  ParkingScene,
} from "@/components/three/scenes-city";
import {
  GarageScene,
  MountainScene,
  OpenRoadScene,
  RailwayScene,
} from "@/components/three/scenes-outdoor";
import type { SceneId } from "@/lib/scenes";

export type SceneView = {
  Component: ComponentType;
  /** Camera start: behind and above the rider, looking down the road. */
  camera: Vec3;
  target: Vec3;
  sky: string;
  fog: [number, number];
  lighting: "day" | "dusk" | "night" | "indoor";
  /**
   * Where each hotspot's label attaches in the scene (Phase 5 overlay), keyed by the
   * hotspot's id within the scene. Hotspots without a physical spot are listed instead.
   */
  anchors: Partial<Record<string, Vec3>>;
};

export const SCENE_VIEWS: Record<SceneId, SceneView> = {
  intersection: {
    Component: IntersectionScene,
    camera: [4.2, 3.4, 7.5],
    target: [-1.5, 1, -8],
    sky: "#cfe2ea",
    fog: [35, 120],
    lighting: "day",
    anchors: {
      signal: [-0.8, 5.4, -23.4],
      "stop-line": [-1.2, 0.2, 2.2],
      crosswalk: [-4, 0.2, -3],
      "two-stage-left": [0.9, 0.2, -17.3],
      turning: [-1, 0.2, -12],
      "large-vehicle": [-3.3, 3.4, 8],
    },
  },
  "city-street": {
    Component: CityStreetScene,
    camera: [3.2, 2.4, 6.2],
    target: [-0.6, 1.2, -12],
    sky: "#dcc6ad",
    fog: [30, 110],
    lighting: "dusk",
    anchors: {
      lanes: [1.5, 0.2, -6],
      "following-distance": [0.6, 1.6, -14],
      "lane-change": [-0.6, 0.2, -8],
      speed: [4.2, 2.9, -4],
      roadside: [2.4, 1.6, -28],
      roadworks: [-1.9, 1.2, -24],
      alley: [9, 0.5, -48.5],
    },
  },
  "open-road": {
    Component: OpenRoadScene,
    camera: [3.4, 3, 6.5],
    target: [-1, 1.2, -14],
    sky: "#cfe4ec",
    fog: [45, 140],
    lighting: "day",
    anchors: {
      "two-lane-overtaking": [-1.5, 0.2, -8],
      tunnel: [-1.5, 4.2, -45],
      "guide-signs": [0.2, 6.4, -26],
      breakdown: [2.8, 1.6, -15],
    },
  },
  mountain: {
    Component: MountainScene,
    camera: [-3.6, 3.6, 7],
    target: [2, 1, -10],
    sky: "#d6e5e4",
    fog: [30, 110],
    lighting: "day",
    anchors: {
      curve: [2.5, 0.2, -14],
      slope: [-6, 4, -30],
      hazards: [6.2, 2.5, -10],
    },
  },
  railway: {
    Component: RailwayScene,
    camera: [3.8, 3.2, 6.2],
    target: [-1.5, 1, -9],
    sky: "#d1e4e8",
    fog: [40, 130],
    lighting: "day",
    anchors: {
      crossing: [2.9, 3.6, -5.4],
      stuck: [-1.5, 0.4, -9],
    },
  },
  "night-rain": {
    Component: NightRainScene,
    camera: [3.4, 2.8, 6.2],
    target: [-1, 1, -10],
    sky: "#0d1522",
    fog: [10, 55],
    lighting: "night",
    anchors: {
      headlights: [0, 1.2, -2.2],
      "signals-lights": [-0.25, 1.2, -12.9],
      "wet-road": [0.4, 0.2, -17],
      visibility: [-4.4, 2, -30],
    },
  },
  parking: {
    Component: ParkingScene,
    camera: [-3.6, 3.4, 6],
    target: [1.5, 0.6, -6],
    sky: "#d3e4ea",
    fog: [35, 110],
    lighting: "day",
    anchors: {
      "parking-rules": [2.2, 0.4, -11],
      sidewalk: [6.5, 1.5, -6],
    },
  },
  accident: {
    Component: AccidentScene,
    camera: [3.6, 3.2, 6.4],
    target: [0, 1, -12],
    sky: "#d1dfe6",
    fog: [35, 120],
    lighting: "day",
    anchors: {
      "scene-safety": [0.2, 0.6, -5],
      "first-aid": [4, 1, -15],
      "cpr-aed": [3.6, 0.7, -15],
      "after-crash": [0, 1.6, -14.5],
    },
  },
  checkpoint: {
    Component: CheckpointScene,
    camera: [3.6, 3.2, 6.4],
    target: [0, 1, -13],
    sky: "#d3e2ea",
    fog: [35, 120],
    lighting: "day",
    anchors: {
      alcohol: [1.4, 2, -12],
      license: [-0.6, 2, -14.5],
      enforcement: [2.6, 1.8, -19],
      "license-admin": [7.5, 6.5, -30],
    },
  },
  garage: {
    Component: GarageScene,
    camera: [3.4, 2.4, 4.4],
    target: [-0.4, 0.8, -2],
    sky: "#cfd8d6",
    fog: [20, 60],
    lighting: "indoor",
    anchors: {
      "helmet-gear": [-2.1, 2.7, -5.1],
      "load-passenger": [1.3, 0.6, 0.8],
      inspection: [3.8, 1.2, -4.6],
      "vehicle-specs": [0, 0.7, 1],
      "riding-skills": [0, 1.3, -0.6],
      paperwork: [-4.5, 1.1, -1.4],
      "eco-ev": [2.2, 2.3, -5],
    },
  },
};
