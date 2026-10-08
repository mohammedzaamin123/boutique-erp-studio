import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";

const router = Router({ mergeParams: true });

// GET /api/customers/:id/measurements
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const profiles = await prisma.measurementProfile.findMany({
      where: { customerId: req.params.id },
      orderBy: { createdAt: "desc" },
    });
    res.json(
      profiles.map((p) => ({
        ...p,
        values: JSON.parse(p.values),
      }))
    );
  })
);

// POST /api/customers/:id/measurements
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      garmentType: z.string().min(1),
      label: z.string().optional(),
      values: z.record(z.union([z.string(), z.number()])),
      unit: z.enum(["cm", "inch"]).default("cm"),
      notes: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const customer = await prisma.customer.findUnique({ where: { id: req.params.id } });
    if (!customer) throw new ApiError(404, "Customer not found.");

    const profile = await prisma.measurementProfile.create({
      data: {
        customerId: req.params.id,
        garmentType: data.garmentType,
        label: data.label ?? `${new Date().toLocaleDateString("en-IN", { month: "short", year: "numeric" })} — ${data.garmentType}`,
        values: JSON.stringify(data.values),
        unit: data.unit,
        notes: data.notes,
      },
    });

    res.status(201).json({ ...profile, values: JSON.parse(profile.values) });
  })
);

export default router;
