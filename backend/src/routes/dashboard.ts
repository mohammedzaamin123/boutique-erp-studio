import { Router } from "express";
import { format } from "date-fns";
import { prisma } from "../lib/prisma";
import { asyncHandler } from "../utils/asyncHandler";
import { resolveRange, previousRange, pctChange, RangeKey } from "../lib/dateRange";

const router = Router();

function getRangeFromQuery(req: any) {
  const { range, from, to } = req.query as Record<string, string>;
  return resolveRange((range as RangeKey) ?? "this_month", from, to);
}

router.get(
  "/kpis",
  asyncHandler(async (req, res) => {
    const { start, end } = getRangeFromQuery(req);
    const { start: prevStart, end: prevEnd } = previousRange(start, end);

    async function totalsFor(rangeStart: Date, rangeEnd: Date) {
      const [payments, expenses, orders] = await Promise.all([
        prisma.payment.aggregate({
          where: { isDeleted: false, paymentDate: { gte: rangeStart, lte: rangeEnd } },
          _sum: { amount: true },
        }),
        prisma.expense.aggregate({
          where: { isDeleted: false, expenseDate: { gte: rangeStart, lte: rangeEnd } },
          _sum: { amount: true },
        }),
        prisma.order.findMany({
          where: { isDeleted: false, orderDate: { gte: rangeStart, lte: rangeEnd } },
          select: { status: true, billAmount: true },
        }),
      ]);

      const collected = Number(payments._sum.amount ?? 0);
      const totalExpenses = Number(expenses._sum.amount ?? 0);
      const billing = orders.reduce((s, o) => s + Number(o.billAmount), 0);
      const pending = orders.filter((o) => o.status === "PENDING" || o.status === "IN_PROGRESS" || o.status === "READY").length;
      const delivered = orders.filter((o) => o.status === "DELIVERED").length;

      return {
        collected,
        billing,
        totalExpenses,
        netProfit: billing - totalExpenses,
        orderCount: orders.length,
        pending,
        delivered,
      };
    }

    // Run period totals AND business-wide outstanding balance aggregates in one parallel batch
    const [current, previous, allBilled, allPaid] = await Promise.all([
      totalsFor(start, end),
      totalsFor(prevStart, prevEnd),
      prisma.order.aggregate({ where: { isDeleted: false }, _sum: { billAmount: true } }),
      prisma.payment.aggregate({
        where: { isDeleted: false, order: { isDeleted: false } },
        _sum: { amount: true },
      }),
    ]);

    const outstandingBalance = Number(allBilled._sum.billAmount ?? 0) - Number(allPaid._sum.amount ?? 0);

    res.json({
      range: { start, end },
      cards: {
        totalSalesCollected: { value: current.collected, change: pctChange(current.collected, previous.collected) },
        totalBilling: { value: current.billing, change: pctChange(current.billing, previous.billing) },
        totalExpenses: { value: current.totalExpenses, change: pctChange(current.totalExpenses, previous.totalExpenses) },
        netProfit: { value: current.netProfit, change: pctChange(current.netProfit, previous.netProfit) },
        outstandingBalance: { value: outstandingBalance, change: null },
        orders: { value: current.orderCount, change: pctChange(current.orderCount, previous.orderCount) },
        pendingOrders: { value: current.pending, change: null },
        deliveredOrders: { value: current.delivered, change: null },
      },
    });
  })
);

