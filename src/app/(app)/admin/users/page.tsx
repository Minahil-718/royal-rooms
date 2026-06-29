import { createClient } from "@/lib/supabase/server";
import { AdminUsersClient } from "@/components/admin/users-client";
import type { Profile } from "@/lib/types";

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at");

  return <AdminUsersClient users={(data as Profile[]) ?? []} />;
}
