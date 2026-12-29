import { Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const STORAGE_KEY = 'ghr-hack-ambient-audio';
const TARGET_GAIN = 0.25;
const FADE_SEC = 0.5;

interface SynthGraph {
  ctx: AudioContext;
  master: GainNode;
  oscillators: OscillatorNode[];
  lfo: OscillatorNode;
}

/**
 * 100% original procedural coastal sunset ambient pad (Web Audio API).
 * - New visitors default to audio enabled (`enabled === true`).
 * - Because browsers block audible autoplay before a user gesture, playback fades in
 *   automatically on the visitor's first click/tap/keydown on the page (unless muted).
 * - Clicking the speaker button mutes/unmutes immediately and persists the choice.
 * - Pauses automatically when tab is hidden.
 */
function createAmbientSynth(): SynthGraph {
  const AudioCtx =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  const master = ctx.createGain();
  master.gain.value = 0;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 540;
  filter.Q.value = 0.9;

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  // Deep atmospheric Last Light minor drone chord (A1, E2, A2, C3)
  const freqs = [55.0, 82.41, 110.0, 130.81];
  const oscillators = freqs.map((hz, i) => {
    const osc = ctx.createOscillator();
    const voiceGain = ctx.createGain();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.value = hz;
    osc.detune.value = (i - 1.5) * 4;
    voiceGain.gain.value = i === 0 ? 0.34 : 0.18;
    osc.connect(voiceGain);
    voiceGain.connect(filter);
    osc.start();
    return osc;
  });

  lfo.start();
  filter.connect(master);
  master.connect(ctx.destination);

  return { ctx, master, oscillators, lfo };
}

function getInitialEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  // New visitors default to ON; only explicit mute ('off') keeps it muted
  return saved !== 'off';
}

export function AmbientAudioToggle() {
  const synthRef = useRef<SynthGraph | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [enabled, setEnabled] = useState<boolean>(getInitialEnabled);
  const [isPlaying, setIsPlaying] = useState(false);

  const clearPauseTimer = () => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  };

  const startPlayback = useCallback(async () => {
    try {
      clearPauseTimer();
      if (!synthRef.current) {
        synthRef.current = createAmbientSynth();
      }
      const synth = synthRef.current;
      if (synth.ctx.state === 'suspended') {
        await synth.ctx.resume();
      }
      const now = synth.ctx.currentTime;
      synth.master.gain.cancelScheduledValues(now);
      synth.master.gain.setValueAtTime(synth.master.gain.value, now);
      synth.master.gain.linearRampToValueAtTime(TARGET_GAIN, now + FADE_SEC);
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  }, []);

  const pauseWithFade = useCallback((immediate = false) => {
    const synth = synthRef.current;
    if (!synth) {
      setIsPlaying(false);
      return;
    }
    clearPauseTimer();
    const now = synth.ctx.currentTime;
    synth.master.gain.cancelScheduledValues(now);
    synth.master.gain.setValueAtTime(synth.master.gain.value, now);

    if (immediate) {
      synth.master.gain.setValueAtTime(0, now);
      void synth.ctx.suspend();
      setIsPlaying(false);
      return;
    }

    synth.master.gain.linearRampToValueAtTime(0, now + FADE_SEC);
    pauseTimerRef.current = window.setTimeout(() => {
      void synth.ctx.suspend();
      pauseTimerRef.current = null;
    }, FADE_SEC * 1000 + 20);
    setIsPlaying(false);
  }, []);

  // For new visitors (enabled === true), start smoothly on the first user gesture
  // anywhere on the page outside the mute button itself.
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
      } else if (!document.hidden && enabled && synthRef.current) {
        void startPlayback();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [enabled, isPlaying, pauseWithFade, startPlayback]);

  useEffect(() => {
    return () => {
      clearPauseTimer();
      const synth = synthRef.current;
      if (synth) {
        synth.oscillators.forEach((osc) => osc.stop());
        synth.lfo.stop();
        void synth.ctx.close();
        synthRef.current = null;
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
