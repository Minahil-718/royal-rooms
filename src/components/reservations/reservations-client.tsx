"use client";

import { useEffect, useState, useCallback } from "react";
import { differenceInDays, parseISO } from "date-fns";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import type { Profile, Reservation, Room } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus } from "lucide-react";

type ReservationWithRoom = Reservation & { rooms: Room | null };

export function ReservationsClient({
  initialReservations,
  rooms,
  profile,
}: {
  initialReservations: ReservationWithRoom[];
  rooms: Room[];
  profile: Profile;
}) {
  const [reservations, setReservations] = useState(initialReservations);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    room_id: "",
    check_in: "",
    check_out: "",
    guests_count: "1",
    notes: "",
  });

  const isStaffOrAdmin = profile.role === "admin" || profile.role === "staff";
  const isCustomer = profile.role === "customer";

  const loadReservations = useCallback(async () => {
    const supabase = createClient();
    let query = supabase
      .from("reservations")
      .select("*, rooms(*)")
      .order("created_at", { ascending: false });

    if (isCustomer) {
      query = query.eq("customer_id", profile.id);
    }

    const { data } = await query;
    if (data) setReservations(data as ReservationWithRoom[]);
  }, [isCustomer, profile.id]);

  useEffect(() => {
    loadReservations();

    const supabase = createClient();
    const channel = supabase
      .channel("reservations-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "reservations" },
        () => loadReservations()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadReservations]);

  async function createReservation(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const room = rooms.find((r) => r.id === form.room_id);
    if (!room) {
      toast.error("Select a room");
      setLoading(false);
      return;
    }

    const nights = differenceInDays(
      parseISO(form.check_out),
      parseISO(form.check_in)
    );
    if (nights < 1) {
      toast.error("Check-out must be after check-in");
      setLoading(false);
      return;
    }

    const discount = profile.discount_percent ?? 0;
    const subtotal = room.price_per_night * nights;
    const total = subtotal - (subtotal * discount) / 100;

    const supabase = createClient();
    const { error } = await supabase.from("reservations").insert({
      room_id: form.room_id,
      customer_id: profile.id,
      check_in: form.check_in,
      check_out: form.check_out,
      guests_count: Number(form.guests_count),
      discount_percent: discount,
      total_amount: total,
      notes: form.notes || null,
      status: "pending",
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Reservation created!");
      setShowForm(false);
      setForm({ room_id: "", check_in: "", check_out: "", guests_count: "1", notes: "" });
      loadReservations();
    }
    setLoading(false);
  }

  async function updateStatus(id: string, status: Reservation["status"]) {
    const supabase = createClient();
    const { error } = await supabase
      .from("reservations")
      .update({ status })
      .eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Status updated");
      loadReservations();
    }
  }

  const availableRooms = rooms.filter((r) => r.status === "available");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Reservations</h1>
          <p className="text-slate-400">
            Live updates — changes appear instantly
          </p>
        </div>
        {isCustomer && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" />
            Book Room
          </Button>
        )}
      </div>

      {showForm && isCustomer && (
        <Card>
          <CardHeader>
            <CardTitle>New Booking</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={createReservation} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>Room</Label>
                <select
                  className="flex h-11 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 text-sm text-white"
                  value={form.room_id}
                  onChange={(e) => setForm({ ...form, room_id: e.target.value })}
                  required
                >
                  <option value="">Select room</option>
                  {availableRooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.room_number} — {r.room_type} ({formatCurrency(r.price_per_night)}/night)
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Check In</Label>
                <Input
                  type="date"
                  value={form.check_in}
                  onChange={(e) => setForm({ ...form, check_in: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Check Out</Label>
                <Input
                  type="date"
                  value={form.check_out}
                  onChange={(e) => setForm({ ...form, check_out: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Guests</Label>
                <Input
                  type="number"
                  min={1}
                  value={form.guests_count}
                  onChange={(e) => setForm({ ...form, guests_count: e.target.value })}
                />
              </div>
              {profile.discount_percent > 0 && (
                <div className="flex items-end">
                  <p className="text-sm text-amber-400">
                    Your discount: {profile.discount_percent}% applied automatically
                  </p>
                </div>
              )}
              <div className="space-y-2 sm:col-span-2">
                <Label>Notes</Label>
                <Input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Special requests..."
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" loading={loading}>
                  Book Now
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        {reservations.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-slate-500">
              No reservations yet.
            </CardContent>
          </Card>
        ) : (
          reservations.map((r) => (
            <Card key={r.id}>
              <CardContent className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-white">
                    Room {r.rooms?.room_number ?? "?"} — {r.rooms?.room_type}
                  </p>
                  <p className="text-sm text-slate-400">
                    {r.check_in} → {r.check_out} · {r.guests_count} guest(s)
                  </p>
                  <p className="text-sm text-amber-400">
                    {formatCurrency(Number(r.total_amount))}
                    {r.discount_percent > 0 && (
                      <span className="text-slate-500"> ({r.discount_percent}% off)</span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      r.status === "confirmed" || r.status === "checked_in"
                        ? "success"
                        : r.status === "cancelled"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {r.status}
                  </Badge>
                  {isStaffOrAdmin && (
                    <div className="flex flex-wrap gap-1">
                      {(["confirmed", "checked_in", "checked_out", "cancelled"] as const).map(
                        (s) => (
                          <Button
                            key={s}
                            size="sm"
                            variant="secondary"
                            onClick={() => updateStatus(r.id, s)}
                          >
                            {s}
                          </Button>
                        )
                      )}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
