import { createClient } from "@/lib/supabase/server";
import { AdminBonusesClient } from "@/components/admin/bonuses-client";
import type { BonusTransaction, Profile } from "@/lib/types";

export default async function AdminBonusesPage() {
  const supabase = await createClient();

  const [{ data: staff }, { data: history }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "staff"),
    supabase
      .from("bonus_transactions")
      .select("*, employee:profiles!bonus_transactions_employee_id_fkey(*)")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <AdminBonusesClient
      staff={(staff as Profile[]) ?? []}
      history={(history as BonusTransaction[]) ?? []}
    />
  );
}
