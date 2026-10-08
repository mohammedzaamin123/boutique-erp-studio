import { Router } from "express";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { resolveRange, RangeKey } from "../lib/dateRange";

const router = Router();

function getRange(req: any) {
  const { range, from, to } = req.query as Record<string, string>;
  return resolveRange((range as RangeKey) ?? "this_month", from, to);
}

/** Converts an array of flat objects into a downloadable CSV response. */
function sendCsv(res: any, filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    return res.send("No data for the selected filters\n");
  }
  const headers = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers.join(","), ...rows.map((r) => headers.map((h) => escape(r[h])).join(","))].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(csv);
}

function wantsCsv(req: any) {
  return (req.query.format as string) === "csv";
}

// 1. Sales Report — invoiced vs collected by order
router.get(
  "/sales",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const orders = await prisma.order.findMany({
      where: { isDeleted: false, orderDate: { gte: start, lte: end } },
      include: { customer: true, payments: { where: { isDeleted: false } } },
      orderBy: { orderDate: "desc" },
    });
    const rows = orders.map((o) => {
      const paid = o.payments.reduce((s, p) => s + Number(p.amount), 0);
      return {
        orderNumber: o.orderNumber,
        date: o.orderDate.toISOString().slice(0, 10),
        customer: o.customer.name,
        billAmount: Number(o.billAmount),
        collected: paid,
        balance: Number(o.billAmount) - paid,
        status: o.status,
      };
    });
    if (wantsCsv(req)) return sendCsv(res, "sales-report.csv", rows);
    res.json({ items: rows });
  })
);

// 2. Orders Report
router.get(
  "/orders",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const orders = await prisma.order.findMany({
      where: { isDeleted: false, orderDate: { gte: start, lte: end } },
      include: { customer: true, items: true },
      orderBy: { orderDate: "desc" },
    });
    const rows = orders.map((o) => ({
      orderNumber: o.orderNumber,
      date: o.orderDate.toISOString().slice(0, 10),
      customer: o.customer.name,
      jobs: o.items.map((i) => i.itemName).join("; "),
      deliveryDate: o.deliveryDate?.toISOString().slice(0, 10) ?? "",
      status: o.status,
    }));
    if (wantsCsv(req)) return sendCsv(res, "orders-report.csv", rows);
    res.json({ items: rows });
  })
);

// 3. Customer Outstanding Report
router.get(
  "/customer-outstanding",
  asyncHandler(async (req, res) => {
    const customers = await prisma.customer.findMany({
      where: { isActive: true },
      include: { orders: { where: { isDeleted: false }, include: { payments: { where: { isDeleted: false } } } } },
    });
    const rows = customers
      .map((c) => {
        const billing = c.orders.reduce((s, o) => s + Number(o.billAmount), 0);
        const paid = c.orders.reduce((s, o) => s + o.payments.reduce((ps, p) => ps + Number(p.amount), 0), 0);
        return { customer: c.name, phone: c.phone ?? "", totalBilling: billing, totalPaid: paid, outstanding: billing - paid };
      })
      .filter((r) => r.outstanding > 0)
      .sort((a, b) => b.outstanding - a.outstanding);
    if (wantsCsv(req)) return sendCsv(res, "customer-outstanding.csv", rows);
    res.json({ items: rows });
  })
);

// 4. Payment Report
router.get(
  "/payments",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const payments = await prisma.payment.findMany({
      where: { isDeleted: false, paymentDate: { gte: start, lte: end } },
      include: { order: { include: { customer: true } } },
      orderBy: { paymentDate: "desc" },
    });
    const rows = payments.map((p) => ({
      date: p.paymentDate.toISOString().slice(0, 10),
      orderNumber: p.order.orderNumber,
      customer: p.order.customer.name,
      amount: Number(p.amount),
      mode: p.mode,
      reference: p.reference ?? "",
    }));
    if (wantsCsv(req)) return sendCsv(res, "payment-report.csv", rows);
    res.json({ items: rows });
  })
);

// 5. Expense Report
router.get(
  "/expenses",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const expenses = await prisma.expense.findMany({
      where: { isDeleted: false, expenseDate: { gte: start, lte: end } },
      orderBy: { expenseDate: "desc" },
    });
    const rows = expenses.map((e) => ({
      date: e.expenseDate.toISOString().slice(0, 10),
      type: e.expenseType,
      category: e.category,
      description: e.description ?? "",
      amount: Number(e.amount),
      mode: e.mode,
    }));
    if (wantsCsv(req)) return sendCsv(res, "expense-report.csv", rows);
    res.json({ items: rows });
  })
);

// 6. Staff Production Report
router.get(
  "/staff-production",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const entries = await prisma.productionEntry.findMany({
      where: { isDeleted: false, entryDate: { gte: start, lte: end } },
      include: { staff: true },
      orderBy: { entryDate: "desc" },
    });
    const rows = entries.map((e) => ({
      date: e.entryDate.toISOString().slice(0, 10),
      worker: e.staff.name,
      item: e.itemName,
      rate: Number(e.pieceRate),
      quantity: Number(e.quantity),
      earning: Number(e.earning),
      status: e.status,
    }));
    if (wantsCsv(req)) return sendCsv(res, "staff-production-report.csv", rows);
    res.json({ items: rows });
  })
);

