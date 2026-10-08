import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { nextCustomerCode } from "../lib/ids";
import { logAction } from "../lib/audit";

const router = Router();

const customerSchema = z.object({
  name: z.string().min(1, "Customer name is required."),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  gender: z.enum(["MALE", "FEMALE"]).optional(),
  customerType: z.enum(["CLIENT", "VENDOR"]).default("CLIENT"),
  address: z.string().optional(),
  notes: z.string().optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, customerType, page = "1", pageSize = "25" } = req.query as Record<string, string>;
    const take = Math.min(Number(pageSize) || 25, 100);
    const skip = (Math.max(Number(page) || 1, 1) - 1) * take;

    const where: any = { isActive: true };
    if (customerType) where.customerType = customerType;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { phone: { contains: search } },
        { customerCode: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.customer.findMany({ where, orderBy: { createdAt: "desc" }, take, skip }),
      prisma.customer.count({ where }),
    ]);

    res.json({ items, total, page: Number(page), pageSize: take });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const customer = await prisma.customer.findUnique({
      where: { id: req.params.id },
      include: {
        orders: {
          where: { isDeleted: false },
          orderBy: { orderDate: "desc" },
          include: { payments: { where: { isDeleted: false } } },
        },
      },
    });
    if (!customer) throw new ApiError(404, "Customer not found.");

    const totalOrders = customer.orders.length;
    const totalBilling = customer.orders.reduce((s, o) => s + Number(o.billAmount), 0);
    const totalPaid = customer.orders.reduce(
      (s, o) => s + o.payments.reduce((ps, p) => ps + Number(p.amount), 0),
      0
    );
    const outstandingBalance = totalBilling - totalPaid;
    const lastOrder = customer.orders[0] ?? null;

    res.json({
      ...customer,
      summary: { totalOrders, totalBilling, totalPaid, outstandingBalance, lastOrder: lastOrder?.orderDate ?? null },
    });
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = customerSchema.parse(req.body);
    const customerCode = await nextCustomerCode();
    const customer = await prisma.customer.create({
      data: { ...data, email: data.email || undefined, customerCode },
    });
    await logAction({ userId: req.user?.userId, action: "customer.created", entity: "Customer", entityId: customer.id });
    res.status(201).json(customer);
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = customerSchema.partial().parse(req.body);
    const customer = await prisma.customer.update({
      where: { id: req.params.id },
      data: { ...data, email: data.email || undefined },
    });
    await logAction({ userId: req.user?.userId, action: "customer.updated", entity: "Customer", entityId: customer.id });
    res.json(customer);
  })
);

router.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await prisma.customer.update({ where: { id: req.params.id }, data: { isActive: false } });
    await logAction({ userId: req.user?.userId, action: "customer.deactivated", entity: "Customer", entityId: req.params.id });
    res.status(204).send();
  })
);

export default router;
