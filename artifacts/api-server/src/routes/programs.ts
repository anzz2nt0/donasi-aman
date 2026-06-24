import { Router, type IRouter } from "express";
import { eq, desc, sql, count } from "drizzle-orm";
import { db, donationProgramsTable, donationsTable } from "@workspace/db";
import {
  ListProgramsQueryParams,
  ListProgramsResponse,
  CreateProgramBody,
  GetProgramParams,
  GetProgramResponse,
  UpdateProgramParams,
  UpdateProgramBody,
  UpdateProgramResponse,
  DeleteProgramParams,
  DeleteProgramResponse,
  ListProgramDonationsParams,
  ListProgramDonationsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

function formatProgram(prog: typeof donationProgramsTable.$inferSelect, donorCount: number) {
  return {
    id: prog.id,
    title: prog.title,
    description: prog.description,
    category: prog.category,
    targetAmount: parseFloat(prog.targetAmount),
    currentAmount: parseFloat(prog.currentAmount),
    imageUrl: prog.imageUrl ?? null,
    deadline: prog.deadline ?? null,
    status: prog.status,
    walletAddress: prog.walletAddress,
    donorCount,
    createdAt: prog.createdAt.toISOString(),
  };
}

router.get("/programs", async (req, res): Promise<void> => {
  const parsed = ListProgramsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { category, status } = parsed.data;

  let query = db.select().from(donationProgramsTable);
  const conditions = [];

  if (category) conditions.push(eq(donationProgramsTable.category, category));
  if (status) conditions.push(eq(donationProgramsTable.status, status));

  let programs;
  if (conditions.length === 1) {
    programs = await db.select().from(donationProgramsTable).where(conditions[0]).orderBy(desc(donationProgramsTable.createdAt));
  } else if (conditions.length > 1) {
    const { and } = await import("drizzle-orm");
    programs = await db.select().from(donationProgramsTable).where(and(...conditions)).orderBy(desc(donationProgramsTable.createdAt));
  } else {
    programs = await db.select().from(donationProgramsTable).orderBy(desc(donationProgramsTable.createdAt));
  }

  const programsWithDonors = await Promise.all(
    programs.map(async (prog) => {
      const [result] = await db
        .select({ count: count() })
        .from(donationsTable)
        .where(eq(donationsTable.programId, prog.id));
      return formatProgram(prog, result?.count ?? 0);
    })
  );

  res.json(ListProgramsResponse.parse(programsWithDonors));
});

router.post("/programs", async (req, res): Promise<void> => {
  const parsed = CreateProgramBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, description, category, targetAmount, imageUrl, deadline, walletAddress } = parsed.data;

  const [prog] = await db
    .insert(donationProgramsTable)
    .values({
      title,
      description,
      category: category ?? "Umum",
      targetAmount: targetAmount.toString(),
      imageUrl: imageUrl ?? null,
      deadline: deadline ?? null,
      walletAddress,
      status: "active",
    })
    .returning();

  res.status(201).json(GetProgramResponse.parse(formatProgram(prog, 0)));
});

router.get("/programs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = GetProgramParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [prog] = await db
    .select()
    .from(donationProgramsTable)
    .where(eq(donationProgramsTable.id, params.data.id));

  if (!prog) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  const [result] = await db
    .select({ count: count() })
    .from(donationsTable)
    .where(eq(donationsTable.programId, prog.id));

  res.json(GetProgramResponse.parse(formatProgram(prog, result?.count ?? 0)));
});

router.patch("/programs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = UpdateProgramParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateProgramBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  const body = parsed.data;
  if (body.title !== undefined) updateData.title = body.title;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.category !== undefined) updateData.category = body.category;
  if (body.targetAmount !== undefined) updateData.targetAmount = body.targetAmount.toString();
  if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;
  if (body.deadline !== undefined) updateData.deadline = body.deadline;
  if (body.status !== undefined) updateData.status = body.status;
  if (body.walletAddress !== undefined) updateData.walletAddress = body.walletAddress;

  const [prog] = await db
    .update(donationProgramsTable)
    .set(updateData)
    .where(eq(donationProgramsTable.id, params.data.id))
    .returning();

  if (!prog) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  const [result] = await db
    .select({ count: count() })
    .from(donationsTable)
    .where(eq(donationsTable.programId, prog.id));

  res.json(UpdateProgramResponse.parse(formatProgram(prog, result?.count ?? 0)));
});

router.delete("/programs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = DeleteProgramParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [prog] = await db
    .delete(donationProgramsTable)
    .where(eq(donationProgramsTable.id, params.data.id))
    .returning();

  if (!prog) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  res.json(DeleteProgramResponse.parse({ success: true, message: "Program deleted" }));
});

router.get("/programs/:id/donations", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const params = ListProgramDonationsParams.safeParse({ id: parseInt(raw, 10) });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [prog] = await db
    .select({ title: donationProgramsTable.title })
    .from(donationProgramsTable)
    .where(eq(donationProgramsTable.id, params.data.id));

  if (!prog) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  const donations = await db
    .select()
    .from(donationsTable)
    .where(eq(donationsTable.programId, params.data.id))
    .orderBy(desc(donationsTable.createdAt));

  const formatted = donations.map((d) => ({
    id: d.id,
    programId: d.programId,
    programTitle: prog.title,
    walletAddress: d.walletAddress,
    amountSol: parseFloat(d.amountSol),
    txHash: d.txHash,
    message: d.message ?? null,
    explorerUrl: `https://explorer.solana.com/tx/${d.txHash}?cluster=devnet`,
    createdAt: d.createdAt.toISOString(),
  }));

  res.json(ListProgramDonationsResponse.parse(formatted));
});

export default router;
