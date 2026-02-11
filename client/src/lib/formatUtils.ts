/**
 * 欠損値や空の値を統一された形式で表示するためのヘルパー関数
 */

import {
  USE_CASE_LABELS,
  PRICE_RANGE_LABELS,
  LEAD_TIME_LABELS,
  SUPPLIER_LABELS,
  getDisplayLabel,
} from "@shared/displayLabels";

/**
 * 値が空（null, undefined, 空文字列）の場合に「不明」を返す
 * @param value 表示する値
 * @param fallback フォールバック値（デフォルト: "不明"）
 * @returns 表示用の文字列
 */
export function formatValue(value: string | null | undefined, fallback: string = "不明"): string {
  if (value === null || value === undefined || value.trim() === "") {
    return fallback;
  }
  return value;
}

/**
 * 配列が空の場合に「なし」を返す
 * @param array 表示する配列
 * @param fallback フォールバック値（デフォルト: "なし"）
 * @returns 表示用の文字列
 */
export function formatArray(array: unknown[] | null | undefined, fallback: string = "なし"): string {
  if (!array || array.length === 0) {
    return fallback;
  }
  return array.join(", ");
}

/** 列挙型フィールドの表示用ラベル種別 */
export type DisplayLabelType = "use_case" | "price_range" | "lead_time_range" | "supplier";

const LABEL_MAPS: Record<DisplayLabelType, Record<string, string>> = {
  use_case: USE_CASE_LABELS,
  price_range: PRICE_RANGE_LABELS,
  lead_time_range: LEAD_TIME_LABELS,
  supplier: SUPPLIER_LABELS,
};

/**
 * DBの英語値を日本語ラベルで表示する
 * マッピングが無い値はそのまま返す
 */
export function formatForDisplay(
  value: string | null | undefined,
  type: DisplayLabelType,
  fallback: string = "不明",
): string {
  return getDisplayLabel(value, LABEL_MAPS[type], fallback);
}

/**
 * Weight の表記を「80gsm」「80-100gsm」のような統一形式に整える
 * v1では表示専用の軽い正規化とし、DBの値は書き換えない
 */
export function normalizeWeightGsmRange(raw: string | null | undefined): string {
  const value = raw?.toString().trim();
  if (!value) return "不明";

  // 数字と区切りだけを取り出す（例: "80〜100 g/m2" -> "80-100", "80gsm" -> "80")
  const normalized = value
    .replace(/[gG]\s*\/?\s*m2|㎡|m²/gi, "") // g/m2, g㎡ などを削除
    .replace(/[～〜~]/g, "-") // 区切り文字をハイフンに統一
    .replace(/[^\d\-]/g, "") // 数字とハイフン以外を削除
    .replace(/-+/g, "-") // ハイフン連続を1つに
    .replace(/^-|-$/g, "") // 先頭・末尾のハイフンを削除
    .trim();

  if (!normalized) return "不明";
  return `${normalized}gsm`;
}

/**
 * Width の表記を「140cm」「140-145cm」のような統一形式に整える
 * v1では表示専用の軽い正規化とし、DBの値は書き換えない
 */
export function normalizeWidthCmRange(raw: string | null | undefined): string {
  const value = raw?.toString().trim();
  if (!value) return "不明";

  const normalized = value
    .replace(/cm|ｃｍ|㎝/gi, "") // いろいろなcm表記を削除
    .replace(/[～〜~]/g, "-") // 区切り文字をハイフンに統一
    .replace(/[^\d\-]/g, "") // 数字とハイフン以外を削除
    .replace(/-+/g, "-") // ハイフン連続を1つに
    .replace(/^-|-$/g, "") // 先頭・末尾のハイフンを削除
    .trim();

  if (!normalized) return "不明";
  return `${normalized}cm`;
}

/**
 * Composition の表記ゆれを最小限寄せる
 * 例: "綿60％ ポリエステル40％" -> "Cotton 60% / Polyester 40%"
 */
export function normalizeComposition(raw: string | null | undefined): string {
  const value = raw?.toString().trim();
  if (!value) return "不明";

  // 区切りを一旦統一
  const unified = value
    .replace(/[・､，、]/g, "/")
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ")
    .trim();

  const parts = unified.split("/").map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) return value;

  const mapToken = (token: string): string => {
    const lower = token.toLowerCase();
    if (/(^|[^a-z])c(otton)?([^a-z]|$)/i.test(token) || /綿/.test(token)) return "Cotton";
    if (/poly/i.test(token) || /ポリエステル/.test(token)) return "Polyester";
    if (/nylon/i.test(token) || /ナイロン/.test(token)) return "Nylon";
    if (/rayon/i.test(token) || /レーヨン/.test(token)) return "Rayon";
    if (/linen/i.test(token) || /リネン/.test(token) || /麻/.test(token)) return "Linen";
    return token.trim();
  };

  const normalizePart = (part: string): string => {
    // 「名前 + 割合」という想定で、数字と%以外を「名前側」とみなす
    const percentMatch = part.match(/([\d\.]+)\s*%/);
    const percent = percentMatch ? `${percentMatch[1]}%` : "";
    const nameOnly = part
      .replace(/[\d\.]+/g, "")
      .replace(/%|％/g, "")
      .trim();
    const material = nameOnly ? mapToken(nameOnly) : nameOnly;
    if (!material && percent) return percent; // 安全側フォールバック
    if (!percent) return material || part;
    return `${material} ${percent}`;
  };

  const normalizedParts = parts.map(normalizePart);
  return normalizedParts.join(" / ");
}

