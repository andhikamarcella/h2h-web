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
    return { title: "Episode Not Found · WATCH" };
  }
  return {
    title: `${episode.title} · WATCH — H2H UNIVERSE`,
    description: `Watch ${episode.title} (${episode.seriesTitle}) on H2H UNIVERSE WATCH.`,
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
    <NetflixPlayer
      episode={episode}
      series={series}
      prevEpisode={prev}
      nextEpisode={next}
    />
  );
}
