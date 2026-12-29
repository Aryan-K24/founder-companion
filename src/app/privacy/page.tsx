import Container from "@/components/layout/Container";
import PageHeader from "@/components/layout/PageHeader";

export default function PrivacyPage() {
  return (
    <Container className="py-12 max-w-3xl">
      <PageHeader
        eyebrow="Legal & Trust"
        title="Privacy Policy"
        description="How we handle your account information and startup ideas."
      />

      <div className="mt-8 space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 text-sm leading-relaxed text-zinc-700 shadow-xs">
        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-zinc-950">
            1. Information We Collect
          </h2>
          <p>
            When you create an account or sign in with Google, we store only your
            name, email address, and authentication identifier via Supabase Auth
            to keep your startup workspace synced across devices. If you browse as
            a guest, your ideas stay strictly in your own browser&apos;s local
            storage.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-zinc-950">
            2. How Your Startup Ideas Are Used
          </h2>
          <p>
            Concept descriptions submitted for analysis are sent securely to
            search and AI inference providers solely to generate your market
            intelligence report. Private workspace entries remain visible only to
            your account unless you explicitly enable public link sharing.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-bold text-zinc-950">
            3. Data Deletion &amp; Contact
          </h2>
          <p>
            You can delete any saved startup concept directly from your
            Workspace at any time. For account deletion or privacy questions,
            contact{" "}
            <a
              href="mailto:kulkarni.aryan247@gmail.com"
              className="font-semibold underline"
            >
              kulkarni.aryan247@gmail.com
            </a>
            .
          </p>
        </section>
      </div>
    </Container>
  );
}
