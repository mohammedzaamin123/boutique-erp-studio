import * as React from "react";
import { Check, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { PresetOption } from "./garment-presets";

interface OptionGridWithCustomProps {
  options: PresetOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  columnsClass?: string;
}

/**
 * Simple, readable option picker where users can pick a preset OR
 * select "Custom" and type anything freely.
 */
export function OptionGridWithCustom({
  options,
  value,
  onChange,
  placeholder = "Type custom style...",
  columnsClass = "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4",
}: OptionGridWithCustomProps) {
  const isPreset = options.some((o) => o.id === value);
  const [customMode, setCustomMode] = React.useState(Boolean(value && !isPreset));

  React.useEffect(() => {
    if (value && !options.some((o) => o.id === value)) {
      setCustomMode(true);
    }
  }, [value, options]);

  return (
    <div className="space-y-2.5">
      <div className={cn("grid gap-2", columnsClass)}>
        {options.map((opt) => {
          const isSelected = !customMode && value === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setCustomMode(false);
                onChange(opt.id);
              }}
              className={cn(
                "flex items-center justify-between gap-2 text-left px-3 py-2.5 rounded-xl border text-xs font-medium transition-all",
                isSelected
                  ? "border-primary bg-primary/10 text-primary shadow-sm ring-1 ring-primary/20"
                  : "border-border/70 bg-muted/20 hover:border-primary/40 hover:bg-muted/50 text-foreground"
              )}
            >
              <span className="leading-snug">{opt.name}</span>
              {isSelected && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3] text-primary" />}
            </button>
          );
        })}

        {/* Custom option button */}
        <button
          type="button"
          onClick={() => {
            setCustomMode(true);
            if (isPreset) onChange("");
          }}
          className={cn(
            "flex items-center justify-between gap-2 text-left px-3 py-2.5 rounded-xl border border-dashed text-xs font-semibold transition-all",
            customMode
              ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/20"
              : "border-primary/40 bg-background hover:bg-primary/5 text-primary"
          )}
        >
          <span className="flex items-center gap-1.5">
            <Pencil className="h-3 w-3" /> Custom
          </span>
          {customMode && <Check className="h-3.5 w-3.5 shrink-0 stroke-[3]" />}
        </button>
      </div>

      {customMode && (
        <Input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoFocus
          className="text-sm border-primary/50 focus-visible:ring-primary"
        />
      )}
    </div>
  );
}

/**
 * Helper to display a friendly label for either a preset ID or a custom string.
 */
export function optionLabel(options: PresetOption[], value: string): string {
  if (!value) return "Not set";
  return options.find((o) => o.id === value)?.name || value;
}
