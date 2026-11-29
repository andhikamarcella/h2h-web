# H2H UNIVERSE — Hearts2Hearts Ultimate Fan Experience

**EIGHT HEARTS. ONE UNIVERSE. INFINITE CONNECTIONS.**

A Lemon Tang × Frutiger Aero × Y2K digital scrapbook platform dedicated to **Hearts2Hearts (하츠투하츠)** and **S2U**, built with **Next.js 16**, **TypeScript**, **Tailwind CSS v4**, and the official **Google Gen AI SDK (`@google/genai`)**.

---

## Features

- **Cinematic Entrance & Homepage (`/`)**: Reduced-motion-respecting welcome intro with skip option, Lemon Tang era hero spotlight, 8-member collectible strip, multi-platform media deck, and bento highlights.
- **Heartflix Streaming Experience (`/watch`, `/watch/series/[slug]`, `/watch/player/[videoId]`)**: Dedicated Netflix-inspired dark (`#141414`) streaming interface featuring all 6 official Hearts2Hearts series (*Hearts Chase*, *Two Three H2H*, *S2cret Diary*, *Crunchy Hearts*, *BH2ND*, and *Solo & Unit Member Vlogs*) via YouTube IFrame Player API, Continue Watching timestamps, Watch It Again completion history, My List watchlist persistence, muted hero/hover previews, and catalog search.
- **Complete 8-Member Photobooks (`/members`, `/members/[slug]`)**: Dedicated interactive profiles and custom collectible digital photobook artwork for **Jiwoo, Carmen, Yuha, Stella, Juun, A-na, Ian, and Ye-on** with favorite persistence.
- **Gemini AI Studio (`/ai`, `/api/chat`)**:
  - **H2H Knowledge Assistant** grounded in verified SM Entertainment & official Hearts2Hearts data with source links.
  - **8 Fictional Member AI Companions** (`JIWOO AI` through `YE-ON AI`) with strict fictional roleplay & age-appropriate guidelines, SSE streaming responses, Markdown rendering, copy/regenerate/clear controls, `localStorage` history, and multilingual auto-detection (`auto`, `en`, `id`, `ko`, `ja`, `zh`, `es`, `fr`).
- **Music & Discography (`/music`, `/music/[slug]`)**: Complete verified discography (`The Chase`, `STYLE`, `Pretty Please`, `FOCUS`, `RUDE!`, `Lemon Tang`, `ICONIC HEART`) with tracklists, SMTOWN MV embeds, and bookmarking.
- **Media Gallery & Photocards (`/gallery`)**: Responsive MV frame gallery with zoomable lightbox + interactive flip photocard binder.
- **H2H Calendar (`/schedule`)**: Monthly calendar inspired by `h2hcalendar.com` with event filters, countdown widget, and timezone toggle.
- **Community & Live Updates (`/community`, `/api/updates`)**: Weverse portal + live cached RSS feed from `@hearts2hearts.official` on YouTube separated from curated milestone archives.
- **Social Media Hub (`/socials`)**: Collectible **H2H Aero Media Deck** switching across YouTube, TikTok, Instagram, and Weverse plus official links.
- **Merchandise Discovery (`/merchandise`)**: Official SMTOWN Global & SMTOWN Japan storefront showcase redirecting directly to official retailers.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Set your server-side Gemini API key (obtain one at [Google AI Studio](https://aistudio.google.com/apikey)):
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-4-hydrogen
   # Optional: enriches /watch episode metadata & dates via YouTube Data API v3
   YOUTUBE_API_KEY=
   ```
   > Never prefix `GEMINI_API_KEY` or `YOUTUBE_API_KEY` with `NEXT_PUBLIC_`. They are read strictly on the server inside `app/api/chat/route.ts` and `lib/watch/youtube-server.ts`.

3. Run the development server:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Deploying to Vercel

1. Push this directory (`h2h-universe`) to GitHub, GitLab, or Bitbucket (or run `npx vercel` inside `h2h-universe`).
2. In the **Vercel Dashboard → Project Settings → Environment Variables**, add:
   - `GEMINI_API_KEY` = your Google Gemini API key
   - `GEMINI_MODEL` = `gemini-4-hydrogen`
3. Deploy! Both `/api/chat` (streaming Node runtime) and `/api/updates` (cached YouTube RSS proxy) are configured for Vercel serverless deployment.

---

## Disclaimer

This is an unofficial fan-crafted project not affiliated with SM Entertainment. Member AI Companions are fictional roleplay experiences powered by Google Gemini and do not represent real communication with the artists.
