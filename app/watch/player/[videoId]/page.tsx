import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAdjacentEpisodes,
  getEpisodeByVideoId,
} from "@/lib/watch/catalog";
import { NetflixPlayer } from "@/components/watch/NetflixPlayer";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ videoId: string }>;
}): Promise<Metadata> {
  const { videoId } = await params;
  const episode = getEpisodeByVideoId(videoId);
  if (!episode) {
    return { title: "Episode Not Found · Heartflix" };
  }
  return {
    title: `${episode.title} · Heartflix — H2H UNIVERSE`,
    description: `Watch ${episode.title} (${episode.seriesTitle}) on Heartflix.`,
  };
}

export default async function WatchPlayerPage({
  params,
}: {
  params: Promise<{ videoId: string }>;
}) {
  const { videoId } = await params;
  const episode = getEpisodeByVideoId(videoId);
  if (!episode) {
    notFound();
  }

  const { prev, next, series } = getAdjacentEpisodes(episode.videoId);

  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black text-sm text-neutral-400">
          Loading Heartflix player...
        </div>
      }
    >
      <NetflixPlayer
        episode={episode}
        series={series}
        prevEpisode={prev}
        nextEpisode={next}
      />
    </Suspense>
  );
}
