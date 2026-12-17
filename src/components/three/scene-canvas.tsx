/**
 * The 3D view: one road scene with the scooter. Loaded lazily, in the browser only.
 *
 * Realism vs. speed: a physically based sky, image-based reflections built from light
 * panels (no downloads), soft shadows and post-processing (ambient occlusion, bloom on
 * lights, filmic tone mapping). A performance monitor drops resolution and ambient
 * occlusion when the frame rate falls; touch devices start on the lighter preset.
 */
import {
  Environment,
  Lightformer,
  OrbitControls,
  PerformanceMonitor,
  Sky,
} from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  N8AO,
  SMAA,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  LabelCards,
  LabelLayout,
  type LabelBounds,
  type LabelRefs,
  type SceneLabel,
} from "@/components/three/hotspot-labels";
import { SCENE_VIEWS, type SceneView } from "@/components/three/registry";
import type { SceneId } from "@/lib/scenes";

/** Sun direction per lighting mood; shared by the sky shader and the shadow-casting light. */
const SUN: Record<SceneView["lighting"], [number, number, number]> = {
  day: [30, 34, 18],
  // Low sun ahead-left: the street is backlit, with long shadows toward the viewer.
  dusk: [-30, 22, -60],
  night: [-10, 20, -5],
  indoor: [14, 12, 6],
};

function Lights({ lighting, shadowSize }: { lighting: SceneView["lighting"]; shadowSize: number }) {
  const sun = SUN[lighting];
  if (lighting === "night") {
    return (
      <>
        <hemisphereLight args={["#3c5277", "#07090c", 0.3]} />
        <directionalLight position={sun} intensity={0.2} color="#9fb4ff" />
      </>
    );
  }
  const warm = lighting === "dusk";
  return (
    <>
      <hemisphereLight
        args={[
          warm ? "#ffd2a6" : "#e8f1ff",
          lighting === "indoor" ? "#9c9688" : "#6e7b62",
          warm ? 0.3 : 0.6,
        ]}
      />
      <directionalLight
        position={sun}
        intensity={warm ? 4.2 : 2.8}
        color={warm ? "#ffb066" : "#fff3df"}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-30}
        shadow-camera-right={30}
        shadow-camera-top={30}
        shadow-camera-bottom={-30}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  );
}

/** Reflections for paint, glass and chrome: soft light panels baked into an env map once. */
function Reflections({ night, dusk }: { night: boolean; dusk: boolean }) {
  return (
    <Environment
      resolution={256}
      frames={1}
      environmentIntensity={night ? 0.25 : dusk ? 0.35 : 0.75}
    >
      <color attach="background" args={[night ? "#0a0e16" : "#b8c7d3"]} />
      <Lightformer form="rect" intensity={night ? 1 : 3} position={[0, 6, -8]} scale={[16, 3, 1]} />
      <Lightformer
        form="rect"
        intensity={night ? 0.5 : 1.5}
        position={[-8, 3, 4]}
        rotation-y={Math.PI / 2}
        scale={[10, 2, 1]}
      />
      <Lightformer
        form="rect"
        intensity={night ? 0.5 : 1.5}
        position={[8, 3, 4]}
        rotation-y={-Math.PI / 2}
        scale={[10, 2, 1]}
      />
      <Lightformer
        form="circle"
        intensity={night ? 0 : 4}
        position={[10, 12, 6]}
        scale={3}
        color="#fff1d6"
      />
    </Environment>
  );
}

/**
 * Glides the camera to each scene's start view (the first time from high above: a short
 * fly-in). Afterwards the user can look around, or on touch screens it sways slowly.
 */
type Vec3 = [number, number, number];

const MIN_DISTANCE = 3;
const MAX_DISTANCE = 90;

/**
 * Camera goal that shows every point (plus the label card above it): centred on their
 * bounding box, pulled back until the bounding sphere fits the narrower of the vertical and
 * horizontal field of view, and tilted up a little for an overview.
 */
