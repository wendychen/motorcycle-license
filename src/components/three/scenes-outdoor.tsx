/**
 * Open road, mountain, railway and garage scenes. Scooter at the origin facing -z.
 */
import { RoundedBox } from "@react-three/drei";
import {
  Blinker,
  Box,
  Car,
  Cone,
  COLORS,
  CrossLine,
  Ground,
  Hill,
  Line,
  Person,
  Pole,
  Ribbon,
  Road,
  Sign,
  signFaces,
  SIGN_FONT,
  Tree,
  useCanvasTexture,
  type Vec3,
} from "@/components/three/kit";
import { Scooter } from "@/components/three/scooter";

/* ------------------------------------------------------------------ open road + tunnel */

function GuideGantry({ z }: { z: number }) {
  const texture = useCanvasTexture((g) => {
    g.fillStyle = "#1f7a4d";
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 6;
    g.strokeRect(8, 40, 240, 176);
    g.fillStyle = "#ffffff";
    g.font = `700 54px ${SIGN_FONT}`;
    g.textAlign = "center";
    g.fillText("台 9 線", 128, 104);
    g.font = `600 44px ${SIGN_FONT}`;
    g.fillText("隧道 1.2 km", 128, 172);
  }, "gantry");
  return (
    <group position={[0, 0, z]}>
      <Pole position={[-5.4, 0, 0]} height={6.4} radius={0.12} />
      <Pole position={[2.6, 0, 0]} height={6.4} radius={0.12} />
      <Box position={[-1.4, 6.2, 0]} size={[8.2, 0.2, 0.2]} color="#7d8388" />
      <mesh position={[0.2, 5.2, 0.12]}>
        <planeGeometry args={[3, 2.2]} />
        <meshStandardMaterial map={texture} />
      </mesh>
    </group>
  );
}

export function OpenRoadScene() {
  // Two-lane road x -5..2 (centre -1.5); shoulder to x 3.2.
  return (
    <group>
      <Ground color="#86ad6c" />
      {/* The road runs into the tunnel at z -45. */}
      <Road position={[-1.5, 0, -7.5]} width={7} length={75} />
      <Box position={[2.6, 0.005, -7.5]} size={[1.2, 0.01, 75]} color="#9b9688" shadow={false} />
      <Line x={-1.62} z1={-45} z2={30} color={COLORS.yellow} width={0.12} />
      <Line x={-1.38} z1={-45} z2={30} color={COLORS.yellow} width={0.12} />
      <Line x={1.85} z1={-45} z2={30} />
      <Line x={-4.85} z1={-45} z2={30} />

      <GuideGantry z={-26} />
      <Sign
        position={[3.4, 0, -10]}
        shape="square"
        size={0.9}
        draw={signFaces.text("隧道\n請開燈", "#1f4fa3", "#ffffff", 64)}
        drawKey="tunnel-lights"
      />

      {/* Tunnel portal cut into the hillside */}
      <Hill position={[-1.5, 0, -78]} radius={34} height={30} color="#5f8c54" />
      <Box position={[-1.5, 3.8, -46.5]} size={[12, 7.6, 3]} color="#b9b5aa" />
      <mesh position={[-1.5, 2.6, -44.86]}>
        <circleGeometry args={[3.8, 24, 0, Math.PI]} />
        <meshStandardMaterial color="#141618" />
      </mesh>
      <Box position={[-1.5, 1.3, -44.88]} size={[7.6, 2.6, 0.02]} color="#141618" shadow={false} />

      {/* Broken-down car on the shoulder with hazards on and a triangle behind */}
      <Car position={[2.8, 0, -18]} hazard color="#d9d3c3" />
      <mesh position={[2.8, 0.32, -12]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 3]} />
        <meshStandardMaterial color="#e2382c" emissive="#ff3b2b" emissiveIntensity={0.4} />
      </mesh>

      {/* Oncoming traffic */}
      <Car position={[-3.3, 0, -40]} rotationY={Math.PI} color="#3d6aa3" />

      {[
        [8, -6],
        [10, -20],
        [7, -36],
        [-9, -8],
        [-12, -24],
        [-8, -42],
        [14, 4],
        [-15, 6],
      ].map(([x, z]) => (
        <Tree key={`${x}${z}`} position={[x, 0, z]} scale={1.1} />
      ))}
      <Hill position={[30, 0, -55]} radius={22} height={14} />
      <Hill position={[-34, 0, -48]} radius={24} height={16} color="#6b9660" />

      <Scooter />
    </group>
  );
}

/* ------------------------------------------------------------------ mountain */

// Road centreline: straight ahead, then a right-hand bend.
const MOUNTAIN_ROAD: Vec3[] = [
  [-1.6, 0, 12],
  [-1.6, 0, -2],
  [-0.4, 0, -10],
  [4, 0, -17],
  [12, 0, -21],
  [24, 0, -22],
  [36, 0, -20],
];

