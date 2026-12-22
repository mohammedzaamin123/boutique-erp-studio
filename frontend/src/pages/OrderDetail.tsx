import * as React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  Plus,
  Printer,
  Sparkles,
  Scissors,
  Palette,
  Gem,
  Ruler,
  Calendar,
  CheckCircle2,
  Clock,
  Check,
  AlertCircle,
  FileCheck,
  User,
  Activity,
  Layers,
  Box,
  Save,
  RotateCcw,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/chart-card";
import { api, apiErrorMessage } from "@/lib/api";
import { cn, formatCurrency, formatDate, label } from "@/lib/utils";
import type { OrderDetail } from "@/types";
import DressStudio3D, { type DressConfig3D } from "@/components/DressStudio3D";

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState<"DESIGN" | "3D_STUDIO" | "PRODUCTION" | "TRIALS" | "FINANCIALS">("DESIGN");
  const [paymentModalOpen, setPaymentModalOpen] = React.useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = React.useState(false);
  const [newTrialModalOpen, setNewTrialModalOpen] = React.useState(false);
  const [newAlterationTrialId, setNewAlterationTrialId] = React.useState<string | null>(null);

  // 3D Studio state
  const DEFAULT_3D_CONFIG: DressConfig3D = {
    neckline: "round",
    sleeve: "sleeveless",
    skirtShape: "a-line",
    primaryColor: "#8B0000",
    secondaryColor: "#c9a84c",
    embellishment: "none",
    length: "maxi",
  };
  const [dressConfig3D, setDressConfig3D] = React.useState<DressConfig3D>(DEFAULT_3D_CONFIG);
  const [studio3DSaved, setStudio3DSaved] = React.useState(false);

  // 1. Order details
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: async () => (await api.get<OrderDetail>(`/orders/${id}`)).data,
    enabled: !!id,
  });

  // 2. Studio Design details
  const { data: design } = useQuery({
    queryKey: ["order-design", id],
    queryFn: async () => {
      try {
        const res = await api.get(`/orders/${id}/design`);
        return res.data;
      } catch {
        return null;
      }
    },
    enabled: !!id,
  });

  // 3. Production Timeline Stages
  const { data: productionStages } = useQuery({
    queryKey: ["order-production", id],
    queryFn: async () => {
      try {
        const res = await api.get(`/orders/${id}/production`);
        return res.data as { stage: string; status: string; notes?: string; stageDate?: string }[];
      } catch {
        return [];
      }
    },
    enabled: !!id,
  });

  // 4. Trials & Fittings
  const { data: trials } = useQuery({
    queryKey: ["order-trials", id],
    queryFn: async () => {
      try {
        const res = await api.get(`/orders/${id}/trials`);
        return res.data as any[];
      } catch {
        return [];
      }
    },
    enabled: !!id,
  });

  // Mutations
  const updateStatus = useMutation({
    mutationFn: async (status: string) => (await api.patch(`/orders/${id}/status`, { status })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["order", id] }),
  });

  const updateStageStatus = useMutation({
    mutationFn: async ({ stage, status }: { stage: string; status: string }) => {
      return (await api.patch(`/orders/${id}/production/${stage}`, { status })).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order-production", id] });
      queryClient.invalidateQueries({ queryKey: ["order", id] });
    },
  });

  const updateTrialStatus = useMutation({
    mutationFn: async ({ trialId, status }: { trialId: string; status: string }) => {
      return (await api.patch(`/orders/${id}/trials/${trialId}`, { status })).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order-trials", id] });
    },
  });

  const completeAlteration = useMutation({
    mutationFn: async ({ trialId, altId }: { trialId: string; altId: string }) => {
      return (await api.patch(`/orders/${id}/trials/${trialId}/alterations/${altId}`, { status: "DONE" })).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["order-trials", id] });
    },
  });

  if (isLoading || !order) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5 pb-16">
      <Button variant="ghost" size="sm" onClick={() => navigate("/orders")} className="mb-1 -ml-2 text-xs">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to orders
      </Button>

      {/* Header */}
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            #{order.orderNumber}
            {design?.garmentLabel && (
              <span className="text-base font-normal text-muted-foreground">· {design.garmentLabel}</span>
            )}
            <StatusBadge status={order.status} />
          </span>
        }
        subtitle={`${order.customer.name} · Order Placed: ${formatDate(order.orderDate)}`}
        actions={
          <>
            <Select
              value={order.status}
              onChange={(e) => updateStatus.mutate(e.target.value)}
              className="w-auto text-xs"
            >
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="READY">Ready</option>
              <option value="DELIVERED">Delivered</option>
              <option value="CANCELLED">Cancelled</option>
            </Select>
            <Button variant="outline" size="sm" onClick={() => window.print()} className="text-xs">
              <Printer className="h-4 w-4 mr-1" /> Print Job Sheet
            </Button>
          </>
        }
      />

      {/* Financial Quick Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {[
          { label: "Bill Amount", value: order.financialSummary.billAmount },
          { label: "Total Paid", value: order.financialSummary.totalPaid },
          { label: "Balance", value: order.financialSummary.balance, warn: order.financialSummary.balance > 0 },
          { label: "Order Expenses", value: order.financialSummary.orderExpenses },
          { label: "Est. Profit", value: order.financialSummary.estimatedProfit },
        ].map((s) => (
          <Card key={s.label} className="p-3.5">
            <p className="text-[11px] font-medium text-muted-foreground">{s.label}</p>
            <p className={cn("mt-1 text-base font-bold tabular-nums", s.warn && "text-warning")}>
              {formatCurrency(s.value)}
            </p>
          </Card>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-border/80 pb-1 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => setActiveTab("DESIGN")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap",
            activeTab === "DESIGN"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Sparkles className="h-4 w-4" /> Design Specs
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("3D_STUDIO")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap relative",
            activeTab === "3D_STUDIO"
              ? "bg-gradient-to-r from-violet-600 to-purple-700 text-white shadow-lg shadow-violet-500/30"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Box className="h-4 w-4" />
          3D Dress Studio
          <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse border border-background" />
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("PRODUCTION")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap",
            activeTab === "PRODUCTION"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Activity className="h-4 w-4" /> Production Pipeline
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("TRIALS")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap",
            activeTab === "TRIALS"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Clock className="h-4 w-4" /> Fittings & Trials ({trials?.length || 0})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("FINANCIALS")}
          className={cn(
            "flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-xl transition-all whitespace-nowrap",
            activeTab === "FINANCIALS"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <Layers className="h-4 w-4" /> Payments & Expenses
        </button>
      </div>

      {/* ================================================================= */}
      {/* TAB: 3D DRESS STUDIO                                               */}
      {/* ================================================================= */}
      {activeTab === "3D_STUDIO" && (
        <div className="space-y-4 animate-fade-in">
          {/* Header bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-black text-foreground flex items-center gap-2">
                <span className="inline-flex h-7 w-7 rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 items-center justify-center">
                  <Box className="h-4 w-4 text-white" />
                </span>
                3D Dress Designer Studio
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Design the customer's dress in 3D — choose silhouette, fabric & embellishments. Saved to this order.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => {
                  setDressConfig3D(DEFAULT_3D_CONFIG);
                  setStudio3DSaved(false);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" /> Reset
              </Button>
              <Button
                size="sm"
                className="text-xs bg-gradient-to-r from-violet-600 to-purple-700 hover:from-violet-700 hover:to-purple-800 text-white border-0 shadow-md shadow-violet-500/25"
                onClick={() => {
                  // Save config as part of the order design notes
                  // We store it in the handworkNotes field as JSON for now
                  api.patch(`/orders/${id}`, {
                    handworkNotes: JSON.stringify({ _3dStudio: dressConfig3D, ...(() => {
                      try { return JSON.parse(order?.handworkNotes || '{}'); } catch { return {}; }
                    })() })
                  }).then(() => {
                    queryClient.invalidateQueries({ queryKey: ["order", id] });
                    setStudio3DSaved(true);
                    setTimeout(() => setStudio3DSaved(false), 3000);
                  }).catch(() => {});
                }}
              >
                {studio3DSaved ? (
                  <><Check className="h-3.5 w-3.5 mr-1" /> Saved!</>
                ) : (
                  <><Save className="h-3.5 w-3.5 mr-1" /> Save to Order</>
                )}
              </Button>
            </div>
          </div>

          {/* Load from existing design if available */}
          {design?.config && (
            <div className="flex items-center gap-3 rounded-xl border border-violet-500/25 bg-violet-500/5 px-4 py-2.5">
              <Sparkles className="h-4 w-4 text-violet-400 shrink-0" />
              <p className="text-xs text-muted-foreground flex-1">
                This order has Design Studio specs. You can sync them to the 3D model:
              </p>
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-violet-500/40 text-violet-600 hover:bg-violet-500/10"
                onClick={() => {
                  setDressConfig3D((prev) => ({
                    ...prev,
                    primaryColor: design.config?.primaryColor || prev.primaryColor,
                    secondaryColor: design.config?.borderColor || design.config?.threadColor || prev.secondaryColor,
                    neckline: (design.config?.neck?.toLowerCase().replace(' ', '-') as DressConfig3D['neckline']) || prev.neckline,
                    sleeve: (design.config?.sleeve?.toLowerCase().replace(' ', '-') as DressConfig3D['sleeve']) || prev.sleeve,
                  }));
                }}
              >
                Sync from Specs
              </Button>
            </div>
          )}

          {/* The 3D Studio itself */}
          <DressStudio3D
            config={dressConfig3D}
            onChange={setDressConfig3D}
          />

          {/* Tip */}
          <p className="text-[11px] text-muted-foreground text-center">
            💡 Tip: Use <strong>Drag</strong> to orbit, <strong>Scroll</strong> to zoom, <strong>Right-click drag</strong> to pan the dress model.
          </p>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 1: DESIGN STUDIO SPECS */}
      {/* =================================================================== */}
      {activeTab === "DESIGN" && (
        <div className="space-y-6">
          {!design ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Sparkles className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                <p>This is a legacy order created before the Digital Design Studio was launched.</p>
                <p className="text-xs mt-1">New orders created through the studio contain full 3D silhouette blueprints.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {/* Studio Specs Card */}
              <div className="rounded-2xl border-2 border-border/80 bg-card p-6 shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-4 gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-foreground">
                      {design.garmentLabel || design.garmentType}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Garment Type: {design.garmentType} · Version {design.versionNumber}
                      {design.customerApproved && " · Patron Approved"}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                      {design.config?.occasion || "Haute Couture"}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Silhouette */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 border-b pb-1">
                      <Scissors className="h-3.5 w-3.5" /> Silhouette Architecture
                    </h4>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Front Neckline:</span>
                        <span className="font-semibold">{design.config?.neck || "—"}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Sleeve:</span>
                        <span className="font-semibold">{design.config?.sleeve || "—"}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Back Opening:</span>
                        <span className="font-semibold">{design.config?.back || "—"}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Closure:</span>
                        <span className="font-semibold">{design.config?.closure || "—"}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Padding:</span>
                        <span className="font-semibold">{design.config?.padding || "—"}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Lining:</span>
                        <span className="font-semibold">{design.config?.lining || "—"}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-muted-foreground">Fit Ease:</span>
                        <span className="font-semibold">{design.config?.fit || "—"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fabric & Swatch */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 border-b pb-1">
                      <Palette className="h-3.5 w-3.5" /> Fabric & Embellishments
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2.5 p-2 rounded-lg bg-muted/40">
                        <div
                          className="h-6 w-6 rounded-full border-2 border-white shadow-sm ring-1 ring-border shrink-0"
                          style={{ backgroundColor: design.config?.primaryColor || "#8B0000" }}
                        />
                        <div>
                          <p className="font-bold text-foreground">{design.config?.fabric || "—"}</p>
                          <p className="text-[10px] text-muted-foreground">
                            Color: {design.config?.primaryColor} · {design.config?.pattern}
                          </p>
                        </div>
                      </div>

                      {design.config?.borderColor && (
                        <div className="flex justify-between py-1 border-b border-border/40">
                          <span className="text-muted-foreground">Border / Piping:</span>
                          <span className="font-semibold font-mono">{design.config.borderColor}</span>
                        </div>
                      )}

                      <div className="flex justify-between py-1 border-b border-border/40">
                        <span className="text-muted-foreground">Zari Thread Tone:</span>
                        <span className="font-semibold">{design.config?.threadColor || "—"}</span>
                      </div>

                      {design.handwork && design.handwork.length > 0 && (
                        <div>
                          <span className="text-muted-foreground block mb-1">Handwork Techniques:</span>
                          <div className="flex flex-wrap gap-1">
                            {design.handwork.map((h: string) => (
                              <span
                                key={h}
                                className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-800 dark:text-amber-300"
                              >
                                {h}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {design.specialNotes && (
                        <div className="p-2 rounded-lg bg-muted/40 text-[11px] text-muted-foreground">
                          <strong className="text-foreground block">Tailoring Instructions:</strong>
                          {design.specialNotes}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Fitting & Deliveries */}
                  <div className="space-y-2.5">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 border-b pb-1">
                      <Calendar className="h-3.5 w-3.5" /> Target Schedule
                    </h4>
                    <div className="space-y-2 text-xs">
                      <div className="p-3 rounded-xl border border-border/60 bg-muted/20">
                        <span className="text-muted-foreground block text-[11px]">Fitting Trial Date:</span>
                        <span className="text-sm font-bold text-foreground">
                          {order.trialDate ? formatDate(order.trialDate) : "To Be Scheduled"}
                        </span>
                      </div>

                      <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                        <span className="text-emerald-700 dark:text-emerald-400 block text-[11px] font-medium">
                          Delivery Date:
                        </span>
                        <span className="text-sm font-bold text-emerald-800 dark:text-emerald-300">
                          {order.deliveryDate ? formatDate(order.deliveryDate) : "To Be Scheduled"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Measurements Matrix */}
                {design.measurements && Object.keys(design.measurements).length > 0 && (
                  <div className="pt-4 border-t">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5 mb-3">
                      <Ruler className="h-3.5 w-3.5" /> Precision Measurements Matrix ({design.measurementUnit || "inch"})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
                      {Object.entries(design.measurements).map(([k, val]) => (
                        <div key={k} className="p-2 rounded-lg border border-border/60 bg-muted/30 text-center">
                          <span className="text-[10px] text-muted-foreground block uppercase font-medium truncate" title={k}>
                            {k}
                          </span>
                          <span className="text-sm font-mono font-bold text-foreground">{String(val)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Canvas Sketch & Reference Photos */}
                {(design.sketchData || (design.referenceImages && design.referenceImages.length > 0)) && (
                  <div className="pt-4 border-t grid grid-cols-1 md:grid-cols-2 gap-4">
                    {design.sketchData && (
                      <div>
                        <span className="text-xs font-bold text-muted-foreground uppercase block mb-2">
                          Atelier Hand Sketch
                        </span>
                        <div className="rounded-xl border border-border overflow-hidden bg-white max-h-56 flex items-center justify-center p-2">
                          <img src={design.sketchData} alt="Sketch" className="max-h-52 object-contain" />
                        </div>
                      </div>
                    )}

                    {design.referenceImages && design.referenceImages.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-muted-foreground uppercase block mb-2">
                          Inspiration References ({design.referenceImages.length})
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {design.referenceImages.map((img: string, i: number) => (
                            <div key={i} className="aspect-square rounded-lg border overflow-hidden bg-muted">
                              <img src={img} alt={`Ref ${i}`} className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: DRAG-AND-DROP PRODUCTION PIPELINE */}
      {/* =================================================================== */}
      {activeTab === "PRODUCTION" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" /> Production Pipeline (Drag & Drop)
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Drag any stage card between <strong>To Do</strong>, <strong>In Progress</strong>, and <strong>Done</strong> — or use the quick move buttons.
            </p>
          </CardHeader>
          <CardContent>
            {(() => {
              const stages = productionStages || [];
              const columns: {
                key: "PENDING" | "IN_PROGRESS" | "DONE";
                title: string;
                headerClass: string;
                dotClass: string;
              }[] = [
                {
                  key: "PENDING",
                  title: "To Do",
                  headerClass: "bg-muted/60 text-foreground border-border",
                  dotClass: "bg-muted-foreground",
                },
                {
                  key: "IN_PROGRESS",
                  title: "In Progress",
                  headerClass: "bg-primary/10 text-primary border-primary/30",
                  dotClass: "bg-primary animate-pulse",
                },
                {
                  key: "DONE",
                  title: "Done",
                  headerClass: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
                  dotClass: "bg-emerald-500",
                },
              ];

              const doneCount = stages.filter((s) => s.status === "DONE").length;
              const pct = stages.length > 0 ? Math.round((doneCount / stages.length) * 100) : 0;

              return (
                <div className="space-y-4">
                  {/* Simple progress bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-muted-foreground">Overall Progress</span>
                      <span className="text-foreground">{doneCount} / {stages.length} steps done ({pct}%)</span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* 3-Column Drag & Drop Kanban Board */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {columns.map((col) => {
                      const colItems = stages.filter((s) =>
                        col.key === "PENDING"
                          ? s.status === "PENDING" || s.status === "SKIPPED"
                          : s.status === col.key
                      );

                      return (
                        <div
                          key={col.key}
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={(e) => {
                            e.preventDefault();
                            const stageName = e.dataTransfer.getData("text/plain");
                            if (stageName) {
                              updateStageStatus.mutate({ stage: stageName, status: col.key });
                            }
                          }}
                          className="flex flex-col rounded-2xl border border-border/70 bg-muted/20 p-3 min-h-[280px] transition-colors"
                        >
                          <div
                            className={cn(
                              "flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-bold mb-3",
                              col.headerClass
                            )}
                          >
                            <span className="flex items-center gap-2">
                              <span className={cn("h-2 w-2 rounded-full", col.dotClass)} />
                              {col.title}
                            </span>
                            <span className="rounded-full bg-background/80 px-2 py-0.5 text-[11px]">
                              {colItems.length}
                            </span>
                          </div>

                          <div className="space-y-2.5 flex-1">
                            {colItems.length === 0 && (
                              <div className="h-20 rounded-xl border border-dashed border-border/70 flex items-center justify-center text-[11px] text-muted-foreground">
                                Drop a stage here
                              </div>
                            )}

                            {colItems.map((stageItem) => (
                              <div
                                key={stageItem.stage}
                                draggable
                                onDragStart={(e) => {
                                  e.dataTransfer.setData("text/plain", stageItem.stage);
                                }}
                                className="rounded-xl border border-border/80 bg-card p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-primary/40 transition-all space-y-2"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-xs font-bold text-foreground capitalize">
                                    {stageItem.stage.replace(/_/g, " ").toLowerCase()}
                                  </span>
                                  {stageItem.status === "DONE" && (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                                  )}
                                </div>

                                {stageItem.stageDate && (
                                  <p className="text-[10px] text-muted-foreground">
                                    Updated: {formatDate(stageItem.stageDate)}
                                  </p>
                                )}
                                {stageItem.notes && (
                                  <p className="text-[11px] text-muted-foreground italic line-clamp-2">
                                    "{stageItem.notes}"
                                  </p>
                                )}

                                {/* Touch-friendly quick move buttons */}
                                <div className="flex items-center gap-1 pt-1">
                                  {col.key !== "PENDING" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateStageStatus.mutate({
                                          stage: stageItem.stage,
                                          status: col.key === "DONE" ? "IN_PROGRESS" : "PENDING",
                                        })
                                      }
                                      className="px-2 py-1 rounded-md border border-border text-[10px] font-semibold hover:bg-muted"
                                    >
                                      ← Back
                                    </button>
                                  )}
                                  {col.key !== "DONE" && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateStageStatus.mutate({
                                          stage: stageItem.stage,
                                          status: col.key === "PENDING" ? "IN_PROGRESS" : "DONE",
                                        })
                                      }
                                      className={cn(
                                        "ml-auto px-2.5 py-1 rounded-md text-[10px] font-semibold text-white",
                                        col.key === "PENDING"
                                          ? "bg-primary hover:opacity-90"
                                          : "bg-emerald-600 hover:bg-emerald-700"
                                      )}
                                    >
                                      {col.key === "PENDING" ? "Start →" : "Done ✓"}
                                    </button>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* =================================================================== */}
      {/* TAB 3: TRIALS & FITTINGS */}
      {/* =================================================================== */}
      {activeTab === "TRIALS" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-foreground flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" /> Customer Fitting Sessions & Alterations Log
            </h3>
            <Button size="sm" onClick={() => setNewTrialModalOpen(true)} className="gap-1.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Schedule New Trial Session
            </Button>
          </div>

          {trials?.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center text-muted-foreground">
                <Clock className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                <p>No fitting trials scheduled yet for this order.</p>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setNewTrialModalOpen(true)}
                  className="mt-3 text-xs"
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Schedule 1st Fitting Trial
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {trials?.map((t: any) => {
                const isConducted = t.status === "DONE";
                return (
                  <Card key={t.id} className="border-border/80">
                    <CardHeader className="pb-3 border-b bg-muted/20">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-base text-foreground">
                            Fitting Trial #{t.trialNumber}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2.5 py-0.5 text-xs font-bold",
                              isConducted
                                ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-300"
                                : "bg-amber-500/20 text-amber-700 dark:text-amber-300"
                            )}
                          >
                            {t.status}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {!isConducted && (
                            <Button
                              size="sm"
                              className="text-xs h-7 bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => updateTrialStatus.mutate({ trialId: t.id, status: "DONE" })}
                            >
                              Mark Fitting Conducted
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-xs h-7"
                            onClick={() => setNewAlterationTrialId(t.id)}
                          >
                            <Plus className="h-3 w-3 mr-1" /> Add Alteration Task
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-3 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-muted-foreground">
                        <div>
                          <span className="font-medium text-foreground">Scheduled Date: </span>
                          {t.scheduledDate ? formatDate(t.scheduledDate) : "—"}
                        </div>
                        <div>
                          <span className="font-medium text-foreground">Conducted Date: </span>
                          {t.conductedDate ? formatDate(t.conductedDate) : "Pending"}
                        </div>
                      </div>

                      {t.alterationNotes && (
                        <div className="p-2.5 rounded-lg bg-muted/30">
                          <strong className="text-foreground block">Fit Feedback & Notes:</strong>
                          <p className="mt-0.5 text-muted-foreground">{t.alterationNotes}</p>
                        </div>
                      )}

                      {/* Alterations Checklist */}
                      {t.alterations && t.alterations.length > 0 && (
                        <div className="pt-2 border-t space-y-2">
                          <span className="font-bold text-foreground block">
                            Alteration Tasks ({t.alterations.length}):
                          </span>
                          <div className="space-y-1.5">
                            {t.alterations.map((alt: any) => {
                              const altDone = alt.status === "DONE";
                              return (
                                <div
                                  key={alt.id}
                                  className={cn(
                                    "flex items-center justify-between p-2 rounded-lg border",
                                    altDone ? "bg-emerald-500/10 border-emerald-500/20" : "bg-card border-border"
                                  )}
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="checkbox"
                                      checked={altDone}
                                      onChange={() =>
                                        completeAlteration.mutate({ trialId: t.id, altId: alt.id })
                                      }
                                      className="h-3.5 w-3.5 rounded text-primary"
                                    />
                                    <span className={cn(altDone && "line-through text-muted-foreground")}>
                                      {alt.description}
                                      {alt.measurement && ` (${alt.measurement}: ${alt.change})`}
                                    </span>
                                  </div>
                                  <span className="text-[10px] uppercase font-bold text-muted-foreground">
                                    {alt.status}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: FINANCIALS, ITEMS & EXPENSES */}
      {/* =================================================================== */}
      {activeTab === "FINANCIALS" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {/* Customer Details */}
            <Card>
              <CardHeader><CardTitle>Customer Information</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                <Info label="Name" value={order.customer.name} />
                <Info label="Phone" value={order.customer.phone ?? "—"} />
                <Info label="Type" value={label(order.customer.customerType)} />
                <Info label="Gender" value={label(order.gender)} />
                <Link to={`/customers/${order.customer.id}`} className="text-xs font-medium text-info hover:underline">
                  View customer profile →
                </Link>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader><CardTitle>Order Items</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border text-left text-xs text-muted-foreground">
                        <th className="py-2">Item</th>
                        <th className="py-2">Description</th>
                        <th className="py-2 text-right">Qty</th>
                        <th className="py-2 text-right">Rate</th>
                        <th className="py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((i) => (
                        <tr key={i.id} className="border-b border-border/60 last:border-0">
                          <td className="py-2 font-medium">{i.itemName}</td>
                          <td className="py-2 text-muted-foreground">{i.description ?? "—"}</td>
                          <td className="py-2 text-right">{i.quantity}</td>
                          <td className="py-2 text-right">{formatCurrency(i.rate)}</td>
                          <td className="py-2 text-right font-medium">{formatCurrency(i.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Payment History */}
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setPaymentModalOpen(true)}>
                  <Plus className="h-3.5 w-3.5" /> Add Payment
                </Button>
              </CardHeader>
              <CardContent>
                {order.payments.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No payments recorded yet.</p>
                ) : (
                  <div className="space-y-2">
                    {order.payments.map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between rounded-md border border-border/60 px-3 py-2 text-sm"
                      >
                        <div>
                          <p className="font-medium">{formatCurrency(p.amount)}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(p.paymentDate)} · {label(p.mode)}
                          </p>
                        </div>
                        {p.reference && <span className="text-xs text-muted-foreground">Ref: {p.reference}</span>}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Expenses */}
            <Card>
              <CardHeader>
                <CardTitle>Order Expenses</CardTitle>
                <Button size="sm" variant="outline" onClick={() => setExpenseModalOpen(true)}>
                  <Plus className="h-3.5 w-3.5" /> Add Expense
                </Button>
              </CardHeader>
              <CardContent>
                {order.expenses.length === 0 ? (
                  <p className="py-6 text-center text-sm text-muted-foreground">No expenses linked to this order yet.</p>
                ) : (
                  <div className="space-y-2">
                    {order.expenses.map((e) => (
                      <div
                        key={e.id}
                        className="flex items-center justify-between rounded-md border border-border/60 px-3 py-2 text-sm"
                      >
                        <div>
                          <p className="font-medium">{e.expense.description ?? label(e.expense.category)}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(e.expense.expenseDate)} · {label(e.expense.category)}
                          </p>
                        </div>
                        <span className="font-medium">{formatCurrency(e.expense.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader><CardTitle>Dates & Billing</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <Info label="Order Date" value={formatDate(order.orderDate)} />
                <Info label="Trial Date" value={formatDate(order.trialDate)} />
                <Info label="Delivery Date" value={formatDate(order.deliveryDate)} />
                <Info label="Bill Number" value={order.billNumber ?? "—"} />
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Modals */}
      <AddPaymentModal
        orderId={order.id}
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["order", id] })}
      />
      <AddExpenseModal
        orderId={order.id}
        open={expenseModalOpen}
        onClose={() => setExpenseModalOpen(false)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["order", id] })}
      />
      <ScheduleTrialModal
        orderId={order.id}
        open={newTrialModalOpen}
        onClose={() => setNewTrialModalOpen(false)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["order-trials", id] })}
      />
      <AddAlterationModal
        orderId={order.id}
        trialId={newAlterationTrialId}
        open={!!newAlterationTrialId}
        onClose={() => setNewAlterationTrialId(null)}
        onDone={() => queryClient.invalidateQueries({ queryKey: ["order-trials", id] })}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] font-medium text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-medium">{value}</p>
    </div>
  );
}

function AddPaymentModal({
  orderId,
  open,
  onClose,
  onDone,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { amount: 0, mode: "CASH", reference: "", notes: "" },
  });
  const [error, setError] = React.useState("");
  const mutation = useMutation({
    mutationFn: async (data: any) =>
      (await api.post(`/orders/${orderId}/payments`, { ...data, amount: Number(data.amount) })).data,
    onSuccess: () => {
      onDone();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Payment" size="sm">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
        <div>
          <Label>Amount</Label>
          <Input type="number" min={0.01} step="any" {...register("amount", { required: true, valueAsNumber: true })} autoFocus />
        </div>
        <div>
          <Label>Payment Mode</Label>
          <Select {...register("mode")}>
            <option value="CASH">Cash</option>
            <option value="UPI">GPay / UPI</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
          </Select>
        </div>
        <div>
          <Label>Reference Number (optional)</Label>
          <Input {...register("reference")} />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending}>Save Payment</Button>
        </div>
      </form>
    </Modal>
  );
}

function AddExpenseModal({
  orderId,
  open,
  onClose,
  onDone,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { register, handleSubmit, reset } = useForm({
    defaultValues: { amount: 0, category: "MATERIAL", description: "" },
  });
  const [error, setError] = React.useState("");
  const mutation = useMutation({
    mutationFn: async (data: any) =>
      (await api.post(`/expenses`, { ...data, amount: Number(data.amount), expenseType: "ORDER_SPECIFIC", orderId })).data,
    onSuccess: () => {
      onDone();
      reset();
      onClose();
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Order Expense" size="sm">
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-3">
        <div>
          <Label>Category</Label>
          <Select {...register("category")}>
            <option value="MATERIAL">Material / Fabric</option>
            <option value="LACES_AND_BORDERS">Laces & Borders</option>
            <option value="THREAD">Thread</option>
            <option value="PACKAGING">Packaging</option>
            <option value="OTHER">Other</option>
          </Select>
        </div>
        <div>
          <Label>Amount</Label>
          <Input type="number" min={0.01} step="any" {...register("amount", { required: true, valueAsNumber: true })} autoFocus />
        </div>
        <div>
          <Label>Description</Label>
          <Input {...register("description")} />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={mutation.isPending}>Save Expense</Button>
        </div>
      </form>
    </Modal>
  );
}

function ScheduleTrialModal({
  orderId,
  open,
  onClose,
  onDone,
}: {
  orderId: string;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [date, setDate] = React.useState("");
  const [notes, setNotes] = React.useState("");
  const mutation = useMutation({
    mutationFn: async () => {
      return (await api.post(`/orders/${orderId}/trials`, { scheduledDate: date || undefined, alterationNotes: notes || undefined })).data;
    },
    onSuccess: () => {
      onDone();
      onClose();
      setDate("");
      setNotes("");
    },
  });

  return (
    <Modal open={open} onClose={onClose} title="Schedule Fitting Trial" size="sm">
      <div className="space-y-3">
        <div>
          <Label className="text-xs">Scheduled Trial Date</Label>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1" />
        </div>
        <div>
          <Label className="text-xs">Initial Fitting Focus / Notes</Label>
          <Textarea
            rows={3}
            placeholder="e.g. Check armhole depth and apex point fit..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 text-xs"
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={() => mutation.mutate()} disabled={mutation.isPending}>
            Schedule Trial
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function AddAlterationModal({
  orderId,
  trialId,
  open,
  onClose,
  onDone,
}: {
  orderId: string;
  trialId: string | null;
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const [desc, setDesc] = React.useState("");
  const [measurement, setMeasurement] = React.useState("");
  const [change, setChange] = React.useState("");

  const mutation = useMutation({
    mutationFn: async () => {
      if (!trialId) return;
      return (
        await api.post(`/orders/${orderId}/trials/${trialId}/alterations`, {
          description: desc,
          measurement: measurement || undefined,
          change: change || undefined,
        })
      ).data;
    },
    onSuccess: () => {
      onDone();
      onClose();
      setDesc("");
      setMeasurement("");
      setChange("");
    },
  });

  return (
    <Modal open={open} onClose={onClose} title="Add Alteration Task" size="sm">
      <div className="space-y-3">
        <div>
          <Label className="text-xs">Alteration Requirement *</Label>
          <Input
            placeholder="e.g. Loosen waist seam by 0.5 inches"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="mt-1 text-xs"
            autoFocus
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">Measurement Affected</Label>
            <Input
              placeholder="e.g. Waist"
              value={measurement}
              onChange={(e) => setMeasurement(e.target.value)}
              className="mt-1 text-xs"
            />
          </div>
          <div>
            <Label className="text-xs">Adjustment Amount</Label>
            <Input
              placeholder="e.g. +0.5 inch"
              value={change}
              onChange={(e) => setChange(e.target.value)}
              className="mt-1 text-xs"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={() => mutation.mutate()} disabled={!desc.trim() || mutation.isPending}>
            Add Task
          </Button>
        </div>
      </div>
    </Modal>
  );
}
