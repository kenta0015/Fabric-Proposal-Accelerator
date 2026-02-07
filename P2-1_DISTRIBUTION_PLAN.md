# P2-1：100件データの「配分方針」（偏り防止の最小設計）

## 概要
デモ用100件のカタログデータを作成する際の配分方針を定義します。偏りを防ぎ、検索・比較が実用的に機能するように設計します。

## 配分方針

### P2-1a：Supplier配分（概ね均等）
**目標**: Supplier A/B/C を概ね均等に配分

| Supplier | 件数 | 割合 |
|----------|------|------|
| Supplier A | 34件 | 34% |
| Supplier B | 33件 | 33% |
| Supplier C | 33件 | 33% |
| **合計** | **100件** | **100%** |

**方針**: 100件を3で割ると33.33...件になるため、Supplier Aに1件多く配分（34件）し、BとCは各33件とする。

---

### P2-1b：UseCase配分（10種類を散らす）
**目標**: 用途別にバランスよく配分し、特定の用途に偏らない

| UseCase | 件数 | 割合 | 備考 |
|---------|------|------|------|
| Casual wear | 12件 | 12% | 一般的な用途として多めに |
| Business casual | 10件 | 10% | ビジネス用途として重要 |
| Sportswear | 10件 | 10% | 機能性重視の用途 |
| Outerwear | 10件 | 10% | 季節性のある用途 |
| Formal wear | 8件 | 8% | 高級用途 |
| Loungewear | 10件 | 10% | 快適性重視の用途 |
| Workwear | 10件 | 10% | 耐久性重視の用途 |
| Kids wear | 10件 | 10% | 安全性重視の用途 |
| Uniforms | 10件 | 10% | 規格性重視の用途 |
| Home textiles | 10件 | 10% | インテリア用途 |
| **合計** | **100件** | **100%** | |

**方針**: 
- 主要用途（Casual wear, Business casual, Sportswear, Outerwear, Loungewear, Workwear, Kids wear, Uniforms, Home textiles）は各10件
- Casual wearは最も一般的な用途として12件に増やす
- Formal wearは高級用途として8件（やや少なめ）

---

### P2-1c：PriceRange配分（4種類を散らす）
**目標**: 価格帯をバランスよく配分し、特定の価格帯に偏らない

| PriceRange | 件数 | 割合 | 備考 |
|------------|------|------|------|
| Budget | 25件 | 25% | 低価格帯 |
| Mid-range | 35件 | 35% | 中価格帯（最も一般的） |
| Premium | 25件 | 25% | 高価格帯 |
| Luxury | 15件 | 15% | 最高級価格帯 |
| **合計** | **100件** | **100%** | |

**方針**: 
- Mid-rangeを最も一般的な価格帯として35件（最多）
- BudgetとPremiumは各25件（バランス）
- Luxuryは最高級として15件（やや少なめ）

---

### P2-1d：LeadTimeRange配分（5種類を散らす）
**目標**: 納期をバランスよく配分し、特定の納期に偏らない

| LeadTimeRange | 件数 | 割合 | 備考 |
|---------------|------|------|------|
| 2-3 weeks | 20件 | 20% | 短納期 |
| 3-4 weeks | 25件 | 25% | 標準納期（最も一般的） |
| 4-6 weeks | 25件 | 25% | 標準納期 |
| 6-8 weeks | 15件 | 15% | 長納期 |
| 8-12 weeks | 15件 | 15% | 最長納期 |
| **合計** | **100件** | **100%** | |

**方針**: 
- 3-4 weeksと4-6 weeksを標準納期として各25件（最多）
- 2-3 weeksを短納期として20件
- 6-8 weeksと8-12 weeksを長納期として各15件（やや少なめ）

---

## 組み合わせの考慮事項

### 1. Supplier × UseCase
各Supplierが全UseCaseをカバーできるように配分：
- Supplier A（34件）: 各UseCaseに3〜4件ずつ
- Supplier B（33件）: 各UseCaseに3〜4件ずつ
- Supplier C（33件）: 各UseCaseに3〜4件ずつ

### 2. Supplier × PriceRange
各Supplierが全PriceRangeをカバーできるように配分：
- Supplier A（34件）: Budget 9件、Mid-range 12件、Premium 8件、Luxury 5件
- Supplier B（33件）: Budget 8件、Mid-range 12件、Premium 8件、Luxury 5件
- Supplier C（33件）: Budget 8件、Mid-range 11件、Premium 9件、Luxury 5件

### 3. Supplier × LeadTimeRange
各Supplierが全LeadTimeRangeをカバーできるように配分：
- Supplier A（34件）: 2-3w 7件、3-4w 9件、4-6w 9件、6-8w 5件、8-12w 4件
- Supplier B（33件）: 2-3w 7件、3-4w 8件、4-6w 8件、6-8w 5件、8-12w 5件
- Supplier C（33件）: 2-3w 6件、3-4w 8件、4-6w 8件、6-8w 5件、8-12w 6件

### 4. UseCase × PriceRange
各UseCaseが複数のPriceRangeをカバーできるように配分：
- 例: Casual wear（12件）→ Budget 3件、Mid-range 4件、Premium 3件、Luxury 2件

### 5. UseCase × LeadTimeRange
各UseCaseが複数のLeadTimeRangeをカバーできるように配分：
- 例: Casual wear（12件）→ 2-3w 2件、3-4w 3件、4-6w 3件、6-8w 2件、8-12w 2件

---

## 詳細配分マトリックス

### Supplier × UseCase 配分表

