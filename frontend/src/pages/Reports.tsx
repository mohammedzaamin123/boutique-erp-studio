import * as React from "react";
import { Download, FileBarChart } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DateRangePicker, RangeKey } from "@/components/ui/date-range-picker";
import { api } from "@/lib/api";

const REPORTS = [
  { key: "sales", label: "Sales Report", description: "Invoiced vs. collected revenue by order" },
  { key: "orders", label: "Orders Report", description: "All orders with jobs and delivery status" },
  { key: "customer-outstanding", label: "Customer Outstanding Report", description: "Customers with a pending balance" },
  { key: "payments", label: "Payment Report", description: "Every payment received, by mode" },
  { key: "expenses", label: "Expense Report", description: "Shop and order expenses by category" },
  { key: "staff-production", label: "Staff Production Report", description: "Daily piece-count entries by worker" },
  { key: "staff-earnings", label: "Staff Earnings Report", description: "Piece-rate earnings aggregated by worker" },
  { key: "payroll", label: "Payroll Report", description: "Payroll periods, gross earnings and payouts" },
  { key: "staff-advances", label: "Staff Advance Report", description: "Advances given to staff" },
  { key: "monthly-profit", label: "Monthly Profit Report", description: "Revenue, expenses and profit by month" },
  { key: "cash-flow", label: "Cash Flow Report", description: "Daily cash in vs. cash out" },
  { key: "order-profitability", label: "Order Profitability Report", description: "Estimated profit per order" },
];

export default function ReportsPage() {
  const [range, setRange] = React.useState<RangeKey>("this_month");
  const [customFrom, setCustomFrom] = React.useState("");
  const [customTo, setCustomTo] = React.useState("");
  const [downloading, setDownloading] = React.useState<string | null>(null);

  async function download(key: string) {
    setDownloading(key);
    try {
      const params: Record<string, string> = { format: "csv", range };
      if (range === "custom") {
        params.from = customFrom;
        params.to = customTo;
      }
      const res = await api.get(`/reports/${key}`, { params, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${key}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(null);
    }
  }

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Reports"
        subtitle="Export detailed reports for any date range"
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
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {REPORTS.map((r) => (
          <Card key={r.key} className="flex items-start gap-3 p-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
              <FileBarChart className="h-4 w-4" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold">{r.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{r.description}</p>
              <Button size="sm" variant="outline" className="mt-2" loading={downloading === r.key} onClick={() => download(r.key)}>
                <Download className="h-3.5 w-3.5" /> Export CSV
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
