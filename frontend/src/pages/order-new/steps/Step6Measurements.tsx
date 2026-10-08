import * as React from "react";
import { Ruler, ArrowLeft, ArrowRight, History, BookmarkPlus, Plus, Info, Check } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import { GARMENTS } from "../garment-presets";

interface Step6MeasurementsProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step6Measurements({ state, onChange, onNext, onPrev }: Step6MeasurementsProps) {
  const [customKey, setCustomKey] = React.useState("");
  const [customVal, setCustomVal] = React.useState("");
  const [showAddCustom, setShowAddCustom] = React.useState(false);

  const activeGarment = GARMENTS.find((g) => g.id === state.garmentType) || GARMENTS[0];

  // Fetch client's past saved measurement profiles
  const { data: customerProfiles } = useQuery({
    queryKey: ["customer-measurements-step", state.customerId],
    queryFn: async () => {
      if (!state.customerId) return [];
      const res = await api.get(`/customers/${state.customerId}/measurements`);
      return res.data as { id: string; garmentType: string; label: string; unit: string; values: Record<string, string> }[];
    },
    enabled: !!state.customerId,
  });

  const handleMeasurementChange = (key: string, val: string) => {
    onChange({
      measurements: {
        ...state.measurements,
        [key]: val,
      },
    });
  };

  const handleAddCustom = () => {
    if (!customKey.trim()) return;
    handleMeasurementChange(customKey.trim(), customVal.trim());
    setCustomKey("");
    setCustomVal("");
    setShowAddCustom(false);
  };

  const loadProfile = (profile: { id: string; unit: string; values: Record<string, string> }) => {
    onChange({
      measurementProfileId: profile.id,
      measurementUnit: (profile.unit as any) || state.measurementUnit,
      measurements: { ...profile.values },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Ruler className="h-5 w-5 text-primary" /> Precision Measurement Blueprint
          </h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Calibrated tailoring specifications for {activeGarment.name}.
          </p>
        </div>

        {/* Unit Selector */}
        <div className="flex items-center gap-1.5 p-1 bg-muted/60 rounded-xl border border-border/60 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => onChange({ measurementUnit: "inch" })}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              state.measurementUnit === "inch"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Inches (in)
          </button>
          <button
            type="button"
            onClick={() => onChange({ measurementUnit: "cm" })}
            className={cn(
              "px-3 py-1.5 text-xs font-bold rounded-lg transition-all",
              state.measurementUnit === "cm"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Centimeters (cm)
          </button>
        </div>
      </div>

      {/* Historical Profiles Quick Load */}
      {customerProfiles && customerProfiles.length > 0 && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <History className="h-4 w-4 text-primary" />
              <span>Load Previous Measurements for {state.customerName}:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {customerProfiles.map((p) => (
                <Button
                  key={p.id}
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => loadProfile(p)}
                  className="text-xs h-7 gap-1 bg-background"
                >
                  <BookmarkPlus className="h-3 w-3" />
                  {p.label || p.garmentType} ({p.unit})
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dynamic Measurements Matrix */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Garment Anatomy Measurement Points</CardTitle>
              <CardDescription>
                Values in <span className="font-semibold text-foreground uppercase">{state.measurementUnit}</span>
              </CardDescription>
            </div>
            <span className="text-xs text-muted-foreground">
              {Object.keys(state.measurements).filter((k) => !!state.measurements[k]).length} of{" "}
              {activeGarment.measurements.length} points filled
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {activeGarment.measurements.map((field) => {
              const val = state.measurements[field.key] ?? "";
              return (
                <div
                  key={field.key}
                  className="p-3 rounded-xl border border-border/60 bg-muted/15 focus-within:border-primary/60 focus-within:bg-card transition-all"
                >
                  <div className="flex items-baseline justify-between mb-1">
                    <Label className="text-xs font-bold text-foreground truncate" title={field.label}>
                      {field.label}
                    </Label>
                    <span className="text-[10px] font-mono text-muted-foreground ml-1">
                      {state.measurementUnit}
                    </span>
                  </div>
                  <Input
                    type="text"
                    placeholder={field.defaultValue || "—"}
                    value={val}
                    onChange={(e) => handleMeasurementChange(field.key, e.target.value)}
                    className="font-mono text-sm font-semibold h-9 mt-1"
                  />
                  {field.helper && (
                    <p className="text-[10px] text-muted-foreground mt-1 truncate" title={field.helper}>
                      {field.helper}
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          {/* Any Custom Additional Measurements */}
          {Object.entries(state.measurements)
            .filter(([k]) => !activeGarment.measurements.some((m) => m.key === k))
            .map(([k, val]) => (
              <div
                key={k}
                className="flex items-center gap-3 p-2.5 rounded-xl border border-border/60 bg-muted/20"
              >
                <span className="text-xs font-bold text-foreground w-40 truncate">{k}</span>
                <Input
                  type="text"
                  value={val}
                  onChange={(e) => handleMeasurementChange(k, e.target.value)}
                  className="font-mono text-sm w-32 h-8"
                />
                <span className="text-xs text-muted-foreground">{state.measurementUnit}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const next = { ...state.measurements };
                    delete next[k];
                    onChange({ measurements: next });
                  }}
                  className="text-xs text-destructive hover:bg-destructive/10 h-7 px-2 ml-auto"
                >
                  Remove
                </Button>
              </div>
            ))}

          {/* Add custom measurement field button */}
          <div className="pt-2">
            {!showAddCustom ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowAddCustom(true)}
                className="text-xs gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" /> Add Custom Point
              </Button>
            ) : (
              <div className="flex items-center gap-2 max-w-md p-3 rounded-xl border border-dashed border-primary/50 bg-primary/5">
                <Input
                  type="text"
                  placeholder="Measurement Name (e.g. Bicep, Calf)"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  className="text-xs h-8"
                  autoFocus
                />
                <Input
                  type="text"
                  placeholder="Value"
                  value={customVal}
                  onChange={(e) => setCustomVal(e.target.value)}
                  className="text-xs h-8 w-24"
                />
                <Button type="button" size="sm" onClick={handleAddCustom} className="text-xs h-8">
                  Add
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddCustom(false)}
                  className="text-xs h-8"
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Save to Customer Measurement Profile Toggle */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-foreground flex items-center gap-2">
              <BookmarkPlus className="h-4 w-4 text-primary" /> Save as Patron Measurement Profile
            </p>
            <p className="text-xs text-muted-foreground">
              Archive this measurement blueprint under {state.customerName}'s profile for instant 1-click loading on future orders.
            </p>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center">
            <input
              type="checkbox"
              id="saveProfileCheck"
              checked={state.saveMeasurementProfile}
              onChange={(e) => onChange({ saveMeasurementProfile: e.target.checked })}
              className="h-4 w-4 rounded text-primary focus:ring-primary"
            />
            <label htmlFor="saveProfileCheck" className="text-xs font-semibold text-foreground cursor-pointer">
              Save Profile
            </label>
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Embellishments
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Proceed to Sketch & Media <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
