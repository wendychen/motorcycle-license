/**
 * Related-question labels pinned to objects in the 3D scene: a dot on the object, a thin
 * leader line, and a card with the hotspot's name and question numbers.
 *
 * drei's <Html> renders into a separate React root, so router and i18n context don't reach
 * inside: everything arrives as plain props and callbacks.
 */
import { Html, Line } from "@react-three/drei";

type Vec3 = [number, number, number];

export type SceneLabel = {
  place: string;
  name: string;
  ids: number[];
  anchor: Vec3;
};

const SHOWN_IDS = 5;

export function HotspotLabels({
  labels,
  onPlace,
  onQuestion,
  practiseLabel,
  questionLabel,
}: {
  labels: SceneLabel[];
  onPlace: (place: string) => void;
  onQuestion: (id: number, place: string) => void;
  practiseLabel: (name: string, n: number) => string;
  questionLabel: (id: number) => string;
}) {
  return (
    <>
      {labels.map((label) => {
        const top: Vec3 = [label.anchor[0], label.anchor[1] + 1.6, label.anchor[2]];
        const extra = label.ids.length - SHOWN_IDS;
        return (
          <group key={label.place}>
            <mesh position={label.anchor}>
              <sphereGeometry args={[0.13, 14, 10]} />
              <meshBasicMaterial color="#ffffff" toneMapped={false} />
            </mesh>
            <Line
              points={[label.anchor, top]}
              color="#ffffff"
              lineWidth={1.5}
              transparent
              opacity={0.9}
            />
            <Html position={top} zIndexRange={[30, 10]} style={{ pointerEvents: "none" }}>
              <div className="pointer-events-auto flex w-max max-w-[15rem] -translate-x-1/2 -translate-y-full flex-col gap-1.5 rounded-xl bg-ink/80 p-2 text-surface shadow-lg ring-1 ring-surface/20 backdrop-blur-md">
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
            </Html>
          </group>
        );
      })}
    </>
  );
}
