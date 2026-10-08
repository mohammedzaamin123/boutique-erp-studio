import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/chart-card";
import { Skeleton } from "@/components/ui/chart-card";
import { api, apiErrorMessage } from "@/lib/api";
import { formatCurrency, formatDate, label } from "@/lib/utils";

export default function PayrollPage() {
  const queryClient = useQueryClient();
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const [payoutItem, setPayoutItem] = React.useState<any | null>(null);
  const [selectedPayrollId, setSelectedPayrollId] = React.useState<string | null>(null);

  const { data: payrolls, isLoading } = useQuery({
    queryKey: ["payrolls"],
    queryFn: async () => (await api.get("/payroll")).data.items as any[],
  });

  const activePayroll = payrolls?.find((p) => p.id === selectedPayrollId) ?? payrolls?.[0];

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Payroll"
        subtitle="Staff wages summary — piece-rate earnings pulled automatically from Production"
        actions={<Button onClick={() => setGenerateOpen(true)}>+ Generate Payroll Period</Button>}
      />

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : !payrolls?.length ? (
        <EmptyState
          title="No payroll periods yet"
          description="Generate your first payroll period to automatically pull production earnings and advances for each staff member."
          actionLabel="Generate Payroll Period"
          onAction={() => setGenerateOpen(true)}
        />
      ) : (
        <>
          <div className="mb-4 flex flex-wrap gap-2">
            {payrolls.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPayrollId(p.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium ${
                  (activePayroll?.id === p.id) ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                }`}
              >
                {p.periodLabel}
              </button>
            ))}
          </div>

          {activePayroll && (
            <Card>
              <CardHeader><CardTitle>{activePayroll.periodLabel} — Staff Wages Summary</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs text-muted-foreground">
                        <th className="py-2">Staff</th>
                        <th className="py-2">Pay Type</th>
                        <th className="py-2 text-right">Gross Earnings</th>
                        <th className="py-2 text-right">Advances</th>
                        <th className="py-2 text-right">Final Payable</th>
                        <th className="py-2">Payout Date</th>
                        <th className="py-2">Status</th>
                        <th className="py-2" />
                      </tr>
                    </thead>
                    <tbody>
                      {activePayroll.items.map((item: any) => (
                        <tr key={item.id} className="border-b border-border/60 last:border-0">
                          <td className="py-2.5 font-medium">{item.staff.name}</td>
                          <td className="py-2.5"><Badge>{label(item.payType)}</Badge></td>
                          <td className="py-2.5 text-right">{formatCurrency(item.grossEarnings)}</td>
                          <td className="py-2.5 text-right">{formatCurrency(item.advanceTotal)}</td>
                          <td className="py-2.5 text-right font-semibold">{formatCurrency(item.finalPayable)}</td>
                          <td className="py-2.5">{formatDate(item.finalPayoutDate)}</td>
                          <td className="py-2.5">
                            <Badge className={item.status === "PAID" ? "bg-success/15 text-success" : "bg-warning/15 text-warning"}>
                              {label(item.status)}
                            </Badge>
                          </td>
                          <td className="py-2.5 text-right">
                            {item.status !== "PAID" && (
                              <Button size="sm" variant="outline" onClick={() => setPayoutItem(item)}>
                                Record Payout
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      <GeneratePayrollModal
        open={generateOpen}
        onClose={() => setGenerateOpen(false)}
        onDone={(payroll) => {
          queryClient.invalidateQueries({ queryKey: ["payrolls"] });
          setSelectedPayrollId(payroll.id);
        }}
      />
      <PayoutModal
        item={payoutItem}
        onClose={() => setPayoutItem(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["payrolls"] })}
      />
    </div>
  );
}

function GeneratePayrollModal({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: (p: any) => void }) {
  const now = new Date();
  const monthLabel = now.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().slice(0, 10);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().slice(0, 10);

  const { register, handleSubmit } = useForm({
    defaultValues: { periodLabel: monthLabel, periodStart: firstDay, periodEnd: lastDay },
  });
  const [error, setError] = React.useState("");
  const mutation = useMutation({
    mutationFn: async (data: any) => (await api.post("/payroll/generate", data)).data,
    onSuccess: (payroll) => {
      onDone(payroll);
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Generate Payroll Period" size="sm">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
        <div>
          <Label>Period Label</Label>
          <Input {...register("periodLabel", { required: true })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Period Start</Label>
            <Input type="date" {...register("periodStart", { required: true })} />
          </div>
          <div>
            <Label>Period End</Label>
            <Input type="date" {...register("periodEnd", { required: true })} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Items Done and Gross Earnings will be pulled automatically from confirmed Production entries in this range for
          piece-rate staff. Monthly-salary staff will use their configured salary and recorded attendance.
        </p>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-1">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Generate</Button>
        </div>
      </form>
    </Modal>
  );
}

function PayoutModal({ item, onClose, onDone }: { item: any; onClose: () => void; onDone: () => void }) {
  const { register, handleSubmit } = useForm({
    defaultValues: { finalPayoutDate: new Date().toISOString().slice(0, 10), paymentMode: "CASH", paymentReference: "" },
  });
  const [error, setError] = React.useState("");
  const mutation = useMutation({
    mutationFn: async (data: any) => (await api.patch(`/payroll/items/${item.id}/payout`, data)).data,
    onSuccess: () => {
      onDone();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={!!item} onClose={onClose} title="Record Final Payout" size="sm">
      {item && (
        <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
          <div className="rounded-md bg-muted p-3 text-sm">
            <p className="font-medium">{item.staff.name}</p>
            <p className="text-muted-foreground">Final Payable: {formatCurrency(item.finalPayable)}</p>
          </div>
          <div>
            <Label>Payout Date (the date you cleared their final balance)</Label>
            <Input type="date" {...register("finalPayoutDate", { required: true })} />
          </div>
          <div>
            <Label>Payment Mode</Label>
            <Select {...register("paymentMode")}>
              <option value="CASH">Cash</option>
              <option value="UPI">GPay / UPI</option>
              <option value="BANK_TRANSFER">Bank Transfer</option>
            </Select>
          </div>
          <div>
            <Label>Payment Reference (optional)</Label>
            <Input {...register("paymentReference")} />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={mutation.isPending}>Mark as Paid</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
