# 検索が 0 件になる原因（調査メモ）

## 現象

- **ヒットする例**: Item Use「春シャツ」、Budget「Mid」、Lead Time「3-4 weeks」など → 検索結果あり
- **0 件になる例（写真）**: Item Use「ジャケット」、Budget「600」、Lead Time「3 weeks」など → 「0 fabrics found」

## 原因（結論）

**主因は「Item Use（用途）」のマッピングが、日本語表記「ジャケット」に対応していないことです。**  
英語/日本語の表記差によるもので、他にバグや DB 不整合はありません。

---

## 詳細

### 1. 用途（Item Use）→ useCase フィルタ

- **コード**: `client/src/pages/customer-request.tsx` の `mapToInitialFilters`
- **マッピング**:
  - 入力に **`"jacket"`（英語）** または **`"アウター"`** が含まれる → `useCase = "Outerwear"`
  - **`"シャツ"`** が含まれる → `useCase = "Casual wear"`
  - それ以外 → **入力値をそのまま** `filters.useCase` にセット（例: `"ジャケット"`）

- **写真の入力**: Item Use = **「ジャケット」**
  - 文字列 `"ジャケット"` には **英単語 "jacket" が含まれない**（別の文字体系）
  - したがって `useCase = "ジャケット"` のまま検索に渡る

- **DB 側**: `server/storage.ts` で `useCase` は **`ILIKE '%${useCase}%'`** で検索。  
  しかし DB の `use_case` はすべて **英語**（"Outerwear", "Casual wear", "Sportswear" 等）のみ。

- **結果**: `use_case ILIKE '%ジャケット%'` に一致する行が **一件もない** → 全体が AND 条件のため **0 件**。

「春シャツ」のときは **「シャツ」** が明示的にマッピングされているため `useCase = "Casual wear"` になり、DB の英語値と一致してヒットしています。

### 2. 予算（Budget）→ priceRange フィルタ

- 入力「600」→ コード上 `budgetLower.includes("600")` で **Budget** にマッピングされる。
- DB には `priceRange = "Budget"` のレコードが存在するので、**この項目だけなら問題なし**。

### 3. 納期（Lead Time）→ leadTimeRange フィルタ

- 入力「3 weeks」→ `"3"` を含み `"4","5","6"` を含まないため、**「3-4 weeks」** にマッピングされる。
- DB の値は `"2-3 weeks"`, `"3-4 weeks"`, … なので、**この項目だけなら問題なし**。

### 4. 検索は AND 条件

- `server/storage.ts` では useCase / priceRange / leadTimeRange を **すべて満たす** 行だけ返す。
- useCase が「ジャケット」のままでは 1 件も一致しないため、**他の条件が正しくても結果は必ず 0 件**になります。

---

## まとめ

| 要因           | 原因 |
|----------------|------|
| **表記（言語）** | 用途のマッピングが **英語 "jacket"** と **日本語「アウター」** のみで、「ジャケット」には対応していない。 |
| **その他**       | 予算・納期のマッピングや DB の値には不整合はなく、0 件の主因は用途フィルタのみ。 |

改善する場合は、`mapToInitialFilters` の用途マッピングに **「ジャケット」→ "Outerwear"** を追加する（あるいは「コート」「ジャケット」など日本語の言い回しをまとめて Outerwear にマッピングする）と、同じ条件で検索結果が出るようになります。
