import { 
  proposalPacks, 
  fabrics,
  type ProposalPack, 
  type InsertProposalPack,
  type Fabric,
  type InsertFabric
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, or, ilike, inArray, sql, and } from "drizzle-orm";
import { convertTagValueToEnglish } from "@shared/tags";

export interface FabricSearchParams {
  q?: string;
  useCase?: string;
  priceRange?: string;
  leadTimeRange?: string;
  supplier?: string;
  tags?: string[];
  limit?: number;
  offset?: number;
}

export interface FabricSearchResult {
  items: Fabric[];
  total: number;
}

export interface IStorage {
  listPacks(): Promise<ProposalPack[]>;
  getPack(id: number): Promise<ProposalPack | undefined>;
  createPack(pack: InsertProposalPack): Promise<ProposalPack>;
  searchFabrics(params: FabricSearchParams): Promise<FabricSearchResult>;
  getFabric(id: number): Promise<Fabric | undefined>;
  getFabricsByIds(ids: number[]): Promise<Fabric[]>;
  createFabric(fabric: InsertFabric): Promise<Fabric>;
  countFabrics(): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  async listPacks(): Promise<ProposalPack[]> {
    return await db
      .select()
      .from(proposalPacks)
      .orderBy(desc(proposalPacks.createdAt));
  }

  async getPack(id: number): Promise<ProposalPack | undefined> {
    const [pack] = await db
      .select()
      .from(proposalPacks)
      .where(eq(proposalPacks.id, id));
    return pack || undefined;
  }

  async createPack(insertPack: InsertProposalPack): Promise<ProposalPack> {
    const [pack] = await db
      .insert(proposalPacks)
      .values(insertPack)
      .returning();
    return pack;
  }

  async searchFabrics(params: FabricSearchParams): Promise<FabricSearchResult> {
    const { q, useCase, priceRange, leadTimeRange, supplier, tags, limit = 20, offset = 0 } = params;
    
    const conditions = [];
    
    if (q) {
      const searchTerm = `%${q}%`;
      conditions.push(
        or(
          ilike(fabrics.supplierSku, searchTerm),
          ilike(fabrics.composition, searchTerm),
          ilike(fabrics.finishFunction, searchTerm),
          ilike(fabrics.notes, searchTerm),
          ilike(fabrics.tagNote, searchTerm)
        )
      );
    }
    
    if (useCase) {
      conditions.push(ilike(fabrics.useCase, `%${useCase}%`));
    }
    
    if (priceRange) {
      conditions.push(eq(fabrics.priceRange, priceRange));
    }
    
    if (leadTimeRange) {
      conditions.push(eq(fabrics.leadTimeRange, leadTimeRange));
    }
    
    if (supplier) {
      conditions.push(eq(fabrics.supplier, supplier));
    }
    
    if (tags && tags.length > 0) {
      // P1-3: 内部値（例: "organic"）を英語タグ（例: "Organic"）に変換して検索
      const englishTags = tags.map(tag => convertTagValueToEnglish(tag));
      conditions.push(sql`${fabrics.tags} ?| array[${sql.join(englishTags.map(t => sql`${t}`), sql`, `)}]`);
    }
    
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const [items, countResult] = await Promise.all([
      db
        .select()
        .from(fabrics)
        .where(whereClause)
        .orderBy(fabrics.supplierSku)
        .limit(limit)
        .offset(offset),
      db
        .select({ count: sql<number>`count(*)` })
        .from(fabrics)
        .where(whereClause)
    ]);
    
    return {
      items,
      total: Number(countResult[0]?.count || 0)
    };
  }

  async getFabric(id: number): Promise<Fabric | undefined> {
    const [fabric] = await db
      .select()
      .from(fabrics)
      .where(eq(fabrics.id, id));
    return fabric || undefined;
  }

  async getFabricsByIds(ids: number[]): Promise<Fabric[]> {
    if (ids.length === 0) return [];
    return await db
      .select()
      .from(fabrics)
      .where(inArray(fabrics.id, ids));
  }

  async createFabric(insertFabric: InsertFabric): Promise<Fabric> {
    const [fabric] = await db
      .insert(fabrics)
      .values(insertFabric)
      .returning();
    return fabric;
  }

  async countFabrics(): Promise<number> {
    const result = await db
      .select({ count: sql<number>`count(*)` })
      .from(fabrics);
    return Number(result[0]?.count || 0);
  }
}

export const storage = new DatabaseStorage();
