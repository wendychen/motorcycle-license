/**
 * City scenes. The rider's scooter sits at the origin facing -z in the right-hand lane.
 */
import {
  BigVehicle,
  Blinker,
  Box,
  BoxOutline,
  Building,
  Car,
  Cone,
  COLORS,
  DECAL,
  CrossLine,
  Ground,
  GroundText,
  Line,
  Person,
  Pole,
  Rain,
  Road,
  Sidewalk,
  Sign,
  signFaces,
  SIGN_FONT,
  StreetLight,
  TrafficLight,
  type ShopSign,
  Tree,
  Zebra,
  ZebraX,
} from "@/components/three/kit";
import { Scooter } from "@/components/three/scooter";

const BUILDING_COLORS = ["#d9c9b0", "#c8d1cf", "#e3d6c3", "#b9c4c9", "#d7cbb9", "#c9bfae"];

/**
 * Row of buildings along z. `x` is the facade line; `side` says which side of the street
 * the row is on. Buildings (and their 騎樓 arcades) face the street.
 */
const SHOP_SIGNS: ShopSign[] = [
  { text: "早餐店", bg: "#d8452e" },
  { text: "藥局", bg: "#1f7a4d" },
  { text: "機車行", bg: "#1f4f8a" },
  { text: "便利商店", bg: "#2a8c5a" },
  { text: "牙醫診所", bg: "#ffffff", fg: "#1f4f8a" },
  { text: "茶飲", bg: "#f2c94c", fg: "#3b2a12" },
  { text: "眼鏡行", bg: "#5b3c88" },
  { text: "麵店", bg: "#b8332a" },
  { text: "書局", bg: "#263a4f" },
  { text: "五金行", bg: "#c96a1d" },
];

