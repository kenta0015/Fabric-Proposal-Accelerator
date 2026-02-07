/**
 * P2-5: 検索・比較が気持ちよく動くかの検証（デモ観点）
 * データベース接続なしで、固定データを直接検証
 */

import { FIXED_FABRIC_DATA } from "./fixedFabricData";
import { convertTagValueToEnglish } from "@shared/tags";
import type { InsertFabric } from "@shared/schema";

/**
 * 簡易検索関数（固定データに対して）
 */
function searchFabrics(
  filters: {
    useCase?: string;
    priceRange?: string;
    leadTimeRange?: string;
    supplier?: string;
    tags?: string[];
  }
): InsertFabric[] {
  let results = [...FIXED_FABRIC_DATA];

  if (filters.useCase) {
    results = results.filter(f => 
      f.useCase.toLowerCase().includes(filters.useCase!.toLowerCase())
    );
  }

  if (filters.priceRange) {
    results = results.filter(f => f.priceRange === filters.priceRange);
  }

  if (filters.leadTimeRange) {
    results = results.filter(f => f.leadTimeRange === filters.leadTimeRange);
  }

  if (filters.supplier) {
    results = results.filter(f => f.supplier === filters.supplier);
  }

  if (filters.tags && filters.tags.length > 0) {
    const englishTags = filters.tags.map(tag => convertTagValueToEnglish(tag));
    results = results.filter(f => {
      const fabricTags = f.tags || [];
      return englishTags.some(tag => fabricTags.includes(tag));
    });
  }

  return results;
}

/**
 * 代表的なRequestパターン（P2-5a）
 */
const DEMO_REQUESTS = [
  {
    name: "春シャツ",
    description: "春のシャツ用生地",
    filters: {
      useCase: "Casual wear",
      priceRange: "Mid-range",
      leadTimeRange: "3-4 weeks",
    },
    tags: ["wrinkle_resistant", "anti_sheer"], // 防シワ、透けにくい
  },
  {
    name: "秋冬アウター",
    description: "秋冬のアウター用生地",
    filters: {
      useCase: "Outerwear",
      priceRange: "Mid-range",
      leadTimeRange: "4-6 weeks",
    },
    tags: ["water_repellent", "durable"], // 撥水、耐久性
  },
  {
    name: "ビジネスカジュアル",
    description: "ビジネスカジュアル用生地",
    filters: {
      useCase: "Business casual",
      priceRange: "Premium",
      leadTimeRange: "3-4 weeks",
    },
    tags: ["wrinkle_resistant", "crisp"], // 防シワ、ハリ感
  },
  {
    name: "スポーツウェア",
    description: "スポーツウェア用生地",
    filters: {
      useCase: "Sportswear",
      priceRange: "Budget",
      leadTimeRange: "2-3 weeks",
    },
    tags: ["breathable", "stretch"], // 通気性、伸縮性
  },
  {
    name: "キッズウェア",
    description: "キッズウェア用生地",
    filters: {
      useCase: "Kids wear",
      priceRange: "Mid-range",
      leadTimeRange: "3-4 weeks",
    },
    tags: ["organic", "soft_hand"], // オーガニック、ソフトタッチ
  },
];

/**
 * 検証を実行
 */
