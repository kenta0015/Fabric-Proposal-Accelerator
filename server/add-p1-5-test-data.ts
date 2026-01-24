import { db } from "./db";
import { fabrics } from "@shared/schema";
import { eq } from "drizzle-orm";
function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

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
    console.log("\nTest SKUs added:");
    fabricsToInsert.forEach(f => {
      console.log(`  - ${f.supplierSku}: ${f.tags.length} tags (${f.tags.join(", ") || "empty"})`);
    });
  } else {
    console.log("All test SKUs already exist. No new test data added.");
  }
}

addTestDataForP1_5()
  .then(() => {
    console.log("\nP1-5 test data addition completed successfully.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed to add P1-5 test data:", error);
    process.exit(1);
  });
