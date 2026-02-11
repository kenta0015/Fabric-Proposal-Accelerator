import OpenAI from "openai";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  FabricProposalInputSchema,
  FabricProposalOutputSchema,
  type FabricProposalInput,
  type FabricProposalOutput,
  type GenerateResponse,
} from "@shared/schema";
import { fromError } from "zod-validation-error";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

const PRIMARY_MODEL = "gpt-4o-mini";
const FALLBACK_MODEL = "gpt-4o";
const CACHE_TTL_MS = 60 * 60 * 1000;

interface CacheEntry {
  response: GenerateResponse;
  timestamp: number;
}

const cache = new Map<string, CacheEntry>();

const systemPrompt = fs.readFileSync(
  path.join(process.cwd(), "server/prompts/systemPrompt.txt"),
  "utf-8",
);

const developerPrompt = fs.readFileSync(
  path.join(process.cwd(), "server/prompts/developerPrompt.txt"),
  "utf-8",
);

const FORBIDDEN_COMPANY_PATTERNS = [
  /\bInc\.?\b/i,
  /\bLtd\.?\b/i,
  /\b株式会社\b/,
  /\bCompany\b/i,
  /\bCo\.\b/i,
  /\bGmbH\b/i,
  /\bCorp\.?\b/i,
  /\bLLC\b/i,
];

// These are only used as "suspicious claims" guards.
// If they appear in output but not in input JSON, we treat as likely hallucination.
const SUSPICIOUS_TERM_PATTERNS: RegExp[] = [
  /\bgots\b/i,
  /\boeko(?:-|\s)?tex\b/i,
  /\bcertified\b/i,
  /\borganic\b/i,
  /\bluxury\b/i,
  /\bpremium\b/i,
  /\bsoft\s*touch\b/i,
  /\bsoft\b/i,
  /\bhigh\s*stretch\b/i,
  /\bstretch\b/i,
  /\bdurable\b/i,
  /\beco(?:-|\s)?friendly\b/i,
  /\bsustainable\b/i,
  /\blimited\s*stock\b/i,
  /\bstable\s*supply\b/i,
];

const JAPANESE_CHAR_REGEX = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff]/;
const ASCII_LETTER_REGEX = /[A-Za-z]/;
const ASCII_PRINTABLE_REGEX = /[\x20-\x7E]/;

function isTruthyFlag(value: unknown): boolean {
  if (value === true) return true;
  if (typeof value === "number") return value === 1;
  if (typeof value === "string") {
    const v = value.trim().toLowerCase();
    return v === "1" || v === "true" || v === "yes" || v === "y";
  }
  return false;
}

function getBypassCacheFlag(rawInput: unknown): boolean {
  if (!rawInput || typeof rawInput !== "object") return false;
  const obj = rawInput as Record<string, unknown>;
  return (
    isTruthyFlag(obj.bypass_cache) ||
    isTruthyFlag(obj.bypassCache) ||
    isTruthyFlag(obj.no_cache) ||
    isTruthyFlag(obj.noCache) ||
    isTruthyFlag(obj.regenerate) ||
    isTruthyFlag(obj.force_regenerate) ||
    isTruthyFlag(obj.forceRegenerate)
  );
}

function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

function createPromptFingerprint(): string {
  const blob = [
    "systemPrompt:",
    systemPrompt,
    "\n---\n",
    "developerPrompt:",
    developerPrompt,
    "\n---\n",
    `PRIMARY_MODEL:${PRIMARY_MODEL}`,
    `FALLBACK_MODEL:${FALLBACK_MODEL}`,
  ].join("\n");
  return sha256Hex(blob);
}

function normalizeInput(input: FabricProposalInput): string {
  const promptFingerprint = createPromptFingerprint();

  const normalized = {
    prompt_fingerprint: promptFingerprint,
    customer_request: {
      ...input.customer_request,
      brand_image: input.customer_request.brand_image?.trim().toLowerCase(),
      item_use: input.customer_request.item_use?.trim().toLowerCase(),
      budget_range: input.customer_request.budget_range?.trim().toLowerCase(),
      priorities: [...input.customer_request.priorities]
        .sort()
        .map((p) => p.trim().toLowerCase()),
      ng_conditions: [...input.customer_request.ng_conditions]
        .sort()
        .map((c) => c.trim().toLowerCase()),
      lead_time_need: input.customer_request.lead_time_need
        ?.trim()
        .toLowerCase(),
    },
    // We only include stable refs here to keep the cache key compact while still
    // invalidating when candidate set changes. Prompt fingerprint ensures prompt changes
    // also invalidate cache.
    search_results: input.search_results
      .map((sr) => ({
        supplier: sr.supplier,
        supplier_sku: sr.supplier_sku,
      }))
      .sort((a, b) =>
        `${a.supplier}-${a.supplier_sku}`.localeCompare(
          `${b.supplier}-${b.supplier_sku}`,
        ),
      ),
  };

  return JSON.stringify(normalized);
}

function createCacheKey(input: FabricProposalInput): string {
  const normalized = normalizeInput(input);
  return sha256Hex(normalized);
}

function getCachedResponse(key: string): GenerateResponse | null {
  const entry = cache.get(key);
  if (!entry) return null;

  if (Date.now() - entry.timestamp > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }

  return { ...entry.response, cached: true };
}

function setCacheEntry(key: string, response: GenerateResponse): void {
  cache.set(key, {
    response,
    timestamp: Date.now(),
  });
}

