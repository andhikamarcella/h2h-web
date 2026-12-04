import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { resolveWatchEpisode } from "@/lib/watch/youtube-server";
import { getYouTubeVideoQualities } from "@/lib/watch/qualities-server";
import { NetflixPlayer } from "@/components/watch/NetflixPlayer";
import { NetflixPlayerSkeleton } from "@/components/watch/NetflixSkeletons";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ videoId: string }>;
}): Promise<Metadata> {
  const { videoId } = await params;
  const resolved = await resolveWatchEpisode(videoId);
  if (!resolved) {
    return { title: "Episode Not Found · Heartflix" };
  }
  return {
    title: `${resolved.episode.title} · Heartflix — H2H UNIVERSE`,
    description: `Watch ${resolved.episode.title} (${resolved.episode.seriesTitle}) on Heartflix.`,
  };
}

export default async function WatchPlayerPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;
  const [resolved, initialQualities] = await Promise.all([
    resolveWatchEpisode(videoId),
    getYouTubeVideoQualities(videoId),
  ]);
  if (!resolved) {
    notFound();
  }

  const { episode, prev, next, series } = resolved;

  return (
    <Suspense fallback={<NetflixPlayerSkeleton />}>
      <NetflixPlayer
        episode={episode}
        series={series}
        prevEpisode={prev}
        nextEpisode={next}
        initialQualities={initialQualities}
      />
    </Suspense>
  );
}
