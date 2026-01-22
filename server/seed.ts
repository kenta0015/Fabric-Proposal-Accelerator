import { db } from "./db";
import { fabrics } from "@shared/schema";
import { sql } from "drizzle-orm";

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

async function seed() {
  console.log("Checking existing fabric count...");
  const existing = await db.select({ count: sql<number>`count(*)` }).from(fabrics);
  const count = Number(existing[0]?.count || 0);
  
  if (count >= 50) {
    console.log(`Database already has ${count} fabrics. Skipping seed.`);
    return;
  }

  console.log("Seeding fabric catalog...");
  
  const fabricsToInsert = [];
  let skuCounter = 1;

  for (const supplier of suppliers) {
    const prefix = supplier.split(" ")[1];
    const fabricCount = Math.floor(Math.random() * 15) + 25;
    
    for (let i = 0; i < fabricCount; i++) {
      const sku = `${prefix}-${String(skuCounter).padStart(4, "0")}`;
      const tags = randomTags();
      
      fabricsToInsert.push({
        supplier,
        supplierSku: sku,
        composition: randomItem(compositions),
        weightGsmRange: generateWeight(),
        widthCmRange: generateWidth(),
        finishFunction: randomItem(finishFunctions),
        useCase: randomItem(useCases),
        priceRange: randomItem(priceRanges),
        leadTimeRange: randomItem(leadTimeRanges),
        notes: generateNotes(),
        tags,
        tagNote: generateTagNote(tags),
      });
      
      skuCounter++;
    }
  }

  await db.insert(fabrics).values(fabricsToInsert);
  console.log(`Inserted ${fabricsToInsert.length} fabrics into the catalog.`);
}

seed()
  .then(() => {
    console.log("Seed completed successfully.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
