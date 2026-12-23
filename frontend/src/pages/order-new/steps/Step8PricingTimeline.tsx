import * as React from "react";
import {
  IndianRupee,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Plus,
  Trash2,
  CreditCard,
  CheckCircle2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { cn, formatCurrency } from "@/lib/utils";
import { WizardState, computeTotalPrice } from "../types";
import { DragDropCalendar } from "../DragDropCalendar";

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
  const advanceAmount =
    state.paymentTiming === "ADVANCE" ? Number(state.initialPaymentAmount) || 0 : 0;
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
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" /> Trial & Delivery Dates, Pricing & Payment
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Drag and drop Trial & Delivery dates on the calendar. Payment defaults to <strong>Pay on Delivery</strong> (or take an optional advance).
        </p>
      </div>

      {/* Interactive Drag & Drop Calendar */}
      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" /> Pick Trial & Delivery Dates
          </CardTitle>
          <CardDescription>
            Drag the Trial or Delivery tag onto any day — or click the tag, then click a date
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <DragDropCalendar
            trialDate={state.trialDate}
            deliveryDate={state.deliveryDate}
            onChangeTrial={(d) => onChange({ trialDate: d })}
            onChangeDelivery={(d) => onChange({ deliveryDate: d })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <Label className="text-xs">Trial Date (or type/pick)</Label>
              <Input
                type="date"
                value={state.trialDate}
                onChange={(e) => onChange({ trialDate: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Delivery Date (or type/pick)</Label>
              <Input
                type="date"
                value={state.deliveryDate}
                onChange={(e) => onChange({ deliveryDate: e.target.value })}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Pricing Breakdown */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <IndianRupee className="h-4 w-4 text-primary" /> Price Breakdown
              </CardTitle>
              <CardDescription>Fill only what applies — total updates automatically</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <Label className="text-xs">Stitching Charge (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.basePrice || ""}
                    onChange={(e) => onChange({ basePrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">
                    Fabric Cost (₹)
                    {state.fabricQty > 0 && state.fabricRate > 0 && (
                      <span className="ml-1 text-[10px] text-primary font-semibold">
                        ({state.fabricQty}m × ₹{state.fabricRate}/m)
                      </span>
                    )}
                  </Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.fabricPrice || ""}
                    onChange={(e) => onChange({ fabricPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">
                    Lace / Border (₹)
                    {state.laceQty > 0 && state.laceRate > 0 && (
                      <span className="ml-1 text-[10px] text-primary font-semibold">
                        ({state.laceQty} × ₹{state.laceRate})
                      </span>
                    )}
                  </Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.lacePrice || ""}
                    onChange={(e) => onChange({ lacePrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">
                    Buttons / Tassels (₹)
                    {state.buttonQty > 0 && state.buttonRate > 0 && (
                      <span className="ml-1 text-[10px] text-primary font-semibold">
                        ({state.buttonQty} × ₹{state.buttonRate})
                      </span>
                    )}
                  </Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.buttonPrice || ""}
                    onChange={(e) => onChange({ buttonPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Handwork / Embroidery (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.handworkPrice || ""}
                    onChange={(e) => onChange({ handworkPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Lining / Interlining (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.liningPrice || ""}
                    onChange={(e) => onChange({ liningPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Padding / Cups (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.paddingPrice || ""}
                    onChange={(e) => onChange({ paddingPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs">Can-Can / Flare (₹)</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={state.canCanPrice || ""}
                    onChange={(e) => onChange({ canCanPrice: Number(e.target.value) || 0 })}
                    className="mt-1"
                  />
                </div>
              </div>

              {state.additionalCharges.length > 0 && (
                <div className="pt-2 space-y-2 border-t border-border/50">
                  <span className="text-xs font-semibold text-muted-foreground block">
                    Extra Items (Lace, Buttons, Tassels, etc.):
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

              <div className="flex items-center gap-2 pt-1">
                <Input
                  type="text"
                  placeholder="Extra item (e.g. Lace, Fancy Buttons, Piping)"
                  value={newChargeLabel}
                  onChange={(e) => setNewChargeLabel(e.target.value)}
                  className="text-xs h-9"
                />
                <Input
                  type="number"
                  placeholder="₹"
                  value={newChargeAmount}
                  onChange={(e) => setNewChargeAmount(e.target.value)}
                  className="text-xs h-9 w-28"
                />
                <Button type="button" size="sm" onClick={handleAddCharge} className="text-xs h-9 shrink-0">
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add
                </Button>
              </div>

              <div className="pt-2 border-t border-border/50 max-w-xs">
                <Label className="text-xs">Discount (₹)</Label>
                <Input
                  type="number"
                  placeholder="0"
                  value={state.discount || ""}
                  onChange={(e) => onChange({ discount: Number(e.target.value) || 0 })}
                  className="mt-1 text-emerald-600 dark:text-emerald-400 font-bold"
                />
              </div>

              <div>
                <Label className="text-xs">Special Notes for Tailor</Label>
                <Textarea
                  rows={2}
                  placeholder="e.g. Keep 2 inches margin inside, urgent delivery..."
                  value={state.specialInstructions}
                  onChange={(e) => onChange({ specialInstructions: e.target.value })}
                  className="mt-1 text-xs"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Payment on Delivery or Optional Advance */}
        <div className="space-y-4">
          <Card className="border-2 border-primary/30 bg-card shadow-md">
            <CardHeader className="pb-3 bg-primary/5">
              <CardTitle className="text-base flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-primary" /> Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-4">
              <div className="rounded-xl border border-border/80 bg-muted/40 p-4 text-center">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Total Order Amount
                </p>
                <p className="text-2xl font-black text-primary font-mono mt-1">
                  {formatCurrency(totalPrice)}
                </p>
              </div>

              {/* Payment Timing Choice */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onChange({ paymentTiming: "ON_DELIVERY", initialPaymentAmount: 0 })}
                  className={cn(
                    "p-2.5 rounded-xl border text-xs font-semibold transition-all text-center",
                    state.paymentTiming === "ON_DELIVERY"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-background hover:bg-muted text-foreground"
                  )}
                >
                  Pay on Delivery
                </button>
                <button
                  type="button"
                  onClick={() => onChange({ paymentTiming: "ADVANCE" })}
                  className={cn(
                    "p-2.5 rounded-xl border text-xs font-semibold transition-all text-center",
                    state.paymentTiming === "ADVANCE"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-background hover:bg-muted text-foreground"
                  )}
                >
                  Take Advance Now
                </button>
              </div>

              {state.paymentTiming === "ADVANCE" ? (
                <>
                  <div>
                    <Label className="text-xs font-bold">Advance Received (₹)</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={state.initialPaymentAmount || ""}
                      onChange={(e) => onChange({ initialPaymentAmount: Number(e.target.value) || 0 })}
                      className="mt-1 font-mono text-base font-bold"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold">Payment Mode</Label>
                    <Select
                      value={state.initialPaymentMode}
                      onChange={(e) => onChange({ initialPaymentMode: e.target.value as any })}
                      className="mt-1"
                    >
                      <option value="UPI">UPI (GPay / PhonePe / Paytm)</option>
                      <option value="CASH">Cash</option>
                      <option value="CARD">Card</option>
                      <option value="BANK_TRANSFER">Bank Transfer</option>
                    </Select>
                  </div>
                </>
              ) : (
                <div className="flex items-start gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-xs text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>Full amount will be collected at the time of delivery.</span>
                </div>
              )}

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                    Due on Delivery:
                  </span>
                  <span className="text-lg font-extrabold text-amber-700 dark:text-amber-400 font-mono">
                    {formatCurrency(balanceDue)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to 3D & Sketch
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Review Final Order <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
