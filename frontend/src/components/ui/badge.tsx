import { cn, label } from "@/lib/utils";

const TONE_MAP: Record<string, string> = {
  PENDING: "bg-warning/15 text-warning",
  IN_PROGRESS: "bg-info/15 text-info",
  READY: "bg-info/15 text-info",
  DELIVERED: "bg-success/15 text-success",
  CANCELLED: "bg-danger/15 text-danger",
  UNCONFIRMED: "bg-warning/15 text-warning",
  CONFIRMED: "bg-success/15 text-success",
  PAID: "bg-success/15 text-success",
  CLIENT: "bg-muted text-foreground",
  VENDOR: "bg-info/15 text-info",
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        TONE_MAP[status] ?? "bg-muted text-muted-foreground",
        className
      )}
    >
      {label(status)}
    </span>
  );
}

export function Badge({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-xs font-medium", className)}>
      {children}
    </span>
  );
}