export type FitInsets = { top: number; bottom: number; left?: number; right?: number };

function fitGoal(
  points: Vec3[],
  camera: THREE.PerspectiveCamera,
  view: SceneView,
  insets: FitInsets = { top: 0, bottom: 0 },
) {
  const box = new THREE.Box3();
  for (const [x, y, z] of points) {
    box.expandByPoint(new THREE.Vector3(x, y, z));
    box.expandByPoint(new THREE.Vector3(x, y + 3, z)); // leader line + card
  }
  const center = box.getCenter(new THREE.Vector3());
  const radius = box.getBoundingSphere(new THREE.Sphere()).radius + 1.5;
  const vfov = (camera.fov * Math.PI) / 180;
  // Only the band not covered by the page's controls counts (insets are screen fractions).
  const band = Math.max(0.25, 1 - insets.top - insets.bottom);
  const usableV = 2 * Math.atan(Math.tan(vfov / 2) * band);
  const left = insets.left ?? 0;
  const right = insets.right ?? 0;
  const hband = Math.max(0.3, 1 - left - right);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect * hband);
  const halfH = Math.tan(vfov / 2) * camera.aspect; // tan of half the full horizontal view
  // Label cards are a fixed pixel size; on narrow screens step back further so they fit too.
  const cardRoom = camera.aspect < 1 ? 1 + (1 - camera.aspect) * 0.9 : 1.1;
  const dist = Math.min(MAX_DISTANCE, (radius / Math.sin(Math.min(usableV, hfov) / 2)) * cardRoom);
  const dir = new THREE.Vector3(...view.camera).sub(new THREE.Vector3(...view.target)).normalize();
  dir.y = Math.max(dir.y, 0.55);
  dir.normalize();
  const pos = center.clone().addScaledVector(dir, dist);
  // Aim below the centre so the labels sit in the middle of the uncovered band, not the screen.
  const shift = Math.tan(vfov / 2) * (insets.bottom - insets.top) * dist;
  const up = new THREE.Vector3(0, 1, 0);
  const screenUp = up
    .clone()
    .sub(dir.clone().multiplyScalar(up.dot(dir)))
    .normalize();
  // Same sideways: if a panel covers the left, aim left so the labels land in the free right part.
  const screenRight = new THREE.Vector3().crossVectors(dir.clone().negate(), screenUp).normalize();
  const side = halfH * (left - right) * dist;
  const target = center
    .clone()
    .addScaledVector(screenUp, -shift)
    .addScaledVector(screenRight, -side);
  return { pos: pos.addScaledVector(screenUp, -shift).addScaledVector(screenRight, -side), target };
}