function Street({
  x,
  side,
  from,
  to,
  night = false,
  arcade = true,
  signs = false,
}: {
  x: number;
  side: "left" | "right";
  from: number;
  to: number;
  night?: boolean;
  arcade?: boolean;
  /** Vertical shop signs on the facades. */
  signs?: boolean;
}) {
  const w = 10;
  const blocks = [];
  for (let z = from, i = 0; z > to; i++) {
    const d = 7 + ((i * 37) % 5);
    blocks.push({ z: z - d / 2, d, h: 9 + ((i * 53) % 4) * 3, color: BUILDING_COLORS[i % 6] });
    z -= d + 0.4;
  }
  return (
    <>
      {blocks.map((b) => (
        <group
          key={b.z}
          position={[side === "right" ? x + w / 2 : x - w / 2, 0, b.z]}
          // Buildings are authored with their front facing -x.
          rotation={[0, side === "right" ? 0 : Math.PI, 0]}
        >
          <Building
            position={[0, 0, 0]}
            size={[w, b.h, b.d]}
            color={b.color}
            night={night}
            arcade={arcade}
            seed={Math.round(b.z)}
            signs={signs ? [SHOP_SIGNS[Math.abs(Math.round(b.z)) % SHOP_SIGNS.length]] : []}
          />
        </group>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ intersection */

export function IntersectionScene() {
  // N–S road: x -12.5..2.5 (centre -5). E–W road: z -20..-5 (centre -12.5).
  return (
    <group>
      <Ground color="#9fb28f" />
      <Road position={[-5, 0, 10]} width={15} length={30} />
      <Road position={[-5, 0, -42]} width={15} length={44} />
      <Road position={[-5, 0, -12.5]} width={90} length={15} rotationY={Math.PI / 2} layer={1} />

      {/* Our approach: car stop line, 機車停等區 (motorcycle waiting box), crosswalk */}
      <CrossLine z={3.2} x1={-5} x2={2.5} width={0.45} />
      <BoxOutline center={[-1.25, 0.9]} size={[7.4, 4.2]} />
      <GroundText text="機車停等區" position={[-3.1, 0.9]} width={3} />
      <Zebra z={-3} x1={-12.5} x2={2.5} />
      <Zebra z={-22} x1={-12.5} x2={2.5} />
      <ZebraX x={4.5} z1={-20} z2={-5} />
      <ZebraX x={-14.5} z1={-20} z2={-5} />

      {/* Lane lines */}
      <Line x={-5.12} z1={3.2} z2={25} color={COLORS.yellow} />
      <Line x={-4.88} z1={3.2} z2={25} color={COLORS.yellow} />
      <Line x={-5.12} z1={-62} z2={-23.5} color={COLORS.yellow} />
      <Line x={-4.88} z1={-62} z2={-23.5} color={COLORS.yellow} />
      <Line x={-1.4} z1={3.2} z2={25} dash={[4, 4]} />
      <Line x={-8.6} z1={3.2} z2={25} dash={[4, 4]} />
      <CrossLine z={-12.38} x1={6} x2={40} width={0.12} color={COLORS.yellow} />
      <CrossLine z={-12.62} x1={6} x2={40} width={0.12} color={COLORS.yellow} />
      <CrossLine z={-12.38} x1={-50} x2={-16} width={0.12} color={COLORS.yellow} />
      <CrossLine z={-12.62} x1={-50} x2={-16} width={0.12} color={COLORS.yellow} />

      {/* 兩段式左轉待轉區: ahead-right, in the cross street's westbound lanes */}
      <BoxOutline center={[0.9, -17.3]} size={[3.2, 2.4]} />
      <GroundText text="待轉" position={[0.9, -17.3]} width={1.8} />

      {/* Corners */}
      <Sidewalk position={[19, 0, 15]} size={[33, 24]} />
      <Sidewalk position={[-29, 0, 15]} size={[33, 24]} />
      <Sidewalk position={[19, 0, -45]} size={[33, 42]} />
      <Sidewalk position={[-29, 0, -45]} size={[33, 42]} />
      <Building position={[14, 0, 12]} size={[14, 15, 14]} color="#d9c9b0" arcade />
      <Building position={[14, 0, -34]} size={[14, 21, 16]} color="#c8d1cf" arcade />
      <Building position={[-24, 0, 12]} size={[14, 12, 14]} color="#e3d6c3" />
      <Building position={[-24, 0, -34]} size={[14, 18, 16]} color="#b9c4c9" />
      <Tree position={[4.5, 0.16, 8]} scale={0.9} />
      <Tree position={[4.5, 0.16, 16]} scale={0.9} />
      <Tree position={[-14.5, 0.16, 9]} scale={0.9} />

      <TrafficLight position={[4.2, 0.16, -23.5]} armLength={5.2} lit="red" />
      <TrafficLight position={[-14.2, 0.16, 4.5]} armLength={5.2} rotationY={Math.PI} lit="red" />
      <TrafficLight
        position={[-14.2, 0.16, -23.5]}
        armLength={4}
        rotationY={Math.PI / 2}
        lit="green"
      />

      {/* A bus waiting in the inner lane beside us (blind spot), traffic crossing ahead */}
      <BigVehicle kind="bus" position={[-3.3, 0, 9.2]} color="#f0ede4" />
      <BigVehicle kind="truck" position={[-24, 0, -8.6]} rotationY={-Math.PI / 2} />
      <Car position={[-10, 0, -16.5]} rotationY={Math.PI / 2} color="#c23b33" />
      <Car position={[-7, 0, -32]} rotationY={Math.PI} color="#e7e3d7" />
      <Person position={[-7, 0, -22]} rotationY={-Math.PI / 2} shirt="#d1803f" />
      <Person position={[-9.5, 0, -21.6]} rotationY={-Math.PI / 2} shirt="#5d7f63" />

      <Scooter />
    </group>
  );
}

/* ------------------------------------------------------------------ city street */

export function CityStreetScene() {
  // A calm Taiwanese street at golden hour. Road x -9.5..3.5 (centre -3), our lanes x -3..3.5.
  return (
    <group>
      <Ground color="#9aa38f" />
      <Road position={[-3, 0, -25]} width={13} length={110} />
      <Line x={-3.12} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-2.88} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-0.6} z1={-80} z2={30} dash={[4, 4]} />
      <Line x={-5.4} z1={-80} z2={30} dash={[4, 4]} />
      <Line x={3.3} z1={-80} z2={30} />
      <Line x={-9.3} z1={-80} z2={30} />
      <GroundText text="機車優先" position={[1.5, -7]} width={2.4} />
      <Sidewalk position={[5.5, 0, -25]} size={[4, 110]} />
      <Sidewalk position={[-11.5, 0, -25]} size={[4, 110]} />
      <Street x={7.5} side="right" from={20} to={-46} signs />
      <Street x={7.5} side="right" from={-51} to={-90} signs />
      <Street x={-13.5} side="left" from={20} to={-90} signs />
      {[-6, -22, -38, -62].map((z) => (
        <Tree key={z} position={[4.4, 0.16, z]} scale={0.85} />
      ))}
      {[-14, -30, -54].map((z) => (
        <Tree key={z} position={[-10.4, 0.16, z]} scale={0.85} />
      ))}

      {/* Scooters parked in a neat row under the arcade */}
      {Array.from({ length: 9 }, (_, i) => (
        <Scooter
          key={i}
          position={[9.3, 0.16, 6 - i * 1.1]}
          rotationY={Math.PI / 2}
          color={["#d9d4c7", "#2f5d8a", "#b23b30", "#e6e3da", "#3a7d5c"][i % 5]}
          scale={0.92}
        />
      ))}

      <Sign
        position={[4.2, 0.16, -4]}
        shape="circle"
        size={0.8}
        draw={signFaces.speed(50)}
        drawKey="speed50"
      />

      {/* One car ahead in our lane, one parked at the kerb */}
      <Car position={[0.6, 0, -14]} color="#cfd5da" />
      <Car position={[2.4, 0, -28]} color="#8c2f2a" />
      <Car position={[-7.2, 0, -36]} rotationY={Math.PI} color="#2d3a46" />

      {/* Bus stop shelter */}
      <group position={[5.6, 0.16, -42]}>
        <Box position={[0, 2.4, 0]} size={[1.6, 0.08, 4]} color="#d6dbdd" />
        <Box
          position={[0.75, 1.2, 0]}
          size={[0.05, 2.4, 4]}
          color="#aebfc8"
          roughness={0.1}
          metalness={0.2}
        />
        <Pole position={[-0.7, 0, 1.9]} height={2.4} />
        <Pole position={[-0.7, 0, -1.9]} height={2.4} />
      </group>

      {/* Small road-works cue in the inner lane, far ahead */}
      {[-24, -26, -28].map((z, i) => (
        <Cone key={z} position={[-1.5 - i * 0.4, 0, z]} />
      ))}
      <Sign
        position={[-0.9, 0, -20]}
        shape="triangle"
        size={1}
        height={1.4}
        draw={signFaces.warning((g) => {
          g.font = `700 64px ${SIGN_FONT}`;
          g.textAlign = "center";
          g.fillText("施工", 128, 170);
        })}
        drawKey="works"
      />

      {/* Alley with a school ahead on the right */}
      <Road position={[13, 0, -48.5]} width={4} length={16} rotationY={Math.PI / 2} layer={1} />
      <Sign
        position={[4.2, 0.16, -45]}
        shape="triangle"
        size={1}
        draw={signFaces.warning((g) => {
          g.beginPath();
          g.arc(105, 120, 14, 0, Math.PI * 2);
          g.arc(150, 130, 12, 0, Math.PI * 2);
          g.fill();
          g.fillRect(93, 138, 24, 50);
          g.fillRect(140, 146, 20, 42);
        })}
        drawKey="children"
      />

      <Scooter />
    </group>
  );
}

/* ------------------------------------------------------------------ night & rain */

export function NightRainScene() {
  return (
    <group>
      <Ground color="#1e2a27" />
      <Road position={[-3, 0, -25]} width={13} length={110} wet />
      <Line x={-3.12} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-2.88} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-0.6} z1={-80} z2={30} dash={[4, 4]} />
      <Line x={-5.4} z1={-80} z2={30} dash={[4, 4]} />
      <Sidewalk position={[5.5, 0, -25]} size={[4, 110]} color="#58605c" />
      <Sidewalk position={[-11.5, 0, -25]} size={[4, 110]} color="#58605c" />
      <Street x={7.5} side="right" from={20} to={-90} night />
      <Street x={-13.5} side="left" from={20} to={-90} night arcade={false} />
      {[6, -12, -30, -48].map((z) => (
        <StreetLight key={z} position={[4.1, 0.16, z]} on />
      ))}

      {/* Puddles and a manhole cover: slippery when wet */}
      {[
        [1.2, -5, 1.1],
        [-1.6, -9, 0.8],
        [0.4, -17, 1.4],
      ].map(([x, z, r]) => (
        <mesh key={z} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[r, 20]} />
          <meshStandardMaterial color="#0f1418" roughness={0.05} metalness={0.8} {...DECAL} />
        </mesh>
      ))}
      <mesh position={[0.2, 0.034, -11]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.45, 16]} />
        <meshStandardMaterial color="#5c5f61" roughness={0.2} metalness={0.9} {...DECAL} />
      </mesh>

      {/* Car ahead signalling left; oncoming car with bright headlights */}
      <group>
        <Car position={[0.6, 0, -15]} color="#7b8d9e" lights />
        <Blinker period={0.8}>
          <Box
            position={[-0.25, 0.85, -12.88]}
            size={[0.2, 0.12, 0.03]}
            color="#ffae3d"
            emissive="#ff9a1f"
            emissiveIntensity={2}
            shadow={false}
          />
        </Blinker>
      </group>
      <Car position={[-4.4, 0, -32]} rotationY={Math.PI} color="#d7d2c6" lights />
      <pointLight position={[-4.4, 1, -29.5]} intensity={18} distance={18} color="#fff3d1" />

      <Rain />
      <Scooter headlightOn />
    </group>
  );
}

