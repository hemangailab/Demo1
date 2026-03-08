import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const stocks = pgTable("stocks", {
  id: serial("id").primaryKey(),
  symbol: text("symbol").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertStockSchema = createInsertSchema(stocks).pick({
  symbol: true,
});

export type Stock = typeof stocks.$inferSelect;
export type InsertStock = z.infer<typeof insertStockSchema>;

// API Response types including the calculated/fetched data
export interface StockAnalysis {
  id: number;
  symbol: string;
  // Ratings (numbers for color coding: positive=green, negative=red)
  dailyRating: number;
  weeklyRating: number;
  monthlyRating: number;
  // Biases (text)
  dailyBias: string;
  weeklyBias: string;
  monthlyBias: string;
  // Price Data
  price: number;
  changePct: number;
  high52: number;
  low52: number;
  // Calculated Upside/Downside
  high52Upside: number; // percentage
  low52Upside: number; // percentage
  // Sparkline (last 30 days)
  sparkline: number[];
}
