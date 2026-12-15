"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import {
  MIN_PASSWORD_LENGTH,
  validateAuthEmail,
  validateAuthPassword,
} from "@/lib/authValidation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, Lock, Mail, User } from "lucide-react";

interface AuthFormProps {
  mode: "login" | "signup";
  nextPath?: string;
  initialError?: string;
}

export default function AuthForm({ mode, nextPath = "/workspace", initialError }: AuthFormProps) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const isConfigured = supabase !== null;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError === "auth_callback_failed"
      ? "Authentication could not be completed. Please try signing in again."
      : initialError || null
  );
  const [notice, setNotice] = useState<string | null>(null);

  const safeNext = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/workspace";

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    if (!supabase) {
      setError("Cloud authentication is not configured yet. Continue as a guest or add Supabase environment variables.");
      return;
    }

    const emailError = validateAuthEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    const passwordError = validateAuthPassword(password);
    if (passwordError) {
      setError(passwordError);
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
            data: {
              full_name: fullName.trim() || undefined,
            },
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (data.session) {
          router.push(safeNext);
          router.refresh();
          return;
        }

        setNotice("Account created! Check your email inbox for a confirmation link to finish signing in.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        router.push(safeNext);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    if (!supabase) {
      setError("Cloud authentication is not configured yet.");
      return;
    }

    setGoogleLoading(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });
      if (oauthError) {
        setError(oauthError.message);
        setGoogleLoading(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start Google sign-in.");
      setGoogleLoading(false);
    }
  };

  const switchHref =
    mode === "login"
      ? `/signup${safeNext !== "/workspace" ? `?next=${encodeURIComponent(safeNext)}` : ""}`
      : `/login${safeNext !== "/workspace" ? `?next=${encodeURIComponent(safeNext)}` : ""}`;

  return (
    <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xs sm:p-9">
      <div className="mb-6 border-b border-slate-100 pb-5">
        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          {mode === "login" ? "Welcome Back" : "Create Free Account"}
        </span>
        <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900">
          {mode === "login" ? "Sign in to your workspace" : "Save ideas across any device"}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
          {mode === "login"
            ? "Access your saved market intelligence reports, pivots, and triage board."
            : "Create a free account to store analyses in the cloud and generate shareable report links."}
        </p>
      </div>

      {!isConfigured && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950">
          <p className="font-semibold">Cloud accounts are in preview setup mode</p>
          <p className="mt-1 text-amber-900">
            Add <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code className="font-mono font-semibold">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to enable live sign-ins.
            Meanwhile, you can test everything right now as a guest.
          </p>
          <Link
            href="/idea/new"
            className="mt-2.5 inline-flex items-center gap-1 font-semibold text-slate-900 underline"
          >
            Continue as Guest <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <p className="font-medium">{error}</p>
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <p className="font-medium">{notice}</p>
        </div>
      )}

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={googleLoading || loading || !isConfigured}
        className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-2xs transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
        )}
        <span>Continue with Google</span>
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          or with email
        </span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <form onSubmit={handleEmailAuth} noValidate className="space-y-4">
        {mode === "signup" && (
          <div>
            <label
              htmlFor="auth-name"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700"
            >
              Full Name
            </label>
            <div className="relative mt-1.5">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="auth-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aryan Kulkarni"
                disabled={loading || !isConfigured}
                className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:opacity-60"
              />
            </div>
          </div>
        )}

        <div>
          <label
            htmlFor="auth-email"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            Email Address *
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@gmail.com"
              disabled={loading || !isConfigured}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:opacity-60"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            Password *
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="auth-password"
              type="password"
              required
              minLength={MIN_PASSWORD_LENGTH}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "signup"
                  ? `At least ${MIN_PASSWORD_LENGTH} characters`
                  : "Enter your password (min. 8 chars)"
              }
              disabled={loading || !isConfigured}
              className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-slate-900 disabled:opacity-60"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || googleLoading || !isConfigured}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>{mode === "login" ? "Signing in..." : "Creating account..."}</span>
            </>
          ) : (
            <>
              <span>{mode === "login" ? "Sign In" : "Create Free Account"}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-slate-600">
        {mode === "login" ? (
          <>
            New here?{" "}
            <Link href={switchHref} className="font-semibold text-slate-900 hover:underline">
              Create a free account
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={switchHref} className="font-semibold text-slate-900 hover:underline">
              Sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
