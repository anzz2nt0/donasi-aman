import { Router, type IRouter } from "express";
import { eq, desc, and, like } from "drizzle-orm";
import { db, donationProgramsTable, donationsTable } from "@workspace/db";
import {
  ListDonationsQueryParams,
  ListDonationsResponse,
  RecordDonationBody,
  GetDonationParams,
  GetDonationResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatDonation(
  d: typeof donationsTable.$inferSelect,
  programTitle: string
) {
  return {
    id: d.id,
    programId: d.programId,
    programTitle,
    walletAddress: d.walletAddress,
    amountSol: parseFloat(d.amountSol),
    txHash: d.txHash,
    message: d.message ?? null,
    explorerUrl: `https://explorer.solana.com/tx/${d.txHash}?cluster=devnet`,
    createdAt: d.createdAt.toISOString(),
  };
}

router.get("/donations", async (req, res): Promise<void> => {
  const parsed = ListDonationsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { limit = 50, offset = 0, wallet } = parsed.data;

  const rows = await db
    .select({
      donation: donationsTable,
      programTitle: donationProgramsTable.title,
    })
    .from(donationsTable)
    .innerJoin(donationProgramsTable, eq(donationsTable.programId, donationProgramsTable.id))
    .where(wallet ? eq(donationsTable.walletAddress, wallet) : undefined)
    .orderBy(desc(donationsTable.createdAt))
    .limit(limit ?? 50)
    .offset(offset ?? 0);

  const formatted = rows.map((r) => formatDonation(r.donation, r.programTitle));
  res.json(ListDonationsResponse.parse(formatted));
});

router.post("/donations", async (req, res): Promise<void> => {
  const parsed = RecordDonationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { programId, walletAddress, amountSol, txHash, message } = parsed.data;

  const [prog] = await db
    .select()
    .from(donationProgramsTable)
    .where(eq(donationProgramsTable.id, programId));

  if (!prog) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  const [donation] = await db
    .insert(donationsTable)
    .values({
      programId,
      walletAddress,
      amountSol: amountSol.toString(),
      txHash,
      message: message ?? null,
    })
    .returning();

  await db
    .update(donationProgramsTable)
    .set({
      currentAmount: (parseFloat(prog.currentAmount) + amountSol).toString(),
    })
    .where(eq(donationProgramsTable.id, programId));

  res.status(201).json(GetDonationResponse.parse(formatDonation(donation, prog.title)));
});

router.get("/donations/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetDonationParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({
      donation: donationsTable,
      programTitle: donationProgramsTable.title,
    })
    .from(donationsTable)
    .innerJoin(donationProgramsTable, eq(donationsTable.programId, donationProgramsTable.id))
    .where(eq(donationsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Donation not found" });
    return;
  }

  res.json(GetDonationResponse.parse(formatDonation(row.donation, row.programTitle)));
});

export default router;
