/**
 * P2-2検証スクリプト: 固定100件データの検証
 */

import { FIXED_FABRIC_DATA } from "./fixedFabricData";

console.log("=== P2-2: 固定100件データの検証 ===\n");

// 1. データ件数の確認
console.log("1. データ件数:");
console.log(`   総件数: ${FIXED_FABRIC_DATA.length}件`);
if (FIXED_FABRIC_DATA.length !== 100) {
  console.error(`   ❌ エラー: 100件ではありません！`);
} else {
  console.log(`   ✓ 100件です`);
}

// 2. Supplier配分の確認
console.log("\n2. Supplier配分:");
const supplierCounts = {
  "Supplier A": 0,
  "Supplier B": 0,
  "Supplier C": 0,
};

FIXED_FABRIC_DATA.forEach(f => {
  supplierCounts[f.supplier as keyof typeof supplierCounts]++;
});

console.log(`   Supplier A: ${supplierCounts["Supplier A"]}件 (目標: 34件)`);
console.log(`   Supplier B: ${supplierCounts["Supplier B"]}件 (目標: 33件)`);
console.log(`   Supplier C: ${supplierCounts["Supplier C"]}件 (目標: 33件)`);

const supplierOk = 
  supplierCounts["Supplier A"] === 34 &&
  supplierCounts["Supplier B"] === 33 &&
  supplierCounts["Supplier C"] === 33;
if (supplierOk) {
  console.log(`   ✓ Supplier配分は正しいです`);
} else {
  console.error(`   ❌ エラー: Supplier配分が目標と異なります`);
}

// 3. UseCase配分の確認
console.log("\n3. UseCase配分:");
const useCaseCounts: Record<string, number> = {};
FIXED_FABRIC_DATA.forEach(f => {
  useCaseCounts[f.useCase] = (useCaseCounts[f.useCase] || 0) + 1;
});

const expectedUseCases: Record<string, number> = {
  "Casual wear": 12,
  "Business casual": 10,
  "Sportswear": 10,
  "Outerwear": 10,
  "Formal wear": 8,
  "Loungewear": 10,
  "Workwear": 10,
  "Kids wear": 10,
  "Uniforms": 10,
  "Home textiles": 10,
};

let useCaseOk = true;
for (const [useCase, expected] of Object.entries(expectedUseCases)) {
  const actual = useCaseCounts[useCase] || 0;
  console.log(`   ${useCase}: ${actual}件 (目標: ${expected}件)`);
  if (actual !== expected) {
    useCaseOk = false;
  }
}
if (useCaseOk) {
  console.log(`   ✓ UseCase配分は正しいです`);
} else {
  console.error(`   ❌ エラー: UseCase配分が目標と異なります`);
}

// 4. PriceRange配分の確認
console.log("\n4. PriceRange配分:");
const priceRangeCounts: Record<string, number> = {};
FIXED_FABRIC_DATA.forEach(f => {
  priceRangeCounts[f.priceRange] = (priceRangeCounts[f.priceRange] || 0) + 1;
});

const expectedPriceRanges: Record<string, number> = {
  "Budget": 25,
  "Mid-range": 35,
  "Premium": 25,
  "Luxury": 15,
};

let priceRangeOk = true;
for (const [priceRange, expected] of Object.entries(expectedPriceRanges)) {
  const actual = priceRangeCounts[priceRange] || 0;
  console.log(`   ${priceRange}: ${actual}件 (目標: ${expected}件)`);
  if (actual !== expected) {
    priceRangeOk = false;
  }
}
if (priceRangeOk) {
  console.log(`   ✓ PriceRange配分は正しいです`);
} else {
  console.error(`   ❌ エラー: PriceRange配分が目標と異なります`);
}

// 5. LeadTimeRange配分の確認
console.log("\n5. LeadTimeRange配分:");
const leadTimeRangeCounts: Record<string, number> = {};
FIXED_FABRIC_DATA.forEach(f => {
  leadTimeRangeCounts[f.leadTimeRange] = (leadTimeRangeCounts[f.leadTimeRange] || 0) + 1;
});

const expectedLeadTimeRanges: Record<string, number> = {
  "2-3 weeks": 20,
  "3-4 weeks": 25,
  "4-6 weeks": 25,
  "6-8 weeks": 15,
  "8-12 weeks": 15,
};

let leadTimeRangeOk = true;
for (const [leadTimeRange, expected] of Object.entries(expectedLeadTimeRanges)) {
  const actual = leadTimeRangeCounts[leadTimeRange] || 0;
  console.log(`   ${leadTimeRange}: ${actual}件 (目標: ${expected}件)`);
  if (actual !== expected) {
    leadTimeRangeOk = false;
  }
}
if (leadTimeRangeOk) {
  console.log(`   ✓ LeadTimeRange配分は正しいです`);
} else {
  console.error(`   ❌ エラー: LeadTimeRange配分が目標と異なります`);
}

