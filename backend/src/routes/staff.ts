import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { nextStaffCode } from "../lib/ids";
import { logAction } from "../lib/audit";

const router = Router();

const staffSchema = z.object({
  name: z.string().min(1, "Staff name is required."),
  phone: z.string().optional(),
  address: z.string().optional(),
  joiningDate: z.coerce.date().optional(),
  payType: z.enum(["MONTHLY_SALARY", "PIECE_RATE"]),
  monthlySalary: z.number().nonnegative().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  rates: z.array(z.object({ itemName: z.string().min(1), rate: z.number().nonnegative() })).optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { search, payType, status } = req.query as Record<string, string>;
    const where: any = {};
    if (payType) where.payType = payType;
    if (status) where.status = status;
    if (search) {
      where.OR = [{ name: { contains: search } }, { staffCode: { contains: search } }];
    }
    const staff = await prisma.staff.findMany({ where, include: { rates: true }, orderBy: { name: "asc" } });
    res.json({ items: staff });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const staff = await prisma.staff.findUnique({
      where: { id: req.params.id },
      include: {
        rates: true,
        production: { where: { isDeleted: false }, orderBy: { entryDate: "desc" }, take: 50 },
        advances: { where: { isDeleted: false }, orderBy: { advanceDate: "desc" } },
      },
    });
    if (!staff) throw new ApiError(404, "Staff member not found.");
    res.json(staff);
  })
);

router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = staffSchema.parse(req.body);
    const staffCode = await nextStaffCode();
    const staff = await prisma.staff.create({
      data: {
        staffCode,
        name: data.name,
        phone: data.phone,
        address: data.address,
        joiningDate: data.joiningDate ?? new Date(),
        payType: data.payType,
        monthlySalary: data.payType === "MONTHLY_SALARY" ? data.monthlySalary ?? 0 : undefined,
        status: data.status,
        rates: data.rates ? { create: data.rates } : undefined,
      },
      include: { rates: true },
    });
    await logAction({ userId: req.user?.userId, action: "staff.created", entity: "Staff", entityId: staff.id });
    res.status(201).json(staff);
  })
);

router.put(
  "/:id",
  asyncHandler(async (req, res) => {
    const data = staffSchema.partial().parse(req.body);
    const staff = await prisma.staff.update({
      where: { id: req.params.id },
      data: {
        name: data.name,
        phone: data.phone,
        address: data.address,
        payType: data.payType,
        monthlySalary: data.monthlySalary,
        status: data.status,
      },
    });
    await logAction({ userId: req.user?.userId, action: "staff.updated", entity: "Staff", entityId: staff.id });
    res.json(staff);
  })
);

// Configure/replace piece rates for a staff member
router.put(
  "/:id/rates",
  asyncHandler(async (req, res) => {
    const rates = z.array(z.object({ itemName: z.string().min(1), rate: z.number().nonnegative() })).parse(req.body.rates);
    await prisma.staffRate.deleteMany({ where: { staffId: req.params.id } });
    await prisma.staffRate.createMany({ data: rates.map((r) => ({ ...r, staffId: req.params.id })) });
    const updated = await prisma.staffRate.findMany({ where: { staffId: req.params.id } });
    await logAction({ userId: req.user?.userId, action: "staff.rates_updated", entity: "Staff", entityId: req.params.id });
    res.json({ items: updated });
  })
);

export default router;
