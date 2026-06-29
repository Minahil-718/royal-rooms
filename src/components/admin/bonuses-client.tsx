"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import type { BonusTransaction, Profile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AdminBonusesClient({
  staff,
  history,
}: {
  staff: Profile[];
  history: BonusTransaction[];
}) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    employee_id: "",
    amount: "",
    reason: "",
  });

  async function giveBonus(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const amount = Number(form.amount);
    const employee = staff.find((s) => s.id === form.employee_id);
    if (!employee) {
      toast.error("Select an employee");
      setLoading(false);
      return;
    }

    const { error: txError } = await supabase.from("bonus_transactions").insert({
      employee_id: form.employee_id,
      amount,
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
      .update({ bonus_balance: Number(employee.bonus_balance) + amount })
      .eq("id", form.employee_id);

    if (updateError) toast.error(updateError.message);
    else {
      toast.success(`Bonus of ${formatCurrency(amount)} given!`);
      setForm({ employee_id: "", amount: "", reason: "" });
      window.location.reload();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Staff Bonus</h1>
        <p className="text-slate-400">Reward employees — only admin can do this</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Give Bonus</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={giveBonus} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label>Employee</Label>
              <select
                className="flex h-11 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 text-sm text-white"
                value={form.employee_id}
                onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                required
              >
                <option value="">Select staff member</option>
                {staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.full_name} (Balance: {formatCurrency(s.bonus_balance)})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Amount (PKR)</Label>
              <Input
                type="number"
                min={1}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Input
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Good performance..."
              />
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={loading}>
                Give Bonus
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Bonus History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {history.length === 0 ? (
            <p className="text-slate-500">No bonuses yet.</p>
          ) : (
            history.map((h) => (
              <div
                key={h.id}
                className="flex justify-between rounded-xl bg-slate-800/50 px-4 py-3"
              >
                <div>
                  <p className="text-white">{h.employee?.full_name}</p>
                  <p className="text-sm text-slate-500">{h.reason}</p>
                </div>
                <p className="font-bold text-amber-400">
                  +{formatCurrency(h.amount)}
                </p>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