// 6. 必須フィールドの確認
console.log("\n6. 必須フィールドの確認:");
const requiredFields = [
  "supplier",
  "supplierSku",
  "composition",
  "weightGsmRange",
  "widthCmRange",
  "finishFunction",
  "useCase",
  "priceRange",
  "leadTimeRange",
  "notes",
];

let requiredFieldsOk = true;
const missingFields: string[] = [];

FIXED_FABRIC_DATA.forEach((fabric, index) => {
  for (const field of requiredFields) {
    const value = (fabric as any)[field];
    if (value === undefined || value === null || value === "") {
      missingFields.push(`${fabric.supplierSku}: ${field}が空です`);
      requiredFieldsOk = false;
    }
  }
});

if (requiredFieldsOk) {
  console.log(`   ✓ 全レコードの必須フィールドが入力されています`);
} else {
  console.error(`   ❌ エラー: 以下のレコードに必須フィールドが不足しています:`);
  missingFields.forEach(msg => console.error(`      - ${msg}`));
}

// 7. tagsの最大数確認
console.log("\n7. tagsの最大数確認:");
let tagsOk = true;
const tagErrors: string[] = [];

FIXED_FABRIC_DATA.forEach(fabric => {
  if (fabric.tags.length > 5) {
    tagErrors.push(`${fabric.supplierSku}: ${fabric.tags.length}個のタグ（最大5個まで）`);
    tagsOk = false;
  }
});

if (tagsOk) {
  console.log(`   ✓ 全レコードのtagsが5個以下です`);
} else {
  console.error(`   ❌ エラー: 以下のレコードが5個を超えるタグを持っています:`);
  tagErrors.forEach(msg => console.error(`      - ${msg}`));
}

// 8. P1-5検証用データの確認
console.log("\n8. P1-5検証用データの確認:");
const p1_5TestCases = [
  { sku: "A-0001", expectedTags: 0, description: "空タグ" },
  { sku: "B-0001", expectedTags: 0, description: "空タグ" },
  { sku: "C-0001", expectedTags: 0, description: "空タグ" },
  { sku: "A-0002", expectedTags: 1, description: "1個のタグ" },
  { sku: "B-0002", expectedTags: 1, description: "1個のタグ" },
  { sku: "C-0002", expectedTags: 1, description: "1個のタグ" },
  { sku: "A-0003", expectedTags: 2, description: "2個のタグ" },
  { sku: "B-0003", expectedTags: 2, description: "2個のタグ" },
  { sku: "C-0003", expectedTags: 2, description: "2個のタグ" },
];

let p1_5Ok = true;
for (const testCase of p1_5TestCases) {
  const fabric = FIXED_FABRIC_DATA.find(f => f.supplierSku === testCase.sku);
  if (!fabric) {
    console.error(`   ❌ ${testCase.sku}: データが見つかりません`);
    p1_5Ok = false;
  } else if (fabric.tags.length !== testCase.expectedTags) {
    console.error(`   ❌ ${testCase.sku}: ${fabric.tags.length}個のタグ（期待: ${testCase.expectedTags}個、${testCase.description}）`);
    p1_5Ok = false;
  } else {
    console.log(`   ✓ ${testCase.sku}: ${testCase.expectedTags}個のタグ（${testCase.description}）`);
  }
}

// 9. SKUの重複確認
console.log("\n9. SKUの重複確認:");
const skuSet = new Set<string>();
let skuOk = true;
const duplicateSkus: string[] = [];

FIXED_FABRIC_DATA.forEach(fabric => {
  if (skuSet.has(fabric.supplierSku)) {
    duplicateSkus.push(fabric.supplierSku);
    skuOk = false;
  }
  skuSet.add(fabric.supplierSku);
});

if (skuOk) {
  console.log(`   ✓ SKUの重複はありません`);
} else {
  console.error(`   ❌ エラー: 以下のSKUが重複しています:`);
  duplicateSkus.forEach(sku => console.error(`      - ${sku}`));
}

// 総合結果
console.log("\n=== 検証結果 ===");
const allOk = 
  FIXED_FABRIC_DATA.length === 100 &&
  supplierOk &&
  useCaseOk &&
  priceRangeOk &&
  leadTimeRangeOk &&
  requiredFieldsOk &&
  tagsOk &&
  p1_5Ok &&
  skuOk;

if (allOk) {
  console.log("✓ すべての検証を通過しました！");
  process.exit(0);
} else {
  console.error("❌ 一部の検証に失敗しました。上記のエラーを確認してください。");
  process.exit(1);
}
