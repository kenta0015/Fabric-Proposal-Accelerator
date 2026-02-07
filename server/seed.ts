import "dotenv/config";
import { db } from "./db";
import { fabrics } from "@shared/schema";
import { sql, eq } from "drizzle-orm";
import { FIXED_FABRIC_DATA } from "./fixedFabricData";

const suppliers = ["Supplier A", "Supplier B", "Supplier C"];

const compositions = [
  "Cotton 100%",
  "Cotton 80% / Polyester 20%",
  "Cotton 60% / Polyester 40%",
  "Polyester 100%",
  "Linen 100%",
  "Linen 55% / Cotton 45%",
  "Wool 100%",
  "Wool 80% / Nylon 20%",
  "Silk 100%",
  "Rayon 100%",
  "Tencel 100%",
  "Cotton 50% / Tencel 50%",
  "Nylon 100%",
  "Recycled Polyester 100%",
  "Organic Cotton 100%",
];

const finishFunctions = [
  "Water repellent",
  "Anti-bacterial",
  "UV protection",
  "Wrinkle resistant",
  "Soft touch",
  "Brushed",
  "Mercerized",
  "Enzyme wash",
  "Silicone softener",
  "Flame retardant",
  "Anti-static",
  "Quick dry",
  "Stretch",
  "No finish",
];

const useCases = [
  "Casual wear",
  "Business casual",
  "Sportswear",
  "Outerwear",
  "Formal wear",
  "Loungewear",
  "Workwear",
  "Kids wear",
  "Uniforms",
  "Home textiles",
];

const priceRanges = [
  "Budget",
  "Mid-range",
  "Premium",
  "Luxury",
];

const leadTimeRanges = [
  "2-3 weeks",
  "3-4 weeks",
  "4-6 weeks",
  "6-8 weeks",
  "8-12 weeks",
];

