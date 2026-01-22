/**
 * 欠損値や空の値を統一された形式で表示するためのヘルパー関数
 */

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
