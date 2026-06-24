import { pgTable, serial, text, numeric, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { donationProgramsTable } from "./programs";

export const donationsTable = pgTable("donations", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull().references(() => donationProgramsTable.id),
  walletAddress: text("wallet_address").notNull(),
  amountSol: numeric("amount_sol", { precision: 18, scale: 9 }).notNull(),
  txHash: text("tx_hash").notNull().unique(),
  message: text("message"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDonationSchema = createInsertSchema(donationsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donationsTable.$inferSelect;
