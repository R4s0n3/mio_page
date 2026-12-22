"use client";
import Link from "next/link";
import Image from "next/image";

import FallbackImage from "./fallback-image";
import HoloFoil from "./holo-foil";
import { api } from "@/trpc/react";
import LoadingSpinner from "./loading-spinner";

export default function CreatorSection() {
  const { data: creators, isLoading } = api.contact.getCreators.useQuery();

  const madeCreators = creators?.map((c) => ({
    sig: c.user.sig,
    name: c.user.name,
    title: c.user.title,
    email: c.email,
    youtube: c.youtube,
    instagram: c.instagram,
    twitter: c.twitter,
    twitch: c.twitch,
    tiktok: c.tiktok,
    reddit: c.reddit,
  }));
  function renderCreators(item: CreatorItemType, idx: number) {
    return <CreatorsItem key={idx} item={item} />;
  }
  if (isLoading) return <LoadingSpinner />;
  return (
    <div className="flex w-full flex-col gap-8 lg:flex-row">
      {madeCreators?.map(renderCreators)}
    </div>
  );
}

export type CreatorItemType = {
  sig: string | null;
  name: string | null;
  title: string | null;
  email: string | null;
  youtube: string | null;
  instagram: string | null;
  twitter: string | null;
  twitch: string | null;
  tiktok: string | null;
  reddit: string | null;
};

type CreatorsItemProps = {
  item: CreatorItemType;
};

function CreatorsItem(props: CreatorsItemProps) {
  const { item } = props;

  return (
    <HoloFoil className="group relative flex flex-1 flex-wrap gap-8 rounded-card border border-mio-border bg-mio-surface-1 p-8 font-subhead text-2xl text-mio-ink transition-colors duration-mio">
      <div className="flex flex-1 flex-col gap-8">
        <h2 className="font-headline text-6xl md:text-9xl">{item.name}</h2>
        <h5 className="text-mio-ink-muted">{item.title}</h5>
      </div>
      <div className="flex flex-1 justify-end">
        <div className="relative size-24 md:size-32">
          <FallbackImage
            alt={item.name ? `${item.name} portrait` : "Creator portrait"}
            fill
            sizes="24rem"
            className="object-contain"
            src={item.sig ?? "/SVG/logo.svg"}
          />
        </div>
      </div>
      <div className="flex basis-full gap-4">
        {Object.entries(item).map(([keyName, keyValue]) => {
          if (!keyValue) return null;
          if (keyName === "title" || keyName === "name" || keyName === "sig")
            return null;
          return (
            <Link
              key={keyName}
              href={keyName === "email" ? `mailto:${keyValue}` : keyValue}
              className="relative size-6 opacity-80 transition-opacity duration-mio hover:opacity-100"
              aria-label={`Link to ${keyName}`}
            >
              <Image
                fill
                src={`assets/social-media/${keyName}.svg`}
                alt={keyName}
              />
            </Link>
          );
        })}
      </div>
    </HoloFoil>
  );
}
