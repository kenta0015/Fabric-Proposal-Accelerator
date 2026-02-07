/**
 * P2-4: CSVインポート用テンプレート定義
 * 将来のCSVインポート機能の準備として、CSVヘッダーとマッピングを定義
 */

import type { InsertFabric } from "@shared/schema";

/**
 * CSVヘッダー定義
 * データベースのカラム名に対応
 */
export const CSV_HEADERS = [
  "supplier",           // Supplier名（Supplier A/B/C）
  "supplier_sku",       // SKU（A-0001形式）
  "composition",        // 素材構成
  "weight_gsm_range",   // 重量範囲（g/m²）
  "width_cm_range",     // 幅範囲（cm）
  "finish_function",    // 仕上げ機能
  "use_case",          // 用途
  "price_range",        // 価格帯
  "lead_time_range",    // 納期範囲
  "notes",             // 備考
  "tags",              // タグ（カンマ区切り）
  "tag_note",          // タグ補足
  "image_url",         // 画像URL（オプション）
] as const;

export type CSVHeader = typeof CSV_HEADERS[number];

/**
 * CSVヘッダーを文字列として取得（CSVファイルの1行目用）
 */
export function getCSVHeaderLine(): string {
  return CSV_HEADERS.join(",");
}

/**
 * FabricレコードをCSV行に変換
 */
export function fabricToCSVRow(fabric: InsertFabric): string {
  const values = [
    fabric.supplier,
    fabric.supplierSku,
    fabric.composition,
    fabric.weightGsmRange,
    fabric.widthCmRange,
    fabric.finishFunction,
    fabric.useCase,
    fabric.priceRange,
    fabric.leadTimeRange,
    escapeCSVValue(fabric.notes),
    fabric.tags.join(";"), // タグはセミコロン区切り（カンマと区別）
    fabric.tagNote || "",
    fabric.imageUrl || "",
  ];
  
  return values.map(v => escapeCSVValue(v)).join(",");
}

/**
 * CSV値をエスケープ（カンマ、改行、ダブルクォートを含む場合）
 */
function escapeCSVValue(value: string): string {
  if (value.includes(",") || value.includes("\n") || value.includes('"')) {
    // ダブルクォートをエスケープ
    const escaped = value.replace(/"/g, '""');
    return `"${escaped}"`;
  }
  return value;
}

/**
 * CSV行をFabricレコードに変換（将来のインポート機能用）
 */
export function csvRowToFabric(row: string, headers: string[] = CSV_HEADERS as unknown as string[]): Partial<InsertFabric> {
  const values = parseCSVRow(row);
  const fabric: Partial<InsertFabric> = {};
  
  headers.forEach((header, index) => {
    const value = values[index] || "";
    
    switch (header) {
      case "supplier":
        fabric.supplier = value;
        break;
      case "supplier_sku":
        fabric.supplierSku = value;
        break;
      case "composition":
        fabric.composition = value;
        break;
      case "weight_gsm_range":
        fabric.weightGsmRange = value;
        break;
      case "width_cm_range":
        fabric.widthCmRange = value;
        break;
      case "finish_function":
        fabric.finishFunction = value;
        break;
      case "use_case":
        fabric.useCase = value;
        break;
      case "price_range":
        fabric.priceRange = value;
        break;
      case "lead_time_range":
        fabric.leadTimeRange = value;
        break;
      case "notes":
        fabric.notes = value;
        break;
      case "tags":
        // セミコロン区切りでタグを分割
        fabric.tags = value ? value.split(";").filter(t => t.trim()) : [];
        break;
      case "tag_note":
        fabric.tagNote = value || undefined;
        break;
      case "image_url":
        fabric.imageUrl = value || undefined;
        break;
    }
  });
  
  return fabric;
}

/**
 * CSV行をパース（カンマ、ダブルクォートを考慮）
 */
function parseCSVRow(row: string): string[] {
  const values: string[] = [];
  let current = "";
  let inQuotes = false;
  
  for (let i = 0; i < row.length; i++) {
    const char = row[i];
    
    if (char === '"') {
      if (inQuotes && row[i + 1] === '"') {
        // エスケープされたダブルクォート
        current += '"';
        i++; // 次の文字をスキップ
      } else {
        // クォートの開始/終了
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      // カンマで区切る（クォート外の場合のみ）
      values.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  
  // 最後の値を追加
  values.push(current);
  
  return values;
}

/**
 * CSVテンプレートファイルのサンプルを生成（ドキュメント用）
 */
export function generateCSVTemplateSample(): string {
  const lines = [
    getCSVHeaderLine(),
    // サンプル行（1行目）
    fabricToCSVRow({
      supplier: "Supplier A",
      supplierSku: "A-0001",
      composition: "Cotton 100%",
      weightGsmRange: "120-140 g/m²",
      widthCmRange: "145-150 cm",
      finishFunction: "Mercerized",
      useCase: "Casual wear",
      priceRange: "Mid-range",
      leadTimeRange: "3-4 weeks",
      notes: "Stable supply available",
      tags: [],
      tagNote: "",
    }),
    // サンプル行（2行目：タグあり）
    fabricToCSVRow({
      supplier: "Supplier B",
      supplierSku: "B-0001",
      composition: "Cotton 100%",
      weightGsmRange: "130-150 g/m²",
      widthCmRange: "150-160 cm",
      finishFunction: "Mercerized",
      useCase: "Casual wear",
      priceRange: "Mid-range",
      leadTimeRange: "4-6 weeks",
      notes: "Often selected in this category",
      tags: ["Durable", "Easy care"],
      tagNote: "Good for everyday wear",
    }),
  ];
  
  return lines.join("\n");
}
