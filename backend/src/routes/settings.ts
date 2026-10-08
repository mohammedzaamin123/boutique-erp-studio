import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    let settings = await prisma.businessSettings.findUnique({ where: { id: "default" } });
    if (!settings) settings = await prisma.businessSettings.create({ data: { id: "default" } });
    res.json(settings);
  })
);

const settingsSchema = z.object({
  businessName: z.string().min(1).optional(),
  logoUrl: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  currency: z.string().optional(),
  dateFormat: z.string().optional(),
  orderPrefix: z.string().optional(),
  billPrefix: z.string().optional(),
  staffPrefix: z.string().optional(),
  customerPrefix: z.string().optional(),
});

router.put(
  "/",
  asyncHandler(async (req, res) => {
    const data = settingsSchema.parse(req.body);
    const settings = await prisma.businessSettings.upsert({
      where: { id: "default" },
      update: { ...data, email: data.email || undefined },
      create: { id: "default", ...data, email: data.email || undefined },
    });
    await logAction({ userId: req.user?.userId, action: "settings.updated", entity: "BusinessSettings", entityId: "default" });
    res.json(settings);
  })
);

export default router;
