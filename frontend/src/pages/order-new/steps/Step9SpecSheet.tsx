import * as React from "react";
import { FileCheck, ArrowLeft, Printer, Sparkles, User, Scissors, Palette, Gem, Ruler, Calendar, CheckCircle2, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { WizardState, computeTotalPrice } from "../types";
import { GARMENTS, NECK_OPTIONS, SLEEVE_OPTIONS, BACK_OPTIONS, FABRIC_CATALOG, HANDWORK_TYPES, PLACEMENT_ZONES } from "../garment-presets";

interface Step9SpecSheetProps {
  state: WizardState;
  onSubmit: () => void;
  onPrev: () => void;
  isSubmitting: boolean;
  error?: string;
}

export function Step9SpecSheet({ state, onSubmit, onPrev, isSubmitting, error }: Step9SpecSheetProps) {
  const garment = GARMENTS.find((g) => g.id === state.garmentType);
  const neck = NECK_OPTIONS.find((n) => n.id === state.neck);
  const sleeve = SLEEVE_OPTIONS.find((s) => s.id === state.sleeve);
  const back = BACK_OPTIONS.find((b) => b.id === state.back);
  const fabric = FABRIC_CATALOG.find((f) => f.id === state.fabric);
  const placement = PLACEMENT_ZONES.find((p) => p.id === state.embellishmentPlacement);
  const totalPrice = computeTotalPrice(state);
  const advanceAmount = Number(state.initialPaymentAmount) || 0;
  const balanceDue = Math.max(0, totalPrice - advanceAmount);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <FileCheck className="h-5 w-5 text-primary" /> Digital Atelier Job Sheet & Final Review
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Review the complete haute couture specification before commissioning the master tailors.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => window.print()} className="gap-1.5">
            <Printer className="h-3.5 w-3.5" /> Print Workshop Sheet
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-3.5 flex items-center gap-2.5 text-xs text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Spec Card */}
      <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-md space-y-6">
        {/* Atelier Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-border/60 pb-5 gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-xl font-extrabold text-foreground">
                {state.garmentLabel || garment?.name}
              </span>
              <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                {state.occasion}
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-primary" /> Patron:{" "}
              <strong className="text-foreground">{state.customerName}</strong> · Phone: {state.customerPhone || "—"}
            </p>
          </div>

          <div className="text-right">
            <span className="text-xs font-medium text-muted-foreground block">Order Value</span>
            <span className="text-2xl font-black text-primary font-mono">{formatCurrency(totalPrice)}</span>
            <span className="text-[11px] text-muted-foreground block">
              Advance: {formatCurrency(advanceAmount)} ({state.initialPaymentMode}) · Balance: {formatCurrency(balanceDue)}
            </span>
          </div>
        </div>

        {/* 3-Column Studio Blueprint Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Column 1: Silhouette & Construction */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 border-b pb-1.5">
              <Scissors className="h-3.5 w-3.5" /> Silhouette & Architecture
            </h4>
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Front Neckline:</span>
                <span className="font-semibold text-foreground">{neck?.name || state.neck}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Sleeve Silhouette:</span>
                <span className="font-semibold text-foreground">{sleeve?.name || state.sleeve}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Back Opening:</span>
                <span className="font-semibold text-foreground">{back?.name || state.back}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Closure Mechanism:</span>
                <span className="font-semibold text-foreground">{state.closure}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Padding / Cups:</span>
                <span className="font-semibold text-foreground">{state.padding}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Lining:</span>
                <span className="font-semibold text-foreground">{state.lining}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Can-Can Flare:</span>
                <span className="font-semibold text-foreground">{state.canCan}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-muted-foreground">Fit Ease:</span>
                <span className="font-semibold text-foreground">{state.fit}</span>
              </div>
            </div>
          </div>

          {/* Column 2: Fabric & Palette */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 border-b pb-1.5">
              <Palette className="h-3.5 w-3.5" /> Fabric & Embellishments
            </h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2.5 p-2 rounded-lg bg-muted/30">
                <div
                  className="h-6 w-6 rounded-full border-2 border-white shadow-sm ring-1 ring-border shrink-0"
                  style={{ backgroundColor: state.primaryColor }}
                />
                <div>
                  <p className="font-bold text-foreground">{fabric?.name || state.fabric}</p>
                  <p className="text-[10px] text-muted-foreground">
                    Color: {state.primaryColor} · {state.fabricSource}
                  </p>
                </div>
              </div>

              {state.borderColor && (
                <div className="flex justify-between py-1 border-b border-border/40">
                  <span className="text-muted-foreground">Piping / Border:</span>
                  <span className="font-semibold font-mono">{state.borderColor}</span>
                </div>
              )}

              <div className="flex justify-between py-1 border-b border-border/40">
                <span className="text-muted-foreground">Zari Thread Tone:</span>
                <span className="font-semibold">{state.threadColor}</span>
              </div>

              <div className="pt-1">
                <span className="text-muted-foreground block mb-1">Handwork Techniques:</span>
                <div className="flex flex-wrap gap-1">
                  {state.handwork.map((h) => {
                    const hw = HANDWORK_TYPES.find((x) => x.id === h);
                    return (
                      <span
                        key={h}
                        className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300"
                      >
                        {hw?.name || h}
                      </span>
                    );
                  })}
                </div>
              </div>

              {placement && (
                <div className="pt-1">
                  <span className="text-muted-foreground block">Placement Zone:</span>
                  <span className="font-semibold text-foreground">{placement.name}</span>
                </div>
              )}

              {state.handworkNotes && (
                <div className="p-2 rounded-lg bg-muted/30 text-[11px] text-muted-foreground mt-2">
                  <strong className="text-foreground block">Karigar Note:</strong>
                  {state.handworkNotes}
                </div>
              )}
            </div>
          </div>

          {/* Column 3: Timeline & Schedule */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 border-b pb-1.5">
              <Calendar className="h-3.5 w-3.5" /> Schedule & Production
            </h4>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl border border-border/60 bg-muted/20">
                <span className="text-muted-foreground block text-[11px]">Fitting Trial:</span>
                <span className="text-sm font-bold text-foreground">
                  {state.trialDate ? formatDate(state.trialDate) : "To Be Scheduled"}
                </span>
              </div>

              <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <span className="text-emerald-700 dark:text-emerald-400 block text-[11px] font-medium">
                  Promised Final Delivery:
                </span>
                <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                  {state.deliveryDate ? formatDate(state.deliveryDate) : "To Be Scheduled"}
                </span>
              </div>

              {state.specialInstructions && (
                <div className="p-2.5 rounded-lg border border-border/60 bg-muted/20 text-[11px]">
                  <strong className="text-foreground block">Master Tailor Instructions:</strong>
                  <p className="text-muted-foreground mt-0.5">{state.specialInstructions}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Measurements Grid */}
        <div className="pt-4 border-t border-border/60">
          <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 mb-3">
            <Ruler className="h-3.5 w-3.5" /> Tailoring Measurements ({state.measurementUnit})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {Object.entries(state.measurements)
              .filter(([_, val]) => !!val)
              .map(([key, val]) => (
                <div key={key} className="p-2 rounded-lg border border-border/60 bg-muted/30 text-center">
                  <span className="text-[10px] text-muted-foreground block uppercase font-medium truncate" title={key}>
                    {key}
                  </span>
                  <span className="text-sm font-mono font-bold text-foreground">{val}</span>
                </div>
              ))}
          </div>
        </div>

        {/* Sketch & Reference Photos (if any) */}
        {(state.sketchData || state.referenceImages.length > 0) && (
          <div className="pt-4 border-t border-border/60 grid grid-cols-1 md:grid-cols-2 gap-4">
            {state.sketchData && (
              <div>
                <span className="text-xs font-bold text-muted-foreground uppercase block mb-2">
                  Atelier Sketch Schematic
                </span>
                <div className="rounded-xl border border-border overflow-hidden bg-white max-h-48 flex items-center justify-center p-2">
                  <img src={state.sketchData} alt="Garment Sketch" className="max-h-44 object-contain" />
                </div>
              </div>
            )}

            {state.referenceImages.length > 0 && (
              <div>
                <span className="text-xs font-bold text-muted-foreground uppercase block mb-2">
                  Reference Photos ({state.referenceImages.length})
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {state.referenceImages.slice(0, 3).map((img, i) => (
                    <div key={i} className="aspect-square rounded-lg border overflow-hidden bg-muted">
                      <img src={img} alt={`Ref ${i}`} className="w-full h-full object-cover" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Confirmation & Submission Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Pricing
        </Button>

        <Button
          type="button"
          onClick={onSubmit}
          disabled={isSubmitting || !state.customerId}
          className="gap-2 px-8 py-6 text-sm font-bold bg-primary text-primary-foreground shadow-lg hover:shadow-xl transition-all"
        >
          {isSubmitting ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              <span>Generating Order & Launching Atelier Workflow...</span>
            </div>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              <span>Confirm & Launch Production Workflow</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
