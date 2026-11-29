import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSeriesBySlug, WATCH_SERIES } from "@/lib/watch/catalog";
import { SeriesDetailClient } from "@/components/watch/SeriesDetailClient";

export function generateStaticParams() {
  return WATCH_SERIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const series = getSeriesBySlug(slug);
  if (!series) {
    return { title: "Series Not Found · Heartflix" };
  }
  return {
    title: `${series.title} · Heartflix — H2H UNIVERSE`,
    description: series.description,
  };
}

export default async function WatchSeriesDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const series = getSeriesBySlug(slug);
  if (!series) {
    notFound();
  }
  return <SeriesDetailClient slug={series.slug} />;
}
