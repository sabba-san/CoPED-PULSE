const YT_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Safely extract an 11-character YouTube videoId from any common YouTube URL:
 * - https://www.youtube.com/watch?v=VIDEO_ID&list=...&t=30s
 * - https://youtu.be/VIDEO_ID?si=...
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://www.youtube-nocookie.com/embed/VIDEO_ID
 * - https://www.youtube.com/shorts/VIDEO_ID
 */
export function extractYouTubeVideoId(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0] || '';
      return YT_ID_REGEX.test(seg) ? seg : null;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YT_ID_REGEX.test(vParam)) return vParam;

      const parts = parsed.pathname.split('/').filter(Boolean);
      if (
        parts.length >= 2 &&
        (parts[0] === 'embed' || parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'v')
      ) {
        return YT_ID_REGEX.test(parts[1]) ? parts[1] : null;
      }
    }
  } catch {
    // Fallback regex for non-standard strings
    const match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (match && YT_ID_REGEX.test(match[1])) return match[1];
  }

  return null;
}

export function buildYouTubeWatchUrl(videoId) {
  if (!videoId || !YT_ID_REGEX.test(videoId)) return '';
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function buildYouTubeEmbedUrl(videoId, { autoplay = false } = {}) {
  if (!videoId || !YT_ID_REGEX.test(videoId)) return '';
  const params = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
  });
  if (autoplay) {
    params.set('autoplay', '1');
  }
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

export function buildYouTubeThumbUrl(videoId) {
  if (!videoId || !YT_ID_REGEX.test(videoId)) return '';
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
}
