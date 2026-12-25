import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CARRD_EXTRA_SERIES,
  getCarrdCollectionBySlug,
} from "@/lib/watch/carrd-collections";
import { CollectionDetailClient } from "@/components/watch/CollectionDetailClient";

export function generateStaticParams() {
  return CARRD_EXTRA_SERIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const col = getCarrdCollectionBySlug(slug);
  if (!col) return { title: "Collection · Heartflix" };
  return {
    title: `${col.title} · Heartflix`,
    description: col.description.slice(0, 155),
  };
}

export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const col = getCarrdCollectionBySlug(slug);
  if (!col) notFound();
  return <CollectionDetailClient collection={col} />;
}
