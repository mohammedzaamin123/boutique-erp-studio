import * as React from "react";
import { Sparkles, Check, ArrowLeft, ArrowRight, Tag, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { formatCurrency, cn } from "@/lib/utils";
import { WizardState } from "../types";
import {
  GARMENTS,
  GarmentConfig,
  OCCASION_OPTIONS,
  PRIORITY_OPTIONS,
} from "../garment-presets";
import { OptionGridWithCustom } from "../OptionGridWithCustom";

interface Step2GarmentProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step2Garment({ state, onChange, onNext, onPrev }: Step2GarmentProps) {
  const [activeCategory, setActiveCategory] = React.useState<"WOMEN" | "MEN" | "KIDS" | "CUSTOM">(() => {
    if (state.garmentType && !GARMENTS.some((g) => g.id === state.garmentType)) return "CUSTOM";
    if (state.gender === "MALE") return "MEN";
    return "WOMEN";
  });

  const filteredGarments = GARMENTS.filter((g) => g.category === activeCategory);

  const handleSelectGarment = (garment: GarmentConfig) => {
    const patch: Partial<WizardState> = {
      garmentType: garment.id,
      gender: garment.gender,
      customerGender: state.customerGender || garment.gender,
    };
    // Only fill basePrice if the user hasn't typed a custom price yet
    if (!state.basePrice) patch.basePrice = garment.defaultBasePrice;
    // Update label only if user hasn't typed a custom label
    if (!state.garmentLabel) patch.garmentLabel = garment.name;
    onChange(patch);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" /> Choose Clothing Type
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Pick any style below or choose <strong>Custom</strong> to type your own clothing type. Everything updates live as you type.
        </p>
      </div>

      {/* Category Switch Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1 bg-muted/60 rounded-xl w-fit border border-border/60">
        {(
          [
            { id: "WOMEN", label: "Women" },
            { id: "MEN", label: "Men" },
            { id: "KIDS", label: "Kids / Uniform" },
            { id: "CUSTOM", label: "Custom Clothing" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveCategory(tab.id);
              if (tab.id === "WOMEN") onChange({ gender: "FEMALE" });
              if (tab.id === "MEN") onChange({ gender: "MALE" });
            }}
            className={cn(
              "px-4 py-2 text-xs font-semibold rounded-lg transition-all",
              activeCategory === tab.id
                ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Custom Clothing Free-Text Card */}
      {activeCategory === "CUSTOM" ? (
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Pencil className="h-4 w-4 text-primary" /> Custom Clothing Type
            </CardTitle>
            <CardDescription>Type any clothing type you want to stitch (e.g. Cape Gown, Dhoti Set, Crop Top, Coat)</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Clothing Type</Label>
              <Input
                type="text"
                placeholder="e.g. Indo-Western Cape Lehenga"
                value={state.garmentType}
                onChange={(e) =>
                  onChange({
                    garmentType: e.target.value,
                    garmentLabel: e.target.value,
                  })
                }
                className="mt-1"
                autoFocus
              />
            </div>
            <div>
              <Label className="text-xs">For (Optional)</Label>
              <div className="flex gap-2 mt-1">
                {(["FEMALE", "MALE"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChange({ gender: g })}
                    className={cn(
                      "flex-1 py-2 text-xs font-semibold rounded-lg border transition-all",
                      state.gender === g
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-muted"
                    )}
                  >
                    {g === "FEMALE" ? "Women / Girl" : "Men / Boy"}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredGarments.map((g) => {
            const isSelected = state.garmentType === g.id;
            return (
              <div
                key={g.id}
                onClick={() => handleSelectGarment(g)}
                className={cn(
                  "relative cursor-pointer rounded-2xl border-2 p-4 transition-all duration-150",
                  isSelected
                    ? "border-primary bg-primary/5 shadow-sm ring-1 ring-primary/20"
                    : "border-border/70 bg-card hover:border-primary/40 hover:bg-muted/30"
                )}
              >
                {isSelected && (
                  <div className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                )}

                <div className="pr-6">
                  <h3 className="text-sm font-bold text-foreground">{g.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                    {g.description}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Typical base</span>
                  <span className="font-semibold text-foreground font-mono">
                    {formatCurrency(g.defaultBasePrice)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Label & Base Rate — always editable */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Tag className="h-4 w-4 text-primary" /> Order Name & Base Price
          </CardTitle>
          <CardDescription>
            Edit the name shown on the job card and set the stitching rate.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="text-xs">Custom Name / Label</Label>
            <Input
              type="text"
              placeholder="e.g. Red Bridal Blouse, Blue Formal Pant"
              value={state.garmentLabel}
              onChange={(e) => onChange({ garmentLabel: e.target.value })}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">Base Stitching Price (₹)</Label>
            <Input
              type="number"
              placeholder="0"
              value={state.basePrice || ""}
              onChange={(e) => onChange({ basePrice: Number(e.target.value) || 0 })}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Occasion with Custom Option */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Occasion</CardTitle>
          <CardDescription>Pick an occasion or choose Custom to type your own</CardDescription>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={OCCASION_OPTIONS}
            value={state.occasion}
            onChange={(val) => onChange({ occasion: val })}
            placeholder="Type occasion (e.g. Anniversary, College Farewell, Naming Ceremony)"
            columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          />
        </CardContent>
      </Card>

      {/* Priority with Custom Option */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Order Priority</CardTitle>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={PRIORITY_OPTIONS}
            value={state.priority}
            onChange={(val) => onChange({ priority: val })}
            placeholder="Type priority note (e.g. Same Day, VIP Rush)"
            columnsClass="grid-cols-2 sm:grid-cols-4"
          />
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
          disabled={!state.garmentType && !state.garmentLabel}
          className="gap-2 px-6"
        >
          Next: Style & Fit <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
