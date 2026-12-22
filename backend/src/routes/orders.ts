import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { nextOrderNumber, nextBillNumber } from "../lib/ids";
import { logAction } from "../lib/audit";

const router = Router();

const orderItemSchema = z.object({
  itemName: z.string().min(1, "Each job needs a name."),
  description: z.string().optional(),
  quantity: z.number().positive("Quantity must be greater than zero."),
  rate: z.number().nonnegative("Rate cannot be negative."),
});

const createOrderSchema = z.object({
  customerId: z.string().min(1, "Please choose a customer."),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
  orderDate: z.coerce.date().optional(),
  handworkNotes: z.string().optional(),
  trialDate: z.coerce.date().optional().nullable(),
  deliveryDate: z.coerce.date().optional().nullable(),
  status: z.enum(["PENDING", "IN_PROGRESS", "READY", "DELIVERED", "CANCELLED"]).default("PENDING"),
  items: z.array(orderItemSchema).min(1, "Add at least one job/item."),
  generateBillNumber: z.boolean().default(true),
  initialPayment: z
    .object({
      amount: z.number().positive(),
      mode: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD"]),
      reference: z.string().optional(),
      notes: z.string().optional(),
    })
    .optional(),
});

function computeItemAmounts(items: z.infer<typeof orderItemSchema>[]) {
  return items.map((i) => ({ ...i, amount: Number((i.quantity * i.rate).toFixed(2)) }));
}

// ---------------------------------------------------------------------------
// LIST — search, filter, sort, paginate
// ---------------------------------------------------------------------------
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const {
      search,
      status,
      customerId,
      dateFrom,
      dateTo,
      page = "1",
      pageSize = "25",
      sortBy = "orderDate",
      sortDir = "desc",
    } = req.query as Record<string, string>;

    const take = Math.min(Number(pageSize) || 25, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = { isDeleted: false };
    if (status) where.status = status;
    if (customerId) where.customerId = customerId;
    if (dateFrom || dateTo) {
      where.orderDate = {};
      if (dateFrom) where.orderDate.gte = new Date(dateFrom);
      if (dateTo) where.orderDate.lte = new Date(dateTo);
    }
    if (search) {
      where.OR = [
        { orderNumber: { contains: search } },
        { billNumber: { contains: search } },
        { customer: { name: { contains: search } } },
        { customer: { phone: { contains: search } } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        select: {
          id: true,
          orderNumber: true,
          orderDate: true,
          gender: true,
          billAmount: true,
          trialDate: true,
          deliveryDate: true,
          status: true,
          customer: { select: { id: true, name: true } },
          payments: { where: { isDeleted: false }, select: { amount: true } },
        },
        orderBy: { [sortBy]: sortDir === "asc" ? "asc" : "desc" },
        take,
        skip,
      }),
      prisma.order.count({ where }),
    ]);

    const items = orders.map((o) => {
      const totalPaid = o.payments.reduce((s, p) => s + Number(p.amount), 0);
      return {
        id: o.id,
        orderNumber: o.orderNumber,
        orderDate: o.orderDate,
        customer: { id: o.customer.id, name: o.customer.name },
        gender: o.gender,
        billAmount: Number(o.billAmount),
        totalPaid,
        balance: Number(o.billAmount) - totalPaid,
        trialDate: o.trialDate,
        deliveryDate: o.deliveryDate,
        status: o.status,
      };
    });

    res.json({ items, total, page: Number(page), pageSize: take });
  })
);

// ---------------------------------------------------------------------------
// CREATE
// ---------------------------------------------------------------------------
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = createOrderSchema.parse(req.body);
    const itemsWithAmounts = computeItemAmounts(data.items);
    const billAmount = itemsWithAmounts.reduce((s, i) => s + i.amount, 0);

    const customer = await prisma.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) throw new ApiError(400, "Please choose a valid customer.");

    const orderNumber = await nextOrderNumber();
    const billNumber = data.generateBillNumber ? await nextBillNumber() : undefined;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        billNumber,
        orderDate: data.orderDate ?? new Date(),
        customerId: data.customerId,
        gender: data.gender,
        handworkNotes: data.handworkNotes,
        trialDate: data.trialDate ?? undefined,
        deliveryDate: data.deliveryDate ?? undefined,
        status: data.status,
        billAmount,
        items: { create: itemsWithAmounts },
        payments: data.initialPayment
          ? { create: [{ ...data.initialPayment }] }
          : undefined,
      },
      include: { items: true, payments: true, customer: true },
    });

    await logAction({ userId: req.user?.userId, action: "order.created", entity: "Order", entityId: order.id });
    res.status(201).json(order);
  })
);

