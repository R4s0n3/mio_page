import Link from "next/link";

import { validateSponsorCheckout } from "@/server/sponsor-checkout";
import { pageMetadata } from "@/utils/site-metadata";

export const metadata = pageMetadata({
  title: "Sponsor checkout",
  description: "Payment status for your Mio Mideal sponsor placement.",
  path: "/sponsors/success",
  index: false,
});

export const dynamic = "force-dynamic";

type SponsorSuccessPageProps = {
  searchParams: Promise<{ session_id?: string | string[] }>;
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-DE", {
    style: "currency",
    currency: "EUR",
  }).format(amount / 100);
}

export default async function SponsorSuccessPage({
  searchParams,
}: SponsorSuccessPageProps) {
  const params = await searchParams;
  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id;
  const result = sessionId
    ? await validateSponsorCheckout(sessionId)
    : {
        status: "invalid" as const,
        message: "No checkout session was provided.",
      };
  const successful = result.status === "active";

  return (
    <main className="flex min-h-screen items-center justify-center bg-mio-bg px-4 py-28 text-mio-ink">
      <section className="relative w-full max-w-2xl overflow-hidden rounded-card border border-mio-border bg-mio-surface-1 p-8 text-center sm:p-12">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-mio-accent" />
        <p className="mio-kicker mb-3">
          {successful ? "You own the spot" : "Sponsor checkout"}
        </p>
        <h1 className="font-headline text-5xl sm:text-6xl">
          {successful ? "LOOK AT YOU GO." : result.status.toUpperCase()}
        </h1>
        <p className="mx-auto mt-5 max-w-lg font-text text-mio-ink-muted">
          {result.message}
        </p>
        {result.slotName && (
          <div className="mx-auto mt-8 grid max-w-md grid-cols-2 gap-3 rounded-card border border-mio-border bg-mio-bg p-4 text-left text-sm">
            <span className="text-mio-ink-whisper">Placement</span>
            <span className="text-right font-subhead">{result.slotName}</span>
            <span className="text-mio-ink-whisper">Paid</span>
            <span className="text-right font-subhead tabular-nums">
              {result.amount ? formatPrice(result.amount) : "—"}
            </span>
          </div>
        )}
        {result.invoiceUrl && (
          <a
            className="mio-btn-secondary mt-5"
            href={result.invoiceUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Rechnung{result.invoiceNumber ? ` ${result.invoiceNumber}` : ""}{" "}
            öffnen
          </a>
        )}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link className="mio-btn-primary" href="/#sponsors">
            View sponsor wall
          </Link>
          <Link className="mio-btn-secondary" href="/">
            Back home
          </Link>
        </div>
      </section>
    </main>
  );
}
