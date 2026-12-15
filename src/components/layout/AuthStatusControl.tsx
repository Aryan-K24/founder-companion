"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { LogIn, LogOut } from "lucide-react";

interface AuthUserSummary {
  email?: string;
  fullName?: string;
}

export default function AuthStatusControl() {
  const supabase = createBrowserSupabaseClient();
  const [user, setUser] = useState<AuthUserSummary | null>(null);
  const [checked, setChecked] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted) return;
      if (data.user) {
        setUser({
          email: data.user.email ?? undefined,
          fullName: (data.user.user_metadata?.full_name as string | undefined) ?? undefined,
        });
      } else {
        setUser(null);
      }
      setChecked(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({
          email: session.user.email ?? undefined,
          fullName: (session.user.user_metadata?.full_name as string | undefined) ?? undefined,
        });
      } else {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
    window.location.assign("/");
  };

  if (!checked) {
    return null;
  }

  if (user) {
    const label = user.fullName || user.email?.split("@")[0] || "Account";
    return (
      <div className="flex items-center gap-1.5">
        <span
          title={user.email}
          className="hidden md:inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
        >
          {label}
        </span>
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    );
  }

  return (
    <Link
      href="/login"
      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
    >
      <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Sign in</span>
    </Link>
  );
}
