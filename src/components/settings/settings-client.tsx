"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Settings = {
  hotel_name: string;
  min_nights: number;
  max_nights: number;
  max_guests_per_booking: number;
  breakfast_price: number;
  tax_percent: number;
  currency: string;
};

export function SettingsClient({ settings }: { settings: Settings }) {
  const [form, setForm] = useState(settings);
  const [loading, setLoading] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.from("settings").update(form).eq("id", 1);
    if (error) toast.error(error.message);
    else toast.success("Settings saved!");
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-3xl font-bold text-white">Hotel Settings</h1>
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={save} className="space-y-4">
            <div className="space-y-2"><Label>Hotel Name</Label><Input value={form.hotel_name} onChange={(e) => setForm({ ...form, hotel_name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Min Nights</Label><Input type="number" value={form.min_nights} onChange={(e) => setForm({ ...form, min_nights: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Max Nights</Label><Input type="number" value={form.max_nights} onChange={(e) => setForm({ ...form, max_nights: Number(e.target.value) })} /></div>
            </div>
            <div className="space-y-2"><Label>Breakfast Price</Label><Input type="number" value={form.breakfast_price} onChange={(e) => setForm({ ...form, breakfast_price: Number(e.target.value) })} /></div>
            <div className="space-y-2"><Label>Tax %</Label><Input type="number" value={form.tax_percent} onChange={(e) => setForm({ ...form, tax_percent: Number(e.target.value) })} /></div>
            <Button type="submit" loading={loading}>Save Settings</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
