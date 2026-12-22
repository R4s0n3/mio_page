"use client";

import type { CheckoutValidationResult } from "@/utils/checkout-validation";
import { cartUtils } from "@/utils/cart";
import Link from "next/link";
import { useEffect } from "react";

type SuccessViewProps = {
  validation: CheckoutValidationResult;
};

const copy = {
  paid: {
    icon: "✓",
    title: "Payment Verified",
    heading: "Thank you for your order!",
    body: "Stripe confirmed the payment and your order is now processing.",
  },
  pending: {
    icon: "...",
    title: "Payment Pending",
    heading: "We are still waiting for payment confirmation.",
    body: "Stripe has not marked this payment as paid yet. Please check again shortly.",
  },
  cancelled: {
    icon: "!",
    title: "Checkout Not Completed",
    heading: "This checkout session is no longer active.",
    body: "The session expired or was cancelled before payment completed.",
  },
  invalid: {
    icon: "!",
    title: "Payment Not Verified",
    heading: "We could not verify this payment.",
    body: "The payment reference did not match a valid paid order.",
  },
} satisfies Record<
  CheckoutValidationResult["status"],
  {
    icon: string;
    title: string;
    heading: string;
    body: string;
  }
>;

export default function SuccessView({ validation }: SuccessViewProps) {
  const content = copy[validation.status];

  useEffect(() => {
    if (validation.status === "paid") {
      cartUtils.clearCart();
      window.dispatchEvent(new Event("cartUpdated"));
    }
  }, [validation.status]);

  return (
    <main className="flex size-full min-h-screen items-center justify-center bg-mio-bg">
      <section className="container px-4 py-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-6 font-headline text-6xl text-mio-accent">
            {content.icon}
          </div>
          <p className="mio-kicker mb-3">03 / Shop</p>
          <h1 className="mb-4 font-headline text-4xl leading-none text-mio-ink lg:text-5xl">
            {content.title}
          </h1>
          <div className="mio-hairline mb-6" />

          <div className="mb-8 rounded-card border border-mio-border bg-mio-surface-1 p-6">
            <h2 className="mb-4 font-subhead text-2xl text-mio-ink">
              {content.heading}
            </h2>
            <p className="mb-4 text-mio-ink-muted">{content.body}</p>
            <p className="mb-4 text-sm text-mio-ink-whisper">
              {validation.message}
            </p>
            {validation.paymentReference && (
              <p className="text-sm text-mio-ink-whisper">
                Payment reference: {validation.paymentReference.slice(0, 8)}...
              </p>
            )}
            {validation.status === "paid" && validation.invoiceUrl && (
              <a
                className="mio-btn-secondary mt-5"
                href={validation.invoiceUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                Rechnung
                {validation.invoiceNumber
                  ? ` ${validation.invoiceNumber}`
                  : ""}{" "}
                öffnen
              </a>
            )}
          </div>

          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <Link href="/#merch" className="mio-btn-primary">
              Continue Shopping
            </Link>
            <Link href="/" className="mio-btn-secondary">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
