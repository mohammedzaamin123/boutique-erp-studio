import * as React from "react";
import { Scissors, ArrowLeft, ArrowRight, Check, Sparkles, Layers, ShieldCheck } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import {
  NECK_OPTIONS,
  SLEEVE_OPTIONS,
  BACK_OPTIONS,
  CLOSURE_OPTIONS,
  LINING_OPTIONS,
  PADDING_OPTIONS,
  CAN_CAN_OPTIONS,
  FIT_OPTIONS,
} from "../garment-presets";

interface Step3ArchitectureProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step3Architecture({ state, onChange, onNext, onPrev }: Step3ArchitectureProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Scissors className="h-5 w-5 text-primary" /> Silhouette, Cut & Construction Architecture
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Sculpt the neckline, sleeve drape, back opening, and interior structural boning & padding.
        </p>
      </div>

      {/* Neckline Selector */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Front Neckline Styling</CardTitle>
              <CardDescription>Select the front collarbone and neckline contour</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary uppercase">
              Current: {NECK_OPTIONS.find((n) => n.id === state.neck)?.name || state.neck}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {NECK_OPTIONS.map((opt) => {
              const isSelected = state.neck === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ neck: opt.id })}
                  className={cn(
                    "flex flex-col text-left p-3 rounded-xl border-2 transition-all group",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/50 text-foreground"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                      {opt.name}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3] text-primary" />}
                  </div>
                  {opt.description && (
                    <span className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-tight">
                      {opt.description}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Sleeve Style & Length */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Sleeve Silhouette & Proportion</CardTitle>
              <CardDescription>Specify arm length, sleeve volume, and cuff style</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary uppercase">
              Current: {SLEEVE_OPTIONS.find((s) => s.id === state.sleeve)?.name || state.sleeve}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {SLEEVE_OPTIONS.map((opt) => {
              const isSelected = state.sleeve === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ sleeve: opt.id, sleeveLength: opt.id })}
                  className={cn(
                    "flex flex-col text-left p-3 rounded-xl border-2 transition-all group",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/50 text-foreground"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                      {opt.name}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3] text-primary" />}
                  </div>
                  {opt.description && (
                    <span className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-tight">
                      {opt.description}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Back Neck & Opening Architecture */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Back Cutout & Opening</CardTitle>
              <CardDescription>Dramatic bridal backless, keyholes, or classic scoop with dori ties</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary uppercase">
              Current: {BACK_OPTIONS.find((b) => b.id === state.back)?.name || state.back}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-2.5">
            {BACK_OPTIONS.map((opt) => {
              const isSelected = state.back === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ back: opt.id })}
                  className={cn(
                    "flex flex-col text-left p-3 rounded-xl border-2 transition-all group",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/50 text-foreground"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                      {opt.name}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3] text-primary" />}
                  </div>
                  {opt.description && (
                    <span className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-tight">
                      {opt.description}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Closure & Fastener Type */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Closure Mechanism</CardTitle>
          <CardDescription>How the garment fastens on the body</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {CLOSURE_OPTIONS.map((opt) => {
              const isSelected = state.closure === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ closure: opt.id })}
                  className={cn(
                    "flex flex-col text-left p-2.5 rounded-xl border-2 transition-all",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border/60 bg-muted/20 hover:border-border text-foreground"
                  )}
                >
                  <span className="text-xs font-bold">{opt.name}</span>
                  <span className="text-[10px] text-muted-foreground mt-0.5">{opt.description}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Structural Construction Matrix: Padding, Lining, Can-Can, Fit */}
      <Card className="border-primary/30">
        <CardHeader className="pb-3 bg-muted/20">
          <CardTitle className="text-base flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" /> Internal Construction & Comfort Engineering
          </CardTitle>
          <CardDescription>
            Specify inner lining materials, molded cups, understructure, and ease
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4">
          {/* Padding */}
          <div>
            <Label className="text-xs font-semibold">Padding / Cups</Label>
            <div className="space-y-1.5 mt-1.5">
              {PADDING_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors",
                    state.padding === opt.id
                      ? "border-primary bg-primary/5 font-semibold text-primary"
                      : "border-border/60 hover:bg-muted/40 text-muted-foreground"
                  )}
                >
                  <span>{opt.name}</span>
                  <input
                    type="radio"
                    name="padding"
                    checked={state.padding === opt.id}
                    onChange={() => {
                      const cost = opt.id === "NONE" ? 0 : 250;
                      onChange({ padding: opt.id, paddingPrice: cost });
                    }}
                    className="h-3.5 w-3.5 text-primary"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Lining */}
          <div>
            <Label className="text-xs font-semibold">Lining Material</Label>
            <div className="space-y-1.5 mt-1.5">
              {LINING_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors",
                    state.lining === opt.id
                      ? "border-primary bg-primary/5 font-semibold text-primary"
                      : "border-border/60 hover:bg-muted/40 text-muted-foreground"
                  )}
                >
                  <span>{opt.name}</span>
                  <input
                    type="radio"
                    name="lining"
                    checked={state.lining === opt.id}
                    onChange={() => {
                      const cost = opt.id === "NONE" ? 0 : 350;
                      onChange({ lining: opt.id, liningPrice: cost });
                    }}
                    className="h-3.5 w-3.5 text-primary"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Can-Can */}
          <div>
            <Label className="text-xs font-semibold">Can-Can / Flare Net</Label>
            <div className="space-y-1.5 mt-1.5">
              {CAN_CAN_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors",
                    state.canCan === opt.id
                      ? "border-primary bg-primary/5 font-semibold text-primary"
                      : "border-border/60 hover:bg-muted/40 text-muted-foreground"
                  )}
                >
                  <span>{opt.name}</span>
                  <input
                    type="radio"
                    name="canCan"
                    checked={state.canCan === opt.id}
                    onChange={() => {
                      let cost = 0;
                      if (opt.id === "SINGLE_LAYER") cost = 600;
                      if (opt.id === "DOUBLE_LAYER") cost = 1200;
                      if (opt.id === "HEAVY_FLARE") cost = 1800;
                      onChange({ canCan: opt.id, canCanPrice: cost });
                    }}
                    className="h-3.5 w-3.5 text-primary"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Fit Ease */}
          <div>
            <Label className="text-xs font-semibold">Fit Preference & Ease</Label>
            <div className="space-y-1.5 mt-1.5">
              {FIT_OPTIONS.map((opt) => (
                <label
                  key={opt.id}
                  className={cn(
                    "flex items-center justify-between p-2 rounded-lg border text-xs cursor-pointer transition-colors",
                    state.fit === opt.id
                      ? "border-primary bg-primary/5 font-semibold text-primary"
                      : "border-border/60 hover:bg-muted/40 text-muted-foreground"
                  )}
                >
                  <span>{opt.name}</span>
                  <input
                    type="radio"
                    name="fit"
                    checked={state.fit === opt.id}
                    onChange={() => onChange({ fit: opt.id })}
                    className="h-3.5 w-3.5 text-primary"
                  />
                </label>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Garment
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Proceed to Fabric & Palette <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
