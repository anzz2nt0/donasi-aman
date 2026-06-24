import { pgTable, serial, text, numeric, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const donationProgramsTable = pgTable("donation_programs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull().default("Umum"),
  targetAmount: numeric("target_amount", { precision: 18, scale: 9 }).notNull(),
  currentAmount: numeric("current_amount", { precision: 18, scale: 9 }).notNull().default("0"),
  imageUrl: text("image_url"),
  deadline: text("deadline"),
  status: text("status").notNull().default("active"),
  walletAddress: text("wallet_address").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDonationProgramSchema = createInsertSchema(donationProgramsTable).omit({
  id: true,
  currentAmount: true,
  createdAt: true,
});

export type InsertDonationProgram = z.infer<typeof insertDonationProgramSchema>;
export type DonationProgram = typeof donationProgramsTable.$inferSelect;
