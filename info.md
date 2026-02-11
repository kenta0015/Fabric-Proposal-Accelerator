## replitでのZip化

(shell 内で)

cd /home/runner/workspace

ZIP_NAME="export-latest-01-21.zip"

zip -r -9 "$ZIP*NAME" . \
 -x "node_modules/*" "client/node*modules/*" ".git/_" \
 "dist/_" "client/dist/_" "build/_" ".next/_" \
 ".cache/_" ".npm/_" ".pnpm-store/_" \
 "coverage/_" ".turbo/_" ".vercel/_" \
 "attached_assets/_" "client/public/_.zip" "_.log"

mv -f "$ZIP_NAME" client/public/

echo "OPEN THIS: https://project-prototype-1--kentarin1015.replit.app/$ZIP_NAME"

## 言語系(日本語統一)**ここまでで何をやって・何が起きていて・原因として何が濃厚か**

---

## ここまでにやったこと（事実ベース）

### 1) キャッシュの挙動を“UI上の通常操作”で確認した

- Step3（GeneratePage）で **Generate → Regenerate** を実行。
- Networkでリクエスト payload を比較したところ、
  - **Generate（最初）**：`customer_request` と `search_results` が送られる
  - **Regenerate**：上に加えて `bypass_cache: true` が送られる  
    という差が確認できた。

### 2) サーバー側の入口は `/api/generate`

- `server/routes.ts` に `app.post("/api/generate", ...)` があり、ここで `generateProposal(req.body)` を呼んでいる。
- フロントは `apiRequest("POST", "/api/generate", ...)` で叩いている（`queryClient.ts` の `apiRequest` 経由）。

### 3) `server/generate.ts` にキャッシュとbypass判定がある

- `bypass_cache` / `regenerate` / `no_cache` などのフラグを見てキャッシュを無視する判定が入っている。
- `FabricProposalInput` を正規化して `cacheKey` を作り、TTL内なら `cached:true` を返す設計（あなたが貼った実装のとおり）。

### 4) 実際のレスポンスでは `cached:false` が続いている

- あなたが貼った結果では **Generate（最初）も Regenerate も `cached:false`**。
- ただしこれは「キャッシュが壊れている」確定ではなく、単に “そのリクエストではキャッシュ命中していない/使っていない” ことを示す。

---

## 今起きている現象（観測できたこと）

### A) `bypass_cache:true` は Regenerate のときに付いている

- これはフロントの挙動として確認できているので、**Regenerateでキャッシュが効かないのは仕様通り**。

### B) Generate（最初）でも `cached:false` が出ている

- ここが「キャッシュが効いてないのでは？」に見えるポイント。
- ただし “同一キーのリクエストをもう一回送れていない”（UI上、同一状態でGenerate連打できない）ので、**命中確認が難しい**という状況だった。

### C) 言語面（英語混入）は「入力と仕様の組み合わせ」から自然に発生している

- 入力フォームの例や実入力が英語（Jacket / softness / 3-4 weeks 等）。
- その結果、出力側の自由文にも英語が混ざったり、全角化された英語が残ったりしている。

---

## 推測される原因（「確度が高いもの」だけ）

> ここは“今後のための説明”としての推測。次のアクション提案はしません。

### 1) Generate（最初）でキャッシュが当たらない最大要因は「同一入力が再送されていない」可能性が高い

- キャッシュは「同じ cacheKey の2回目」で初めて `cached:true` を返せる。
- でもUIフロー上、**Generate後は画面が進む/状態が変わる**ので、厳密に同一入力で2回目を送れていない（＝そもそも“命中条件”を満たしていない）可能性が高い。

### 2) cacheKey の正規化が「思ったより揺れている」可能性

- `normalizeInput()` は `customer_request` を整形し、`search_results` は supplier + sku だけ抽出して並べ替えています。
- それでも、実運用では次が揺れやすい：
  - `priorities/ng_conditions` が入力UIから毎回同じ配列になっていない
  - `search_results` 自体が毎回違う候補（SKUセット）になっている  
    （あなたのログでもSKUの並びや内容が変わっているケースがあった）
