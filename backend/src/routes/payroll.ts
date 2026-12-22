import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { asyncHandler, ApiError } from "../utils/asyncHandler";
import { logAction } from "../lib/audit";

const router = Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const payrolls = await prisma.payroll.findMany({
      orderBy: { periodStart: "desc" },
      include: { items: { include: { staff: true } } },
    });
    res.json({ items: payrolls });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const payroll = await prisma.payroll.findUnique({
      where: { id: req.params.id },
      include: {
        items: {
          include: { staff: true, productionEntries: true, advancesApplied: true },
        },
      },
    });
    if (!payroll) throw new ApiError(404, "Payroll period not found.");
    res.json(payroll);
  })
);

// ---------------------------------------------------------------------------
// GENERATE — the core "TAB 3" automation.
//
// For every active staff member:
//   PIECE_RATE   -> Items Done & Gross Earnings are SUMMED from confirmed
//                   ProductionEntry rows in the period that have not already
//                   been pulled into a payroll (never entered manually).
//   MONTHLY_SALARY -> Gross Earnings = configured monthly salary. Attendance
//                   for the period is recorded alongside (30-day / minimum
//                   attendance policy) but no deduction is invented unless
//                   the caller explicitly requests one.
// Unapplied StaffAdvance rows dated within (or before) the period end are
// summed and subtracted to reach Final Payable, and are linked to the
// resulting PayrollItem so they are never counted twice.
// ---------------------------------------------------------------------------
const generateSchema = z.object({
  periodLabel: z.string().min(1, "Please name this payroll period, e.g. September 2026."),
  periodStart: z.coerce.date(),
  periodEnd: z.coerce.date(),
  requiredAttendanceDays: z.number().int().positive().optional(),
});

router.post(
  "/generate",
  asyncHandler(async (req, res) => {
    const data = generateSchema.parse(req.body);
    if (data.periodEnd < data.periodStart) {
      throw new ApiError(400, "The period end date must be after the start date.");
    }

    const staffList = await prisma.staff.findMany({ where: { status: "ACTIVE" } });

    const payroll = await prisma.payroll.create({
      data: { periodLabel: data.periodLabel, periodStart: data.periodStart, periodEnd: data.periodEnd },
    });

    for (const staff of staffList) {
      let grossEarnings = 0;
      let workingDays: number | undefined;
      let attendanceDays: number | undefined;
      let productionEntryIds: string[] = [];

      if (staff.payType === "PIECE_RATE") {
        const entries = await prisma.productionEntry.findMany({
          where: {
            staffId: staff.id,
            isDeleted: false,
            payrollItem: { is: null },
            entryDate: { gte: data.periodStart, lte: data.periodEnd },
          },
        });
        grossEarnings = entries.reduce((s, e) => s + Number(e.earning), 0);
        productionEntryIds = entries.map((e) => e.id);
      } else {
        grossEarnings = Number(staff.monthlySalary ?? 0);
        const attendance = await prisma.attendance.findMany({
          where: { staffId: staff.id, attendanceDate: { gte: data.periodStart, lte: data.periodEnd } },
        });
        workingDays =
          data.requiredAttendanceDays ??
          Math.round((data.periodEnd.getTime() - data.periodStart.getTime()) / 86400000) + 1;
        attendanceDays = attendance.filter((a) => a.present).length;
      }

      // Skip staff with nothing to pay this period (no production, no salary).
      if (grossEarnings === 0 && productionEntryIds.length === 0) continue;

      const advances = await prisma.staffAdvance.findMany({
        where: { staffId: staff.id, isDeleted: false, payrollItemId: null, advanceDate: { lte: data.periodEnd } },
      });
      const advanceTotal = advances.reduce((s, a) => s + Number(a.amount), 0);
      const finalPayable = grossEarnings - advanceTotal;

      const payrollItem = await prisma.payrollItem.create({
        data: {
          payrollId: payroll.id,
          staffId: staff.id,
          payType: staff.payType,
          baseRateOrSalary: staff.payType === "MONTHLY_SALARY" ? staff.monthlySalary ?? 0 : 0,
          workingDays,
          attendanceDays,
          grossEarnings,
          advanceTotal,
          finalPayable,
        },
      });

      if (productionEntryIds.length) {
        await prisma.productionEntry.updateMany({
          where: { id: { in: productionEntryIds } },
          data: {}, // relation set below via connect (Prisma requires per-record update for 1:1 back-relation)
        });
        // Link each production entry to this payroll item (1:1 relation).
        await Promise.all(
          productionEntryIds.map((id) =>
            prisma.productionEntry.update({ where: { id }, data: { payrollItem: { connect: { id: payrollItem.id } } } })
          )
        );
      }
      if (advances.length) {
        await prisma.staffAdvance.updateMany({
          where: { id: { in: advances.map((a) => a.id) } },
          data: { payrollItemId: payrollItem.id },
        });
      }
    }

    await logAction({
      userId: req.user?.userId,
      action: "payroll.processed",
      entity: "Payroll",
      entityId: payroll.id,
      details: { periodLabel: data.periodLabel },
    });

    const result = await prisma.payroll.findUnique({
      where: { id: payroll.id },
      include: { items: { include: { staff: true } } },
    });
    res.status(201).json(result);
  })
);

// ---------------------------------------------------------------------------
// FINAL PAYOUT — record the date/mode/reference a staff member was actually paid
// ---------------------------------------------------------------------------
const payoutSchema = z.object({
  finalPayoutDate: z.coerce.date(),
  paymentMode: z.enum(["CASH", "UPI", "BANK_TRANSFER", "CARD"]),
  paymentReference: z.string().optional(),
});

router.patch(
  "/items/:itemId/payout",
  asyncHandler(async (req, res) => {
    const data = payoutSchema.parse(req.body);
    const item = await prisma.payrollItem.update({
      where: { id: req.params.itemId },
      data: {
        finalPayoutDate: data.finalPayoutDate,
        paymentMode: data.paymentMode,
        paymentReference: data.paymentReference,
        status: "PAID",
      },
    });
    await logAction({
      userId: req.user?.userId,
      action: "payroll.paid",
      entity: "PayrollItem",
      entityId: item.id,
    });
    res.json(item);
  })
);

export default router;
