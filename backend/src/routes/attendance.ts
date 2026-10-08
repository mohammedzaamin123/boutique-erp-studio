import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";

const router = Router();

const markSchema = z.object({
  staffId: z.string().min(1),
  attendanceDate: z.coerce.date(),
  present: z.boolean().default(true),
  notes: z.string().optional(),
});

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { staffId, dateFrom, dateTo } = req.query as Record<string, string>;
    const where: any = {};
    if (staffId) where.staffId = staffId;
    if (dateFrom || dateTo) {
      where.attendanceDate = {};
      if (dateFrom) where.attendanceDate.gte = new Date(dateFrom);
      if (dateTo) where.attendanceDate.lte = new Date(dateTo);
    }
    const items = await prisma.attendance.findMany({ where, orderBy: { attendanceDate: "desc" } });
    res.json({ items });
  })
);

// Upsert — one attendance record per staff per day.
router.post(
  "/",
  asyncHandler(async (req, res) => {
    const data = markSchema.parse(req.body);
    const record = await prisma.attendance.upsert({
      where: { staffId_attendanceDate: { staffId: data.staffId, attendanceDate: data.attendanceDate } },
      update: { present: data.present, notes: data.notes },
      create: data,
    });
    res.json(record);
  })
);

export default router;
