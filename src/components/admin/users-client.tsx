"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { Profile } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";

export function AdminUsersClient({ users }: { users: Profile[] }) {
  const [list, setList] = useState(users);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "staff" as "staff" | "admin",
  });

  async function refresh() {
    const supabase = createClient();
    const { data } = await supabase.from("profiles").select("*").order("created_at");
    if (data) setList(data as Profile[]);
  }

  async function createStaff(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/admin/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const json = await res.json();
    if (!res.ok) {
      toast.error(json.error || "Failed to create user");
    } else {
      toast.success("Staff account created!");
      setForm({ full_name: "", email: "", password: "", role: "staff" });
      refresh();
    }
    setLoading(false);
  }

  async function changeRole(userId: string, role: Profile["role"]) {
    const supabase = createClient();
    const { error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", userId);
    if (error) toast.error(error.message);
    else {
      toast.success("Role updated");
      refresh();
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">User Management</h1>
        <p className="text-slate-400">Only admin can see and edit all users</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Staff / Admin Account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={createStaff} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <PasswordInput
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <select
                className="flex h-11 w-full rounded-xl border border-slate-700 bg-slate-900/80 px-4 text-sm text-white"
                value={form.role}
                onChange={(e) =>
                  setForm({ ...form, role: e.target.value as "staff" | "admin" })
                }
              >
                <option value="staff">Staff</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" loading={loading}>
                Create Account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-3">
        {list.map((user) => (
          <Card key={user.id}>
            <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-white">{user.full_name}</p>
                <p className="text-sm text-slate-400">{user.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{user.role}</Badge>
                <select
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white"
                  value={user.role}
                  onChange={(e) =>
                    changeRole(user.id, e.target.value as Profile["role"])
                  }
                >
                  <option value="customer">customer</option>
                  <option value="staff">staff</option>
                  <option value="admin">admin</option>
                </select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
