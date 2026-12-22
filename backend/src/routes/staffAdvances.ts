import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router();

const advanceSchema = z.object({
  staffId: z.string().min(1, "Please choose a staff member."),
  advanceDate: z.coerce.date().optional(),
  amount: z.number().positive("Advance amount must be greater than zero."),
  mode: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD"]),
  notes: z.string().optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { staffId, dateFrom, dateTo } = req.query as Record<string, string>;
    const where: any = { isDeleted: false };
    if (staffId) where.staffId = staffId;
    if (dateFrom || dateTo) {
      where.advanceDate = {};
      if (dateFrom) where.advanceDate.gte = new Date(dateFrom);
      if (dateTo) where.advanceDate.lte = new Date(dateTo);
    }
    const items = await prisma.staffAdvance.findMany({
      where,
      include: { staff: true },
      orderBy: { advanceDate: "desc" },
    });
    const total = items.reduce((s, a) => s + Number(a.amount), 0);
    res.json({ items, total });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = advanceSchema.parse(req.body);
    const advance = await prisma.staffAdvance.create({
      data: { ...data, advanceDate: data.advanceDate ?? new Date() },
      include: { staff: true },
    });
    await logAction({
      userId: req.user?.userId,
      action: "staff_advance.added",
      entity: "StaffAdvance",
      entityId: advance.id,
      details: { staffId: data.staffId, amount: data.amount },
    });
    res.status(201).json(advance);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.staffAdvance.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user?.userId },
    });
    await logAction({ userId: req.user?.userId, action: "staff_advance.deleted", entity: "StaffAdvance", entityId: req.params.id });
    res.status(204).send();
  })
);

export default router;
