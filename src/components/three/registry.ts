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
};

export const SCENE_VIEWS: Record<SceneId, SceneView> = {
  intersection: {
    Component: IntersectionScene,
    camera: [4.2, 3.4, 7.5],
    target: [-1.5, 1, -8],
    sky: "#cfe2ea",
    fog: [35, 120],
    lighting: "day",
  },
  "city-street": {
    Component: CityStreetScene,
    camera: [3.2, 2.4, 6.2],
    target: [-0.6, 1.2, -12],
    sky: "#dcc6ad",
    fog: [30, 110],
    lighting: "dusk",
  },
  "open-road": {
    Component: OpenRoadScene,
    camera: [3.4, 3, 6.5],
    target: [-1, 1.2, -14],
    sky: "#cfe4ec",
    fog: [45, 140],
    lighting: "day",
  },
  mountain: {
    Component: MountainScene,
    camera: [-3.6, 3.6, 7],
    target: [2, 1, -10],
    sky: "#d6e5e4",
    fog: [30, 110],
    lighting: "day",
  },
  railway: {
    Component: RailwayScene,
    camera: [3.8, 3.2, 6.2],
    target: [-1.5, 1, -9],
    sky: "#d1e4e8",
    fog: [40, 130],
    lighting: "day",
  },
  "night-rain": {
    Component: NightRainScene,
    camera: [3.4, 2.8, 6.2],
    target: [-1, 1, -10],
    sky: "#0d1522",
    fog: [10, 55],
    lighting: "night",
  },
  parking: {
    Component: ParkingScene,
    camera: [-3.6, 3.4, 6],
    target: [1.5, 0.6, -6],
    sky: "#d3e4ea",
    fog: [35, 110],
    lighting: "day",
  },
  accident: {
    Component: AccidentScene,
    camera: [3.6, 3.2, 6.4],
    target: [0, 1, -12],
    sky: "#d1dfe6",
    fog: [35, 120],
    lighting: "day",
  },
  checkpoint: {
    Component: CheckpointScene,
    camera: [3.6, 3.2, 6.4],
    target: [0, 1, -13],
    sky: "#d3e2ea",
    fog: [35, 120],
    lighting: "day",
  },
  garage: {
    Component: GarageScene,
    camera: [3.4, 2.4, 4.4],
    target: [-0.4, 0.8, -2],
    sky: "#cfd8d6",
    fog: [20, 60],
    lighting: "indoor",
  },
};
