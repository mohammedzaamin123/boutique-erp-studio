import * as React from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, GripVertical, PackageCheck, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DragDropCalendarProps {
  trialDate: string;
  deliveryDate: string;
  onChangeTrial: (date: string) => void;
  onChangeDelivery: (date: string) => void;
}

type DateType = "trial" | "delivery";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function DragDropCalendar({
  trialDate,
  deliveryDate,
  onChangeTrial,
  onChangeDelivery,
}: DragDropCalendarProps) {
  const initialDate = React.useMemo(() => {
    const raw = trialDate || deliveryDate;
    if (raw) {
      const parsed = new Date(raw + "T00:00:00");
      if (!isNaN(parsed.getTime())) return parsed;
    }
    return new Date();
  }, []);

  const [viewYear, setViewYear] = React.useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = React.useState(initialDate.getMonth());
  const [activeTool, setActiveTool] = React.useState<DateType>("trial");
  const [dragging, setDragging] = React.useState<DateType | null>(null);
  const [hoverDay, setHoverDay] = React.useState<string | null>(null);

  const todayIso = toIsoDate(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());
  const monthName = new Date(viewYear, viewMonth, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const assignDate = (type: DateType, iso: string) => {
    if (type === "trial") onChangeTrial(iso);
    else onChangeDelivery(iso);
  };

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDayOfMonth; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  return (
    <div className="space-y-4">
      {/* Draggable Date Pills */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl bg-muted/40 border border-border/70">
        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5 mr-1">
          <CalendarIcon className="h-3.5 w-3.5" /> Drag onto a date (or click pill, then click day):
        </span>

        {/* Trial Pill */}
        <div
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", "trial");
            setDragging("trial");
            setActiveTool("trial");
          }}
          onDragEnd={() => {
            setDragging(null);
            setHoverDay(null);
          }}
          onClick={() => setActiveTool("trial")}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold cursor-grab active:cursor-grabbing border transition-all select-none",
            activeTool === "trial"
              ? "bg-amber-500 text-white border-amber-600 shadow-md ring-2 ring-amber-400/40"
              : "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40 hover:bg-amber-500/25"
          )}
        >
          <GripVertical className="h-3.5 w-3.5 opacity-80" />
          <Clock className="h-3.5 w-3.5" />
          <span>Trial: {trialDate || "Drag to set"}</span>
          {trialDate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeTrial("");
              }}
              className="hover:opacity-70 ml-0.5"
              title="Clear trial date"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Delivery Pill */}
        <div
          draggable
          onDragStart={(e) => {
            e.dataTransfer.setData("text/plain", "delivery");
            setDragging("delivery");
            setActiveTool("delivery");
          }}
          onDragEnd={() => {
            setDragging(null);
            setHoverDay(null);
          }}
          onClick={() => setActiveTool("delivery")}
          className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold cursor-grab active:cursor-grabbing border transition-all select-none",
            activeTool === "delivery"
              ? "bg-emerald-600 text-white border-emerald-700 shadow-md ring-2 ring-emerald-400/40"
              : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/25"
          )}
        >
          <GripVertical className="h-3.5 w-3.5 opacity-80" />
          <PackageCheck className="h-3.5 w-3.5" />
          <span>Delivery: {deliveryDate || "Drag to set"}</span>
          {deliveryDate && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeDelivery("");
              }}
              className="hover:opacity-70 ml-0.5"
              title="Clear delivery date"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      </div>

      {/* Month Calendar Grid */}
      <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm">
        <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border/60">
          <button
            type="button"
            onClick={prevMonth}
            className="h-8 w-8 rounded-lg border border-border/60 bg-background hover:bg-muted flex items-center justify-center"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h4 className="text-sm font-bold text-foreground">{monthName}</h4>
          <button
            type="button"
            onClick={nextMonth}
            className="h-8 w-8 rounded-lg border border-border/60 bg-background hover:bg-muted flex items-center justify-center"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-7 border-b border-border/50 bg-muted/15">
          {WEEKDAYS.map((wd) => (
            <div key={wd} className="py-2 text-center text-[11px] font-semibold text-muted-foreground uppercase">
              {wd}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-px bg-border/40 p-px">
          {cells.map((day, idx) => {
            if (day === null) {
              return <div key={`empty-${idx}`} className="h-14 sm:h-16 bg-muted/10" />;
            }
            const iso = toIsoDate(viewYear, viewMonth, day);
            const isToday = iso === todayIso;
            const isTrial = iso === trialDate;
            const isDelivery = iso === deliveryDate;
            const isInRange = trialDate && deliveryDate && iso > trialDate && iso < deliveryDate;
            const isHovered = hoverDay === iso;

            return (
              <div
                key={iso}
                onClick={() => assignDate(activeTool, iso)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setHoverDay(iso);
                }}
                onDragLeave={() => {
                  if (hoverDay === iso) setHoverDay(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const dropped = (e.dataTransfer.getData("text/plain") as DateType) || dragging || activeTool;
                  assignDate(dropped, iso);
                  setHoverDay(null);
                  setDragging(null);
                }}
                className={cn(
                  "h-14 sm:h-16 p-1.5 bg-card cursor-pointer transition-all flex flex-col justify-between relative hover:bg-primary/5",
                  isInRange && "bg-primary/5",
                  isTrial && "bg-amber-500/15 ring-1 ring-inset ring-amber-500/60",
                  isDelivery && "bg-emerald-500/15 ring-1 ring-inset ring-emerald-500/60",
                  isHovered && "bg-primary/20 ring-2 ring-inset ring-primary scale-[0.98]"
                )}
              >
                <span
                  className={cn(
                    "text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center",
                    isToday ? "bg-primary text-primary-foreground" : "text-foreground"
                  )}
                >
                  {day}
                </span>

                <div className="flex flex-wrap gap-0.5">
                  {isTrial && (
                    <span
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData("text/plain", "trial");
                        setDragging("trial");
                      }}
                      className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-white leading-none cursor-grab"
                    >
                      Trial
                    </span>
                  )}
                  {isDelivery && (
                    <span
                      draggable
                      onDragStart={(e) => {
                        e.stopPropagation();
                        e.dataTransfer.setData("text/plain", "delivery");
                        setDragging("delivery");
                      }}
                      className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-600 text-white leading-none cursor-grab"
                    >
                      Delivery
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
