export interface RealtimeKoreaSnapshot {
  fetchedAtIso: string;
  kstDateText: string;
  kstTimeText: string;
  kstHour: number;
  kstDayPartId: string;
  kstDayPartEn: string;
  koreanSeasonId: string;
  koreanSeasonEn: string;
  seoulWeather: {
    tempC: number;
    feelsLikeC: number;
    conditionId: string;
    conditionEn: string;
    windKmh: number;
    live: boolean;
  };
  latestUploads: { title: string; publishedAt: string }[];
  latestNews: { title: string; publishedAt: string; source: string }[];
}

const YOUTUBE_CHANNEL_ID = "UC7Q3HUnJA3nvjZR2JeMn2Cw";
const CHANNEL_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
const SEOUL_WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast?latitude=37.5665&longitude=126.9780&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Asia%2FSeoul";
const H2H_NEWS_RSS_URL =
  "https://news.google.com/rss/search?q=Hearts2Hearts+OR+%ED%95%98%EC%B8%A0%ED%88%AC%ED%95%98%EC%B8%A0+OR+%22Hearts2Hearts+Weverse%22&hl=en-US&gl=US&ceid=US:en";

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

let weatherCache: CacheEntry<RealtimeKoreaSnapshot["seoulWeather"]> | null = null;
let feedCache: CacheEntry<{
  uploads: RealtimeKoreaSnapshot["latestUploads"];
  news: RealtimeKoreaSnapshot["latestNews"];
}> | null = null;

function describeWmoCode(code: number): { id: string; en: string } {
  if (code === 0) return { id: "Cerah", en: "Clear sky" };
  if (code <= 3) return { id: "Cerah berawan", en: "Partly cloudy" };
  if (code === 45 || code === 48) return { id: "Berkabut", en: "Foggy" };
  if (code >= 51 && code <= 67) return { id: "Hujan ringan / gerimis", en: "Drizzle / Rain" };
  if (code >= 71 && code <= 77) return { id: "Bersalju", en: "Snowing" };
  if (code >= 80 && code <= 82) return { id: "Hujan deras", en: "Rain showers" };
  if (code >= 85 && code <= 86) return { id: "Hujan salju", en: "Snow showers" };
  if (code >= 95) return { id: "Badai petir", en: "Thunderstorm" };
  return { id: "Berawan", en: "Cloudy" };
}

function getKoreanSeason(month: number): { id: string; en: string } {
  if (month === 12 || month <= 2) return { id: "Musim Dingin (Winter)", en: "Winter" };
  if (month >= 3 && month <= 5) return { id: "Musim Semi (Spring)", en: "Spring" };
  if (month >= 6 && month <= 8) return { id: "Musim Panas (Summer)", en: "Summer" };
  return { id: "Musim Gugur (Autumn)", en: "Autumn" };
}

function getDayPart(hour: number): { id: string; en: string } {
  if (hour >= 0 && hour < 5) return { id: "dini hari / larut malam", en: "late night / early hours" };
  if (hour >= 5 && hour < 11) return { id: "pagi", en: "morning" };
  if (hour >= 11 && hour < 15) return { id: "siang", en: "midday / afternoon" };
  if (hour >= 15 && hour < 18) return { id: "sore", en: "late afternoon" };
  if (hour >= 18 && hour < 22) return { id: "malam", en: "evening" };
  return { id: "larut malam", en: "late night" };
}

function decodeXml(str: string): string {
  return str
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .trim();
}

async function fetchSeoulWeather(): Promise<RealtimeKoreaSnapshot["seoulWeather"]> {
  const now = Date.now();
  if (weatherCache && weatherCache.expiresAt > now) {
    return weatherCache.value;
  }
  try {
    const res = await fetch(SEOUL_WEATHER_URL, {
      signal: AbortSignal.timeout(2800),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        apparent_temperature?: number;
        weather_code?: number;
        wind_speed_10m?: number;
      };
    };
    const cur = data.current;
    if (!cur || typeof cur.temperature_2m !== "number") {
      throw new Error("Missing current weather");
    }
    const cond = describeWmoCode(cur.weather_code ?? 2);
    const val: RealtimeKoreaSnapshot["seoulWeather"] = {
      tempC: Math.round(cur.temperature_2m),
      feelsLikeC: Math.round(cur.apparent_temperature ?? cur.temperature_2m),
      conditionId: cond.id,
      conditionEn: cond.en,
      windKmh: Math.round(cur.wind_speed_10m ?? 0),
      live: true,
    };
    weatherCache = { value: val, expiresAt: now + 15 * 60 * 1000 };
    return val;
  } catch {
    return {
      tempC: 2,
      feelsLikeC: 0,
      conditionId: "Sejuk / Berawan",
      conditionEn: "Cool & Cloudy",
      windKmh: 8,
      live: false,
    };
  }
}