function validateCandidateReferences(
  output: FabricProposalOutput,
  input: FabricProposalInput,
): string[] {
  const errors: string[] = [];

  if (!output || typeof output !== "object") {
    errors.push("Output is not a valid object");
    return errors;
  }

  const validRefs = new Set(
    input.search_results.map((sr) => `${sr.supplier}|${sr.supplier_sku}`),
  );

  const checkRef = (
    candidate: { supplier: string; supplier_sku: string } | undefined,
    context: string,
  ) => {
    if (!candidate || typeof candidate !== "object") {
      errors.push(`${context}: missing or invalid candidate object`);
      return;
    }
    const key = `${candidate.supplier}|${candidate.supplier_sku}`;
    if (!validRefs.has(key)) {
      errors.push(
        `${context}: ${candidate.supplier}/${candidate.supplier_sku} not found in input search_results`,
      );
    }
  };

  if (Array.isArray(output.selected_candidates)) {
    for (const sc of output.selected_candidates) {
      checkRef(sc?.candidate, "selected_candidates");
    }
  } else {
    errors.push("selected_candidates is not an array");
  }

  if (Array.isArray(output.comparison_table)) {
    for (const row of output.comparison_table) {
      checkRef(row?.candidate, "comparison_table");
    }
  } else {
    errors.push("comparison_table is not an array");
  }

  if (Array.isArray(output.proposal_reasons)) {
    for (const pr of output.proposal_reasons) {
      checkRef(pr?.candidate, "proposal_reasons");
    }
  } else {
    errors.push("proposal_reasons is not an array");
  }

  if (output.dropped_candidates) {
    if (Array.isArray(output.dropped_candidates)) {
      for (const dc of output.dropped_candidates) {
        checkRef(dc?.candidate, "dropped_candidates");
      }
    } else {
      errors.push("dropped_candidates is not an array");
    }
  }

  return errors;
}

function checkForbiddenCompanyPatterns(output: FabricProposalOutput): string[] {
  const errors: string[] = [];
  const outputStr = JSON.stringify(output);

  for (const pattern of FORBIDDEN_COMPANY_PATTERNS) {
    if (pattern.test(outputStr)) {
      errors.push(
        `Output contains forbidden company name pattern: ${pattern.source}`,
      );
    }
  }

  return errors;
}

function validateLengths(output: FabricProposalOutput): string[] {
  const errors: string[] = [];

  if (!output || typeof output !== "object") {
    errors.push("Output is not a valid object");
    return errors;
  }

  if (!Array.isArray(output.selected_candidates)) {
    errors.push("selected_candidates is missing or not an array");
    return errors;
  }

  if (
    output.selected_candidates.length < 3 ||
    output.selected_candidates.length > 5
  ) {
    errors.push(
      `selected_candidates length must be 3-5, got ${output.selected_candidates.length}`,
    );
  }

  if (Array.isArray(output.comparison_table)) {
    if (output.comparison_table.length !== output.selected_candidates.length) {
      errors.push(
        `comparison_table length (${output.comparison_table.length}) must match selected_candidates length (${output.selected_candidates.length})`,
      );
    }
  }

  if (Array.isArray(output.proposal_reasons)) {
    if (output.proposal_reasons.length !== output.selected_candidates.length) {
      errors.push(
        `proposal_reasons length (${output.proposal_reasons.length}) must match selected_candidates length (${output.selected_candidates.length})`,
      );
    }
  }

  if (output.chat_proposal && Array.isArray(output.chat_proposal.lines)) {
    if (
      output.chat_proposal.lines.length < 5 ||
      output.chat_proposal.lines.length > 8
    ) {
      errors.push(
        `chat_proposal.lines length must be 5-8, got ${output.chat_proposal.lines.length}`,
      );
    }
  }

  return errors;
}

function hasJapaneseChars(text: string): boolean {
  return JAPANESE_CHAR_REGEX.test(text);
}

function isDashOrEmpty(text: string): boolean {
  const t = text.trim();
  return t === "" || t === "-";
}

