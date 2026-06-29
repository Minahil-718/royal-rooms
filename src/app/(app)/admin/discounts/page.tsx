import { createClient } from "@/lib/supabase/server";
import { AdminDiscountsClient } from "@/components/admin/discounts-client";
import type { DiscountGrant, Profile } from "@/lib/types";

export default async function AdminDiscountsPage() {
  const supabase = await createClient();

  const [{ data: customers }, { data: history }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "customer"),
    supabase
      .from("discount_grants")
      .select("*, customer:profiles!discount_grants_customer_id_fkey(*)")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <AdminDiscountsClient
      customers={(customers as Profile[]) ?? []}
      history={(history as DiscountGrant[]) ?? []}
    />
  );
}