async function fetchLiveH2HFeeds(): Promise<{
  uploads: RealtimeKoreaSnapshot["latestUploads"];
  news: RealtimeKoreaSnapshot["latestNews"];
}> {
  const now = Date.now();
  if (feedCache && feedCache.expiresAt > now) {
    return feedCache.value;
  }

  const [ytRes, newsRes] = await Promise.allSettled([
    fetch(CHANNEL_RSS_URL, { signal: AbortSignal.timeout(3000), cache: "no-store" }),
    fetch(H2H_NEWS_RSS_URL, { signal: AbortSignal.timeout(3000), cache: "no-store" }),
  ]);

  const uploads: RealtimeKoreaSnapshot["latestUploads"] = [];
  if (ytRes.status === "fulfilled" && ytRes.value.ok) {
    const xml = await ytRes.value.text();
    const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) ?? [];
    for (const entry of entries.slice(0, 6)) {
      const title = decodeXml(entry.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
      const pub = decodeXml(entry.match(/<published[^>]*>([\s\S]*?)<\/published>/i)?.[1] ?? "");
      if (title) uploads.push({ title, publishedAt: pub.slice(0, 10) });
    }
  }

  const news: RealtimeKoreaSnapshot["latestNews"] = [];
  if (newsRes.status === "fulfilled" && newsRes.value.ok) {
    const xml = await newsRes.value.text();
    const items = xml.match(/<item>[\s\S]*?<\/item>/gi) ?? [];
    for (const item of items.slice(0, 6)) {
      const title = decodeXml(item.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "");
      const pub = decodeXml(item.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] ?? "");
      const source = decodeXml(item.match(/<source[^>]*>([\s\S]*?)<\/source>/i)?.[1] ?? "Web News");
      if (title) news.push({ title, publishedAt: pub.slice(0, 16), source });
    }
  }

  const val = { uploads, news };
  feedCache = { value: val, expiresAt: now + 10 * 60 * 1000 };
  return val;
}

export async function getRealtimeKoreaSnapshot(): Promise<RealtimeKoreaSnapshot> {
  const now = new Date();
  const kstDateText = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Seoul",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(now);
  const kstTimeText = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  const kstHour = Number(kstTimeText.split(":")[0] || "12");
  const kstMonth = Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Seoul",
      month: "numeric",
    }).format(now),
  );

  const dayPart = getDayPart(kstHour);
  const season = getKoreanSeason(kstMonth);

  const [seoulWeather, feeds] = await Promise.all([
    fetchSeoulWeather(),
    fetchLiveH2HFeeds(),
  ]);

  return {
    fetchedAtIso: now.toISOString(),
    kstDateText,
    kstTimeText,
    kstHour,
    kstDayPartId: dayPart.id,
    kstDayPartEn: dayPart.en,
    koreanSeasonId: season.id,
    koreanSeasonEn: season.en,
    seoulWeather,
    latestUploads: feeds.uploads,
    latestNews: feeds.news,
  };
}

/** Detect whether the user's message asks for live/current news, Weverse, charts, schedules, or real-time info. */
export function shouldUseLiveWebSearch(userMessage: string): boolean {
  return /berita|news|terbaru|update|weverse|hari ini|today|sekarang|now|jadwal|schedule|comeback|konser|tour|chart|award|mama|mma|cuaca|weather|seoul|korea|lagi ngapain|barusan|kemarin|minggu ini|bulan ini|live|rilis|release|viral|trending/i.test(
    userMessage,
  );
}
