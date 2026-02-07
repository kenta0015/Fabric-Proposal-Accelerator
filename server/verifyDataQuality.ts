/**
 * P2-3検証スクリプト: データ品質ルールの検証
 */

import { FIXED_FABRIC_DATA } from "./fixedFabricData";

console.log("=== P2-3: データ品質ルールの検証 ===\n");

// P2-3a: Supplier名はA/B/Cだけ、SKUは自作（A-0001等）
console.log("1. P2-3a: Supplier名とSKUの確認");
const suppliers = new Set<string>();
const skuPattern = /^[A-C]-\d{4}$/;
let supplierOk = true;
let skuOk = true;

FIXED_FABRIC_DATA.forEach(f => {
  suppliers.add(f.supplier);
  if (!skuPattern.test(f.supplierSku)) {
    console.error(`   ❌ ${f.supplierSku}: SKU形式が正しくありません`);
    skuOk = false;
  }
});

const validSuppliers = ["Supplier A", "Supplier B", "Supplier C"];
for (const supplier of suppliers) {
  if (!validSuppliers.includes(supplier)) {
    console.error(`   ❌ ${supplier}: 無効なSupplier名です`);
    supplierOk = false;
  }
}

if (supplierOk && skuOk) {
  console.log(`   ✓ Supplier名はA/B/Cのみ、SKUは正しい形式です`);
} else {
  console.error(`   ❌ エラー: Supplier名またはSKUに問題があります`);
}

// P2-3b: Notes/TagNoteは断定しすぎず事実・注意に寄せる
console.log("\n2. P2-3b: Notes/TagNoteの断定表現チェック");

// 断定しすぎている可能性のある表現
const assertivePatterns = [
  /best seller/i,
  /customer favorite/i,
  /popular item/i,
  /guaranteed/i,
  /always/i,
  /never/i,
  /perfect/i,
  /excellent/i,
  /superior/i,
  /outstanding/i,
];

const problematicNotes: Array<{ sku: string; note: string }> = [];
const problematicTagNotes: Array<{ sku: string; tagNote: string }> = [];

FIXED_FABRIC_DATA.forEach(f => {
  // Notesのチェック
  if (f.notes) {
    for (const pattern of assertivePatterns) {
      if (pattern.test(f.notes)) {
        problematicNotes.push({ sku: f.supplierSku, note: f.notes });
        break;
      }
    }
  }
  
  // TagNoteのチェック
  if (f.tagNote) {
    for (const pattern of assertivePatterns) {
      if (pattern.test(f.tagNote)) {
        problematicTagNotes.push({ sku: f.supplierSku, tagNote: f.tagNote });
        break;
      }
    }
  }
});

if (problematicNotes.length === 0 && problematicTagNotes.length === 0) {
  console.log(`   ✓ Notes/TagNoteに断定しすぎた表現は見つかりませんでした`);
} else {
  console.warn(`   ⚠ 以下のレコードに断定しすぎた表現が見つかりました:`);
  if (problematicNotes.length > 0) {
    console.warn(`   Notes:`);
    problematicNotes.forEach(({ sku, note }) => {
      console.warn(`      - ${sku}: "${note}"`);
    });
  }
  if (problematicTagNotes.length > 0) {
    console.warn(`   TagNote:`);
    problematicTagNotes.forEach(({ sku, tagNote }) => {
      console.warn(`      - ${sku}: "${tagNote}"`);
    });
  }
}

// P2-3c: 画像は空でOK（入れるならフリー素材のみ、URL管理）
console.log("\n3. P2-3c: imageUrlの確認");
const hasImageUrl = FIXED_FABRIC_DATA.some(f => f.imageUrl);
if (!hasImageUrl) {
  console.log(`   ✓ imageUrlはすべて空です（OK）`);
} else {
  const withImage = FIXED_FABRIC_DATA.filter(f => f.imageUrl);
  console.warn(`   ⚠ ${withImage.length}件のレコードにimageUrlが設定されています`);
  withImage.forEach(f => {
    console.warn(`      - ${f.supplierSku}: ${f.imageUrl}`);
  });
}

// 総合結果
console.log("\n=== 検証結果 ===");
const allOk = supplierOk && skuOk && 
  problematicNotes.length === 0 && 
  problematicTagNotes.length === 0 && 
  !hasImageUrl;

if (allOk) {
  console.log("✓ すべてのデータ品質ルールを満たしています！");
  process.exit(0);
} else {
  console.warn("⚠ 一部のデータ品質ルールに改善の余地があります。");
  console.warn("   断定表現を避け、事実・注意に寄せる表現に変更することを推奨します。");
  process.exit(0); // 警告のみなのでexit(0)
}
