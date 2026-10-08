import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { SearchBar } from "@/components/ui/search-bar";
import { DataTable, Column } from "@/components/ui/data-table";
import { StatusBadge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { cn, formatCurrency, formatDate, label } from "@/lib/utils";
import type { OrderListItem, PaginatedResponse } from "@/types";

export default function OrdersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [page, setPage] = React.useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["orders", search, status, page],
    queryFn: async () =>
      (
        await api.get<PaginatedResponse<OrderListItem>>("/orders", {
          params: { search: search || undefined, status: status || undefined, page, pageSize: 20 },
        })
      ).data,
  });

  const columns: Column<OrderListItem>[] = [
    { key: "orderNumber", header: "Order #", render: (o) => <span className="font-medium">{o.orderNumber}</span> },
    { key: "date", header: "Date", render: (o) => formatDate(o.orderDate) },
    { key: "customer", header: "Customer", render: (o) => o.customer.name },
    { key: "gender", header: "Gender", render: (o) => label(o.gender) },
    { key: "billAmount", header: "Bill Amount", render: (o) => formatCurrency(o.billAmount) },
    { key: "paid", header: "Paid", render: (o) => formatCurrency(o.totalPaid) },
    {
      key: "balance",
      header: "Balance",
      render: (o) => (
        <span className={cn("font-medium", o.balance > 0 && "text-warning")}>{formatCurrency(o.balance)}</span>
      ),
    },
    { key: "trialDate", header: "Trial Date", render: (o) => formatDate(o.trialDate) },
    { key: "deliveryDate", header: "Delivery Date", render: (o) => formatDate(o.deliveryDate) },
    { key: "status", header: "Status", render: (o) => <StatusBadge status={o.status} /> },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Orders"
        subtitle="Manage customer orders, jobs and delivery status"
        actions={<Button onClick={() => navigate("/orders/new")}>+ New Order</Button>}
      />

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchBar value={search} onChange={setSearch} placeholder="Search order #, bill #, customer..." className="sm:max-w-xs" />
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="sm:w-48">
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="READY">Ready</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>

        <DataTable
          columns={columns}
          data={data?.items ?? []}
          loading={isLoading}
          onRowClick={(o) => navigate(`/orders/${o.id}`)}
          emptyTitle="No orders yet"
          emptyDescription="Create your first order to start tracking sales and production."
          page={data?.page}
          pageSize={data?.pageSize}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
