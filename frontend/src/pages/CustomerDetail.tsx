import * as React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/chart-card";
import { EmptyState } from "@/components/ui/chart-card";
import { api } from "@/lib/api";
import { cn, formatCurrency, formatDate, label } from "@/lib/utils";

export default function CustomerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: customer, isLoading } = useQuery({
    queryKey: ["customer", id],
    queryFn: async () => (await api.get(`/customers/${id}`)).data,
    enabled: !!id,
  });

  if (isLoading || !customer) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const s = customer.summary;

  return (
    <div className="animate-fade-in">
      <Button variant="ghost" size="sm" onClick={() => navigate("/customers")} className="mb-3 -ml-2">
        <ArrowLeft className="h-4 w-4" /> Back to customers
      </Button>

      <PageHeader
        title={customer.name}
        subtitle={`${customer.customerCode} · ${label(customer.customerType)}${customer.phone ? " · " + customer.phone : ""}`}
        actions={
          <Button onClick={() => navigate("/orders/new")}>+ New Order</Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="p-4">
          <p className="text-[11px] font-medium text-muted-foreground">Total Orders</p>
          <p className="mt-1 text-lg font-bold">{s.totalOrders}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-muted-foreground">Total Billing</p>
          <p className="mt-1 text-lg font-bold tabular-nums">{formatCurrency(s.totalBilling)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-muted-foreground">Total Paid</p>
          <p className="mt-1 text-lg font-bold tabular-nums">{formatCurrency(s.totalPaid)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-muted-foreground">Outstanding</p>
          <p className={cn("mt-1 text-lg font-bold tabular-nums", s.outstandingBalance > 0 && "text-warning")}>
            {formatCurrency(s.outstandingBalance)}
          </p>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader><CardTitle>Order History</CardTitle></CardHeader>
        <CardContent>
          {customer.orders.length === 0 ? (
            <EmptyState title="No orders yet" description="This customer doesn't have any orders yet." />
          ) : (
            <div className="space-y-1">
              {customer.orders.map((o: any) => {
                const paid = o.payments.reduce((sum: number, p: any) => sum + Number(p.amount), 0);
                return (
                  <Link
                    key={o.id}
                    to={`/orders/${o.id}`}
                    className="flex items-center justify-between rounded-md px-2 py-2.5 text-sm hover:bg-muted/60"
                  >
                    <div>
                      <p className="font-medium">{o.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(o.orderDate)}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums">{formatCurrency(Number(o.billAmount) - paid)} due</span>
                      <StatusBadge status={o.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
