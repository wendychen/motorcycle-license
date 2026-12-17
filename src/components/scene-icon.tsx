import {
  Ambulance,
  Building2,
  CloudMoonRain,
  Mountain,
  Route,
  Siren,
  SquareParking,
  TrafficCone,
  TrainFront,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { SceneId } from "@/lib/scenes";

const ICONS: Record<SceneId, LucideIcon> = {
  intersection: TrafficCone,
  "city-street": Building2,
  "open-road": Route,
  mountain: Mountain,
  railway: TrainFront,
  "night-rain": CloudMoonRain,
  parking: SquareParking,
  accident: Ambulance,
  checkpoint: Siren,
  garage: Wrench,
};

export function SceneIcon({ scene, className }: { scene: SceneId; className?: string }) {
  const Icon = ICONS[scene];
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
