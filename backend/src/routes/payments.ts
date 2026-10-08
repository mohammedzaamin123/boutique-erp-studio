import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, mode, dateFrom, dateTo, page = "1", pageSize = "25" } = req.query as Record<string, string>;
    const take = Math.min(Number(pageSize) || 25, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = { isDeleted: false };
    if (mode) where.mode = mode;
    if (dateFrom || dateTo) {
      where.paymentDate = {};
      if (dateFrom) where.paymentDate.gte = new Date(dateFrom);
      if (dateTo) where.paymentDate.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { reference: { contains: search } },
        { order: { orderNumber: { contains: search } } },
        { order: { customer: { name: { contains: search } } } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        include: { order: { include: { customer: true } } },
        orderBy: { paymentDate: "desc" },
        take,
        skip,
      }),
      prisma.payment.count({ where }),
    ]);

    res.json({ items, total, page: Number(page), pageSize: take });
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.payment.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user?.userId },
    });
    await logAction({ userId: req.user?.userId, action: "payment.deleted", entity: "Payment", entityId: req.params.id });
    res.status(204).send();
  })
);

export default router;
