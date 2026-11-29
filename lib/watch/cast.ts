import { MEMBERS, type MemberProfile } from "@/lib/data/members";

export interface WatchCastMember extends MemberProfile {
  fandomPortraitUrl: string;
  fandomBackdropUrl: string;
  fandomGalleryLabel: string;
  fandomWikiUrl: string;
}

const FANDOM_PORTRAITS: Record<string, string> = {
  jiwoo:
    "https://static.wikia.nocookie.net/hearts2hearts/images/5/54/Hearts2Hearts_Jiwoo_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609125114",
  carmen:
    "https://static.wikia.nocookie.net/hearts2hearts/images/0/07/Hearts2Hearts_Carmen_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609125201",
  yuha:
    "https://static.wikia.nocookie.net/hearts2hearts/images/1/16/Hearts2Hearts_Yuha_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609125340",
  stella:
    "https://static.wikia.nocookie.net/hearts2hearts/images/7/7c/Hearts2Hearts_Stella_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609124948",
  juun:
    "https://static.wikia.nocookie.net/hearts2hearts/images/d/d5/Hearts2Hearts_Juun_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609125500",
  "a-na":
    "https://static.wikia.nocookie.net/hearts2hearts/images/c/c6/Hearts2Hearts_A-na_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609125246",
  ian:
    "https://static.wikia.nocookie.net/hearts2hearts/images/b/b0/Hearts2Hearts_Ian_Lemon_Tang_concept_photo_4.jpg/revision/latest/scale-to-width-down/600?cb=20260609125657",
  "ye-on":
    "https://static.wikia.nocookie.net/hearts2hearts/images/7/79/Hearts2Hearts_Ye-on_Lemon_Tang_concept_photo_1.jpg/revision/latest/scale-to-width-down/600?cb=20260609125713",
};

// Unique landscape concept photos per member from https://kpop.fandom.com/wiki/Hearts2Hearts/Gallery
// Every image explicitly features the corresponding member by name on the Kpop Wiki Gallery page.
const KPOP_FANDOM_BACKDROPS: Record<string, { url: string; label: string }> = {
  jiwoo: {
    url: "https://static.wikia.nocookie.net/kpop/images/7/71/Hearts2Hearts_The_Chase_unit_concept_photo_20.webp/revision/latest/scale-to-width-down/1600?cb=20250213151743",
    label: "The Chase Concept (Jiwoo & Juun)",
  },
  carmen: {
    url: "https://static.wikia.nocookie.net/kpop/images/b/bc/Hearts2Hearts_The_Chase_unit_concept_photo_14.webp/revision/latest/scale-to-width-down/1600?cb=20250213151739",
    label: "The Chase Concept (Carmen & Yuha)",
  },
  yuha: {
    url: "https://static.wikia.nocookie.net/kpop/images/c/c5/Hearts2Hearts_Style_unit_concept_photo_7.png/revision/latest/scale-to-width-down/1600?cb=20250616150810",
    label: "Style Concept (Yuha & A-na)",
  },
  stella: {
    url: "https://static.wikia.nocookie.net/kpop/images/1/1b/Hearts2Hearts_Lemon_Tang_unit_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20260610030614",
    label: "Lemon Tang · Lemon Sun ver. (Stella & Jiwoo)",
  },
  juun: {
    url: "https://static.wikia.nocookie.net/kpop/images/b/b3/Hearts2Hearts_Focus_unit_concept_photo_1.png/revision/latest/scale-to-width-down/1600?cb=20251013150339",
    label: "Focus Concept (Juun & Ian)",
  },
  "a-na": {
    url: "https://static.wikia.nocookie.net/kpop/images/b/b4/Hearts2Hearts_Lemon_Tang_unit_concept_photo_2.png/revision/latest/scale-to-width-down/1600?cb=20260610030432",
    label: "Lemon Tang · Lemon Sun ver. (Carmen & A-na)",
  },
  ian: {
    url: "https://static.wikia.nocookie.net/kpop/images/7/7e/Hearts2Hearts_Iconic_Heart_unit_concept_photo_%285%29.png/revision/latest/scale-to-width-down/1600?cb=20260805131520",
    label: "Iconic Heart · Sugar & Spice (Carmen & Ian)",
  },
  "ye-on": {
    url: "https://static.wikia.nocookie.net/kpop/images/b/be/Hearts2Hearts_Lemon_Tang_unit_concept_photo_1.png/revision/latest/scale-to-width-down/1600?cb=20260610030552",
    label: "Lemon Tang · Lemon Sun ver. (Ye-on & Ian)",
  },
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
  fandomBackdropUrl: KPOP_FANDOM_BACKDROPS[m.id]?.url ?? m.portraitUrl,
  fandomGalleryLabel:
    KPOP_FANDOM_BACKDROPS[m.id]?.label ?? "Hearts2Hearts Kpop Wiki Gallery",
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
