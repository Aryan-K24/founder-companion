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
import {
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  User,
} from "lucide-react";

interface AuthFormProps {
  mode: "login" | "signup";
  nextPath?: string;
  initialError?: string;
}

export default function AuthForm({
  mode,
  nextPath = "/workspace",
  initialError,
}: AuthFormProps) {
  const router = useRouter();
  const supabase = createBrowserSupabaseClient();
  const signup = mode === "signup";
  const googleEnabled = !!supabase;
  const [confirmed, setConfirmed] = useState("");
  const [visible, setVisible] = useState(false);
  const [visited, visit] = useState({
    email: false,
    password: false,
    confirm: false,
  });

  function touch(field: keyof typeof visited) {
    visit((previous) => ({ ...previous, [field]: true }));
  }

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    initialError === "auth_callback_failed"
      ? "Authentication could not be completed. Please try signing in again."
      : initialError || null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const issues = {
    email: validateAuthEmail(email),
    password: validateAuthPassword(password),
    confirm:
      signup && password !== confirmed ? "The passwords don’t match." : null,
  };
  const safeNext = /^\/(?![\/\\])/.test(nextPath) ? nextPath : "/workspace";

  const handleEmailAuth = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setNotice(null);

    visit({ email: true, password: true, confirm: true });
    for (const key of ["email", "password", "confirm"] as const) {
      if (issues[key]) {
        e.currentTarget
          .querySelector<HTMLInputElement>("#auth-" + key)
          ?.focus();
        return;
      }
    }
    if (!supabase) {
      setPassword("");
      setConfirmed("");
      setVisible(false);
      visit({ email: false, password: false, confirm: false });
      setNotice(
        "Format checks passed. Account access is unavailable. Continue as a guest to explore the workspace.",
      );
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

        setNotice(
          "Account created! Check your email inbox for a confirmation link to finish signing in.",
        );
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
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed. Please try again.",
      );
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
      setError(
        err instanceof Error ? err.message : "Could not start Google sign-in.",
      );
      setGoogleLoading(false);
    }
  };

  const switchHref =
    mode === "login"
      ? `/signup${safeNext !== "/workspace" ? `?next=${encodeURIComponent(safeNext)}` : ""}`
      : `/login${safeNext !== "/workspace" ? `?next=${encodeURIComponent(safeNext)}` : ""}`;

  const busy = !supabase || loading || googleLoading;
  function passwordField(confirm: boolean) {
    const key = confirm ? "confirm" : "password";
    const invalid = visited[key] && !!issues[key];
    const value = confirm ? confirmed : password;
    const valid = value.length > 0 && !issues[key];
    return (
      <div className="entry">
        <label htmlFor={"auth-" + key}>
          {confirm ? "Confirm password" : "Password"}
        </label>
        <div className="authInput">
          <Lock size={17} aria-hidden="true" />
          <input
            id={"auth-" + key}
            required
            type={visible ? "text" : "password"}
            placeholder={
              confirm
                ? "Repeat your password"
                : signup
                  ? "Create a password"
                  : "Enter your password"
            }
            minLength={MIN_PASSWORD_LENGTH}
            value={value}
            disabled={busy}
            autoComplete={
              !supabase ? "off" : signup ? "new-password" : "current-password"
            }
            onBlur={() => touch(key)}
            onChange={(e) =>
              confirm
                ? setConfirmed(e.target.value)
                : setPassword(e.target.value)
            }
            aria-invalid={invalid}
            aria-describedby={"hint-" + key}
          />
          {!confirm && (
            <button
              type="button"
              className="reveal"
              onClick={() => setVisible(!visible)}
              aria-label={visible ? "Hide password" : "Show password"}
            >
              {visible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
        <div
          id={"hint-" + key}
          className={invalid ? "hint bad" : valid ? "hint met" : "hint"}
          aria-live="polite"
        >
          {invalid ? (
            issues[key]
          ) : confirm ? (
            valid ? (
              "Passwords match"
            ) : (
              ""
            )
          ) : (
            <>
              {valid && <CheckCircle2 size={13} />}At least{" "}
              {MIN_PASSWORD_LENGTH} characters
            </>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className="accountPage">
      <aside className="accountVisual">
        <div>
          <span>Founder Companion</span>
          <h2>
            {signup ? (
              <>
                Every venture begins
                <br />
                with <em>a question.</em>
              </>
            ) : (
              <>
                Your next move
                <br />
                starts <em>here.</em>
              </>
            )}
          </h2>
        </div>
      </aside>
      <section className="accountBody">
        <div className="accountInner">
          <h1>{signup ? "Create an account" : "Welcome back"}</h1>
          <p>
            {signup ? "Already have an account?" : "New to Founder Companion?"}{" "}
            <Link href={switchHref}>{signup ? "Sign in" : "Sign up"}</Link>
          </p>
          {!supabase && (
            <div className="previewNote">
              Accounts are unavailable. Continue as a guest to explore your
              workspace.
            </div>
          )}
          <form
            noValidate
            onSubmit={handleEmailAuth}
            onChange={() => {
              setNotice(null);
              setError(null);
            }}
            autoComplete={supabase ? "on" : "off"}
          >
            {signup && (
              <div className="entry">
                <label htmlFor="auth-name">
                  Full name <small>Optional</small>
                </label>
                <div className="authInput">
                  <User size={17} aria-hidden="true" />
                  <input
                    id="auth-name"
                    autoComplete={supabase ? "name" : "off"}
                    value={fullName}
                    disabled={busy}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
              </div>
            )}
            <div className="entry">
              <label htmlFor="auth-email">Email address</label>
              <div className="authInput">
                <Mail size={17} aria-hidden="true" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  autoComplete={supabase ? "username" : "off"}
                  disabled={busy}
                  onBlur={() => touch("email")}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={visited.email && !!issues.email}
                  aria-describedby="hint-email"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="you@company.com"
                />
              </div>
              <div className="hint bad" id="hint-email" aria-live="polite">
                {visited.email && issues.email}
              </div>
            </div>
            {passwordField(false)}
            {signup && passwordField(true)}
            {error && (
              <p role="alert" className="hint bad">
                {error}
              </p>
            )}
            {notice && (
              <div className="accountStatus" role="status">
                {notice}
              </div>
            )}
            <button disabled={busy} className="authSubmit" type="submit">
              {loading ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <>
                  {signup ? "Create account" : "Sign in"}
                  <ArrowRight size={17} />
                </>
              )}
            </button>
          </form>
          <div className="divider">or</div>
          <button
            className="oauth"
            type="button"
            onClick={handleGoogleSignIn}
            disabled={busy || !googleEnabled}
          >
            {googleLoading ? (
              <Loader2 size={17} className="animate-spin" />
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
            )}{" "}
            Continue with Google {!googleEnabled && <small>Coming soon</small>}
          </button>
          <Link className="guest" href={safeNext}>
            Continue as guest <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
