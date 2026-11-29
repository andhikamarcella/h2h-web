import type { WatchEpisode, WatchSeries } from "@/lib/watch/catalog";

export function formatSecondsClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

export function formatRemainingTime(
  currentTime: number,
  durationSeconds: number,
): string {
  const remaining = Math.max(0, Math.floor(durationSeconds - currentTime));
  if (remaining <= 0) return "";
  const mins = Math.ceil(remaining / 60);
  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return remMins > 0 ? `${hrs}h ${remMins}m left` : `${hrs}h left`;
  }
  return `${mins}m left`;
}

export function formatReleaseDate(iso?: string): string | null {
  if (!iso) return null;
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function searchWatchCatalog(
  rawQuery: string,
  allSeries: WatchSeries[],
  allEpisodes: WatchEpisode[],
): { matchedSeries: WatchSeries[]; matchedEpisodes: WatchEpisode[] } {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return { matchedSeries: [], matchedEpisodes: [] };
  }

  const terms = q.split(/\s+/).filter(Boolean);

  const matchesText = (haystack: string) =>
    terms.every((term) => haystack.includes(term));

  const matchedSeries = allSeries.filter((s) => {
    const blob = [s.title, s.nativeTitle ?? "", s.category, s.tagline, s.description]
      .join(" ")
      .toLowerCase();
    return matchesText(blob);
  });

  const matchedEpisodes = allEpisodes.filter((ep) => {
    const blob = [
      ep.title,
      ep.seriesTitle,
      ep.collection ?? "",
      ep.description ?? "",
      ep.episodeNumber !== undefined ? `ep ${ep.episodeNumber} ep.${ep.episodeNumber}` : "",
      ...(ep.members ?? []),
    ]
      .join(" ")
      .toLowerCase();
    return matchesText(blob);
  });

  return { matchedSeries, matchedEpisodes };
}
