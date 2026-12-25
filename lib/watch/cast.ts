import { MEMBERS, type MemberProfile } from "@/lib/data/members";

export interface WatchCastMember extends MemberProfile {
  fandomPortraitUrl: string;
  fandomBackdropUrl: string;
  fandomGalleryLabel: string;
  fandomWikiUrl: string;
}

// Distinct local optimized WebP portraits for Heartflix Cast (heartsflix.carrd.co assets)
const FANDOM_PORTRAITS: Record<string, string> = {
  jiwoo: "/images/heartsflix/member-jiwoo.webp",
  carmen: "/images/heartsflix/member-carmen.webp",
  yuha: "/images/heartsflix/member-yuha.webp",
  stella: "/images/heartsflix/member-stella.webp",
  juun: "/images/heartsflix/member-juun.webp",
  "a-na": "/images/heartsflix/member-a-na.webp",
  ian: "/images/heartsflix/member-ian.webp",
  "ye-on": "/images/heartsflix/member-ye-on.webp",
};

const WIKI_PAGE_SLUGS: Record<string, string> = {
  jiwoo: "Jiwoo_(Hearts2Hearts)",
  carmen: "Carmen_(Hearts2Hearts)",
  yuha: "Yuha_(Hearts2Hearts)",
  stella: "Stella_(Hearts2Hearts)",
  juun: "Juun",
  "a-na": "A-na",
  ian: "Ian_(Hearts2Hearts)",
  "ye-on": "Ye-on",
};

export const WATCH_CAST_MEMBERS: WatchCastMember[] = MEMBERS.map((m) => ({
  ...m,
  fandomPortraitUrl: FANDOM_PORTRAITS[m.id] ?? m.portraitUrl,
  fandomBackdropUrl: m.backdropUrl,
  fandomGalleryLabel: m.backdropLabel,
  fandomWikiUrl: `https://kpop.fandom.com/wiki/${WIKI_PAGE_SLUGS[m.id] ?? m.name}`,
}));

export function getWatchCastMember(
  nameOrId: string,
): WatchCastMember | undefined {
  const normalized = nameOrId.trim().toLowerCase();
  return WATCH_CAST_MEMBERS.find(
    (m) =>
      m.id === normalized ||
      m.slug === normalized ||
      m.name.toLowerCase() === normalized,
  );
}
