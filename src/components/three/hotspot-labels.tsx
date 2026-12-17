/**
 * Related-question labels for the 3D scene, in two parts:
 *
 *  - <LabelLayout> lives inside the <Canvas>: it draws a dot on each real object and, every
 *    frame, lays the cards out in screen space: each card goes above its dot if that spot is
 *    free, otherwise the nearest free spot nearby, never over another card or the page's own
 *    controls, and always on screen. A card keeps its previous spot while that stays free, so
 *    labels don't jitter as the camera moves. The camera never has to back away to make room.
 *  - <LabelCards> is ordinary DOM laid over the canvas (same size, same top-left), holding the
 *    cards and leader lines. LabelLayout positions them directly through refs: no re-render.
 */
import { useFrame, useThree } from "@react-three/fiber";
import { type RefObject } from "react";
import * as THREE from "three";

type Vec3 = [number, number, number];

export type SceneLabel = {
  place: string;
  name: string;
  ids: number[];
  anchor: Vec3;
};

export type Rect = { x: number; y: number; w: number; h: number };

/** Screen area the labels may use, plus rectangles to stay off (panel, buttons). */
export type LabelBounds = { top: number; bottom: number; avoid: Rect[] };

export type LabelRefs = {
  cards: RefObject<(HTMLDivElement | null)[]>;
  lines: RefObject<(SVGLineElement | null)[]>;
  /** Which candidate spot each card used last frame (keeps placement stable). */
  choice: RefObject<number[]>;
};

const SHOWN_IDS = 5;
const GAP = 8;
const LIFT = 46; // card bottom sits this far above its dot

const overlap = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

const projected = new THREE.Vector3();

