import { z } from "zod";
import { pgTable, serial, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

export const CandidateRefSchema = z.object({
  supplier: z.string().regex(/^Supplier\s+[A-Z]$/),
  supplier_sku: z.string().min(1).max(64),
});

export const SelectedCandidateSchema = z.object({
  candidate: CandidateRefSchema,
  set_role: z.enum(["main", "value_or_leadtime", "differentiation", "safe", "decider"]),
  one_liner: z.string().min(1).max(80),
});

export const DifferentiationSchema = z.object({
  tags: z.array(z.string().min(1).max(24)).min(0).max(5),
  note: z.string().max(60),
});

export const ComparisonRowSchema = z.object({
  candidate: CandidateRefSchema,
  use_match: z.string().min(1).max(50),
  differentiation: DifferentiationSchema,
  price_position: z.string().min(1).max(30),
  cautions: z.string().min(1).max(60),
});

export const ProposalReasonSchema = z.object({
  candidate: CandidateRefSchema,
  use_match_line: z.string().min(1).max(90),
  differentiation_line: z.string().min(1).max(90),
  price_and_caution_line: z.string().min(1).max(90),
  needs_sample_check: z.array(z.string().min(1).max(30)).max(3).optional(),
});

export const ChatProposalSchema = z.object({
  lines: z.array(z.string().min(1).max(90)).min(5).max(8),
});

export const ProposalEmailSchema = z.object({
  email_subject_candidates: z.array(z.string().min(1).max(100)).min(1).max(2),
  email_body: z.string().min(1).max(500),
  email_next_actions: z.array(z.string().min(1).max(80)).max(3).optional(),
});

export const DroppedCandidateSchema = z.object({
  candidate: CandidateRefSchema,
  drop_reason: z.string().min(1).max(90),
});

/** 添付用・メール用の提案メモ（箇条書き）。0〜10行、各100文字以内。不足時はサーバで補完。 */
export const ProposalMemoSchema = z
  .array(z.string().min(1).max(100))
  .min(0)
  .max(10)
  .optional();

export const FabricProposalOutputSchema = z.object({
  selected_candidates: z.array(SelectedCandidateSchema).min(3).max(5),
  comparison_table: z.array(ComparisonRowSchema).min(3).max(5),
  proposal_reasons: z.array(ProposalReasonSchema).min(3).max(5),
  chat_proposal: ChatProposalSchema,
  proposal_email: ProposalEmailSchema,
  dropped_candidates: z.array(DroppedCandidateSchema).max(3).optional(),
  /** P4-1: 添付用「提案メモ（箇条書き）」 */
  proposal_memo: ProposalMemoSchema,
});

export const CustomerRequestSchema = z.object({
  brand_image: z.string(),
  item_use: z.string(),
  budget_range: z.string(),
  priorities: z.array(z.string()),
  ng_conditions: z.array(z.string()),
  lead_time_need: z.string(),
  notes: z.string().optional(),
});

export const SearchResultSchema = z.object({
  supplier: z.string().regex(/^Supplier\s+[A-Z]$/),
  supplier_sku: z.string(),
  composition: z.string(),
  weight_gsm_range: z.string(),
  width_cm_range: z.string(),
  finish_function: z.string(),
  use_case: z.string(),
  price_range: z.string(),
  lead_time_range: z.string(),
  notes: z.string(),
  tags: z.array(z.string()),
  tag_note: z.string().optional(),
});

export const FabricProposalInputSchema = z.object({
  kpi: z.string().optional(),
  customer_request: CustomerRequestSchema,
  search_results: z.array(SearchResultSchema).min(1).max(50),
});

export type CandidateRef = z.infer<typeof CandidateRefSchema>;
export type SelectedCandidate = z.infer<typeof SelectedCandidateSchema>;
export type Differentiation = z.infer<typeof DifferentiationSchema>;
export type ComparisonRow = z.infer<typeof ComparisonRowSchema>;
export type ProposalReason = z.infer<typeof ProposalReasonSchema>;
export type ChatProposal = z.infer<typeof ChatProposalSchema>;
export type ProposalEmail = z.infer<typeof ProposalEmailSchema>;
export type DroppedCandidate = z.infer<typeof DroppedCandidateSchema>;
export type FabricProposalOutput = z.infer<typeof FabricProposalOutputSchema>;
export type CustomerRequest = z.infer<typeof CustomerRequestSchema>;
export type SearchResult = z.infer<typeof SearchResultSchema>;
export type FabricProposalInput = z.infer<typeof FabricProposalInputSchema>;

export interface GenerateResponse {
  structured_output: FabricProposalOutput;
  rendered_text: string;
  cached: boolean;
  used_fallback?: boolean;
}

export interface GenerateError {
  error: string;
  details?: string;
}

// Database table for Fabric Catalog
export const fabrics = pgTable("fabrics", {
  id: serial("id").primaryKey(),
  supplier: text("supplier").notNull(),
  supplierSku: text("supplier_sku").notNull().unique(),
  composition: text("composition").notNull(),
  weightGsmRange: text("weight_gsm_range").notNull(),
  widthCmRange: text("width_cm_range").notNull(),
  finishFunction: text("finish_function").notNull(),
  useCase: text("use_case").notNull(),
  priceRange: text("price_range").notNull(),
  leadTimeRange: text("lead_time_range").notNull(),
  notes: text("notes").notNull(),
  tags: jsonb("tags").$type<string[]>().notNull().default([]),
  tagNote: text("tag_note"),
  imageUrl: text("image_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertFabricSchema = createInsertSchema(fabrics).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertFabric = z.infer<typeof insertFabricSchema>;
export type Fabric = typeof fabrics.$inferSelect;

// Database table for Proposal Packs
export const proposalPacks = pgTable("proposal_packs", {
  id: serial("id").primaryKey(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  customerRequest: jsonb("customer_request").notNull(),
  searchResults: jsonb("search_results").notNull(),
  selectedCandidateRefs: jsonb("selected_candidate_refs").notNull(),
  structuredOutput: jsonb("structured_output").notNull(),
  renderedTextFinal: text("rendered_text_final").notNull(),
});

export const insertProposalPackSchema = createInsertSchema(proposalPacks).omit({
  id: true,
  createdAt: true,
});

export type InsertProposalPack = z.infer<typeof insertProposalPackSchema>;
export type ProposalPack = typeof proposalPacks.$inferSelect;
