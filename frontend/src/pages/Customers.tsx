import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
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
  const [editingCustomer, setEditingCustomer] = React.useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = React.useState<Customer | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["customers", search, page],
    queryFn: async () =>
      (
        await api.get<PaginatedResponse<Customer>>("/customers", {
          params: { search: search || undefined, page, pageSize: 20 },
        })
      ).data,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/customers/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setDeletingCustomer(null);
    },
  });

  const columns: Column<Customer>[] = [
    { key: "code", header: "ID", render: (c) => <span className="text-muted-foreground">{c.customerCode}</span> },
    { key: "name", header: "Name", render: (c) => <span className="font-medium">{c.name}</span> },
    { key: "phone", header: "Phone", render: (c) => c.phone ?? "—" },
    { key: "type", header: "Type", render: (c) => <Badge>{label(c.customerType)}</Badge> },
    {
      key: "actions",
      header: "Actions",
      render: (c) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            title="View customer"
            onClick={() => navigate(`/customers/${c.id}`)}
          >
            <Eye className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-primary"
            title="Edit customer"
            onClick={() => setEditingCustomer(c)}
          >
            <Pencil className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-danger hover:bg-danger/10"
            title="Delete customer"
            onClick={() => setDeletingCustomer(c)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Customers"
        subtitle="Manage, edit, and delete client and vendor records"
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" /> New Customer
          </Button>
        }
      />
      <Card className="p-4 sm:p-5">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search name, phone, ID..."
          className="mb-4 sm:max-w-xs"
        />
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

      <CustomerFormModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSaved={() => queryClient.invalidateQueries({ queryKey: ["customers"] })}
      />

      {editingCustomer && (
        <CustomerFormModal
          open={true}
          customer={editingCustomer}
          onClose={() => setEditingCustomer(null)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ["customers"] });
            setEditingCustomer(null);
          }}
        />
      )}

      {deletingCustomer && (
        <Modal open={true} onClose={() => setDeletingCustomer(null)} title="Delete Customer" size="sm">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Remove <strong className="text-foreground">{deletingCustomer.name}</strong> from active customers?
              Their past orders and history remain safely preserved.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeletingCustomer(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deletingCustomer.id)}
              >
                Delete Customer
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function CustomerFormModal({
  open,
  customer,
  onClose,
  onSaved,
}: {
  open: boolean;
  customer?: Customer;
  onClose: () => void;
  onSaved: () => void;
}) {
  const isEdit = Boolean(customer);
  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: customer?.name ?? "",
      phone: customer?.phone ?? "",
      email: customer?.email ?? "",
      gender: customer?.gender ?? "",
      customerType: customer?.customerType ?? "CLIENT",
      address: customer?.address ?? "",
    },
  });
  const [error, setError] = React.useState("");

  const save = useMutation({
    mutationFn: async (data: any) => {
      const payload = {
        name: data.name,
        phone: data.phone || undefined,
        email: data.email || undefined,
        gender: data.gender || undefined,
        customerType: data.customerType || "CLIENT",
        address: data.address || undefined,
      };
      if (isEdit && customer) {
        return (await api.put(`/customers/${customer.id}`, payload)).data;
      }
      return (await api.post("/customers", payload)).data;
    },
    onSuccess: () => {
      onSaved();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Customer" : "New Customer"} size="sm">
      <form onSubmit={handleSubmit((d) => save.mutate(d))} className="space-y-3">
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
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={save.isPending}>
            {isEdit ? "Save Changes" : "Save Customer"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