function verifySearchAndCompare() {
  console.log("=== P2-5: 検索・比較の検証 ===\n");

  // 固定データの件数を確認
  const count = FIXED_FABRIC_DATA.length;
  console.log(`固定データの生地数: ${count}件\n`);

  if (count < 50) {
    console.warn("⚠ データが不足しています。");
    return;
  }

  // P2-5a: 代表的なRequestを3〜5パターン用意
  console.log("P2-5a: 代表的なRequestパターン");
  console.log(`   ${DEMO_REQUESTS.length}パターンのRequestを用意しました\n`);

  // P2-5b: 各パターンで候補が10〜20件出て、タグ絞り込みで3〜5に寄ることを確認
  console.log("P2-5b: 検索結果の件数確認\n");

  for (const request of DEMO_REQUESTS) {
    console.log(`【${request.name}】${request.description}`);
    console.log(`  フィルタ: ${JSON.stringify(request.filters)}`);
    console.log(`  タグ: ${request.tags.join(", ")}\n`);

    // 基本検索（フィルタのみ）
    const basicResults = searchFabrics(request.filters);
    const basicCount = basicResults.length;

    console.log(`  基本検索結果: ${basicCount}件`);
    if (basicCount < 10 || basicCount > 20) {
      console.warn(`    ⚠ 10〜20件の範囲外です（目標: 10〜20件）`);
    } else {
      console.log(`    ✓ 10〜20件の範囲内です`);
    }

    // タグ絞り込み検索
    const tagResults = searchFabrics({
      ...request.filters,
      tags: request.tags,
    });
    const tagCount = tagResults.length;

    console.log(`  タグ絞り込み結果: ${tagCount}件`);
    if (tagCount < 3 || tagCount > 5) {
      console.warn(`    ⚠ 3〜5件の範囲外です（目標: 3〜5件）`);
    } else {
      console.log(`    ✓ 3〜5件の範囲内です`);
    }

    // 検索結果の詳細（最初の3件）
    if (tagResults.length > 0) {
      console.log(`  候補例（最初の3件）:`);
      tagResults.slice(0, 3).forEach((item, index) => {
        console.log(`    ${index + 1}. ${item.supplier} / ${item.supplierSku}`);
        console.log(`       用途: ${item.useCase}, 価格: ${item.priceRange}, 納期: ${item.leadTimeRange}`);
        console.log(`       タグ: ${(item.tags || []).join(", ") || "なし"}`);
      });
    }

    console.log("");
  }

  // P2-5c: 候補選択→比較表→理由→メールが"それっぽく"揃うかを確認
  console.log("P2-5c: 生成フローの確認");
  console.log("  この検証は実際のUI操作で確認する必要があります。");
  console.log("  以下のフローを手動で確認してください:\n");
  console.log("  1. Customer Request画面でリクエストを入力");
  console.log("  2. Candidate Search画面で候補を検索・選択（3〜5件）");
  console.log("  3. Generate画面で比較表・理由・メールが生成されることを確認");
  console.log("  4. 生成結果が「それっぽく」見えることを確認\n");

  // データの分布確認
  console.log("データ分布の確認:");
  
  const useCaseCounts: Record<string, number> = {};
  FIXED_FABRIC_DATA.forEach(f => {
    useCaseCounts[f.useCase] = (useCaseCounts[f.useCase] || 0) + 1;
  });

  console.log("  UseCase別件数:");
  Object.entries(useCaseCounts).sort().forEach(([useCase, count]) => {
    console.log(`    ${useCase}: ${count}件`);
  });

  const priceRangeCounts: Record<string, number> = {};
  FIXED_FABRIC_DATA.forEach(f => {
    priceRangeCounts[f.priceRange] = (priceRangeCounts[f.priceRange] || 0) + 1;
  });

  console.log("  PriceRange別件数:");
  Object.entries(priceRangeCounts).sort().forEach(([priceRange, count]) => {
    console.log(`    ${priceRange}: ${count}件`);
  });

  const leadTimeRangeCounts: Record<string, number> = {};
  FIXED_FABRIC_DATA.forEach(f => {
    leadTimeRangeCounts[f.leadTimeRange] = (leadTimeRangeCounts[f.leadTimeRange] || 0) + 1;
  });

  console.log("  LeadTimeRange別件数:");
  Object.entries(leadTimeRangeCounts).sort().forEach(([leadTimeRange, count]) => {
    console.log(`    ${leadTimeRange}: ${count}件`);
  });

  console.log("\n=== 検証完了 ===");
}

// 実行
try {
  verifySearchAndCompare();
  console.log("\n✓ 検証が完了しました");
  process.exit(0);
} catch (error) {
  console.error("\n❌ 検証中にエラーが発生しました:", error);
  process.exit(1);
}
