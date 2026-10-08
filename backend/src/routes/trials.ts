import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router({ mergeParams: true });

// GET /api/orders/:id/trials
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const trials = await prisma.trial.findMany({
      where: { orderId: req.params.id },
      include: { alterations: true },
      orderBy: { trialNumber: "asc" },
    });
    res.json(
      trials.map((t) => ({
        ...t,
        fitNotes: t.fitNotes ? JSON.parse(t.fitNotes) : {},
      }))
    );
  })
);

// POST /api/orders/:id/trials
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      scheduledDate: z.coerce.date().optional(),
      fitNotes: z.record(z.string()).optional(),
      alterationNotes: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "Order not found.");

    const count = await prisma.trial.count({ where: { orderId: req.params.id } });

    const trial = await prisma.trial.create({
      data: {
        orderId: req.params.id,
        trialNumber: count + 1,
        scheduledDate: data.scheduledDate,
        fitNotes: data.fitNotes ? JSON.stringify(data.fitNotes) : null,
        alterationNotes: data.alterationNotes,
      },
    });

    await logAction({ userId: req.user?.userId, action: "trial.created", entity: "Order", entityId: req.params.id });
    res.status(201).json({ ...trial, fitNotes: trial.fitNotes ? JSON.parse(trial.fitNotes) : {} });
  })
);

// PATCH /api/orders/:id/trials/:trialId
router.patch(
  "/:trialId",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      status: z.enum(["SCHEDULED", "DONE", "CANCELLED"]).optional(),
      scheduledDate: z.coerce.date().optional(),
      conductedDate: z.coerce.date().optional(),
      fitNotes: z.record(z.string()).optional(),
      alterationNotes: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const trial = await prisma.trial.findUnique({ where: { id: req.params.trialId } });
    if (!trial || trial.orderId !== req.params.id) throw new ApiError(404, "Trial not found.");

    const updated = await prisma.trial.update({
      where: { id: req.params.trialId },
      data: {
        status: data.status,
        scheduledDate: data.scheduledDate,
        conductedDate: data.conductedDate ?? (data.status === "DONE" ? new Date() : undefined),
        fitNotes: data.fitNotes ? JSON.stringify(data.fitNotes) : undefined,
        alterationNotes: data.alterationNotes,
      },
      include: { alterations: true },
    });

    res.json({ ...updated, fitNotes: updated.fitNotes ? JSON.parse(updated.fitNotes) : {} });
  })
);

// POST /api/orders/:id/trials/:trialId/alterations
router.post(
  "/:trialId/alterations",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      description: z.string().min(1),
      measurement: z.string().optional(),
      change: z.string().optional(),
    });

    const data = schema.parse(req.body);
    const trial = await prisma.trial.findUnique({ where: { id: req.params.trialId } });
    if (!trial || trial.orderId !== req.params.id) throw new ApiError(404, "Trial not found.");

    const alteration = await prisma.alteration.create({
      data: { ...data, trialId: req.params.trialId },
    });

    res.status(201).json(alteration);
  })
);

// PATCH /api/orders/:id/trials/:trialId/alterations/:altId
router.patch(
  "/:trialId/alterations/:altId",
  asyncHandler(async (req, res) => {
    const schema = z.object({ status: z.enum(["PENDING", "DONE"]) });
    const data = schema.parse(req.body);

    const alteration = await prisma.alteration.update({
      where: { id: req.params.altId },
      data: {
        status: data.status,
        completedAt: data.status === "DONE" ? new Date() : undefined,
      },
    });

    res.json(alteration);
  })
);

export default router;
