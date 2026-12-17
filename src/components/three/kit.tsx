/**
 * Low-poly building blocks shared by every 3D scene. Units are metres; y is up.
 * Scenes put the rider's scooter at the origin facing -z, so traffic keeps right
 * (Taiwan drives on the right) and "ahead" is -z.
 */
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

export type Vec3 = [number, number, number];

/**
 * Paint on the road (lines, text, puddles) sits a few millimetres above the asphalt.
 * Polygon offset pulls it forward in the depth buffer so it never flickers (z-fights)
 * with the surface underneath, even far away.
 */
export const DECAL = {
  polygonOffset: true,
  polygonOffsetFactor: -4,
  polygonOffsetUnits: -4,
} as const;

export const COLORS = {
  asphalt: "#3b4045",
  asphaltWet: "#23272b",
  line: "#f4f1e8",
  yellow: "#e9b10f",
  red: "#c8372d",
  curb: "#b9bdb8",
  sidewalk: "#d9d2c4",
  grass: "#7fa86a",
  concrete: "#a9ada6",
};

/** Flat-shaded standard material: the low-poly look used everywhere. */
export function Mat({
  color,
  emissive,
  emissiveIntensity = 1,
  roughness = 0.85,
  metalness = 0,
  map,
  transparent,
  opacity,
  flat = false,
}: {
  color: string;
  /** Faceted shading; only for natural shapes like rocks and hills. */
  flat?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  map?: THREE.Texture;
  transparent?: boolean;
  opacity?: number;
}) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={emissive ?? "#000000"}
      emissiveIntensity={emissive ? emissiveIntensity : 0}
      roughness={roughness}
      metalness={metalness}
      flatShading={flat}
      map={map}
      transparent={transparent}
      opacity={opacity}
    />
  );
}

export function Box({
  position,
  size,
  color,
  rotation,
  shadow = true,
  ...mat
}: {
  position: Vec3;
  size: Vec3;
  color: string;
  rotation?: Vec3;
  shadow?: boolean;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  map?: THREE.Texture;
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow={shadow} receiveShadow>
      <boxGeometry args={size} />
      <Mat color={color} {...mat} />
    </mesh>
  );
}

export function Ground({ color = COLORS.grass, size = 220 }: { color?: string; size?: number }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
      <planeGeometry args={[size, size]} />
      <Mat color={color} />
    </mesh>
  );
}

/* ---------- Procedural textures (generated once, no downloads) ---------- */

const textureCache = new Map<string, THREE.Texture>();

function canvasTexture(
  key: string,
  size: number,
  draw: (g: CanvasRenderingContext2D, size: number) => void,
) {
  let t = textureCache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d")!, size);
    t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    textureCache.set(key, t);
  }
  return t;
}

/** Repeating copy of a cached texture (shares the image, own repeat). */
function tiled(base: THREE.Texture, rx: number, ry: number) {
  const t = base.clone();
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}

/** Seeded random so textures look the same on every load. */
function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function asphaltTexture() {
  return canvasTexture("asphalt", 512, (g, n) => {
    const rand = rng(11);
    g.fillStyle = "#7d8186";
    g.fillRect(0, 0, n, n);
    // Aggregate speckle and a few darker patches give asphalt its grain.
    for (let i = 0; i < 14000; i++) {
      const v = 95 + Math.floor(rand() * 70);
      g.fillStyle = `rgb(${v},${v},${v + 3})`;
      g.fillRect(rand() * n, rand() * n, 1 + rand() * 1.6, 1 + rand() * 1.6);
    }
    for (let i = 0; i < 18; i++) {
      g.fillStyle = `rgba(40,42,46,${0.05 + rand() * 0.08})`;
      g.beginPath();
      g.ellipse(
        rand() * n,
        rand() * n,
        20 + rand() * 60,
        10 + rand() * 40,
        rand() * 3,
        0,
        Math.PI * 2,
      );
      g.fill();
    }
  });
}

