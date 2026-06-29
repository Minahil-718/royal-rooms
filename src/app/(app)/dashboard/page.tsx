import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/auth";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/label";
import {
  BedDouble,
  CalendarDays,
  Users,
  TrendingUp,
} from "lucide-react";

export default async function DashboardPage() {
  const profile = await getProfile();
  const supabase = await createClient();

  const { count: roomCount } = await supabase
    .from("rooms")
    .select("*", { count: "exact", head: true });

  let reservationQuery = supabase.from("reservations").select("*", { count: "exact" });

  if (profile?.role === "customer") {
    reservationQuery = reservationQuery.eq("customer_id", profile.id);
  }

  const { data: reservations, count: reservationCount } = await reservationQuery;

  const activeReservations =
    reservations?.filter((r) =>
      ["pending", "confirmed", "checked_in"].includes(r.status)
    ).length ?? 0;

  const totalRevenue =
    reservations
      ?.filter((r) => r.status !== "cancelled")
      .reduce((sum, r) => sum + Number(r.total_amount), 0) ?? 0;

  const stats = [
    {
      title: "Total Rooms",
      value: roomCount ?? 0,
      icon: BedDouble,
      show: profile?.role !== "customer",
    },
    {
      title: profile?.role === "customer" ? "My Bookings" : "Reservations",
      value: reservationCount ?? 0,
      icon: CalendarDays,
      show: true,
    },
    {
      title: "Active Now",
      value: activeReservations,
      icon: Users,
      show: true,
    },
    {
      title: profile?.role === "customer" ? "My Discount" : "Revenue",
      value:
        profile?.role === "customer"
          ? `${profile.discount_percent}%`
          : formatCurrency(totalRevenue),
      icon: TrendingUp,
      show: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-white">
          Hello, {profile?.full_name?.split(" ")[0]}!
        </h1>
        <p className="mt-1 text-slate-400">
          {profile?.role === "admin"
            ? "Full hotel overview"
            : profile?.role === "staff"
              ? "Manage rooms and reservations"
              : "Your bookings and profile"}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats
          .filter((s) => s.show)
          .map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-400">
                  {stat.title}
                </CardTitle>
                <stat.icon className="h-5 w-5 text-amber-400" />
              </CardHeader>
              <CardContent>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </CardContent>
            </Card>
          ))}
      </div>

      {profile?.role === "staff" && (
        <Card>
          <CardHeader>
            <CardTitle>Your Bonus Balance</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-amber-400">
              {formatCurrency(profile.bonus_balance)}
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Recent Reservations</CardTitle>
        </CardHeader>
        <CardContent>
          {!reservations?.length ? (
            <p className="text-slate-500">No reservations yet.</p>
          ) : (
            <div className="space-y-3">
              {reservations.slice(0, 5).map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-xl bg-slate-800/50 px-4 py-3"
                >
                  <div>
                    <p className="font-medium text-white">
                      {r.check_in} → {r.check_out}
                    </p>
                    <p className="text-sm text-slate-500">
                      {formatCurrency(Number(r.total_amount))}
                    </p>
                  </div>
                  <Badge
                    variant={
                      r.status === "confirmed"
                        ? "success"
                        : r.status === "cancelled"
                          ? "danger"
                          : "warning"
                    }
                  >
                    {r.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
