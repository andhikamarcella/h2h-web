import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Disc3, ExternalLink, Music2, Sparkles } from "lucide-react";
import { DISCOGRAPHY, getAlbumBySlug } from "@/lib/data/discography";

export function generateStaticParams() {
  return DISCOGRAPHY.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const album = getAlbumBySlug(slug);
  if (!album) return { title: "Album Not Found" };
  return {
    title: `${album.title} — ${album.type}`,
    description: album.conceptSummary,
  };
}

export default async function AlbumDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const album = getAlbumBySlug(slug);
  if (!album) notFound();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pt-8 pb-12 sm:px-6">
      <Link
        href="/music"
        className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold text-[#162442] hover:bg-white"
      >
        <ArrowLeft className="h-3.5 w-3.5 text-sky-500" />
        Back to Discography
      </Link>

      <div className="glass-card rounded-[2.5rem] p-6 sm:p-10">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[1.75rem] border-4 border-white bg-slate-900 shadow-lg">
              <div className="aspect-video w-full">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${album.youtubeId}?rel=0`}
                  title={album.youtubeTitle}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-extrabold text-sky-800">
                  {album.type}
                </span>
                <span className="glass-pill inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-xs font-bold text-[#162442]">
                  <Calendar className="h-3 w-3 text-sky-500" /> {album.releaseDate}
                </span>
              </div>

              <h1 className="font-display mt-3 text-4xl font-bold text-[#162442]">{album.title}</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-700">{album.conceptSummary}</p>

              {album.editions && (
                <div className="mt-4">
                  <p className="text-[11px] font-extrabold text-slate-500 uppercase">
                    Verified Editions
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {album.editions.map((ed) => (
                      <span
                        key={ed}
                        className="rounded-full border border-white bg-yellow-50 px-3 py-1 text-[11px] font-bold text-amber-900"
                      >
                        {ed}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex flex-wrap gap-2">
                <a
                  href={album.streamingLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glossy-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
                >
                  Watch on YouTube <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={album.streamingLinks.spotifySearch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glossy-lemon-btn inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
                >
                  Spotify <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={album.streamingLinks.appleMusicSearch}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-[#162442]"
                >
                  Apple Music <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
              <a
                href={album.officialSource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
              >
                Source: {album.officialSource.label} <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Tracklist */}
      <div className="glass-card rounded-[2rem] p-6 sm:p-8">
        <h2 className="font-display flex items-center gap-2 text-2xl font-bold text-[#162442]">
          <Music2 className="h-5 w-5 text-sky-500" />
          Official Tracklist
        </h2>
        <div className="mt-4 divide-y divide-white/80">
          {album.tracks.map((track) => (
            <div
              key={track.number}
              className="flex flex-wrap items-center justify-between gap-3 py-3.5"
            >
              <div className="flex items-center gap-3.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-100 font-mono text-xs font-bold text-sky-800">
                  {String(track.number).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-bold text-[#162442]">
                    {track.title}{" "}
                    {track.koreanTitle && (
                      <span className="text-sm font-medium text-slate-500">
                        ({track.koreanTitle})
                      </span>
                    )}
                  </p>
                  {track.note && <p className="text-xs text-slate-500">{track.note}</p>}
                </div>
              </div>
              {track.isTitle && (
                <span className="inline-flex items-center gap-1 rounded-full bg-yellow-100 px-3 py-1 text-[11px] font-extrabold text-amber-800">
                  <Sparkles className="h-3 w-3" /> TITLE TRACK
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Ask AI about this Album */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 rounded-[2rem] p-6">
        <div className="flex items-center gap-3">
          <Disc3 className="h-8 w-8 text-pink-500" />
          <div>
            <p className="font-display text-lg font-bold text-[#162442]">
              Want to explore the concept &amp; trivia behind {album.title}?
            </p>
            <p className="text-xs text-slate-600">
              Chat with the H2H Knowledge Assistant or your favorite member AI companion.
            </p>
          </div>
        </div>
        <Link href="/ai" className="glossy-pink-btn rounded-full px-5 py-2.5 text-xs font-bold">
          Ask H2H AI →
        </Link>
      </div>
    </div>
  );
}