function pavingTexture() {
  return canvasTexture("paving", 256, (g, n) => {
    const rand = rng(5);
    g.fillStyle = "#b9b2a6";
    g.fillRect(0, 0, n, n);
    const tile = n / 4;
    for (let y = 0; y < 4; y++) {
      for (let x = 0; x < 4; x++) {
        const v = 200 + Math.floor(rand() * 22);
        g.fillStyle = `rgb(${v},${v - 6},${v - 16})`;
        g.fillRect(x * tile + 2, y * tile + 2, tile - 4, tile - 4);
      }
    }
  });
}

function facadeTexture(night: boolean) {
  return canvasTexture(`facade:${night}`, 128, (g, n) => {
    const rand = rng(night ? 3 : 7);
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, n, n);
    // 2×2 windows per tile: frame, glass gradient, sill.
    for (let y = 0; y < 2; y++) {
      for (let x = 0; x < 2; x++) {
        const ox = x * 64 + 12;
        const oy = y * 64 + 12;
        g.fillStyle = "#d9d6cf";
        g.fillRect(ox - 3, oy - 3, 46, 38);
        const lit = night && rand() > 0.45;
        const grad = g.createLinearGradient(ox, oy, ox + 40, oy + 32);
        grad.addColorStop(0, lit ? "#ffe2a3" : "#7f95a6");
        grad.addColorStop(1, lit ? "#f2b765" : "#43525e");
        g.fillStyle = grad;
        g.fillRect(ox, oy, 40, 32);
        g.fillStyle = "#cfcac0";
        g.fillRect(ox + 19, oy, 2, 32);
        g.fillStyle = "#b9b4aa";
        g.fillRect(ox - 4, oy + 33, 48, 4);
      }
    }
  });
}

/** A flat road surface. Long axis along z unless rotated. */
export function Road({
  position,
  width,
  length,
  rotationY = 0,
  wet = false,
  layer = 0,
}: {
  position: Vec3;
  width: number;
  length: number;
  rotationY?: number;
  wet?: boolean;
  /** 1 for a road laid over another (junctions), so the overlap never flickers. */
  layer?: number;
}) {
  const map = useMemo(() => tiled(asphaltTexture(), width / 6, length / 6), [width, length]);
  return (
    <mesh
      position={[position[0], position[1] + layer * 0.006, position[2]]}
      rotation={[-Math.PI / 2, 0, rotationY]}
      receiveShadow
    >
      <planeGeometry args={[width, length]} />
      <meshStandardMaterial
        polygonOffset={layer > 0}
        polygonOffsetFactor={-layer}
        polygonOffsetUnits={-layer}
        color={wet ? "#4a5056" : "#8a8f94"}
        map={map}
        roughnessMap={map}
        roughness={wet ? 0.18 : 1}
        metalness={wet ? 0.4 : 0}
      />
    </mesh>
  );
}

