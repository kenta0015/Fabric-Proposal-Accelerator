/**
 * P2-4: 固定データをCSVにエクスポートするスクリプト
 * seed用データをCSVに変換しやすい構造にしておく
 */

import { FIXED_FABRIC_DATA } from "./fixedFabricData";
import { getCSVHeaderLine, fabricToCSVRow } from "./csvTemplate";
import * as fs from "fs";
import * as path from "path";

/**
 * 固定データをCSVファイルにエクスポート
 */
function exportToCSV(outputPath: string = "fabric_catalog.csv") {
  console.log("Exporting fixed fabric data to CSV...");
  
  const lines = [
    getCSVHeaderLine(),
    ...FIXED_FABRIC_DATA.map(fabric => fabricToCSVRow(fabric)),
  ];
  
  const csvContent = lines.join("\n");
  
  // ファイルに書き込み
  fs.writeFileSync(outputPath, csvContent, "utf-8");
  
  console.log(`✓ Exported ${FIXED_FABRIC_DATA.length} fabrics to ${outputPath}`);
  console.log(`  CSV file size: ${(csvContent.length / 1024).toFixed(2)} KB`);
}

// 実行（コマンドラインから直接実行された場合）
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule || process.argv[1]?.endsWith("exportToCSV.ts")) {
  const outputPath = process.argv[2] || path.join(process.cwd(), "fabric_catalog.csv");
  exportToCSV(outputPath);
}

export { exportToCSV };
