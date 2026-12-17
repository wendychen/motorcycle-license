/**
 * Road scenes used to group questions by where (or when) the rule matters.
 * Each scene has hotspots: things that will be labelled in the 3D scene and link to
 * the questions about them. Question → hotspot tags live in question-tags.json.
 *
 * Signs and markings are tagged to the scene where you'd meet them (a curve warning
 * belongs to the mountain road, a railway sign to the level crossing).
 */

export type Scene = {
  id: string;
  name: { "zh-TW": string; en: string };
  summary: { "zh-TW": string; en: string };
  hotspots: Hotspot[];
};

export type Hotspot = {
  id: string;
  name: { "zh-TW": string; en: string };
  /** Guidance for tagging: what belongs here. */
  covers: string;
};

export const SCENES = [
  {
    id: "intersection",
    name: { "zh-TW": "市區路口", en: "City intersection" },
    summary: {
      "zh-TW": "號誌、停讓、兩段式左轉與轉彎",
      en: "Signals, yielding, two-stage left turns and turning",
    },
    hotspots: [
      {
        id: "signal",
        name: { "zh-TW": "交通號誌", en: "Traffic signal" },
        covers:
          "red/yellow/green lights, arrows, flashing yellow/red, running red lights, entering on yellow, blocking the box when congested",
      },
      {
        id: "stop-line",
        name: { "zh-TW": "停止線與機車停等區", en: "Stop line & motorcycle box" },
        covers:
          "where to stop, motorcycle waiting zone (機車停等區), pushing the bike across on red",
      },
      {
        id: "crosswalk",
        name: { "zh-TW": "行人穿越道", en: "Crosswalk & pedestrians" },
        covers:
          "yielding to pedestrians, crosswalk markings, pedestrians with disabilities, elderly, children crossing",
      },
      {
        id: "two-stage-left",
        name: { "zh-TW": "兩段式左轉待轉區", en: "Two-stage left-turn box" },
        covers: "two-stage left turns, left-turn waiting area, signs requiring them",
      },
      {
        id: "turning",
        name: { "zh-TW": "左右轉與迴轉", en: "Turning & U-turns" },
        covers:
          "right/left turn procedure, turn lanes, U-turn rules, turning vehicles vs. straight-going priority",
      },
      {
        id: "unsignalized",
        name: { "zh-TW": "無號誌路口", en: "Unsignalized junction" },
        covers:
          "right-of-way without signals, stop/yield signs, minor vs. major road, slowing down",
      },
      {
        id: "traffic-police",
        name: { "zh-TW": "交通警察指揮", en: "Traffic police signals" },
        covers: "police hand signals at junctions, police directions overriding the lights",
      },
      {
        id: "large-vehicle",
        name: { "zh-TW": "大型車內輪差與死角", en: "Large vehicle blind spots" },
        covers:
          "inner wheel difference, blind spots around trucks/buses, not riding alongside large vehicles",
      },
      {
        id: "emergency-vehicle",
        name: { "zh-TW": "緊急車輛", en: "Emergency vehicles" },
        covers: "yielding to ambulances, fire engines, police with sirens",
      },
    ],
  },
  {
    id: "city-street",
    name: { "zh-TW": "市區道路", en: "City street" },
    summary: {
      "zh-TW": "車道、車距、變換車道與巷弄",
      en: "Lanes, following distance, lane changes and alleys",
    },
    hotspots: [
      {
        id: "lanes",
        name: { "zh-TW": "車道與標線", en: "Lanes & markings" },
        covers:
          "which lane motorcycles use, mixed/motorcycle-priority lanes, bus lanes, lane markings, no-motorcycle roads, road signs on city streets",
      },
      {
        id: "following-distance",
        name: { "zh-TW": "安全距離", en: "Following distance" },
        covers:
          "gap to the vehicle ahead, lateral clearance, braking distance, watching the car in front",
      },
      {
        id: "lane-change",
        name: { "zh-TW": "變換車道與超車", en: "Lane changes & overtaking" },
        covers: "signalling, checking mirrors/shoulder, overtaking rules, being overtaken, weaving",
      },
      {
        id: "speed",
        name: { "zh-TW": "速限", en: "Speed limits" },
        covers: "speed limits, speeding, speed vs. crash severity, speed bumps",
      },
      {
        id: "roadside",
        name: { "zh-TW": "路邊車輛與公車站", en: "Parked cars & bus stops" },
        covers:
          "car doors opening, vehicles pulling out, buses at stops, hidden pedestrians between parked cars",
      },
      {
        id: "roadworks",
        name: { "zh-TW": "道路施工與車道縮減", en: "Road works & lane closures" },
        covers:
          "work zones, flaggers, lane-ends and lane-closed signs, detours, road closed, steel plates",
      },
      {
        id: "alley",
        name: { "zh-TW": "巷弄與學校", en: "Alleys & school zones" },
        covers:
          "residential lanes, school zones, children, quiet electric scooters around pedestrians",
      },
    ],
  },
  {
    id: "open-road",
    name: { "zh-TW": "郊區與快速道路", en: "Open road & expressway" },
    summary: {
      "zh-TW": "郊區道路、快速道路、隧道與大型重機",
      en: "Suburban roads, expressways, tunnels and large heavy motorcycles",
    },
    hotspots: [
      {
        id: "expressway",
        name: { "zh-TW": "快速道路與大型重機", en: "Expressways & heavy bikes" },
        covers:
          "which motorcycles may use expressways/freeways, large heavy motorcycle rules, ramps and merging",
      },
      {
        id: "two-lane-overtaking",
        name: { "zh-TW": "雙向道超車", en: "Overtaking on two-way roads" },
        covers: "overtaking with oncoming traffic, no-overtaking zones, centre lines",
      },
      {
        id: "tunnel",
        name: { "zh-TW": "隧道", en: "Tunnels" },
        covers:
          "headlights in tunnels, no lane changes/overtaking, speed, entering and leaving (light changes), breakdowns or fire in tunnels",
      },
      {
        id: "guide-signs",
        name: { "zh-TW": "指示與地名標誌", en: "Guide & route signs" },
        covers:
          "route numbers, place names and distances, interchange, station/port/facility symbols, mileage markers",
      },
      {
        id: "breakdown",
        name: { "zh-TW": "故障與路肩", en: "Breakdowns & shoulder" },
        covers:
          "breaking down on the road, using the shoulder, warning devices for a stopped vehicle",
      },
    ],
  },
  {
    id: "mountain",
    name: { "zh-TW": "山路", en: "Mountain road" },
    summary: { "zh-TW": "彎道、坡道與山區路況", en: "Curves, slopes and mountain conditions" },
    hotspots: [
      {
        id: "curve",
        name: { "zh-TW": "彎道", en: "Curves" },
        covers:
          "cornering, curve warning signs, lean and speed in bends, blind corners, honking before bends",
      },
      {
        id: "slope",
        name: { "zh-TW": "上下坡", en: "Uphill & downhill" },
        covers: "engine braking downhill, brake fade, yielding on slopes, steep grade signs",
      },
      {
        id: "hazards",
        name: { "zh-TW": "落石與窄路", en: "Falling rocks & narrow roads" },
        covers: "falling rocks, narrow roads, passing on narrow roads, animals, gravel",
      },
    ],
  },
  {
    id: "railway",
    name: { "zh-TW": "鐵路平交道", en: "Railway crossing" },
    summary: {
      "zh-TW": "停看聽、柵欄與受困處理",
      en: "Stop-look-listen, barriers and getting stuck",
    },
    hotspots: [
      {
        id: "crossing",
        name: { "zh-TW": "平交道", en: "Level crossing" },
        covers:
          "stop-look-listen, warning bells/lights, barriers, crossing signs and markings, penalties for running crossings",
      },
      {
        id: "stuck",
        name: { "zh-TW": "受困平交道", en: "Stuck on the tracks" },
        covers: "stalling on the tracks, emergency buttons, leaving the vehicle",
      },
    ],
  },
  {
    id: "night-rain",
    name: { "zh-TW": "夜間與雨天", en: "Night & rain" },
    summary: { "zh-TW": "燈光、視線與濕滑路面", en: "Lights, visibility and wet roads" },
    hotspots: [
      {
        id: "headlights",
        name: { "zh-TW": "頭燈與遠近光", en: "Headlights & high beam" },
        covers:
          "when to turn on headlights, high vs. low beam, glare from oncoming traffic, fog lights",
      },
      {
        id: "signals-lights",
        name: { "zh-TW": "方向燈與警示燈", en: "Turn signals & hazard lights" },
        covers: "using turn signals, hazard lights, brake lights, signalling at night",
      },
      {
        id: "wet-road",
        name: { "zh-TW": "濕滑路面", en: "Wet & slippery roads" },
        covers: "rain, puddles, manhole covers, painted lines when wet, braking in rain, rain gear",
      },
      {
        id: "visibility",
        name: { "zh-TW": "霧與能見度", en: "Fog & visibility" },
        covers: "fog, heavy rain, being seen (reflective gear), typhoons and extreme weather",
      },
    ],
  },
  {
    id: "parking",
    name: { "zh-TW": "停車與人行道", en: "Parking & sidewalks" },
    summary: { "zh-TW": "停車規定、騎樓與人行道", en: "Parking rules, arcades and sidewalks" },
    hotspots: [
      {
        id: "parking-rules",
        name: { "zh-TW": "停車規定", en: "Parking rules" },
        covers:
          "where parking/stopping is banned (red/yellow curbs, near intersections, hydrants, bus stops), parking signs, temporary stops",
      },
      {
        id: "sidewalk",
        name: { "zh-TW": "人行道與騎樓", en: "Sidewalks & arcades" },
        covers:
          "riding or parking on sidewalks and arcades (騎樓), pedestrian areas, park entrances",
      },
    ],
  },
  {
    id: "accident",
    name: { "zh-TW": "事故現場", en: "Accident scene" },
    summary: { "zh-TW": "現場安全、急救與事故處理", en: "Scene safety, first aid and what to do" },
    hotspots: [
      {
        id: "scene-safety",
        name: { "zh-TW": "現場安全與警示", en: "Securing the scene" },
        covers:
          "warning triangles, hazard lights, moving vehicles aside, marking positions, secondary crashes",
      },
      {
        id: "first-aid",
        name: { "zh-TW": "急救", en: "First aid" },
        covers:
          "bleeding, fractures, spinal injuries, shock, burns, choking, recovery position, calling 119",
      },
      {
        id: "cpr-aed",
        name: { "zh-TW": "心肺復甦術與 AED", en: "CPR & AED" },
        covers:
          "checking consciousness and breathing, CPR steps and ratios, rescue breaths, AED, when to stop",
      },
      {
        id: "after-crash",
        name: { "zh-TW": "報案與法律責任", en: "Reporting & liability" },
        covers:
          "calling police (110), hit-and-run, liability, insurance claims after a crash, crash statistics",
      },
    ],
  },
  {
    id: "checkpoint",
    name: { "zh-TW": "臨檢與罰則", en: "Police checkpoint" },
    summary: {
      "zh-TW": "酒駕、毒駕、手機、危險駕駛、駕照與罰則",
      en: "Drunk riding, drugs, phones, dangerous riding, licences and penalties",
    },
    hotspots: [
      {
        id: "alcohol",
        name: { "zh-TW": "酒駕與酒測", en: "Alcohol & breath tests" },
        covers:
          "alcohol limits, refusing breath tests, penalties for drunk riding, repeat offences, passengers of drunk riders",
      },
      {
        id: "drugs-fatigue",
        name: { "zh-TW": "毒駕、藥物與疲勞", en: "Drugs, medicine & fatigue" },
        covers: "drugs, medication, fatigue, illness, emotional state, rider condition",
      },
      {
        id: "phone",
        name: { "zh-TW": "手機與分心", en: "Phones & distraction" },
        covers: "using a phone, smoking, eating, other distractions while riding",
      },
      {
        id: "dangerous-riding",
        name: { "zh-TW": "危險駕駛與競速", en: "Dangerous riding & racing" },
        covers: "racing, stunts, road rage, aggressive riding, weaving dangerously",
      },
      {
        id: "license",
        name: { "zh-TW": "無照、記點與吊扣", en: "Unlicensed riding & points" },
        covers:
          "unlicensed riding, lending vehicles or licences, points, suspension/revocation, road safety courses",
      },
      {
        id: "license-admin",
        name: { "zh-TW": "監理站：考照與駕照手續", en: "Licence office: tests & paperwork" },
        covers:
          "licence classes and ages, test process and pass marks, vision standards, replacing or returning licences",
      },
      {
        id: "enforcement",
        name: { "zh-TW": "舉發與罰鍰", en: "Tickets & fines" },
        covers:
          "fines and procedures not covered elsewhere, reporting violations, paying/appealing tickets",
      },
    ],
  },
  {
    id: "garage",
    name: { "zh-TW": "車庫與出發前", en: "Garage & before you ride" },
    summary: {
      "zh-TW": "安全帽、載物載人、車輛檢查與文件",
      en: "Helmet, loads and passengers, vehicle checks and paperwork",
    },
    hotspots: [
      {
        id: "helmet-gear",
        name: { "zh-TW": "安全帽與騎乘裝備", en: "Helmet & riding gear" },
        covers: "helmet rules and fit, replacing helmets, protective clothing, riding posture",
      },
      {
        id: "load-passenger",
        name: { "zh-TW": "載物與載人", en: "Loads & passengers" },
        covers: "cargo size/weight limits, passengers, children as passengers, sitting sideways",
      },
      {
        id: "inspection",
        name: { "zh-TW": "車輛檢查與保養", en: "Vehicle checks & maintenance" },
        covers: "tyres, brakes, oil, battery, mirrors, pre-ride checks, maintenance",
      },
      {
        id: "vehicle-specs",
        name: { "zh-TW": "法定規格與改裝", en: "Legal specs & modifications" },
        covers:
          "required equipment, light colours, legal dimensions/weight, illegal modifications, covering lights",
      },
      {
        id: "riding-skills",
        name: { "zh-TW": "騎乘技巧", en: "Riding technique" },
        covers: "braking technique, controls, posture, horn use, handling a blowout",
      },
      {
        id: "paperwork",
        name: { "zh-TW": "牌照、保險與文件", en: "Plates, insurance & paperwork" },
        covers:
          "licence plates, registration, compulsory insurance, scrapping, transfers, emissions inspections",
      },
      {
        id: "eco-ev",
        name: { "zh-TW": "加油、環保駕駛與電動車", en: "Refuelling, eco-riding & EVs" },
        covers:
          "refuelling safety, fuel-saving riding, idling, electric scooter characteristics, batteries, charging",
      },
      {
        id: "attitude",
        name: { "zh-TW": "駕駛態度與道德", en: "Attitude & road ethics" },
        covers:
          "courtesy, patience, defensive riding mindset, general safety attitude not tied to a place",
      },
    ],
  },
] as const satisfies readonly Scene[];

export type SceneId = (typeof SCENES)[number]["id"];
export type HotspotId = {
  [S in (typeof SCENES)[number] as S["id"]]: `${S["id"]}/${S["hotspots"][number]["id"]}`;
}[SceneId];
