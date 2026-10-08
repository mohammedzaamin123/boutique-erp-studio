import * as React from "react";
import { Select } from "@/components/ui/input";

export type RangeKey = "today" | "this_week" | "this_month" | "last_month" | "this_quarter" | "this_year" | "custom";

const OPTIONS: { value: RangeKey; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "this_week", label: "This Week" },
  { value: "this_month", label: "This Month" },
  { value: "last_month", label: "Last Month" },
  { value: "this_quarter", label: "This Quarter" },
  { value: "this_year", label: "This Year" },
  { value: "custom", label: "Custom Range" },
];

export function DateRangePicker({
  value,
  onChange,
  customFrom,
  customTo,
  onCustomChange,
}: {
  value: RangeKey;
  onChange: (v: RangeKey) => void;
  customFrom?: string;
  customTo?: string;
  onCustomChange?: (from: string, to: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={value} onChange={(e) => onChange(e.target.value as RangeKey)} className="w-auto min-w-[9.5rem]">
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </Select>
      {value === "custom" && (
        <>
          <input
            type="date"
            value={customFrom}
            onChange={(e) => onCustomChange?.(e.target.value, customTo ?? "")}
            className="focus-ring h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <input
            type="date"
            value={customTo}
            onChange={(e) => onCustomChange?.(customFrom ?? "", e.target.value)}
            className="focus-ring h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
        </>
      )}
    </div>
  );
}
