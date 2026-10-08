import * as React from "react";
import { Sparkles, Check, ArrowLeft, ArrowRight, Tag } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { WizardState } from "../types";
import { GARMENTS, GarmentConfig } from "../garment-presets";

interface Step2GarmentProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step2Garment({ state, onChange, onNext, onPrev }: Step2GarmentProps) {
  const [activeCategory, setActiveCategory] = React.useState<"WOMEN" | "MEN">(
    state.gender === "MALE" ? "MEN" : "WOMEN"
  );

  const filteredGarments = GARMENTS.filter((g) => g.category === activeCategory);

  const handleSelectGarment = (garment: GarmentConfig) => {
    // initialize default measurements for this garment if not yet populated
    const initialMeasurements: Record<string, string> = { ...state.measurements };
    garment.measurements.forEach((m) => {
      if (!initialMeasurements[m.key] && m.defaultValue) {
        initialMeasurements[m.key] = m.defaultValue;
      }
    });

    onChange({
      garmentType: garment.id,
      gender: garment.gender,
      customerGender: garment.gender,
      basePrice: garment.defaultBasePrice,
      garmentLabel: state.garmentLabel || garment.name,
      measurements: initialMeasurements,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Garment Category & Silhouette Type
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Select the base garment archetype. Each archetype loads a tailored measurement matrix and construction blueprint.
        </p>
      </div>

      {/* Category Gender Switch Tabs */}
      <div className="flex items-center gap-2 p-1 bg-muted/60 rounded-xl w-fit border border-border/60">
        <button
          type="button"
          onClick={() => {
            setActiveCategory("WOMEN");
            onChange({ gender: "FEMALE" });
          }}
          className={cn(
            "px-5 py-2 text-xs font-semibold rounded-lg transition-all",
            activeCategory === "WOMEN"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Women's Couture (8 Styles)
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveCategory("MEN");
            onChange({ gender: "MALE" });
          }}
          className={cn(
            "px-5 py-2 text-xs font-semibold rounded-lg transition-all",
            activeCategory === "MEN"
              ? "bg-card text-foreground shadow-sm ring-1 ring-border"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          Men's Bespoke Tailoring (5 Styles)
        </button>
      </div>

      {/* Garments Visual Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filteredGarments.map((g) => {
          const isSelected = state.garmentType === g.id;
          return (
            <div
              key={g.id}
              onClick={() => handleSelectGarment(g)}
              className={cn(
                "relative group cursor-pointer rounded-2xl border-2 p-4 transition-all duration-200",
                isSelected
                  ? "border-primary bg-primary/5 shadow-md ring-2 ring-primary/20"
                  : "border-border/70 bg-card hover:border-primary/40 hover:bg-muted/30"
              )}
            >
              {/* Selected Badge */}
              {isSelected && (
                <div className="absolute right-3.5 top-3.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm">
                  <Check className="h-3.5 w-3.5 stroke-[3]" />
                </div>
              )}

              <div className="pr-6">
                <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  {g.category}
                </span>
                <h3 className="text-base font-bold text-foreground mt-0.5 group-hover:text-primary transition-colors">
                  {g.name}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                  {g.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs">
                <span className="text-muted-foreground">Starting Base Tailoring:</span>
                <span className="font-bold text-foreground font-mono">
                  {formatCurrency(g.defaultBasePrice)}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bespoke Garment Label / Custom Nickname */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" /> Garment Custom Label & Tag
          </CardTitle>
          <CardDescription>
            Give this piece an identifiable name for the workshop tag and digital spec sheet
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Custom Garment Name / Tag</Label>
              <Input
                type="text"
                placeholder="e.g. Royal Gold Embroidered Sangeet Blouse"
                value={state.garmentLabel}
                onChange={(e) => onChange({ garmentLabel: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Base Stitching Rate (₹)</Label>
              <Input
                type="number"
                value={state.basePrice}
                onChange={(e) => onChange({ basePrice: Number(e.target.value) || 0 })}
                className="mt-1"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Client
        </Button>
        <Button
          type="button"
          onClick={onNext}
          disabled={!state.garmentType}
          className="gap-2 px-6"
        >
          Proceed to Silhouette & Cut <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
