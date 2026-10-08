import * as React from "react";
import { IndianRupee, ArrowLeft, ArrowRight, Calendar, Clock, Plus, Trash2, CreditCard, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { formatCurrency } from "@/lib/utils";
import { WizardState, computeTotalPrice } from "../types";

interface Step8PricingTimelineProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step8PricingTimeline({ state, onChange, onNext, onPrev }: Step8PricingTimelineProps) {
  const [newChargeLabel, setNewChargeLabel] = React.useState("");
  const [newChargeAmount, setNewChargeAmount] = React.useState("");

  const totalPrice = computeTotalPrice(state);
  const advanceAmount = Number(state.initialPaymentAmount) || 0;
  const balanceDue = Math.max(0, totalPrice - advanceAmount);

  const handleAddCharge = () => {
    if (!newChargeLabel.trim() || !Number(newChargeAmount)) return;
    onChange({
      additionalCharges: [
        ...state.additionalCharges,
        { label: newChargeLabel.trim(), amount: Number(newChargeAmount) },
      ],
    });
    setNewChargeLabel("");
    setNewChargeAmount("");
  };

  const removeCharge = (index: number) => {
    onChange({
      additionalCharges: state.additionalCharges.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <IndianRupee className="h-5 w-5 text-primary" /> Atelier Pricing & Production Timeline
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Configure transparent itemized pricing, schedule trial fittings, and record patron advance deposits.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Cost Breakdown & Billing (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Transparent Itemized Quotation</CardTitle>
              <CardDescription>Itemized billing for tailored tailoring, textiles, and embellishments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <Label className="text-xs">Base Tailoring & Pattern Rate (₹)</Label>
                  <Input
                    type="number"
                    value={state.basePrice}
                    onChange={(e) => onChange({ basePrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Fabric & Textile Cost (₹)</Label>
                  <Input
                    type="number"
                    value={state.fabricPrice}
                    onChange={(e) => onChange({ fabricPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Handwork & Zardosi Fee (₹)</Label>
                  <Input
                    type="number"
                    value={state.handworkPrice}
                    onChange={(e) => onChange({ handworkPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Lining & Interlining Cost (₹)</Label>
                  <Input
                    type="number"
                    value={state.liningPrice}
                    onChange={(e) => onChange({ liningPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Padding / Cups Charge (₹)</Label>
                  <Input
                    type="number"
                    value={state.paddingPrice}
                    onChange={(e) => onChange({ paddingPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label className="text-xs">Can-Can / Flare Stiffening (₹)</Label>
                  <Input
                    type="number"
                    value={state.canCanPrice}
                    onChange={(e) => onChange({ canCanPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
              </div>

              {/* Additional custom charges list */}
              {state.additionalCharges.length > 0 && (
                <div className="pt-2 space-y-2 border-t border-border/50">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Custom Trims & Accessories:
                  </span>
                  {state.additionalCharges.map((c, i) => (
                    <div key={i} className="flex items-center justify-between text-xs bg-muted/30 p-2 rounded-lg">
                      <span className="font-medium text-foreground">{c.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono">{formatCurrency(c.amount)}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeCharge(i)}
                          className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Custom Charge row */}
              <div className="flex items-center gap-2 pt-1">
                <Input
                  type="text"
                  placeholder="Extra item (e.g. Designer Latkans, Piping)"
                  value={newChargeLabel}
                  onChange={(e) => setNewChargeLabel(e.target.value)}
                  className="text-xs h-8"
                />
                <Input
                  type="number"
                  placeholder="₹ Amount"
                  value={newChargeAmount}
                  onChange={(e) => setNewChargeAmount(e.target.value)}
                  className="text-xs h-8 w-28"
                />
                <Button type="button" size="sm" onClick={handleAddCharge} className="text-xs h-8 shrink-0">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add
                </Button>
              </div>

              {/* Discount Field */}
              <div className="pt-2 border-t border-border/50 max-w-xs">
                <Label className="text-xs">Atelier Discount / Patron Privilege (₹)</Label>
                <Input
                  type="number"
                  value={state.discount}
                  onChange={(e) => onChange({ discount: Number(e.target.value) || 0 })}
                  className="mt-1 text-emerald-600 dark:text-emerald-400 font-bold"
                />
              </div>
            </CardContent>
          </Card>

          {/* Timeline & Fitting Dates Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Production Timeline & Milestones</CardTitle>
              <CardDescription>Target fitting dates and final customer delivery</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-xs flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-amber-500" /> Trial Fitting Date
                </Label>
                <Input
                  type="date"
                  value={state.trialDate}
                  onChange={(e) => onChange({ trialDate: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label className="text-xs flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-emerald-500" /> Final Delivery Date
                </Label>
                <Input
                  type="date"
                  value={state.deliveryDate}
                  onChange={(e) => onChange({ deliveryDate: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div className="sm:col-span-2">
                <Label className="text-xs">Special Tailoring Notes for Master Cutter</Label>
                <Textarea
                  rows={2}
                  placeholder="e.g. Leave 2 inches margin inside for future alterations. Urgent trial for bride flying out on Friday..."
                  value={state.specialInstructions}
                  onChange={(e) => onChange({ specialInstructions: e.target.value })}
                  className="mt-1 text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Financial Summary & Advance Payment */}
        <div className="space-y-4">
          <Card className="border-2 border-primary/30 bg-card shadow-md">
            <CardHeader className="pb-3 bg-primary/5">
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" /> Payment & Settlement
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              {/* Grand Total */}
              <div className="rounded-xl border border-border/80 bg-muted/40 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Computed Total Order Value
                </p>
                <p className="text-2xl font-black text-primary font-mono mt-1">
                  {formatCurrency(totalPrice)}
                </p>
              </div>

              {/* Advance Input */}
              <div>
                <Label className="text-xs font-bold text-foreground">
                  Advance Deposit Paid (₹)
                </Label>
                <Input
                  type="number"
                  value={state.initialPaymentAmount}
                  onChange={(e) => onChange({ initialPaymentAmount: Number(e.target.value) || 0 })}
                  className="mt-1 font-mono text-base font-bold"
                />
              </div>

              {/* Payment Mode */}
              <div>
                <Label className="text-xs font-semibold text-foreground">Payment Mode</Label>
                <Select
                  value={state.initialPaymentMode}
                  onChange={(e) => onChange({ initialPaymentMode: e.target.value as any })}
                  className="mt-1"
                >
                  <option value="UPI">UPI (Google Pay / PhonePe / Paytm)</option>
                  <option value="CASH">Cash in Hand</option>
                  <option value="CARD">Debit / Credit Card</option>
                  <option value="BANK_TRANSFER">Direct Bank Transfer / NEFT</option>
                </Select>
              </div>

              {/* Balance Due Highlight */}
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    Remaining Balance:
                  </span>
                  <span className="text-lg font-extrabold text-amber-700 dark:text-amber-400 font-mono">
                    {formatCurrency(balanceDue)}
                  </span>
                </div>
                <p className="text-[10px] text-muted-foreground mt-1">
                  Payable by patron upon trial approval or delivery.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Sketch
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Review Digital Spec Sheet <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
