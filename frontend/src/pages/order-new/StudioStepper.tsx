import * as React from "react";
import { Check, User, Sparkles, Scissors, Palette, Gem, Ruler, PenTool, IndianRupee, FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepItem {
  id: number;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const STUDIO_STEPS: StepItem[] = [
  { id: 1, label: "Client Profile", shortLabel: "Client", icon: User },
  { id: 2, label: "Garment Selection", shortLabel: "Garment", icon: Sparkles },
  { id: 3, label: "Silhouette & Cut", shortLabel: "Silhouette", icon: Scissors },
  { id: 4, label: "Fabric & Palette", shortLabel: "Fabric", icon: Palette },
  { id: 5, label: "Embellishment", shortLabel: "Handwork", icon: Gem },
  { id: 6, label: "Measurements", shortLabel: "Sizes", icon: Ruler },
  { id: 7, label: "Sketch & Media", shortLabel: "Sketch", icon: PenTool },
  { id: 8, label: "Pricing & Schedule", shortLabel: "Pricing", icon: IndianRupee },
  { id: 9, label: "Spec Sheet", shortLabel: "Review", icon: FileCheck },
];

interface StudioStepperProps {
  currentStep: number;
  onStepClick: (step: number) => void;
  completedSteps: number[];
}

export function StudioStepper({ currentStep, onStepClick, completedSteps }: StudioStepperProps) {
  const progressPercent = Math.round(((currentStep - 1) / (STUDIO_STEPS.length - 1)) * 100);

  return (
    <div className="rounded-2xl border border-border/80 bg-card/95 p-3.5 shadow-sm backdrop-blur-sm">
      {/* Progress Line */}
      <div className="mb-3 flex items-center justify-between text-xs text-muted-foreground">
        <span className="font-semibold uppercase tracking-wider text-primary">
          Step {currentStep} of {STUDIO_STEPS.length}: {STUDIO_STEPS[currentStep - 1]?.label}
        </span>
        <span className="font-mono text-xs font-medium text-foreground">{progressPercent}% Completed</span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-gradient-to-r from-amber-600 via-rose-500 to-primary transition-all duration-300 ease-out"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Step Buttons */}
      <div className="mt-3 flex items-center justify-between gap-1 overflow-x-auto pb-1 pt-1 scrollbar-none">
        {STUDIO_STEPS.map((step) => {
          const Icon = step.icon;
          const isCurrent = currentStep === step.id;
          const isDone = completedSteps.includes(step.id);

          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onStepClick(step.id)}
              className={cn(
                "group flex flex-1 min-w-[70px] flex-col items-center gap-1.5 rounded-xl px-2 py-2 text-center transition-all",
                isCurrent
                  ? "bg-primary text-primary-foreground shadow-md ring-2 ring-primary/30"
                  : isDone
                  ? "bg-muted/70 text-foreground hover:bg-muted"
                  : "text-muted-foreground hover:bg-muted/40 hover:text-foreground"
              )}
            >
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-lg transition-transform group-hover:scale-105",
                  isCurrent
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : isDone
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {isDone && !isCurrent ? (
                  <Check className="h-4 w-4 stroke-[2.5]" />
                ) : (
                  <Icon className="h-3.5 w-3.5" />
                )}
              </div>
              <span className="text-[10px] font-medium leading-none whitespace-nowrap">
                {step.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
