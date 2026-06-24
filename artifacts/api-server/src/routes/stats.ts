import { Router, type IRouter } from "express";
import { eq, desc, sql, count, countDistinct, sum } from "drizzle-orm";
import { db, donationProgramsTable, donationsTable } from "@workspace/db";
import {
  GetStatsResponse,
  GetDailyStatsQueryParams,
  GetDailyStatsResponse,
  GetMonthlyStatsResponse,
  GetLeaderboardQueryParams,
  GetLeaderboardResponse,
  ListDonationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", async (req, res): Promise<void> => {
  const [totals] = await db
    .select({
      totalAmountSol: sql<string>`coalesce(sum(${donationsTable.amountSol}), 0)`,
      totalDonors: countDistinct(donationsTable.walletAddress),
      totalDonations: count(donationsTable.id),
    })
    .from(donationsTable);

  const [programCounts] = await db
    .select({
      activePrograms: sql<number>`count(*) filter (where ${donationProgramsTable.status} = 'active')`,
      completedPrograms: sql<number>`count(*) filter (where ${donationProgramsTable.status} = 'completed')`,
    })
    .from(donationProgramsTable);

  const recentRows = await db
    .select({
      donation: donationsTable,
      programTitle: donationProgramsTable.title,
    })
    .from(donationsTable)
    .innerJoin(donationProgramsTable, eq(donationsTable.programId, donationProgramsTable.id))
    .orderBy(desc(donationsTable.createdAt))
    .limit(10);

  const recentDonations = recentRows.map((r) => ({
    id: r.donation.id,
    programId: r.donation.programId,
    programTitle: r.programTitle,
    walletAddress: r.donation.walletAddress,
    amountSol: parseFloat(r.donation.amountSol),
    txHash: r.donation.txHash,
    message: r.donation.message ?? null,
    explorerUrl: `https://explorer.solana.com/tx/${r.donation.txHash}?cluster=devnet`,
    createdAt: r.donation.createdAt.toISOString(),
  }));

  const result = {
    totalAmountSol: parseFloat(totals?.totalAmountSol ?? "0"),
    totalDonors: totals?.totalDonors ?? 0,
    totalDonations: totals?.totalDonations ?? 0,
    activePrograms: Number(programCounts?.activePrograms ?? 0),
    completedPrograms: Number(programCounts?.completedPrograms ?? 0),
    recentDonations,
  };

  res.json(GetStatsResponse.parse(result));
});

router.get("/stats/daily", async (req, res): Promise<void> => {
  const parsed = GetDailyStatsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const days = parsed.data.days ?? 30;

  const rows = await db
    .select({
      date: sql<string>`to_char(date_trunc('day', ${donationsTable.createdAt}), 'YYYY-MM-DD')`,
      totalSol: sql<string>`coalesce(sum(${donationsTable.amountSol}), 0)`,
      count: sql<number>`count(*)::int`,
    })
    .from(donationsTable)
    .where(sql`${donationsTable.createdAt} >= now() - interval '${sql.raw(days.toString())} days'`)
    .groupBy(sql`date_trunc('day', ${donationsTable.createdAt})`)
    .orderBy(sql`date_trunc('day', ${donationsTable.createdAt})`);

  const formatted = rows.map((r) => ({
    date: r.date,
    totalSol: parseFloat(r.totalSol),
    count: r.count,
  }));

  res.json(GetDailyStatsResponse.parse(formatted));
});

router.get("/stats/monthly", async (req, res): Promise<void> => {
  const rows = await db
    .select({
      month: sql<string>`to_char(date_trunc('month', ${donationsTable.createdAt}), 'YYYY-MM')`,
      totalSol: sql<string>`coalesce(sum(${donationsTable.amountSol}), 0)`,
      count: sql<number>`count(*)::int`,
    })
    .from(donationsTable)
    .where(sql`${donationsTable.createdAt} >= now() - interval '12 months'`)
    .groupBy(sql`date_trunc('month', ${donationsTable.createdAt})`)
    .orderBy(sql`date_trunc('month', ${donationsTable.createdAt})`);

  const formatted = rows.map((r) => ({
    month: r.month,
    totalSol: parseFloat(r.totalSol),
    count: r.count,
  }));

  res.json(GetMonthlyStatsResponse.parse(formatted));
});

router.get("/leaderboard", async (req, res): Promise<void> => {
  const parsed = GetLeaderboardQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const limit = parsed.data.limit ?? 10;

  const rows = await db
    .select({
      walletAddress: donationsTable.walletAddress,
      totalAmountSol: sql<string>`sum(${donationsTable.amountSol})`,
      donationCount: sql<number>`count(*)::int`,
    })
    .from(donationsTable)
    .groupBy(donationsTable.walletAddress)
    .orderBy(sql`sum(${donationsTable.amountSol}) desc`)
    .limit(limit);

  const formatted = rows.map((r, idx) => ({
    walletAddress: r.walletAddress,
    totalAmountSol: parseFloat(r.totalAmountSol),
    donationCount: r.donationCount,
    rank: idx + 1,
  }));

  res.json(GetLeaderboardResponse.parse(formatted));
});

export default router;
