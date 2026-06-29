"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type Payment = {
  id: string;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
  reservation_id: string;
};

export function PaymentsClient({
  payments,
  canManage,
}: {
  payments: Payment[];
  canManage: boolean;
}) {
  async function markPaid(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from("payments")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Marked as paid");
      window.location.reload();
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Payments</h1>
      {payments.length === 0 ? (
        <Card><CardContent className="py-8 text-center text-slate-500">No payments yet.</CardContent></Card>
      ) : (
        payments.map((p) => (
          <Card key={p.id}>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <p className="font-bold text-amber-400">{formatCurrency(Number(p.amount))}</p>
                <p className="text-sm text-slate-400">{p.payment_method} · {new Date(p.created_at).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={p.status === "paid" ? "success" : "warning"}>{p.status}</Badge>
                {canManage && p.status === "pending" && (
                  <Button size="sm" onClick={() => markPaid(p.id)}>Mark Paid</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
