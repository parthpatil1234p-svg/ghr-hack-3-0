import { Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getHeroVideo, subscribeHeroVideo } from '../../lib/heroVideo';

const STORAGE_KEY = 'ghr-hack-ambient-audio';
const TARGET_VOLUME = 0.65;
const FADE_MS = 400;
const FADE_STEP_MS = 25;

function getInitialEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  // New visitors default to ON; only explicit mute ('off') keeps it muted.
  return saved !== 'off';
}

/**
 * Controls the hero `<video>` audio track (`video.muted` / `video.volume`)
 * directly instead of fetching a separate ambient MP3 file.
 * - Video always starts `muted` on load for browser autoplay compliance.
 * - When enabled, fades audio in on the first user gesture outside the button.
 * - Persists the mute/unmute preference in `localStorage`.
 * - Mutes automatically while the tab is hidden.
 */
export function AmbientAudioToggle() {
  const fadeTimerRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [enabled, setEnabled] = useState<boolean>(getInitialEnabled);
  const [isUnmuted, setIsUnmuted] = useState(false);
  const [hasVideo, setHasVideo] = useState<boolean>(() => Boolean(getHeroVideo()));

  const clearFadeTimer = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const fadeVolume = useCallback((video: HTMLVideoElement, target: number, onDone?: () => void) => {
    clearFadeTimer();
    const start = video.volume;
    const delta = target - start;
    const steps = Math.max(1, Math.round(FADE_MS / FADE_STEP_MS));
    let currentStep = 0;

    fadeTimerRef.current = window.setInterval(() => {
      currentStep += 1;
      const next = start + (delta * currentStep) / steps;
      video.volume = Math.min(1, Math.max(0, next));

      if (currentStep >= steps) {
        clearFadeTimer();
        video.volume = Math.min(1, Math.max(0, target));
        onDone?.();
      }
    }, FADE_STEP_MS);
  }, []);

  const unmuteVideo = useCallback(async () => {
    const video = getHeroVideo();
    if (!video) {
      setIsUnmuted(false);
      return;
    }
    try {
      video.volume = 0;
      video.muted = false;
      if (video.paused) {
        await video.play();
      }
      setIsUnmuted(true);
      fadeVolume(video, TARGET_VOLUME);
    } catch {
      video.muted = true;
      setIsUnmuted(false);
    }
  }, [fadeVolume]);

  const muteVideo = useCallback(
    (immediate = false) => {
      const video = getHeroVideo();
      if (!video) {
        setIsUnmuted(false);
        return;
      }
      clearFadeTimer();
      if (immediate) {
        video.volume = 0;
        video.muted = true;
        setIsUnmuted(false);
        return;
      }
      fadeVolume(video, 0, () => {
        video.muted = true;
      });
      setIsUnmuted(false);
    },
    [fadeVolume],
  );

  useEffect(() => {
    return subscribeHeroVideo((video) => {
      setHasVideo(Boolean(video));
      if (!video) {
        clearFadeTimer();
        setIsUnmuted(false);
      } else {
        // Always start muted until user interaction unlocks audio playback.
        video.muted = true;
      }
    });
  }, []);

  // Unmute smoothly on first interaction anywhere outside the mute button.
  useEffect(() => {
    if (!enabled || isUnmuted || !hasVideo) return;

    const unlock = (event: Event) => {
      if (buttonRef.current && event.target instanceof Node && buttonRef.current.contains(event.target)) {
        return;
      }
      void unmuteVideo();
    };

    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [enabled, isUnmuted, hasVideo, unmuteVideo]);

  const handleToggle = () => {
    if (enabled) {
      setEnabled(false);
      window.localStorage.setItem(STORAGE_KEY, 'off');
      muteVideo(false);
    } else {
      setEnabled(true);
      window.localStorage.setItem(STORAGE_KEY, 'on');
      void unmuteVideo();
    }
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && isUnmuted) {
        muteVideo(true);
      } else if (!document.hidden && enabled && getHeroVideo()) {
        void unmuteVideo();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [enabled, isUnmuted, muteVideo, unmuteVideo]);

  useEffect(() => {
    return () => {
      clearFadeTimer();
    };
  }, []);

  const label = enabled ? 'Mute hero video audio' : 'Unmute hero video audio';

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={handleToggle}
      aria-label={label}
      aria-pressed={!enabled}
      title={label}
      className="btn-secondary fixed bottom-5 right-5 z-50 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border rule-hairline bg-[var(--bg-overlay)] text-[var(--text)] shadow-lg backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coral)]"
    >
      {enabled ? (
        <Volume2 className="h-4 w-4 text-[var(--accent-aqua)]" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}
