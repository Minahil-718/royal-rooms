"use client";

import { useEffect, useState, useCallback } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";
import type { Room } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BedDouble, Plus } from "lucide-react";

export function RoomsClient({
  initialRooms,
  canManage,
}: {
  initialRooms: Room[];
  canManage: boolean;
}) {
  const [rooms, setRooms] = useState(initialRooms);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    room_number: "",
    room_type: "Standard",
    price_per_night: "",
    description: "",
    max_guests: "2",
  });

  const loadRooms = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase.from("rooms").select("*").order("room_number");
    if (data) setRooms(data as Room[]);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("rooms-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rooms" },
        () => loadRooms()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadRooms]);

  async function addRoom(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.from("rooms").insert({
      room_number: form.room_number,
      room_type: form.room_type,
      price_per_night: Number(form.price_per_night),
      description: form.description || null,
      max_guests: Number(form.max_guests),
      status: "available",
    });

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Room added!");
      setForm({
        room_number: "",
        room_type: "Standard",
        price_per_night: "",
        description: "",
        max_guests: "2",
      });
      setShowForm(false);
      loadRooms();
    }
    setLoading(false);
  }

  async function updateStatus(id: string, status: Room["status"]) {
    const supabase = createClient();
    const { error } = await supabase.from("rooms").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Room updated");
      loadRooms();
    }
  }

  const statusVariant = (s: string) => {
    if (s === "available") return "success" as const;
    if (s === "occupied") return "warning" as const;
    return "danger" as const;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Rooms</h1>
          <p className="text-slate-400">Real hotel rooms — add and manage yours</p>
        </div>
        {canManage && (
          <Button onClick={() => setShowForm(!showForm)}>
            <Plus className="h-4 w-4" />
            Add Room
          </Button>
        )}
      </div>

      {showForm && canManage && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Room</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={addRoom} className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Room Number</Label>
                <Input
                  value={form.room_number}
                  onChange={(e) => setForm({ ...form, room_number: e.target.value })}
                  placeholder="101"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Input
                  value={form.room_type}
                  onChange={(e) => setForm({ ...form, room_type: e.target.value })}
                  placeholder="Deluxe"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Price per Night (PKR)</Label>
                <Input
                  type="number"
                  value={form.price_per_night}
                  onChange={(e) => setForm({ ...form, price_per_night: e.target.value })}
                  required
                  min={1}
                />
              </div>
              <div className="space-y-2">
                <Label>Max Guests</Label>
                <Input
                  type="number"
                  value={form.max_guests}
                  onChange={(e) => setForm({ ...form, max_guests: e.target.value })}
                  min={1}
                  required
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Description</Label>
                <Input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Room details..."
                />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit" loading={loading}>
                  Save Room
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rooms.map((room) => (
          <Card key={room.id} className="hover:border-amber-500/30 transition">
            <CardHeader className="flex flex-row items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800">
                  <BedDouble className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <CardTitle>Room {room.room_number}</CardTitle>
                  <p className="text-sm text-slate-500">{room.room_type}</p>
                </div>
              </div>
              <Badge variant={statusVariant(room.status)}>{room.status}</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-2xl font-bold text-amber-400">
                {formatCurrency(room.price_per_night)}
                <span className="text-sm font-normal text-slate-500">/night</span>
              </p>
              {room.description && (
                <p className="text-sm text-slate-400">{room.description}</p>
              )}
              <p className="text-xs text-slate-500">Max {room.max_guests} guests</p>
              {canManage && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {(["available", "occupied", "maintenance"] as const).map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={room.status === s ? "primary" : "secondary"}
                      onClick={() => updateStatus(room.id, s)}
                    >
                      {s}
                    </Button>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
