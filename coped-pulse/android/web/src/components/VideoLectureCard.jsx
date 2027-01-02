import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowSquareOut,
  ArrowsOutSimple,
  CircleNotch,
  Play,
  WifiSlash,
} from '@phosphor-icons/react';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeThumbUrl,
  buildYouTubeWatchUrl,
  extractYouTubeClip,
  extractYouTubeVideoId,
  isClipEnded,
  loadYouTubePlayerApi,
} from '../utils/youtube';
import { dueQuestion } from '../data/videoQuestions';
import { VideoQuestion } from './VideoQuestion';
import { useI18n } from '../i18n/I18nContext';

const NO_QUESTIONS = [];
const YT_PLAYING = 1;

/** Closes every full screen layer: YouTube's own button can open a second one on top of the app's. */
async function closeFullscreen() {
  try {
    while (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    // The question still waits under the player.
  }
}

/**
 * In-app responsive 16:9 YouTube player (copedpulse23.apk).
 * - Uses click-to-play facade to avoid eager network load and autoplay noise.
 * - Unmounts cleanly when the parent lesson stage or sub-lesson changes, stopping audio immediately.
 * - Detects offline state and shows a themed fallback card instead of a broken WebView error page.
 * - A link with an `end` time pauses once there, however the learner reached it, and offers Replay and Next under the player.
 * - Checkpoint questions pause the video at their time and show under the player, never over it.
 * - Keeps a secondary "Open in YouTube" link for videos with third-party embedding disabled (Error 150).
 */
export function VideoLectureCard({ url, title, duration, questions = NO_QUESTIONS, onNext }) {
  const { t } = useI18n();
  const videoId = extractYouTubeVideoId(url);
  const clip = extractYouTubeClip(url);
  const watchUrl = videoId ? buildYouTubeWatchUrl(videoId, clip) : url;
  const needsApi = Boolean(clip.end) || questions.length > 0;
  const embedUrl = videoId ? buildYouTubeEmbedUrl(videoId, { autoplay: true, ...clip, withApi: needsApi }) : '';
  const thumbUrl = videoId ? buildYouTubeThumbUrl(videoId) : '';

  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [thumbFailed, setThumbFailed] = useState(false);
  const [clipEnded, setClipEnded] = useState(false);
  const [question, setQuestion] = useState(null);
  const playerFrameRef = useRef(null);
  const iframeRef = useRef(null);
  const playerRef = useRef(null);
  const questionsRef = useRef(questions);
  questionsRef.current = questions;
  const askedRef = useRef(new Set());
  const askedAtRef = useRef(null);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => {
      setIsOnline(false);
      setIsPlaying(false);
      setIsLoaded(false);
    };
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    setIsPlaying(false);
    setIsLoaded(false);
    setThumbFailed(false);
  }, [videoId]);

  useEffect(() => {
    if (!isPlaying || !needsApi) return undefined;
    let cancelled = false;
    let timer = null;
    let ended = false;
    askedRef.current.clear();
    askedAtRef.current = null;
    loadYouTubePlayerApi()
      .then((YT) => {
        if (cancelled) return;
        const player = new YT.Player(iframeRef.current, {
          events: {
            onReady: () => {
              if (cancelled) return;
              playerRef.current = player;
              // The API has no event for playback time or for dragging, so the time is read four times a second.
              timer = setInterval(() => {
                const time = player.getCurrentTime();
                if (askedAtRef.current !== null) {
                  // Playing on from YouTube's own button skips the question.
                  if (player.getPlayerState() !== YT_PLAYING || Math.abs(time - askedAtRef.current) < 1) return;
                  askedAtRef.current = null;
                  setQuestion(null);
                }
                const due = dueQuestion(questionsRef.current, askedRef.current, time);
                if (due) {
                  askedRef.current.add(due.id);
                  askedAtRef.current = time;
                  player.pauseVideo();
                  // The question is under the player, so full screen would hide it.
                  closeFullscreen();
                  setQuestion(due);
                  return;
                }
                if (!clip.end) return;
                const nowEnded = isClipEnded(ended, time, Number(clip.end));
                if (nowEnded === ended) return;
                ended = nowEnded;
                setClipEnded(nowEnded);
                if (nowEnded) player.pauseVideo();
              }, 250);
            },
          },
        });
      })
      .catch(() => {}); // Without the API the video still plays, only without the pause.
    return () => {
      cancelled = true;
      clearInterval(timer);
      playerRef.current?.destroy();
      playerRef.current = null;
      setClipEnded(false);
      setQuestion(null);
    };
  }, [isPlaying, videoId, clip.end, needsApi]);

  const continueVideo = () => {
    askedAtRef.current = null;
    setQuestion(null);
    playerRef.current?.playVideo();
  };

  const replayClip = () => {
    askedRef.current.clear();
    playerRef.current?.seekTo(Number(clip.start || 0), true);
    playerRef.current?.playVideo();
  };

  const requestPlayerFullscreen = () => {
    const el = playerFrameRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen?.();
        return;
      }
      if (el.requestFullscreen) {
        el.requestFullscreen().catch(() => {});
      } else if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
      }
    } catch {
      // Ignore if browser blocks programmatic fullscreen
    }
  };

  const handleFullscreenButton = () => {
    if (!isOnline) return;
    if (!isPlaying) {
      setIsLoaded(false);
      setIsPlaying(true);
      setTimeout(requestPlayerFullscreen, 120);
      return;
    }
    requestPlayerFullscreen();
  };

  if (!watchUrl) return null;

  // Non-YouTube video URL fallback
  if (!videoId) {
    return (
      <div className="rounded-2xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] p-4 flex flex-col gap-3">
        <div className="min-w-0">
          <span className="text-[11px] font-display font-semibold text-[var(--accent-text)] uppercase tracking-wide">
            {t('lesson.videoLecture')}
            {duration ? ` · ${duration}` : ''}
          </span>
          <h3 className="font-display text-[14.5px] font-bold text-[var(--text-primary)] leading-snug mt-0.5">
            {title}
          </h3>
        </div>
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-2"
        >
          <span>{t('lesson.openYoutube')}</span>
          <ArrowSquareOut size={16} weight="bold" aria-hidden="true" />
        </a>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] card-elevated overflow-hidden flex flex-col">
      {/* Header strip */}
      <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <span className="text-[10.5px] font-display font-bold text-[var(--accent-text)] uppercase tracking-wider">
            {t('lesson.videoLecture')}
            {duration ? ` · ${duration}` : ''}
          </span>
          <h3 className="font-display text-[14px] font-bold text-[var(--text-primary)] leading-snug truncate mt-0.5">
            {title}
          </h3>
        </div>
      </div>

      {/* Responsive 16:9 video frame */}
      <div className="px-3">
        {!isOnline ? (
          <div className="aspect-video w-full rounded-2xl overflow-hidden bg-[var(--bg-subtle)] border border-[var(--border-hairline)] px-5 py-4 flex flex-col items-center justify-center text-center gap-2">
            <span className="w-11 h-11 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-secondary)] flex items-center justify-center">
              <WifiSlash size={22} weight="duotone" aria-hidden="true" />
            </span>
            <p className="font-display text-[14px] font-bold text-[var(--text-primary)]">
              {t('lesson.videoOfflineTitle')}
            </p>
            <p className="text-[12.5px] text-[var(--text-secondary)] leading-relaxed max-w-[290px]">
              {t('lesson.videoOfflineBody')}
            </p>
          </div>
        ) : !isPlaying ? (
          <button
            type="button"
            onClick={() => {
              setIsLoaded(false);
              setIsPlaying(true);
            }}
            className="pressable group relative aspect-video w-full rounded-2xl overflow-hidden bg-[#121622] border border-[var(--border-hairline)] text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]"
            aria-label={`${t('lesson.videoTapPlay')}: ${title || ''}`}
          >
            {thumbUrl && !thumbFailed && (
              <img
                src={thumbUrl}
                alt=""
                loading="lazy"
                onError={() => setThumbFailed(true)}
                className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:scale-[1.02] transition-transform duration-300"
              />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(15,23,42,0.35) 0%, rgba(15,23,42,0.72) 100%)',
              }}
            />
            <div className="relative z-10 h-full w-full flex flex-col items-center justify-center gap-2.5 px-4 text-center">
              <span className="w-14 h-14 rounded-full bg-[var(--accent-primary)] text-white shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                <Play size={26} weight="fill" className="ml-0.5" aria-hidden="true" />
              </span>
              <span className="px-3 py-1 rounded-full bg-black/55 backdrop-blur-sm text-white font-display text-[12px] font-semibold">
                {t('lesson.videoTapPlay')}
              </span>
            </div>
          </button>
        ) : (
          <div
            ref={playerFrameRef}
            className="relative aspect-video w-full rounded-[0.75rem] overflow-hidden bg-black border border-[var(--border-hairline)]"
          >
            {!isLoaded && (
              <div className="absolute inset-0 z-10 bg-[#0F172A] flex flex-col items-center justify-center gap-2 text-white/90">
                <CircleNotch size={26} weight="bold" className="animate-spin text-[var(--accent-primary)]" aria-hidden="true" />
                <span className="font-display text-[12px] font-semibold">
                  {t('lesson.videoLoading')}
                </span>
              </div>
            )}
            <iframe
              ref={iframeRef}
              src={embedUrl}
              title={title || t('lesson.videoLecture')}
              className="w-full h-full border-0"
              referrerPolicy="strict-origin-when-cross-origin"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
              allowFullScreen
              onLoad={() => setIsLoaded(true)}
            />
          </div>
        )}
      </div>

      {question && <VideoQuestion key={question.id} question={question} onContinue={continueVideo} />}

      {clipEnded && !question && (
        <div data-testid="clip-ended" className="px-4 pt-3 flex flex-col gap-2.5">
          <p role="status" className="font-display text-[14px] font-semibold text-[var(--text-primary)]">
            {t('lesson.clipEnded')}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              data-action="replay-clip"
              onClick={replayClip}
              className="pressable flex-1 h-11 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-[13.5px] font-semibold flex items-center justify-center gap-2"
            >
              <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
              <span>{t('lesson.replayClip')}</span>
            </button>
            <button
              type="button"
              data-action="clip-next"
              onClick={onNext}
              className="pressable flex-1 h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[13.5px] font-semibold flex items-center justify-center gap-2"
            >
              <span>{t('lesson.clipNext')}</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Footer action bar: real landscape fullscreen button + YouTube fallback */}
      <div className="px-4 py-2.5 flex items-center justify-between gap-2 text-[11.5px] border-t border-[var(--border-hairline)]/60 mt-2.5">
        <button
          type="button"
          onClick={handleFullscreenButton}
          disabled={!isOnline}
          className="pressable inline-flex items-center gap-1.5 min-w-0 truncate font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] disabled:opacity-40 transition-colors"
        >
          <ArrowsOutSimple size={14} weight="bold" className="shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="truncate">
            {isPlaying ? t('lesson.videoFullscreenHint') : t('lesson.videoFallbackHint')}
          </span>
        </button>
        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="pressable shrink-0 font-display font-semibold text-[var(--accent-text)] inline-flex items-center gap-1"
        >
          <span>{t('lesson.openYoutube')}</span>
          <ArrowSquareOut size={13} weight="bold" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