function validateJapaneseFields(output: FabricProposalOutput): string[] {
  const errors: string[] = [];

  if (!output || typeof output !== "object") {
    errors.push("Output is not a valid object");
    return errors;
  }

  const isAllowedEnglishChatLine = (value: string) => {
    const v = value.trim();
    return /^picked\s+\d/i.test(v) || /^picked\s+\d+\s*[-–]\s*\d+/i.test(v);
  };

  const requireJapanese = (value: unknown, pathLabel: string) => {
    if (typeof value !== "string") {
      errors.push(`${pathLabel}: must be a string`);
      return;
    }
    if (isDashOrEmpty(value)) return;

    if (
      pathLabel.startsWith("chat_proposal.lines[") &&
      isAllowedEnglishChatLine(value)
    ) {
      return;
    }

    // Require at least one Japanese character for user-facing fields.
    if (!hasJapaneseChars(value)) {
      errors.push(
        `${pathLabel}: must be Japanese (missing Japanese characters)`,
      );
    }
  };

  if (Array.isArray(output.selected_candidates)) {
    output.selected_candidates.forEach((sc, i) => {
      requireJapanese(sc?.one_liner, `selected_candidates[${i}].one_liner`);
    });
  }

  if (Array.isArray(output.comparison_table)) {
    output.comparison_table.forEach((row, i) => {
      requireJapanese(row?.use_match, `comparison_table[${i}].use_match`);
      requireJapanese(
        row?.differentiation?.note,
        `comparison_table[${i}].differentiation.note`,
      );
      requireJapanese(
        row?.price_position,
        `comparison_table[${i}].price_position`,
      );
      requireJapanese(row?.cautions, `comparison_table[${i}].cautions`);
    });
  }

  if (Array.isArray(output.proposal_reasons)) {
    output.proposal_reasons.forEach((pr, i) => {
      requireJapanese(
        pr?.use_match_line,
        `proposal_reasons[${i}].use_match_line`,
      );
      requireJapanese(
        pr?.differentiation_line,
        `proposal_reasons[${i}].differentiation_line`,
      );
      requireJapanese(
        pr?.price_and_caution_line,
        `proposal_reasons[${i}].price_and_caution_line`,
      );
      if (Array.isArray(pr?.needs_sample_check)) {
        pr.needs_sample_check.forEach((item, j) => {
          requireJapanese(
            item,
            `proposal_reasons[${i}].needs_sample_check[${j}]`,
          );
        });
      }
    });
  }

  if (output.chat_proposal && Array.isArray(output.chat_proposal.lines)) {
    output.chat_proposal.lines.forEach((line, i) => {
      requireJapanese(line, `chat_proposal.lines[${i}]`);
    });
  }

  if (output.proposal_email) {
    const pe = output.proposal_email;
    if (Array.isArray(pe.email_subject_candidates)) {
      pe.email_subject_candidates.forEach((s, i) => {
        requireJapanese(s, `proposal_email.email_subject_candidates[${i}]`);
      });
    } else {
      errors.push("proposal_email.email_subject_candidates is not an array");
    }

    requireJapanese(pe.email_body, "proposal_email.email_body");

    if (Array.isArray(pe.email_next_actions)) {
      pe.email_next_actions.forEach((a, i) => {
        requireJapanese(a, `proposal_email.email_next_actions[${i}]`);
      });
    } else {
      errors.push("proposal_email.email_next_actions is not an array");
    }
  } else {
    errors.push("proposal_email is missing");
  }

  if (Array.isArray(output.proposal_memo)) {
    output.proposal_memo.forEach((line, i) => {
      requireJapanese(line, `proposal_memo[${i}]`);
    });
  }

  return errors;
}

function checkSuspiciousTerms(
  output: FabricProposalOutput,
  input: FabricProposalInput,
): string[] {
  const errors: string[] = [];
  const outputLower = JSON.stringify(output).toLowerCase();
  const inputLower = JSON.stringify(input).toLowerCase();

  for (const pattern of SUSPICIOUS_TERM_PATTERNS) {
    if (pattern.test(outputLower) && !pattern.test(inputLower)) {
      errors.push(
        `Output contains suspicious term not present in input: ${pattern.source}`,
      );
    }
  }

  return errors;
}

function extractAsciiWords(text: string): string[] {
  const m = text.toLowerCase().match(/[a-z]{3,}/g);
  if (!m) return [];
  return Array.from(new Set(m));
}

function collectAllStringValues(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectAllStringValues(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const v of Object.values(value as Record<string, unknown>)) {
      collectAllStringValues(v, out);
    }
  }
}

// Hard guard: any English word used in output values must appear in the input JSON text.
// This catches "inputにない語" for typical hallucinated English phrases.
// Note: JSON keys are ignored; we only scan string VALUES.
function validateEnglishWordsAreFromInput(
  output: FabricProposalOutput,
  input: FabricProposalInput,
): string[] {
  const errors: string[] = [];

  const inputLower = JSON.stringify(input).toLowerCase();
  const inputWordSet = new Set(extractAsciiWords(inputLower));

  const allowedExtraWords = new Set<string>([
    // Instructional / structural words that may appear (especially in chat line 1).
    "picked",
    "candidates",
    // Allow common units if present in UI texts; still safe (not factual claims).
    "sku",
    "supplier",

    // Schema enum values may appear as raw values (set_role) and are not user-facing claims.
    "main",
    "value",
    "leadtime",
    "differentiation",
    "safe",
    "decider",
  ]);
  
  console.log("ALLOWED_WORDS_MARKER_20260122", allowedExtraWords.has("main"));
  
  const values: string[] = [];
  collectAllStringValues(output, values);

  for (const s of values) {
    const trimmed = s.trim();
    if (!trimmed) continue;

    // Ignore Supplier A / A-0001
    if (/^Supplier\s+[A-Z]$/i.test(trimmed)) continue;
    if (/^[A-Z]-\d{4}$/i.test(trimmed)) continue;

    const words = extractAsciiWords(trimmed);
    for (const w of words) {
      if (allowedExtraWords.has(w)) continue;
      if (inputWordSet.has(w)) continue;

      errors.push(
        `Output contains English word not present in input: '${w}' (value: '${trimmed.substring(
          0,
          80,
        )}')`,
      );
    }
  }

  return errors;
}

function mapPriceRangeToJapanese(priceRange: string | undefined): string {
  const raw = (priceRange || "").trim();
  const lower = raw.toLowerCase();

  if (!raw) return "要確認";

  if (lower === "low") return "低価格帯";
  if (lower === "mid") return "中価格帯";
  if (lower === "high") return "高価格帯";

  if (
    lower.includes("low") &&
    lower.includes("mid") &&
    !lower.includes("high")
  ) {
    return "低〜中価格帯";
  }
  if (
    lower.includes("mid") &&
    lower.includes("high") &&
    !lower.includes("low")
  ) {
    return "中〜高価格帯";
  }

  if (hasJapaneseChars(raw)) return raw.substring(0, 30);

  return "要確認";
}

