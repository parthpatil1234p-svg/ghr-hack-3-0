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
 * - Zero audio file download (0 kB), zero copyright risk.
 * - Off by default; never autoplays even if previously opted in.
 * - Smooth 500ms fade in/out to gain 0.25.
 * - Pauses automatically when tab is hidden.
 *
 * To swap in a licensed royalty-free MP3 later, drop it at public/audio/ambient-loop.mp3
 * and update LICENSES.md.
 */
function createAmbientSynth(): SynthGraph {
  const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  const master = ctx.createGain();
  master.gain.value = 0;

  // Warm low-pass filter for a soft sunset dusk pad texture
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 540;
  filter.Q.value = 0.9;

  // Slow breathing modulation on filter cutoff
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.type = 'sine';
  lfo.frequency.value = 0.08;
  lfoGain.gain.value = 180;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);

  // Soft warm major-9th dusk chord (A2, E3, B3, C#4)
  const freqs = [110.0, 164.81, 246.94, 277.18];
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

export function AmbientAudioToggle() {
  const synthRef = useRef<SynthGraph | null>(null);
  const pauseTimerRef = useRef<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const clearPauseTimer = () => {
    if (pauseTimerRef.current !== null) {
      window.clearTimeout(pauseTimerRef.current);
      pauseTimerRef.current = null;
    }
  };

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

  const handleToggle = async () => {
    if (isPlaying) {
      window.localStorage.setItem(STORAGE_KEY, 'off');
      pauseWithFade(false);
      return;
    }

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
      window.localStorage.setItem(STORAGE_KEY, 'on');
    } catch {
      setIsPlaying(false);
      window.localStorage.setItem(STORAGE_KEY, 'off');
    }
  };

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && isPlaying) {
        pauseWithFade(true);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [isPlaying, pauseWithFade]);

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

  const label = isPlaying ? 'Pause ambient music' : 'Play ambient music';

  return (
    <button
      type="button"
      onClick={() => void handleToggle()}
      aria-label={label}
      aria-pressed={isPlaying}
      title={label}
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
