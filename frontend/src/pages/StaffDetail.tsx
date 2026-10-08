import * as React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Skeleton } from "@/components/ui/chart-card";
import { EmptyState } from "@/components/ui/chart-card";
import { api, apiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDate, label } from "@/lib/utils";

export default function StaffDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [ratesModalOpen, setRatesModalOpen] = React.useState(false);
  const [advanceModalOpen, setAdvanceModalOpen] = React.useState(false);

  const { data: staff, isLoading } = useQuery({
    queryKey: ["staff-detail", id],
    queryFn: async () => (await api.get(`/staff/${id}`)).data,
    enabled: !!id,
  });

  if (isLoading || !staff) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  const totalAdvances = staff.advances.reduce((s: number, a: any) => s + Number(a.amount), 0);
  const totalProduction = staff.production.reduce((s: number, p: any) => s + Number(p.earning), 0);

  return (
    <div className="animate-fade-in">
      <Button variant="ghost" size="sm" onClick={() => navigate("/staff")} className="mb-3 -ml-2">
        <ArrowLeft className="h-4 w-4" /> Back to staff
      </Button>

      <PageHeader
        title={staff.name}
        subtitle={`${staff.staffCode} · ${label(staff.payType)} · Joined ${formatDate(staff.joiningDate)}`}
        actions={
          <>
            {staff.payType === "PIECE_RATE" && (
              <Button variant="outline" onClick={() => setRatesModalOpen(true)}>
                Configure Rates
              </Button>
            )}
            <Button onClick={() => setAdvanceModalOpen(true)}>
              <Plus className="h-4 w-4" /> Add Advance
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-[11px] font-medium text-muted-foreground">
            {staff.payType === "MONTHLY_SALARY" ? "Monthly Salary" : "Recent Production Earnings"}
          </p>
          <p className="mt-1 text-lg font-bold tabular-nums">
            {formatCurrency(staff.payType === "MONTHLY_SALARY" ? staff.monthlySalary ?? 0 : totalProduction)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] font-medium text-muted-foreground">Total Advances (unsettled)</p>
          <p className="mt-1 text-lg font-bold tabular-nums">{formatCurrency(totalAdvances)}</p>
        </Card>
      </div>

      {staff.payType === "PIECE_RATE" && (
        <Card className="mt-4">
          <CardHeader><CardTitle>Item Rates</CardTitle></CardHeader>
          <CardContent>
            {staff.rates.length === 0 ? (
              <EmptyState title="No rates configured" description="Configure per-item piece rates to start recording production." actionLabel="Configure Rates" onAction={() => setRatesModalOpen(true)} />
            ) : (
              <div className="flex flex-wrap gap-2">
                {staff.rates.map((r: any) => (
                  <span key={r.id} className="rounded-full bg-muted px-3 py-1.5 text-xs font-medium">
                    {r.itemName}: {formatCurrency(r.rate)}
                  </span>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="mt-4">
        <CardHeader><CardTitle>Recent Production</CardTitle></CardHeader>
        <CardContent>
          {staff.production.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No production entries yet.</p>
          ) : (
            <div className="space-y-1">
              {staff.production.map((p: any) => (
                <div key={p.id} className="flex items-center justify-between rounded-md px-2 py-2 text-sm">
                  <span>{formatDate(p.entryDate)} · {p.itemName} × {p.quantity}</span>
                  <span className="font-medium">{formatCurrency(p.earning)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-4">
        <CardHeader><CardTitle>Advances</CardTitle></CardHeader>
        <CardContent>
          {staff.advances.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">No advances recorded yet.</p>
          ) : (
            <div className="space-y-1">
              {staff.advances.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between rounded-md px-2 py-2 text-sm">
                  <span>{formatDate(a.advanceDate)} · {label(a.mode)}</span>
                  <span className="font-medium">{formatCurrency(a.amount)}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <RatesModal
        staff={staff}
        open={ratesModalOpen}
        onClose={() => setRatesModalOpen(false)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["staff-detail", id] })}
      />
      <AdvanceModal
        staffId={staff.id}
        open={advanceModalOpen}
        onClose={() => setAdvanceModalOpen(false)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["staff-detail", id] })}
      />
    </div>
  );
}

function RatesModal({ staff, open, onClose, onDone }: { staff: any; open: boolean; onClose: () => void; onDone: () => void }) {
  const { control, register, handleSubmit, reset } = useForm({
    defaultValues: { rates: staff.rates?.length ? staff.rates.map((r: any) => ({ itemName: r.itemName, rate: r.rate })) : [{ itemName: "", rate: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "rates" });
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    reset({ rates: staff.rates?.length ? staff.rates.map((r: any) => ({ itemName: r.itemName, rate: r.rate })) : [{ itemName: "", rate: 0 }] });
  }, [staff, reset]);

  const mutation = useMutation({
    mutationFn: async (data: any) =>
      (await api.put(`/staff/${staff.id}/rates`, { rates: data.rates.map((r: any) => ({ ...r, rate: Number(r.rate) })) })).data,
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Configure Item Rates" size="sm">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
        {fields.map((f, idx) => (
          <div key={f.id} className="flex items-end gap-2">
            <div className="flex-1">
              <Label>Item</Label>
              <Input placeholder="Blouse" {...register(`rates.${idx}.itemName` as const, { required: true })} />
            </div>
            <div className="w-28">
              <Label>Rate</Label>
              <Input type="number" min={0} step="any" {...register(`rates.${idx}.rate` as const, { required: true, valueAsNumber: true })} />
            </div>
            <Button type="button" variant="ghost" size="icon" onClick={() => fields.length > 1 && remove(idx)}>
              <Trash2 className="h-4 w-4 text-danger" />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => append({ itemName: "", rate: 0 })}>
          <Plus className="h-3.5 w-3.5" /> Add item
        </Button>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Save Rates</Button>
        </div>
      </form>
    </Modal>
  );
}

function AdvanceModal({ staffId, open, onClose, onDone }: { staffId: string; open: boolean; onClose: () => void; onDone: () => void }) {
  const { register, handleSubmit, reset } = useForm({ defaultValues: { amount: 0, mode: "CASH", notes: "" } });
  const [error, setError] = React.useState("");
  const mutation = useMutation({
    mutationFn: async (data: any) => (await api.post("/staff-advances", { ...data, staffId, amount: Number(data.amount) })).data,
    onSuccess: () => {
      onDone();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Staff Advance" size="sm">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
        <div>
          <Label>Amount</Label>
          <Input type="number" min={0.01} step="any" {...register("amount", { required: true, valueAsNumber: true })} autoFocus />
        </div>
        <div>
          <Label>Payment Mode</Label>
          <Select {...register("mode")}>
            <option value="CASH">Cash</option>
            <option value="UPI">GPay / UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </Select>
        </div>
        <div>
          <Label>Notes (optional)</Label>
          <Input {...register("notes")} />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Save Advance</Button>
        </div>
      </form>
    </Modal>
  );
}
