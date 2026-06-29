import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { ReservationsClient } from "@/components/reservations/reservations-client";
import type { Room } from "@/lib/types";

export default async function ReservationsPage() {
  const profile = await getProfile();
  if (!profile) return null;

  const supabase = await createClient();

  let resQuery = supabase
    .from("reservations")
    .select("*, rooms(*)")
    .order("created_at", { ascending: false });

  if (profile.role === "customer") {
    resQuery = resQuery.eq("customer_id", profile.id);
  }

  const [{ data: reservations }, { data: rooms }] = await Promise.all([
    resQuery,
    supabase.from("rooms").select("*").order("room_number"),
  ]);

  return (
    <ReservationsClient
      initialReservations={reservations ?? []}
      rooms={(rooms as Room[]) ?? []}
      profile={profile}
    />
  );
}