| UseCase | Supplier A | Supplier B | Supplier C | 合計 |
|---------|------------|------------|------------|------|
| Casual wear | 4件 | 4件 | 4件 | 12件 |
| Business casual | 4件 | 3件 | 3件 | 10件 |
| Sportswear | 3件 | 4件 | 3件 | 10件 |
| Outerwear | 3件 | 3件 | 4件 | 10件 |
| Formal wear | 3件 | 3件 | 2件 | 8件 |
| Loungewear | 4件 | 3件 | 3件 | 10件 |
| Workwear | 3件 | 4件 | 3件 | 10件 |
| Kids wear | 3件 | 3件 | 4件 | 10件 |
| Uniforms | 4件 | 3件 | 3件 | 10件 |
| Home textiles | 4件 | 3件 | 3件 | 10件 |
| **合計** | **34件** | **33件** | **33件** | **100件** |

### Supplier × PriceRange 配分表

| PriceRange | Supplier A | Supplier B | Supplier C | 合計 |
|------------|------------|------------|------------|------|
| Budget | 9件 | 8件 | 8件 | 25件 |
| Mid-range | 12件 | 12件 | 11件 | 35件 |
| Premium | 8件 | 8件 | 9件 | 25件 |
| Luxury | 5件 | 5件 | 5件 | 15件 |
| **合計** | **34件** | **33件** | **33件** | **100件** |

### Supplier × LeadTimeRange 配分表

| LeadTimeRange | Supplier A | Supplier B | Supplier C | 合計 |
|---------------|------------|------------|------------|------|
| 2-3 weeks | 7件 | 7件 | 6件 | 20件 |
| 3-4 weeks | 9件 | 8件 | 8件 | 25件 |
| 4-6 weeks | 9件 | 8件 | 8件 | 25件 |
| 6-8 weeks | 5件 | 5件 | 5件 | 15件 |
| 8-12 weeks | 4件 | 5件 | 6件 | 15件 |
| **合計** | **34件** | **33件** | **33件** | **100件** |

### UseCase × PriceRange 配分表（参考）

| UseCase | Budget | Mid-range | Premium | Luxury | 合計 |
|---------|--------|-----------|---------|--------|------|
| Casual wear | 3件 | 4件 | 3件 | 2件 | 12件 |
| Business casual | 2件 | 4件 | 3件 | 1件 | 10件 |
| Sportswear | 3件 | 4件 | 2件 | 1件 | 10件 |
| Outerwear | 2件 | 4件 | 3件 | 1件 | 10件 |
| Formal wear | 1件 | 2件 | 3件 | 2件 | 8件 |
| Loungewear | 3件 | 4件 | 2件 | 1件 | 10件 |
| Workwear | 3件 | 4件 | 2件 | 1件 | 10件 |
| Kids wear | 3件 | 4件 | 2件 | 1件 | 10件 |
| Uniforms | 2件 | 4件 | 3件 | 1件 | 10件 |
| Home textiles | 3件 | 3件 | 3件 | 1件 | 10件 |
| **合計** | **25件** | **35件** | **25件** | **15件** | **100件** |

### UseCase × LeadTimeRange 配分表（参考）

| UseCase | 2-3w | 3-4w | 4-6w | 6-8w | 8-12w | 合計 |
|---------|------|------|------|------|-------|------|
| Casual wear | 2件 | 3件 | 3件 | 2件 | 2件 | 12件 |
| Business casual | 2件 | 3件 | 3件 | 1件 | 1件 | 10件 |
| Sportswear | 2件 | 3件 | 3件 | 1件 | 1件 | 10件 |
| Outerwear | 2件 | 2件 | 3件 | 2件 | 1件 | 10件 |
| Formal wear | 1件 | 2件 | 2件 | 2件 | 1件 | 8件 |
| Loungewear | 2件 | 3件 | 3件 | 1件 | 1件 | 10件 |
| Workwear | 2件 | 3件 | 3件 | 1件 | 1件 | 10件 |
| Kids wear | 2件 | 3件 | 2件 | 2件 | 1件 | 10件 |
| Uniforms | 2件 | 2件 | 3件 | 2件 | 1件 | 10件 |
| Home textiles | 3件 | 2件 | 2件 | 2件 | 1件 | 10件 |
| **合計** | **20件** | **25件** | **25件** | **15件** | **15件** | **100件** |

---

## 実装時の注意事項

1. **偏り防止**: 特定の組み合わせ（例: Supplier A × Casual wear × Budget × 2-3 weeks）に集中しない
2. **検索可能性**: どの組み合わせでも検索結果が10〜20件程度出るように配分
3. **タグ配分**: 各レコードに1〜5個のタグを適切に配分（P1-5の検証用データも考慮）
4. **SKU命名規則**: A-0001〜A-0034、B-0001〜B-0033、C-0001〜C-0033
5. **組み合わせの多様性**: 上記のマトリックスを参考に、各Supplierが全UseCase、全PriceRange、全LeadTimeRangeをカバーできるように配分

---

## 配分方針の検証ポイント

実装後、以下の点を確認：
- [ ] Supplier A/B/C が概ね均等（34/33/33）
- [ ] 各UseCaseが適切に配分されている（8〜12件）
- [ ] 各PriceRangeが適切に配分されている（15〜35件）
- [ ] 各LeadTimeRangeが適切に配分されている（15〜25件）
- [ ] 各Supplierが全UseCaseをカバーしている
- [ ] 各Supplierが全PriceRangeをカバーしている
- [ ] 各Supplierが全LeadTimeRangeをカバーしている
- [ ] 特定の組み合わせに偏りがない

---

## 次のステップ（P2-2）
この配分方針に基づいて、固定100件のデータを定義します（JSON/TS配列形式）。
