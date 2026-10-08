import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { ChartCard } from "@/components/ui/chart-card";
import { DateRangePicker, RangeKey } from "@/components/ui/date-range-picker";
import { CardSkeleton } from "@/components/ui/chart-card";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

export default function AnalyticsPage() {
  const [range, setRange] = React.useState<RangeKey>("this_month");
  const [customFrom, setCustomFrom] = React.useState("");
  const [customTo, setCustomTo] = React.useState("");
  const params: Record<string, string> = { range };
  if (range === "custom") {
    params.from = customFrom;
    params.to = customTo;
  }

  const kpis = useQuery({
    queryKey: ["analytics-kpis", params],
    queryFn: async () => (await api.get("/dashboard/kpis", { params })).data,
  });
  const charts = useQuery({
    queryKey: ["analytics-charts", params],
    queryFn: async () => (await api.get("/dashboard/charts", { params })).data,
  });
  const monthlyProfit = useQuery({
    queryKey: ["monthly-profit"],
    queryFn: async () => (await api.get("/reports/monthly-profit")).data.items as any[],
  });

  const cards = kpis.data?.cards;
  const profitMargin = cards && cards.totalBilling.value > 0 ? (cards.netProfit.value / cards.totalBilling.value) * 100 : 0;
  const avgOrderValue = cards && cards.orders.value > 0 ? cards.totalBilling.value / cards.orders.value : 0;
  const materialCost =
    charts.data?.expenseByCategory?.find((e: any) => e.category === "MATERIAL")?.value ?? 0;
  const staffCost =
    charts.data?.expenseByCategory?.find((e: any) => e.category === "TAILOR_WAGES" || e.category === "STAFF_PAYMENT")?.value ?? 0;

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle="Advanced financial metrics and monthly comparisons"
        actions={
          <DateRangePicker
            value={range}
            onChange={setRange}
            customFrom={customFrom}
            customTo={customTo}
            onCustomChange={(f, t) => {
              setCustomFrom(f);
              setCustomTo(t);
            }}
          />
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {!cards ? (
          Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
        ) : (
          <>
            <Metric label="Profit Margin" value={`${profitMargin.toFixed(1)}%`} />
            <Metric label="Average Order Value" value={formatCurrency(avgOrderValue)} />
            <Metric label="Orders" value={String(cards.orders.value)} />
            <Metric label="Revenue" value={formatCurrency(cards.totalBilling.value)} />
            <Metric label="Collected Revenue" value={formatCurrency(cards.totalSalesCollected.value)} />
            <Metric label="Outstanding" value={formatCurrency(cards.outstandingBalance.value)} />
            <Metric label="Material Cost" value={formatCurrency(materialCost)} />
            <Metric label="Staff Cost" value={formatCurrency(staffCost)} />
          </>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Monthly Revenue" description="All-time, by month">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyProfit.data ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Monthly Profit" description="All-time, by month">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={monthlyProfit.data ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="revenue" name="Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="profit" name="Profit" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <Card className="p-4">
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-lg font-bold tabular-nums">{value}</p>
    </Card>
  );
}
