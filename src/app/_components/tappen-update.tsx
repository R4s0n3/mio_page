import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/solid";
import Image from "next/image";
import Link from "next/link";

import { tappenCopy, tappenLinks } from "@/content/tappen-update";
import TechGrid from "./tech-grid";
import HoloFoil from "./holo-foil";

const solidLink =
  "inline-flex w-full items-center justify-center gap-3 rounded-full px-6 py-3 text-center font-subhead text-sm uppercase tracking-wide transition-colors duration-mio focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mio-accent sm:w-auto";

export default function TappenUpdate() {
  return (
    <section
      id="tappen"
      aria-labelledby="tappen-update-heading"
      className="container relative scroll-mt-24 overflow-hidden px-4 py-8"
    >
      <TechGrid />
      <HoloFoil className="relative overflow-hidden rounded-card border border-mio-border bg-mio-surface-1 p-5 sm:p-8 lg:p-10">
        <div className="relative grid items-center gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
          <TappenCardFan />
          <div className="flex min-w-0 flex-col gap-5">
            <span className="holo-badge w-fit rounded-full border border-[color-mix(in_srgb,var(--mio-accent)_50%,transparent)] px-3 py-1 font-text text-[11px] uppercase tracking-[0.18em] text-mio-accent-ink">
              {tappenCopy.badge}
            </span>
            <h2
              id="tappen-update-heading"
              className="font-headline text-4xl uppercase leading-none text-mio-ink sm:text-6xl"
            >
              {tappenCopy.title}
            </h2>
            <p className="font-text text-base leading-7 text-mio-ink-muted sm:text-lg">
              {tappenCopy.body}
            </p>
            <TappenActionLinks variant="solid" />
          </div>
        </div>
      </HoloFoil>
    </section>
  );
}

function TappenCardFan() {
  return (
    <div className="mx-auto h-64 w-60 sm:h-72">
      <div className="relative h-full w-full">
        <div
          aria-hidden
          className="absolute right-2 top-8 h-52 w-36 rotate-6 rounded-card border border-mio-border bg-mio-surface-2 sm:h-60 sm:w-40"
        >
          <div className="absolute inset-2.5 rounded-[4px] border border-mio-border" />
        </div>
        <div className="absolute left-1 top-3 flex h-52 w-36 -rotate-6 items-center justify-center rounded-card border border-mio-border-strong bg-mio-bg sm:h-60 sm:w-40">
          <div
            aria-hidden
            className="absolute inset-2.5 rounded-[4px] border border-mio-border"
          />
          <Image
            src="/assets/apps/tappen.svg"
            alt="Tappen"
            width={96}
            height={148}
            className="relative z-10 h-28 w-auto sm:h-32"
          />
        </div>
      </div>
    </div>
  );
}

export function TappenActionLinks({ variant }: { variant: "solid" | "text" }) {
  const playClass =
    variant === "solid"
      ? `${solidLink} bg-mio-ink text-mio-bg hover:bg-mio-accent hover:text-mio-on-accent`
      : "inline-flex w-fit items-center gap-2 font-subhead text-lg uppercase tracking-wide text-mio-ink underline decoration-mio-border underline-offset-4 transition-colors duration-mio hover:text-mio-accent";
  const infoClass =
    variant === "solid"
      ? `${solidLink} border border-mio-border-strong text-mio-ink hover:border-mio-accent hover:text-mio-accent-ink`
      : "inline-flex w-fit items-center gap-2 font-subhead text-lg uppercase tracking-wide text-mio-ink underline decoration-mio-border underline-offset-4 transition-colors duration-mio hover:text-mio-accent";

  return (
    <div
      className={
        variant === "solid"
          ? "flex flex-col gap-3 sm:flex-row sm:flex-wrap"
          : "mt-2 flex flex-col gap-3"
      }
    >
      <Link
        className={playClass}
        href={tappenLinks.play}
        target="_blank"
        rel="noreferrer"
      >
        {tappenCopy.play}
        <ArrowTopRightOnSquareIcon className="size-5 shrink-0" />
      </Link>
      <Link
        className={infoClass}
        href={tappenLinks.info}
        target="_blank"
        rel="noreferrer"
      >
        {tappenCopy.info}
        <ArrowTopRightOnSquareIcon className="size-5 shrink-0" />
      </Link>
    </div>
  );
}
