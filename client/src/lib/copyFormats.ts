/**
 * P4-2: コピー用テキスト整形を一元化（改行・箇条書きの統一）
 * Generate / Pack Detail の両方で利用
 */
import type { FabricProposalOutput } from "@shared/schema";

const BULLET = "・";

/** 候補一覧（役割付き） */
export function formatCandidates(output: FabricProposalOutput): string {
  return (output.selected_candidates || [])
    .map(
      (c) =>
        `[${c.set_role}] ${c.candidate.supplier}/${c.candidate.supplier_sku}: ${c.one_liner}`,
    )
    .join("\n");
}

/** 比較表（タブ区切り風・1行1候補） */
export function formatComparison(output: FabricProposalOutput): string {
  const rows = output.comparison_table || [];
  const header =
    "候補（Supplier/SKU）\t用途一致\t差別化ポイント\t価格帯\t注意点";
  const body = rows
    .map((r) => {
      const tags = (r.differentiation?.tags || []).join(", ");
      const diff = r.differentiation?.note
        ? `${tags}（${r.differentiation.note}）`
        : tags;
      return `${r.candidate.supplier}/${r.candidate.supplier_sku}\t${r.use_match}\t${diff}\t${r.price_position}\t${r.cautions}`;
    })
    .join("\n");
  return [header, body].join("\n");
}

/** 提案理由（候補別・箇条書き統一） */
export function formatReasons(output: FabricProposalOutput): string {
  return (output.proposal_reasons || [])
    .map((r) => {
      const lines = [
        `■ ${r.candidate.supplier}/${r.candidate.supplier_sku}`,
        `${BULLET} 用途: ${r.use_match_line}`,
        `${BULLET} 差別化: ${r.differentiation_line}`,
        `${BULLET} 価格/注意: ${r.price_and_caution_line}`,
      ];
      if (r.needs_sample_check?.length) {
        lines.push(`${BULLET} 要サンプル確認: ${r.needs_sample_check.join("、")}`);
      }
      return lines.join("\n");
    })
    .join("\n\n");
}

/** チャット提案文（1行1メッセージ） */
export function formatChat(output: FabricProposalOutput): string {
  return (output.chat_proposal?.lines || []).join("\n");
}

/** 提案メール（件名・本文・次のアクション・箇条書き統一） */
export function formatEmail(output: FabricProposalOutput): string {
  const pe = output.proposal_email;
  if (!pe) return "";
  const lines: string[] = [];
  lines.push("件名候補:");
  for (const s of pe.email_subject_candidates || []) {
    lines.push(`${BULLET} ${s}`);
  }
  lines.push("");
  lines.push("本文:");
  lines.push(pe.email_body || "");
  if (pe.email_next_actions?.length) {
    lines.push("");
    lines.push("次のアクション:");
    for (const a of pe.email_next_actions) {
      lines.push(`${BULLET} ${a}`);
    }
  }
  return lines.join("\n");
}

/** 提案メモ（添付用・箇条書き） */
export function formatProposalMemo(output: FabricProposalOutput): string {
  const lines = output.proposal_memo || [];
  return lines.map((l) => (l.startsWith(BULLET) ? l : `${BULLET} ${l}`)).join("\n");
}

/**
 * 全文（サーバー renderOutput と同じ構成で結合）
 * Pack Detail の「全文コピー」で renderedTextFinal が無い場合のフォールバックにも使用
 */
export function formatFullText(output: FabricProposalOutput): string {
  const sections: string[] = [];

  sections.push("【候補選定（3〜5件）】");
  const candidates = output.selected_candidates || [];
  const roleLabels: Record<string, string> = {
    main: "①メイン",
    value_or_leadtime: "②コスパ/納期",
    differentiation: "③差別化",
    safe: "④安全牌",
    decider: "⑤決め手",
  };
  for (const sc of candidates) {
    const role = roleLabels[sc.set_role] || sc.set_role;
    sections.push(
      `${sc.candidate.supplier}/${sc.candidate.supplier_sku}（${role}）: ${sc.one_liner}`,
    );
  }
  sections.push("");

  sections.push("【比較表】");
  sections.push("候補（Supplier/SKU） | 用途一致 | 差別化ポイント | 価格帯 | 注意点");
  sections.push("---|---|---|---|---");
  const comparisonTable = output.comparison_table || [];
  for (const row of comparisonTable) {
    const tags = (row.differentiation?.tags || []).join(", ");
    const diff = row.differentiation?.note
      ? `${tags}（${row.differentiation.note}）`
      : tags;
    sections.push(
      `${row.candidate.supplier}/${row.candidate.supplier_sku} | ${row.use_match} | ${diff} | ${row.price_position} | ${row.cautions}`,
    );
  }
  sections.push("");

  sections.push("【提案理由（候補別）】");
  for (const pr of output.proposal_reasons || []) {
    sections.push(`■ ${pr.candidate.supplier}/${pr.candidate.supplier_sku}`);
    sections.push(`  用途: ${pr.use_match_line}`);
    sections.push(`  差別化: ${pr.differentiation_line}`);
    sections.push(`  価格/注意: ${pr.price_and_caution_line}`);
    if (pr.needs_sample_check?.length) {
      sections.push(`  要サンプル確認: ${pr.needs_sample_check.join(", ")}`);
    }
  }
  sections.push("");

  sections.push("【チャット提案文】");
  sections.push(formatChat(output));
  sections.push("");

  sections.push("【提案メール】");
  sections.push(formatEmail(output));
  sections.push("");

  sections.push("【提案メモ（添付用・箇条書き）】");
  sections.push(formatProposalMemo(output));

  return sections.join("\n");
}
