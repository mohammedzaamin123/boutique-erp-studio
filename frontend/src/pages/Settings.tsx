import * as React from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/chart-card";
import { api, apiErrorMessage } from "@/lib/api";

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = useQuery({
    queryKey: ["settings"],
    queryFn: async () => (await api.get("/settings")).data,
  });
  const { register, handleSubmit, reset } = useForm();
  const [saved, setSaved] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (settings) reset(settings);
  }, [settings, reset]);

  const mutation = useMutation({
    mutationFn: async (data: any) => (await api.put("/settings", data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settings"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
    onError: (err) => setError(apiErrorMessage(err)),
  });

  if (isLoading) return <Skeleton className="h-96 w-full" />;

  return (
    <div className="mx-auto max-w-2xl animate-fade-in">
      <PageHeader title="Settings" subtitle="Business details, numbering and defaults" />
      <form onSubmit={handleSubmit((d) => mutation.mutate(d))} className="space-y-4">
        <Card>
          <CardHeader><CardTitle>Business Details</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label>Business Name</Label>
              <Input {...register("businessName")} />
            </div>
            <div className="sm:col-span-2">
              <Label>Address</Label>
              <Input {...register("address")} />
            </div>
            <div>
              <Label>Phone</Label>
              <Input {...register("phone")} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" {...register("email")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Numbering</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <Label>Order Prefix</Label>
              <Input {...register("orderPrefix")} />
            </div>
            <div>
              <Label>Bill Prefix</Label>
              <Input {...register("billPrefix")} />
            </div>
            <div>
              <Label>Staff Prefix</Label>
              <Input {...register("staffPrefix")} />
            </div>
            <div>
              <Label>Customer Prefix</Label>
              <Input {...register("customerPrefix")} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Regional Defaults</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div>
              <Label>Currency</Label>
              <Input {...register("currency")} disabled />
            </div>
            <div>
              <Label>Date Format</Label>
              <Input {...register("dateFormat")} disabled />
            </div>
          </CardContent>
        </Card>

        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex items-center justify-end gap-3 pb-6">
          {saved && <span className="text-sm text-success">Saved</span>}
          <Button type="submit" loading={mutation.isPending}>Save Changes</Button>
        </div>
      </form>
    </div>
  );
}
