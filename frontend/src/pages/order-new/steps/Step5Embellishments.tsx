import * as React from "react";
import { Gem, ArrowLeft, ArrowRight, Check, Plus, X, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import { HANDWORK_TYPES, PLACEMENT_ZONES } from "../garment-presets";
import { OptionGridWithCustom } from "../OptionGridWithCustom";

interface Step5EmbellishmentsProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step5Embellishments({ state, onChange, onNext, onPrev }: Step5EmbellishmentsProps) {
  const [customWork, setCustomWork] = React.useState("");

  const toggleHandwork = (id: string) => {
    const exists = state.handwork.includes(id);
    const next = exists ? state.handwork.filter((x) => x !== id) : [...state.handwork, id];
    onChange({ handwork: next });
  };

  const addCustomWork = () => {
    const trimmed = customWork.trim();
    if (!trimmed) return;
    if (!state.handwork.includes(trimmed)) {
      onChange({ handwork: [...state.handwork, trimmed] });
    }
    setCustomWork("");
  };

  const customItems = state.handwork.filter((h) => !HANDWORK_TYPES.some((t) => t.id === h));

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Gem className="h-5 w-5 text-primary" /> Handwork & Embroidery
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Pick any work you need or add your own custom handwork. Leave empty if plain stitching.
        </p>
      </div>

      {/* Handwork Techniques */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Work Types (Select Any)</CardTitle>
            <span className="text-xs font-semibold text-primary">
              {state.handwork.length} selected
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {HANDWORK_TYPES.map((opt) => {
              const isSelected = state.handwork.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleHandwork(opt.id)}
                  className={cn(
                    "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium transition-all text-left",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "border-border/70 bg-muted/20 hover:bg-muted/50 text-foreground"
                  )}
                >
                  <span>{opt.name}</span>
                  {isSelected && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3]" />}
                </button>
              );
            })}
          </div>

          {/* Custom handwork chips */}
          {customItems.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {customItems.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary border border-primary/30 px-3 py-1 text-xs font-semibold"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => toggleHandwork(item)}
                    className="hover:text-destructive"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Add Custom Handwork */}
          <div className="flex items-center gap-2 pt-2 border-t border-border/50">
            <Input
              type="text"
              placeholder="Add custom work (e.g. Name embroidery, Chikankari, French knots)"
              value={customWork}
              onChange={(e) => setCustomWork(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addCustomWork();
                }
              }}
              className="text-sm"
            />
            <Button type="button" size="sm" onClick={addCustomWork} className="shrink-0 gap-1">
              <Plus className="h-4 w-4" /> Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Placement Zone with Custom */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Where should the work go?</CardTitle>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={PLACEMENT_ZONES}
            value={state.embellishmentPlacement}
            onChange={(val) => onChange({ embellishmentPlacement: val })}
            placeholder="Type custom placement (e.g. Collar + pocket + cuffs)"
            columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
          />
        </CardContent>
      </Card>

      {/* Fee & Notes */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" /> Work Charge & Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs">
            <Label className="text-xs">Handwork / Embroidery Charge (₹)</Label>
            <Input
              type="number"
              placeholder="0"
              value={state.handworkPrice || ""}
              onChange={(e) => onChange({ handworkPrice: Number(e.target.value) || 0 })}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-xs">Notes for Karigar / Tailor</Label>
            <Textarea
              rows={3}
              placeholder="Describe motifs, thread shade, lace placement, or anything special..."
              value={state.handworkNotes}
              onChange={(e) => onChange({ handworkNotes: e.target.value })}
              className="mt-1 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Fabric
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Next: Measurements <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
