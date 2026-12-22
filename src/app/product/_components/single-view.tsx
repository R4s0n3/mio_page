"use client";

import { api } from "@/trpc/react";
import LoadingSpinner from "@/app/_components/loading-spinner";
import { useState } from "react";
import { cartUtils } from "@/utils/cart";
import { productGallery, productGalleryExtras } from "@/utils/product-gallery";
import ProductImages from "./product-images";

export default function SingleView({ pid }: { pid?: string }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL"];
  const fetchedView = api.product.getView.useQuery(
    { id: pid ?? "" },
    {
      enabled: !!pid,
    },
  );
  const product = fetchedView?.data;

  const handleAddToCart = () => {
    if (!product) return;

    const size = selectedSize.trim() === "" ? undefined : selectedSize;

    if (!size && product.type.shippable && product.type.name === "T-SHIRT") {
      alert("Please select a size for this product");
      return;
    }

    setIsAddingToCart(true);

    try {
      const extras = productGalleryExtras(product.image, product.images);
      cartUtils.addToCart(
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image ?? undefined,
          ...(extras.length > 0 ? { images: extras } : {}),
          typeName: product.type.name,
        },
        quantity,
        size,
      );

      window.dispatchEvent(new Event("cartUpdated"));

      setIsAddingToCart(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      setIsAddingToCart(false);
      console.error("Failed to add to cart:", error);
    }
  };

  if (!product || fetchedView?.isPending) return <LoadingSpinner />;

  const { name, description, detailImages, price, type } = product;

  const images = productGallery(
    product.image,
    product.images,
    detailImages.map((detailImage) => detailImage.imageUrl),
  );

  const hasSizes = type.name === "T-SHIRT";

  return (
    <section className="container mx-auto size-full min-w-0 max-w-full px-4 py-8">
      <div className="mx-auto grid w-full min-w-0 max-w-6xl gap-8 lg:grid-cols-2">
        <ProductImages name={name} images={images} />
        <div className="flex flex-col gap-6">
          <p className="mio-kicker">03 / Shop</p>
          <h1 className="font-headline text-4xl leading-none text-mio-ink lg:text-6xl">
            {name}
          </h1>
          <div className="mio-hairline" />

          {type && (
            <div className="inline-flex items-center gap-2">
              <span className="rounded-full border border-mio-border px-3 py-1 font-text text-xs uppercase tracking-wide text-mio-ink-muted">
                {type.name}
              </span>
            </div>
          )}

          <div className="flex items-baseline gap-2">
            <div className="font-subhead text-4xl tabular-nums text-mio-ink">
              €{(price / 100).toFixed(2)}
            </div>
            <div className="text-sm text-mio-ink-whisper">EUR</div>
          </div>
          {description && (
            <div className="max-w-none">
              <h3 className="font-subhead text-mio-ink">Description</h3>
              <p className="whitespace-pre-wrap leading-relaxed text-mio-ink-muted">
                {description}
              </p>
            </div>
          )}

          {hasSizes && type.shippable && (
            <div className="space-y-3">
              <span className="font-subhead text-mio-ink">Size:</span>
              <div className="flex flex-wrap gap-2">
                {sizeOptions.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`rounded-md border px-4 py-2 font-subhead transition-colors duration-mio ${
                      selectedSize === size
                        ? "border-mio-accent bg-mio-accent text-mio-on-accent"
                        : "border-mio-border bg-mio-surface-1 text-mio-ink hover:border-mio-accent"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4">
            <span className="font-subhead text-mio-ink">Quantity:</span>
            <div className="flex items-center rounded-md border border-mio-border bg-mio-surface-1">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-3 py-2 text-mio-ink transition-colors duration-mio hover:bg-mio-surface-2 disabled:opacity-50"
                disabled={quantity <= 1}
              >
                -
              </button>
              <span className="min-w-[3rem] px-4 py-2 text-center font-subhead tabular-nums text-mio-ink">
                {quantity}
              </span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-3 py-2 text-mio-ink transition-colors duration-mio hover:bg-mio-surface-2"
              >
                +
              </button>
            </div>
          </div>

          {showSuccess && (
            <div className="rounded-md border border-mio-accent px-3 py-3 text-center">
              <span className="font-subhead text-mio-accent-ink">
                Added to cart successfully.
              </span>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={handleAddToCart}
              disabled={isAddingToCart}
              className="mio-btn-primary flex-1 py-4 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAddingToCart ? (
                <span className="flex items-center justify-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-mio-bg border-t-transparent"></div>
                  adding...
                </span>
              ) : (
                "Add to Cart"
              )}
            </button>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <div className="flex items-center gap-2 text-xs text-mio-ink-whisper">
              <span className="text-mio-accent">✓</span>
              <span>Secure Payment</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
