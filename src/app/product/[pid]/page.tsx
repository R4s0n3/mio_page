import type { Metadata } from "next";

import { db } from "@/server/db";
import { HydrateClient } from "@/trpc/server";
import { pageMetadata } from "@/utils/site-metadata";
import AsciiAccent from "@/app/_components/ascii-accent";
import SingleView from "../_components/single-view";

function summarize(text: string) {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= 160) return normalized;
  return `${normalized.slice(0, 159).trimEnd()}…`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ pid: string }>;
}): Promise<Metadata> {
  const { pid } = await params;
  const fallback = pageMetadata({
    title: "Product",
    description: "Shop merch from Mio Mideal.",
    path: `/product/${pid}`,
  });

  try {
    const product = await db.product.findFirst({
      where: { id: pid, deletedAt: null },
      select: { name: true, description: true },
    });

    if (!product) return fallback;

    const descriptionText = product.description?.trim() ?? "";
    const description = descriptionText
      ? summarize(descriptionText)
      : `${product.name} from the Mio Mideal shop.`;

    return pageMetadata({
      title: product.name,
      description,
      path: `/product/${pid}`,
    });
  } catch {
    return fallback;
  }
}

export default async function ProductView({
  params,
}: {
  params: Promise<{ pid: string }>;
}) {
  const { pid } = await params;

  return (
    <HydrateClient>
      <main className="mio-page mt-4 gap-8 p-2 py-20 lg:p-8">
        <div className="container px-4">
          <AsciiAccent />
        </div>
        <SingleView pid={pid} />
      </main>
    </HydrateClient>
  );
}
