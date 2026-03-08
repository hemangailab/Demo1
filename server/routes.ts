import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { analyzeStock } from "./lib/yahoo";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // List stocks with analysis
  app.get(api.stocks.list.path, async (req, res) => {
    try {
      const stocks = await storage.getStocks();
      
      // Fetch analysis for each stock in parallel
      const analysisResults = await Promise.all(
        stocks.map(stock => analyzeStock(stock.symbol, stock.id))
      );

      // Filter out nulls (failed fetches)
      const data = analysisResults.filter(item => item !== null);
      
      res.json(data);
    } catch (error) {
      console.error("Error fetching stocks:", error);
      res.status(500).json({ message: "Failed to fetch stock data" });
    }
  });

  // Add stock
  app.post(api.stocks.create.path, async (req, res) => {
    try {
      const input = api.stocks.create.input.parse(req.body);
      
      // Verify it exists in Yahoo first
      const analysis = await analyzeStock(input.symbol, 0);
      if (!analysis) {
        return res.status(400).json({ message: "Invalid symbol or data unavailable" });
      }

      const stock = await storage.createStock(input);
      // Return the analysis with the new ID
      const result = { ...analysis, id: stock.id };
      
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  // Delete stock
  app.delete(api.stocks.delete.path, async (req, res) => {
    try {
      await storage.deleteStock(Number(req.params.id));
      res.status(204).send();
    } catch (error) {
      res.status(404).json({ message: "Stock not found" });
    }
  });

  return httpServer;
}