/** Painted line along z from z1 to z2 at x. Dashed lines leave gaps. */
export function Line({
  x,
  z1,
  z2,
  color = COLORS.line,
  width = 0.15,
  dash,
  y = 0.02,
}: {
  x: number;
  z1: number;
  z2: number;
  color?: string;
  width?: number;
  /** [painted, gap] lengths in metres. */
  dash?: [number, number];
  y?: number;
}) {
  const segments = useMemo(() => {
    const start = Math.min(z1, z2);
    const end = Math.max(z1, z2);
    if (!dash) return [[start, end]];
    const out: [number, number][] = [];
    for (let z = start; z < end; z += dash[0] + dash[1]) out.push([z, Math.min(end, z + dash[0])]);
    return out;
  }, [z1, z2, dash]);
  return (
    <>
      {segments.map(([a, b]) => (
        <mesh key={a} position={[x, y, (a + b) / 2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[width, b - a]} />
          <meshStandardMaterial color={color} roughness={0.7} {...DECAL} />
        </mesh>
      ))}
    </>
  );
}

/** Painted line along x (across the road) at z. */
export function CrossLine({
  z,
  x1,
  x2,
  color = COLORS.line,
  width = 0.4,
}: {
  z: number;
  x1: number;
  x2: number;
  color?: string;
  width?: number;
}) {
  return (
    <mesh position={[(x1 + x2) / 2, 0.022, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[Math.abs(x2 - x1), width]} />
      <meshStandardMaterial color={color} roughness={0.7} {...DECAL} />
    </mesh>
  );
}

/** Zebra crossing: stripes parallel to the traffic direction (z), spanning x1..x2. */
export function Zebra({
  z,
  x1,
  x2,
  depth = 3,
}: {
  z: number;
  x1: number;
  x2: number;
  depth?: number;
}) {
  const stripes = [];
  for (let x = Math.min(x1, x2) + 0.3; x < Math.max(x1, x2) - 0.2; x += 1) stripes.push(x);
  return (
    <>
      {stripes.map((x) => (
        <mesh key={x} position={[x + 0.25, 0.022, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.5, depth]} />
          <meshStandardMaterial color={COLORS.line} roughness={0.7} {...DECAL} />
        </mesh>
      ))}
    </>
  );
}

/** Zebra crossing for a road running along x (stripes parallel to x). */
export function ZebraX({
  x,
  z1,
  z2,
  depth = 3,
}: {
  x: number;
  z1: number;
  z2: number;
  depth?: number;
}) {
  const stripes = [];
  for (let z = Math.min(z1, z2) + 0.3; z < Math.max(z1, z2) - 0.2; z += 1) stripes.push(z);
  return (
    <>
      {stripes.map((z) => (
        <mesh key={z} position={[x, 0.022, z + 0.25]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[depth, 0.5]} />
          <meshStandardMaterial color={COLORS.line} roughness={0.7} {...DECAL} />
        </mesh>
      ))}
    </>
  );
}

/** Painted rectangle outline on the road. */
export function BoxOutline({
  center,
  size,
  color = COLORS.line,
  width = 0.15,
}: {
  center: [number, number];
  size: [number, number];
  color?: string;
  width?: number;
}) {
  const [cx, cz] = center;
  const [w, d] = size;
  return (
    <>
      <CrossLine z={cz - d / 2} x1={cx - w / 2} x2={cx + w / 2} color={color} width={width} />
      <CrossLine z={cz + d / 2} x1={cx - w / 2} x2={cx + w / 2} color={color} width={width} />
      <Line x={cx - w / 2} z1={cz - d / 2} z2={cz + d / 2} color={color} width={width} />
      <Line x={cx + w / 2} z1={cz - d / 2} z2={cz + d / 2} color={color} width={width} />
    </>
  );
}

/** Sidewalk slab with a curb, long axis along z unless rotated. */
export function Sidewalk({
  position,
  size,
  rotationY = 0,
  color = COLORS.sidewalk,
}: {
  position: Vec3;
  size: [number, number];
  rotationY?: number;
  color?: string;
}) {
  const map = useMemo(() => tiled(pavingTexture(), size[0] / 1.2, size[1] / 1.2), [size]);
  return (
    <mesh position={[position[0], 0.08, position[2]]} rotation={[0, rotationY, 0]} receiveShadow>
      <boxGeometry args={[size[0], 0.16, size[1]]} />
      <meshStandardMaterial color={color} map={map} roughness={0.95} />
    </mesh>
  );
}

export type ShopSign = { text: string; bg: string; fg?: string };

/** Vertical shop sign (直式招牌) sticking out from a facade, text running top to bottom. */
function VerticalSign({
  position,
  sign,
  night,
}: {
  position: Vec3;
  sign: ShopSign;
  night: boolean;
}) {
  const texture = useCanvasTexture((g) => {
    g.fillStyle = sign.bg;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = sign.fg ?? "#ffffff";
    g.font = `800 52px ${SIGN_FONT}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    const chars = [...sign.text];
    chars.forEach((ch, i) => g.fillText(ch, 128, 128 + (i - (chars.length - 1) / 2) * 56));
  }, `vsign:${sign.text}:${sign.bg}`);
  return (
    <mesh position={position} rotation={[0, Math.PI / 2, 0]}>
      <boxGeometry args={[0.9, 3.6, 0.12]} />
      <meshStandardMaterial
        map={texture}
        emissive={night ? "#ffffff" : "#000000"}
        emissiveMap={night ? texture : null}
        emissiveIntensity={night ? 0.9 : 0}
        roughness={0.5}
      />
    </mesh>
  );
}

export function Building({
  position,
  size,
  color,
  night = false,
  arcade = false,
  signs = [],
  seed = 1,
}: {
  /** Ground-level centre. */
  position: Vec3;
  size: Vec3;
  color: string;
  night?: boolean;
  /** Taiwanese 騎樓: an open ground-floor walkway with columns, facing -x. */
  arcade?: boolean;
  /** Vertical shop signs on the street side. */
  signs?: ShopSign[];
  seed?: number;
}) {
  const [w, h, d] = size;
  const base = arcade ? 3.2 : 0;
  const texture = useMemo(
    () =>
      tiled(
        facadeTexture(night),
        Math.max(1, Math.round(d / 3.4)),
        Math.max(1, Math.round((h - base) / 3.2)),
      ),
    [night, h, d, base],
  );
  // A few air-conditioner units under windows: a staple of Taiwanese facades.
  const acUnits = useMemo(() => {
    const rand = rng(seed * 97 + 13);
    const out: Vec3[] = [];
    for (let y = base + 2.4; y < h - 1; y += 3.2) {
      for (let z = -d / 2 + 1.2; z < d / 2 - 0.6; z += 1.7)
        if (rand() > 0.72) out.push([-w / 2 - 0.27, y, z]);
    }
    return out;
  }, [seed, w, h, d, base]);
  return (
    <group position={position}>
      <mesh position={[0, base + (h - base) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - base, d]} />
        <meshStandardMaterial
          color={color}
          map={texture}
          emissive={night ? "#ffd9a0" : "#000000"}
          emissiveMap={night ? texture : null}
          emissiveIntensity={night ? 0.55 : 0}
          roughness={0.9}
        />
      </mesh>
      {/* Parapet */}
      <Box position={[0, h + 0.25, 0]} size={[w + 0.1, 0.5, d + 0.1]} color={color} />
      {acUnits.map((p, i) => (
        <Box key={i} position={p} size={[0.5, 0.55, 0.85]} color="#e9e8e3" roughness={0.6} />
      ))}
      {signs.map((sign, i) => (
        <VerticalSign
          key={sign.text}
          sign={sign}
          night={night}
          position={[
            -w / 2 - 0.5,
            base + 3.2,
            -d / 2 + 1.2 + i * Math.min(3, (d - 2) / Math.max(1, signs.length)),
          ]}
        />
      ))}
      {arcade && (
        <>
          {/* Shopfronts set back 2.4 m behind the columns, leaving a covered walkway. */}
          <Box position={[1.2, base / 2, 0]} size={[w - 2.4, base, d]} color="#6f6a62" />
          <Box
            position={[-w / 2 + 2.34, 1.35, 0]}
            size={[0.04, 2.3, d - 1.2]}
            color={night ? "#ffe6b8" : "#a9b9c2"}
            emissive={night ? "#ffd38a" : undefined}
            emissiveIntensity={0.8}
            roughness={0.15}
            metalness={0.2}
            shadow={false}
          />
          {/* Ceiling of the walkway and the horizontal sign band above it */}
          <Box position={[-w / 2 + 1.2, base - 0.13, 0]} size={[2.4, 0.2, d]} color="#d8d3c8" />
          <Box
            position={[-w / 2 - 0.06, base + 0.45, 0]}
            size={[0.08, 0.9, d - 0.4]}
            color={signs[0]?.bg ?? "#2e6b8f"}
          />
          {Array.from({ length: Math.max(2, Math.round(d / 4) + 1) }, (_, i) => {
            const z = -d / 2 + 0.3 + (i * (d - 0.6)) / Math.max(1, Math.round(d / 4));
            return (
              <Box
                key={i}
                position={[-w / 2 + 0.3, base / 2, z]}
                size={[0.5, base, 0.5]}
                color={color}
              />
            );
          })}
        </>
      )}
    </group>
  );
}

export function Tree({ position, scale = 1 }: { position: Vec3; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.1, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.17, 2.2, 8]} />
        <Mat color="#6b4f3a" />
      </mesh>
      {(
        [
          [0, 2.7, 0, 1.15, "#4d8245"],
          [0.55, 2.35, 0.3, 0.8, "#5a9150"],
          [-0.5, 2.45, -0.25, 0.85, "#46793f"],
          [0.1, 3.3, -0.1, 0.75, "#5c9652"],
        ] as const
      ).map(([x, y, z, r, c]) => (
        <mesh key={`${x}${y}`} position={[x, y, z]} castShadow>
          <icosahedronGeometry args={[r, 1]} />
          <Mat color={c} roughness={0.9} />
        </mesh>
      ))}
    </group>
  );
}

function Wheel({
  position,
  radius = 0.33,
  width = 0.24,
}: {
  position: Vec3;
  radius?: number;
  width?: number;
}) {
  return (
    <mesh position={position} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[radius, radius, width, 12]} />
      <Mat color="#1f2224" />
    </mesh>
  );
}

/** A small car, nose toward -z. */
export function Car({
  position,
  rotationY = 0,
  color = "#d8dde0",
  lights = false,
  hazard = false,
}: {
  position: Vec3;
  rotationY?: number;
  color?: string;
  /** Headlights and taillights on (night). */
  lights?: boolean;
  /** Blinking hazard lights. */
  hazard?: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box position={[0, 0.6, 0]} size={[1.8, 0.7, 4.2]} color={color} roughness={0.5} />
      <Box position={[0, 1.2, 0.3]} size={[1.6, 0.6, 2.2]} color={color} roughness={0.5} />
      <Box position={[0, 1.2, -0.84]} size={[1.5, 0.5, 0.05]} color="#2d3b45" roughness={0.2} />
      <Box position={[0, 1.2, 1.44]} size={[1.5, 0.5, 0.05]} color="#2d3b45" roughness={0.2} />
      {[-0.65, 0.65].map((x) => (
        <group key={x}>
          <Box
            position={[x, 0.7, -2.125]}
            size={[0.35, 0.15, 0.03]}
            color="#fff7df"
            emissive={lights ? "#fff2c4" : undefined}
            emissiveIntensity={2}
            shadow={false}
          />
          <Blinker on={hazard}>
            <Box
              position={[x, 0.7, 2.125]}
              size={[0.35, 0.15, 0.03]}
              color={hazard ? "#ff9a1f" : "#b3261e"}
              emissive={lights || hazard ? (hazard ? "#ff9a1f" : "#ff2a1a") : undefined}
              emissiveIntensity={2}
              shadow={false}
            />
          </Blinker>
        </group>
      ))}
      <Wheel position={[-0.85, 0.33, -1.35]} />
      <Wheel position={[0.85, 0.33, -1.35]} />
      <Wheel position={[-0.85, 0.33, 1.35]} />
      <Wheel position={[0.85, 0.33, 1.35]} />
    </group>
  );
}

/** Large vehicle (truck or bus), nose toward -z. */
export function BigVehicle({
  position,
  rotationY = 0,
  kind = "truck",
  color = "#e6e2d6",
  cabColor = "#2f6fa3",
}: {
  position: Vec3;
  rotationY?: number;
  kind?: "truck" | "bus";
  color?: string;
  cabColor?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {kind === "truck" ? (
        <>
          <Box position={[0, 1.5, -3.4]} size={[2.4, 2.2, 2]} color={cabColor} roughness={0.5} />
          <Box position={[0, 1.9, -4.43]} size={[2.1, 0.9, 0.04]} color="#22313b" roughness={0.2} />
          <Box position={[0, 2, 1.2]} size={[2.5, 2.8, 7]} color={color} />
        </>
      ) : (
        <>
          <Box position={[0, 1.8, 0]} size={[2.5, 2.8, 11]} color={color} roughness={0.5} />
          <Box position={[0, 2.3, 0]} size={[2.52, 0.9, 10]} color="#2d3b45" roughness={0.2} />
          <Box position={[0, 1, 0]} size={[2.52, 0.25, 11]} color="#1f8a5b" />
        </>
      )}
      {[-1.1, 1.1].flatMap((x) =>
        (kind === "truck" ? [-3.4, 0.4, 3.2] : [-3.6, 3.6]).map((z) => (
          <Wheel key={`${x}${z}`} position={[x, 0.5, z]} radius={0.5} width={0.35} />
        )),
      )}
    </group>
  );
}

/** Blinks its children's emissive glow on and off (hazard lights, crossing signals). */
export function Blinker({
  on = true,
  period = 1,
  phase = 0,
  children,
}: {
  on?: boolean;
  period?: number;
  phase?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!on || !ref.current) return;
    const lit = (clock.elapsedTime / period + phase) % 1 < 0.5;
    ref.current.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && "emissiveIntensity" in m) m.emissiveIntensity = lit ? 2.2 : 0.05;
    });
  });
  return <group ref={ref}>{children}</group>;
}

export function Pole({
  position,
  height = 4,
  color = "#7d8388",
  radius = 0.07,
}: {
  position: Vec3;
  height?: number;
  color?: string;
  radius?: number;
}) {
  return (
    <mesh position={[position[0], position[1] + height / 2, position[2]]} castShadow>
      <cylinderGeometry args={[radius, radius, height, 8]} />
      <Mat color={color} metalness={0.3} roughness={0.6} />
    </mesh>
  );
}

/**
 * Traffic light on a pole with an arm reaching over the road toward -x.
 * The signal head faces +z (toward oncoming riders at the stop line).
 */
export function TrafficLight({
  position,
  armLength = 4,
  rotationY = 0,
  lit = "red",
}: {
  position: Vec3;
  armLength?: number;
  rotationY?: number;
  lit?: "red" | "yellow" | "green";
}) {
  const colors = { red: "#ff3b30", yellow: "#ffc400", green: "#26d07c" } as const;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Pole position={[0, 0, 0]} height={5.4} radius={0.1} />
      <mesh position={[-armLength / 2, 5.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, armLength, 6]} />
        <Mat color="#7d8388" metalness={0.3} />
      </mesh>
      <group position={[-armLength + 0.2, 5.2, 0.15]}>
        <Box position={[0, 0, 0]} size={[1.3, 0.48, 0.3]} color="#2b2f33" />
        {(["red", "yellow", "green"] as const).map((c, i) => (
          <mesh key={c} position={[-0.4 + i * 0.4, 0, 0.16]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.15, 0.15, 0.04, 12]} />
            <meshStandardMaterial
              color={c === lit ? colors[c] : "#3a3f44"}
              emissive={c === lit ? colors[c] : "#000000"}
              emissiveIntensity={c === lit ? 2.5 : 0}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** Draws a sign face on a canvas; the drawing callback works in a 256×256 box. */
export function useCanvasTexture(draw: (g: CanvasRenderingContext2D) => void, key: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    draw(g);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
    // `key` identifies the drawing; draw functions are inline so can't be dependencies.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

export const SIGN_FONT = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif';

/** Common sign faces drawn on canvas, styled after Taiwan's road signs. */
export const signFaces = {
  warning(icon: (g: CanvasRenderingContext2D) => void) {
    return (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#c8372d";
      g.beginPath();
      g.moveTo(128, 14);
      g.lineTo(246, 230);
      g.lineTo(10, 230);
      g.closePath();
      g.fill();
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.moveTo(128, 50);
      g.lineTo(214, 210);
      g.lineTo(42, 210);
      g.closePath();
      g.fill();
      g.fillStyle = "#1b1b1b";
      g.strokeStyle = "#1b1b1b";
      icon(g);
    };
  },
  prohibit(icon: (g: CanvasRenderingContext2D) => void, slash = true) {
    return (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(128, 128, 118, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#1b1b1b";
      g.strokeStyle = "#1b1b1b";
      icon(g);
      g.strokeStyle = "#c8372d";
      g.lineWidth = 26;
      g.beginPath();
      g.arc(128, 128, 105, 0, Math.PI * 2);
      g.stroke();
      if (slash) {
        g.beginPath();
        g.moveTo(54, 54);
        g.lineTo(202, 202);
        g.stroke();
      }
    };
  },
  text(text: string, bg: string, fg = "#ffffff", size = 72) {
    return (g: CanvasRenderingContext2D) => {
      g.fillStyle = bg;
      g.fillRect(0, 0, 256, 256);
      g.strokeStyle = fg;
      g.lineWidth = 8;
      g.strokeRect(10, 10, 236, 236);
      g.fillStyle = fg;
      g.font = `700 ${size}px ${SIGN_FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      const lines = text.split("\n");
      lines.forEach((line, i) =>
        g.fillText(line, 128, 128 + (i - (lines.length - 1) / 2) * size * 1.15),
      );
    };
  },
  speed(limit: number) {
    return (g: CanvasRenderingContext2D) => {
      g.fillStyle = "#ffffff";
      g.beginPath();
      g.arc(128, 128, 118, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = "#c8372d";
      g.lineWidth = 24;
      g.beginPath();
      g.arc(128, 128, 104, 0, Math.PI * 2);
      g.stroke();
      g.fillStyle = "#1b1b1b";
      g.font = `700 96px ${SIGN_FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(String(limit), 128, 136);
    };
  },
};

/** Sign plate on a post, facing +z (toward riders approaching from behind). */
export function Sign({
  position,
  draw,
  drawKey,
  shape = "square",
  size = 0.8,
  height = 2.4,
  rotationY = 0,
}: {
  position: Vec3;
  draw: (g: CanvasRenderingContext2D) => void;
  drawKey: string;
  shape?: "square" | "circle" | "triangle" | "wide";
  size?: number;
  height?: number;
  rotationY?: number;
}) {
  const texture = useCanvasTexture(draw, drawKey);
  const w = shape === "wide" ? size * 2 : size;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Pole position={[0, 0, -0.07]} height={height} radius={0.04} />
      <mesh position={[0, height, 0.01]} castShadow>
        {shape === "circle" ? (
          <circleGeometry args={[size / 2, 24]} />
        ) : (
          <planeGeometry args={[w, size]} />
        )}
        <meshStandardMaterial
          map={texture}
          transparent={shape === "triangle" || shape === "circle"}
          alphaTest={0.5}
          roughness={0.6}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export function Cone({ position }: { position: Vec3 }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]} castShadow>
        <coneGeometry args={[0.22, 0.7, 10]} />
        <Mat color="#f26b1d" />
      </mesh>
      <mesh position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.13, 0.16, 0.12, 10]} />
        <Mat color="#ffffff" />
      </mesh>
      <Box position={[0, 0.02, 0]} size={[0.5, 0.04, 0.5]} color="#f26b1d" />
    </group>
  );
}

/** Simple standing figure, facing +z. */
export function Person({
  position,
  rotationY = 0,
  shirt = "#3d6f9e",
  vest = false,
  pose = "stand",
}: {
  position: Vec3;
  rotationY?: number;
  shirt?: string;
  /** Reflective vest (police, workers). */
  vest?: boolean;
  pose?: "stand" | "kneel" | "sit";
}) {
  const y = pose === "stand" ? 0 : pose === "kneel" ? -0.45 : -0.6;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {pose === "stand" && (
        <>
          <Box position={[-0.1, 0.42, 0]} size={[0.16, 0.84, 0.18]} color="#2f3540" />
          <Box position={[0.1, 0.42, 0]} size={[0.16, 0.84, 0.18]} color="#2f3540" />
        </>
      )}
      {pose !== "stand" && (
        <Box position={[0, 0.2, 0.15]} size={[0.38, 0.3, 0.6]} color="#2f3540" />
      )}
      <mesh position={[0, 1.15 + y, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.45, 4, 8]} />
        <Mat
          color={vest ? "#d7f53a" : shirt}
          emissive={vest ? "#b6d12a" : undefined}
          emissiveIntensity={0.15}
        />
      </mesh>
      <mesh position={[0, 1.7 + y, 0]} castShadow>
        <sphereGeometry args={[0.15, 10, 8]} />
        <Mat color="#e2b48f" />
      </mesh>
    </group>
  );
}

export function StreetLight({
  position,
  rotationY = 0,
  on = false,
}: {
  position: Vec3;
  rotationY?: number;
  on?: boolean;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Pole position={[0, 0, 0]} height={6} radius={0.08} />
      <Box position={[-0.7, 6, 0]} size={[1.5, 0.1, 0.12]} color="#7d8388" />
      <Box
        position={[-1.3, 5.92, 0]}
        size={[0.55, 0.12, 0.3]}
        color="#f5f0dc"
        emissive={on ? "#ffe2a6" : undefined}
        emissiveIntensity={3}
        shadow={false}
      />
      {on && (
        <pointLight
          position={[-1.3, 5.5, 0]}
          intensity={30}
          distance={16}
          decay={1.6}
          color="#ffd79a"
        />
      )}
    </group>
  );
}

/** Hill: a flattened low-poly cone. */
export function Hill({
  position,
  radius,
  height,
  color = "#6f9a5f",
}: {
  position: Vec3;
  radius: number;
  height: number;
  color?: string;
}) {
  return (
    <mesh position={[position[0], position[1] + height / 2, position[2]]} receiveShadow>
      <coneGeometry args={[radius, height, 9, 1]} />
      <Mat color={color} flat />
    </mesh>
  );
}

/** Rain: falling streaks around the camera's focus. */
export function Rain({ count = 1400, area = 40 }: { count?: number; area?: number }) {
  const ref = useRef<THREE.LineSegments>(null);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 6);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * area;
      const y = Math.random() * 14;
      const z = (Math.random() - 0.5) * area - 6;
      pos.set([x, y, z, x + 0.03, y - 0.45, z], i * 6);
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count, area]);
  useFrame((_, dt) => {
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = attr.array as Float32Array;
    const fall = Math.min(dt, 0.05) * 16;
    for (let i = 0; i < a.length; i += 6) {
      a[i + 1] -= fall;
      a[i + 4] -= fall;
      if (a[i + 4] < 0) {
        a[i + 1] += 14;
        a[i + 4] += 14;
      }
    }
    attr.needsUpdate = true;
  });
  return (
    <lineSegments ref={ref} geometry={geometry}>
      <lineBasicMaterial color="#a8c3dc" transparent opacity={0.45} />
    </lineSegments>
  );
}

/** Text painted on the road surface (e.g. 機車停等區), readable from the rider's side. */
export function GroundText({
  text,
  position,
  width = 2.4,
  rotationY = 0,
  color = COLORS.line,
}: {
  text: string;
  position: [number, number];
  width?: number;
  rotationY?: number;
  color?: string;
}) {
  const texture = useCanvasTexture((g) => {
    g.clearRect(0, 0, 256, 256);
    g.fillStyle = color;
    // Fit the whole string inside the 256 px texture.
    g.font = `700 ${Math.min(120, 240 / Math.max(1, text.length))}px ${SIGN_FONT}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 128, 128);
  }, `ground:${text}:${color}`);
  return (
    <mesh position={[position[0], 0.024, position[1]]} rotation={[-Math.PI / 2, 0, rotationY]}>
      <planeGeometry args={[width, width]} />
      <meshStandardMaterial
        map={texture}
        transparent
        depthWrite={false}
        roughness={0.7}
        {...DECAL}
      />
    </mesh>
  );
}

/** Builds a flat ribbon mesh following a curve (roads and lines on the mountain road). */
export function Ribbon({
  points,
  width,
  offset = 0,
  y = 0,
  color,
  roughness = 0.95,
  decal = false,
}: {
  /** Road paint on top of another ribbon: offset in depth so it doesn't flicker. */
  decal?: boolean;
  points: Vec3[];
  width: number;
  /** Sideways offset from the curve centre; positive is to the right of travel. */
  offset?: number;
  y?: number;
  color: string;
  roughness?: number;
}) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    const samples = curve.getSpacedPoints(120);
    const pos: number[] = [];
    const idx: number[] = [];
    samples.forEach((p, i) => {
      const t = curve.getTangentAt(i / (samples.length - 1));
      // Right of travel = tangent × up.
      const right = new THREE.Vector3(-t.z, 0, t.x).normalize();
      const c = p.clone().addScaledVector(right, offset);
      const l = c.clone().addScaledVector(right, -width / 2);
      const r = c.clone().addScaledVector(right, width / 2);
      pos.push(l.x, l.y + y, l.z, r.x, r.y + y, r.z);
      if (i > 0) {
        const a = (i - 1) * 2;
        idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
    // Points are constant per scene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [width, offset, y]);
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        color={color}
        roughness={roughness}
        side={THREE.DoubleSide}
        {...(decal ? DECAL : {})}
      />
    </mesh>
  );
}
