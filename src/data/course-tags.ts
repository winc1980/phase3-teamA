/** マイルストーン風の項目別（各行1つ選択） */
export const MILESTONE_SPEC_ROWS = [
  {
    key: "format",
    label: "授業形式",
    options: ["対面授業", "フルオンデマンド", "リアルタイム配信", "ハイフレックス"],
  },
  {
    key: "attendance",
    label: "出欠",
    options: ["出席必須", "時々あり", "出席ゆるい", "出席なし"],
  },
  {
    key: "exam",
    label: "試験",
    options: ["テストなし", "期末試験のみ", "中間・期末あり"],
  },
  {
    key: "bringIn",
    label: "持ち込み",
    options: ["持ち込み一切不可", "自筆ノート可", "レジュメ持込可", "PC持込可"],
  },
  {
    key: "assignment",
    label: "課題",
    options: ["課題なし", "課題少なめ", "毎週課題あり", "毎週小テストあり"],
  },
  {
    key: "report",
    label: "レポート",
    options: ["レポートなし", "期末レポートあり", "レポート中心", "毎回リアペあり"],
  },
  {
    key: "presentation",
    label: "プレゼン・GW",
    options: ["プレゼン・発表あり", "グループワークあり", "個人作業のみ"],
  },
  {
    key: "grading",
    label: "成績評価",
    options: ["テスト重視", "レポート重視", "平常点・出席重視", "バランス型"],
  },
  {
    key: "lottery",
    label: "抽選倍率",
    options: [
      "倍率高（抽選厳しい）",
      "倍率ふつう",
      "倍率低（通りやすい）",
      "抽選なし",
    ],
  },
  {
    key: "textbook",
    label: "教科書",
    options: ["教科書不要", "PDF配布あり", "教科書必須"],
  },
] as const;

/** プラスαの特徴タグ（複数選択OK） */
export const EXTRA_FEATURE_TAGS = [
  "一気見OK",
  "過去問あり",
  "解説が丁寧",
  "スライド充実",
  "実力がつく",
  "単位が取りやすい",
] as const;

/** 詳細検索（SearchSection）でもそのまま使えるカテゴリ定義 */
export const TAG_CATEGORIES = [
  ...MILESTONE_SPEC_ROWS.map((row) => ({
    label: row.label,
    tags: row.options,
  })),
  {
    label: "その他の特徴",
    tags: EXTRA_FEATURE_TAGS,
  },
] as const;

export const COURSE_TAGS = TAG_CATEGORIES.flatMap((c) => [...c.tags]);

export type LotteryBadge = {
  label: "倍率高" | "倍率ふつう" | "倍率低";
  tone: "high" | "mid" | "low";
};

/** 授業に付いた全口コミのタグから多数決で抽選倍率バッジを決定 */
export function getLotteryBadgeFromReviews(
  reviews: Array<{ tags?: string[] | null }>,
): LotteryBadge | null {
  let high = 0;
  let mid = 0;
  let low = 0;

  for (const review of reviews) {
    if (!Array.isArray(review.tags)) continue;
    for (const tag of review.tags) {
      if (tag === "倍率高（抽選厳しい）") high++;
      else if (tag === "倍率ふつう" || tag === "抽選あり") mid++;
      else if (tag === "倍率低（通りやすい）" || tag === "抽選なし") low++;
    }
  }

  if (high === 0 && mid === 0 && low === 0) return null;
  if (high >= mid && high >= low) return { label: "倍率高", tone: "high" };
  if (low >= high && low >= mid) return { label: "倍率低", tone: "low" };
  return { label: "倍率ふつう", tone: "mid" };
}