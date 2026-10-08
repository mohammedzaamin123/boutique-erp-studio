import * as React from "react";
import { Palette, ArrowLeft, ArrowRight, Check, Sparkles, Sliders } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import { FABRIC_CATALOG, LUXURY_PALETTE } from "../garment-presets";

interface Step4FabricColorProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step4FabricColor({ state, onChange, onNext, onPrev }: Step4FabricColorProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Palette className="h-5 w-5 text-primary" /> Fabric Selection, Color Palette & Texture
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Select handloom fabric base, curate bespoke color swatches, and choose metallic zari & piping accents.
        </p>
      </div>

      {/* Fabric Sourcing Mode */}
      <div className="flex items-center gap-3 p-3 rounded-xl border border-border/70 bg-card">
        <span className="text-xs font-semibold text-foreground">Fabric Sourcing Origin:</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange({ fabricSource: "BOUTIQUE", fabricPrice: state.fabricPrice || 1500 })}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border",
              state.fabricSource === "BOUTIQUE"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "border-border/60 hover:bg-muted text-muted-foreground"
            )}
          >
            Boutique In-House Fabric
          </button>
          <button
            type="button"
            onClick={() => onChange({ fabricSource: "CUSTOMER", fabricPrice: 0 })}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border",
              state.fabricSource === "CUSTOMER"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "border-border/60 hover:bg-muted text-muted-foreground"
            )}
          >
            Patron Provided Fabric (Customer Material)
          </button>
        </div>
      </div>

      {/* Fabric Catalog Cards */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Base Textile / Fabric</CardTitle>
              <CardDescription>Select weave type and tactile drape</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary uppercase">
              Current: {FABRIC_CATALOG.find((f) => f.id === state.fabric)?.name || state.fabric}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            {FABRIC_CATALOG.map((f) => {
              const isSelected = state.fabric === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => onChange({ fabric: f.id })}
                  className={cn(
                    "flex flex-col text-left p-3 rounded-xl border-2 transition-all group",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                      : "border-border/60 bg-muted/20 hover:border-border hover:bg-muted/50 text-foreground"
                  )}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold leading-tight group-hover:text-primary transition-colors">
                      {f.name}
                    </span>
                    {isSelected && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3] text-primary" />}
                  </div>
                  {f.description && (
                    <span className="text-[11px] text-muted-foreground mt-1 line-clamp-2 leading-tight">
                      {f.description}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {state.fabricSource === "BOUTIQUE" && (
            <div className="mt-4 pt-4 border-t border-border/50 max-w-xs">
              <Label className="text-xs">Boutique Fabric Cost (₹)</Label>
              <Input
                type="number"
                value={state.fabricPrice}
                onChange={(e) => onChange({ fabricPrice: Number(e.target.value) || 0 })}
                className="mt-1"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Luxury Color Swatch Palette */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Primary Garment Color Palette</CardTitle>
              <CardDescription>Select from curated haute couture shades or pick a custom hex</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-6 w-6 rounded-full border-2 border-white shadow-sm ring-1 ring-border"
                style={{ backgroundColor: state.primaryColor }}
              />
              <span className="font-mono text-xs font-bold text-foreground uppercase">
                {state.primaryColor}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {LUXURY_PALETTE.map((swatch) => {
              const isSelected = state.primaryColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onChange({ primaryColor: swatch.hex })}
                  className={cn(
                    "flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all text-center group",
                    isSelected
                      ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/40 scale-105"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  <div
                    className="h-8 w-8 rounded-full border-2 border-white shadow-sm ring-1 ring-black/10 transition-transform group-hover:scale-110"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="text-[10px] font-medium leading-tight truncate w-full text-foreground">
                    {swatch.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom Color Inputs */}
          <div className="pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label className="text-xs">Custom Hex Code / Color Picker</Label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={state.primaryColor}
                  onChange={(e) => onChange({ primaryColor: e.target.value })}
                  className="h-9 w-12 rounded cursor-pointer border border-border"
                />
                <Input
                  type="text"
                  value={state.primaryColor}
                  onChange={(e) => onChange({ primaryColor: e.target.value })}
                  className="font-mono uppercase text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Border / Piping Accent Color</Label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={state.borderColor || "#DAA520"}
                  onChange={(e) => onChange({ borderColor: e.target.value })}
                  className="h-9 w-12 rounded cursor-pointer border border-border"
                />
                <Input
                  type="text"
                  placeholder="#DAA520 (Gold)"
                  value={state.borderColor}
                  onChange={(e) => onChange({ borderColor: e.target.value })}
                  className="font-mono uppercase text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Zari Thread / Embroidery Tone</Label>
              <Select
                value={state.threadColor || "ANTIQUE_GOLD"}
                onChange={(e) => onChange({ threadColor: e.target.value })}
                className="mt-1 text-xs"
              >
                <option value="ANTIQUE_GOLD">Antique Matte Gold Zari</option>
                <option value="BRIGHT_GOLD">Bright Yellow Gold Zari</option>
                <option value="SILVER_ZARI">Pure Silver / White Zari</option>
                <option value="ROSE_GOLD">Rose Gold Metallic</option>
                <option value="COPPER">Rich Copper Metallic</option>
                <option value="SELF_THREAD">Tone-on-Tone Self Thread</option>
                <option value="CONTRAST_MULTI">Multi-Color Resham Silk</option>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Surface Pattern & Weave */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Surface Pattern & Weave Texture</CardTitle>
          <CardDescription>Select motifs, weave structure, and surface finish</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
            {[
              { id: "SOLID", label: "Solid Monochrome" },
              { id: "ZARI_BUTTAS", label: "Scattered Zari Buttis" },
              { id: "FLORAL_JAAL", label: "Floral Jaal Weave" },
              { id: "BANDHANI_TIE_DYE", label: "Bandhani / Shibori" },
              { id: "STRIPES_ZARI", label: "Metallic Zari Stripes" },
              { id: "FOIL_PRINT", label: "Foil & Khari Print" },
            ].map((pat) => (
              <button
                key={pat.id}
                type="button"
                onClick={() => onChange({ pattern: pat.id })}
                className={cn(
                  "p-2.5 rounded-xl border text-xs font-semibold text-center transition-all",
                  state.pattern === pat.id
                    ? "border-primary bg-primary/10 text-primary shadow-sm"
                    : "border-border/60 hover:bg-muted/40 text-foreground"
                )}
              >
                {pat.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Silhouette
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Proceed to Embellishments <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