// 7. Staff Earnings Report (aggregated by staff)
router.get(
  "/staff-earnings",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const entries = await prisma.productionEntry.findMany({
      where: { isDeleted: false, entryDate: { gte: start, lte: end } },
      include: { staff: true },
    });
    const map = new Map<string, { name: string; pieces: number; earnings: number }>();
    for (const e of entries) {
      const cur = map.get(e.staffId) ?? { name: e.staff.name, pieces: 0, earnings: 0 };
      cur.pieces += Number(e.quantity);
      cur.earnings += Number(e.earning);
      map.set(e.staffId, cur);
    }
    const rows = Array.from(map.values()).sort((a, b) => b.earnings - a.earnings);
    if (wantsCsv(req)) return sendCsv(res, "staff-earnings-report.csv", rows);
    res.json({ items: rows });
  })
);

// 8. Payroll Report
router.get(
  "/payroll",
  asyncHandler(async (req, res) => {
    const items = await prisma.payrollItem.findMany({
      include: { staff: true, payroll: true },
      orderBy: { createdAt: "desc" },
    });
    const rows = items.map((i) => ({
      period: i.payroll.periodLabel,
      staff: i.staff.name,
      payType: i.payType,
      grossEarnings: Number(i.grossEarnings),
      advances: Number(i.advanceTotal),
      finalPayable: Number(i.finalPayable),
      status: i.status,
      payoutDate: i.finalPayoutDate?.toISOString().slice(0, 10) ?? "",
    }));
    if (wantsCsv(req)) return sendCsv(res, "payroll-report.csv", rows);
    res.json({ items: rows });
  })
);

// 9. Staff Advance Report
router.get(
  "/staff-advances",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const advances = await prisma.staffAdvance.findMany({
      where: { isDeleted: false, advanceDate: { gte: start, lte: end } },
      include: { staff: true },
      orderBy: { advanceDate: "desc" },
    });
    const rows = advances.map((a) => ({
      date: a.advanceDate.toISOString().slice(0, 10),
      staff: a.staff.name,
      amount: Number(a.amount),
      mode: a.mode,
      notes: a.notes ?? "",
    }));
    if (wantsCsv(req)) return sendCsv(res, "staff-advance-report.csv", rows);
    res.json({ items: rows });
  })
);

// 10. Monthly Profit Report
router.get(
  "/monthly-profit",
  asyncHandler(async (req, res) => {
    const payments = await prisma.payment.findMany({ where: { isDeleted: false } });
    const expenses = await prisma.expense.findMany({ where: { isDeleted: false } });
    const map = new Map<string, { revenue: number; expenses: number }>();
    for (const p of payments) {
      const key = p.paymentDate.toISOString().slice(0, 7);
      const cur = map.get(key) ?? { revenue: 0, expenses: 0 };
      cur.revenue += Number(p.amount);
      map.set(key, cur);
    }
    for (const e of expenses) {
      const key = e.expenseDate.toISOString().slice(0, 7);
      const cur = map.get(key) ?? { revenue: 0, expenses: 0 };
      cur.expenses += Number(e.amount);
      map.set(key, cur);
    }
    const rows = Array.from(map.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([month, v]) => ({ month, revenue: v.revenue, expenses: v.expenses, profit: v.revenue - v.expenses }));
    if (wantsCsv(req)) return sendCsv(res, "monthly-profit-report.csv", rows);
    res.json({ items: rows });
  })
);

// 11. Cash Flow Report
router.get(
  "/cash-flow",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const [payments, expenses, advances] = await Promise.all([
      prisma.payment.findMany({ where: { isDeleted: false, paymentDate: { gte: start, lte: end } } }),
      prisma.expense.findMany({ where: { isDeleted: false, expenseDate: { gte: start, lte: end } } }),
      prisma.staffAdvance.findMany({ where: { isDeleted: false, advanceDate: { gte: start, lte: end } } }),
    ]);
    const map = new Map<string, { cashIn: number; cashOut: number }>();
    for (const p of payments) {
      const key = p.paymentDate.toISOString().slice(0, 10);
      const cur = map.get(key) ?? { cashIn: 0, cashOut: 0 };
      cur.cashIn += Number(p.amount);
      map.set(key, cur);
    }
    for (const e of expenses) {
      const key = e.expenseDate.toISOString().slice(0, 10);
      const cur = map.get(key) ?? { cashIn: 0, cashOut: 0 };
      cur.cashOut += Number(e.amount);
      map.set(key, cur);
    }
    for (const a of advances) {
      const key = a.advanceDate.toISOString().slice(0, 10);
      const cur = map.get(key) ?? { cashIn: 0, cashOut: 0 };
      cur.cashOut += Number(a.amount);
      map.set(key, cur);
    }
    const rows = Array.from(map.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, v]) => ({ date, cashIn: v.cashIn, cashOut: v.cashOut, net: v.cashIn - v.cashOut }));
    if (wantsCsv(req)) return sendCsv(res, "cash-flow-report.csv", rows);
    res.json({ items: rows });
  })
);

// 12. Order Profitability Report
router.get(
  "/order-profitability",
  asyncHandler(async (req, res) => {
    const { start, end } = getRange(req);
    const orders = await prisma.order.findMany({
      where: { isDeleted: false, orderDate: { gte: start, lte: end } },
      include: { customer: true, expenses: { include: { expense: true } } },
    });
    const rows = orders.map((o) => {
      const orderExpenses = o.expenses.reduce((s, e) => s + Number(e.expense.amount), 0);
      return {
        orderNumber: o.orderNumber,
        customer: o.customer.name,
        revenue: Number(o.billAmount),
        expenses: orderExpenses,
        estimatedProfit: Number(o.billAmount) - orderExpenses,
      };
    });
    if (wantsCsv(req)) return sendCsv(res, "order-profitability-report.csv", rows);
    res.json({ items: rows });
  })
);

export default router;
