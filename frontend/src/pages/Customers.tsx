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
import { label } from "@/lib/utils";
import type { Customer, PaginatedResponse } from "@/types";

export default function CustomersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [modalOpen, setModalOpen] = React.useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["customers", search, page],
    queryFn: async () =>
      (await api.get<PaginatedResponse<Customer>>("/customers", { params: { search: search || undefined, page, pageSize: 20 } })).data,
  });

  const columns: Column<Customer>[] = [
    { key: "code", header: "ID", render: (c) => <span className="text-muted-foreground">{c.customerCode}</span> },
    { key: "name", header: "Name", render: (c) => <span className="font-medium">{c.name}</span> },
    { key: "phone", header: "Phone", render: (c) => c.phone ?? "—" },
    { key: "type", header: "Type", render: (c) => <Badge>{label(c.customerType)}</Badge> },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Customers"
        subtitle="Manage client and vendor records"
        actions={<Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> New Customer</Button>}
      />
      <Card className="p-4 sm:p-5">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, phone, ID..." className="mb-4 sm:max-w-xs" />
        <DataTable
          columns={columns}
          data={data?.items ?? []}
          loading={isLoading}
          onRowClick={(c) => navigate(`/customers/${c.id}`)}
          emptyTitle="No customers yet"
          emptyDescription="Add your first customer to start creating orders."
          page={data?.page}
          pageSize={data?.pageSize}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>

      <NewCustomerModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => queryClient.invalidateQueries({ queryKey: ["customers"] })}
      />
    </div>
  );
}

function NewCustomerModal({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: () => void }) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { name: "", phone: "", email: "", gender: "", customerType: "CLIENT", address: "" },
  });
  const [error, setError] = React.useState("");
  const create = useMutation({
    mutationFn: async (data: any) => (await api.post("/customers", data)).data,
    onSuccess: () => {
      onCreated();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="New Customer" size="sm">
      <form onSubmit={handleSubmit((d) => create.mutate(d))} className="space-y-3">
        <div>
          <Label>Name</Label>
          <Input {...register("name", { required: true })} autoFocus />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Phone</Label>
            <Input {...register("phone")} />
          </div>
          <div>
            <Label>Gender</Label>
            <Select {...register("gender")}>
              <option value="">—</option>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
            </Select>
          </div>
        </div>
        <div>
          <Label>Customer Type</Label>
          <Select {...register("customerType")}>
            <option value="CLIENT">Client</option>
            <option value="VENDOR">Vendor</option>
          </Select>
        </div>
        <div>
          <Label>Address (optional)</Label>
          <Input {...register("address")} />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={create.isPending}>Save Customer</Button>
        </div>
      </form>
    </Modal>
  );
}
