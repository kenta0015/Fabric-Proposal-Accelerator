/**
 * 日本語表示用ラベルマッピング
 * DB/API は英語のまま、UI 表示時に日本語に変換する
 */

/** 用途（use_case）: 英語 → 日本語 */
export const USE_CASE_LABELS: Record<string, string> = {
  "Casual wear": "カジュアルウェア",
  "Business casual": "ビジネスカジュアル",
  "Sportswear": "スポーツウェア",
  "Outerwear": "アウター",
  "Formal wear": "フォーマルウェア",
  "Loungewear": "ルームウェア",
  "Workwear": "作業着",
  "Kids wear": "キッズウェア",
  "Uniforms": "ユニフォーム",
  "Home textiles": "ホームテキスタイル",
};

/** 価格帯（price_range）: 英語 → 日本語 */
export const PRICE_RANGE_LABELS: Record<string, string> = {
  "Budget": "低価格帯",
  "Mid-range": "中価格帯",
  "Premium": "高価格帯",
  "Luxury": "最高級",
};

/** 納期（lead_time_range）: 英語 → 日本語 */
export const LEAD_TIME_LABELS: Record<string, string> = {
  "2-3 weeks": "2〜3週間",
  "3-4 weeks": "3〜4週間",
  "4-6 weeks": "4〜6週間",
  "6-8 weeks": "6〜8週間",
  "8-12 weeks": "8〜12週間",
};

/** サプライヤー（supplier）: 英語 → 日本語 */
export const SUPPLIER_LABELS: Record<string, string> = {
  "Supplier A": "サプライヤーA",
  "Supplier B": "サプライヤーB",
  "Supplier C": "サプライヤーC",
};

/** 表示用ラベルを取得。マッピングがなければ元の値を返す */
export function getDisplayLabel(
  value: string | null | undefined,
  labels: Record<string, string>,
  fallback: string = "不明",
): string {
  if (value == null || String(value).trim() === "") return fallback;
  const v = String(value).trim();
  return labels[v] ?? v;
}
