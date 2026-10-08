import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { SearchBar } from "@/components/ui/search-bar";
import { DataTable, Column } from "@/components/ui/data-table";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, label } from "@/lib/utils";

export default function PaymentsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = React.useState("");
  const [mode, setMode] = React.useState("");
  const [page, setPage] = React.useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["payments", search, mode, page],
    queryFn: async () =>
      (await api.get("/payments", { params: { search: search || undefined, mode: mode || undefined, page, pageSize: 20 } })).data,
  });

  const columns: Column<any>[] = [
    { key: "date", header: "Date", render: (p) => formatDate(p.paymentDate) },
    { key: "order", header: "Order #", render: (p) => p.order.orderNumber },
    { key: "customer", header: "Customer", render: (p) => p.order.customer.name },
    { key: "amount", header: "Amount", render: (p) => <span className="font-medium">{formatCurrency(p.amount)}</span> },
    { key: "mode", header: "Mode", render: (p) => label(p.mode) },
    { key: "reference", header: "Reference", render: (p) => p.reference ?? "—" },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader title="Payments" subtitle="Every customer payment across all orders" />
      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row">
          <SearchBar value={search} onChange={setSearch} placeholder="Search order #, customer, reference..." className="sm:max-w-xs" />
          <Select value={mode} onChange={(e) => setMode(e.target.value)} className="sm:w-48">
            <option value="">All modes</option>
            <option value="CASH">Cash</option>
            <option value="UPI">GPay / UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </Select>
        </div>
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          loading={isLoading}
          onRowClick={(p) => navigate(`/orders/${p.order.id}`)}
          emptyTitle="No payments recorded yet"
          emptyDescription="Payments will appear here as they're added to orders."
          page={data?.page}
          pageSize={data?.pageSize}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