const tagOptions = [
  "Sustainable",
  "Organic",
  "Recycled",
  "Quick delivery",
  "Small MOQ",
  "High stretch",
  "Breathable",
  "Durable",
  "Soft hand",
  "Easy care",
  "Color-fast",
  "Low shrinkage",
  "GRS certified",
  "OEKO-TEX",
  "GOTS certified",
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomTags(): string[] {
  const count = Math.floor(Math.random() * 4) + 1;
  const shuffled = [...tagOptions].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

// P1-5検証用: 特定のSKUで空タグや少ないタグを生成
function getTagsForVerification(sku: string): string[] {
  // 空タグのテストケース（A-0001, B-0001, C-0001）
  if (sku === "A-0001" || sku === "B-0001" || sku === "C-0001") {
    return []; // 空タグ
  }
  // 1個のタグのテストケース（A-0002, B-0002, C-0002）
  if (sku === "A-0002" || sku === "B-0002" || sku === "C-0002") {
    return ["Durable"]; // 1個のタグ
  }
  // 2個のタグのテストケース（A-0003, B-0003, C-0003）
  if (sku === "A-0003" || sku === "B-0003" || sku === "C-0003") {
    return ["Sustainable", "Organic"]; // 2個のタグ
  }
  // それ以外は通常のランダム生成
  return randomTags();
}

function generateWeight(): string {
  const base = Math.floor(Math.random() * 300) + 80;
  const range = Math.floor(Math.random() * 30) + 10;
  return `${base}-${base + range} g/m²`;
}

function generateWidth(): string {
  const widths = [110, 140, 150, 160];
  const base = randomItem(widths);
  return `${base}-${base + 10} cm`;
}

function generateNotes(): string {
  const notes = [
    "Popular item with stable supply",
    "New addition to catalog",
    "Best seller in category",
    "Limited stock available",
    "Seasonal item",
    "Customer favorite",
    "Recommended for volume orders",
    "Sample available upon request",
    "Custom colors available",
    "MOQ negotiable for repeat orders",
    "Fast reorder available",
    "Stock fabric - immediate delivery",
  ];
  return randomItem(notes);
}

function generateTagNote(tags: string[]): string {
  if (tags.includes("Sustainable") || tags.includes("Organic") || tags.includes("Recycled")) {
    return "Eco-friendly option, certification documents available";
  }
  if (tags.includes("Quick delivery")) {
    return "In-stock item for fast turnaround";
  }
  if (tags.includes("High stretch")) {
    return "Good for activewear and fitted garments";
  }
  return "";
}

/**
 * P2-2: 固定100件のデータを投入
 * 配分方針（P2-1_DISTRIBUTION_PLAN.md）に基づいた固定データを使用
 */
async function seed() {
  console.log("Checking existing fabric count...");
  const existing = await db.select({ count: sql<number>`count(*)` }).from(fabrics);
  const count = Number(existing[0]?.count || 0);
  
  const forceSeed = process.env.FORCE_SEED === "1" || process.env.FORCE_SEED === "true";
  if (count >= 100 && !forceSeed) {
    console.log(`Database already has ${count} fabrics. Skipping seed.`);
    console.log("To re-apply fixed data (e.g. after data changes), run: FORCE_SEED=1 npx tsx server/seed.ts");
    return;
  }

  console.log("Seeding fabric catalog with fixed 100 items...");
  
  // P2-2a: 固定データ（JSON/TS配列）で100件を定義
  // P2-2b: 全レコードに必須フィールドが入るようにチェック（空欄を作らない）
  // P2-2c: tagsは最大5、TagNoteは短文、Notesは必要時のみで統一
  
  // 既存のデータを削除（クリーンアップ）
  if (count > 0 || forceSeed) {
    console.log(`Clearing existing ${count} fabrics...`);
    await db.delete(fabrics);
  }
  
  // 固定100件のデータを投入
  await db.insert(fabrics).values(FIXED_FABRIC_DATA);
  console.log(`Inserted ${FIXED_FABRIC_DATA.length} fixed fabrics into the catalog.`);
  
  // 検証: 必須フィールドのチェック
  const validationErrors: string[] = [];
  for (let i = 0; i < FIXED_FABRIC_DATA.length; i++) {
    const fabric = FIXED_FABRIC_DATA[i];
    if (!fabric.supplier || !fabric.supplierSku || !fabric.composition || 
        !fabric.weightGsmRange || !fabric.widthCmRange || !fabric.finishFunction ||
        !fabric.useCase || !fabric.priceRange || !fabric.leadTimeRange || !fabric.notes) {
      validationErrors.push(`Fabric ${i + 1} (${fabric.supplierSku}) has missing required fields`);
    }
    if (fabric.tags.length > 5) {
      validationErrors.push(`Fabric ${i + 1} (${fabric.supplierSku}) has more than 5 tags`);
    }
  }
  
  if (validationErrors.length > 0) {
    console.warn("Validation warnings:");
    validationErrors.forEach(err => console.warn(`  - ${err}`));
  } else {
    console.log("✓ All fabrics validated: required fields present, tags <= 5");
  }
}

// P1-5検証用: テストデータのみ追加（既存データを保持）
async function addTestDataForP1_5() {
  console.log("Adding P1-5 test data (empty tags, 1 tag, 2 tags)...");
  
  const testCases = [
    // 空タグ（0個）
    { sku: "A-0001", supplier: "Supplier A", tags: [] as string[] },
    { sku: "B-0001", supplier: "Supplier B", tags: [] as string[] },
    { sku: "C-0001", supplier: "Supplier C", tags: [] as string[] },
    // 1個のタグ
    { sku: "A-0002", supplier: "Supplier A", tags: ["Durable"] },
    { sku: "B-0002", supplier: "Supplier B", tags: ["Durable"] },
    { sku: "C-0002", supplier: "Supplier C", tags: ["Durable"] },
    // 2個のタグ
    { sku: "A-0003", supplier: "Supplier A", tags: ["Sustainable", "Organic"] },
    { sku: "B-0003", supplier: "Supplier B", tags: ["Sustainable", "Organic"] },
    { sku: "C-0003", supplier: "Supplier C", tags: ["Sustainable", "Organic"] },
  ];
  
  const fabricsToInsert = [];
  
  for (const testCase of testCases) {
    // 既存のSKUをチェック
    const existing = await db.select()
      .from(fabrics)
      .where(eq(fabrics.supplierSku, testCase.sku))
      .limit(1);
    
    if (existing.length > 0) {
      console.log(`SKU ${testCase.sku} already exists. Skipping.`);
      continue;
    }
    
    fabricsToInsert.push({
      supplier: testCase.supplier,
      supplierSku: testCase.sku,
      composition: randomItem(compositions),
      weightGsmRange: generateWeight(),
      widthCmRange: generateWidth(),
      finishFunction: randomItem(finishFunctions),
      useCase: randomItem(useCases),
      priceRange: randomItem(priceRanges),
      leadTimeRange: randomItem(leadTimeRanges),
      notes: generateNotes(),
      tags: testCase.tags,
      tagNote: generateTagNote(testCase.tags),
    });
  }
  
  if (fabricsToInsert.length > 0) {
    await db.insert(fabrics).values(fabricsToInsert);
    console.log(`Inserted ${fabricsToInsert.length} test fabrics for P1-5 verification.`);
  } else {
    console.log("All test SKUs already exist. No new test data added.");
  }
}

// P1-5検証用: テストデータのみ追加（既存データを保持）
// 通常のseed()の代わりに、この関数を実行してください
async function runP1_5TestData() {
  try {
    await addTestDataForP1_5();
    console.log("P1-5 test data added successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Failed to add P1-5 test data:", error);
    process.exit(1);
  }
}

// 通常のシード実行
seed()
  .then(() => {
    console.log("Seed completed successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });

// P1-5検証用: テストデータのみ追加する場合は、上記のseed()をコメントアウトして、
// 以下の行のコメントを外してください：
// runP1_5TestData();
