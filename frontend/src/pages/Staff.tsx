import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { SearchBar } from "@/components/ui/search-bar";
import { Modal } from "@/components/ui/modal";
import { DataTable, Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { api, apiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDate, label } from "@/lib/utils";
import type { Staff } from "@/types";

export default function StaffPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["staff", search],
    queryFn: async () => (await api.get("/staff", { params: { search: search || undefined } })).data.items as Staff[],
  });

  const columns: Column<Staff>[] = [
    { key: "code", header: "ID", render: (s) => <span className="text-muted-foreground">{s.staffCode}</span> },
    { key: "name", header: "Name", render: (s) => <span className="font-medium">{s.name}</span> },
    { key: "phone", header: "Phone", render: (s) => s.phone ?? "—" },
    { key: "joining", header: "Joining Date", render: (s) => formatDate(s.joiningDate) },
    { key: "payType", header: "Pay Type", render: (s) => <Badge>{label(s.payType)}</Badge> },
    {
      key: "rate",
      header: "Base Rate / Salary",
      render: (s) => (s.payType === "MONTHLY_SALARY" ? formatCurrency(s.monthlySalary ?? 0) : `${s.rates?.length ?? 0} items configured`),
    },
    { key: "status", header: "Status", render: (s) => <Badge className={s.status === "ACTIVE" ? "bg-success/15 text-success" : ""}>{s.status}</Badge> },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Staff"
        subtitle="Manage tailoring staff, pay type and item rates"
        actions={<Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Add Staff</Button>}
      />
      <Card className="p-4 sm:p-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name or ID..." className="mb-4 sm:max-w-xs" />
        <DataTable
          columns={columns}
          data={data ?? []}
          loading={isLoading}
          onRowClick={(s) => navigate(`/staff/${s.id}`)}
          emptyTitle="No staff members yet"
          emptyDescription="Add your first staff member to start tracking production and payroll."
        />
      </Card>

      <NewStaffModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ["staff"] })}
      />
    </div>
  );
}

function NewStaffModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: { name: "", phone: "", payType: "PIECE_RATE", monthlySalary: 0 },
  });
  const payType = watch("payType");
  const [error, setError] = React.useState("");
  const create = useMutation({
    mutationFn: async (data: any) =>
      (await api.post("/staff", { ...data, monthlySalary: data.monthlySalary ? Number(data.monthlySalary) : undefined })).data,
    onSuccess: () => {
      onCreated();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Staff" size="sm">
      <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-3">
        <div>
          <Label>Name</Label>
          <Input {...register("name", { required: true })} autoFocus />
        </div>
        <div>
          <Label>Phone</Label>
          <Input {...register("phone")} />
        </div>
        <div>
          <Label>Payment Type</Label>
          <Select {...register("payType")}>
            <option value="PIECE_RATE">Piece Rate</option>
            <option value="MONTHLY_SALARY">Monthly Salary</option>
          </Select>
        </div>
        {payType === "MONTHLY_SALARY" && (
          <div>
            <Label>Monthly Salary</Label>
            <Input type="number" min={0} step="any" {...register("monthlySalary", { valueAsNumber: true })} />
          </div>
        )}
        {payType === "PIECE_RATE" && (
          <p className="text-xs text-muted-foreground">You can configure item rates after saving, from the staff profile.</p>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={create.isPending}>Save Staff</Button>
        </div>
      </form>
    </Modal>
  );
}
