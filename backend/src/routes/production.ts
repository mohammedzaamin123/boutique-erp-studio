import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router();

const entrySchema = z.object({
  staffId: z.string().min(1, "Please choose a worker."),
  entryDate: z.coerce.date().optional(),
  itemName: z.string().min(1, "Please choose an item type."),
  quantity: z.number().positive("Quantity finished must be greater than zero."),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { staffId, itemName, dateFrom, dateTo, status, page = "1", pageSize = "50" } = req.query as Record<
      string,
      string
    >;
    const take = Math.min(Number(pageSize) || 50, 200);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = { isDeleted: false };
    if (staffId) where.staffId = staffId;
    if (itemName) where.itemName = itemName;
    if (status) where.status = status;
    if (dateFrom || dateTo) {
      where.entryDate = {};
      if (dateFrom) where.entryDate.gte = new Date(dateFrom);
      if (dateTo) where.entryDate.lte = new Date(dateTo);
    }

    const [items, total, totals] = await Promise.all([
      prisma.productionEntry.findMany({
        where,
        include: { staff: true },
        orderBy: { entryDate: "desc" },
        take,
        skip,
      }),
      prisma.productionEntry.count({ where }),
      prisma.productionEntry.aggregate({ where, _sum: { quantity: true, earning: true } }),
    ]);

    res.json({
      items,
      total,
      page: Number(page),
      pageSize: take,
      totals: {
        totalPieces: Number(totals._sum.quantity ?? 0),
        totalEarnings: Number(totals._sum.earning ?? 0),
      },
    });
  })
);

// Create a daily piece-count entry. Rate is snapshotted from the staff
// member's configured StaffRate for that item — never entered manually.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = entrySchema.parse(req.body);

    const staff = await prisma.staff.findUnique({ where: { id: data.staffId }, include: { rates: true } });
    if (!staff) throw new ApiError(400, "Please choose a valid worker.");
    if (staff.payType !== "PIECE_RATE") {
      throw new ApiError(400, "This worker is on monthly salary and doesn't need piece-count entries.");
    }

    const rateConfig = staff.rates.find((r) => r.itemName === data.itemName);
    if (!rateConfig) {
      throw new ApiError(400, `No rate is configured for "${data.itemName}" for this worker yet. Add it in Staff Rates first.`);
    }

    const pieceRate = Number(rateConfig.rate);
    const earning = Number((pieceRate * data.quantity).toFixed(2));

    const entry = await prisma.productionEntry.create({
      data: {
        entryDate: data.entryDate ?? new Date(),
        staffId: data.staffId,
        itemName: data.itemName,
        pieceRate,
        quantity: data.quantity,
        earning,
      },
      include: { staff: true },
    });

    await logAction({
      userId: req.user?.userId,
      action: "production.entry_added",
      entity: "ProductionEntry",
      entityId: entry.id,
      details: { staffId: data.staffId, earning },
    });

    res.status(201).json(entry);
  })
);

// Worker confirms the day's count with a signature.
const signSchema = z.object({
  signatureData: z.string().min(1, "A signature is required to confirm this entry."),
});

router.post(
  "/:id/confirm",
  asyncHandler(async (req, res) => {
    const { signatureData } = signSchema.parse(req.body);
    const entry = await prisma.productionEntry.update({
      where: { id: req.params.id },
      data: { signatureData, signedAt: new Date(), status: "CONFIRMED" },
    });
    await logAction({
      userId: req.user?.userId,
      action: "production.confirmed",
      entity: "ProductionEntry",
      entityId: entry.id,
    });
    res.json(entry);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.productionEntry.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user?.userId },
    });
    await logAction({ userId: req.user?.userId, action: "production.deleted", entity: "ProductionEntry", entityId: req.params.id });
    res.status(204).send();
  })
);

export default router;
