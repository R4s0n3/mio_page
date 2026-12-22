"use client";
import React from "react";
import type { EmblaOptionsType } from "embla-carousel";
import { DotButton, useDotButton } from "./carousel-dot-button";
import {
  PrevButton,
  NextButton,
  usePrevNextButtons,
} from "./carousel-arrow-button";
import Link from "next/link";

import FallbackImage from "../fallback-image";

import useEmblaCarousel from "embla-carousel-react";
import { priceToDisplay } from "@/server/util/functions";
import "@/styles/carousel/style.css";

export type ProductItemType = {
  type: string;
  description: string | null;
  id: string;
  name: string;
  image: string | null;
  price: number | null;
};

type PropType = {
  slides: ProductItemType[];
  options?: EmblaOptionsType;
};

const EmblaCarousel: React.FC<PropType> = (props) => {
  const { slides, options } = props;
  const [emblaRef, emblaApi] = useEmblaCarousel(options);

  const { selectedIndex, scrollSnaps, onDotButtonClick } =
    useDotButton(emblaApi);

  const {
    prevBtnDisabled,
    nextBtnDisabled,
    onPrevButtonClick,
    onNextButtonClick,
  } = usePrevNextButtons(emblaApi);

  return (
    <section className="embla">
      <div className="embla__viewport" ref={emblaRef}>
        <div className="embla__container">
          {slides.map((slide) => (
            <div
              className="embla__slide holo-foil group relative aspect-video min-w-0 flex-shrink-0 flex-grow-0 basis-full transform-gpu cursor-pointer overflow-hidden rounded-card border border-mio-border bg-mio-surface-1 text-mio-ink transition-colors duration-mio lg:basis-3/4"
              key={slide.id}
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
              <div className="absolute z-20 size-full overflow-hidden">
                <FallbackImage
                  fill
                  quality={100}
                  sizes="100vw"
                  className="object-cover"
                  src={slide.image}
                  alt={slide.name}
                />
              </div>
              <div className="relative z-30 flex h-full flex-col justify-between p-5 sm:p-8">
                <h2 className="w-fit rounded-card bg-mio-bg px-3 py-1 font-headline text-4xl text-mio-ink transition-colors duration-mio group-hover:text-mio-accent-ink sm:text-5xl lg:text-7xl">
                  {slide.type}
                </h2>
                <div className="flex flex-col gap-3 rounded-card border border-mio-border bg-mio-bg p-4">
                  <div className="hidden flex-col gap-2 lg:flex">
                    <h5 className="font-subhead text-xl text-mio-ink lg:text-3xl">
                      {slide.name}
                    </h5>
                    <p className="w-full max-w-sm font-text text-sm text-mio-ink-muted lg:text-base">
                      {slide.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <h5 className="font-subhead text-2xl tabular-nums text-mio-ink sm:text-3xl">
                      {priceToDisplay(slide.price ?? 0).toFixed(2)}€
                    </h5>
                    <Link
                      className="font-subhead text-2xl text-mio-ink transition-colors duration-mio group-hover:text-mio-accent sm:text-3xl"
                      href={`product/${slide.id}`}
                    >
                      Buy now
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex justify-between">
        <div className="flex gap-2">
          <PrevButton onClick={onPrevButtonClick} disabled={prevBtnDisabled} />
          <NextButton onClick={onNextButtonClick} disabled={nextBtnDisabled} />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {scrollSnaps.map((_, index) => (
            <DotButton
              key={index}
              aria-label={`Go to merch slide ${index + 1}`}
              onClick={() => onDotButtonClick(index)}
              className={"embla__dot".concat(
                index === selectedIndex ? "embla__dot--selected" : "",
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default EmblaCarousel;
