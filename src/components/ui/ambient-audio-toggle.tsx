import { Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const AUDIO_SRC = './audio/ambient-loop.mp3';
const STORAGE_KEY = 'ghr-hack-ambient-audio';
const TARGET_VOLUME = 0.25;
const FADE_MS = 500;
const FADE_STEP_MS = 25;

function getInitialEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  // New visitors default to ON; only explicit mute ('off') keeps it muted.
  return saved !== 'off';
}

/**
 * Lazy-loaded looping ambient <audio> toggle.
 * - Uses `preload="none"` so the MP3 is never fetched until playback starts.
 * - New visitors default to audio enabled (`enabled === true`), fading in smoothly
 *   on the first user gesture anywhere outside the mute button (autoplay-safe).
 * - Clicking the speaker button mutes/unmutes immediately and persists in localStorage.
 * - Pauses automatically when the tab is hidden.
 */
export function AmbientAudioToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [enabled, setEnabled] = useState<boolean>(getInitialEnabled);
  const [isPlaying, setIsPlaying] = useState(false);

  const clearFadeTimer = () => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
  };

  const ensureAudio = useCallback(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.src = AUDIO_SRC;
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const fadeVolume = useCallback((audio: HTMLAudioElement, target: number, onDone?: () => void) => {
    clearFadeTimer();
    const start = audio.volume;
    const delta = target - start;
    const steps = Math.max(1, Math.round(FADE_MS / FADE_STEP_MS));
    let currentStep = 0;

    fadeTimerRef.current = window.setInterval(() => {
      currentStep += 1;
      const next = start + (delta * currentStep) / steps;
      audio.volume = Math.min(1, Math.max(0, next));

      if (currentStep >= steps) {
        clearFadeTimer();
        audio.volume = Math.min(1, Math.max(0, target));
        onDone?.();
      }
    }, FADE_STEP_MS);
  }, []);

  const startPlayback = useCallback(async () => {
    try {
      const audio = ensureAudio();
      audio.volume = 0;
      await audio.play();
      setIsPlaying(true);
      fadeVolume(audio, TARGET_VOLUME);
    } catch {
      setIsPlaying(false);
    }
  }, [ensureAudio, fadeVolume]);

  const pauseWithFade = useCallback(
    (immediate = false) => {
      const audio = audioRef.current;
      if (!audio) {
        setIsPlaying(false);
        return;
      }
      clearFadeTimer();
      if (immediate) {
        audio.volume = 0;
        audio.pause();
        setIsPlaying(false);
        return;
      }
      fadeVolume(audio, 0, () => {
        audio.pause();
      });
      setIsPlaying(false);
    },
    [fadeVolume],
  );

  // Start smoothly on first interaction anywhere outside the mute button.
  useEffect(() => {
    if (!enabled || isPlaying) return;

    const unlock = (event: Event) => {
      if (buttonRef.current && event.target instanceof Node && buttonRef.current.contains(event.target)) {
        return;
      }
      void startPlayback();
    };

    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [enabled, isPlaying, startPlayback]);

  const handleToggle = () => {
    if (enabled) {
      setEnabled(false);
      window.localStorage.setItem(STORAGE_KEY, 'off');
      pauseWithFade(false);
    } else {
      setEnabled(true);
      window.localStorage.setItem(STORAGE_KEY, 'on');
      void startPlayback();
    }
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && isPlaying) {
        pauseWithFade(true);
      } else if (!document.hidden && enabled && audioRef.current) {
        void startPlayback();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [enabled, isPlaying, pauseWithFade, startPlayback]);

  useEffect(() => {
    return () => {
      clearFadeTimer();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const label = enabled ? 'Mute ambient music' : 'Unmute ambient music';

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