// ---------------------------------------------------------------------------
// DETAIL — full financial + production breakdown
// ---------------------------------------------------------------------------
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({
      where: { id: req.params.id, isDeleted: false },
      include: {
        customer: true,
        items: true,
        payments: { where: { isDeleted: false }, orderBy: { paymentDate: "desc" } },
        expenses: { include: { expense: true } },
      },
    });
    if (!order) throw new ApiError(404, "We couldn't find that order.");

    const totalPaid = order.payments.reduce((s, p) => s + Number(p.amount), 0);
    const totalExpenses = order.expenses.reduce((s, e) => s + Number(e.expense.amount), 0);
    const balance = Number(order.billAmount) - totalPaid;
    const estimatedProfit = Number(order.billAmount) - totalExpenses;

    res.json({
      ...order,
      financialSummary: {
        billAmount: Number(order.billAmount),
        totalPaid,
        balance,
        orderExpenses: totalExpenses,
        estimatedProfit,
      },
    });
  })
);

// ---------------------------------------------------------------------------
// UPDATE — order fields + items (full replace of items for simplicity/accuracy)
// ---------------------------------------------------------------------------
const updateOrderSchema = createOrderSchema.partial().extend({
  items: z.array(orderItemSchema).min(1).optional(),
});

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = updateOrderSchema.parse(req.body);

    const existing = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!existing) throw new ApiError(404, "We couldn't find that order.");

    let billAmount = Number(existing.billAmount);
    let itemsUpdate: any = undefined;
    if (data.items) {
      const itemsWithAmounts = computeItemAmounts(data.items);
      billAmount = itemsWithAmounts.reduce((s, i) => s + i.amount, 0);
      itemsUpdate = {
        deleteMany: {},
        create: itemsWithAmounts,
      };
    }

    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: {
        customerId: data.customerId,
        gender: data.gender,
        handworkNotes: data.handworkNotes,
        trialDate: data.trialDate ?? undefined,
        deliveryDate: data.deliveryDate ?? undefined,
        status: data.status,
        billAmount,
        items: itemsUpdate,
      },
      include: { items: true, payments: true, customer: true },
    });

    await logAction({ userId: req.user?.userId, action: "order.updated", entity: "Order", entityId: order.id });
    res.json(order);
  })
);

// ---------------------------------------------------------------------------
// STATUS — quick status/delivery update (Pending / Delivered dropdown)
// ---------------------------------------------------------------------------
const statusSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "READY", "DELIVERED", "CANCELLED"]),
});

router.patch(
  "/:id/status",
  asyncHandler(async (req, res) => {
    const { status } = statusSchema.parse(req.body);
    const order = await prisma.order.update({ where: { id: req.params.id }, data: { status } });
    await logAction({
      userId: req.user?.userId,
      action: status === "DELIVERED" ? "order.delivered" : "order.status_changed",
      entity: "Order",
      entityId: order.id,
      details: { status },
    });
    res.json(order);
  })
);

// ---------------------------------------------------------------------------
// SOFT DELETE
// ---------------------------------------------------------------------------
router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.order.update({
      where: { id: req.params.id },
      data: { isDeleted: true, deletedAt: new Date(), deletedBy: req.user?.userId },
    });
    await logAction({ userId: req.user?.userId, action: "order.deleted", entity: "Order", entityId: req.params.id });
    res.status(204).send();
  })
);

// ---------------------------------------------------------------------------
// PAYMENTS — nested under order
// ---------------------------------------------------------------------------
const paymentSchema = z.object({
  amount: z.number().positive("Payment amount must be greater than zero."),
  mode: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD"]),
  paymentDate: z.coerce.date().optional(),
  reference: z.string().optional(),
  notes: z.string().optional(),
});

router.post(
  "/:id/payments",
  asyncHandler(async (req, res) => {
    const data = paymentSchema.parse(req.body);
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "We couldn't find that order.");

    const payment = await prisma.payment.create({
      data: { ...data, orderId: order.id, paymentDate: data.paymentDate ?? new Date() },
    });

    await logAction({
      userId: req.user?.userId,
      action: "payment.added",
      entity: "Payment",
      entityId: payment.id,
      details: { orderId: order.id, amount: data.amount },
    });

    res.status(201).json(payment);
  })
);

// ---------------------------------------------------------------------------
// EXPENSES — nested under order
// ---------------------------------------------------------------------------
const orderExpenseSchema = z.object({
  expenseDate: z.coerce.date().optional(),
  category: z.enum(["MATERIAL", "RENT", "TAILOR_WAGES", "THREAD", "UTILITIES", "STAFF_PAYMENT", "OTHER"]),
  description: z.string().optional(),
  amount: z.number().positive("Expense amount must be greater than zero."),
  mode: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD"]),
  notes: z.string().optional(),
});

router.post(
  "/:id/expenses",
  asyncHandler(async (req, res) => {
    const data = orderExpenseSchema.parse(req.body);
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "We couldn't find that order.");

    const expense = await prisma.expense.create({
      data: {
        expenseDate: data.expenseDate ?? new Date(),
        expenseType: "ORDER_EXPENSE",
        category: data.category,
        description: data.description,
        amount: data.amount,
        mode: data.mode,
        notes: data.notes,
        orderExpense: { create: { orderId: order.id } },
      },
    });

    await logAction({
      userId: req.user?.userId,
      action: "expense.added",
      entity: "Expense",
      entityId: expense.id,
      details: { orderId: order.id, amount: data.amount },
    });

    res.status(201).json(expense);
  })
);

export default router;
