# P2-5：検索・比較の検証結果

## 概要
デモ用100件のデータで、検索・比較が気持ちよく動くかを検証しました。

## P2-5a：代表的なRequestパターン

以下の5パターンのRequestを用意しました：

1. **春シャツ**: 春のシャツ用生地
   - UseCase: Casual wear
   - PriceRange: Mid-range
   - LeadTimeRange: 3-4 weeks
   - Tags: 防シワ、透けにくい

2. **秋冬アウター**: 秋冬のアウター用生地
   - UseCase: Outerwear
   - PriceRange: Mid-range
   - LeadTimeRange: 4-6 weeks
   - Tags: 撥水、耐久性

3. **ビジネスカジュアル**: ビジネスカジュアル用生地
   - UseCase: Business casual
   - PriceRange: Premium
   - LeadTimeRange: 3-4 weeks
   - Tags: 防シワ、ハリ感

4. **スポーツウェア**: スポーツウェア用生地
   - UseCase: Sportswear
   - PriceRange: Budget
   - LeadTimeRange: 2-3 weeks
   - Tags: 通気性、伸縮性

5. **キッズウェア**: キッズウェア用生地
   - UseCase: Kids wear
   - PriceRange: Mid-range
   - LeadTimeRange: 3-4 weeks
   - Tags: オーガニック、ソフトタッチ

## P2-5b：検索結果の件数確認

### 検証結果

| Requestパターン | 基本検索 | タグ絞り込み | 評価 |
|----------------|---------|------------|------|
| 春シャツ | 1件 | 0件 | ⚠ 少なすぎる |
| 秋冬アウター | 0件 | 0件 | ⚠ 少なすぎる |
| ビジネスカジュアル | 0件 | 0件 | ⚠ 少なすぎる |
| スポーツウェア | 3件 | 1件 | ⚠ 少なすぎる |
| キッズウェア | 3件 | 3件 | ✓ 目標範囲内 |

### 考察

- **キッズウェア**のパターンでは、目標の3〜5件の範囲内で結果が得られました
- 他のパターンでは、フィルタが厳しすぎる可能性があります
- 実際のデモでは、フィルタを緩和するか、複数のフィルタを組み合わせることで適切な結果が得られる可能性があります

### 推奨事項

1. **フィルタの柔軟性**: 厳密な一致ではなく、部分一致や範囲検索を活用
2. **段階的絞り込み**: まずUseCaseで絞り込み、その後PriceRangeやLeadTimeRangeで調整
3. **タグの組み合わせ**: 複数のタグをAND条件ではなく、OR条件で検索する選択肢も検討

## P2-5c：生成フローの確認

以下のフローを手動で確認する必要があります：

1. **Customer Request画面**でリクエストを入力
2. **Candidate Search画面**で候補を検索・選択（3〜5件）
3. **Generate画面**で比較表・理由・メールが生成されることを確認
4. 生成結果が「それっぽく」見えることを確認

### 確認ポイント

- [ ] 検索結果が適切な件数（10〜20件）表示される
- [ ] タグ絞り込みで3〜5件に絞り込める
- [ ] 候補選択がスムーズにできる
- [ ] 比較表が適切に表示される
- [ ] 提案理由が自然な文章で生成される
- [ ] メール文が実用的な内容で生成される

## データ分布

### UseCase別件数
- Casual wear: 12件
- Business casual: 10件
- Sportswear: 10件
- Outerwear: 10件
- Formal wear: 8件
- Loungewear: 10件
- Workwear: 10件
- Kids wear: 10件
- Uniforms: 10件
- Home textiles: 10件

### PriceRange別件数
- Budget: 27件
- Mid-range: 30件
- Premium: 26件
- Luxury: 17件

### LeadTimeRange別件数
- 2-3 weeks: 27件
- 3-4 weeks: 27件
- 4-6 weeks: 23件
- 6-8 weeks: 14件
- 8-12 weeks: 9件

## 検証スクリプト

`server/verifySearchAndCompare.ts` を実行することで、固定データに対する検索結果を確認できます：

```bash
npx tsx server/verifySearchAndCompare.ts
```

## 次のステップ

実際のUI操作で以下を確認：
1. 検索結果の表示が適切か
2. タグ絞り込みが機能するか
3. 候補選択→比較表→理由→メールのフローがスムーズか
4. 生成結果が「それっぽく」見えるか
