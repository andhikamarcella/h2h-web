# Heartflix — H2H UNIVERSE

Stream **Hearts2Hearts (하츠투하츠)** variety series, travel diaries, behind-the-scenes episodes, member vlogs, music videos, and Shorts in a clean Netflix-style app.

---

## Download App (Not PWA)

| Platform | Download | How to Install |
|---|---|---|
| **Android & Google TV** | [**Download APK (v1.1.0)**](https://github.com/andhikamarcella/h2h-web/releases/download/v1.1.0/Heartflix-1.1.0-Android-GoogleTV-Universal.apk) | Open the `.apk` file → allow *Install unknown apps* if asked → tap **Install**. Works right away on Android phones, tablets & Google TV. |
| **Windows PC (64-bit)** | [**Download Setup (.exe) (v1.1.0)**](https://github.com/andhikamarcella/h2h-web/releases/download/v1.1.0/Heartflix-Setup-1.1.0-Windows.exe) | Double-click `.exe` → click **Next** until done → open **Heartflix** from Desktop or Start Menu. |
| **Web (Any Device)** | [**Open h2hweb.vercel.app/watch**](https://h2hweb.vercel.app/watch) | Works in any browser without installing. |

All versions & release notes: [**GitHub Releases**](https://github.com/andhikamarcella/h2h-web/releases/latest)

> **Google TV tip:** Open [github.com/andhikamarcella/h2h-web/releases/latest](https://github.com/andhikamarcella/h2h-web/releases/latest) in TV Browser or the **Downloader** app to install the APK directly on your TV.
>
> **Windows tip:** If SmartScreen appears on first launch, click **More info → Run anyway**.

---

## What's Inside

- **Heartflix (`/watch`)** — Home spotlight with auto-play previews, Continue Watching, Top 7 Series, New Releases, Shorts, Series browser, Search, My List, custom profile photos saved locally on your device, and automatic subtitles (Indonesian, English, Korean, Japanese, Chinese, Spanish, Thai, French, Malay).
- **H2H Universe (`/`)** — Member profiles, discography, gallery, schedule, community updates, socials, and AI companion chat.

---

## Development Setup

```bash
npm install
cp .env.example .env.local
# Add GEMINI_API_KEY (and optional YOUTUBE_API_KEY) to .env.local
npm run dev
```

Build standalone installers locally:

```bash
# Windows Setup Wizard (.exe)
npm run build
npm run app:desktop:build

# Signed Android & Google TV Universal APK
cd android && .\build-apk.ps1 -Release
```

---

## Disclaimer

Unofficial fan-made project, not affiliated with SM Entertainment. All videos stream directly from official YouTube uploads.
