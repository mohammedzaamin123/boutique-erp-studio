import * as React from "react";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

export function KpiCard({
  label,
  value,
  change,
  isCurrency = true,
  subtitle,
  icon: Icon,
}: {
  label: string;
  value: number;
  change?: number | null;
  isCurrency?: boolean;
  subtitle?: string;
  icon?: React.ElementType;
}) {
  const positive = (change ?? 0) > 0;
  const negative = (change ?? 0) < 0;

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-muted text-muted-foreground">
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>
      <p className="mt-2 text-2xl font-bold tabular-nums tracking-tight text-foreground">
        {isCurrency ? formatCurrency(value) : value.toLocaleString("en-IN")}
      </p>
      <div className="mt-2 flex items-center gap-1.5">
        {change !== undefined && change !== null && (
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-medium",
              positive && "bg-success/15 text-success",
              negative && "bg-danger/15 text-danger",
              !positive && !negative && "bg-muted text-muted-foreground"
            )}
          >
            {positive && <ArrowUpRight className="h-3 w-3" />}
            {negative && <ArrowDownRight className="h-3 w-3" />}
            {!positive && !negative && <Minus className="h-3 w-3" />}
            {formatPercent(change)}
          </span>
        )}
        <span className="text-[11px] text-muted-foreground">{subtitle ?? "vs previous period"}</span>
      </div>
    </Card>
  );
}
