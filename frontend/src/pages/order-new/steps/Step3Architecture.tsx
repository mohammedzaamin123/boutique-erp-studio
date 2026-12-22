import * as React from "react";
import { Scissors, ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  COLLAR_OPTIONS,
} from "../garment-presets";
import { OptionGridWithCustom, optionLabel } from "../OptionGridWithCustom";

interface Step3ArchitectureProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
  onPrev: () => void;
}

export function Step3Architecture({ state, onChange, onNext, onPrev }: Step3ArchitectureProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Scissors className="h-5 w-5 text-primary" /> Style, Cut & Fit Details
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Every section has simple options plus a <strong>Custom</strong> box so you can type anything you want. Leave blank what doesn't apply.
        </p>
      </div>

      {/* Neckline */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Front Neck / Neckline</CardTitle>
              <CardDescription>Pick a style or type a custom neck</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary">
              {optionLabel(NECK_OPTIONS, state.neck)}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={NECK_OPTIONS}
            value={state.neck}
            onChange={(val) => onChange({ neck: val })}
            placeholder="Type custom neckline (e.g. Scalloped Boat Neck with Keyhole)"
          />
        </CardContent>
      </Card>

      {/* Collar (for shirts, kurtas, blazers, coats) */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Collar / Lapel</CardTitle>
              <CardDescription>Useful for shirts, kurtas, blazers & jackets</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary">
              {optionLabel(COLLAR_OPTIONS, state.collar)}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={COLLAR_OPTIONS}
            value={state.collar}
            onChange={(val) => onChange({ collar: val })}
            placeholder="Type custom collar style..."
          />
        </CardContent>
      </Card>

      {/* Sleeve */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Sleeves</CardTitle>
              <CardDescription>Select length and style, or type custom</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary">
              {optionLabel(SLEEVE_OPTIONS, state.sleeve)}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={SLEEVE_OPTIONS}
            value={state.sleeve}
            onChange={(val) => onChange({ sleeve: val, sleeveLength: val })}
            placeholder="Type custom sleeve (e.g. 12-inch ruffle elbow sleeve)"
            columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          />
        </CardContent>
      </Card>

      {/* Back Style */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <CardTitle className="text-base">Back Style</CardTitle>
              <CardDescription>Pick back opening or cutout, or type custom</CardDescription>
            </div>
            <span className="text-xs font-semibold text-primary">
              {optionLabel(BACK_OPTIONS, state.back)}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={BACK_OPTIONS}
            value={state.back}
            onChange={(val) => onChange({ back: val })}
            placeholder="Type custom back design..."
            columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
          />
        </CardContent>
      </Card>

      {/* Closure */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base">Closure / Opening</CardTitle>
            <span className="text-xs font-semibold text-primary">
              {optionLabel(CLOSURE_OPTIONS, state.closure)}
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <OptionGridWithCustom
            options={CLOSURE_OPTIONS}
            value={state.closure}
            onChange={(val) => onChange({ closure: val })}
            placeholder="Type custom closure (e.g. Hidden zipper + 2 hooks)"
          />
        </CardContent>
      </Card>

      {/* Inside Details */}
      <Card className="border-primary/20">
        <CardHeader className="pb-3 bg-muted/20">
          <CardTitle className="text-base flex items-center gap-2">
            <Layers className="h-4 w-4 text-primary" /> Lining, Padding, Can-Can & Fit
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 pt-4">
          <div>
            <p className="text-xs font-semibold text-foreground mb-2">Lining Material</p>
            <OptionGridWithCustom
              options={LINING_OPTIONS}
              value={state.lining}
              onChange={(val) => onChange({ lining: val })}
              placeholder="Type custom lining..."
              columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-foreground mb-2">Padding / Cups</p>
            <OptionGridWithCustom
              options={PADDING_OPTIONS}
              value={state.padding}
              onChange={(val) => onChange({ padding: val })}
              placeholder="Type custom padding..."
              columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-foreground mb-2">Can-Can / Flare Volume</p>
            <OptionGridWithCustom
              options={CAN_CAN_OPTIONS}
              value={state.canCan}
              onChange={(val) => onChange({ canCan: val })}
              placeholder="Type custom can-can..."
              columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            />
          </div>

          <div>
            <p className="text-xs font-semibold text-foreground mb-2">Fit Preference</p>
            <OptionGridWithCustom
              options={FIT_OPTIONS}
              value={state.fit}
              onChange={(val) => onChange({ fit: val })}
              placeholder="Type custom fit note..."
              columnsClass="grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
            />
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <Button type="button" variant="outline" onClick={onPrev}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Clothing Type
        </Button>
        <Button type="button" onClick={onNext} className="gap-2 px-6">
          Next: Fabric, Color & Photos <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
