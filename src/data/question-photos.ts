/**
 * Reference photos shown beside a question. Only public-domain or CC0 images (mostly from
 * Wikimedia Commons, Taiwanese where possible), each with its author and source.
 *
 * `caption` explains what's in the picture and is shown before answering, so it must not
 * give the answer away. `tip` is the lesson, shown once the question has been answered.
 */
type Text = { "zh-TW": string; en: string };

export type QuestionPhoto = {
  src: string;
  /** Show the whole image (portrait signs, diagrams) instead of cropping to 4:3. */
  contain?: boolean;
  caption: Text;
  tip?: Text;
  credit: { author: string; license: "CC0" | "Public domain"; source: string };
};

const COMMONS = "https://commons.wikimedia.org/wiki/File:";

const PHOTOS = {
  articulatedTruck: {
    src: "/photos/articulated-truck-taiwan.jpg",
    caption: {
      "zh-TW": "聯結車：曳引車拖掛後方的拖車，車身很長。",
      en: "Articulated vehicle (聯結車): a tractor unit towing a trailer, so it's very long.",
    },
    tip: {
      "zh-TW": "聯結車又長又重，要超越它需要更長的距離與時間。",
      en: "Long and heavy, an articulated vehicle takes much more distance and time to overtake.",
    },
    credit: {
      author: "SSJF01",
      license: "CC0",
      source: `${COMMONS}A_Scania_semi-trailer_truck_in_Taiwan.png`,
    },
  },
  scooterTraffic: {
    src: "/photos/scooter-traffic-taichung.jpg",
    caption: {
      "zh-TW": "台中街頭的機車與汽車車流。",
      en: "Scooters and cars sharing a street in Taichung.",
    },
    tip: {
      "zh-TW": "超車前先看後照鏡、打方向燈，確認前方和對向都安全後，從左側超越。",
      en: "To overtake: check your mirrors, signal, make sure the road ahead and the oncoming lane are clear, then pass on the left.",
    },
    credit: {
      author: "Saimmx",
      license: "CC0",
      source: `${COMMONS}20250725_182656_Motorcycles_riding_in_Taichung.jpg`,
    },
  },
  largeTruck: {
    src: "/photos/large-truck-taiwan.jpg",
    caption: {
      "zh-TW": "大型貨車：車身長、駕駛座高，後輪離駕駛很遠。",
      en: "A large truck: long body, high cab, rear wheels far behind the driver.",
    },
    tip: {
      "zh-TW": "大型車右轉時，後輪會比前輪更靠內側（內輪差），右側還有大片視野死角。",
      en: "When a large vehicle turns right, its rear wheels cut inside the front wheels (inner wheel difference), and there's a large blind spot on its right.",
    },
    credit: {
      author: "Cars in Taiwan",
      license: "CC0",
      source: `${COMMONS}A_truck_in_Taiwan_2024.png`,
    },
  },
  scootersAndTruck: {
    src: "/photos/scooters-truck-taichung.jpg",
    caption: {
      "zh-TW": "台中街頭：機車與貨車在同一路段行駛。",
      en: "Taichung: scooters and a truck on the same stretch of road.",
    },
    tip: {
      "zh-TW": "看到大型車打右轉燈，就減速留在它後方，不要鑽到它右側或與它並行。",
      en: "When a large vehicle signals right, slow down and stay behind it. Don't squeeze up its right side or ride alongside.",
    },
    credit: {
      author: "Saimmx",
      license: "CC0",
      source: `${COMMONS}20250725_182659_Motorcycles_riding_in_Taichung_2.jpg`,
    },
  },
  twoStageSign: {
    src: "/photos/sign-two-stage-left.jpg",
    contain: true,
    caption: {
      "zh-TW": "「機慢車兩段式左轉」標誌。",
      en: "The “motorcycles and bicycles: two-stage left turn” sign.",
    },
    tip: {
      "zh-TW": "路口有這個標誌，機車就不能直接左轉，要分兩段完成。",
      en: "Where you see this sign, motorcycles may not turn left directly. The turn is made in two stages.",
    },
    credit: {
      author: "洗咧哈囉",
      license: "CC0",
      source: `${COMMONS}Taiwan_Road_Sign_R20_-_Two-stage_Left_Turn_for_Bicycles_and_Motorcycles.jpg`,
    },
  },
  twoStageGantry: {
    src: "/photos/sign-gantry-two-stage-left.jpg",
    caption: {
      "zh-TW": "路口上方的車道指示，最右邊的藍色圓牌就是兩段式左轉標誌。",
      en: "Lane signs over a junction. The blue disc on the far right is the two-stage left turn sign.",
    },
    credit: {
      author: "洗咧哈囉",
      license: "CC0",
      source: `${COMMONS}Taiwan_Road_Sign_P6,_A1_and_R20.jpg`,
    },
  },
  scooterBoxes: {
    src: "/photos/scooter-boxes-kaohsiung.jpg",
    caption: {
      "zh-TW": "高雄路口：地面畫有機慢車專用的停等標線。",
      en: "A junction in Kaohsiung with boxes painted for motorcycles and bicycles.",
    },
    tip: {
      "zh-TW": "兩段式左轉：綠燈時先直行到右前方的待轉區停下，等橫向綠燈再直行。",
      en: "Two-stage left turn: on green, go straight to the waiting box ahead on your right, stop, then go straight again when the cross street turns green.",
    },
    credit: {
      author: "The Nature Box",
      license: "CC0",
      source: `${COMMONS}Scooters_using_lane_markings_Kaohsiung_Taiwan_2026_03_26_094321.jpg`,
    },
  },
  waitingAreaDiagram: {
    src: "/photos/diagram-left-turn-waiting-area.jpg",
    contain: true,
    caption: {
      "zh-TW": "官方標線圖：機慢車左轉待轉區（路口內的小白框）。",
      en: "Official marking diagram: the motorcycle left-turn waiting areas (small white boxes inside the junction).",
    },
    tip: {
      "zh-TW": "待轉區畫在路口右前方、橫向車道停止線的前面。",
      en: "Waiting areas sit ahead and to the right, in front of the cross street's stop line.",
    },
    credit: {
      author: "中華民國交通部",
      license: "Public domain",
      source: `${COMMONS}TW-Art191-1994.png`,
    },
  },
} satisfies Record<string, QuestionPhoto>;

/** Question number → photos. A first set of examples; more to come. */
export const QUESTION_PHOTOS: Record<number, QuestionPhoto[]> = {
  572: [PHOTOS.largeTruck, PHOTOS.scootersAndTruck],
  604: [PHOTOS.twoStageSign, PHOTOS.twoStageGantry, PHOTOS.scooterBoxes, PHOTOS.waitingAreaDiagram],
  715: [PHOTOS.articulatedTruck, PHOTOS.scooterTraffic],
};
