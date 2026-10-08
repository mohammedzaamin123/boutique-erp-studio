import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Wallet, Receipt, TrendingUp, ShoppingBag, Clock, CheckCircle2, IndianRupee } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { CardSkeleton } from "@/components/ui/chart-card";
import { DateRangePicker, RangeKey } from "@/components/ui/date-range-picker";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import { Link, useNavigate } from "react-router-dom";

const COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

function useRangeParams(range: RangeKey, from: string, to: string) {
  return React.useMemo(() => {
    const params: Record<string, string> = { range };
    if (range === "custom") {
      params.from = from;
      params.to = to;
    }
    return params;
  }, [range, from, to]);
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [range, setRange] = React.useState<RangeKey>("this_month");
  const [customFrom, setCustomFrom] = React.useState("");
  const [customTo, setCustomTo] = React.useState("");
  const params = useRangeParams(range, customFrom, customTo);

  const kpis = useQuery({
    queryKey: ["dashboard-kpis", params],
    queryFn: async () => (await api.get("/dashboard/kpis", { params })).data,
  });
  const charts = useQuery({
    queryKey: ["dashboard-charts", params],
    queryFn: async () => (await api.get("/dashboard/charts", { params })).data,
  });
  const activity = useQuery({
    queryKey: ["dashboard-activity"],
    queryFn: async () => (await api.get("/dashboard/recent-activity")).data,
  });
  const deliveries = useQuery({
    queryKey: ["dashboard-deliveries"],
    queryFn: async () => (await api.get("/dashboard/upcoming-deliveries")).data,
  });

  const greeting = React.useMemo(() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={`${greeting} 👋`}
        subtitle={`Business Overview · ${new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}`}
        actions={
          <>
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
            <Button onClick={() => navigate("/orders/new")}>+ New Order</Button>
          </>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.isLoading || !kpis.data
          ? Array.from({ length: 8 }).map((_, i) => <CardSkeleton key={i} />)
          : (
              [
                { label: "Total Sales Collected", key: "totalSalesCollected", icon: IndianRupee, isCurrency: true },
                { label: "Total Billing", key: "totalBilling", icon: TrendingUp, isCurrency: true },
                { label: "Total Expenses", key: "totalExpenses", icon: Receipt, isCurrency: true },
                { label: "Net Profit", key: "netProfit", icon: Wallet, isCurrency: true },
                { label: "Outstanding Balance", key: "outstandingBalance", icon: Clock, isCurrency: true },
                { label: "Orders", key: "orders", icon: ShoppingBag, isCurrency: false },
                { label: "Pending Orders", key: "pendingOrders", icon: Clock, isCurrency: false },
                { label: "Delivered Orders", key: "deliveredOrders", icon: CheckCircle2, isCurrency: false },
              ] as { label: string; key: string; icon: typeof IndianRupee; isCurrency: boolean }[]
            ).map((c) => {
              const card = kpis.data.cards[c.key as keyof typeof kpis.data.cards];
              return (
                <KpiCard
                  key={c.key}
                  label={c.label}
                  value={card.value}
                  change={card.change}
                  isCurrency={c.isCurrency !== false}
                  icon={c.icon}
                />
              );
            })}
      </div>

      {/* Quick actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to="/orders/new">
          <Button variant="secondary" size="sm">+ New Order</Button>
        </Link>
        <Link to="/production">
          <Button variant="secondary" size="sm">+ Add Production</Button>
        </Link>
        <Link to="/expenses">
          <Button variant="secondary" size="sm">+ Add Expense</Button>
        </Link>
        <Link to="/staff">
          <Button variant="secondary" size="sm">+ Add Staff</Button>
        </Link>
      </div>

      {/* Charts */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ChartCard title="Revenue Trend" description="Sales collected over time">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={charts.data?.revenueTrend ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => formatDate(d, "d MMM")} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(d) => formatDate(d as string)} />
              <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Expense Trend" description="Expenses over time">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={charts.data?.expenseTrend ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => formatDate(d, "d MMM")} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(d) => formatDate(d as string)} />
              <Line type="monotone" dataKey="value" stroke="#ef4444" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Profit Trend" description="Revenue, expenses and profit" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={charts.data?.profitTrend ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => formatDate(d, "d MMM")} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(d) => formatDate(d as string)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="profit" name="Profit" stroke="#22c55e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Sales vs Expenses">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.data?.salesVsExpenses ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => formatDate(d, "d MMM")} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(d) => formatDate(d as string)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="sales" name="Sales" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="expenses" name="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Expense Breakdown" description="By category">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={charts.data?.expenseByCategory ?? []}
                dataKey="value"
                nameKey="category"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {(charts.data?.expenseByCategory ?? []).map((_: unknown, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Order Status">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={charts.data?.orderStatusBreakdown ?? []}
                dataKey="count"
                nameKey="status"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {(charts.data?.orderStatusBreakdown ?? []).map((_: unknown, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Payment Mode Breakdown">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={charts.data?.paymentModeBreakdown ?? []}
                dataKey="value"
                nameKey="mode"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {(charts.data?.paymentModeBreakdown ?? []).map((_: unknown, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Job Type Distribution">
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={charts.data?.jobTypeDistribution ?? []}
                dataKey="quantity"
                nameKey="itemName"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={2}
              >
                {(charts.data?.jobTypeDistribution ?? []).map((_: unknown, i: number) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Production Trend" description="Pieces completed over time">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={charts.data?.productionTrend ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => formatDate(d, "d MMM")} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip labelFormatter={(d) => formatDate(d as string)} />
              <Line type="monotone" dataKey="value" stroke="#8b5cf6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Staff Production" description="Pieces by staff">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.data?.staffProduction ?? []} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
              <Tooltip />
              <Bar dataKey="pieces" name="Pieces" fill="#06b6d4" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Staff Earnings" description="Earnings by staff">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.data?.staffProduction ?? []} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v}`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={70} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="earnings" name="Earnings" fill="#22c55e" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Top Customers by Revenue">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.data?.customerRevenue ?? []} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="revenue" fill="#3b82f6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Outstanding Customers" description="Highest balance due">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={charts.data?.outstandingCustomers ?? []} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border))" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="outstanding" fill="#f59e0b" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Daily Cash Flow" description="Money in vs money out" className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts.data?.dailyCashFlow ?? []}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} tickFormatter={(d) => formatDate(d, "d MMM")} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} labelFormatter={(d) => formatDate(d as string)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="cashIn" name="Cash In" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="cashOut" name="Cash Out" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Operational section */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h3 className="mb-3 text-sm font-semibold">Upcoming Deliveries</h3>
          {deliveries.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-10 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          ) : deliveries.data?.items?.length ? (
            <div className="space-y-1">
              {deliveries.data.items.map((d: any) => (
                <Link
                  key={d.orderId}
                  to={`/orders/${d.orderId}`}
                  className="flex items-center justify-between rounded-md px-2 py-2.5 text-sm hover:bg-muted/60"
                >
                  <div>
                    <p className="font-medium">{d.customer}</p>
                    <p className="text-xs text-muted-foreground">{d.orderNumber}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={cn("text-xs", d.overdue ? "font-medium text-danger" : "text-muted-foreground")}>
                      {formatDate(d.deliveryDate)}
                    </span>
                    <StatusBadge status={d.status} />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">No upcoming deliveries.</p>
          )}
        </Card>

        <Card className="p-5">
          <h3 className="mb-3 text-sm font-semibold">Recent Activity</h3>
          {activity.isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-8 animate-pulse rounded-md bg-muted" />
              ))}
            </div>
          ) : activity.data?.items?.length ? (
            <ul className="space-y-3">
              {activity.data.items.map((a: any, i: number) => (
                <li key={i} className="text-sm">
                  <p className="text-foreground">{a.message}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(a.at, "d MMM, h:mm a")}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">No recent activity yet.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
