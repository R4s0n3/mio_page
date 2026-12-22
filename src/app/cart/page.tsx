"use client";

import LoadingSpinner from "@/app/_components/loading-spinner";
import SectionHeading from "@/app/_components/section-heading";
import { cartUtils, type CartItem } from "@/utils/cart";
import {
  checkoutErrorResponseSchema,
  checkoutResponseSchema,
} from "@/utils/cart-schema";
import Link from "next/link";

import FallbackImage from "@/app/_components/fallback-image";
import {
  ProductGalleryThumbs,
  useProductGallery,
} from "@/app/_components/product-gallery";
import { productGallery } from "@/utils/product-gallery";
import { useState, useEffect } from "react";

export default function CartPage() {
  const [cart, setCart] = useState<{ items: CartItem[] }>({ items: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCart(cartUtils.getCart());
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  const handleRemoveItem = (itemId: string) => {
    cartUtils.removeFromCart(itemId);
    setCart(cartUtils.getCart());
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    cartUtils.updateQuantity(itemId, quantity);
    setCart(cartUtils.getCart());
    window.dispatchEvent(new Event("cartUpdated"));
  };

  const handleCheckout = async () => {
    if (!cart.items.length || !termsAccepted) return;

    setIsCheckingOut(true);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          cartItems: cart.items,
          termsAccepted,
        }),
      });

      const payload: unknown = await response.json();

      if (!response.ok) {
        const parsedError = checkoutErrorResponseSchema.safeParse(payload);
        throw new Error(
          parsedError.success
            ? parsedError.data.error
            : "Failed to start checkout",
        );
      }

      const parsedPayload = checkoutResponseSchema.safeParse(payload);
      if (!parsedPayload.success) {
        throw new Error("Invalid checkout response");
      }

      window.location.assign(parsedPayload.data.checkoutUrl);
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Failed to start checkout. Please try again.");
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  if (cart.items.length === 0) {
    return (
      <main className="mio-page justify-center">
        <section className="container size-full px-4 py-8">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-8 text-left">
              <SectionHeading as="h1" index="03" kicker="Shop" title="CART" />
            </div>
            <div className="holo-foil rounded-card border border-mio-border bg-mio-surface-1 p-12">
              <h2 className="mb-4 font-subhead text-2xl text-mio-ink">
                Your cart is empty
              </h2>
              <p className="mb-8 text-mio-ink-muted">
                Looks like you haven&apos;t added anything to your cart yet.
              </p>
              <Link href="/#merch" className="mio-btn-primary">
                Continue Shopping
              </Link>
            </div>
          </div>
        </section>
      </main>
    );
  }

  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <main className="mio-page justify-center gap-2">
      <section className="container flex size-full flex-col items-center justify-center gap-2 px-4 py-8">
        <div className="mx-auto w-full max-w-4xl">
          <div className="mb-8">
            <SectionHeading as="h1" index="03" kicker="Shop" title="CART" />
            <p className="mt-3 font-text text-sm tabular-nums text-mio-ink-muted">
              {totalItems} {totalItems === 1 ? "item" : "items"}
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-4 lg:col-span-2">
              {cart.items.map((item) => (
                <div
                  key={item.id}
                  className="holo-foil rounded-card border border-mio-border bg-mio-surface-1 p-4 transition-colors duration-mio"
                >
                  <div className="flex gap-4">
                    <CartItemImage item={item} />

                    <div className="flex-1">
                      <h3 className="font-subhead text-mio-ink">{item.name}</h3>
                      <p className="text-sm text-mio-ink-whisper">
                        {item.typeName}
                        {item.size && ` • Size: ${item.size}`}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-subhead tabular-nums text-mio-ink">
                          €{(item.price / 100).toFixed(2)}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity - 1)
                            }
                            className="rounded-md border border-mio-border bg-mio-bg px-2 py-1 text-mio-ink transition-colors duration-mio hover:border-mio-accent disabled:opacity-50"
                            disabled={item.quantity <= 1}
                          >
                            -
                          </button>
                          <span className="min-w-[2rem] text-center tabular-nums text-mio-ink-muted">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              handleUpdateQuantity(item.id, item.quantity + 1)
                            }
                            className="rounded-md border border-mio-border bg-mio-bg px-2 py-1 text-mio-ink transition-colors duration-mio hover:border-mio-accent"
                          >
                            +
                          </button>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            className="ml-2 text-mio-ink-muted transition-colors duration-mio hover:text-mio-ink"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="font-subhead tabular-nums text-mio-ink">
                        €{((item.price * item.quantity) / 100).toFixed(2)}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="lg:col-span-1">
              <div className="holo-foil rounded-card border border-mio-border bg-mio-surface-1 p-6 transition-colors duration-mio">
                <h2 className="mb-4 font-subhead text-mio-ink">
                  Order Summary
                </h2>

                <div className="mb-4 space-y-2">
                  <div className="flex justify-between text-mio-ink-muted">
                    <span>Subtotal</span>
                    <span className="tabular-nums">
                      €{(totalPrice / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-mio-ink-muted">
                    <span>Versand</span>
                    <span>Kostenlos</span>
                  </div>
                  <div className="border-t border-mio-border pt-2">
                    <div className="flex justify-between font-subhead text-mio-ink">
                      <span>Total</span>
                      <span className="tabular-nums">
                        €{(totalPrice / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <label className="mb-4 flex items-start gap-3 text-xs leading-relaxed text-mio-ink-muted">
                  <input
                    checked={termsAccepted}
                    className="mt-0.5 size-4 shrink-0 accent-mio-accent"
                    onChange={(event) => setTermsAccepted(event.target.checked)}
                    required
                    type="checkbox"
                  />
                  <span>
                    Ich akzeptiere die{" "}
                    <Link
                      className="text-mio-accent-ink underline underline-offset-2"
                      href="/terms-and-conditions"
                      target="_blank"
                    >
                      AGB
                    </Link>{" "}
                    und habe die{" "}
                    <Link
                      className="text-mio-accent-ink underline underline-offset-2"
                      href="/privacy-policy"
                      target="_blank"
                    >
                      Datenschutzerklärung
                    </Link>{" "}
                    sowie die{" "}
                    <Link
                      className="text-mio-accent-ink underline underline-offset-2"
                      href="/right-of-withdrawal"
                      target="_blank"
                    >
                      Widerrufsbelehrung
                    </Link>{" "}
                    zur Kenntnis genommen.
                  </span>
                </label>

                <button
                  onClick={handleCheckout}
                  disabled={isCheckingOut || !termsAccepted}
                  className="mio-btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isCheckingOut ? (
                    <span className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-mio-bg border-t-transparent"></div>
                      Processing...
                    </span>
                  ) : (
                    "Weiter zum sicheren Checkout"
                  )}
                </button>
                <p className="mt-2 text-center text-[11px] leading-relaxed text-mio-ink-whisper">
                  Die verbindliche, zahlungspflichtige Bestellung schließen Sie
                  im nächsten Schritt bei Stripe ab.
                </p>

                <Link href="/#merch" className="mio-btn-secondary mt-3 w-full">
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

function CartItemImage({ item }: { item: CartItem }) {
  if (!item.images?.length) {
    return (
      <div className="relative aspect-square w-20 overflow-hidden rounded-card border border-mio-border bg-mio-surface-2">
        {item.image ? (
          <FallbackImage
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-mio-ink-whisper">
            —
          </div>
        )}
      </div>
    );
  }

  return (
    <CartItemGallery
      images={productGallery(item.image, item.images)}
      name={item.name}
    />
  );
}

function CartItemGallery({ name, images }: { name: string; images: string[] }) {
  const { image, index, count, select, onKeyDown, swipeHandlers } =
    useProductGallery(images);

  if (count < 2 || !image) {
    return (
      <div className="relative aspect-square w-20 overflow-hidden rounded-card border border-mio-border bg-mio-surface-2">
        <FallbackImage
          src={image}
          alt={name}
          fill
          className="object-cover"
          sizes="80px"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className="flex w-20 flex-col gap-1">
      <div
        aria-label={`${name} photos`}
        aria-roledescription="carousel"
        className="relative aspect-square w-20 overflow-hidden rounded-card border border-mio-border bg-mio-surface-2"
        onKeyDown={onKeyDown}
        role="group"
        tabIndex={0}
        {...swipeHandlers}
      >
        <FallbackImage
          src={image}
          alt={`${name}, photo ${index + 1} of ${count}`}
          fill
          className="object-cover"
          sizes="80px"
          loading="lazy"
        />
      </div>
      <ProductGalleryThumbs
        className="flex gap-1 overflow-x-auto"
        images={images}
        index={index}
        name={name}
        onSelect={select}
        thumbClassName="relative size-8 shrink-0 overflow-hidden rounded border bg-mio-surface-2"
      />
    </div>
  );
}