function CameraRig({
  view,
  sway,
  instant,
  fit,
  zoom,
}: {
  view: SceneView;
  sway: boolean;
  instant: boolean;
  /** Frame these points (overlay labels); null returns to the scene's normal view. */
  fit: { points: Vec3[]; token: number; insets?: FitInsets } | null;
  /** Each new token moves the camera closer (factor < 1) or farther (> 1). */
  zoom: { token: number; factor: number } | null;
}) {
  const { camera, controls } = useThree() as unknown as {
    camera: THREE.PerspectiveCamera;
    controls: OrbitControlsImpl | null;
  };
  const goal = useRef({
    pos: new THREE.Vector3(...view.camera),
    target: new THREE.Vector3(...view.target),
  });
  const moving = useRef(true);
  const base = useRef(new THREE.Vector3(...view.camera));
  const speed = useRef(1.4);

  const fitToken = fit?.token ?? 0;
  useEffect(() => {
    if (fit && fit.points.length) {
      const g = fitGoal(fit.points, camera, view, fit.insets);
      goal.current.pos.copy(g.pos);
      goal.current.target.copy(g.target);
    } else {
      goal.current.pos.set(...view.camera);
      goal.current.target.set(...view.target);
    }
    base.current.copy(goal.current.pos);
    moving.current = true;
    if (instant) {
      camera.position.copy(goal.current.pos);
      controls?.target.copy(goal.current.target);
    }
    // `fit` is identified by its token; its points are read when the token changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, instant, camera, controls, fitToken]);

  const zoomToken = zoom?.token ?? 0;
  useEffect(() => {
    if (!zoom || !controls) return;
    const offset = camera.position.clone().sub(controls.target);
    const len = Math.min(MAX_DISTANCE, Math.max(MIN_DISTANCE, offset.length() * zoom.factor));
    goal.current.pos.copy(controls.target).addScaledVector(offset.normalize(), len);
    goal.current.target.copy(controls.target);
    base.current.copy(goal.current.pos);
    moving.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoomToken]);

  // A drag during the glide hands control to the user instead of fighting it.
  useEffect(() => {
    if (!controls) return;
    const stop = () => {
      moving.current = false;
    };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controls]);

  useFrame(({ clock }, dt) => {
    const target = controls?.target;
    if (moving.current) {
      const k = 1 - Math.exp(-Math.min(dt, 0.05) * speed.current);
      camera.position.lerp(goal.current.pos, k);
      target?.lerp(goal.current.target, k);
      if (camera.position.distanceTo(goal.current.pos) < 0.02) {
        moving.current = false;
        speed.current = 3; // later scene switches glide faster than the intro
      }
    } else if (sway) {
      const t = clock.elapsedTime * 0.16;
      camera.position.set(
        base.current.x + Math.sin(t) * 1.2,
        base.current.y + Math.sin(t * 0.7) * 0.2,
        base.current.z + Math.cos(t) * 0.5,
      );
    }
    if (target) controls?.update();
    else camera.lookAt(goal.current.target);
  });
  return null;
}

/** Lets the scene renderer (tools/render-scenes.mjs) know the first frames are drawn. */
function ReadySignal({ scene }: { scene: SceneId }) {
  const frames = useRef(0);
  useFrame(() => {
    frames.current += 1;
    if (frames.current === 40)
      (window as unknown as { __sceneReady?: string }).__sceneReady = scene;
  });
  return null;
}

export type Quality = "high" | "low";

export default function SceneCanvas({
  scene,
  interactive,
  sway,
  active = true,
  still = false,
  reducedMotion = false,
  initialQuality = "high",
  labels,
  onPlace,
  onQuestion,
  labelText,
  zoomable = false,
  fitToken = 0,
  zoomCommand = null,
  fitInsets,
  getLabelBounds,
}: {
  /** Where label cards may go (screen px): area between header and controls, minus panels. */
  getLabelBounds?: () => LabelBounds;
  /** Screen fractions covered by the page's controls, so "fit all" frames the visible band. */
  fitInsets?: FitInsets;
  /** Explore mode: wheel/pinch zoom. */
  zoomable?: boolean;
  /** Bump to frame all labels; 0 = the scene's normal view. */
  fitToken?: number;
  /** Bump the token to zoom by `factor` (on-screen +/− buttons). */
  zoomCommand?: { token: number; factor: number } | null;
  /** Related-question labels to pin in the scene (overlay on). */
  labels?: SceneLabel[];
  onPlace?: (place: string) => void;
  onQuestion?: (id: number, place: string) => void;
  labelText?: { practise: (name: string, n: number) => string; question: (id: number) => string };
  scene: SceneId;
  /** Drag to look around. */
  interactive: boolean;
  /** Slow automatic camera movement (touch screens, no drag). */
  sway: boolean;
  /** False while hidden: stop rendering. */
  active?: boolean;
  /** Fixed camera for thumbnails and posters. */
  still?: boolean;
  reducedMotion?: boolean;
  initialQuality?: Quality;
}) {
  const view = SCENE_VIEWS[scene];
  const { Component } = view;
  // Label cards (DOM, beside the canvas) are positioned by LabelLayout (inside it) via refs.
  const labelCards = useRef<(HTMLDivElement | null)[]>([]);
  const labelLines = useRef<(SVGLineElement | null)[]>([]);
  const labelChoice = useRef<number[]>([]);
  const [quality, setQuality] = useState<Quality>(initialQuality);
  const high = quality === "high";
  const night = view.lighting === "night";
  // The first view starts high above the scene so the camera can fly in.
  const [start] = useState<[number, number, number]>(() =>
    still || reducedMotion
      ? view.camera
      : // Straight above and behind the rider, so the descent stays over the road, clear of buildings.
        [view.camera[0], view.camera[1] + 28, view.camera[2] + 24],
  );

  const labelRefs: LabelRefs = {
    cards: labelCards,
    lines: labelLines,
    choice: labelChoice,
  };

  return (
    <div className="relative size-full">
      <Canvas
        shadows="soft"
        dpr={high ? [1, 1.75] : [1, 1.25]}
        frameloop={active ? "always" : "never"}
        // Near plane at 0.3 m (not 0.1) triples depth precision, which stops distant flicker.
        camera={{ position: start, fov: 42, near: 0.3, far: 450 }}
        gl={{ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: still }}
      >
        {!still && <PerformanceMonitor onDecline={() => setQuality("low")} flipflops={2} />}
        <color attach="background" args={[view.sky]} />
        <fog attach="fog" args={[view.sky, ...view.fog]} />
        {(view.lighting === "day" || view.lighting === "dusk") && (
          <Sky
            sunPosition={SUN[view.lighting]}
            turbidity={view.lighting === "dusk" ? 6 : 3}
            rayleigh={view.lighting === "dusk" ? 2.4 : 1.1}
            mieCoefficient={0.006}
            mieDirectionalG={0.85}
            distance={300}
          />
        )}
        <Lights lighting={view.lighting} shadowSize={high ? 2048 : 1024} />
        <Reflections night={night} dusk={view.lighting === "dusk"} />
        <Component />
        {labels && labelText && (
          <LabelLayout labels={labels} refs={labelRefs} getBounds={getLabelBounds} />
        )}
        {!still && (
          <OrbitControls
            makeDefault
            enabled={interactive}
            enableZoom={zoomable}
            minDistance={MIN_DISTANCE}
            maxDistance={MAX_DISTANCE}
            enablePan={false}
            minPolarAngle={0.35}
            maxPolarAngle={1.45}
            rotateSpeed={0.55}
            enableDamping
            dampingFactor={0.08}
          />
        )}
        <CameraRig
          view={view}
          sway={sway && !reducedMotion && !still}
          instant={still || reducedMotion}
          fit={
            fitToken && labels?.length
              ? { points: labels.map((l) => l.anchor), token: fitToken, insets: fitInsets }
              : null
          }
          zoom={zoomCommand}
        />
        <EffectComposer multisampling={0} enableNormalPass={false}>
          <N8AO
            halfRes
            aoRadius={1.2}
            intensity={high ? 2.2 : 0}
            distanceFalloff={0.6}
            quality="performance"
          />
          <Bloom
            luminanceThreshold={0.85}
            luminanceSmoothing={0.2}
            intensity={night ? 0.9 : 0.35}
            mipmapBlur
          />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
          <Vignette offset={0.3} darkness={0.45} />
          <SMAA />
        </EffectComposer>
        {still && <ReadySignal scene={scene} />}
      </Canvas>
      {labels && labelText && (
        <LabelCards
          labels={labels}
          refs={labelRefs}
          onPlace={(p) => onPlace?.(p)}
          onQuestion={(id, place) => onQuestion?.(id, place)}
          practiseLabel={labelText.practise}
          questionLabel={labelText.question}
        />
      )}
    </div>
  );
}