router.get(
  "/charts",
  asyncHandler(async (req, res) => {
    const { start, end } = getRangeFromQuery(req);

    const [payments, expenses, orders, production, staffList] = await Promise.all([
      prisma.payment.findMany({
        where: { isDeleted: false, paymentDate: { gte: start, lte: end } },
        select: { paymentDate: true, amount: true, mode: true },
      }),
      prisma.expense.findMany({
        where: { isDeleted: false, expenseDate: { gte: start, lte: end } },
        select: { expenseDate: true, amount: true, category: true, mode: true },
      }),
      prisma.order.findMany({
        where: { isDeleted: false, orderDate: { gte: start, lte: end } },
        select: {
          orderDate: true,
          status: true,
          billAmount: true,
          customerId: true,
          items: { select: { itemName: true, amount: true, quantity: true } },
        },
      }),
      prisma.productionEntry.findMany({
        where: { isDeleted: false, entryDate: { gte: start, lte: end } },
        select: {
          entryDate: true,
          quantity: true,
          earning: true,
          staffId: true,
          itemName: true,
          staff: { select: { name: true } },
        },
      }),
      prisma.staff.findMany({
        where: { status: "ACTIVE" },
        select: { id: true, name: true, payType: true },
      }),
    ]);

    const byDay = <T,>(rows: T[], dateOf: (r: T) => Date, valueOf: (r: T) => number) => {
      const map = new Map<string, number>();
      for (const r of rows) {
        const key = format(dateOf(r), "yyyy-MM-dd");
        map.set(key, (map.get(key) ?? 0) + valueOf(r));
      }
      return Array.from(map.entries())
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([date, value]) => ({ date, value: Number(value.toFixed(2)) }));
    };

    const revenueTrend = byDay(payments, (p) => p.paymentDate, (p) => Number(p.amount));
    const expenseTrend = byDay(expenses, (e) => e.expenseDate, (e) => Number(e.amount));

    // Profit trend merges revenue + expense series by date.
    const profitMap = new Map<string, { revenue: number; expenses: number }>();
    for (const r of revenueTrend) profitMap.set(r.date, { revenue: r.value, expenses: 0 });
    for (const e of expenseTrend) {
      const existing = profitMap.get(e.date) ?? { revenue: 0, expenses: 0 };
      existing.expenses = e.value;
      profitMap.set(e.date, existing);
    }
    const profitTrend = Array.from(profitMap.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([date, v]) => ({ date, revenue: v.revenue, expenses: v.expenses, profit: Number((v.revenue - v.expenses).toFixed(2)) }));

    const expenseByCategory = Object.entries(
      expenses.reduce<Record<string, number>>((acc, e) => {
        acc[e.category] = (acc[e.category] ?? 0) + Number(e.amount);
        return acc;
      }, {})
    ).map(([category, value]) => ({ category, value }));

    const expenseByPaymentMode = Object.entries(
      expenses.reduce<Record<string, number>>((acc, e) => {
        acc[e.mode] = (acc[e.mode] ?? 0) + Number(e.amount);
        return acc;
      }, {})
    ).map(([mode, value]) => ({ mode, value }));

    const orderStatusBreakdown = Object.entries(
      orders.reduce<Record<string, number>>((acc, o) => {
        acc[o.status] = (acc[o.status] ?? 0) + 1;
        return acc;
      }, {})
    ).map(([status, count]) => ({ status, count }));

    const paymentModeBreakdown = Object.entries(
      payments.reduce<Record<string, number>>((acc, p) => {
        acc[p.mode] = (acc[p.mode] ?? 0) + Number(p.amount);
        return acc;
      }, {})
    ).map(([mode, value]) => ({ mode, value }));

    const jobTypeDistribution = Object.entries(
      orders
        .flatMap((o) => o.items)
        .reduce<Record<string, number>>((acc, i) => {
          acc[i.itemName] = (acc[i.itemName] ?? 0) + Number(i.quantity);
          return acc;
        }, {})
    ).map(([itemName, quantity]) => ({ itemName, quantity }));

    const productionTrend = byDay(production, (p) => p.entryDate, (p) => Number(p.quantity));

    const staffProduction = Object.values(
      production.reduce<Record<string, { staffId: string; name: string; pieces: number; earnings: number }>>((acc, p) => {
        const key = p.staffId;
        if (!acc[key]) acc[key] = { staffId: key, name: p.staff.name, pieces: 0, earnings: 0 };
        acc[key].pieces += Number(p.quantity);
        acc[key].earnings += Number(p.earning);
        return acc;
      }, {})
    ).sort((a, b) => b.pieces - a.pieces);

    // Customer revenue / outstanding (business-wide, not range-scoped, for a stable leaderboard)
    const allOrders = await prisma.order.findMany({
      where: { isDeleted: false },
      include: { customer: true, payments: { where: { isDeleted: false } } },
    });
    const byCustomer = new Map<string, { name: string; billing: number; paid: number }>();
    for (const o of allOrders) {
      const key = o.customerId;
      const paid = o.payments.reduce((s, p) => s + Number(p.amount), 0);
      const entry = byCustomer.get(key) ?? { name: o.customer.name, billing: 0, paid: 0 };
      entry.billing += Number(o.billAmount);
      entry.paid += paid;
      byCustomer.set(key, entry);
    }
    const customerRevenue = Array.from(byCustomer.values())
      .sort((a, b) => b.billing - a.billing)
      .slice(0, 10)
      .map((c) => ({ name: c.name, revenue: c.billing }));
    const outstandingCustomers = Array.from(byCustomer.values())
      .map((c) => ({ name: c.name, outstanding: c.billing - c.paid }))
      .filter((c) => c.outstanding > 0)
      .sort((a, b) => b.outstanding - a.outstanding)
      .slice(0, 10);

    // Daily cash flow: money in (payments) vs money out (expenses + advances + payouts)
    const advances = await prisma.staffAdvance.findMany({
      where: { isDeleted: false, advanceDate: { gte: start, lte: end } },
    });
    const cashInByDay = new Map<string, number>();
    for (const p of payments) {
      const key = format(p.paymentDate, "yyyy-MM-dd");
      cashInByDay.set(key, (cashInByDay.get(key) ?? 0) + Number(p.amount));
    }
    const cashOutByDay = new Map<string, number>();
    for (const e of expenses) {
      const key = format(e.expenseDate, "yyyy-MM-dd");
      cashOutByDay.set(key, (cashOutByDay.get(key) ?? 0) + Number(e.amount));
    }
    for (const a of advances) {
      const key = format(a.advanceDate, "yyyy-MM-dd");
      cashOutByDay.set(key, (cashOutByDay.get(key) ?? 0) + Number(a.amount));
    }
    const allDays = new Set([...cashInByDay.keys(), ...cashOutByDay.keys()]);
    const dailyCashFlow = Array.from(allDays)
      .sort()
      .map((date) => {
        const cashIn = cashInByDay.get(date) ?? 0;
        const cashOut = cashOutByDay.get(date) ?? 0;
        return { date, cashIn, cashOut, net: Number((cashIn - cashOut).toFixed(2)) };
      });

    res.json({
      revenueTrend,
      expenseTrend,
      profitTrend,
      salesVsExpenses: profitTrend.map((p) => ({ date: p.date, sales: p.revenue, expenses: p.expenses })),
      expenseByCategory,
      orderStatusBreakdown,
      paymentModeBreakdown,
      expenseByPaymentMode,
      jobTypeDistribution,
      productionTrend,
      staffProduction,
      customerRevenue,
      outstandingCustomers,
      dailyCashFlow,
    });
  })
);

