import * as React from "react";
import { Palette, ArrowLeft, ArrowRight, Camera, Upload, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { WizardState } from "../types";
import {
  FABRIC_CATALOG,
  LUXURY_PALETTE,
  THREAD_COLOR_OPTIONS,
  PATTERN_OPTIONS,
} from "../garment-presets";
import { OptionGridWithCustom, optionLabel } from "../OptionGridWithCustom";

interface Step4FabricColorProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

function SinglePhotoUploader({
  title,
  hint,
  value,
  onChange,
}: {
  title: string;
  hint: string;
  value: string;
  onChange: (dataUrl: string) => void;
}) {
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (ev.target?.result) onChange(ev.target.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 p-3 flex flex-col gap-2">
      <div>
        <p className="text-xs font-bold text-foreground">{title}</p>
        <p className="text-[11px] text-muted-foreground">{hint}</p>
      </div>

      {value ? (
        <div className="relative rounded-lg overflow-hidden border border-border bg-background">
          <img src={value} alt={title} className="w-full h-36 object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-destructive"
            title="Remove photo"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="h-36 rounded-lg border border-border/60 bg-background hover:bg-primary/5 hover:border-primary/40 flex flex-col items-center justify-center gap-1.5 text-muted-foreground hover:text-primary transition-all"
        >
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4" />
            <Upload className="h-4 w-4" />
          </div>
          <span className="text-xs font-semibold">Upload or Take Photo</span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        className="hidden"
      />
    </div>
  );
}

export function Step4FabricColor({ state, onChange, onNext, onPrev }: Step4FabricColorProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Palette className="h-5 w-5 text-primary" /> Fabric, Colors & Material Photos
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Upload photos of the customer's cloth, lace/border, and buttons. Every option supports custom typing.
        </p>
      </div>

      {/* Who provides the fabric? */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border/70 bg-card">
        <span className="text-xs font-semibold text-foreground">Who brings the cloth?</span>
        <div className="flex items-center gap-2">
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
            Customer Brought Cloth
          </button>
          <button
            type="button"
            onClick={() => onChange({ fabricSource: "BOUTIQUE" })}
            className={cn(
              "px-3 py-1.5 text-xs font-semibold rounded-lg transition-all border",
              state.fabricSource === "BOUTIQUE"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "border-border/60 hover:bg-muted text-muted-foreground"
            )}
          >
            Boutique Provided Fabric
          </button>
        </div>
      </div>

      {/* Dedicated Photo Uploads: Cloth, Lace, Buttons */}
      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Material Photos (Cloth, Lace & Buttons)</CardTitle>
          <CardDescription>
            Take or upload clear photos so the tailor matches the exact cloth, lace, and buttons
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Cloth / Fabric Photo + Qty & Rate/m */}
          <div className="space-y-2.5">
            <SinglePhotoUploader
              title="Cloth / Fabric Photo"
              hint="Upload picture of cloth"
              value={state.clothImage}
              onChange={(url) => onChange({ clothImage: url })}
            />
            <div className="rounded-xl border border-border/70 bg-card p-2.5 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px]">Qty (meters)</Label>
                  <Input
                    type="number"
                    step="0.25"
                    min="0"
                    placeholder="e.g. 2.5"
                    value={state.fabricQty || ""}
                    onChange={(e) => {
                      const qty = Number(e.target.value) || 0;
                      const rate = Number(state.fabricRate) || 0;
                      onChange({ fabricQty: qty, fabricPrice: Number((qty * rate).toFixed(2)) });
                    }}
                    className="mt-0.5 h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Price / meter (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹/m"
                    value={state.fabricRate || ""}
                    onChange={(e) => {
                      const rate = Number(e.target.value) || 0;
                      const qty = Number(state.fabricQty) || 0;
                      onChange({ fabricRate: rate, fabricPrice: Number((qty * rate).toFixed(2)) });
                    }}
                    className="mt-0.5 h-8 text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
                <span className="text-muted-foreground">Fabric Bill:</span>
                <span className="font-bold font-mono text-primary">₹{(Number(state.fabricPrice) || 0).toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Lace / Border Photo + Qty & Rate */}
          <div className="space-y-2.5">
            <SinglePhotoUploader
              title="Lace / Border Photo"
              hint="Upload picture of lace or border"
              value={state.laceImage}
              onChange={(url) => onChange({ laceImage: url })}
            />
            <div className="rounded-xl border border-border/70 bg-card p-2.5 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px]">Qty (meters/pcs)</Label>
                  <Input
                    type="number"
                    step="0.25"
                    min="0"
                    placeholder="e.g. 4"
                    value={state.laceQty || ""}
                    onChange={(e) => {
                      const qty = Number(e.target.value) || 0;
                      const rate = Number(state.laceRate) || 0;
                      onChange({ laceQty: qty, lacePrice: Number((qty * rate).toFixed(2)) });
                    }}
                    className="mt-0.5 h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Price / unit (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹/unit"
                    value={state.laceRate || ""}
                    onChange={(e) => {
                      const rate = Number(e.target.value) || 0;
                      const qty = Number(state.laceQty) || 0;
                      onChange({ laceRate: rate, lacePrice: Number((qty * rate).toFixed(2)) });
                    }}
                    className="mt-0.5 h-8 text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
                <span className="text-muted-foreground">Lace Bill:</span>
                <span className="font-bold font-mono text-primary">₹{(Number(state.lacePrice) || 0).toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Buttons / Tassels Photo + Qty & Rate */}
          <div className="space-y-2.5">
            <SinglePhotoUploader
              title="Buttons / Tassels Photo"
              hint="Upload picture of buttons or latkans"
              value={state.buttonImage}
              onChange={(url) => onChange({ buttonImage: url })}
            />
            <div className="rounded-xl border border-border/70 bg-card p-2.5 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-[11px]">Qty (pcs/sets)</Label>
                  <Input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="e.g. 8"
                    value={state.buttonQty || ""}
                    onChange={(e) => {
                      const qty = Number(e.target.value) || 0;
                      const rate = Number(state.buttonRate) || 0;
                      onChange({ buttonQty: qty, buttonPrice: Number((qty * rate).toFixed(2)) });
                    }}
                    className="mt-0.5 h-8 text-xs"
                  />
                </div>
                <div>
                  <Label className="text-[11px]">Price / pc (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="₹/pc"
                    value={state.buttonRate || ""}
                    onChange={(e) => {
                      const rate = Number(e.target.value) || 0;
                      const qty = Number(state.buttonQty) || 0;
                      onChange({ buttonRate: rate, buttonPrice: Number((qty * rate).toFixed(2)) });
                    }}
                    className="mt-0.5 h-8 text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-border/50">
                <span className="text-muted-foreground">Buttons Bill:</span>
                <span className="font-bold font-mono text-primary">₹{(Number(state.buttonPrice) || 0).toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fabric Type with Custom */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Fabric Type</CardTitle>
              <CardDescription>Choose fabric or click Custom to type</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary">
              {optionLabel(FABRIC_CATALOG, state.fabric)}
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <OptionGridWithCustom
            options={FABRIC_CATALOG}
            value={state.fabric}
            onChange={(val) => onChange({ fabric: val })}
            placeholder="Type custom fabric (e.g. Imported Satin Organza)"
          />

          {state.fabricSource === "BOUTIQUE" && (
            <div className="pt-3 border-t border-border/50 max-w-xs">
              <Label className="text-xs">Boutique Fabric Cost (₹)</Label>
              <Input
                type="number"
                placeholder="0"
                value={state.fabricPrice || ""}
                onChange={(e) => onChange({ fabricPrice: Number(e.target.value) || 0 })}
                className="mt-1"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Color Palette */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base">Colors & Thread</CardTitle>
              <CardDescription>Pick a swatch or use the custom color picker</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <span
                className="h-6 w-6 rounded-full border-2 border-white shadow-sm ring-1 ring-border"
                style={{ backgroundColor: state.primaryColor }}
              />
              <span className="font-mono text-xs font-bold uppercase">{state.primaryColor}</span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2">
            {LUXURY_PALETTE.map((swatch) => {
              const isSelected = state.primaryColor.toLowerCase() === swatch.hex.toLowerCase();
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => onChange({ primaryColor: swatch.hex })}
                  className={cn(
                    "flex flex-col items-center gap-1 p-2 rounded-xl border transition-all",
                    isSelected
                      ? "border-primary bg-primary/10 ring-1 ring-primary/40"
                      : "border-border/60 hover:bg-muted/50"
                  )}
                >
                  <div
                    className="h-7 w-7 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="text-[10px] font-medium truncate w-full text-center">
                    {swatch.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-border/50 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">Main Color (Custom)</Label>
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
                  placeholder="Color name or #hex"
                  className="text-xs"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Border / Piping / Accent Color</Label>
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="color"
                  value={state.borderColor || "#DAA520"}
                  onChange={(e) => onChange({ borderColor: e.target.value })}
                  className="h-9 w-12 rounded cursor-pointer border border-border"
                />
                <Input
                  type="text"
                  value={state.borderColor}
                  onChange={(e) => onChange({ borderColor: e.target.value })}
                  placeholder="Color name or #hex"
                  className="text-xs"
                />
              </div>
            </div>
          </div>

          <div className="pt-2">
            <p className="text-xs font-semibold text-foreground mb-2">Zari / Thread Color</p>
            <OptionGridWithCustom
              options={THREAD_COLOR_OPTIONS}
              value={state.threadColor}
              onChange={(val) => onChange({ threadColor: val })}
              placeholder="Type custom thread color..."
            />
          </div>
        </CardContent>
      </Card>

      {/* Pattern with Custom */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Pattern / Print</CardTitle>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={PATTERN_OPTIONS}
            value={state.pattern}
            onChange={(val) => onChange({ pattern: val })}
            placeholder="Type custom pattern..."
          />
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Style
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Next: Handwork & Embroidery <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
