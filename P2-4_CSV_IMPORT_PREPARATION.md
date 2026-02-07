# P2-4：インポート動線（CSV）の準備

## 概要
将来のCSVインポート機能の準備として、CSVヘッダーとマッピングを定義しました。現在は実装は後回しですが、データ構造をCSVに変換しやすい形に整備しています。

## CSVヘッダー定義

### 必須フィールド
以下の13列が定義されています：

| 列名 | 説明 | 必須 | 備考 |
|------|------|------|------|
| supplier | Supplier名 | ✓ | "Supplier A", "Supplier B", "Supplier C" |
| supplier_sku | SKU | ✓ | "A-0001"形式 |
| composition | 素材構成 | ✓ | 例: "Cotton 100%" |
| weight_gsm_range | 重量範囲 | ✓ | 例: "120-140 g/m²" |
| width_cm_range | 幅範囲 | ✓ | 例: "145-150 cm" |
| finish_function | 仕上げ機能 | ✓ | 例: "Mercerized" |
| use_case | 用途 | ✓ | 例: "Casual wear" |
| price_range | 価格帯 | ✓ | "Budget", "Mid-range", "Premium", "Luxury" |
| lead_time_range | 納期範囲 | ✓ | 例: "3-4 weeks" |
| notes | 備考 | ✓ | テキスト |
| tags | タグ | ✓ | セミコロン区切り（例: "Durable;Easy care"） |
| tag_note | タグ補足 | - | オプション |
| image_url | 画像URL | - | オプション |

### タグの形式
- タグはセミコロン（`;`）で区切ります
- 例: `"Durable;Easy care;Breathable"`
- 空の場合は空文字列

### CSVエスケープ規則
- カンマ、改行、ダブルクォートを含む値はダブルクォートで囲みます
- ダブルクォート自体は `""` にエスケープします

## CSVテンプレートサンプル

```csv
supplier,supplier_sku,composition,weight_gsm_range,width_cm_range,finish_function,use_case,price_range,lead_time_range,notes,tags,tag_note,image_url
Supplier A,A-0001,Cotton 100%,120-140 g/m²,145-150 cm,Mercerized,Casual wear,Mid-range,3-4 weeks,Stable supply available,,,
Supplier B,B-0001,Cotton 100%,130-150 g/m²,150-160 cm,Mercerized,Casual wear,Mid-range,4-6 weeks,Often selected in this category,Durable;Easy care,Good for everyday wear,
```

## 実装ファイル

### 1. `server/csvTemplate.ts`
CSVヘッダー定義と変換関数を提供：
- `CSV_HEADERS`: CSVヘッダー定義
- `getCSVHeaderLine()`: CSVヘッダー行を取得
- `fabricToCSVRow()`: FabricレコードをCSV行に変換
- `csvRowToFabric()`: CSV行をFabricレコードに変換（将来のインポート用）
- `generateCSVTemplateSample()`: CSVテンプレートサンプルを生成

### 2. `server/exportToCSV.ts`
固定データをCSVファイルにエクスポートするスクリプト：
```bash
npx tsx server/exportToCSV.ts [output_path]
```

### 3. `fabric_catalog.csv`
固定100件のデータをCSV形式でエクスポートしたファイル（生成済み）

## 将来のインポート機能（未実装）

将来的にCSVインポート機能を実装する場合の設計方針：

1. **列マッピング**: CSVヘッダーとデータベースカラムのマッピング
2. **バリデーション**: 必須フィールド、データ形式のチェック
3. **エラーハンドリング**: 不正なデータの検出と報告
4. **一括インポート**: トランザクション処理での一括投入

## 注意事項

- 現在はCSVエクスポート機能のみ実装済み
- CSVインポート機能は未実装（P5-2で実装予定）
- タグはセミコロン区切りで保存（カンマと区別するため）
- 画像URLはオプション（空欄可）
