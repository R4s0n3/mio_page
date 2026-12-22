import Link from "next/link";

import { getOrderStatusFromToken } from "@/server/order-status-access";
import { pageMetadata } from "@/utils/site-metadata";

export const metadata = pageMetadata({
  title: "Order status",
  description: "Check the status of a Mio Mideal order.",
  path: "/order-status",
  index: false,
});

export const dynamic = "force-dynamic";

type OrderStatusPageProps = {
  searchParams: Promise<{
    token?: string | string[];
  }>;
};

function getToken(token: string | string[] | undefined) {
  if (Array.isArray(token)) return token[0];
  return token;
}

function formatMoney(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EUR",
  }).format(amount / 100);
}

export default async function OrderStatusPage({
  searchParams,
}: OrderStatusPageProps) {
  const params = await searchParams;
  const token = getToken(params.token);
  const order = token ? await getOrderStatusFromToken(token) : null;

  if (!order) {
    return (
      <main className="flex size-full min-h-screen items-center justify-center bg-mio-bg px-4">
        <section className="max-w-xl rounded-card border border-mio-border bg-mio-surface-1 p-8 text-center">
          <p className="mio-kicker mb-3">03 / Shop</p>
          <h1 className="mb-4 font-headline text-4xl leading-none text-mio-ink">
            Order link invalid
          </h1>
          <div className="mio-hairline mb-6" />
          <p className="mb-6 text-mio-ink-muted">
            This order status link is missing, expired, or could not be
            verified.
          </p>
          <Link href="/#merch" className="mio-btn-primary">
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  const total = order.items.reduce(
    (sum, item) => sum + item.product.price * item.qty,
    0,
  );

  return (
    <main className="flex size-full min-h-screen items-center justify-center bg-mio-bg px-4 py-16">
      <section className="w-full max-w-3xl rounded-card border border-mio-border bg-mio-surface-1 p-6">
        <div className="mb-8">
          <p className="mio-kicker mb-3">03 / Shop</p>
          <h1 className="mb-3 font-headline text-4xl leading-none text-mio-ink">
            Order Status
          </h1>
          <div className="mio-hairline mb-3" />
          <p className="text-sm tabular-nums text-mio-ink-whisper">
            Order {order.id.slice(0, 8)}
          </p>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-text text-xs uppercase tracking-wide text-mio-ink-whisper">
              Status
            </p>
            <p className="font-subhead text-2xl text-mio-ink">{order.status}</p>
          </div>
          <div>
            <p className="font-text text-xs uppercase tracking-wide text-mio-ink-whisper">
              Updated
            </p>
            <p className="text-mio-ink-muted">
              {order.updatedAt.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="mb-4 font-subhead text-xl text-mio-ink">Items</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-4 border-b border-mio-border pb-3"
              >
                <div>
                  <p className="font-subhead text-mio-ink">
                    {item.product.name}
                  </p>
                  <p className="text-sm tabular-nums text-mio-ink-muted">
                    Qty {item.qty}
                    {item.size ? ` - Size ${item.size}` : ""}
                  </p>
                </div>
                <p className="text-right font-subhead tabular-nums text-mio-ink">
                  {formatMoney(item.product.price * item.qty)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-mio-border pt-4">
          <span className="font-subhead text-mio-ink">Total</span>
          <span className="font-subhead text-xl tabular-nums text-mio-ink">
            {formatMoney(total)}
          </span>
        </div>
        {order.invoiceUrl && (
          <a
            className="mio-btn-secondary mt-6"
            href={order.invoiceUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            Rechnung{order.invoiceNumber ? ` ${order.invoiceNumber}` : ""}{" "}
            öffnen
          </a>
        )}
      </section>
    </main>
  );
}
