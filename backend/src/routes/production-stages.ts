import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router({ mergeParams: true });

export const PRODUCTION_STAGES = [
  "DESIGN_CONFIRMED",
  "FABRIC_RECEIVED",
  "CUTTING",
  "STITCHING",
  "HANDWORK",
  "FINISHING",
  "TRIAL_READY",
  "ALTERATION",
  "QC",
  "READY",
  "DELIVERED",
] as const;

// GET /api/orders/:id/production — returns all stages with their status
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "Order not found.");

    const logs = await prisma.productionLog.findMany({
      where: { orderId: req.params.id },
      orderBy: { createdAt: "asc" },
    });

    // Return all stages, filling in defaults for stages not yet in the DB
    const stageMap = new Map(logs.map((l) => [l.stage, l]));
    const stages = PRODUCTION_STAGES.map((stage) => {
      const log = stageMap.get(stage);
      return {
        stage,
        status: log?.status ?? "PENDING",
        notes: log?.notes ?? null,
        updatedBy: log?.updatedBy ?? null,
        stageDate: log?.stageDate ?? null,
        updatedAt: log?.updatedAt ?? null,
      };
    });

    res.json(stages);
  })
);

// PATCH /api/orders/:id/production/:stage
router.patch(
  "/:stage",
  asyncHandler(async (req, res) => {
    const schema = z.object({
      status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"]),
      notes: z.string().optional(),
      stageDate: z.coerce.date().optional(),
    });

    const { stage } = req.params;
    if (!PRODUCTION_STAGES.includes(stage as any)) {
      throw new ApiError(400, `Invalid stage: ${stage}`);
    }

    const data = schema.parse(req.body);
    const order = await prisma.order.findFirst({ where: { id: req.params.id, isDeleted: false } });
    if (!order) throw new ApiError(404, "Order not found.");

    const log = await prisma.productionLog.upsert({
      where: { orderId_stage: { orderId: req.params.id, stage } },
      create: {
        orderId: req.params.id,
        stage,
        status: data.status,
        notes: data.notes,
        updatedBy: req.user?.userId,
        stageDate: data.stageDate ?? (data.status === "DONE" ? new Date() : undefined),
      },
      update: {
        status: data.status,
        notes: data.notes,
        updatedBy: req.user?.userId,
        stageDate: data.stageDate ?? (data.status === "DONE" ? new Date() : undefined),
      },
    });

    await logAction({
      userId: req.user?.userId,
      action: `production.${stage.toLowerCase()}.${data.status.toLowerCase()}`,
      entity: "Order",
      entityId: req.params.id,
    });

    // Auto-update order status based on production stage
    if (stage === "DELIVERED" && data.status === "DONE") {
      await prisma.order.update({ where: { id: req.params.id }, data: { status: "DELIVERED" } });
    } else if (["STITCHING", "HANDWORK", "CUTTING"].includes(stage) && data.status === "IN_PROGRESS") {
      await prisma.order.update({ where: { id: req.params.id }, data: { status: "IN_PROGRESS" } });
    } else if (stage === "READY" && data.status === "DONE") {
      await prisma.order.update({ where: { id: req.params.id }, data: { status: "READY" } });
    }

    res.json(log);
  })
);

export default router;
