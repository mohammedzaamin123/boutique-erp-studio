import * as React from "react";
import { Gem, ArrowLeft, ArrowRight, Check, Sparkles, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import { HANDWORK_TYPES, PLACEMENT_ZONES } from "../garment-presets";

interface Step5EmbellishmentsProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step5Embellishments({ state, onChange, onNext, onPrev }: Step5EmbellishmentsProps) {
  const toggleHandwork = (id: string) => {
    const current = [...state.handwork];
    const idx = current.indexOf(id);
    let next: string[];
    if (idx >= 0) {
      next = current.filter((x) => x !== id);
    } else {
      next = [...current, id];
    }

    // suggest artisan handwork price if not set
    const estimatedHandworkPrice = next.length * 1500;
    onChange({
      handwork: next,
      handworkPrice: state.handworkPrice > 0 ? state.handworkPrice : estimatedHandworkPrice,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Gem className="h-5 w-5 text-primary" /> Handwork, Maggam & Embellishment Atelier
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Commission royal artisan hand embroidery, zardosi metallic wire work, Swarovski stone setting, and moti craft.
        </p>
      </div>

      {/* Handwork Types Grid */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Artisan Handwork Techniques (Select Multiple)</CardTitle>
              <CardDescription>Choose the artisan techniques for this garment</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary">
              {state.handwork.length} Techniques Selected
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {HANDWORK_TYPES.map((opt) => {
              const isSelected = state.handwork.includes(opt.id);
              return (
                <div
                  key={opt.id}
                  onClick={() => toggleHandwork(opt.id)}
                  className={cn(
                    "flex flex-col text-left p-3.5 rounded-xl border-2 cursor-pointer transition-all group",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/50 text-foreground"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                      {opt.name}
                    </span>
                    <div
                      className={cn(
                        "flex h-4 w-4 items-center justify-center rounded border transition-colors",
                        isSelected
                          ? "bg-primary border-primary text-primary-foreground"
                          : "border-muted-foreground/40"
                      )}
                    >
                      {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                    </div>
                  </div>
                  {opt.description && (
                    <span className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
                      {opt.description}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Placement Zones */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Embellishment Placement & Coverage Area</CardTitle>
          <CardDescription>Where on the garment the craftsmanship will be centered</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {PLACEMENT_ZONES.map((zone) => {
              const isSelected = state.embellishmentPlacement === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onChange({ embellishmentPlacement: zone.id })}
                  className={cn(
                    "p-2.5 rounded-xl border text-xs font-semibold text-center transition-all flex flex-col items-center justify-center gap-1",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm"
                      : "border-border/60 hover:bg-muted/40 text-foreground"
                  )}
                >
                  <span>{zone.name}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Artisan Handwork Fee & Tailor Instructions */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MessageSquare className="h-4 w-4 text-primary" /> Artisan Crafting Fee & Instructions
          </CardTitle>
          <CardDescription>Specify the artisan billing and custom motifs guidance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-xs">
            <Label className="text-xs">Artisan / Handwork Embroidery Fee (₹)</Label>
            <Input
              type="number"
              value={state.handworkPrice}
              onChange={(e) => onChange({ handworkPrice: Number(e.target.value) || 0 })}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-xs">Motifs & Artisan Notes for the Workshop / Karigar</Label>
            <Textarea
              rows={3}
              placeholder="e.g. Peacock feather motif on center back yoke with 3D cutdana accents. Antique matte zari thread with champagne gold beads along neckline and sleeve hems..."
              value={state.handworkNotes}
              onChange={(e) => onChange({ handworkNotes: e.target.value })}
              className="mt-1 text-xs"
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
          Proceed to Measurements <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
