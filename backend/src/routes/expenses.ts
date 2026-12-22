import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const {
      search,
      category,
      expenseType,
      mode,
      dateFrom,
      dateTo,
      page = "1",
      pageSize = "25",
    } = req.query as Record<string, string>;

    const take = Math.min(Number(pageSize) || 25, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = { isDeleted: false };
    if (category) where.category = category;
    if (expenseType) where.expenseType = expenseType;
    if (mode) where.mode = mode;
    if (dateFrom || dateTo) {
      where.expenseDate = {};
      if (dateFrom) where.expenseDate.gte = new Date(dateFrom);
      if (dateTo) where.expenseDate.lte = new Date(dateTo);
    }
    if (search) where.description = { contains: search };

    const [items, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: { orderExpense: { include: { order: true } } },
        orderBy: { expenseDate: "desc" },
        take,
        skip,
      }),
      prisma.expense.count({ where }),
    ]);

    res.json({ items, total, page: Number(page), pageSize: take });
  })
);

// Shop expense = not linked to any order.
const shopExpenseSchema = z.object({
  expenseDate: z.coerce.date().optional(),
  category: z.enum(["MATERIAL", "RENT", "TAILOR_WAGES", "THREAD", "UTILITIES", "STAFF_PAYMENT", "OTHER"]),
  description: z.string().optional(),
  amount: z.number().positive("Expense amount must be greater than zero."),
  mode: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD"]),
  notes: z.string().optional(),
});

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = shopExpenseSchema.parse(req.body);
    const expense = await prisma.expense.create({
      data: {
        expenseDate: data.expenseDate ?? new Date(),
        expenseType: "SHOP_EXPENSE",
        category: data.category,
        description: data.description,
        amount: data.amount,
        mode: data.mode,
        notes: data.notes,
      },
    });
    await logAction({ userId: req.user?.userId, action: "expense.added", entity: "Expense", entityId: expense.id });
    res.status(201).json(expense);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.expense.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user?.userId },
    });
    await logAction({ userId: req.user?.userId, action: "expense.deleted", entity: "Expense", entityId: req.params.id });
    res.status(204).send();
  })
);

export default router;
