/**
 * Built-in explanations (examples to start from). The admin can write and edit more in the
 * app; those are stored in the database and take precedence over these.
 */
export type Explanation = { "zh-TW": string; en: string };

export const SEED_EXPLANATIONS: Record<number, Explanation> = {
  572: {
    "zh-TW":
      "大型車右轉時，後輪走的路線比前輪更靠內側（內輪差），車身右側又是駕駛看不到的死角。機車如果從右側鑽過或和它並行，很容易被後輪捲入。看到大型車打右轉燈，就減速、停在它後方，等它轉完再走。",
    en: "When a large vehicle turns right, its rear wheels track inside the front wheels (inner wheel difference), and its right side is a blind spot for the driver. A scooter that squeezes up the right or rides alongside can be caught by the rear wheels. When a large vehicle signals right, slow down and wait behind it until it has finished turning.",
  },
  604: {
    "zh-TW":
      "兩段式左轉分兩步：①綠燈時先直行，騎到右前方的機慢車待轉區停下，車頭轉向要去的方向；②等橫向道路的號誌變綠燈，再從待轉區直行過去。不能從內側車道直接左轉，也不能在紅燈時騎進待轉區（那會被認定闖紅燈）。",
    en: "A two-stage left turn has two steps: (1) on green, ride straight ahead into the waiting box at the front-right of the junction and face the direction you want to go; (2) when the cross street's light turns green, ride straight on from the box. Don't turn left directly from an inner lane, and don't ride into the box on a red light; that counts as running the red.",
  },
  715: {
    "zh-TW":
      "這是禁制標誌：白底紅圈，裡面兩輛車並排、紅色斜線劃過，意思是「禁止超車」，所有車輛都不能超車。容易混淆的「禁止聯結車超車」畫的是聯結車和一般車，限制的只有聯結車；「禁止行人」畫的是行人圖案。",
    en: "This is a prohibitory sign: a red ring on white with two cars side by side and a red slash, meaning “no overtaking” for all vehicles. Don't confuse it with “no overtaking by articulated vehicles”, which shows an articulated truck beside a car and applies only to those vehicles, or with “no pedestrians”, which shows a walking figure.",
  },
};
