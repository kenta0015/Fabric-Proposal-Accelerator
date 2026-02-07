/**
 * データベース接続のテスト
 */

import "dotenv/config";
import { db } from "./db";
import { fabrics } from "@shared/schema";
import { sql } from "drizzle-orm";

async function testConnection() {
  console.log("=== データベース接続テスト ===\n");

  try {
    // 1. 接続テスト（シンプルなクエリ）
    console.log("1. データベース接続をテスト中...");
    const result = await db.execute(sql`SELECT 1 as test`);
    console.log("   ✓ データベース接続成功\n");

    // 2. fabricsテーブルの存在確認
    console.log("2. fabricsテーブルの存在確認...");
    const tableExists = await db.execute(
      sql`SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'fabrics'
      ) as exists`
    );
    const exists = (tableExists.rows[0] as any)?.exists;
    if (exists) {
      console.log("   ✓ fabricsテーブルが存在します\n");
    } else {
      console.log("   ⚠ fabricsテーブルが存在しません");
      console.log("   → スキーマをプッシュしてください: npm run db:push\n");
      process.exit(1);
    }

    // 3. 現在のデータ件数を確認
    console.log("3. 現在のデータ件数を確認...");
    const countResult = await db
      .select({ count: sql<number>`count(*)` })
      .from(fabrics);
    const count = Number(countResult[0]?.count || 0);
    console.log(`   現在のデータ件数: ${count}件\n`);

    if (count === 0) {
      console.log("   ℹ️  データが0件です。seedを実行してください。\n");
    } else if (count < 100) {
      console.log(`   ⚠ データが${count}件です。100件になるようにseedを実行してください。\n`);
    } else {
      console.log(`   ✓ データが${count}件あります（100件以上）\n`);
    }

    // 4. サンプルデータの確認
    if (count > 0) {
      console.log("4. サンプルデータの確認（最初の3件）...");
      const samples = await db
        .select()
        .from(fabrics)
        .limit(3);
      
      samples.forEach((fabric, index) => {
        console.log(`   ${index + 1}. ${fabric.supplier} / ${fabric.supplierSku}`);
        console.log(`      用途: ${fabric.useCase}, 価格: ${fabric.priceRange}, 納期: ${fabric.leadTimeRange}`);
        console.log(`      タグ: ${(fabric.tags || []).join(", ") || "なし"}`);
      });
      console.log("");
    }

    console.log("=== データベース接続テスト完了 ===\n");
    console.log("✓ データベース接続は正常です");
    console.log("  次のステップ: npx tsx server/seed.ts を実行してデータを投入してください\n");
    
    process.exit(0);
  } catch (error) {
    console.error("\n❌ データベース接続エラー:");
    console.error(error);
    console.error("\n確認事項:");
    console.error("  1. DATABASE_URLが正しく設定されているか");
    console.error("  2. データベースサーバーが起動しているか");
    console.error("  3. ネットワーク接続が正常か");
    process.exit(1);
  }
}

testConnection();