/* ------------------------------------------------------------------ parking */

export function ParkingScene() {
  // Road x -9..2.2; kerb at x 2.2; parking bays along the kerb; sidewalk and 騎樓 beyond.
  return (
    <group>
      <Ground color="#a7b39c" />
      <Road position={[-3.4, 0, -20]} width={11.2} length={90} />
      <Line x={-3.4} z1={-70} z2={25} color={COLORS.yellow} />
      <Line x={-0.9} z1={-70} z2={25} />

      {/* Motorcycle bays (white boxes) with parked scooters */}
      {[6, 3.6, 1.2, -1.2, -3.6].map((z) => (
        <BoxOutline key={z} center={[0.6, z]} size={[2.4, 2.4]} width={0.1} />
      ))}
      {[
        [6, "#c9cfd3"],
        [3.6, "#d14f3f"],
        [-3.6, "#e8d9a8"],
      ].map(([z, c]) => (
        <Scooter
          key={z}
          position={[0.6, 0, z as number]}
          rotationY={-Math.PI / 2}
          color={c as string}
          scale={0.95}
        />
      ))}

      {/* Red kerb (no stopping) by the hydrant, then yellow (no parking) */}
      <Box position={[2.12, 0.09, -11]} size={[0.12, 0.18, 12]} color={COLORS.red} />
      <Box position={[2.12, 0.09, -24]} size={[0.12, 0.18, 14]} color={COLORS.yellow} />
      <Box position={[2.12, 0.09, 6]} size={[0.12, 0.18, 22]} color="#e9e7df" />
      <Sidewalk position={[4.7, 0, -20]} size={[5, 90]} />
      <group position={[3.4, 0.16, -11]}>
        <mesh position={[0, 0.35, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.7, 10]} />
          <meshStandardMaterial color="#c8372d" />
        </mesh>
        <mesh position={[0, 0.75, 0]}>
          <sphereGeometry args={[0.17, 10, 8]} />
          <meshStandardMaterial color="#c8372d" />
        </mesh>
      </group>
      <Sign
        position={[3.4, 0.16, -16]}
        shape="circle"
        size={0.75}
        draw={signFaces.prohibit((g) => {
          g.fillStyle = "#1f4fa3";
          g.font = `700 150px ${SIGN_FONT}`;
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.fillText("P", 128, 136);
        })}
        drawKey="noparking"
      />

      <Street x={7.2} side="right" from={20} to={-70} />
      <Street x={-14} side="left" from={20} to={-70} arcade={false} />
      <Person position={[8.2, 0, -4]} rotationY={Math.PI / 2} shirt="#7a5c9e" />
      <Person position={[8.4, 0, -14]} rotationY={-Math.PI / 2} shirt="#4f8a8b" />
      <Car position={[-2.2, 0, -30]} color="#e0dbcf" />

      <Scooter position={[0.6, 0, -1.2]} rotationY={-Math.PI / 2} />
    </group>
  );
}