// NG2 helpers: ban Latin letters/digits in Japanese fields (covers halfwidth/fullwidth).
// - Detects:
//   - ASCII printable (space..tilde)
//   - Fullwidth ASCII variants (FF01..FF5E, plus ideographic space U+3000)
//   - Latin-1 supplement letters (for accented cases)
// - Intentionally does NOT block: Japanese punctuation, Kana/Kanji, Japanese fullwidth punctuation, "／", "％", "－", etc.
const LATIN_OR_DIGIT_REGEX =
  /[A-Za-z0-9\uFF10-\uFF19\uFF21-\uFF3A\uFF41-\uFF5A\u00C0-\u00FF]/;

function containsLatinOrDigit(text: string): boolean {
  return LATIN_OR_DIGIT_REGEX.test(text);
}

function toFullWidthAscii(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const code = ch.charCodeAt(0);

    if (ch === "\n" || ch === "\r") {
      out += ch;
      continue;
    }

    if (ch === "\t") {
      out += "\u3000";
      continue;
    }

    if (code === 0x20) {
      out += "\u3000";
      continue;
    }

    if (code >= 0x21 && code <= 0x7e) {
      out += String.fromCharCode(code + 0xfee0);
      continue;
    }

    out += ch;
  }
  return out;
}

function containsAsciiPrintable(text: string): boolean {
  // Excludes newlines; we only ban visible ASCII (space..tilde).
  return ASCII_PRINTABLE_REGEX.test(text);
}

function stripLatinAndDigits(text: string): string {
  // Remove both halfwidth and fullwidth Latin letters/digits; keep punctuation/spaces.
  // NOTE: We intentionally do NOT make LATIN_OR_DIGIT_REGEX global because RegExp.test() with /g
  // is stateful via lastIndex and can produce inconsistent results across calls.
  const globalRe = new RegExp(LATIN_OR_DIGIT_REGEX.source, "g");
  return text.replace(globalRe, "");
}

function ensureJapaneseWithMax(value: string, maxLen: number): string {
  const trimmed = value.trim();

  if (trimmed === "") return value;
  if (trimmed === "-") return "－";

  let v = value;
  if (!hasJapaneseChars(v)) {
    const prefix = "要確認：";
    const remaining = Math.max(maxLen - prefix.length, 0);
    v = prefix + v.substring(0, remaining);
  }

  if (v.length > maxLen) v = v.substring(0, maxLen);
  return v;
}

function sanitizeJapaneseField(value: string, maxLen: number): string {
  // 1) Ensure at least some Japanese exists (otherwise prefix)
  let v = ensureJapaneseWithMax(value, maxLen);

  // 2) Eliminate ASCII (space..tilde) deterministically (convert to fullwidth)
  v = toFullWidthAscii(v);

  // 3) Eliminate Latin letters/digits even if fullwidth (remove)
  if (containsLatinOrDigit(v)) {
    v = stripLatinAndDigits(v);
  }

  // 4) Re-ensure Japanese presence after stripping (in case it removed everything meaningful)
  v = ensureJapaneseWithMax(v, maxLen);

  // 5) Final clamp
  if (v.length > maxLen) v = v.substring(0, maxLen);

  return v;
}

function sanitizeOutputForNg2(
  output: FabricProposalOutput,
): FabricProposalOutput {
  return {
    ...output,
    selected_candidates: (output.selected_candidates || []).map((sc) => ({
      ...sc,
      one_liner: sanitizeJapaneseField(sc.one_liner, 80),
    })),
    comparison_table: (output.comparison_table || []).map((row) => ({
      ...row,
      use_match: sanitizeJapaneseField(row.use_match, 50),
      differentiation: {
        ...row.differentiation,
        note: sanitizeJapaneseField(row.differentiation.note, 60),
      },
      price_position: sanitizeJapaneseField(row.price_position, 30),
      cautions: sanitizeJapaneseField(row.cautions, 60),
    })),
    proposal_reasons: (output.proposal_reasons || []).map((pr) => ({
      ...pr,
      use_match_line: sanitizeJapaneseField(pr.use_match_line, 90),
      differentiation_line: sanitizeJapaneseField(pr.differentiation_line, 90),
      price_and_caution_line: sanitizeJapaneseField(
        pr.price_and_caution_line,
        90,
      ),
      needs_sample_check: pr.needs_sample_check
        ? pr.needs_sample_check.map((s) => sanitizeJapaneseField(s, 30))
        : pr.needs_sample_check,
    })),
    chat_proposal: {
      lines: (output.chat_proposal?.lines || []).map((s) =>
        sanitizeJapaneseField(s, 90),
      ),
    },
    proposal_email: {
      ...output.proposal_email,
      email_subject_candidates: (
        output.proposal_email?.email_subject_candidates || []
      ).map((s) => sanitizeJapaneseField(s, 100)),
      email_body: sanitizeJapaneseField(
        output.proposal_email?.email_body || "要確認",
        500,
      ),
      email_next_actions: Array.isArray(output.proposal_email?.email_next_actions)
        ? output.proposal_email.email_next_actions.map((s) =>
            sanitizeJapaneseField(s, 80),
          )
        : output.proposal_email?.email_next_actions,
    },
    dropped_candidates: output.dropped_candidates
      ? output.dropped_candidates.map((dc) => ({
          ...dc,
          drop_reason: sanitizeJapaneseField(dc.drop_reason, 90),
        }))
      : output.dropped_candidates,
    proposal_memo: Array.isArray(output.proposal_memo)
      ? output.proposal_memo.map((s) => sanitizeJapaneseField(s, 100))
      : output.proposal_memo,
  };
}

