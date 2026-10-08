import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router({ mergeParams: true });

const designSchema = z.object({
  garmentType: z.string().min(1),
  garmentLabel: z.string().optional(),
  config: z.record(z.unknown()),
  measurements: z.record(z.unknown()).optional(),
  measurementUnit: z.enum(["cm", "inch"]).default("cm"),
  handwork: z.array(z.string()).optional(),
  embroidery: z.array(z.string()).optional(),
  sketchData: z.string().optional(),
  referenceImages: z.array(z.string()).optional(),
  specialNotes: z.string().optional(),
  isFinal: z.boolean().optional(),
  customerApproved: z.boolean().optional(),
});

// GET /api/orders/:id/design
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "Order not found.");

    const design = await prisma.orderDesign.findUnique({ where: { orderId: req.params.id } });
    if (!design) return res.json(null);

    res.json({
      ...design,
      config: JSON.parse(design.config),
      measurements: design.measurements ? JSON.parse(design.measurements) : null,
      handwork: design.handwork ? JSON.parse(design.handwork) : [],
      embroidery: design.embroidery ? JSON.parse(design.embroidery) : [],
      referenceImages: design.referenceImages ? JSON.parse(design.referenceImages) : [],
    });
  })
);

// POST /api/orders/:id/design — create or update (upsert)
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = designSchema.parse(req.body);
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "Order not found.");

    const design = await prisma.orderDesign.upsert({
      where: { orderId: req.params.id },
      create: {
        orderId: req.params.id,
        garmentType: data.garmentType,
        garmentLabel: data.garmentLabel,
        config: JSON.stringify(data.config),
        measurements: data.measurements ? JSON.stringify(data.measurements) : null,
        measurementUnit: data.measurementUnit,
        handwork: data.handwork ? JSON.stringify(data.handwork) : null,
        embroidery: data.embroidery ? JSON.stringify(data.embroidery) : null,
        sketchData: data.sketchData,
        referenceImages: data.referenceImages ? JSON.stringify(data.referenceImages) : null,
        specialNotes: data.specialNotes,
        isFinal: data.isFinal ?? false,
        customerApproved: data.customerApproved ?? false,
        approvedAt: data.customerApproved ? new Date() : undefined,
      },
      update: {
        garmentType: data.garmentType,
        garmentLabel: data.garmentLabel,
        config: JSON.stringify(data.config),
        measurements: data.measurements ? JSON.stringify(data.measurements) : null,
        measurementUnit: data.measurementUnit,
        handwork: data.handwork ? JSON.stringify(data.handwork) : null,
        embroidery: data.embroidery ? JSON.stringify(data.embroidery) : null,
        sketchData: data.sketchData,
        referenceImages: data.referenceImages ? JSON.stringify(data.referenceImages) : null,
        specialNotes: data.specialNotes,
        isFinal: data.isFinal,
        customerApproved: data.customerApproved,
        approvedAt: data.customerApproved ? new Date() : undefined,
        versionNumber: { increment: 1 },
      },
    });

    await logAction({
      userId: req.user?.userId,
      action: "design.saved",
      entity: "OrderDesign",
      entityId: design.id,
      details: { orderId: req.params.id, garmentType: data.garmentType },
    });

    res.status(201).json({
      ...design,
      config: JSON.parse(design.config),
      measurements: design.measurements ? JSON.parse(design.measurements) : null,
      handwork: design.handwork ? JSON.parse(design.handwork) : [],
      embroidery: design.embroidery ? JSON.parse(design.embroidery) : [],
      referenceImages: design.referenceImages ? JSON.parse(design.referenceImages) : [],
    });
  })
);

export default router;
