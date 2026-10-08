import * as React from "react";
import { User, Search, Plus, Phone, Mail, MapPin, CheckCircle2, History, Ruler } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { api, apiErrorMessage } from "@/lib/api";
import { WizardState } from "../types";
import type { Customer } from "@/types";

interface Step1CustomerProps {
  state: WizardState;
  onChange: (patch: Partial<WizardState>) => void;
  onNext: () => void;
}

export function Step1Customer({ state, onChange, onNext }: Step1CustomerProps) {
  const [search, setSearch] = React.useState("");
  const [modalOpen, setModalOpen] = React.useState(false);
  const [newCustError, setNewCustError] = React.useState("");
  const [newCustomer, setNewCustomer] = React.useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    gender: "FEMALE" as "FEMALE" | "MALE",
  });

  const queryClient = useQueryClient();

  // Fetch customers
  const { data: customersData, isLoading } = useQuery({
    queryKey: ["customers-all-studio"],
    queryFn: async () => {
      const res = await api.get("/customers", { params: { pageSize: 150 } });
      return res.data.items as Customer[];
    },
  });

  const customers = customersData || [];

  const filteredCustomers = React.useMemo(() => {
    if (!search.trim()) return customers.slice(0, 8);
    const q = search.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        (c.phone && c.phone.includes(q)) ||
        (c.customerCode && c.customerCode.toLowerCase().includes(q))
    );
  }, [customers, search]);

  // Fetch measurement profiles for selected customer
  const { data: customerProfiles } = useQuery({
    queryKey: ["customer-measurements", state.customerId],
    queryFn: async () => {
      if (!state.customerId) return [];
      const res = await api.get(`/customers/${state.customerId}/measurements`);
      return res.data as { id: string; garmentType: string; label: string; values: Record<string, string> }[];
    },
    enabled: !!state.customerId,
  });

  // Create new customer mutation
  const createCustomerMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/customers", {
        name: newCustomer.name,
        phone: newCustomer.phone || undefined,
        email: newCustomer.email || undefined,
        address: newCustomer.address || undefined,
        customerType: "INDIVIDUAL",
      });
      return res.data;
    },
    onSuccess: (cust: Customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers-all-studio"] });
      onChange({
        customerId: cust.id,
        customerName: cust.name,
        customerPhone: cust.phone || "",
        customerGender: newCustomer.gender,
        gender: newCustomer.gender,
      });
      setModalOpen(false);
      setNewCustomer({ name: "", phone: "", email: "", address: "", gender: "FEMALE" });
    },
    onError: (err) => {
      setNewCustError(apiErrorMessage(err));
    },
  });

  const handleSelectCustomer = (c: Customer) => {
    const determinedGender =
      (c as any).gender || (state.garmentType === "SHERWANI" || state.garmentType === "KURTA_PAJAMA" ? "MALE" : "FEMALE");

    onChange({
      customerId: c.id,
      customerName: c.name,
      customerPhone: c.phone || "",
      customerGender: determinedGender,
      gender: determinedGender,
    });
  };

  const selectedCustomer = customers.find((c) => c.id === state.customerId);

  return (
    <div className="space-y-6">
      {/* Step Header */}
      <div>
        <h2 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <User className="h-5 w-5 text-primary" /> Client Profile & History
        </h2>
        <p className="text-sm text-muted-foreground mt-0.5">
          Select an existing client or enroll a new patron to anchor this bespoke order and measurement history.
        </p>
      </div>

      {/* Selected Customer Active Banner */}
      {selectedCustomer && (
        <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-4 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground font-bold text-lg shadow-md">
                {selectedCustomer.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-foreground">{selectedCustomer.name}</h3>
                  <span className="flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> Selected
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground mt-0.5">
                  {selectedCustomer.phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" /> {selectedCustomer.phone}
                    </span>
                  )}
                  {selectedCustomer.customerCode && <span>ID: {selectedCustomer.customerCode}</span>}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onChange({ customerId: "", customerName: "", customerPhone: "" })}
              >
                Change Client
              </Button>
            </div>
          </div>

          {/* Historical measurement profiles badge */}
          {customerProfiles && customerProfiles.length > 0 && (
            <div className="mt-3.5 pt-3 border-t border-primary/10 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-muted-foreground flex items-center gap-1 font-medium">
                <Ruler className="h-3.5 w-3.5 text-primary" /> Past Measurements On File ({customerProfiles.length}):
              </span>
              {customerProfiles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    onChange({
                      measurementProfileId: p.id,
                      measurements: p.values,
                    });
                  }}
                  className="rounded-lg bg-background/80 hover:bg-background px-2.5 py-1 font-medium border border-border/80 text-[11px] text-foreground transition-colors"
                >
                  {p.label || p.garmentType}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Customer Finder Search Bar & New Button */}
      {!selectedCustomer && (
        <Card>
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-base">Find Existing Client</CardTitle>
                <CardDescription>Search by patron name, phone number, or client code</CardDescription>
              </div>
              <Button
                type="button"
                onClick={() => setModalOpen(true)}
                className="gap-1.5 self-start sm:self-auto bg-primary text-primary-foreground shadow-sm"
              >
                <Plus className="h-4 w-4" /> Enroll New Client
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Type name or phone e.g. Ananya, 98765..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-10 text-sm"
                autoFocus
              />
            </div>

            {/* Customer Results Grid */}
            {isLoading ? (
              <p className="text-sm text-muted-foreground py-4 text-center">Loading clients...</p>
            ) : filteredCustomers.length === 0 ? (
              <div className="text-center py-6 border border-dashed rounded-xl border-border">
                <p className="text-sm text-muted-foreground">No patron found matching "{search}"</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-2"
                  onClick={() => setModalOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5 mr-1" /> Add "{search}" as New Client
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredCustomers.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCustomer(c)}
                    className="flex items-center justify-between p-3 rounded-xl border border-border/70 hover:border-primary/50 hover:bg-muted/40 transition-all text-left group"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors truncate">
                        {c.name}
                      </p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-0.5">
                        <Phone className="h-3 w-3" /> {c.phone || "No phone listed"}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity ml-2 shrink-0">
                      Select →
                    </span>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Occasion & Order Metadata */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Order Occasion & Priority</CardTitle>
          <CardDescription>Tailor the design consultation context and delivery urgency</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label className="text-xs">Event / Occasion</Label>
            <Select
              value={state.occasion}
              onChange={(e) => onChange({ occasion: e.target.value })}
              className="mt-1"
            >
              <option value="Bridal / Wedding">Bridal / Wedding</option>
              <option value="Sangeet / Mehendi">Sangeet / Mehendi</option>
              <option value="Reception Gala">Reception Gala</option>
              <option value="Festive / Diwali">Festive / Diwali</option>
              <option value="Cocktail / Party">Cocktail / Party</option>
              <option value="Formal / Executive">Formal / Executive</option>
              <option value="Everyday Luxury">Everyday Luxury</option>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Production Urgency / Priority</Label>
            <Select
              value={state.priority}
              onChange={(e) => onChange({ priority: e.target.value as any })}
              className="mt-1"
            >
              <option value="NORMAL">Standard Atelier Timeline (10–14 days)</option>
              <option value="EXPRESS">Express Rush (3–5 days)</option>
              <option value="BRIDAL">Bridal Priority (Multi-trial Haute Couture)</option>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Consultation Date</Label>
            <Input
              type="date"
              value={state.orderDate}
              onChange={(e) => onChange({ orderDate: e.target.value })}
              className="mt-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Navigation Footer */}
      <div className="flex items-center justify-between pt-2">
        <div />
        <Button
          type="button"
          onClick={onNext}
          disabled={!state.customerId}
          className="gap-2 px-6"
        >
          Proceed to Garment Selection →
        </Button>
      </div>

      {/* Create New Customer Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Enroll New Boutique Patron"
      >
        <div className="space-y-4">
          {newCustError && (
            <p className="text-xs text-destructive bg-destructive/10 p-2.5 rounded-lg">
              {newCustError}
            </p>
          )}

          <div>
            <Label className="text-xs">Patron Full Name *</Label>
            <Input
              type="text"
              placeholder="e.g. Radhika Merchant"
              value={newCustomer.name}
              onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
              className="mt-1"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs">Mobile Phone</Label>
              <Input
                type="tel"
                placeholder="+91 98765 43210"
                value={newCustomer.phone}
                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Patron Gender</Label>
              <Select
                value={newCustomer.gender}
                onChange={(e) => setNewCustomer({ ...newCustomer, gender: e.target.value as any })}
                className="mt-1"
              >
                <option value="FEMALE">Female</option>
                <option value="MALE">Male</option>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs">Email Address (Optional)</Label>
            <Input
              type="email"
              placeholder="patron@example.com"
              value={newCustomer.email}
              onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
              className="mt-1"
            />
          </div>

          <div>
            <Label className="text-xs">City / Address</Label>
            <Input
              type="text"
              placeholder="Jubilee Hills, Hyderabad"
              value={newCustomer.address}
              onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
              className="mt-1"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              disabled={!newCustomer.name.trim() || createCustomerMutation.isPending}
              onClick={() => createCustomerMutation.mutate()}
            >
              {createCustomerMutation.isPending ? "Enrolling..." : "Create & Select Client"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