function validateNoAsciiInJapaneseFields(output: FabricProposalOutput): string[] {
  const errors: string[] = [];

  const check = (value: unknown, pathLabel: string) => {
    if (typeof value !== "string") return;
    if (value.trim() === "") return;
    if (containsAsciiPrintable(value)) {
      errors.push(`${pathLabel}: contains ASCII printable characters`);
      return;
    }
    if (containsLatinOrDigit(value)) {
      errors.push(`${pathLabel}: contains Latin letters or digits`);
      return;
    }
  };

  output.selected_candidates?.forEach((sc, i) => {
    check(sc.one_liner, `selected_candidates[${i}].one_liner`);
  });

  output.comparison_table?.forEach((row, i) => {
    check(row.use_match, `comparison_table[${i}].use_match`);
    check(
      row.differentiation?.note,
      `comparison_table[${i}].differentiation.note`,
    );
    check(row.price_position, `comparison_table[${i}].price_position`);
    check(row.cautions, `comparison_table[${i}].cautions`);
  });

  output.proposal_reasons?.forEach((pr, i) => {
    check(pr.use_match_line, `proposal_reasons[${i}].use_match_line`);
    check(
      pr.differentiation_line,
      `proposal_reasons[${i}].differentiation_line`,
    );
    check(
      pr.price_and_caution_line,
      `proposal_reasons[${i}].price_and_caution_line`,
    );
    pr.needs_sample_check?.forEach((item, j) => {
      check(item, `proposal_reasons[${i}].needs_sample_check[${j}]`);
    });
  });

  output.chat_proposal?.lines?.forEach((line, i) => {
    check(line, `chat_proposal.lines[${i}]`);
  });

  output.proposal_email?.email_subject_candidates?.forEach((s, i) => {
    check(s, `proposal_email.email_subject_candidates[${i}]`);
  });

  check(output.proposal_email?.email_body, "proposal_email.email_body");

  output.proposal_email?.email_next_actions?.forEach((a, i) => {
    check(a, `proposal_email.email_next_actions[${i}]`);
  });

  output.dropped_candidates?.forEach((dc, i) => {
    check(dc.drop_reason, `dropped_candidates[${i}].drop_reason`);
  });

  output.proposal_memo?.forEach((line, i) => {
    check(line, `proposal_memo[${i}]`);
  });

  return errors;
}

function sanitizeRenderedTextForNg2(renderedText: string): string {
  // Rendered text includes Supplier/SKU and English headers ("Supplier/SKU") by design.
  // We only enforce NG2 on structured output fields; still, we convert ASCII to fullwidth
  // to avoid leaking ASCII in the UI text rendering.
  return toFullWidthAscii(renderedText);
}

/** P4-1: 提案メモが無い・短い場合に比較表・理由から箇条書きを生成する */
function deriveProposalMemo(output: FabricProposalOutput): string[] {
  const lines: string[] = [];
  const candidates = output.selected_candidates || [];
  const candidateList = candidates
    .map((c) => `${c.candidate.supplier}/${c.candidate.supplier_sku}`)
    .join("、");
  lines.push(`候補${candidates.length}件：${candidateList}`);
  for (const sc of candidates) {
    const one = (sc.one_liner || "").trim();
    lines.push(one ? `・${one}` : `・${sc.candidate.supplier}/${sc.candidate.supplier_sku}（要確認）`);
  }
  lines.push("価格帯・納期は要確認のうえ、サンプルでご検討ください。");
  return lines.slice(0, 10).map((s) => s.substring(0, 100));
}

function renderOutput(output: FabricProposalOutput): string {
  const lines: string[] = [];

  lines.push("【候補選定（3〜5件）】");
  const candidates = output.selected_candidates || [];
  for (const sc of candidates) {
    const roleLabel =
      {
        main: "①メイン",
        value_or_leadtime: "②コスパ/納期",
        differentiation: "③差別化",
        safe: "④安全牌",
        decider: "⑤決め手",
      }[sc.set_role] || sc.set_role;
    lines.push(
      `${sc.candidate.supplier}/${sc.candidate.supplier_sku}（${roleLabel}）: ${sc.one_liner}`,
    );
  }
  lines.push("");

  lines.push("【比較表】");
  lines.push("候補（Supplier/SKU） | 用途一致 | 差別化ポイント | 価格帯 | 注意点");
  lines.push("---|---|---|---|---");
  const comparisonTable = output.comparison_table || [];
  for (const row of comparisonTable) {
    const tags = row.differentiation.tags.join(", ");
    const diff = row.differentiation.note
      ? `${tags}（${row.differentiation.note}）`
      : tags;
    lines.push(
      `${row.candidate.supplier}/${row.candidate.supplier_sku} | ${row.use_match} | ${diff} | ${row.price_position} | ${row.cautions}`,
    );
  }
  lines.push("");

  lines.push("【提案理由（候補別）】");
  const proposalReasons = output.proposal_reasons || [];
  for (const pr of proposalReasons) {
    lines.push(`■ ${pr.candidate.supplier}/${pr.candidate.supplier_sku}`);
    lines.push(`  用途: ${pr.use_match_line}`);
    lines.push(`  差別化: ${pr.differentiation_line}`);
    lines.push(`  価格/注意: ${pr.price_and_caution_line}`);
    if (pr.needs_sample_check && pr.needs_sample_check.length > 0) {
      lines.push(`  要サンプル確認: ${pr.needs_sample_check.join(", ")}`);
    }
  }
  lines.push("");

  lines.push("【チャット提案文】");
  const chatLines = output.chat_proposal?.lines || [];
  for (const line of chatLines) {
    lines.push(line);
  }
  lines.push("");

  lines.push("【提案メール】");
  if (output.proposal_email) {
    lines.push("件名候補:");
    for (const subject of output.proposal_email.email_subject_candidates || []) {
      lines.push(`  - ${subject}`);
    }
    lines.push("");
    lines.push("本文:");
    lines.push(output.proposal_email.email_body || "");
    lines.push("");
    if (
      output.proposal_email.email_next_actions &&
      output.proposal_email.email_next_actions.length > 0
    ) {
      lines.push("次のアクション:");
      for (const action of output.proposal_email.email_next_actions) {
        lines.push(`  - ${action}`);
      }
    }
  }
  lines.push("");

  const proposalMemo =
    output.proposal_memo && output.proposal_memo.length >= 3
      ? output.proposal_memo
      : deriveProposalMemo(output);
  lines.push("【提案メモ（添付用・箇条書き）】");
  for (const line of proposalMemo) {
    lines.push(line.startsWith("・") ? line : `・${line}`);
  }
  lines.push("");

  if (output.dropped_candidates && output.dropped_candidates.length > 0) {
    lines.push("【落とした候補（任意・最大3件）】");
    for (const dc of output.dropped_candidates) {
      lines.push(
        `${dc.candidate.supplier}/${dc.candidate.supplier_sku}: ${dc.drop_reason}`,
      );
    }
  }

  return lines.join("\n");
}

