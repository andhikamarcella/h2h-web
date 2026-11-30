import { MEMBERS, type MemberProfile } from "@/lib/data/members";

export interface WatchCastMember extends MemberProfile {
  fandomPortraitUrl: string;
  fandomBackdropUrl: string;
  fandomGalleryLabel: string;
  fandomWikiUrl: string;
}

// Distinct high-resolution solo portraits for Heartflix Cast across different eras
const FANDOM_PORTRAITS: Record<string, string> = {
  jiwoo:
    "https://static.wikia.nocookie.net/kpop/images/6/65/Hearts2Hearts_Jiwoo_Iconic_Heart_concept_photo_10.png/revision/latest/scale-to-width-down/800?cb=20260807125302",
  carmen:
    "https://static.wikia.nocookie.net/kpop/images/4/4e/Hearts2Hearts_Carmen_Next_Chapter_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20261011110142",
  yuha:
    "https://static.wikia.nocookie.net/kpop/images/9/9c/Hearts2Hearts_Yuha_Rude%21_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20260216151749",
  stella:
    "https://static.wikia.nocookie.net/kpop/images/6/66/Hearts2Hearts_Stella_Focus_concept_photo_10.png/revision/latest/scale-to-width-down/800?cb=20251017155950",
  juun:
    "https://static.wikia.nocookie.net/kpop/images/f/f0/Hearts2Hearts_Juun_Style_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20250615161358",
  "a-na":
    "https://static.wikia.nocookie.net/kpop/images/6/64/Hearts2Hearts_A-na_Lemon_Tang_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20260610000408",
  ian:
    "https://static.wikia.nocookie.net/kpop/images/2/20/Hearts2Hearts_Ian_2027_Season%27s_Greetings_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20261010042626",
  "ye-on":
    "https://static.wikia.nocookie.net/kpop/images/e/eb/Hearts2Hearts_Ye-on_The_Chase_concept_photo_1.webp/revision/latest/scale-to-width-down/800?cb=20250211151104",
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
