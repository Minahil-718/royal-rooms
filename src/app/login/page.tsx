import { LoginForm } from "@/components/auth/login-form";
import { Hotel, Sparkles } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="auth-gradient min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col items-center justify-center gap-10 p-6 lg:flex-row lg:gap-16">
        <div className="flex-1 text-center lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-sm text-amber-300">
            <Sparkles className="h-4 w-4" />
            Royal Rooms Hotel System
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white lg:text-5xl">
            Manage your hotel
            <span className="block bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
              like a pro
            </span>
          </h1>
          <p className="mt-4 max-w-md text-lg text-slate-400">
            Real-time reservations, secure login, and role-based access for
            admin, staff, and guests.
          </p>
          <div className="mt-8 hidden lg:block">
            <div className="animate-float inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-2xl shadow-amber-500/30">
              <Hotel className="h-10 w-10 text-slate-950" />
            </div>
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
