import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { PenLine } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/badge";
import { DataTable, Column } from "@/components/ui/data-table";
import { SignaturePad, SignaturePadHandle } from "@/components/ui/signature-pad";
import { api, apiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { ProductionEntry, Staff } from "@/types";

export default function ProductionPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = React.useState(1);
  const [staffFilter, setStaffFilter] = React.useState("");
  const [signEntry, setSignEntry] = React.useState<ProductionEntry | null>(null);
  const [error, setError] = React.useState("");

  const { data: staffList } = useQuery({
    queryKey: ["staff-piece-rate"],
    queryFn: async () => (await api.get("/staff", { params: { payType: "PIECE_RATE" } })).data.items as Staff[],
  });

  const { data, isLoading } = useQuery({
    queryKey: ["production", staffFilter, page],
    queryFn: async () =>
      (await api.get("/production", { params: { staffId: staffFilter || undefined, page, pageSize: 20 } })).data,
  });

  const { register, handleSubmit, watch, reset } = useForm({
    defaultValues: { staffId: "", entryDate: new Date().toISOString().slice(0, 10), itemName: "", quantity: 1 },
  });
  const selectedStaffId = watch("staffId");
  const selectedStaff = staffList?.find((s) => s.id === selectedStaffId);
  const selectedItem = watch("itemName");
  const rate = selectedStaff?.rates?.find((r) => r.itemName === selectedItem)?.rate ?? 0;
  const earning = rate * (Number(watch("quantity")) || 0);

  const createEntry = useMutation({
    mutationFn: async (data: any) => (await api.post("/production", { ...data, quantity: Number(data.quantity) })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["production"] });
      reset({ staffId: "", entryDate: new Date().toISOString().slice(0, 10), itemName: "", quantity: 1 });
      setError("");
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  const cols: Column<ProductionEntry>[] = [
    { key: "date", header: "Date", render: (e) => formatDate(e.entryDate) },
    { key: "worker", header: "Worker", render: (e) => e.staff.name },
    { key: "item", header: "Item", render: (e) => e.itemName },
    { key: "rate", header: "Rate", render: (e) => formatCurrency(e.pieceRate) },
    { key: "quantity", header: "Quantity", render: (e) => e.quantity },
    { key: "earning", header: "Earning", render: (e) => <span className="font-medium">{formatCurrency(e.earning)}</span> },
    {
      key: "signature",
      header: "Signature",
      render: (e) =>
        e.signatureData ? (
          <img src={e.signatureData} alt="signature" className="h-6 w-16 object-contain" />
        ) : (
          <Button size="sm" variant="outline" onClick={() => setSignEntry(e)}>
            <PenLine className="h-3.5 w-3.5" /> Sign
          </Button>
        ),
    },
    { key: "status", header: "Status", render: (e) => <StatusBadge status={e.status} /> },
  ];

  return (
    <div className="animate-fade-in">
      <PageHeader title="Production" subtitle="Daily piece count and worker earnings" />

      <Card className="mb-4">
        <CardHeader><CardTitle>Add Daily Piece Count</CardTitle></CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit((d) => createEntry.mutate(d))}
            className="grid grid-cols-1 gap-3 sm:grid-cols-5 sm:items-end"
          >
            <div>
              <Label>Worker</Label>
              <Select {...register("staffId", { required: true })}>
                <option value="">Select worker...</option>
                {staffList?.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Date</Label>
              <Input type="date" {...register("entryDate")} />
            </div>
            <div>
              <Label>Item Type</Label>
              <Select {...register("itemName", { required: true })}>
                <option value="">Select item...</option>
                {selectedStaff?.rates?.map((r) => (
                  <option key={r.itemName} value={r.itemName}>{r.itemName} (₹{r.rate}/pc)</option>
                ))}
              </Select>
            </div>
            <div>
              <Label>Quantity Finished</Label>
              <Input type="number" min={1} step="1" {...register("quantity", { required: true, valueAsNumber: true })} />
            </div>
            <Button type="submit" loading={createEntry.isPending}>Save Entry</Button>
          </form>
          <div className="mt-3 flex items-center justify-between rounded-md bg-muted px-4 py-3">
            <span className="text-sm text-muted-foreground">Today's Earning</span>
            <span className="text-lg font-bold tabular-nums">{formatCurrency(earning)}</span>
          </div>
          {error && <p className="mt-2 text-sm text-danger">{error}</p>}
        </CardContent>
      </Card>

      <Card className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <Select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className="w-56">
            <option value="">All workers</option>
            {staffList?.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </Select>
          {data?.totals && (
            <div className="flex gap-4 text-sm">
              <span className="text-muted-foreground">Total Pieces: <span className="font-semibold text-foreground">{data.totals.totalPieces}</span></span>
              <span className="text-muted-foreground">Total Earnings: <span className="font-semibold text-foreground">{formatCurrency(data.totals.totalEarnings)}</span></span>
            </div>
          )}
        </div>
        <DataTable
          columns={cols}
          data={data?.items ?? []}
          loading={isLoading}
          emptyTitle="No production entries yet"
          emptyDescription="Add today's piece count to start tracking worker earnings."
          page={data?.page}
          pageSize={data?.pageSize}
          total={data?.total}
          onPageChange={setPage}
        />
      </Card>

      <SignModal
        entry={signEntry}
        onClose={() => setSignEntry(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["production"] })}
      />
    </div>
  );
}

function SignModal({ entry, onClose, onDone }: { entry: ProductionEntry | null; onClose: () => void; onDone: () => void }) {
  const padRef = React.useRef<SignaturePadHandle>(null);
  const [error, setError] = React.useState("");
  const mutation = useMutation({
    mutationFn: async (signatureData: string) => (await api.post(`/production/${entry!.id}/confirm`, { signatureData })).data,
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  function handleConfirm() {
    if (padRef.current?.isEmpty()) {
      setError("Please sign to confirm this entry.");
      return;
    }
    mutation.mutate(padRef.current!.toDataUrl());
  }

  return (
    <Modal open={!!entry} onClose={onClose} title="Confirm Production Entry" size="sm">
      {entry && (
        <div className="space-y-4">
          <div className="rounded-md bg-muted p-3 text-sm">
            <p><span className="text-muted-foreground">Worker:</span> {entry.staff.name}</p>
            <p><span className="text-muted-foreground">Item:</span> {entry.itemName} × {entry.quantity}</p>
            <p><span className="text-muted-foreground">Earning:</span> {formatCurrency(entry.earning)}</p>
          </div>
          <SignaturePad ref={padRef} />
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={handleConfirm} loading={mutation.isPending}>Confirm & Save</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
