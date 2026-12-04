import React from "react";

export function NetflixRailSkeleton({
  titleWidth = "w-44",
  portrait = false,
  count = 7,
}: {
  titleWidth?: string;
  portrait?: boolean;
  count?: number;
}) {
  return (
    <section className="mx-auto max-w-[1600px] px-4 py-2 sm:px-8 lg:px-14">
      <div className={`hf-skeleton h-5 ${titleWidth} rounded-[4px]`} />
      <div className="mt-3 flex gap-2 overflow-hidden sm:gap-2.5">
        {Array.from({ length: count }).map((_, idx) => (
          <div
            key={idx}
            className={`hf-skeleton shrink-0 rounded-[4px] ${
              portrait
                ? "aspect-[9/16] w-[126px] sm:w-[158px] lg:w-[178px]"
                : "aspect-video w-[164px] sm:w-[218px] lg:w-[252px]"
            }`}
          />
        ))}
      </div>
    </section>
  );
}

export function NetflixHomeSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#141414]"
      aria-busy="true"
      aria-label="Loading Heartflix"
    >
      {/* Hero Skeleton: Rounded Mobile Spotlight Card / Full Desktop Billboard */}
      <div className="pt-[98px] pb-3 md:pt-0 md:pb-0">
        <div className="hf-skeleton relative mx-4 flex min-h-[430px] flex-col justify-end rounded-2xl border border-white/10 p-5 sm:mx-8 sm:min-h-[470px] md:mx-0 md:min-h-[76vh] md:rounded-none md:border-0 md:px-14 md:pb-24 lg:h-[85vh]">
          <div className="mx-auto flex w-full max-w-[1600px] flex-col items-center gap-3 md:items-start">
            <div className="hf-skeleton h-4 w-24 rounded-[4px]" />
            <div className="hf-skeleton h-10 w-56 rounded-[4px] sm:h-14 sm:w-80" />
            <div className="hf-skeleton h-3.5 w-48 rounded-[4px] sm:w-72" />
            <div className="mt-2 flex w-full max-w-sm gap-2.5 md:max-w-md">
              <div className="hf-skeleton h-10 flex-1 rounded-[4px]" />
              <div className="hf-skeleton h-10 flex-1 rounded-[4px]" />
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-5 pb-16 md:-mt-14">
        <NetflixRailSkeleton titleWidth="w-40" />
        <NetflixRailSkeleton titleWidth="w-52" portrait />
        <NetflixRailSkeleton titleWidth="w-44" />
      </div>
    </div>
  );
}

export function NetflixGridSkeleton({
  embedded = false,
  cards = 8,
}: {
  embedded?: boolean;
  cards?: number;
}) {
  return (
    <div
      className={
        embedded
          ? "py-6"
          : "mx-auto min-h-screen max-w-[1480px] bg-[#141414] px-4 pt-28 pb-20 sm:px-8 md:pt-24 lg:px-14"
      }
      aria-busy="true"
      aria-label="Loading catalog"
    >
      {!embedded && (
        <div className="border-b border-white/10 pb-6">
          <div className="hf-skeleton h-3 w-32 rounded-[4px]" />
          <div className="hf-skeleton mt-3 h-9 w-56 rounded-[4px]" />
          <div className="hf-skeleton mt-2.5 h-4 w-80 max-w-full rounded-[4px]" />
          <div className="mt-5 flex flex-wrap gap-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="hf-skeleton h-8 w-24 rounded-full"
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: cards }).map((_, idx) => (
          <div
            key={idx}
            className="overflow-hidden rounded-[6px] bg-[#181818] ring-1 ring-white/5"
          >
            <div className="hf-skeleton aspect-video w-full" />
            <div className="space-y-2 p-3.5">
              <div className="hf-skeleton h-3 w-20 rounded-[4px]" />
              <div className="hf-skeleton h-4 w-full rounded-[4px]" />
              <div className="hf-skeleton h-3 w-2/3 rounded-[4px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NetflixSeriesDetailSkeleton() {
  return (
    <div
      className="min-h-screen bg-[#141414]"
      aria-busy="true"
      aria-label="Loading series"
    >
      <div className="hf-skeleton flex min-h-[58vh] w-full items-end px-4 pt-24 pb-12 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-[1480px] space-y-3">
          <div className="hf-skeleton h-4 w-28 rounded-[4px]" />
          <div className="hf-skeleton h-12 w-64 rounded-[4px] sm:w-96" />
          <div className="hf-skeleton h-4 w-72 max-w-full rounded-[4px]" />
          <div className="mt-4 flex gap-3">
            <div className="hf-skeleton h-11 w-36 rounded-[4px]" />
            <div className="hf-skeleton h-11 w-32 rounded-[4px]" />
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-[1480px] space-y-3 px-4 py-6 sm:px-8 lg:px-14">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col gap-3 rounded-[6px] bg-[#181818] p-3 sm:flex-row sm:items-center"
          >
            <div className="hf-skeleton aspect-video w-full shrink-0 rounded-[4px] sm:w-52" />
            <div className="flex-1 space-y-2">
              <div className="hf-skeleton h-4 w-3/4 rounded-[4px]" />
              <div className="hf-skeleton h-3 w-1/2 rounded-[4px]" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NetflixShortsSkeleton() {
  return (
    <div
      className="flex h-screen h-[100dvh] w-full items-center justify-center bg-black px-0 sm:px-6 sm:pt-14 sm:pb-5"
      aria-busy="true"
      aria-label="Loading H2H Shorts"
    >
      <div className="hf-skeleton relative h-full w-full sm:aspect-[9/16] sm:max-h-[calc(100dvh-76px)] sm:w-auto sm:rounded-xl">
        <div className="absolute right-3 bottom-24 flex flex-col gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="hf-skeleton h-11 w-11 rounded-full" />
          ))}
        </div>
        <div className="absolute right-18 bottom-6 left-4 space-y-2.5">
          <div className="hf-skeleton h-4 w-28 rounded-[4px]" />
          <div className="hf-skeleton h-5 w-56 rounded-[4px]" />
          <div className="hf-skeleton h-3.5 w-40 rounded-[4px]" />
        </div>
      </div>
    </div>
  );
}

export function NetflixPlayerSkeleton() {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center bg-black p-6"
      aria-busy="true"
      aria-label="Loading player"
    >
      <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-white/15 border-t-[#e50914]" />
      <p className="mt-4 text-xs font-medium tracking-wider text-neutral-400 uppercase">
        Loading Heartflix Stream…
      </p>
    </div>
  );
}