export function MountainScene() {
  return (
    <group>
      <Ground color="#7b9c63" />
      <Ribbon points={MOUNTAIN_ROAD} width={6.6} color={COLORS.asphalt} y={0.005} />
      <Ribbon
        points={MOUNTAIN_ROAD}
        width={0.1}
        offset={-0.12}
        color={COLORS.yellow}
        y={0.025}
        decal
      />
      <Ribbon
        points={MOUNTAIN_ROAD}
        width={0.1}
        offset={0.12}
        color={COLORS.yellow}
        y={0.025}
        decal
      />
      <Ribbon
        points={MOUNTAIN_ROAD}
        width={0.12}
        offset={3.05}
        color={COLORS.line}
        y={0.025}
        decal
      />
      <Ribbon
        points={MOUNTAIN_ROAD}
        width={0.12}
        offset={-3.05}
        color={COLORS.line}
        y={0.025}
        decal
      />
      {/* Guardrail on the outside of the bend */}
      <Ribbon
        points={MOUNTAIN_ROAD}
        width={0.08}
        offset={-3.7}
        color="#c5cacd"
        y={0.62}
        roughness={0.4}
      />

      <Sign
        position={[2, 0, -1]}
        shape="triangle"
        size={1}
        draw={signFaces.warning((g) => {
          g.lineWidth = 16;
          g.beginPath();
          g.moveTo(110, 200);
          g.lineTo(110, 140);
          g.quadraticCurveTo(110, 100, 150, 100);
          g.stroke();
          g.beginPath();
          g.moveTo(150, 80);
          g.lineTo(178, 100);
          g.lineTo(150, 120);
          g.fill();
        })}
        drawKey="curve-right"
      />
      <Sign
        position={[6.2, 0, -10]}
        shape="triangle"
        size={1}
        draw={signFaces.warning((g) => {
          g.beginPath();
          g.moveTo(80, 205);
          g.lineTo(80, 95);
          g.lineTo(120, 205);
          g.fill();
          [
            [150, 110, 14],
            [165, 145, 18],
            [140, 180, 12],
          ].forEach(([x, y, r]) => {
            g.beginPath();
            g.arc(x, y, r, 0, Math.PI * 2);
            g.fill();
          });
        })}
        drawKey="rocks"
      />

      {/* Rock face and fallen rocks on the inside of the bend */}
      {[
        [9, -8, 2.6],
        [12, -12, 3.4],
        [7, -2, 2],
        [15, -6, 3],
      ].map(([x, z, r]) => (
        <mesh key={`${x}${z}`} position={[x, r * 0.6, z]} castShadow>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#8a8578" flatShading roughness={1} />
        </mesh>
      ))}
      <mesh position={[3.4, 0.25, -13]} castShadow>
        <dodecahedronGeometry args={[0.35, 0]} />
        <meshStandardMaterial color="#8a8578" flatShading />
      </mesh>

      {/* Steep slopes and forest */}
      <Hill position={[22, 0, 4]} radius={18} height={22} color="#5f8a50" />
      <Hill position={[-30, 0, -40]} radius={30} height={30} color="#668f57" />
      <Hill position={[30, 0, -50]} radius={26} height={28} color="#587f4b" />
      <Hill position={[-18, 0, 10]} radius={14} height={12} color="#6f9a5f" />
      {[
        [-7, -6],
        [-8, -16],
        [-6, -26],
        [6, -30],
        [16, -30],
        [-10, 2],
        [26, -14],
      ].map(([x, z]) => (
        <Tree key={`${x}${z}`} position={[x, 0, z]} scale={1.2} />
      ))}
      <Car position={[10, 0, -20.2]} rotationY={-Math.PI / 2 - 0.25} color="#e4dfd2" />

      <Scooter />
    </group>
  );
}

/* ------------------------------------------------------------------ railway crossing */

function CrossingGate({ position, rotationY }: { position: Vec3; rotationY: number }) {
  const stripes = useCanvasTexture((g) => {
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#ffffff" : "#d0342a";
      g.fillRect(i * 32, 0, 32, 256);
    }
  }, "gate-stripes");
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Box position={[0, 0.5, 0]} size={[0.4, 1, 0.4]} color="#e8e4da" />
      {/* Lowered arm reaching across the lane toward -x */}
      <mesh position={[-1.9, 0.95, 0]} castShadow>
        <boxGeometry args={[3.8, 0.12, 0.08]} />
        <meshStandardMaterial map={stripes} />
      </mesh>
    </group>
  );
}