router.get(
  "/recent-activity",
  asyncHandler(async (req, res) => {
    const [orders, payments, expenses, production] = await Promise.all([
      prisma.order.findMany({ where: { isDeleted: false }, orderBy: { createdAt: "desc" }, take: 5, include: { customer: true } }),
      prisma.payment.findMany({ where: { isDeleted: false }, orderBy: { createdAt: "desc" }, take: 5, include: { order: { include: { customer: true } } } }),
      prisma.expense.findMany({ where: { isDeleted: false }, orderBy: { createdAt: "desc" }, take: 5 }),
      prisma.productionEntry.findMany({ where: { isDeleted: false }, orderBy: { createdAt: "desc" }, take: 5, include: { staff: true } }),
    ]);

    const activity = [
      ...orders.map((o) => ({
        type: "order",
        message: `New order ${o.orderNumber} created for ${o.customer.name}`,
        at: o.createdAt,
      })),
      ...payments.map((p) => ({
        type: "payment",
        message: `₹${Number(p.amount).toLocaleString("en-IN")} payment received from ${p.order.customer.name}`,
        at: p.createdAt,
      })),
      ...expenses.map((e) => ({
        type: "expense",
        message: `₹${Number(e.amount).toLocaleString("en-IN")} ${e.category.toLowerCase().replace("_", " ")} expense added`,
        at: e.createdAt,
      })),
      ...production.map((p) => ({
        type: "production",
        message: `${Number(p.quantity)} ${p.itemName} pieces completed by ${p.staff.name}`,
        at: p.createdAt,
      })),
    ]
      .sort((a, b) => b.at.getTime() - a.at.getTime())
      .slice(0, 10);

    res.json({ items: activity });
  })
);

router.get(
  "/upcoming-deliveries",
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { isDeleted: false, status: { in: ["PENDING", "IN_PROGRESS", "READY"] }, deliveryDate: { not: null } },
      orderBy: { deliveryDate: "asc" },
      take: 15,
      include: { customer: true },
    });
    const now = new Date();
    res.json({
      items: orders.map((o) => ({
        orderId: o.id,
        orderNumber: o.orderNumber,
        customer: o.customer.name,
        deliveryDate: o.deliveryDate,
        status: o.status,
        overdue: o.deliveryDate ? o.deliveryDate < now : false,
      })),
    });
  })
);

export default router;
