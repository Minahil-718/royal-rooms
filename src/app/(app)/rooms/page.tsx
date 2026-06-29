import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { RoomsClient } from "@/components/rooms/rooms-client";
import type { Room } from "@/lib/types";

export default async function RoomsPage() {
  const profile = await getProfile();
  const supabase = await createClient();
  const { data } = await supabase.from("rooms").select("*").order("room_number");

  const canManage = profile?.role === "admin" || profile?.role === "staff";

  return (
    <RoomsClient
      initialRooms={(data as Room[]) ?? []}
      canManage={canManage}
    />
  );
}