/* ------------------------------------------------------------------ accident */

export function AccidentScene() {
  return (
    <group>
      <Ground color="#a3b496" />
      <Road position={[-3, 0, -25]} width={13} length={110} />
      <Line x={-3.12} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-2.88} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-0.6} z1={-80} z2={30} dash={[4, 4]} />
      <Sidewalk position={[5.5, 0, -25]} size={[4, 110]} />
      <Street x={7.5} side="right" from={20} to={-90} />
      {[-6, -24, -42].map((z) => (
        <Tree key={z} position={[4.6, 0.16, z]} scale={0.8} />
      ))}

      {/* Collision ahead, hazard lights on, warning triangle behind it */}
      <Car position={[-1.4, 0, -16]} rotationY={0.25} color="#c9c4b6" hazard />
      <Car position={[1.5, 0, -13]} rotationY={-1.05} color="#a3352e" hazard />
      <mesh position={[0.2, 0.32, -5]} castShadow>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 3]} />
        <meshStandardMaterial color="#e2382c" emissive="#ff3b2b" emissiveIntensity={0.4} />
      </mesh>
      <Cone position={[-1.8, 0, -8]} />
      <Cone position={[-0.6, 0, -8.5]} />

      {/* Bystanders: first aid on the kerb, one calling for help */}
      <Person position={[4.4, 0.16, -15]} pose="sit" rotationY={-Math.PI / 2} shirt="#4d6d8f" />
      <Person position={[3.6, 0.16, -15]} pose="kneel" rotationY={Math.PI / 2} shirt="#e0a03c" />
      <Person position={[5.4, 0.16, -11]} rotationY={-Math.PI / 2.4} shirt="#5c8a5a" />

      {/* Ambulance arriving in the opposite lane */}
      <group position={[-5.6, 0, -34]} rotation={[0, Math.PI, 0]}>
        <BigVehicle kind="truck" color="#f5f5f0" cabColor="#f5f5f0" position={[0, 0, 0]} />
        <Blinker period={0.6}>
          <Box
            position={[0, 3.55, -3.4]}
            size={[1.6, 0.18, 0.3]}
            color="#e33b2f"
            emissive="#ff2a1a"
            emissiveIntensity={2}
          />
        </Blinker>
        <Box position={[0, 2, 1.2]} size={[2.55, 0.3, 7.05]} color="#d33a2e" />
      </group>

      <Scooter />
    </group>
  );
}

