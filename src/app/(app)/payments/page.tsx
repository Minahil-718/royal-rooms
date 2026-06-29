import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { PaymentsClient } from "@/components/payments/payments-client";

export default async function PaymentsPage() {
  const profile = await getProfile();
  const supabase = await createClient();

  let query = supabase.from("payments").select("*").order("created_at", { ascending: false });
  if (profile?.role === "customer") {
    query = query.eq("customer_id", profile.id);
  }

  const { data } = await query;
  const canManage = profile?.role === "admin" || profile?.role === "staff";

  return <PaymentsClient payments={data ?? []} canManage={canManage} />;
}
