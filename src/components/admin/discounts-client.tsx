"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { DiscountGrant, Profile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminDiscountsClient({
  customers,
  history,
}: {
  customers: Profile[];
  history: DiscountGrant[];
}) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    customer_id: "",
    discount_percent: "",
    reason: "",
  });

  async function giveDiscount(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const discount = Number(form.discount_percent);
    if (discount < 0 || discount > 100) {
      toast.error("Discount must be 0-100%");
      setLoading(false);
      return;
    }

    const { error: txError } = await supabase.from("discount_grants").insert({
      customer_id: form.customer_id,
      discount_percent: discount,
      reason: form.reason || null,
      given_by: user.id,
    });

    if (txError) {
      toast.error(txError.message);
      setLoading(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ discount_percent: discount })
      .eq("id", form.customer_id);

    if (updateError) toast.error(updateError.message);
    else {
      toast.success(`${discount}% discount applied!`);
      setForm({ customer_id: "", discount_percent: "", reason: "" });
      window.location.reload();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Customer Discounts</h1>
        <p className="text-slate-400">
          Give discounts to guests — applied on their next booking
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Give Discount</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={giveDiscount} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Customer</Label>
              <select
                className="flex h-11 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 text-sm text-white"
                value={form.customer_id}
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                required
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} — current: {c.discount_percent}%
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Discount %</Label>
              <Input
                type="number"
                min={0}
                max={100}
                value={form.discount_percent}
                onChange={(e) =>
                  setForm({ ...form, discount_percent: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Input
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Loyal customer..."
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={loading}>
                Apply Discount
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Discount History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {history.length === 0 ? (
            <p className="text-slate-500">No discounts yet.</p>
          ) : (
            history.map((h) => (
              <div
                key={h.id}
                className="flex justify-between rounded-xl bg-slate-800/50 px-4 py-3"
              >
                <div>
                  <p className="text-white">{h.customer?.full_name}</p>
                  <p className="text-sm text-slate-500">{h.reason}</p>
                </div>
                <p className="font-bold text-amber-400">{h.discount_percent}%</p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
