import { Component, type ReactNode, Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useTheme } from '../../lib/useTheme';

const NeonSunScene = lazy(() => import('./NeonSunScene'));

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

function canUseDesktopWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  // Gate heavy WebGL chunk to desktop fine-pointer viewports so mobile avoids the TBT/TTI hit
  if (!window.matchMedia('(min-width: 1024px) and (pointer: fine)').matches) return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) return false;

  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return false;
  if (conn?.effectiveType && ['slow-2g', '2g', '3g'].includes(conn.effectiveType)) return false;

  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * Zero-JS-overhead SVG tactical horizon backdrop for mobile, reduced-motion,
 * saveData, and pre-hydration paint:
 * - Broken concentric orbital telemetry reticle with degree ticks & crosshair hairlines
 * - Layered obsidian/iron fractured tectonic ridges with forged-emerald fault-line seams
 * - Strictly no sun disc or third-party franchise imagery
 */
function ConvergenceHorizonBackdrop({ theme }: { theme: 'dark' | 'light' }) {
  const isLight = theme === 'light';
  const strokeMain = isLight ? '#157347' : '#2ee59d';
  const strokeDim = isLight ? '#4f5f57' : '#52635b';
  const plateFar = isLight ? '#b7c6be' : '#111a16';
  const plateMid = isLight ? '#8ea097' : '#0b120f';
  const plateNear = isLight ? '#65786f' : '#070b09';

  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id="convergenceSeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeMain} stopOpacity="0.95" />
          <stop offset="65%" stopColor={strokeMain} stopOpacity="0.45" />
          <stop offset="100%" stopColor={strokeMain} stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="convergenceCoreGlow" cx="50%" cy="46%" r="44%">
          <stop offset="0%" stopColor={strokeMain} stopOpacity={isLight ? '0.14' : '0.18'} />
          <stop offset="60%" stopColor={strokeMain} stopOpacity="0.04" />
          <stop offset="100%" stopColor={strokeMain} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Subtle atmospheric field glow (no solid sun disc) */}
      <circle cx="200" cy="184" r="176" fill="url(#convergenceCoreGlow)" />

      {/* Hairline tactical crosshair axis */}
      <line x1="200" y1="20" x2="200" y2="338" stroke={strokeDim} strokeWidth="0.75" strokeDasharray="3 6" opacity="0.5" />
      <line x1="24" y1="184" x2="376" y2="184" stroke={strokeDim} strokeWidth="0.75" strokeDasharray="3 6" opacity="0.45" />

      {/* Broken concentric orbital telemetry reticle arcs */}
      <circle
        cx="200"
        cy="184"
        r="148"
        fill="none"
        stroke={strokeDim}
        strokeWidth="1"
        strokeDasharray="64 24 18 20 88 26"
        opacity="0.65"
        transform="rotate(-24 200 184)"
      />
      <circle
        cx="200"
        cy="184"
        r="116"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.25"
        strokeDasharray="52 38 96 42"
        opacity="0.58"
        transform="rotate(14 200 184)"
      />
      <circle
        cx="200"
        cy="184"
        r="78"
        fill="none"
        stroke={strokeDim}
        strokeWidth="0.85"
        strokeDasharray="24 16 12 18"
        opacity="0.55"
      />

      {/* Cardinal & orbital degree ticks */}
      {[
        [200, 30, 200, 42],
        [200, 326, 200, 338],
        [46, 184, 58, 184],
        [342, 184, 354, 184],
        [95, 79, 104, 88],
        [305, 79, 296, 88],
        [95, 289, 104, 280],
        [305, 289, 296, 280],
      ].map(([x1, y1, x2, y2], idx) => (
        <line
          key={idx}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={idx < 4 ? strokeMain : strokeDim}
          strokeWidth={idx < 4 ? '1.4' : '0.9'}
          opacity={idx < 4 ? '0.82' : '0.55'}
        />
      ))}

      {/* Central vertical convergence rift fracture */}
      <path
        d="M200,72 L196,118 L205,152 L194,196 L204,244 L198,294"
        fill="none"
        stroke="url(#convergenceSeam)"
        strokeWidth="1.6"
        opacity="0.85"
      />

      {/* Layered fractured tectonic plates & glowing fault-line seams */}
      <path
        d="M0,318 L48,266 L108,292 L156,260 L198,308 L244,264 L298,294 L352,258 L400,308 L400,400 L0,400 Z"
        fill={plateFar}
        opacity="0.92"
      />
      <path
        d="M0,336 L66,282 L132,320 L182,346 L236,304 L312,276 L400,330 L400,400 L0,400 Z"
        fill={plateMid}
      />
      <path
        d="M0,358 L74,316 L146,350 L200,368 L264,332 L336,306 L400,352 L400,400 L0,400 Z"
        fill={plateNear}
      />

      {/* Forged-emerald fault-line ridge cracks */}
      <path
        d="M48,266 L108,292 L156,260 L198,308 L244,264 L298,294 L352,258"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1"
        opacity="0.45"
      />
      <path
        d="M66,282 L132,320 L182,346 L236,304 L312,276"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1.4"
        opacity="0.72"
      />
      <path
        d="M182,346 L196,386 M236,304 L252,368 M132,320 L118,376"
        fill="none"
        stroke={strokeMain}
        strokeWidth="1"
        opacity="0.55"
      />
    </svg>
  );
}

export function HeroAccent3D() {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    if (!canUseDesktopWebGL()) return;
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof w.requestIdleCallback === 'function') {
      const id = w.requestIdleCallback(() => setMount3D(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }

    const timeoutId = window.setTimeout(() => setMount3D(true), 1200);
    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !mount3D) return;
    const io = new IntersectionObserver(
      ([entry]) => setIsVisible(entry.isIntersecting),
      { threshold: 0.05 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mount3D]);

  const fallback = <ConvergenceHorizonBackdrop theme={theme} />;

  return (
    <div ref={containerRef} className="relative h-full w-full">
      {mount3D ? (
        <WebGLErrorBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <NeonSunScene active={isVisible} theme={theme} />
          </Suspense>
        </WebGLErrorBoundary>
      ) : (
        fallback
      )}
    </div>
  );
}