- これが起きると当然 cacheKey が変わるので、`cached:false` が続く。

### 3) Replitの開発環境特性で「サーバー再起動＝メモリキャッシュ消失」が起きやすい

- いまのキャッシュは `new Map()` の**プロセス内メモリ**なので、
  - ファイル保存
  - リロード
  - サーバーの再起動/ホットリロード
    が入るとキャッシュは消える。
- Replitは開発中にこれが起きやすいので、「1回目の結果を2回目に使う」前にキャッシュが失われる状況が起こり得る。

### 4) 言語混入の原因は「入力が英語 + LLMの自由文生成」という構造由来

- これはバグというより、現状の設計（入力英語許容・出力自由文・LLM任せ）の必然。
- 後段で入れていたのは主に「ASCIIを潰す/全角化」なので、英語自体が意味として残るのは自然。

---

## まとめ（今回得られた確実な理解）

- **Regenerateがキャッシュを無視するのは、payloadに `bypass_cache:true` が付いている時点で仕様通り。**
- **Generate側のキャッシュ命中が見えないのは、同一入力の再送ができていない/入力や候補セットが揺れている/サーバー再起動でMapが消える**あたりが濃厚。
- **言語問題は現状の入力（英語）とLLM生成の構造上、混入が起きるのは自然**で、いまの後処理は“英語を日本語にする”機構ではない。

## 起動方法とそうしなきゃいけない原因

原因は ポート5000が Mac の ControlCenter（コントロールセンター）に占有されていた ためです。だから npm run dev が EADDRINUSE（すでに使われてる）で落ちました。kill してもまた ControlCenter が取り直すので、5000固定だと安定しません。

今後の起動手順（短く）

毎回 5001 など別ポートで起動（これが一番確実）

```bash
cd "/Users/ken/app_development/Fabric Proposal Accelerator"
PORT=5001 npm run dev

```

起動ログのURLを開く
例：http://localhost:5001

もし別ポートにしたいなら数字だけ変える

```bash
PORT=5002 npm run dev

```

kill 5605 で止めることもできる

※ ControlCenter を止めて5000を空けるより、PORTを変える運用が一番安定します。

---

## P5：発展（A強化 or 運用強化）

### P5-1：正規化（表記ゆれ・単位）を軽く入れる

- P5-1a：Weight/Width の単位統一（内部はgsm/cm）ルールを定義
- P5-1b：Composition 表記寄せの最小ルールを定義（綿/ Cotton / C など）
- P5-1c：保存時 or 表示時のどちらで正規化するかを決め、最小実装

### P5-2：CSV取り込み＋列マッピングUI（Phase A）

- P5-2a：CSVアップロードUI
- P5-2b：列マッピングUI（SupplierSKU→この列、Composition→この列…）
- P5-2c：バリデーション（必須項目不足・タグ数超過など）
- P5-2d：インポート実行（DB投入）と結果レポート

### P5-3：CSVマッピングテンプレ保存（Phase B）

- P5-3a：Supplierごとのマッピングテンプレを保存
- P5-3b：次回以降ワンクリックインポート
- P5-3c：テンプレの編集・削除（最小UI）

### P5-4：類似検索（embedding）

- P5-4a：Fabricレコードの埋め込みを作る（事前生成 or 追加時生成）
- P5-4b：Customer Request からクエリ埋め込みを作る
- P5-4c：類似上位Nを候補として提示（既存検索結果と統合するかは後で）

### P5-5：勝ちパターン（履歴分析）の最小版

- P5-5a：Proposal Pack に「結果ラベル」（Won/Lost/Hot）とメモを付けられる
- P5-5b：Dashboardでフィルタ（Hotだけ、Wonだけなど）
- P5-5c：簡易集計（よく刺さるタグ/用途/価格帯）を表示

### P5-6：評価→改善ループ（最小）

- P5-6a：生成結果に対して「良い/微妙」だけ付けられる
- P5-6b：微妙理由（短文）を記録できる
- P5-6c：将来のプロンプト/データ改善の材料として参照できる形で保持
