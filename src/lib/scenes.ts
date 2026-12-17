import rawTags from "@/data/question-tags.json";
import { SCENES, type HotspotId, type SceneId } from "@/data/scenes";
import { getQuestion } from "@/lib/bank";
import type { Locale } from "@/i18n/locale";
import type { Question } from "@/lib/types";

export { SCENES, type HotspotId, type SceneId };

export type QuestionTag = {
  id: number;
  /** Primary place this question belongs, as "scene/hotspot". */
  hotspot: HotspotId;
  /** Other places it also fits (rare). */
  also: HotspotId[];
  /** Short English description of what's tested; groups near-duplicates. */
  concept: string;
  /** Answer depends on a legal number (fine, points, limit…): re-check when laws change. */
  penalty: boolean;
};

export const TAGS = rawTags as QuestionTag[];
const tagById = new Map(TAGS.map((t) => [t.id, t]));

export function tagFor(id: number) {
  return tagById.get(id);
}

export function sceneOf(hotspot: HotspotId): SceneId {
  return hotspot.split("/")[0] as SceneId;
}

const ALL_HOTSPOTS = new Set<string>(
  SCENES.flatMap((s) => s.hotspots.map((h) => `${s.id}/${h.id}`)),
);

export function isHotspotId(value: string): value is HotspotId {
  return ALL_HOTSPOTS.has(value);
}

export function isSceneId(value: string): value is SceneId {
  return SCENES.some((s) => s.id === value);
}

/** Question ids for a hotspot: primary tags first, then questions that "also" fit, each sorted. */
export function idsForHotspot(hotspot: HotspotId): number[] {
  const primary = TAGS.filter((t) => t.hotspot === hotspot).map((t) => t.id);
  const also = TAGS.filter((t) => t.hotspot !== hotspot && t.also.includes(hotspot)).map(
    (t) => t.id,
  );
  return [...primary.sort((a, b) => a - b), ...also.sort((a, b) => a - b)];
}

export function idsForScene(scene: SceneId): number[] {
  const ids = new Set<number>();
  for (const t of TAGS) {
    if (sceneOf(t.hotspot) === scene || t.also.some((h) => sceneOf(h) === scene)) ids.add(t.id);
  }
  return [...ids].sort((a, b) => a - b);
}

export function questionsFor(ids: number[]): Question[] {
  return ids.map((id) => getQuestion(id)).filter((q): q is Question => !!q);
}

/** "Tunnel" for a scene id, "Tunnel · Riding in a tunnel" for a hotspot id. */
export function placeName(place: string, locale: Locale): string | undefined {
  const [sceneId, hotspotId] = place.split("/");
  const scene = SCENES.find((s) => s.id === sceneId);
  if (!scene) return undefined;
  if (!hotspotId) return scene.name[locale];
  const hotspot = (scene.hotspots as readonly { id: string; name: Record<Locale, string> }[]).find(
    (h) => h.id === hotspotId,
  );
  return hotspot ? `${scene.name[locale]} · ${hotspot.name[locale]}` : undefined;
}
