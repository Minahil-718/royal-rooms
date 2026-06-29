import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { SettingsClient } from "@/components/settings/settings-client";

export default async function SettingsPage() {
  const profile = await getProfile();
  if (profile?.role !== "admin") redirect("/dashboard");

  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("*").eq("id", 1).single();

  return (
    <SettingsClient
      settings={
        data ?? {
          hotel_name: "Royal Rooms Hotel",
          min_nights: 1,
          max_nights: 30,
          max_guests_per_booking: 4,
          breakfast_price: 500,
          tax_percent: 5,
          currency: "PKR",
        }
      }
    />
  );
}
