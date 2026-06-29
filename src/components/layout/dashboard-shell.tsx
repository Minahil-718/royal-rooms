import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { Sidebar } from "./sidebar";

export async function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getProfile();
  if (!profile) redirect("/login");

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar profile={profile} />
      <main className="flex-1 overflow-auto p-6 pt-20 lg:pt-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}
