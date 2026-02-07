/**
 * P3-2: 「不明/要確認」の仕様明文化および編集可能の注記
 */

export function ProposalSpecNote() {
  return (
    <div className="rounded-lg border border-muted/50 bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
      <p className="mb-1">
        <span className="font-medium text-foreground/80">仕様：</span>
        記載のない情報は「不明」「要確認」として扱います。
      </p>
      <p>
        <span className="font-medium text-foreground/80">編集：</span>
        生成結果は編集して確定できます。営業で内容を確認のうえご利用ください。
      </p>
    </div>
  );
}
