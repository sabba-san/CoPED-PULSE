/**
 * Robust Media & Video URL Utilities for CoPED PULSE.
 * Safely resolves YouTube, Vimeo, direct video files, and storage documents
 * for embedded in-app playback without redirecting away from the website.
 */

export function safeUrl(url) {
    if (!url || typeof url !== 'string') return null;
    let trimmed = url.trim();
    if (trimmed.startsWith('storage/')) {
        trimmed = '/' + trimmed;
    }
    if (trimmed.startsWith('books/')) {
        trimmed = '/' + trimmed;
    }
    if (trimmed.startsWith('/storage/') || trimmed.startsWith('/books/')) return trimmed;

    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
            return null;
        }
        return parsed.href;
    } catch {
        return null;
    }
}

export function getYouTubeId(url) {
    const safe = safeUrl(url);
    if (!safe) return null;

    try {
        const parsed = new URL(safe);
        const host = parsed.hostname.toLowerCase();

        // 1. Check youtu.be/ID
        if (host === 'youtu.be') {
            const id = parsed.pathname.slice(1).split('/')[0];
            return id && id.length >= 6 ? id : null;
        }

        // 2. Check youtube.com / m.youtube.com
        if (host.includes('youtube.com')) {
            // Check query param ?v=ID or &v=ID
            const vParam = parsed.searchParams.get('v');
            if (vParam) return vParam;

            // Check path formats: /embed/ID, /shorts/ID, /live/ID, /v/ID
            const pathParts = parsed.pathname.split('/').filter(Boolean);
            if (['embed', 'shorts', 'live', 'v'].includes(pathParts[0]) && pathParts[1]) {
                return pathParts[1];
            }
        }
    } catch {
        // Fallback regex if URL parsing encounters an unusual edge case
    }

    const match = safe.match(/(?:youtube\.com\/(?:watch\?.*v=|shorts\/|live\/|embed\/|v\/)|youtu\.be\/)([\w-]{6,12})/i);
    return match?.[1] ?? null;
}

/** The part of the video a lesson plays, from its "?start=67&end=205" link (seconds). */
export function getYouTubeClip(url) {
    const params = new URL(url).searchParams;
    return { start: Number(params.get('start')) || 0, end: Number(params.get('end')) || 0 };
}

/**
 * Whether the clip has ended at this playback `time`. Turning true is the moment to pause.
 * Stays true while the learner watches on, until they go at least a second back into the clip.
 */
export function isClipEnded(wasEnded, time, end) {
    return wasEnded ? time > end - 1 : time >= end;
}

export function getVimeoId(url) {
    const safe = safeUrl(url);
    if (!safe) return null;
    const match = safe.match(/vimeo\.com\/(\d+)/i);
    return match?.[1] ?? null;
}

export function isVideoFile(url) {
    const safe = safeUrl(url);
    if (!safe) return false;
    return /\.(mp4|mov|webm|m4v|ogg)(\?|#|$)/i.test(safe);
}

export function getOfficeFileKind(url) {
    const safe = safeUrl(url) || (typeof url === 'string' ? url.trim() : null);
    if (!safe) return null;
    const match = safe.match(/\.(pptx?|docx?)(\?|#|$)/i);
    if (!match) return null;
    return match[1].toLowerCase().startsWith('ppt') ? 'ppt' : 'doc';
}

export function isOfficeFile(url) {
    return getOfficeFileKind(url) !== null;
}

export function isPdfFile(url, contentType = null) {
    if (contentType === 'pdf') return true;
    const safe = safeUrl(url) || (typeof url === 'string' ? url.trim() : null);
    if (!safe) return contentType === 'file';
    if (isOfficeFile(safe)) return false;
    return /\.pdf(\?|#|$)/i.test(safe) || (contentType === 'file' && !isVideoFile(safe));
}

export function isVideoUrl(url, contentType = null) {
    if (contentType === 'video') return true;
    const safe = safeUrl(url);
    if (!safe) return false;
    return Boolean(getYouTubeId(safe) || getVimeoId(safe) || isVideoFile(safe));
}

export function resolveMediaType(url, contentType = null) {
    if (isPdfFile(url, contentType)) return 'pdf';
    if (isVideoUrl(url, contentType)) return 'video';
    if (contentType === 'embed') return 'embed';
    return 'link';
}

export function formatEmbedUrl(url, origin = '') {
    const safe = safeUrl(url);
    if (!safe) return null;

    const ytId = getYouTubeId(safe);
    if (ytId) {
        const originParam = origin ? `&origin=${encodeURIComponent(origin)}` : '';
        // `end` is left out on purpose: after it, YouTube's Play restarts the whole video. VideoPlayer pauses the clip instead.
        const { start } = getYouTubeClip(safe);
        const startParam = start ? `&start=${start}` : '';
        return `https://www.youtube.com/embed/${ytId}?autoplay=0&rel=0&modestbranding=1&playsinline=1&enablejsapi=1${startParam}${originParam}`;
    }

    const vimeoId = getVimeoId(safe);
    if (vimeoId) {
        return `https://player.vimeo.com/video/${vimeoId}?autoplay=0&dnt=1`;
    }

    return safe;
}

export function fileNameFromUrl(url) {
    try {
        const raw = decodeURIComponent(String(url).split('?')[0].split('/').pop() || '');
        return raw.replace(/^\d+_/, '') || raw || 'attachment';
    } catch {
        return 'attachment';
    }
}