function CrossingSignal({ position, rotationY = 0 }: { position: Vec3; rotationY?: number }) {
  const crossbuck = useCanvasTexture((g) => {
    g.clearRect(0, 0, 256, 256);
    g.save();
    g.translate(128, 128);
    for (const a of [Math.PI / 4, -Math.PI / 4]) {
      g.save();
      g.rotate(a);
      g.fillStyle = "#ffffff";
      g.fillRect(-120, -22, 240, 44);
      g.fillStyle = "#c8372d";
      g.fillRect(-120, -22, 40, 44);
      g.fillRect(-20, -22, 40, 44);
      g.fillRect(80, -22, 40, 44);
      g.restore();
    }
    g.restore();
  }, "crossbuck");
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <Pole position={[0, 0, 0]} height={3.6} radius={0.07} />
      <mesh position={[0, 3.4, 0.1]}>
        <planeGeometry args={[1.2, 1.2]} />
        <meshStandardMaterial map={crossbuck} transparent alphaTest={0.5} />
      </mesh>
      <Box position={[0, 2.4, 0.05]} size={[0.9, 0.12, 0.08]} color="#2b2f33" />
      {[-0.32, 0.32].map((x, i) => (
        <Blinker key={x} period={1} phase={i * 0.5}>
          <mesh position={[x, 2.4, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.05, 14]} />
            <meshStandardMaterial color="#ff3b30" emissive="#ff2a1a" emissiveIntensity={2} />
          </mesh>
        </Blinker>
      ))}
    </group>
  );
}

export function RailwayScene() {
  const sleepers = Array.from({ length: 100 }, (_, i) => -30 + i * 0.6);
  return (
    <group>
      <Ground color="#94ad7c" />
      <Road position={[-1.5, 0, -10]} width={7} length={80} />
      <Line x={-1.62} z1={-50} z2={-12.5} color={COLORS.yellow} width={0.12} />
      <Line x={-1.38} z1={-50} z2={-12.5} color={COLORS.yellow} width={0.12} />
      <Line x={-1.62} z1={-5.5} z2={30} color={COLORS.yellow} width={0.12} />
      <Line x={-1.38} z1={-5.5} z2={30} color={COLORS.yellow} width={0.12} />
      <CrossLine z={-3.6} x1={-1.5} x2={2} width={0.4} />

      {/* Track bed crossing the road along x */}
      <Box position={[0, 0.03, -9]} size={[60, 0.06, 3.4]} color="#8d877b" shadow={false} />
      <Box position={[-1.5, 0.07, -9]} size={[7, 0.04, 3]} color="#9b9a95" shadow={false} />
      {sleepers.map((x) => (
        <Box
          key={x}
          position={[x, 0.08, -9]}
          size={[0.22, 0.08, 2.4]}
          color="#6e5a48"
          shadow={false}
        />
      ))}
      {[-8.47, -9.53].map((z) => (
        <Box
          key={z}
          position={[0, 0.16, z]}
          size={[60, 0.1, 0.08]}
          color="#9aa1a7"
          metalness={0.8}
          roughness={0.3}
        />
      ))}

      <CrossingGate position={[2.3, 0, -6]} rotationY={0} />
      <CrossingGate position={[-5.3, 0, -12]} rotationY={Math.PI} />
      <CrossingSignal position={[2.9, 0, -5.4]} />
      <CrossingSignal position={[-5.9, 0, -12.6]} rotationY={Math.PI} />
      <Sign
        position={[2.6, 0, 8]}
        shape="triangle"
        size={1}
        draw={signFaces.warning((g) => {
          g.fillRect(80, 130, 96, 50);
          g.fillRect(92, 110, 60, 24);
          g.beginPath();
          g.arc(100, 190, 10, 0, Math.PI * 2);
          g.arc(156, 190, 10, 0, Math.PI * 2);
          g.fill();
        })}
        drawKey="train"
      />

      {/* Train approaching from the left */}
      <group position={[-24, 0, -9]}>
        <Box position={[0, 2.1, 0]} size={[18, 3.4, 3]} color="#f3f1ea" roughness={0.4} />
        <Box position={[0, 2.6, 0]} size={[18.02, 0.9, 3.02]} color="#2d3b45" roughness={0.2} />
        <Box position={[0, 1.2, 0]} size={[18.02, 0.25, 3.02]} color="#e3a12f" />
        <Box
          position={[9.04, 2.4, 0]}
          size={[0.05, 1.4, 2.4]}
          color="#fff6d9"
          emissive="#fff2c4"
          emissiveIntensity={1.5}
        />
      </group>

      <Car position={[-3.2, 0, -18]} rotationY={Math.PI} color="#c7c1b2" />
      {[
        [8, 4],
        [10, -18],
        [-10, 2],
        [-12, -22],
      ].map(([x, z]) => (
        <Tree key={`${x}${z}`} position={[x, 0, z]} />
      ))}
      <Hill position={[26, 0, -40]} radius={20} height={12} />

      <Scooter />
    </group>
  );
}

