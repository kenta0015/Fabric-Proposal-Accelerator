/**
 * P4-2 検証: コピー整形（copyFormats）の出力が期待どおりであること
 */
import type { FabricProposalOutput } from "../shared/schema";
import {
  formatCandidates,
  formatComparison,
  formatReasons,
  formatChat,
  formatEmail,
  formatProposalMemo,
  formatFullText,
} from "../client/src/lib/copyFormats";

function makeMinimalOutput(): FabricProposalOutput {
  const c = { supplier: "Supplier A", supplier_sku: "A-0001" };
  return {
    selected_candidates: [
      { candidate: c, set_role: "main", one_liner: "用途一致・要確認" },
      { candidate: { supplier: "Supplier B", supplier_sku: "B-0002" }, set_role: "value_or_leadtime", one_liner: "コスパ良い" },
      { candidate: { supplier: "Supplier C", supplier_sku: "C-0003" }, set_role: "differentiation", one_liner: "差別化あり" },
    ],
    comparison_table: [
      { candidate: c, use_match: "一致", differentiation: { tags: ["タグ1"], note: "補足" }, price_position: "中価格帯", cautions: "要確認" },
      { candidate: { supplier: "Supplier B", supplier_sku: "B-0002" }, use_match: "ほぼ一致", differentiation: { tags: [], note: "" }, price_position: "低価格帯", cautions: "-" },
      { candidate: { supplier: "Supplier C", supplier_sku: "C-0003" }, use_match: "要確認", differentiation: { tags: ["タグ2"], note: "差別化" }, price_position: "高価格帯", cautions: "サンプル確認" },
    ],
    proposal_reasons: [
      { candidate: c, use_match_line: "用途一致", differentiation_line: "差別化", price_and_caution_line: "価格・注意", needs_sample_check: ["風合い"] },
      { candidate: { supplier: "Supplier B", supplier_sku: "B-0002" }, use_match_line: "一致", differentiation_line: "なし", price_and_caution_line: "低価格" },
      { candidate: { supplier: "Supplier C", supplier_sku: "C-0003" }, use_match_line: "要確認", differentiation_line: "タグ2", price_and_caution_line: "高価格" },
    ],
    chat_proposal: { lines: ["候補3件です。", "サンプルでご確認ください。"] },
    proposal_email: {
      email_subject_candidates: ["【ご提案】生地候補"],
      email_body: "本文です。",
      email_next_actions: ["サンプル手配"],
    },
    proposal_memo: ["候補3件：A/A-0001、B/B-0002、C/C-0003", "・用途一致・要確認", "・価格帯・納期は要確認のうえ、サンプルでご検討ください。"],
  };
}

async function main() {
  const output = makeMinimalOutput();
  let ok = true;

  console.log("P4-2 検証: コピー整形（copyFormats）\n");

  const candidates = formatCandidates(output);
  if (!candidates.includes("[main]") || !candidates.includes("A-0001")) {
    console.error("FAIL: formatCandidates に [main] または A-0001 が含まれない");
    ok = false;
  } else {
    console.log("OK: formatCandidates");
  }

  const comparison = formatComparison(output);
  if (!comparison.includes("候補（Supplier/SKU）") || !comparison.includes("\t")) {
    console.error("FAIL: formatComparison にヘッダーまたはタブが含まれない");
    ok = false;
  } else {
    console.log("OK: formatComparison");
  }

  const reasons = formatReasons(output);
  if (!reasons.includes("■") || !reasons.includes("・ 用途:")) {
    console.error("FAIL: formatReasons に ■ または ・ 用途: が含まれない");
    ok = false;
  } else {
    console.log("OK: formatReasons");
  }

  const chat = formatChat(output);
  if (!chat.includes("候補3件です。") || !chat.includes("サンプルでご確認ください。")) {
    console.error("FAIL: formatChat にチャット行が含まれない");
    ok = false;
  } else {
    console.log("OK: formatChat");
  }

  const email = formatEmail(output);
  if (!email.includes("件名候補:") || !email.includes("本文:") || !email.includes("・")) {
    console.error("FAIL: formatEmail に件名/本文/箇条書きが含まれない");
    ok = false;
  } else {
    console.log("OK: formatEmail");
  }

  const memo = formatProposalMemo(output);
  if (!memo.includes("・") || memo.split("\n").length < 2) {
    console.error("FAIL: formatProposalMemo が箇条書き2行以上でない");
    ok = false;
  } else {
    console.log("OK: formatProposalMemo");
  }

  const full = formatFullText(output);
  const sections = ["【候補選定（3〜5件）】", "【比較表】", "【提案理由（候補別）】", "【チャット提案文】", "【提案メール】", "【提案メモ（添付用・箇条書き）】"];
  for (const s of sections) {
    if (!full.includes(s)) {
      console.error(`FAIL: formatFullText に「${s}」が含まれない`);
      ok = false;
    }
  }
  if (ok) {
    console.log("OK: formatFullText（全セクション含む）");
  }

  console.log("");
  if (ok) {
    console.log("P4-2 検証完了: コピー整形は期待どおりです。");
  } else {
    process.exit(1);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