function generateFallbackOutput(input: FabricProposalInput): FabricProposalOutput {
  const searchResults = input.search_results.slice(0, 5);
  const candidateCount = Math.min(Math.max(searchResults.length, 3), 5);
  const selectedResults = searchResults.slice(0, candidateCount);

  const setRoles: Array<
    "main" | "value_or_leadtime" | "differentiation" | "safe" | "decider"
  > = ["main", "value_or_leadtime", "differentiation", "safe", "decider"];

  const selected_candidates = selectedResults.map((sr, i) => ({
    candidate: { supplier: sr.supplier, supplier_sku: sr.supplier_sku },
    set_role: setRoles[i] || "safe",
    one_liner: `用途: ${sr.use_case}／素材: ${sr.composition}（要確認）`.substring(
      0,
      80,
    ),
  }));

  const getNote = (sr: unknown): string => {
    const r = sr as any;
    const note = (r?.tag_note ?? r?.tagNote ?? r?.notes ?? "").toString();
    return note || "要確認";
  };

  const comparison_table = selectedResults.map((sr) => {
    const tags = (sr.tags || []).slice(0, 5);
    const tagNote = getNote(sr);
    
    // P1-5a: Empty tags handling
    let note: string;
    if (tags.length === 0) {
      note = "タグなし（要追記）";
    } else if (tags.length <= 2) {
      // P1-5b: Few tags - supplement with other info
      const supplement = tagNote || sr.notes || "要確認";
      note = supplement.substring(0, 60);
    } else {
      // Normal case: use tag_note
      note = tagNote.substring(0, 60);
    }
    
    return {
      candidate: { supplier: sr.supplier, supplier_sku: sr.supplier_sku },
      use_match: `${sr.use_case}（要確認）`.substring(0, 50),
      differentiation: {
        // P1-4a: Tags first, then one-line note as supplement
        tags: tags,
        note: note,
      },
      price_position: mapPriceRangeToJapanese(sr.price_range),
      cautions: "要サンプル確認",
    };
  });

  const proposal_reasons = selectedResults.map((sr) => ({
    candidate: { supplier: sr.supplier, supplier_sku: sr.supplier_sku },
    use_match_line: `用途は「${sr.use_case}」表記のため、依頼用途との一致は要確認。`.substring(
      0,
      90,
    ),
    differentiation_line: (() => {
      const tags = (sr.tags || []).slice(0, 5);
      if (tags.length === 0) {
        return "差別化: タグなし（要追記）".substring(0, 90); // P1-5a
      } else if (tags.length <= 2) {
        // P1-5b: Few tags - supplement with other info
        const tagStr = tags.join("、");
        const supplement = getNote(sr) || sr.notes || "要確認";
        return `差別化: ${tagStr}（${supplement.substring(0, 30)}）`.substring(0, 90);
      } else {
        return `差別化はタグ/補足（${tags.join("、")}）を根拠に要確認。`.substring(0, 90);
      }
    })(),
    price_and_caution_line: `価格帯: ${mapPriceRangeToJapanese(
      sr.price_range,
    )}／納期: ${sr.lead_time_range}（要確認）`.substring(0, 90),
    needs_sample_check: ["風合い", "透け感"].slice(0, 3),
  }));

  const candidateList = selectedResults
    .map((sr) => `${sr.supplier}/${sr.supplier_sku}`)
    .join("、");

  const chat_proposal = {
    lines: [
      `${candidateCount}件の候補をピックしました（用途一致/差別化/価格帯の3軸で整理）。`,
      `候補: ${candidateList}`.substring(0, 90),
      `用途: ${input.customer_request.item_use}（一致度は要確認含む）`.substring(
        0,
        90,
      ),
      `差別化: 優先条件（${input.customer_request.priorities.join(
        "、",
      )}）に近いものを優先（要確認）`.substring(0, 90),
      `価格帯: ${input.customer_request.budget_range}を基準にレンジで選定（要確認）`.substring(
        0,
        90,
      ),
      "次アクション: まず3件サンプル手配→透け感/風合い/注意点を確認で進めてOKですか？",
    ].slice(0, 8),
  };

  const proposal_email = {
    email_subject_candidates: [
      `【ご提案】${input.customer_request.item_use}向け生地候補のご案内`,
      `${input.customer_request.item_use}向け 生地候補のご提案`,
    ].slice(0, 2),
    email_body: `お世話になっております。
ご依頼の「${input.customer_request.item_use}」向けに、候補を${candidateCount}件ピックいたしました（価格/納期/風合いは要確認）。

【候補（Supplier/SKU）】
${selectedResults.map((sr) => `・${sr.supplier}/${sr.supplier_sku}`).join("\n")}

可能であれば、まずサンプルで最終確認（透け感/風合い/注意点）をお願いできますでしょうか。`,
    email_next_actions: ["サンプル手配のご検討", "ご予算・納期のすり合わせ"].slice(
      0,
      3,
    ),
  };

  const proposal_memo: string[] = [
    `候補${candidateCount}件：${candidateList}`,
    ...selectedResults.map(
      (sr) =>
        `・${sr.supplier}/${sr.supplier_sku}：用途${sr.use_case}／${mapPriceRangeToJapanese(sr.price_range)}（要確認）`,
    ),
    "価格帯・納期は要確認のうえ、サンプルでご検討ください。",
  ].slice(0, 10);

  return {
    selected_candidates,
    comparison_table,
    proposal_reasons,
    chat_proposal,
    proposal_email,
    dropped_candidates: [],
    proposal_memo,
  };
}

