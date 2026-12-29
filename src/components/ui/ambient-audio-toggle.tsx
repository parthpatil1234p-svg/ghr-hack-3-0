import { Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'ghr-hack-ambient-audio';
const TARGET_VOLUME = 0.25;
const FADE_MS = 500;
const AUDIO_SRC = './audio/ambient-loop.mp3';

/**
 * Opt-in ambient music toggle.
 * - Off by default; never autoplays even if previously opted in.
 * - Creates/loads the <audio preload="none"> element only on first click.
 * - Smooth 500ms fade in/out to volume 0.25.
 * - Pauses automatically when tab is hidden.
 * - Handles missing audio file / play() rejections gracefully.
 */
export function AmbientAudioToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolume = useCallback(
    (audio: HTMLAudioElement, to: number, onDone?: () => void) => {
      cancelFade();
      const from = audio.volume;
      const start = performance.now();

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / FADE_MS);
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * t));
        if (t < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          onDone?.();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const pauseWithFade = useCallback(
    (immediate = false) => {
      const audio = audioRef.current;
      if (!audio) {
        setIsPlaying(false);
        return;
      }
      if (immediate) {
        cancelFade();
        audio.volume = 0;
        audio.pause();
        setIsPlaying(false);
        return;
      }
      fadeVolume(audio, 0, () => {
        audio.pause();
        setIsPlaying(false);
      });
    },
    [cancelFade, fadeVolume]
  );

  const handleToggle = async () => {
    if (isPlaying) {
      window.localStorage.setItem(STORAGE_KEY, 'off');
      pauseWithFade(false);
      return;
    }

    // Lazily create <audio> element on first click only — zero network fetch on page load
    if (!audioRef.current) {
      const audio = new Audio();
      audio.src = AUDIO_SRC;
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = 0;
      audioRef.current = audio;
    }

    const audio = audioRef.current;
    try {
      audio.volume = 0;
      await audio.play();
      setUnavailable(false);
      setIsPlaying(true);
      window.localStorage.setItem(STORAGE_KEY, 'on');
      fadeVolume(audio, TARGET_VOLUME);
    } catch {
      cancelFade();
      audio.volume = 0;
      setIsPlaying(false);
      setUnavailable(true);
      window.localStorage.setItem(STORAGE_KEY, 'off');
    }
  };

  // Pause when tab becomes hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && isPlaying) {
        pauseWithFade(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isPlaying, pauseWithFade]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cancelFade();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [cancelFade]);

  const label = isPlaying ? 'Pause ambient music' : 'Play ambient music';
  const titleText = unavailable
    ? 'Ambient audio file not found at /audio/ambient-loop.mp3'
    : label;

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      aria-label={label}
      aria-pressed={isPlaying}
      title={titleText}
      className="btn-secondary fixed bottom-5 right-5 z-50 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border rule-hairline bg-[var(--bg-overlay)] text-[var(--text)] shadow-lg backdrop-blur-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-coral)]"
    >
      {isPlaying ? (
        <Volume2 className="h-4 w-4 text-[var(--accent-aqua)]" strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4 text-[var(--text-secondary)]" strokeWidth={1.75} aria-hidden="true" />
      )}
    </button>
  );
}