export function LabelLayout({
  labels,
  refs,
  getBounds,
}: {
  labels: SceneLabel[];
  refs: LabelRefs;
  getBounds?: () => LabelBounds;
}) {
  const { camera, size, gl } = useThree();

  useFrame(() => {
    const W = size.width;
    const H = size.height;
    // Page rectangles arrive in viewport coordinates; convert to canvas coordinates.
    const box = gl.domElement.getBoundingClientRect();
    const raw = getBounds?.() ?? { top: box.top + 72, bottom: box.top + H - 8, avoid: [] };
    const top = raw.top - box.top;
    const bottom = raw.bottom - box.top;
    const placed: Rect[] = raw.avoid.map((r) => ({ ...r, x: r.x - box.left, y: r.y - box.top }));
    const cards = refs.cards.current ?? [];
    const lines = refs.lines.current ?? [];
    const choice = refs.choice.current ?? [];

    labels.forEach((label, i) => {
      const card = cards[i];
      const line = lines[i];
      if (!card || !line) return;
      const p = projected.set(...label.anchor).project(camera);
      let ax = ((p.x + 1) / 2) * W;
      let ay = ((1 - p.y) / 2) * H;
      if (p.z > 1) {
        // Behind the camera: point the card at the nearest bottom edge instead.
        ax = W - ax;
        ay = H;
      }
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      const clampRect = (x: number, y: number): Rect => ({
        x: Math.min(Math.max(x, GAP), W - w - GAP),
        y: Math.min(Math.max(y, top + GAP), bottom - h - GAP),
        w,
        h,
      });
      // Candidate spots around the dot, nearest first.
      const above = { x: ax - w / 2, y: ay - LIFT - h };
      const step = h + GAP;
      const side = w / 2 + GAP + 12;
      const candidates = [
        above,
        { x: above.x, y: above.y - step },
        { x: above.x + side, y: above.y },
        { x: above.x - side, y: above.y },
        { x: above.x + side, y: above.y - step },
        { x: above.x - side, y: above.y - step },
        { x: above.x, y: above.y - 2 * step },
        { x: above.x + 2 * side, y: above.y },
        { x: above.x - 2 * side, y: above.y },
        { x: above.x, y: ay + LIFT },
        { x: above.x + side, y: ay + LIFT },
        { x: above.x - side, y: ay + LIFT },
      ].map((c) => clampRect(c.x, c.y));

      const cost = (r: Rect) => placed.reduce((sum, o) => sum + overlap(r, o), 0);
      const prev = choice[i];
      let r: Rect | undefined;
      // 1. Keep last frame's spot while it's still free (no jitter).
      if (prev !== undefined && prev >= 0 && cost(candidates[prev]) === 0) r = candidates[prev];
      // 2. Otherwise the nearest free spot around the dot.
      if (!r) {
        const k = candidates.findIndex((c) => cost(c) === 0);
        if (k >= 0) {
          choice[i] = k;
          r = candidates[k];
        }
      }
      // 3. Otherwise scan the free screen area for the free spot closest to the dot.
      if (!r) {
        choice[i] = -1;
        const ideal = candidates[0];
        let bestDist = Infinity;
        for (let y = top + GAP; y <= bottom - h - GAP; y += 24) {
          for (let x = GAP; x <= W - w - GAP; x += 24) {
            const c = { x, y, w, h };
            const d = (x - ideal.x) ** 2 + (y - ideal.y) ** 2;
            if (d < bestDist && cost(c) === 0) {
              bestDist = d;
              r = c;
            }
          }
        }
      }
      // 4. Screen genuinely full: least overlap.
      if (!r) {
        r = candidates.reduce((a, c) => (cost(c) < cost(a) ? c : a));
      }
      placed.push(r);
      card.style.transform = `translate(${Math.round(r.x)}px, ${Math.round(r.y)}px)`;
      card.style.visibility = "visible";
      // Leader line from the dot to the nearest point on the card's edge.
      const ex = Math.min(Math.max(ax, r.x + 10), r.x + r.w - 10);
      const ey = ay < r.y ? r.y : ay > r.y + r.h ? r.y + r.h : r.y + r.h / 2;
      line.setAttribute("x1", String(ax));
      line.setAttribute("y1", String(ay));
      line.setAttribute("x2", String(ex));
      line.setAttribute("y2", String(ey));
    });
  });

  return (
    <>
      {labels.map((label) => (
        <mesh key={label.place} position={label.anchor}>
          <sphereGeometry args={[0.13, 14, 10]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

export function LabelCards({
  labels,
  refs,
  onPlace,
  onQuestion,
  practiseLabel,
  questionLabel,
}: {
  labels: SceneLabel[];
  refs: LabelRefs;
  onPlace: (place: string) => void;
  onQuestion: (id: number, place: string) => void;
  practiseLabel: (name: string, n: number) => string;
  questionLabel: (id: number) => string;
}) {
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        {labels.map((label, i) => (
          <line
            key={label.place}
            ref={(el) => {
              refs.lines.current![i] = el;
            }}
            stroke="white"
            strokeOpacity={0.85}
            strokeWidth={1.5}
          />
        ))}
      </svg>
      {labels.map((label, i) => {
        const extra = label.ids.length - SHOWN_IDS;
        return (
          <div
            key={label.place}
            ref={(el) => {
              refs.cards.current![i] = el;
            }}
            // Hidden until the first layout pass has placed it.
            style={{ visibility: "hidden" }}
            className="pointer-events-auto absolute left-0 top-0 flex w-max max-w-[15rem] flex-col gap-1.5 rounded-xl bg-ink/80 p-2 text-surface shadow-lg ring-1 ring-surface/20 backdrop-blur-md will-change-transform"
          >
            <button
              type="button"
              onClick={() => onPlace(label.place)}
              aria-label={practiseLabel(label.name, label.ids.length)}
              className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-0.5 text-left text-xs font-semibold hover:bg-surface/15"
            >
              <span>{label.name}</span>
              <span className="rounded-full bg-surface px-1.5 text-[10px] font-bold text-ink tabular-nums">
                {label.ids.length}
              </span>
            </button>
            <span className="hidden flex-wrap gap-1 sm:flex">
              {label.ids.slice(0, SHOWN_IDS).map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onQuestion(id, label.place)}
                  aria-label={questionLabel(id)}
                  className="min-w-7 rounded-md bg-surface/15 px-1.5 py-0.5 text-[11px] tabular-nums hover:bg-surface hover:text-ink"
                >
                  {id}
                </button>
              ))}
              {extra > 0 && (
                <button
                  type="button"
                  onClick={() => onPlace(label.place)}
                  className="rounded-md px-1.5 py-0.5 text-[11px] text-surface/75 hover:text-surface"
                >
                  +{extra}
                </button>
              )}
            </span>
          </div>
        );
      })}
    </div>
  );
}