async function callLLM(
  input: FabricProposalInput,
  model: string,
  repairErrors?: string[],
): Promise<FabricProposalOutput> {
  const inputJsonStr = JSON.stringify(input, null, 2);

  let userMessage = `Use ONLY the following JSON as ground truth. Do not add any facts. Return ONLY valid JSON matching the exact output structure. Input JSON:\n${inputJsonStr}`;

  if (repairErrors && repairErrors.length > 0) {
    userMessage = `Your previous response had validation errors:\n${repairErrors.join(
      "\n",
    )}\n\nFix ALL errors. Return ONLY valid JSON that matches the exact output structure. Use ONLY facts present in the input JSON. All user-facing text must be Japanese.\n\nInput JSON:\n${inputJsonStr}`;
  }

  const response = await openai.chat.completions.create({
    model,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: developerPrompt },
      { role: "user", content: userMessage },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 4096,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("No response content from LLM");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    console.error("LLM returned invalid JSON:", content.substring(0, 500));
    throw new Error("LLM returned invalid JSON");
  }

  console.log(
    "LLM raw response structure:",
    JSON.stringify(parsed, null, 2).substring(0, 1000),
  );
  return parsed as FabricProposalOutput;
}

function validateOutput(
  output: FabricProposalOutput,
  input: FabricProposalInput,
): string[] {
  const errors: string[] = [];

  const schemaResult = FabricProposalOutputSchema.safeParse(output);
  if (!schemaResult.success) {
    const readable = fromError(schemaResult.error);
    errors.push(`Schema validation failed: ${readable.message}`);
  }

  errors.push(...validateCandidateReferences(output, input));
  errors.push(...validateLengths(output));
  errors.push(...checkForbiddenCompanyPatterns(output));
  errors.push(...validateJapaneseFields(output));
  errors.push(...checkSuspiciousTerms(output, input));
  errors.push(...validateEnglishWordsAreFromInput(output, input));

  return errors;
}

