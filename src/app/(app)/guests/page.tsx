import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { redirect } from "next/navigation";
import { GuestsClient } from "@/components/guests/guests-client";

export default async function GuestsPage() {
  const profile = await getProfile();
  if (!profile || profile.role === "customer") redirect("/dashboard");

  const supabase = await createClient();
  const { data } = await supabase.from("guests").select("*").order("created_at", { ascending: false });

  return <GuestsClient initialGuests={data ?? []} />;
}
