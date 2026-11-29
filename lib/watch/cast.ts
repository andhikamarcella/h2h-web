import { MEMBERS, type MemberProfile } from "@/lib/data/members";

export interface WatchCastMember extends MemberProfile {
  fandomPortraitUrl: string;
  fandomBackdropUrl: string;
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

// Per-member full-resolution Fandom concept photos used as cast modal backdrops
const FANDOM_BACKDROPS: Record<string, string> = {
  jiwoo:
    "https://static.wikia.nocookie.net/hearts2hearts/images/5/54/Hearts2Hearts_Jiwoo_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609125114",
  carmen:
    "https://static.wikia.nocookie.net/hearts2hearts/images/0/07/Hearts2Hearts_Carmen_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609125201",
  yuha:
    "https://static.wikia.nocookie.net/hearts2hearts/images/1/16/Hearts2Hearts_Yuha_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609125340",
  stella:
    "https://static.wikia.nocookie.net/hearts2hearts/images/7/7c/Hearts2Hearts_Stella_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609124948",
  juun:
    "https://static.wikia.nocookie.net/hearts2hearts/images/d/d5/Hearts2Hearts_Juun_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609125500",
  "a-na":
    "https://static.wikia.nocookie.net/hearts2hearts/images/c/c6/Hearts2Hearts_A-na_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609125246",
  ian:
    "https://static.wikia.nocookie.net/hearts2hearts/images/b/b0/Hearts2Hearts_Ian_Lemon_Tang_concept_photo_4.jpg/revision/latest?cb=20260609125657",
  "ye-on":
    "https://static.wikia.nocookie.net/hearts2hearts/images/7/79/Hearts2Hearts_Ye-on_Lemon_Tang_concept_photo_1.jpg/revision/latest?cb=20260609125713",
};

const WIKI_PAGE_SLUGS: Record<string, string> = {
  jiwoo: "Jiwoo",
  carmen: "Carmen",
  yuha: "Yuha",
  stella: "Stella",
  juun: "Juun",
  "a-na": "A-na",
  ian: "Ian",
  "ye-on": "Ye-on",
};

export const WATCH_CAST_MEMBERS: WatchCastMember[] = MEMBERS.map((m) => ({
  ...m,
  fandomPortraitUrl: FANDOM_PORTRAITS[m.id] ?? m.portraitUrl,
  fandomBackdropUrl: FANDOM_BACKDROPS[m.id] ?? m.portraitUrl,
  fandomWikiUrl: `https://hearts2hearts.fandom.com/wiki/${WIKI_PAGE_SLUGS[m.id] ?? m.name}`,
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
