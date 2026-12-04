export interface VideoQualityOption {
  code: string;
  label: string;
  height: number;
  fps?: number;
}

const QUALITY_ORDER: Record<string, number> = {
  highres: 4320,
  hd2160: 2160,
  hd1440: 1440,
  hd1080: 1080,
  hd720: 720,
  large: 480,
  medium: 360,
  small: 240,
  tiny: 144,
};

function formatQualityLabel(
  code: string,
  rawLabel?: string,
  fps?: number,
): string {
  const fpsSuffix = fps && fps >= 48 ? "60" : "";
  switch (code) {
    case "highres":
      return `4320p${fpsSuffix} 8K`;
    case "hd2160":
      return `2160p${fpsSuffix} 4K`;
    case "hd1440":
      return `1440p${fpsSuffix} QHD`;
    case "hd1080":
      return `1080p${fpsSuffix} Full HD`;
    case "hd720":
      return `720p${fpsSuffix} HD`;
    case "large":
      return "480p SD";
    case "medium":
      return "360p";
    case "small":
      return "240p";
    case "tiny":
      return "144p";
    default:
      return rawLabel || code;
  }
}

interface RawYtFormat {
  mimeType?: string;
  quality?: string;
  qualityLabel?: string;
  height?: number;
  fps?: number;
}

/**
 * Reads YouTube's authoritative ytInitialPlayerResponse.streamingData for a videoId
 * so Heartflix displays the exact resolutions available on YouTube (including 4K 2160p
 * and 1440p QHD when uploaded, or capped at 1080p when max source is 1080p).
 */
export async function getYouTubeVideoQualities(
  videoId: string,
): Promise<VideoQualityOption[]> {
  if (!/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return [];

  try {
    const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
      next: { revalidate: 1800 },
      signal: AbortSignal.timeout(5000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
      },
    });
    if (!res.ok) return [];
    const html = await res.text();
    const match = html.match(
      /var ytInitialPlayerResponse = (\{[\s\S]*?\});(?:var|const|let|<\/script>)/,
    );
    if (!match?.[1]) return [];

    const parsed = JSON.parse(match[1]) as {
      streamingData?: {
        adaptiveFormats?: RawYtFormat[];
        formats?: RawYtFormat[];
      };
    };

    const allFormats = [
      ...(parsed.streamingData?.adaptiveFormats ?? []),
      ...(parsed.streamingData?.formats ?? []),
    ];

    const byCode = new Map<string, VideoQualityOption>();
    for (const fmt of allFormats) {
      if (!fmt.mimeType?.startsWith("video/") || !fmt.quality) continue;
      const height = fmt.height ?? QUALITY_ORDER[fmt.quality] ?? 0;
      const existing = byCode.get(fmt.quality);
      const nextFps = fmt.fps;
      if (!existing || (nextFps ?? 0) > (existing.fps ?? 0)) {
        byCode.set(fmt.quality, {
          code: fmt.quality,
          label: formatQualityLabel(fmt.quality, fmt.qualityLabel, nextFps),
          height,
          fps: nextFps,
        });
      }
    }

    return Array.from(byCode.values()).sort((a, b) => b.height - a.height);
  } catch {
    return [];
  }
}