/* ------------------------------------------------------------------ garage */

export function GarageScene() {
  return (
    <group>
      <Ground color="#9a9d95" size={80} />
      <Box position={[0, 0.01, -1]} size={[11, 0.02, 9]} color="#b4b5ae" shadow={false} />
      {/* Back and side walls, open toward the street on the right */}
      <Box position={[0, 2.2, -5.5]} size={[11, 4.4, 0.2]} color="#e8e2d4" />
      <Box position={[-5.5, 2.2, -1]} size={[0.2, 4.4, 9]} color="#ddd6c6" />
      {/* Ceiling: one-sided, facing down, so an overview from above sees into the garage. */}
      <mesh position={[0, 4.45, -1]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11, 9]} />
        <meshStandardMaterial color="#d0c9b8" roughness={0.9} />
      </mesh>

      {/* Shelf with helmets */}
      <Box position={[-1.8, 2.2, -5.2]} size={[3.6, 0.08, 0.5]} color="#8a6a4f" />
      {[
        [-3, "#d64a3a"],
        [-2.1, "#f3f1ea"],
        [-1.2, "#3a6fb5"],
      ].map(([x, c]) => (
        <mesh key={x} position={[x as number, 2.42, -5.15]} castShadow>
          <sphereGeometry args={[0.2, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
          <meshStandardMaterial color={c as string} roughness={0.35} />
        </mesh>
      ))}
      <Box position={[-0.2, 2.35, -5.2]} size={[0.2, 0.3, 0.2]} color="#e0b23c" />
      <Box position={[0.15, 2.35, -5.2]} size={[0.2, 0.3, 0.2]} color="#2f7d4f" />

      {/* Workbench with toolbox and paperwork */}
      <Box position={[-4.6, 0.9, -2]} size={[1.4, 0.08, 3]} color="#8a6a4f" />
      <Box position={[-4.6, 0.45, -2]} size={[1.3, 0.9, 2.9]} color="#6f5745" />
      <Box
        position={[-4.6, 1.12, -2.8]}
        size={[0.6, 0.35, 0.9]}
        color="#c8372d"
        metalness={0.3}
        roughness={0.5}
      />
      <Box position={[-4.5, 0.95, -1.4]} size={[0.32, 0.02, 0.42]} color="#f7f6f1" />
      {/* Licence plate on the wall */}
      <Box position={[-5.38, 1.9, -1.2]} size={[0.02, 0.2, 0.34]} color="#f7f7f2" />

      {/* Tyres stacked in the corner */}
      {[0.2, 0.55, 0.9].map((y) => (
        <mesh key={y} position={[3.8, y, -4.6]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.32, 0.13, 8, 18]} />
          <meshStandardMaterial color="#1f2224" roughness={0.9} />
        </mesh>
      ))}

      {/* Battery-swap station for electric scooters */}
      <group position={[2.2, 0, -5]}>
        <RoundedBox args={[1.3, 2.1, 0.6]} radius={0.08} position={[0, 1.05, 0]} castShadow>
          <meshStandardMaterial color="#2c3238" roughness={0.5} />
        </RoundedBox>
        {[1.6, 1.1, 0.6].map((y) =>
          [-0.3, 0.3].map((x) => (
            <Box
              key={`${x}${y}`}
              position={[x, y, 0.31]}
              size={[0.42, 0.3, 0.02]}
              color="#3de08a"
              emissive="#2fd47b"
              emissiveIntensity={0.8}
              shadow={false}
            />
          )),
        )}
      </group>

      {/* Fuel pump outside */}
      <group position={[6.6, 0, -2.5]}>
        <Box position={[0, 0.8, 0]} size={[0.8, 1.6, 0.5]} color="#e94f37" />
        <Box
          position={[0, 1.2, 0.26]}
          size={[0.5, 0.35, 0.02]}
          color="#1f2a33"
          emissive="#28c2ff"
          emissiveIntensity={0.4}
        />
        <Box position={[0, 1.7, 0]} size={[0.9, 0.2, 0.6]} color="#f3f1ea" />
      </group>

      {/* A box of cargo to strap on, and a helmet on the seat */}
      <Box position={[1.3, 0.25, 0.8]} size={[0.6, 0.5, 0.5]} color="#c49a62" />
      <mesh position={[0, 1.08, 0.45]} castShadow>
        <sphereGeometry args={[0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI / 1.6]} />
        <meshStandardMaterial color="#f0c43a" roughness={0.35} />
      </mesh>

      <pointLight position={[0, 4, -1]} intensity={20} distance={14} color="#fff4dc" />
      <Person position={[2.6, 0, 0.5]} rotationY={-Math.PI / 2.2} shirt="#4f7a9c" />
      <Cone position={[5.5, 0, 2]} />

      <Scooter />
    </group>
  );
}
