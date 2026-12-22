import * as React from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  GripVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { SearchBar } from "@/components/ui/search-bar";
import { StatusBadge } from "@/components/ui/badge";
import { api, apiErrorMessage } from "@/lib/api";
import { cn, formatCurrency, formatDate, label } from "@/lib/utils";
import type { OrderListItem, PaginatedResponse } from "@/types";

const ORDER_SORT_KEY = "boutique_custom_order_sequence";

export default function OrdersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [sortOption, setSortOption] = React.useState("orderDate:desc");
  const [page, setPage] = React.useState(1);
  const [editingOrder, setEditingOrder] = React.useState<OrderListItem | null>(null);
  const [deletingOrder, setDeletingOrder] = React.useState<OrderListItem | null>(null);
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [customOrder, setCustomOrder] = React.useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(ORDER_SORT_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [sortBy, sortDir] = sortOption.split(":");

  const { data, isLoading } = useQuery({
    queryKey: ["orders", search, status, sortOption, page],
    queryFn: async () =>
      (
        await api.get<PaginatedResponse<OrderListItem>>("/orders", {
          params: {
            search: search || undefined,
            status: status || undefined,
            sortBy: sortOption === "custom" ? "orderDate" : sortBy,
            sortDir: sortOption === "custom" ? "desc" : sortDir,
            page,
            pageSize: 50,
          },
        })
      ).data,
  });

  const orderedItems = React.useMemo(() => {
    const items = [...(data?.items ?? [])];
    if (sortOption !== "custom" || customOrder.length === 0) return items;
    const rank = new Map(customOrder.map((id, idx) => [id, idx]));
    return items.sort((a, b) => {
      const ra = rank.has(a.id) ? rank.get(a.id)! : 99999;
      const rb = rank.has(b.id) ? rank.get(b.id)! : 99999;
      return ra - rb;
    });
  }, [data?.items, sortOption, customOrder]);

  const persistOrder = (ids: string[]) => {
    setCustomOrder(ids);
    setSortOption("custom");
    try {
      localStorage.setItem(ORDER_SORT_KEY, JSON.stringify(ids));
    } catch {
      // ignore
    }
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= orderedItems.length) return;
    const next = [...orderedItems];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    persistOrder(next.map((o) => o.id));
  };

  const handleDrop = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    const next = [...orderedItems];
    const fromIdx = next.findIndex((o) => o.id === dragId);
    const toIdx = next.findIndex((o) => o.id === targetId);
    if (fromIdx < 0 || toIdx < 0) return;
    const [moved] = next.splice(fromIdx, 1);
    next.splice(toIdx, 0, moved);
    persistOrder(next.map((o) => o.id));
    setDragId(null);
  };

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/orders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-kpis"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-charts"] });
      setDeletingOrder(null);
    },
  });

  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / (data?.pageSize ?? 50)));

  return (
    <div className="animate-fade-in">
      <PageHeader
        title="Orders"
        subtitle="Manage, edit, delete, and drag-and-drop to rearrange orders"
        actions={<Button onClick={() => navigate("/orders/new")}>+ New Order</Button>}
      />

      <Card className="p-4 sm:p-5 space-y-4">
        {/* Filters & Rearrange Bar */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={(v) => {
              setSearch(v);
              setPage(1);
            }}
            placeholder="Search order #, bill #, customer..."
            className="sm:max-w-xs"
          />
          <Select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="sm:w-44"
          >
            <option value="">All statuses</option>
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="READY">Ready</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
          <Select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="sm:w-52 sm:ml-auto"
          >
            <option value="orderDate:desc">Newest first</option>
            <option value="orderDate:asc">Oldest first</option>
            <option value="deliveryDate:asc">Delivery date (soonest)</option>
            <option value="deliveryDate:desc">Delivery date (latest)</option>
            <option value="billAmount:desc">Amount (high to low)</option>
            <option value="billAmount:asc">Amount (low to high)</option>
            <option value="status:asc">Status (A–Z)</option>
            <option value="custom">Custom order (drag & drop)</option>
          </Select>
        </div>

        {/* Interactive Drag-and-Drop Table */}
        <div className="overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full text-sm">
            <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-16 px-2 py-3 text-left">Move</th>
                <th className="px-3 py-3 text-left">Order #</th>
                <th className="px-3 py-3 text-left">Date</th>
                <th className="px-3 py-3 text-left">Customer</th>
                <th className="px-3 py-3 text-left">Bill</th>
                <th className="px-3 py-3 text-left">Paid</th>
                <th className="px-3 py-3 text-left">Balance</th>
                <th className="px-3 py-3 text-left">Trial</th>
                <th className="px-3 py-3 text-left">Delivery</th>
                <th className="px-3 py-3 text-left">Status</th>
                <th className="px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {isLoading ? (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-muted-foreground">
                    Loading orders…
                  </td>
                </tr>
              ) : orderedItems.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-10 text-center text-muted-foreground">
                    No orders found. Create your first order to get started.
                  </td>
                </tr>
              ) : (
                orderedItems.map((o, idx) => (
                  <tr
                    key={o.id}
                    draggable
                    onDragStart={() => setDragId(o.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(o.id)}
                    onDragEnd={() => setDragId(null)}
                    className={cn(
                      "transition-colors hover:bg-muted/30 cursor-pointer",
                      dragId === o.id && "opacity-40 bg-primary/10"
                    )}
                    onClick={() => navigate(`/orders/${o.id}`)}
                  >
                    <td className="px-2 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-0.5 text-muted-foreground">
                        <GripVertical className="h-4 w-4 cursor-grab" />
                        <div className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => moveItem(idx, -1)}
                            disabled={idx === 0}
                            className="hover:text-foreground disabled:opacity-25"
                            title="Move up"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItem(idx, 1)}
                            disabled={idx === orderedItems.length - 1}
                            className="hover:text-foreground disabled:opacity-25"
                            title="Move down"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-semibold whitespace-nowrap">{o.orderNumber}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(o.orderDate)}</td>
                    <td className="px-3 py-2.5 font-medium">{o.customer.name}</td>
                    <td className="px-3 py-2.5 font-mono">{formatCurrency(o.billAmount)}</td>
                    <td className="px-3 py-2.5 font-mono">{formatCurrency(o.totalPaid)}</td>
                    <td className={cn("px-3 py-2.5 font-mono font-medium", o.balance > 0 && "text-warning")}>
                      {formatCurrency(o.balance)}
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(o.trialDate)}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{formatDate(o.deliveryDate)}</td>
                    <td className="px-3 py-2.5">
                      <StatusBadge status={o.status} />
                    </td>
                    <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0"
                          title="View order"
                          onClick={() => navigate(`/orders/${o.id}`)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-primary"
                          title="Edit order"
                          onClick={() => setEditingOrder(o)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-danger hover:bg-danger/10"
                          title="Delete order"
                          onClick={() => setDeletingOrder(o)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
            <span>
              Page {page} of {totalPages} ({data?.total ?? 0} orders)
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Next
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Edit Order Modal */}
      {editingOrder && (
        <EditOrderModal
          order={editingOrder}
          onClose={() => setEditingOrder(null)}
          onSaved={() => {
            queryClient.invalidateQueries({ queryKey: ["orders"] });
            queryClient.invalidateQueries({ queryKey: ["order", editingOrder.id] });
            setEditingOrder(null);
          }}
        />
      )}

      {/* Delete Order Confirm Modal */}
      {deletingOrder && (
        <Modal open={true} onClose={() => setDeletingOrder(null)} title="Delete Order" size="sm">
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Delete order <strong className="text-foreground">{deletingOrder.orderNumber}</strong> for{" "}
              <strong className="text-foreground">{deletingOrder.customer.name}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeletingOrder(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                loading={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(deletingOrder.id)}
              >
                Delete Order
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function EditOrderModal({
  order,
  onClose,
  onSaved,
}: {
  order: OrderListItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [status, setStatus] = React.useState(order.status);
  const [gender, setGender] = React.useState(order.gender || "");
  const [trialDate, setTrialDate] = React.useState(order.trialDate ? order.trialDate.slice(0, 10) : "");
  const [deliveryDate, setDeliveryDate] = React.useState(order.deliveryDate ? order.deliveryDate.slice(0, 10) : "");
  const [error, setError] = React.useState("");

  const saveMutation = useMutation({
    mutationFn: async () => {
      await api.put(`/orders/${order.id}`, {
        status,
        gender: gender || undefined,
        trialDate: trialDate || null,
        deliveryDate: deliveryDate || null,
      });
    },
    onSuccess: onSaved,
    onError: (err) => setError(apiErrorMessage(err)),
  });

  return (
    <Modal open={true} onClose={onClose} title={`Edit ${order.orderNumber}`} size="sm">
      <div className="space-y-3">
        <p className="text-xs text-muted-foreground">
          Customer: <strong className="text-foreground">{order.customer.name}</strong> · Gender: {label(order.gender)}
        </p>

        <div>
          <Label>Status</Label>
          <Select value={status} onChange={(e) => setStatus(e.target.value as any)} className="mt-1">
            <option value="PENDING">Pending</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="READY">Ready</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </Select>
        </div>

        <div>
          <Label>Gender</Label>
          <Select value={gender} onChange={(e) => setGender(e.target.value)} className="mt-1">
            <option value="">—</option>
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Trial Date</Label>
            <Input type="date" value={trialDate} onChange={(e) => setTrialDate(e.target.value)} className="mt-1" />
          </div>
          <div>
            <Label>Delivery Date</Label>
            <Input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className="mt-1" />
          </div>
        </div>

        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" loading={saveMutation.isPending} onClick={() => saveMutation.mutate()}>
            Save Changes
          </Button>
        </div>
      </div>
    </Modal>
  );
}
