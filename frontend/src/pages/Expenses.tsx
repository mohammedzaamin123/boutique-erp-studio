import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { DataTable, Column } from "@/components/ui/data-table";
import { api, apiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDate, label } from "@/lib/utils";
import type { Expense } from "@/types";

export default function ExpensesPage() {
  const queryClient = useQueryClient();
  const [category, setCategory] = React.useState("");
  const [expenseType, setExpenseType] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [modalOpen, setModalOpen] = React.useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["expenses", category, expenseType, page],
    queryFn: async () =>
      (await api.get("/expenses", { params: { category: category || undefined, expenseType: expenseType || undefined, page, pageSize: 20 } })).data,
  });

  const columns: Column<Expense>[] = [
    { key: "date", header: "Date", render: (e) => formatDate(e.expenseDate) },
    { key: "type", header: "Type", render: (e) => <Badge>{e.expenseType === "ORDER_EXPENSE" ? "Order" : "Shop"}</Badge> },
    { key: "category", header: "Category", render: (e) => label(e.category) },
    { key: "description", header: "Description", render: (e) => e.description ?? "—" },
    { key: "order", header: "Order", render: (e) => e.orderExpense?.order.orderNumber ?? "—" },
    { key: "amount", header: "Amount", render: (e) => <span className="font-medium">{formatCurrency(e.amount)}</span> },
    { key: "mode", header: "Mode", render: (e) => label(e.mode) },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Expenses"
        subtitle="Shop expenses and order-linked material costs"
        actions={<Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Add Shop Expense</Button>}
      />
      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap gap-2">
          <Select value={expenseType} onChange={(e) => setExpenseType(e.target.value)} className="w-44">
            <option value="">All types</option>
            <option value="ORDER_EXPENSE">Order Expense</option>
            <option value="SHOP_EXPENSE">Shop Expense</option>
          </Select>
          <Select value={category} onChange={(e) => setCategory(e.target.value)} className="w-44">
            <option value="">All categories</option>
            <option value="MATERIAL">Material</option>
            <option value="RENT">Rent</option>
            <option value="TAILOR_WAGES">Tailor Wages</option>
            <option value="THREAD">Thread</option>
            <option value="UTILITIES">Utilities</option>
            <option value="STAFF_PAYMENT">Staff Payment</option>
            <option value="OTHER">Other</option>
          </Select>
        </div>
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          loading={isLoading}
          emptyTitle="No expenses recorded yet"
          emptyDescription="Add your first shop expense, like rent or thread purchases."
          page={data?.page}
          pageSize={data?.pageSize}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>

      <NewExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ["expenses"] })}
      />
    </div>
  );
}

function NewExpenseModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { category: "RENT", description: "", amount: 0, mode: "CASH" },
  });
  const [error, setError] = React.useState("");
  const create = useMutation({
    mutationFn: async (data: any) => (await api.post("/expenses", { ...data, amount: Number(data.amount) })).data,
    onSuccess: () => {
      onCreated();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Shop Expense" size="sm">
      <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-3">
        <div>
          <Label>Description</Label>
          <Input {...register("description")} placeholder="Monthly rent" autoFocus />
        </div>
        <div>
          <Label>Category</Label>
          <Select {...register("category")}>
            <option value="RENT">Rent</option>
            <option value="MATERIAL">Material</option>
            <option value="TAILOR_WAGES">Tailor Wages</option>
            <option value="THREAD">Thread</option>
            <option value="UTILITIES">Utilities</option>
            <option value="STAFF_PAYMENT">Staff Payment</option>
            <option value="OTHER">Other</option>
          </Select>
        </div>
        <div>
          <Label>Amount</Label>
          <Input type="number" min={0.01} step="any" {...register("amount", { required: true, valueAsNumber: true })} />
        </div>
        <div>
          <Label>Payment Mode</Label>
          <Select {...register("mode")}>
            <option value="CASH">Cash</option>
            <option value="UPI">GPay / UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </Select>
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={create.isPending}>Save Expense</Button>
        </div>
      </form>
    </Modal>
  );
}
