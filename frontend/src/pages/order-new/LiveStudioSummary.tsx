import * as React from "react";
import { Sparkles, Calendar, User, Scissors, Palette, Gem, IndianRupee, Clock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { WizardState, computeTotalPrice } from "./types";
import { GARMENTS, NECK_OPTIONS, SLEEVE_OPTIONS, BACK_OPTIONS, FABRIC_CATALOG, HANDWORK_TYPES } from "./garment-presets";

interface LiveStudioSummaryProps {
  state: WizardState;
  onJumpToStep?: (step: number) => void;
}

export function LiveStudioSummary({ state, onJumpToStep }: LiveStudioSummaryProps) {
  const garment = GARMENTS.find((g) => g.id === state.garmentType);
  const neck = NECK_OPTIONS.find((n) => n.id === state.neck);
  const sleeve = SLEEVE_OPTIONS.find((s) => s.id === state.sleeve);
  const back = BACK_OPTIONS.find((b) => b.id === state.back);
  const fabric = FABRIC_CATALOG.find((f) => f.id === state.fabric);
  const totalPrice = computeTotalPrice(state);
  const advancePaid = Number(state.initialPaymentAmount) || 0;
  const balanceDue = Math.max(0, totalPrice - advancePaid);
  const measurementsCount = Object.keys(state.measurements).filter((k) => !!state.measurements[k]).length;

  return (
    <Card className="sticky top-6 border-border/80 bg-card/95 shadow-lg backdrop-blur-md">
      <CardHeader className="border-b border-border/50 pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <CardTitle className="text-sm font-semibold tracking-wide">Live Atelier Summary</CardTitle>
          </div>
          {state.priority === "BRIDAL" ? (
            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-rose-600 dark:text-rose-400">
              BRIDAL PRIORITY
            </span>
          ) : state.priority === "EXPRESS" ? (
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-600 dark:text-amber-400">
              EXPRESS
            </span>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="space-y-4 pt-4 text-xs">
        {/* Client & Garment Banner */}
        <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-foreground text-sm">
                {state.garmentLabel || garment?.name || "Unselected Garment"}
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5 flex items-center gap-1.5">
                <User className="h-3 w-3" />
                {state.customerName || "No client selected"}
              </p>
            </div>
            {state.occasion && (
              <Badge className="border border-border/70 bg-background/80 text-[10px] text-foreground">
                {state.occasion}
              </Badge>
            )}
          </div>
        </div>

        {/* Color & Fabric Swatch Card */}
        <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Palette className="h-3 w-3 text-primary" /> Fabric & Swatch
            </span>
            {onJumpToStep && (
              <button
                type="button"
                onClick={() => onJumpToStep(4)}
                className="text-[10px] text-primary hover:underline"
              >
                Edit
              </button>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <div
              className="h-8 w-8 rounded-full border-2 border-white shadow-sm ring-1 ring-border/80 shrink-0"
              style={{ backgroundColor: state.primaryColor || "#8B0000" }}
              title={state.primaryColor}
            />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-foreground truncate">
                {fabric?.name || state.fabric || "Custom Fabric"}
              </p>
              <p className="text-[10px] text-muted-foreground">
                {state.fabricSource === "BOUTIQUE" ? "Boutique Sourced" : "Customer Provided"} · {state.pattern}
              </p>
            </div>
          </div>
        </div>

        {/* Silhouette & Cut Tags */}
        <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
              <Scissors className="h-3 w-3 text-primary" /> Silhouette Architecture
            </span>
            {onJumpToStep && (
              <button
                type="button"
                onClick={() => onJumpToStep(3)}
                className="text-[10px] text-primary hover:underline"
              >
                Edit
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-md bg-background px-2 py-1 text-[11px] font-medium border border-border/50 text-foreground">
              Neck: {neck?.name || state.neck || "Custom"}
            </span>
            <span className="rounded-md bg-background px-2 py-1 text-[11px] font-medium border border-border/50 text-foreground">
              Sleeve: {sleeve?.name || state.sleeve || "Custom"}
            </span>
            <span className="rounded-md bg-background px-2 py-1 text-[11px] font-medium border border-border/50 text-foreground">
              Back: {back?.name || state.back || "Custom"}
            </span>
            {state.padding !== "NONE" && (
              <span className="rounded-md bg-background px-2 py-1 text-[11px] font-medium border border-border/50 text-foreground">
                Padded
              </span>
            )}
            {state.canCan !== "NONE" && (
              <span className="rounded-md bg-background px-2 py-1 text-[11px] font-medium border border-border/50 text-foreground">
                Can-Can
              </span>
            )}
          </div>
        </div>

        {/* Handwork & Embellishments */}
        {state.handwork.length > 0 && (
          <div className="rounded-xl border border-border/60 bg-muted/30 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                <Gem className="h-3 w-3 text-primary" /> Artisan Embellishments
              </span>
              {onJumpToStep && (
                <button
                  type="button"
                  onClick={() => onJumpToStep(5)}
                  className="text-[10px] text-primary hover:underline"
                >
                  Edit
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1">
              {state.handwork.map((h) => {
                const item = HANDWORK_TYPES.find((x) => x.id === h);
                return (
                  <span
                    key={h}
                    className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300 border border-amber-500/20"
                  >
                    {item?.name || h}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {/* Measurements summary */}
        <div className="flex items-center justify-between rounded-xl border border-border/60 bg-muted/30 px-3 py-2.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Measurements Captured:
          </span>
          <span className="font-semibold text-foreground">
            {measurementsCount} parameters ({state.measurementUnit})
          </span>
        </div>

        {/* Production Dates */}
        <div className="space-y-1.5 rounded-xl border border-border/60 bg-muted/30 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3 text-amber-500" /> Trial Fitting:
            </span>
            <span className="font-semibold text-foreground">
              {state.trialDate ? formatDate(state.trialDate) : "To be scheduled"}
            </span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground flex items-center gap-1">
              <Calendar className="h-3 w-3 text-emerald-500" /> Final Delivery:
            </span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {state.deliveryDate ? formatDate(state.deliveryDate) : "Pending"}
            </span>
          </div>
        </div>

        {/* Pricing Box */}
        <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-3.5">
          <div className="space-y-1 text-[11px] border-b border-primary/10 pb-2 mb-2 text-muted-foreground">
            <div className="flex justify-between">
              <span>Base Tailoring:</span>
              <span className="font-mono text-foreground">{formatCurrency(state.basePrice)}</span>
            </div>
            {Number(state.fabricPrice) > 0 && (
              <div className="flex justify-between">
                <span>Fabric:</span>
                <span className="font-mono text-foreground">{formatCurrency(state.fabricPrice)}</span>
              </div>
            )}
            {Number(state.handworkPrice) > 0 && (
              <div className="flex justify-between">
                <span>Handwork / Maggam:</span>
                <span className="font-mono text-foreground">{formatCurrency(state.handworkPrice)}</span>
              </div>
            )}
            {(Number(state.liningPrice) > 0 || Number(state.paddingPrice) > 0 || Number(state.canCanPrice) > 0) && (
              <div className="flex justify-between">
                <span>Structure (Lining/Cups/Flare):</span>
                <span className="font-mono text-foreground">
                  {formatCurrency((Number(state.liningPrice) || 0) + (Number(state.paddingPrice) || 0) + (Number(state.canCanPrice) || 0))}
                </span>
              </div>
            )}
            {Number(state.discount) > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                <span>Discount:</span>
                <span className="font-mono">-{formatCurrency(state.discount)}</span>
              </div>
            )}
          </div>

          <div className="flex items-baseline justify-between pt-1">
            <span className="text-xs font-bold uppercase tracking-wider text-foreground">
              Total Order Value
            </span>
            <span className="text-xl font-extrabold tabular-nums text-primary font-mono">
              {formatCurrency(totalPrice)}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between text-[11px] pt-1 border-t border-primary/10">
            <span className="text-muted-foreground">Advance Deposit:</span>
            <span className="font-semibold text-foreground font-mono">{formatCurrency(advancePaid)}</span>
          </div>
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-muted-foreground">Balance on Delivery:</span>
            <span className="font-bold text-amber-600 dark:text-amber-400 font-mono">
              {formatCurrency(balanceDue)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
