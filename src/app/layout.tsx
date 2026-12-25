import type { Metadata } from "next";

import Footer from "@/components/layout/Footer";
import "./globals.css";
import "./validator.css";
import MotionShell from "@/components/layout/MotionShell";

export const metadata: Metadata = {
  title: "Founder Companion",
  description:
    "Turn a startup idea or vision into a well-researched concept through structured interviews and evidence-based analysis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`antialiased flex min-h-screen flex-col`}>
        <MotionShell>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-foreground focus:shadow-lg"
          >
            Skip to main content
          </a>

          <main
            id="main-content"
            className="flex-1 min-h-[calc(100dvh-3.5rem)]"
          >
            {children}
          </main>
          <Footer />
        </MotionShell>
      </body>
    </html>
  );
}