export async function generateProposal(
  rawInput: unknown,
): Promise<GenerateResponse> {
  // #region agent log
  try {
    fs.appendFileSync('/Users/ken/app_development/Fabric Proposal Accelerator/.cursor/debug.log', JSON.stringify({location:'generate.ts:generateProposal:entry',message:'generateProposal called',data:{hasInput:!!rawInput},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'}) + '\n');
  } catch (e) {}
  // #endregion
  // ⚠️ テスト用: エラーをシミュレートする場合は以下の行のコメントを外してください
  // キャッシュチェックの前にエラーをthrowすることで、キャッシュを回避してエラーを確実に発生させます
  // throw new Error("Test error: Simulated server error for P0-5c testing");

  const inputResult = FabricProposalInputSchema.safeParse(rawInput);
  if (!inputResult.success) {
    const readable = fromError(inputResult.error);
    throw new Error(`Invalid input: ${readable.message}`);
  }

  const input = inputResult.data;
  const bypassCache = getBypassCacheFlag(rawInput);
  const cacheKey = createCacheKey(input);

  if (bypassCache) {
    console.log("Cache bypass requested - forcing fresh generation");
  }

  // ⚠️ テスト用: エラーをシミュレートする場合は以下の行のコメントを外してください
  // キャッシュチェックの後でもエラーを発生させたい場合は、ここでもthrowできます
  // throw new Error("Test error: Simulated server error for P0-5c testing (after cache check)");

  if (!bypassCache) {
    const cached = getCachedResponse(cacheKey);
    if (cached) {
      return cached;
    }
  }

  let output: FabricProposalOutput;
  let usedFallbackTemplate = false;

  try {
    output = await callLLM(input, PRIMARY_MODEL);
    let validationErrors = validateOutput(output, input);

    if (validationErrors.length > 0) {
      console.log(
        "Primary model validation errors, retrying with fallback:",
        validationErrors,
      );

      try {
        output = await callLLM(input, FALLBACK_MODEL, validationErrors);
        validationErrors = validateOutput(output, input);

        if (validationErrors.length > 0) {
          console.error(
            "Fallback model also failed validation, using template fallback:",
            validationErrors,
          );
          output = generateFallbackOutput(input);
          usedFallbackTemplate = true;
        }
      } catch (fallbackError) {
        console.error(
          "Fallback model call failed, using template fallback:",
          fallbackError,
        );
        output = generateFallbackOutput(input);
        usedFallbackTemplate = true;
      }
    }
  } catch (primaryError) {
    console.error(
      "Primary model call failed, trying fallback model:",
      primaryError,
    );

    try {
      output = await callLLM(input, FALLBACK_MODEL);
      const validationErrors = validateOutput(output, input);

      if (validationErrors.length > 0) {
        console.error(
          "Fallback model validation failed, using template fallback:",
          validationErrors,
        );
        output = generateFallbackOutput(input);
        usedFallbackTemplate = true;
      }
    } catch (fallbackError) {
      console.error(
        "Both LLM models failed, using template fallback:",
        fallbackError,
      );
      output = generateFallbackOutput(input);
      usedFallbackTemplate = true;
    }
  }

  if (usedFallbackTemplate) {
    console.log(
      "Used deterministic template fallback - output generated from input data without LLM",
    );
  }

  // P4-1: 提案メモが無い・短い場合は比較表・理由から箇条書きを生成
  if (!output.proposal_memo || output.proposal_memo.length < 3) {
    output.proposal_memo = deriveProposalMemo(output);
  }

  // LLMが返さなかった候補を補完する
  const llmReturnedKeys = new Set(
    (output.selected_candidates || []).map(
      sc => `${sc.candidate.supplier}|${sc.candidate.supplier_sku}`
    )
  );
  const missingCandidates = input.search_results
    .filter(sr => !llmReturnedKeys.has(`${sr.supplier}|${sr.supplier_sku}`))
    .map(sr => ({
      candidate: { supplier: sr.supplier, supplier_sku: sr.supplier_sku },
      set_role: "safe" as const,
      one_liner: `用途: ${sr.use_case}／素材: ${sr.composition}（要確認）`,
    }));
  
  if (missingCandidates.length > 0) {
    output.selected_candidates = [...(output.selected_candidates || []), ...missingCandidates];
    
    // comparison_tableとproposal_reasonsにも追加
    for (const mc of missingCandidates) {
      const sr = input.search_results.find(
        s => s.supplier === mc.candidate.supplier && s.supplier_sku === mc.candidate.supplier_sku
      );
      if (sr) {
        output.comparison_table = output.comparison_table || [];
        output.comparison_table.push({
          candidate: mc.candidate,
          use_match: "要確認",
          price_position: sr.price_range || "要確認",
          differentiation: {
            tags: sr.tags || [],
            note: sr.notes || "",
          },
          cautions: "要確認",
        });
        
        output.proposal_reasons = output.proposal_reasons || [];
        output.proposal_reasons.push({
          candidate: mc.candidate,
          use_match_line: `用途は「${sr.use_case}」表記のため、依頼用途との一致は要確認。`,
          differentiation_line: `差別化はタグ/補足（${(sr.tags || []).join("、")}）を根拠に要確認。`,
          price_and_caution_line: `価格帯: 要確認／納期: ${sr.lead_time_range || "要確認"}（要確認）`,
          needs_sample_check: [],
        });
      }
    }
  }

  // 入力のsearch_resultsの順序に従って出力を並び替え
  const inputOrderMap = new Map(
    input.search_results.map((sr, index) => [
      `${sr.supplier}|${sr.supplier_sku}`,
      index,
    ]),
  );

  const sortByInputOrder = <T extends { candidate: { supplier: string; supplier_sku: string } }>(
    items: T[],
  ): T[] => {
    return items.sort((a, b) => {
      const keyA = `${a.candidate.supplier}|${a.candidate.supplier_sku}`;
      const keyB = `${b.candidate.supplier}|${b.candidate.supplier_sku}`;
      const orderA = inputOrderMap.get(keyA) ?? Infinity;
      const orderB = inputOrderMap.get(keyB) ?? Infinity;
      return orderA - orderB;
    });
  };

  // selected_candidates, comparison_table, proposal_reasonsを入力順序に従って並び替え
  const reorderedSelectedCandidates = sortByInputOrder(output.selected_candidates || []);
  const reorderedComparisonTable = sortByInputOrder(output.comparison_table || []);
  const reorderedProposalReasons = sortByInputOrder(output.proposal_reasons || []);
  
  output = {
    ...output,
    selected_candidates: reorderedSelectedCandidates,
    comparison_table: reorderedComparisonTable,
    proposal_reasons: reorderedProposalReasons,
  };

  // NG2 finalization: ensure Japanese presence + eliminate ASCII in Japanese fields deterministically.
  ///output = sanitizeOutputForNg2(output);
  ///const ng2Errors = validateNoAsciiInJapaneseFields(output);
  ///if (ng2Errors.length > 0) {
  ///  console.error("NG2 guard failed after sanitization:", ng2Errors);
  ///  throw new Error(`NG2 guard failed: ${ng2Errors.join("; ")}`);
  ///}

  const rendered = sanitizeRenderedTextForNg2(renderOutput(output));

  const response: GenerateResponse = {
    structured_output: output,
    rendered_text: rendered,
    cached: false,
    used_fallback: usedFallbackTemplate,
  };

  setCacheEntry(cacheKey, response);

  return response;
}
