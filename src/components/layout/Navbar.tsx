"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import Container from "./Container";
import AuthStatusControl from "./AuthStatusControl";
import { ArrowRight } from "lucide-react";

const links = [
  { href: "/", label: "Home" },
  { href: "/workspace", label: "Workspace" },
  { href: "/idea/new", label: "New Idea" },
];

/**
 * Clean institutional corporate header (Linear / Notion / Stripe style).
 */
export default function Navbar({ motion }: { motion?: React.ReactNode }) {
  const account = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <Container className="flex h-16 items-center justify-between">
        <Link
          href="/"
          className="group flex items-center gap-2.5 shrink-0 transition-opacity hover:opacity-90"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs group-hover:bg-slate-800 transition-colors">
            <svg
              width="34"
              height="34"
              viewBox="0 0 34 34"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M1 26 13 5h8L9 26zm11 0L24 5h8L20 26zm11 0 5-9 5 9z" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-display text-[15px] font-bold tracking-tight text-slate-900">
              Founder Companion
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 -mt-0.5">
              Market Intelligence
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <nav className="flex items-center gap-1 sm:gap-1.5 mr-1 sm:mr-3">
            {links.map((link) => (
              <Link
                key={link.href}
                aria-current={account === link.href ? "page" : undefined}
                href={link.href}
                className="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {motion}
          {account === "/login" || account === "/signup" ? (
            <Link
              className="text-xs font-semibold mx-2"
              href={account === "/login" ? "/signup" : "/login"}
            >
              {account === "/login" ? "Sign up" : "Sign in"}
            </Link>
          ) : (
            <AuthStatusControl />
          )}

          <Link
            href="/idea/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-slate-800 transition-all"
          >
            <span>Start Analysis</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </Container>
    </header>
  );
}
