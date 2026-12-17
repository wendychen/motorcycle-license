/**
 * The hero scooter, built in code: a typical Taiwanese 125 cc step-through.
 * Modelled in a side profile (x forward, y up, z = width) then turned so it faces -z.
 */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";

type P = [number, number];

function profileShape(points: P[]) {
  const shape = new THREE.Shape();
  shape.moveTo(...points[0]);
  // Smooth curve through the outline for a moulded-plastic look.
  const curve = new THREE.SplineCurve(points.map(([x, y]) => new THREE.Vector2(x, y)));
  curve.getPoints(48).forEach((p) => shape.lineTo(p.x, p.y));
  shape.closePath();
  return shape;
}

function useExtruded(points: P[], width: number) {
  return useMemo(() => {
    const g = new THREE.ExtrudeGeometry(profileShape(points), {
      depth: width,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 3,
      curveSegments: 24,
    });
    g.translate(0, 0, -width / 2);
    g.computeVertexNormals();
    return g;
    // Profiles are module constants.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

const REAR_BODY: P[] = [
  [-0.9, 0.46],
  [-0.99, 0.6],
  [-0.9, 0.76],
  [-0.45, 0.8],
  [0.02, 0.78],
  [0.14, 0.6],
  [0.1, 0.4],
  [-0.2, 0.32],
  [-0.6, 0.33],
];

const LEG_SHIELD: P[] = [
  [0.42, 0.32],
  [0.5, 0.7],
  [0.58, 1.02],
  [0.7, 1.08],
  [0.84, 0.92],
  [0.88, 0.62],
  [0.78, 0.36],
];

/** Spotlight aimed down the road; its target must be in the scene graph to take effect. */
function Headlight() {
  const target = useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <primitive object={target} position={[7, 0, 0]} />
      <spotLight
        position={[0.9, 1.1, 0]}
        target={target}
        angle={0.5}
        penumbra={0.6}
        intensity={40}
        distance={24}
        decay={1.4}
        color="#fff2cc"
      />
    </>
  );
}

function WheelAssembly({ x, steer = 0 }: { x: number; steer?: number }) {
  return (
    <group position={[x, 0.25, 0]} rotation={[0, steer, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.19, 0.065, 10, 28]} />
        <meshStandardMaterial color="#1d1f21" roughness={0.9} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.135, 0.135, 0.09, 20]} />
        <meshStandardMaterial color="#b8bec4" metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 0.13, 12]} />
        <meshStandardMaterial color="#4b5258" metalness={0.6} roughness={0.4} />
      </mesh>
    </group>
  );
}

