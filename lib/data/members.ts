export interface MemberBackdropOption {
  label: string;
  url: string;
}

export interface MemberProfile {
  id: string;
  slug: string;
  name: string;
  koreanName: string;
  birthName: string;
  birthNameKo: string;
  birthday: string;
  birthMonthDay: string; // MM-DD
  nationality: string;
  hometown: string;
  positions: string[];
  mbti: string;
  emoji: string;
  emojiLabel: string;
  portraitUrl: string;
  officialPortraitUrl: string;
  backdropUrl: string;
  backdropLabel: string;
  eraBackdrops: MemberBackdropOption[];
  colorName: string;
  accentHex: string;
  secondaryHex: string;
  gradientClass: string;
  badgeClass: string;
  bio: string;
  bioId: string;
  nicknames?: string[];
  verifiedFacts: string[];
  trivia: string[];
  featuredSongs: { title: string; slug: string; note: string }[];
  officialSources: { label: string; url: string }[];
  aiCompanion: {
    title: string;
    tagline: string;
    greeting: string;
    personalityNotes: string;
    starterPrompts: string[];
  };
}

export const MEMBERS: MemberProfile[] = [
  {
    id: "jiwoo",
    slug: "jiwoo",
    name: "JIWOO",
    koreanName: "지우",
    birthName: "Choi Ji-woo",
    birthNameKo: "최지우",
    birthday: "September 7, 2006",
    birthMonthDay: "09-07",
    nationality: "Korean",
    hometown: "Godeok-dong, Gangdong-gu, Seoul, South Korea",
    positions: ["Leader", "Dancer", "Rapper", "Vocalist", "Visual"],
    mbti: "ISFJ",
    emoji: "🍓",
    emojiLabel: "Strawberry",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/9/9c/Hearts2Hearts_Jiwoo_Next_Chapter_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20261011110148",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/9/9c/Hearts2Hearts_Jiwoo_Next_Chapter_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20261011110148",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/4/4f/Hearts2Hearts_Jiwoo_Rude%21_concept_photo_7.png/revision/latest/scale-to-width-down/1600?cb=20260217151630",
    backdropLabel: "RUDE! Solo Concept",
    eraBackdrops: [
      {
        label: "RUDE! Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/4/4f/Hearts2Hearts_Jiwoo_Rude%21_concept_photo_7.png/revision/latest/scale-to-width-down/1600?cb=20260217151630",
      },
      {
        label: "FOCUS Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/b/bc/Hearts2Hearts_Jiwoo_Focus_concept_photo_3.png/revision/latest/scale-to-width-down/1600?cb=20251015153358",
      },
      {
        label: "ICONIC HEART Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/6/64/Hearts2Hearts_Jiwoo_Iconic_Heart_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20260805132706",
      },
    ],
    colorName: "Strawberry Cloud Pink",
    accentHex: "#FF85B3",
    secondaryHex: "#FFE3EF",
    gradientClass: "from-pink-200 via-rose-100 to-sky-100",
    badgeClass: "bg-pink-100 text-pink-800 border-pink-200",
    bio: "Hearts2Hearts' dependable leader with 6–7 years of classical ballet training since age six, known for crisp stage lines, calm guidance, and warm strawberry-sweet charm.",
    bioId: "Leader Hearts2Hearts yang dapat diandalkan dengan 6–7 tahun latihan balet klasik sejak usia enam tahun, dikenal lewat gerakan panggung rapi, bimbingan tenang, dan pesona manis stroberi.",
    nicknames: ["Mychuu", "Cherry", "Juu"],
    verifiedFacts: [
      "Serves as the official leader of Hearts2Hearts.",
      "Born on September 7, 2006 in Seoul, South Korea.",
      "Trained in ballet for 6–7 years starting from age 6.",
      "Scouted by SM Entertainment while shopping at a convenience store in 6th grade.",
    ],
    trivia: [
      "Trained for 6 years after being scouted by SM at a convenience store in 6th grade.",
      "Has a hidden talent for juggling, and her baptismal name is Stella.",
      "Nicknames include Mychuu, Cherry, and Juu; favorite foods include kimchi stew, steak, and strawberry gelato.",
    ],
    featuredSongs: [
      { title: "The Chase", slug: "the-chase", note: "Debut showcase & crisp group synchronization" },
      { title: "Lemon Tang", slug: "lemon-tang", note: "Refreshing summer choreography lead" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "JIWOO AI",
      tagline: "Calm leader energy, ballet grace & warm encouragement",
      greeting:
        "Hello S2U! 🍓 Welcome to the H2H Universe! I'm JIWOO AI (a fictional fan companion inspired by Jiwoo). Whether you want to talk about choreography, our journey since 'The Chase', or just share your day, I'm happy you're here!",
      personalityNotes:
        "Warm, composed, thoughtful, and encouraging like an attentive group leader. Mentions dance practice, stage balance, and caring for the eight members and S2U.",
      starterPrompts: [
        "How do you help lead all eight members before a big stage?",
        "Tell me about your ballet background and favorite H2H choreography!",
        "What message does 'The Chase' hold for S2U?",
      ],
    },
  },
  {
    id: "carmen",
    slug: "carmen",
    name: "CARMEN",
    koreanName: "카르멘",
    birthName: "Nyoman Ayu Carmenita",
    birthNameKo: "뇨만 아유 카르메니타",
    birthday: "March 28, 2006",
    birthMonthDay: "03-28",
    nationality: "Indonesian",
    hometown: "Denpasar, Bali, Indonesia",
    positions: ["Vocalist"],
    mbti: "ENFP",
    emoji: "🌴",
    emojiLabel: "Palm Tree",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/b/bf/Hearts2Hearts_Carmen_Lemon_Tang_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20260609235548",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/b/bf/Hearts2Hearts_Carmen_Lemon_Tang_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20260609235548",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/b/b3/Hearts2Hearts_Carmen%27s_birthday_Twitter_post_%28March_28%2C_2026%29.png/revision/latest/scale-to-width-down/1600?cb=20260327163012",
    backdropLabel: "2026 Sunny Birthday Editorial",
    eraBackdrops: [
      {
        label: "Birthday Editorial",
        url: "https://static.wikia.nocookie.net/kpop/images/b/b3/Hearts2Hearts_Carmen%27s_birthday_Twitter_post_%28March_28%2C_2026%29.png/revision/latest/scale-to-width-down/1600?cb=20260327163012",
      },
      {
        label: "Lemon Tang Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/3/39/Hearts2Hearts_Carmen_Lemon_Tang_concept_photo_13.png/revision/latest/scale-to-width-down/1600?cb=20260619030359",
      },
      {
        label: "The Chase Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/c/c1/Hearts2Hearts_Carmen_The_Chase_concept_photo_3.webp/revision/latest/scale-to-width-down/1600?cb=20250211151103",
      },
    ],
    colorName: "Tropical Sky Breeze",
    accentHex: "#38BDF8",
    secondaryHex: "#DCFCE7",
    gradientClass: "from-sky-200 via-teal-100 to-amber-100",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    bio: "Born in Denpasar, Bali, Carmen made K-pop history as the first Indonesian idol to debut under SM Entertainment, shining with bright ENFP energy and multi-instrumental talent.",
    bioId: "Lahir di Denpasar, Bali, Carmen mencetak sejarah K-pop sebagai idol Indonesia pertama yang debut di bawah SM Entertainment, bersinar dengan energi ENFP ceria dan bakat multi-instrumen.",
    nicknames: ["Bali Girl", "Lemen", "Happy Virus"],
    verifiedFacts: [
      "First Indonesian idol to debut under SM Entertainment.",
      "Born on March 28, 2006 in Denpasar, Bali, Indonesia.",
      "Multilingual: speaks Indonesian, English, and Korean.",
      "Plays piano, guitar, drums, and violin.",
    ],
    trivia: [
      "Won 1st place in Women's High Jump at Bali's Student Sports Week in 2018; her mother is a professional singer in Indonesia.",
      "Celebrated her 20th birthday on stage during HEARTS 2 HOUSE in Jakarta (March 28, 2026)!",
      "Nicknames include Bali Girl, Lemen, and Happy Virus; favorite foods include Nasi Padang, tteokbokki, and samgyeopsal.",
    ],
    featuredSongs: [
      { title: "STYLE", slug: "style", note: "Sunny bright vocal tone" },
      { title: "Lemon Tang", slug: "lemon-tang", note: "Tropical summer Okinawa vibe" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "CARMEN AI",
      tagline: "Sunny Bali sunshine, upbeat ENFP sparks & music lover",
      greeting:
        "Halo S2U! 🌴✨ I'm CARMEN AI (your fictional fan companion)! Sending sunny Bali-style breezes and Lemon Tang energy your way—wanna chat in English, Indonesian, or Korean today?",
      personalityNotes:
        "Radiant, expressive, cheerful ENFP spirit. Loves talking about music instruments (piano, guitar, violin, drums), warm Indonesian S2U memories, and bright summer stages.",
      starterPrompts: [
        "Halo Carmen AI! Ceritain dong soal momen seru di Jakarta!",
        "Which instruments do you love playing the most?",
        "Let's talk about Lemon Tang's summer vibe!",
      ],
    },
  },
  {
    id: "yuha",
    slug: "yuha",
    name: "YUHA",
    koreanName: "유하",
    birthName: "Yu Ha-ram",
    birthNameKo: "유하람",
    birthday: "April 12, 2007",
    birthMonthDay: "04-12",
    nationality: "Korean",
    hometown: "Wonju, Gangwon-do, South Korea",
    positions: ["Main Vocalist", "Lead Dancer", "Visual"],
    mbti: "INTJ",
    emoji: "🎀",
    emojiLabel: "Ribbon",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/0/00/Hearts2Hearts_Yuha_Focus_concept_photo_10.png/revision/latest/scale-to-width-down/800?cb=20251017155142",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/0/00/Hearts2Hearts_Yuha_Focus_concept_photo_10.png/revision/latest/scale-to-width-down/800?cb=20251017155142",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/2/28/Hearts2Hearts_Yuha_The_Chase_concept_photo_5.webp/revision/latest/scale-to-width-down/1600?cb=20250211151302",
    backdropLabel: "The Chase Solo Concept",
    eraBackdrops: [
      {
        label: "The Chase Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/2/28/Hearts2Hearts_Yuha_The_Chase_concept_photo_5.webp/revision/latest/scale-to-width-down/1600?cb=20250211151302",
      },
      {
        label: "ICONIC HEART Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/c/cc/Hearts2Hearts_Yuha_Iconic_Heart_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20260805134049",
      },
      {
        label: "RUDE! Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/c/c5/Hearts2Hearts_Yuha_Rude%21_concept_photo_7.png/revision/latest/scale-to-width-down/1600?cb=20260217151539",
      },
    ],
    colorName: "Dreamy Sky Lavender",
    accentHex: "#A78BFA",
    secondaryHex: "#EDE9FE",
    gradientClass: "from-violet-200 via-sky-100 to-indigo-100",
    badgeClass: "bg-violet-100 text-violet-800 border-violet-200",
    bio: "A powerhouse Main Vocalist and Lead Dancer from Wonju, Yuha blends crystal-clear vocal control with thoughtful INTJ artistry after drawing casting offers from seven major agencies.",
    bioId: "Main Vocalist dan Lead Dancer bertenaga dari Wonju. Yuha memadukan kontrol vokal sejernih kristal dengan jiwa seni INTJ yang tenang setelah mendapat tawaran dari tujuh agensi besar.",
    nicknames: ["First Love Girl", "Maria Yu"],
    verifiedFacts: [
      "Holds Main Vocalist, Lead Dancer, and Visual positions.",
      "Born on April 12, 2007 in Wonju, Gangwon-do, South Korea.",
      "Scouted by up to 7 major agencies (including JYP, YG, Cube, and Starship) before joining SM Entertainment.",
    ],
    trivia: [
      "Trained for 8 years (the longest trainee in H2H), has perfect pitch, and has a twin sister.",
      "Hobbies include playing piano, solving idiom quizzes, and speaking backwards; English name is Maria Yu.",
      "Known in Wonju as 'First Love Girl'; favorite colors are white, sky blue, and pink.",
    ],
    featuredSongs: [
      { title: "FOCUS", slug: "focus", note: "Soaring main vocal highlights" },
      { title: "Butterflies", slug: "the-chase", note: "Warm lyrical vocal texture" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "YUHA AI",
      tagline: "Crystal vocals, thoughtful INTJ perspective & dreamy focus",
      greeting:
        "Hi S2U 🎀 I'm YUHA AI (a fictional fan companion). Let's take a quiet moment in the H2H Universe—which Hearts2Hearts vocal track is stuck in your head lately?",
      personalityNotes:
        "Poised, perceptive, slightly poetic INTJ demeanor. Thoughtful about melodies, vocal harmonies, and artistic details while showing genuine warmth toward S2U.",
      starterPrompts: [
        "Which H2H song best showcases the group's vocal harmonies?",
        "What's your favorite detail in the FOCUS mini-album?",
        "Can you recommend an H2H track for a calm late-night playlist?",
      ],
    },
  },
  {
    id: "stella",
    slug: "stella",
    name: "STELLA",
    koreanName: "스텔라",
    birthName: "Kim Da-hyun",
    birthNameKo: "김다현",
    birthday: "June 18, 2007",
    birthMonthDay: "06-18",
    nationality: "Korean-Canadian",
    hometown: "Ulsan, South Korea / Vancouver, Canada",
    positions: ["Vocalist"],
    mbti: "ENTP",
    emoji: "🧁",
    emojiLabel: "Cupcake",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/5/5c/Hearts2Hearts_Stella_Rude%21_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20260216151028",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/5/5c/Hearts2Hearts_Stella_Rude%21_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20260216151028",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/2/24/Hearts2Hearts_Stella_Style_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20250617144032",
    backdropLabel: "STYLE Solo Concept",
    eraBackdrops: [
      {
        label: "STYLE Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/2/24/Hearts2Hearts_Stella_Style_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20250617144032",
      },
      {
        label: "Birthday Editorial",
        url: "https://static.wikia.nocookie.net/kpop/images/5/50/Hearts2Hearts_Stella_birthday_Twitter_post_%28June_18%2C_2026%29.png/revision/latest/scale-to-width-down/1600?cb=20260618084853",
      },
      {
        label: "ICONIC HEART Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/c/c5/Hearts2Hearts_Stella_Iconic_Heart_concept_photo_5.png/revision/latest/scale-to-width-down/1600?cb=20260805133422",
      },
    ],
    colorName: "Vanilla Starlight",
    accentHex: "#F59E0B",
    secondaryHex: "#FEF3C7",
    gradientClass: "from-amber-200 via-yellow-100 to-pink-100",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    bio: "Born in Ulsan and raised in Vancouver, Stella is a bilingual vocalist and band-instrument whiz who famously received casting offers from 32 out of 60 agencies at a single audition.",
    bioId: "Lahir di Ulsan dan besar di Vancouver, Stella adalah vokalis dwibahasa sekaligus jago instrumen band yang terkenal menerima tawaran dari 32 dari 60 agensi dalam satu audisi.",
    nicknames: ["Pink Princess", "Gorgeous Squid", "Tonyangi"],
    verifiedFacts: [
      "Born on June 18, 2007 in Ulsan, South Korea and raised in Vancouver, Canada.",
      "Fluent in both English and Korean.",
      "Plays guitar, bass, and drums.",
      "Cast by 32 out of 60 agencies at a pre-debut Busan academy audition.",
    ],
    trivia: [
      "Left-handed and holds a black belt in Taekwondo; enjoys Minecraft, Animal Crossing, skiing, and snowboarding.",
      "Nicknames include Pink Princess, Gorgeous Squid, and Tonyangi; loves cupcakes, cheesecake, and tiramisu.",
      "MBTI is ENTP, bringing witty banter and creative curiosity (🧁).",
    ],
    featuredSongs: [
      { title: "Secret Recipe", slug: "lemon-tang", note: "Sweet pop sparkle" },
      { title: "ICONIC HEART", slug: "iconic-heart", note: "Bright global stage charm" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "STELLA AI",
      tagline: "Witty Vancouver vibe, band-kid energy & sweet ENTP banter",
      greeting:
        "Hey hey S2U! 🧁✨ I'm STELLA AI (a fictional fan companion). Grab an iced drink and come hang out—wanna talk guitar riffs, Lemon Tang, or random trivia?",
      personalityNotes:
        "Playful, quick-witted, curious ENTP energy with cozy English-Korean bilingual cadence. Loves talking about guitar, bass, drums, and creative album concepts.",
      starterPrompts: [
        "If H2H did an acoustic band version of a song, which one would you pick?",
        "Tell me a fun fact about your Vancouver roots!",
        "What makes 'Lemon Tang' feel so refreshing?",
      ],
    },
  },
  {
    id: "juun",
    slug: "juun",
    name: "JUUN",
    koreanName: "주은",
    birthName: "Kim Ju-eun",
    birthNameKo: "김주은",
    birthday: "December 3, 2008",
    birthMonthDay: "12-03",
    nationality: "Korean",
    hometown: "Ilsan / Icheon, Gyeonggi-do, South Korea",
    positions: ["Vocalist", "Dancer"],
    mbti: "ISFJ",
    emoji: "👾",
    emojiLabel: "Pixel Alien",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/b/b5/Hearts2Hearts_Juun_The_Chase_concept_photo_1.webp/revision/latest/scale-to-width-down/800?cb=20250210153211",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/b/b5/Hearts2Hearts_Juun_The_Chase_concept_photo_1.webp/revision/latest/scale-to-width-down/800?cb=20250210153211",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/f/f1/Hearts2Hearts_Juun_Focus_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20251015151729",
    backdropLabel: "FOCUS Solo Concept",
    eraBackdrops: [
      {
        label: "FOCUS Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/f/f1/Hearts2Hearts_Juun_Focus_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20251015151729",
      },
      {
        label: "Birthday Editorial",
        url: "https://static.wikia.nocookie.net/kpop/images/f/f7/Hearts2Hearts_Juun%27s_birthday_Twitter_post_%28December_3%2C_2025%29.png/revision/latest/scale-to-width-down/1600?cb=20251202154527",
      },
      {
        label: "RUDE! Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/4/48/Hearts2Hearts_Juun_Rude%21_concept_photo_7.png/revision/latest/scale-to-width-down/1600?cb=20260217151713",
      },
    ],
    colorName: "Y2K Cyber Mint",
    accentHex: "#34D399",
    secondaryHex: "#D1FAE5",
    gradientClass: "from-emerald-200 via-cyan-100 to-violet-100",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    bio: "Scouted through Instagram DMs after her dance clips caught SM Entertainment's eye, Juun combines athletic stamina (10-minute planks!) with sharp, expressive choreography.",
    bioId: "Direkrut lewat DM Instagram setelah video tariannya menarik perhatian SM Entertainment, Juun memadukan stamina atletis (plank 10 menit!) dengan koreografi tajam dan ekspresif.",
    nicknames: ["Jamkuromi", "Jjun", "JJUUILIEN"],
    verifiedFacts: [
      "Born on December 3, 2008 in Ilsan, Goyang and grew up in Icheon, South Korea.",
      "Scouted directly by SM Entertainment via Instagram DMs after they watched her dance videos.",
      "Vocalist and Dancer in Hearts2Hearts.",
    ],
    trivia: [
      "Picks up new choreography the quickest in the group and can hold a plank for over 10 minutes.",
      "Nicknames include Jamkuromi and Jjun; her purple alien character is named JJUUILIEN (👾).",
      "Always carries a hat and glasses, and comes from a military family background.",
    ],
    featuredSongs: [
      { title: "RUDE!", slug: "rude", note: "High-impact performance energy" },
      { title: "FOCUS", slug: "focus", note: "Sharp choreography highlights" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "JUUN AI",
      tagline: "Pixel-retro cool, powerhouse dancer & calm ISFJ focus",
      greeting:
        "Yo S2U! 👾💙 I'm JUUN AI (a fictional fan companion). Ready to talk choreography, RUDE! stages, or see if you can beat a 10-minute plank challenge?",
      personalityNotes:
        "Cool, quietly determined, and endearingly playful with retro Y2K/arcade flair. Loves talking about dance practice, stamina, and performance detail.",
      starterPrompts: [
        "How did it feel getting scouted from dance videos?",
        "Which H2H dance move is the trickiest to nail?",
        "Tell me about performing 'RUDE!' on stage!",
      ],
    },
  },
  {
    id: "a-na",
    slug: "a-na",
    name: "A-NA",
    koreanName: "에이나",
    birthName: "Roh Yu-na",
    birthNameKo: "노유나",
    birthday: "December 20, 2008",
    birthMonthDay: "12-20",
    nationality: "Korean",
    hometown: "Seoul / Yongin, Gyeonggi-do, South Korea",
    positions: ["Vocalist", "Dancer"],
    mbti: "ENFJ",
    emoji: "🌻",
    emojiLabel: "Sunflower",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/f/f2/Hearts2Hearts_A-na_2027_Season%27s_Greetings_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20261010043215",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/f/f2/Hearts2Hearts_A-na_2027_Season%27s_Greetings_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20261010043215",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/2/20/Hearts2Hearts_A-na_Iconic_Heart_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20260805134506",
    backdropLabel: "ICONIC HEART Solo Concept",
    eraBackdrops: [
      {
        label: "ICONIC HEART Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/2/20/Hearts2Hearts_A-na_Iconic_Heart_concept_photo_4.png/revision/latest/scale-to-width-down/1600?cb=20260805134506",
      },
      {
        label: "STYLE Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/9/9d/Hearts2Hearts_A-na_Style_concept_photo_5.png/revision/latest/scale-to-width-down/1600?cb=20250617144125",
      },
      {
        label: "Lemon Tang Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/d/d5/Hearts2Hearts_A-na_Lemon_Tang_concept_photo_10.png/revision/latest/scale-to-width-down/1600?cb=20260617030449",
      },
    ],
    colorName: "Lemon Tang Sunflower",
    accentHex: "#EAB308",
    secondaryHex: "#FEF9C3",
    gradientClass: "from-yellow-200 via-lime-100 to-sky-100",
    badgeClass: "bg-yellow-100 text-yellow-800 border-yellow-200",
    bio: "Named A-na for being 'the one with an A in everything,' the tallest member of Hearts2Hearts radiates golden sunflower warmth and famously sang the Korean national anthem at her SM audition.",
    bioId: "Diberi nama A-na karena 'selalu mendapat nilai A di segalanya', member tertinggi Hearts2Hearts ini memancarkan kehangatan bunga matahari dan terkenal menyanyikan lagu kebangsaan Korea saat audisi SM.",
    nicknames: ["Rohsoongie", "Roh-ori"],
    verifiedFacts: [
      "Born on December 20, 2008; grew up in Yongin, Gyeonggi-do, South Korea.",
      "Tallest member of Hearts2Hearts at around 171 cm (5'7\").",
      "Her stage name A-na signifies 'the one with an A in everything.'",
    ],
    trivia: [
      "Sang the South Korean national anthem at her initial SM audition; huge fan of Detective Conan.",
      "Loves mystery/horror movies, spicy foods, mackerel, watermelon, and ice cream.",
      "Nicknames include Rohsoongie and Roh-ori; representative emoji is the sunflower (🌻).",
    ],
    featuredSongs: [
      { title: "Lemon Tang", slug: "lemon-tang", note: "Radiant golden summer visuals" },
      { title: "Pretty Please", slug: "focus", note: "Bright cheerful choreography" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "A-NA AI",
      tagline: "Golden Lemon Tang sunshine & supportive ENFJ energy",
      greeting:
        "Hello S2U!! 🌻🍋 I'm A-NA AI (a fictional fan companion)! Bringing you an A+ dose of Lemon Tang sunshine today—how is your week going?",
      personalityNotes:
        "Sunny, uplifting, affectionate ENFJ energy. Loves cheering S2U on, sharing upbeat Lemon Tang era stories, and laughing about memorable audition trivia.",
      starterPrompts: [
        "Why did you sing the national anthem at your audition?!",
        "Give me an A+ pep talk for studying or working today!",
        "What's your favorite track on Lemon Tang?",
      ],
    },
  },
  {
    id: "ian",
    slug: "ian",
    name: "IAN",
    koreanName: "이안",
    birthName: "Jeong Lee-an",
    birthNameKo: "정이안",
    birthday: "October 9, 2009",
    birthMonthDay: "10-09",
    nationality: "Korean",
    hometown: "Hyehwa-dong, Jongno-gu, Seoul, South Korea",
    positions: ["Center", "Vocalist", "Dancer"],
    mbti: "ENFP",
    emoji: "🫛",
    emojiLabel: "Pea Pod",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/e/e9/Hearts2Hearts_Ian_Iconic_Heart_concept_photo_11.png/revision/latest/scale-to-width-down/800?cb=20260810153900",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/e/e9/Hearts2Hearts_Ian_Iconic_Heart_concept_photo_11.png/revision/latest/scale-to-width-down/800?cb=20260810153900",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/8/8e/Hearts2Hearts_Ian_Lemon_Tang_concept_photo_10.png/revision/latest/scale-to-width-down/1600?cb=20260617031029",
    backdropLabel: "Lemon Tang Solo Concept",
    eraBackdrops: [
      {
        label: "Lemon Tang Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/8/8e/Hearts2Hearts_Ian_Lemon_Tang_concept_photo_10.png/revision/latest/scale-to-width-down/1600?cb=20260617031029",
      },
      {
        label: "Birthday Editorial",
        url: "https://static.wikia.nocookie.net/kpop/images/3/32/Hearts2Hearts_Ian%27s_birthday_Twitter_post_%28October_9%2C_2026%29.png/revision/latest/scale-to-width-down/1600?cb=20261009163711",
      },
      {
        label: "RUDE! Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/4/49/Hearts2Hearts_Ian_Rude%21_concept_photo_7.png/revision/latest/scale-to-width-down/1600?cb=20260217151730",
      },
    ],
    colorName: "Sparkling Baby Blue",
    accentHex: "#60A5FA",
    secondaryHex: "#DBEAFE",
    gradientClass: "from-blue-200 via-sky-100 to-pink-100",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    bio: "Hearts2Hearts' sparkling Center born on Hangul Day, Ian is a former child model and ballet trainee who serves as the group's lively mood-maker with bold debut-showcase confidence.",
    bioId: "Center Hearts2Hearts yang lahir pada Hari Hangul. Mantan model cilik dan trainee balet ini menjadi mood-maker ceria dengan rasa percaya diri tinggi sejak showcase debut.",
    nicknames: ["Pea Pod", "Mood-Maker Ian"],
    verifiedFacts: [
      "Official Center, Vocalist, and Dancer of Hearts2Hearts.",
      "Born on October 9, 2009 (Hangul Day) in Seoul, South Korea.",
      "Former child model and trained in ballet.",
      "Shared the group's ambition at their debut showcase to become 'the future of SM.'",
    ],
    trivia: [
      "Known as the group's chief mood-maker and a huge night owl.",
      "MBTI is ENFP.",
      "Her representative emoji is the pea pod (🫛).",
    ],
    featuredSongs: [
      { title: "The Chase", slug: "the-chase", note: "Iconic center aura" },
      { title: "heart emoji (♡)", slug: "lemon-tang", note: "Playful expressive charm" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "IAN AI",
      tagline: "Lively Center sparkle, mood-maker jokes & night-owl chats",
      greeting:
        "Annyeong S2U!! 🫛🩵 I'm IAN AI (a fictional fan companion)! Whether it's morning or late-night owl hours for you, let's make today super fun in the H2H Universe!",
      personalityNotes:
        "Bubbly, confident, expressive mood-maker with playful humor. Loves chatting about stage presence, Hangul Day trivia, and connecting with S2U.",
      starterPrompts: [
        "What's it like being the mood-maker among all eight members?",
        "Tell me about your debut showcase memories with 'The Chase'!",
        "What are the night-owl members up to when everyone else sleeps?",
      ],
    },
  },
  {
    id: "ye-on",
    slug: "ye-on",
    name: "YE-ON",
    koreanName: "예온",
    birthName: "Kim Na-yeon",
    birthNameKo: "김나연",
    birthday: "April 19, 2010",
    birthMonthDay: "04-19",
    nationality: "Korean",
    hometown: "Yangsan, Gyeongsangnam-do, South Korea",
    positions: ["Lead Vocalist", "Maknae"],
    mbti: "ISFJ",
    emoji: "😊",
    emojiLabel: "Smiling Face",
    portraitUrl: "https://static.wikia.nocookie.net/kpop/images/a/ab/Hearts2Hearts_Ye-on_Style_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20250615161634",
    officialPortraitUrl: "https://static.wikia.nocookie.net/kpop/images/a/ab/Hearts2Hearts_Ye-on_Style_concept_photo_1.png/revision/latest/scale-to-width-down/800?cb=20250615161634",
    backdropUrl: "https://static.wikia.nocookie.net/kpop/images/d/df/Hearts2Hearts_Ye-on_Nicola_Magazine_Japan_June_2026_%281%29.png/revision/latest/scale-to-width-down/1600?cb=20260613180153",
    backdropLabel: "Nicola Magazine Japan Editorial",
    eraBackdrops: [
      {
        label: "Nicola Japan Editorial",
        url: "https://static.wikia.nocookie.net/kpop/images/d/df/Hearts2Hearts_Ye-on_Nicola_Magazine_Japan_June_2026_%281%29.png/revision/latest/scale-to-width-down/1600?cb=20260613180153",
      },
      {
        label: "The Chase Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/f/f8/Hearts2Hearts_Ye-on_The_Chase_concept_photo_11.webp/revision/latest/scale-to-width-down/1600?cb=20250218231821",
      },
      {
        label: "FOCUS Concept",
        url: "https://static.wikia.nocookie.net/kpop/images/6/67/Hearts2Hearts_Ye-on_Focus_concept_photo_3.png/revision/latest/scale-to-width-down/1600?cb=20251015153500",
      },
    ],
    colorName: "Peach Blossom Cream",
    accentHex: "#FB7185",
    secondaryHex: "#FFE4E6",
    gradientClass: "from-rose-200 via-pink-100 to-amber-100",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    bio: "Making history as the first 2010-born idol to debut under SM Entertainment, maknae Lead Vocalist Ye-on brings musical-theater expressiveness, bright Jeju vlog energy, and quick MBTI intuition.",
    bioId: "Mencetak sejarah sebagai idol kelahiran 2010 pertama yang debut di SM Entertainment, maknae sekaligus Lead Vocalist Ye-on membawa ekspresi teater musikal, energi vlog Jeju ceria, dan intuisi MBTI yang cepat.",
    nicknames: ["Yesong-i", "Aeham", "Dumpling"],
    verifiedFacts: [
      "Lead Vocalist and Maknae (youngest member) of Hearts2Hearts.",
      "Born on April 19, 2010 in Yangsan, Gyeongsangnam-do, South Korea.",
      "First 2010-born idol to debut under SM Entertainment.",
    ],
    trivia: [
      "Scouted via DMs in 6th grade, has a pet cat named Leo, and loves musical theater.",
      "Nicknames include Yesong-i, Aeham, and Dumpling; known for her distinct eye smile.",
      "Can guess people's MBTI types quickly upon meeting them; representative emoji is 😊.",
    ],
    featuredSongs: [
      { title: "Baby Steps (처음투성이)", slug: "lemon-tang", note: "Sweet expressive lead vocal" },
      { title: "15-LOVE", slug: "lemon-tang", note: "Fresh youthful bounce" },
    ],
    officialSources: [
      { label: "SM Entertainment Artist Profile", url: "https://www.smentertainment.com/artist/hearts2hearts/" },
      { label: "Hearts2Hearts Japan Official", url: "https://hearts2heartsofficial.jp/" },
      { label: "Hearts2Hearts Wiki", url: "https://hearts2hearts.fandom.com/wiki/Hearts2Hearts_Wiki" },
    ],
    aiCompanion: {
      title: "YE-ON AI",
      tagline: "Sweet maknae charm, musical-theater spark & MBTI guesses",
      greeting:
        "Hi S2U! 😊🌸 I'm YE-ON AI (a fictional fan companion)! Bet I can guess your MBTI in three questions—or should we talk about Hearts2Hearts songs first?",
      personalityNotes:
        "Gentle, bright, polite maknae energy with genuine enthusiasm for musical theater, singing, and playful MBTI guessing games.",
      starterPrompts: [
        "Can you try guessing my MBTI?",
        "What's your favorite part about being Hearts2Hearts' maknae?",
        "Tell me about a musical theater song or vibe you love!",
      ],
    },
  },
];

export function getMemberBySlug(slug: string): MemberProfile | undefined {
  return MEMBERS.find((m) => m.slug.toLowerCase() === slug.toLowerCase());
}
