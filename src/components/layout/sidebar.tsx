"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Hotel,
  LayoutDashboard,
  BedDouble,
  CalendarDays,
  Users,
  Gift,
  Percent,
  UserCircle,
  LogOut,
  Menu,
  X,
  UserPlus,
  Settings,
  CreditCard,
} from "lucide-react";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/lib/types";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/rooms", label: "Rooms", icon: BedDouble },
  { href: "/reservations", label: "Reservations", icon: CalendarDays },
  { href: "/guests", label: "Guests", icon: UserPlus, roles: ["admin", "staff"] },
  { href: "/payments", label: "Payments", icon: CreditCard },
  { href: "/profile", label: "My Profile", icon: UserCircle },
];

const adminOnlyLinks = [
  { href: "/settings", label: "Settings", icon: Settings },
];

const adminLinks = [
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/bonuses", label: "Staff Bonus", icon: Gift },
  { href: "/admin/discounts", label: "Discounts", icon: Percent },
];

export function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const isAdmin = profile.role === "admin";

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const NavLink = ({
    href,
    label,
    icon: Icon,
  }: {
    href: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }) => (
    <Link
      href={href}
      onClick={() => setOpen(false)}
      className={cn(
        "flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition",
        pathname === href
          ? "bg-amber-500/20 text-amber-400"
          : "text-slate-400 hover:bg-slate-800 hover:text-white"
      )}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-50 rounded-xl bg-slate-800 p-2 text-white lg:hidden"
      >
        <Menu className="h-6 w-6" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 p-4 transition-transform lg:static lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500">
              <Hotel className="h-5 w-5 text-slate-950" />
            </div>
            <div>
              <p className="font-bold text-white">Royal Rooms</p>
              <p className="text-xs capitalize text-slate-500">{profile.role}</p>
            </div>
          </div>
          <button onClick={() => setOpen(false)} className="lg:hidden text-slate-400">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1">
          {links
            .filter(
              (link) =>
                !link.roles || link.roles.includes(profile.role)
            )
            .map((link) => (
              <NavLink key={link.href} {...link} />
            ))}

          {isAdmin &&
            adminOnlyLinks.map((link) => (
              <NavLink key={link.href} {...link} />
            ))}

          {isAdmin && (
            <>
              <p className="mb-1 mt-4 px-4 text-xs font-semibold uppercase tracking-wider text-slate-600">
                Admin
              </p>
              {adminLinks.map((link) => (
                <NavLink key={link.href} {...link} />
              ))}
            </>
          )}
        </nav>

        <div className="border-t border-slate-800 pt-4">
          <p className="truncate px-4 text-sm text-slate-400">{profile.full_name}</p>
          <p className="truncate px-4 text-xs text-slate-600">{profile.email}</p>
          <button
            onClick={signOut}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
          >
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