/* ------------------------------------------------------------------ checkpoint */

export function CheckpointScene() {
  return (
    <group>
      <Ground color="#a3b496" />
      <Road position={[-3, 0, -25]} width={13} length={110} />
      <Line x={-3.12} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-2.88} z1={-80} z2={30} color={COLORS.yellow} />
      <Line x={-0.6} z1={-80} z2={30} dash={[4, 4]} />
      <Sidewalk position={[5.5, 0, -25]} size={[4, 110]} />

      {/* Cones funnel traffic toward officers; police car with a light bar */}
      {Array.from({ length: 7 }, (_, i) => (
        <Cone key={i} position={[-2.6 + i * 0.28, 0, -6 - i * 1.5]} />
      ))}
      <Person position={[1.4, 0, -12]} vest rotationY={0.2} />
      <Person position={[-0.6, 0, -14.5]} vest rotationY={-0.3} />
      <group position={[2.6, 0, -19]}>
        <Car position={[0, 0, 0]} color="#f2f2ef" />
        <Box position={[0, 0.65, 0]} size={[1.82, 0.22, 4.22]} color="#2350a0" />
        <Blinker period={0.7}>
          <Box
            position={[-0.35, 1.58, 0.3]}
            size={[0.6, 0.14, 0.3]}
            color="#e33b2f"
            emissive="#ff2a1a"
            emissiveIntensity={2}
          />
        </Blinker>
        <Blinker period={0.7} phase={0.5}>
          <Box
            position={[0.35, 1.58, 0.3]}
            size={[0.6, 0.14, 0.3]}
            color="#2f6be3"
            emissive="#2a6bff"
            emissiveIntensity={2}
          />
        </Blinker>
      </group>
      <Sign
        position={[3.8, 0.16, -5]}
        shape="wide"
        size={0.9}
        height={1.4}
        draw={signFaces.text("臨檢\n減速慢行", "#f2c94c", "#1b1b1b", 64)}
        drawKey="checkpoint"
      />

      {/* 監理站 (motor vehicles office) for licences and tests */}
      <Building position={[12.5, 0, -30]} size={[10, 8, 16]} color="#d8d2c2" />
      <Box position={[7.45, 6, -30]} size={[0.1, 1.2, 6]} color="#1f4f8a" />
      <Sign
        position={[7.2, 0, -30]}
        shape="wide"
        size={1}
        height={6}
        rotationY={-Math.PI / 2}
        draw={signFaces.text("監理站", "#1f4f8a", "#ffffff", 80)}
        drawKey="dmv"
      />
      <Pole position={[7.4, 0.16, -22]} height={7} />
      <Street x={7.5} side="right" from={20} to={-20} />
      <Street x={7.5} side="right" from={-40} to={-90} />

      <Scooter />
    </group>
  );
}
