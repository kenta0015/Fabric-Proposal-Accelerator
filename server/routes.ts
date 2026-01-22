import type { Express } from "express";
import { type Server } from "http";
import fs from "fs";
import { generateProposal } from "./generate";
import { storage } from "./storage";
import { insertProposalPackSchema } from "@shared/schema";
import type { FabricSearchParams } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.post("/api/generate", async (req, res) => {
    // #region agent log
    try {
      fs.appendFileSync('/Users/ken/app_development/Fabric Proposal Accelerator/.cursor/debug.log', JSON.stringify({location:'routes.ts:/api/generate:entry',message:'POST /api/generate called',data:{hasBody:!!req.body},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'}) + '\n');
    } catch (e) {}
    // #endregion
    console.log("POST /api/generate called");
    try {
      const result = await generateProposal(req.body);
      // #region agent log
      try {
        fs.appendFileSync('/Users/ken/app_development/Fabric Proposal Accelerator/.cursor/debug.log', JSON.stringify({location:'routes.ts:/api/generate:success',message:'Generate proposal succeeded',data:{hasResult:!!result},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'}) + '\n');
      } catch (e) {}
      // #endregion
      console.log("Generate proposal succeeded");
      res.json(result);
    } catch (error) {
      // #region agent log
      try {
        fs.appendFileSync('/Users/ken/app_development/Fabric Proposal Accelerator/.cursor/debug.log', JSON.stringify({location:'routes.ts:/api/generate:error',message:'Generate error caught',data:{errorMessage:error instanceof Error ? error.message : String(error)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'}) + '\n');
      } catch (e) {}
      // #endregion
      console.error("Generate error caught in route handler:", error);
      const message = error instanceof Error ? error.message : "Unknown error";
      console.log("Sending error response:", { status: 400, error: message });
      res.status(400).json({ 
        error: message,
        details: error instanceof Error && error.cause ? String(error.cause) : undefined 
      });
    }
  });

  app.get("/api/sample", async (_req, res) => {
    const { sampleInput } = await import("./sampleInput");
    res.json(sampleInput);
  });

  app.get("/api/packs", async (_req, res) => {
    try {
      const packs = await storage.listPacks();
      res.json(packs);
    } catch (error) {
      console.error("List packs error:", error);
      res.status(500).json({ error: "Failed to list packs" });
    }
  });

  app.get("/api/packs/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid pack ID" });
      }
      const pack = await storage.getPack(id);
      if (!pack) {
        return res.status(404).json({ error: "Pack not found" });
      }
      res.json(pack);
    } catch (error) {
      console.error("Get pack error:", error);
      res.status(500).json({ error: "Failed to get pack" });
    }
  });

  app.post("/api/packs", async (req, res) => {
    try {
      const parsed = insertProposalPackSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ 
          error: "Invalid pack data", 
          details: parsed.error.format() 
        });
      }
      const pack = await storage.createPack(parsed.data);
      res.status(201).json(pack);
    } catch (error) {
      console.error("Create pack error:", error);
      res.status(500).json({ error: "Failed to create pack" });
    }
  });

  app.get("/api/fabrics", async (req, res) => {
    try {
      const params: FabricSearchParams = {
        q: req.query.q as string | undefined,
        useCase: req.query.useCase as string | undefined,
        priceRange: req.query.priceRange as string | undefined,
        leadTimeRange: req.query.leadTimeRange as string | undefined,
        supplier: req.query.supplier as string | undefined,
        tags: req.query.tags ? (req.query.tags as string).split(",").filter(Boolean) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string, 10) : 20,
        offset: req.query.offset ? parseInt(req.query.offset as string, 10) : 0,
      };
      const result = await storage.searchFabrics(params);
      res.json(result);
    } catch (error) {
      console.error("Search fabrics error:", error);
      res.status(500).json({ error: "Failed to search fabrics" });
    }
  });

  app.get("/api/fabrics/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid fabric ID" });
      }
      const fabric = await storage.getFabric(id);
      if (!fabric) {
        return res.status(404).json({ error: "Fabric not found" });
      }
      res.json(fabric);
    } catch (error) {
      console.error("Get fabric error:", error);
      res.status(500).json({ error: "Failed to get fabric" });
    }
  });

  app.post("/api/fabrics/by-ids", async (req, res) => {
    try {
      const ids = req.body.ids;
      if (!Array.isArray(ids) || ids.some((id: unknown) => typeof id !== "number")) {
        return res.status(400).json({ error: "Invalid fabric IDs" });
      }
      const fabrics = await storage.getFabricsByIds(ids);
      res.json(fabrics);
    } catch (error) {
      console.error("Get fabrics by IDs error:", error);
      res.status(500).json({ error: "Failed to get fabrics" });
    }
  });

  return httpServer;
}
