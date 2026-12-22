"use client";

import { ArrowTopRightOnSquareIcon, PlusIcon } from "@heroicons/react/24/solid";
import { useEffect, useState } from "react";

import { api, type RouterOutputs } from "@/trpc/react";
import {
  fixedSlotBookedLabel,
  fixedSlotOfferLabel,
  formatSponsorPrice,
} from "@/utils/sponsor";
import SponsorCheckoutDialog from "./sponsor-checkout-dialog";

export const sponsorPlacements = [
  "HERO_BILLBOARD",
  "PROJECTS_CORNER",
  "PROJECTS_STRIP",
  "ABOUT_SIDECAR",
  "MERCH_BANNER",
  "FOOTER_STAMP",
] as const;

export type SponsorPlacement = (typeof sponsorPlacements)[number];
type SponsorSlot = RouterOutputs["sponsor"]["getSlots"][number];
type SponsorVariant =
  | "billboard"
  | "corner"
  | "strip"
  | "sidecar"
  | "banner"
  | "stamp";

type SponsorSpotProps = {
  placement: SponsorPlacement;
  variant: SponsorVariant;
};

const variantStyles: Record<SponsorVariant, { shell: string; logo: string }> = {
  billboard: {
    shell: "mx-auto h-44 w-full max-w-4xl rounded-card sm:h-48",
    logo: "max-h-28 max-w-[72%] sm:max-h-32",
  },
  corner: {
    shell: "h-40 w-full rounded-card sm:h-44",
    logo: "max-h-24 max-w-[72%]",
  },
  strip: {
    shell: "mx-auto h-24 w-full max-w-5xl rounded-card sm:h-28",
    logo: "max-h-14 max-w-[62%] sm:max-h-16",
  },
  sidecar: {
    shell: "h-44 w-full rounded-card sm:h-48",
    logo: "max-h-28 max-w-[74%]",
  },
  banner: {
    shell: "mx-auto h-28 w-full max-w-4xl rounded-card sm:h-32",
    logo: "max-h-20 max-w-[68%] sm:max-h-24",
  },
  stamp: {
    shell: "h-32 w-full rounded-card sm:h-36",
    logo: "max-h-20 max-w-[68%]",
  },
};

function nextBidAmount(slot: SponsorSlot) {
  return slot.currentBid
    ? slot.currentBid.amount + slot.minIncrement
    : slot.basePrice;
}

const pricePillClass =
  "absolute bottom-2 right-2 z-20 max-w-[calc(100%-1rem)] rounded-full border border-mio-border bg-mio-bg px-2.5 py-1.5 text-right font-text text-[9px] uppercase tracking-wide tabular-nums text-mio-ink-whisper opacity-80 transition-colors duration-mio hover:border-[color-mix(in_srgb,var(--mio-accent)_45%,transparent)] hover:text-mio-ink focus:opacity-100 sm:opacity-50 sm:group-hover:opacity-100";

export default function SponsorSpot({ placement, variant }: SponsorSpotProps) {
  const { data: slots, isLoading } = api.sponsor.getSlots.useQuery();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);
  const slot = slots?.find((candidate) => candidate.placement === placement);
  const logoUrl = slot?.currentBid?.logoUrl ?? "";
  const styles = variantStyles[variant];

  useEffect(() => {
    setLogoFailed(false);
  }, [logoUrl]);

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className={`animate-pulse border border-mio-border bg-mio-surface-1 ${styles.shell}`}
      />
    );
  }
  if (!slot) return null;

  const isFixed = slot.pricingMode === "FIXED";
  const fixedBooked = isFixed && Boolean(slot.currentBid?.expiresAt);
  const nextAmount = nextBidAmount(slot);

  return (
    <>
      <article
        className={`holo-foil group relative overflow-hidden border bg-mio-surface-1 transition-colors duration-mio ${slot.currentBid ? "border-mio-border" : "border-dashed border-mio-border-strong"} ${styles.shell}`}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty(
            "--holo-x",
            `${((event.clientX - rect.left) / rect.width) * 100}%`,
          );
          event.currentTarget.style.setProperty(
            "--holo-y",
            `${((event.clientY - rect.top) / rect.height) * 100}%`,
          );
        }}
      >
        <div className="absolute left-3 top-2.5 z-10 flex items-center gap-1.5">
          <span className="size-1 rounded-full bg-mio-ink-whisper" />
          <span className="font-text text-[8px] uppercase tracking-[0.2em] text-mio-ink-whisper">
            Ad
          </span>
        </div>

        {slot.currentBid ? (
          <a
            aria-label={`Visit ${slot.currentBid.advertiserName}`}
            className="absolute inset-0 flex items-center justify-center px-8 py-7"
            href={slot.currentBid.websiteUrl}
            rel="noopener noreferrer sponsored"
            target="_blank"
          >
            {/* The upload endpoint restricts this source to validated PNG/GIF/SVG logos. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={`${slot.currentBid.advertiserName} logo`}
              className={`object-contain transition-transform duration-mio group-hover:scale-[1.02] ${styles.logo}`}
              src={logoFailed ? "/SVG/logo.svg" : slot.currentBid.logoUrl}
              onError={() => setLogoFailed(true)}
            />
            <ArrowTopRightOnSquareIcon className="absolute right-3 top-3 size-3.5 text-mio-ink-whisper opacity-0 transition-opacity duration-mio group-hover:opacity-100" />
          </a>
        ) : (
          <button
            aria-label={
              isFixed
                ? `Book ${slot.name} sponsor placement`
                : `Claim ${slot.name} sponsor placement`
            }
            className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-mio-ink-whisper transition-colors duration-mio hover:text-mio-ink-muted"
            onClick={() => setCheckoutOpen(true)}
            type="button"
          >
            <PlusIcon className="size-5" />
            <span className="font-text text-[9px] uppercase tracking-[0.16em]">
              Your logo
            </span>
          </button>
        )}

        {fixedBooked && slot.currentBid?.expiresAt ? (
          <span className={pricePillClass}>
            {fixedSlotBookedLabel(slot.currentBid.expiresAt)}
          </span>
        ) : (
          <button
            className={pricePillClass}
            onClick={() => setCheckoutOpen(true)}
            type="button"
          >
            {isFixed
              ? fixedSlotOfferLabel(slot.basePrice, slot.durationDays)
              : `${slot.currentBid ? "Outbid" : "Claim"} ${formatSponsorPrice(nextAmount)}`}
          </button>
        )}
      </article>

      {checkoutOpen && !fixedBooked && (
        <SponsorCheckoutDialog
          initialAmount={isFixed ? slot.basePrice : nextAmount}
          onClose={() => setCheckoutOpen(false)}
          slot={slot}
        />
      )}
    </>
  );
}
