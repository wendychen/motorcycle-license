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
import { HotspotLabels, type SceneLabel } from "@/components/three/hotspot-labels";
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
function CameraRig({ view, sway, instant }: { view: SceneView; sway: boolean; instant: boolean }) {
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

  useEffect(() => {
    goal.current.pos.set(...view.camera);
    goal.current.target.set(...view.target);
    base.current.set(...view.camera);
    moving.current = true;
    if (instant) {
      camera.position.copy(goal.current.pos);
      controls?.target.copy(goal.current.target);
    }
  }, [view, instant, camera, controls]);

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
}: {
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

  return (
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
        <HotspotLabels
          labels={labels}
          onPlace={(p) => onPlace?.(p)}
          onQuestion={(id, place) => onQuestion?.(id, place)}
          practiseLabel={labelText.practise}
          questionLabel={labelText.question}
        />
      )}
      {!still && (
        <OrbitControls
          makeDefault
          enabled={interactive}
          enableZoom={false}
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
  );
}