export function Scooter({
  color = "#3a9d7a",
  trim = "#efe8d6",
  headlightOn = false,
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
}: {
  color?: string;
  trim?: string;
  headlightOn?: boolean;
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
}) {
  const rear = useExtruded(REAR_BODY, 0.38);
  const shield = useExtruded(LEG_SHIELD, 0.46);
  const paint = (
    <meshPhysicalMaterial
      color={color}
      roughness={0.35}
      metalness={0.1}
      clearcoat={0.8}
      clearcoatRoughness={0.25}
    />
  );

  return (
    // Modelled facing +x; rotate so the nose points toward -z.
    <group position={position} rotation={[0, rotationY + Math.PI / 2, 0]} scale={scale}>
      <mesh geometry={rear} castShadow receiveShadow>
        {paint}
      </mesh>
      <mesh geometry={shield} castShadow receiveShadow>
        {paint}
      </mesh>

      {/* Cream side panel stripe */}
      <mesh position={[-0.42, 0.58, 0]} castShadow>
        <boxGeometry args={[0.7, 0.06, 0.47]} />
        <meshStandardMaterial color={trim} roughness={0.5} />
      </mesh>

      {/* Floorboard */}
      <mesh position={[0.27, 0.31, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.06, 0.4]} />
        <meshStandardMaterial color="#2a2d30" roughness={0.9} />
      </mesh>

      {/* Seat */}
      <RoundedBox
        args={[0.9, 0.13, 0.36]}
        radius={0.06}
        smoothness={3}
        position={[-0.42, 0.88, 0]}
        castShadow
      >
        <meshStandardMaterial color="#2b2522" roughness={0.75} />
      </RoundedBox>

      {/* Rear grab rail */}
      <mesh position={[-0.86, 0.86, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.17, 0.018, 6, 16, Math.PI]} />
        <meshStandardMaterial color="#8e959b" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Engine / swingarm and muffler (right side) */}
      <mesh position={[-0.35, 0.3, -0.06]} castShadow>
        <boxGeometry args={[0.55, 0.2, 0.2]} />
        <meshStandardMaterial color="#3c4146" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[-0.55, 0.34, 0.2]} rotation={[0, 0, Math.PI / 2 - 0.15]} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.55, 12]} />
        <meshStandardMaterial color="#9aa1a7" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Front fork and fender */}
      {[-0.07, 0.07].map((z) => (
        // Raked fork from the steering head (0.62, 1.0) down to the front axle (0.88, 0.25).
        <mesh key={z} position={[0.75, 0.62, z]} rotation={[0, 0, 0.33]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.8, 8]} />
          <meshStandardMaterial color="#9aa1a7" metalness={0.8} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0.88, 0.25, 0]} rotation={[0, 0, 0.35]} castShadow>
        <torusGeometry args={[0.27, 0.05, 6, 16, Math.PI * 0.55]} />
        {paint}
      </mesh>

      {/* Handlebar cover with headlight */}
      <RoundedBox
        args={[0.3, 0.16, 0.5]}
        radius={0.05}
        smoothness={3}
        position={[0.66, 1.13, 0]}
        castShadow
      >
        {paint}
      </RoundedBox>
      <mesh position={[0.82, 1.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 16]} />
        <meshStandardMaterial
          color="#fffbe8"
          emissive="#fff3c7"
          emissiveIntensity={headlightOn ? 3 : 0.4}
          roughness={0.2}
        />
      </mesh>
      {headlightOn && <Headlight />}
      <mesh position={[0.62, 1.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.72, 8]} />
        <meshStandardMaterial color="#8e959b" metalness={0.8} roughness={0.3} />
      </mesh>
      {[-0.33, 0.33].map((z) => (
        <group key={z}>
          <mesh position={[0.62, 1.16, z]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.12, 10]} />
            <meshStandardMaterial color="#1e1f21" roughness={0.9} />
          </mesh>
          {/* Mirrors */}
          <mesh position={[0.6, 1.27, z * 0.9]} rotation={[0, 0, 0.12]}>
            <cylinderGeometry args={[0.009, 0.009, 0.2, 6]} />
            <meshStandardMaterial color="#2b2e31" />
          </mesh>
          <mesh
            position={[0.59, 1.39, z * 0.92]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[1.25, 0.75, 0.3]}
          >
            <sphereGeometry args={[0.085, 14, 10]} />
            <meshStandardMaterial color="#2b2e31" roughness={0.4} />
          </mesh>
          {/* Front turn signals */}
          <mesh position={[0.8, 1.05, z * 0.62]}>
            <boxGeometry args={[0.04, 0.04, 0.07]} />
            <meshStandardMaterial color="#ffae3d" emissive="#ff9a1f" emissiveIntensity={0.3} />
          </mesh>
        </group>
      ))}

      {/* Taillight, rear signals and plate (Taiwan plates are white) */}
      <mesh position={[-0.99, 0.66, 0]}>
        <boxGeometry args={[0.05, 0.07, 0.24]} />
        <meshStandardMaterial
          color="#c3271d"
          emissive="#ff2a1a"
          emissiveIntensity={headlightOn ? 2.5 : 0.6}
        />
      </mesh>
      {[-0.17, 0.17].map((z) => (
        <mesh key={z} position={[-0.97, 0.6, z]}>
          <boxGeometry args={[0.04, 0.04, 0.06]} />
          <meshStandardMaterial color="#ffae3d" emissive="#ff9a1f" emissiveIntensity={0.3} />
        </mesh>
      ))}
      <mesh position={[-0.98, 0.42, 0]} rotation={[0, 0, -0.2]}>
        <boxGeometry args={[0.02, 0.12, 0.22]} />
        <meshStandardMaterial color="#f7f7f2" roughness={0.6} />
      </mesh>

      <WheelAssembly x={0.88} />
      <WheelAssembly x={-0.62} />
    </group>
  );
}
