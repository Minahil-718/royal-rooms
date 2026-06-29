"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Guest = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  national_id: string | null;
  nationality: string | null;
};

export function GuestsClient({ initialGuests }: { initialGuests: Guest[] }) {
  const [guests, setGuests] = useState(initialGuests);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    national_id: "",
    nationality: "",
  });

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase.from("guests").select("*").order("created_at", { ascending: false });
    if (data) setGuests(data as Guest[]);
  }

  async function addGuest(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { error } = await supabase.from("guests").insert({
      ...form,
      email: form.email || null,
      phone: form.phone || null,
      national_id: form.national_id || null,
      nationality: form.nationality || null,
      created_by: user?.id,
    });

    if (error) toast.error(error.message);
    else {
      toast.success("Guest added!");
      setForm({ full_name: "", email: "", phone: "", national_id: "", nationality: "" });
      refresh();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Guests</h1>
      <Card>
        <CardHeader><CardTitle>Add Guest</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={addGuest} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label>Full Name</Label><Input value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required /></div>
            <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="space-y-2"><Label>National ID</Label><Input value={form.national_id} onChange={(e) => setForm({ ...form, national_id: e.target.value })} /></div>
            <div className="space-y-2 sm:col-span-2"><Label>Nationality</Label><Input value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} /></div>
            <Button type="submit" loading={loading}>Save Guest</Button>
          </form>
        </CardContent>
      </Card>
      <div className="space-y-2">
        {guests.map((g) => (
          <Card key={g.id}><CardContent className="py-4">
            <p className="font-semibold text-white">{g.full_name}</p>
            <p className="text-sm text-slate-400">{g.email} · {g.phone}</p>
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}
