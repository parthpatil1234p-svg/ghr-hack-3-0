import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { SPRING_SNAP } from '../../lib/motion';
import { SpotlightSurface } from './spotlight-surface';

interface CountdownLedgerProps {
  targetIso: string;
  dateLabel: string;
  note: string;
}

function RollingDigit({ value }: { value: string }) {
  return (
    <span className="relative inline-flex h-[1.08em] w-[0.58em] justify-center overflow-hidden tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: '60%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-60%', opacity: 0 }}
          transition={SPRING_SNAP}
          className="inline-block will-change-transform"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function CountdownUnit({ label, value }: { label: string; value: number }) {
  const padded = String(value).padStart(2, '0');
  return (
    <div className="flex flex-col items-center px-2 py-6 sm:px-3">
      <div
        className="flex items-center font-display text-[2.8rem] leading-none tracking-normal text-[var(--text)] sm:text-[3.35rem]"
        aria-label={`${value} ${label}`}
      >
        <RollingDigit value={padded[0]} />
        <RollingDigit value={padded[1]} />
      </div>
      <span className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">{label}</span>
    </div>
  );
}

export function CountdownLedger({ targetIso, dateLabel, note }: CountdownLedgerProps) {
  const targetTime = useMemo(() => new Date(targetIso).getTime(), [targetIso]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const diff = Math.max(0, targetTime - now);
  const isLive = diff === 0;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  // Subtle 90-day approach indicator
  const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
  const progress = isLive ? 100 : Math.min(100, Math.max(4, ((ninetyDaysMs - diff) / ninetyDaysMs) * 100));

  return (
    <SpotlightSurface className="rounded-xl border rule-hairline bg-[var(--bg-overlay)] lg:col-span-4">
      {/* Header row with live indicator */}
      <div className="flex items-center justify-between border-b rule-hairline px-5 py-3">
        <span className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[var(--accent-aqua)]"
          />
          {isLive ? 'Event live' : 'Kickoff countdown'}
        </span>
        <span className="font-mono text-[11px] text-[var(--text-muted)]">IST · UTC+5:30</span>
      </div>

      {isLive ? (
        <div className="px-5 py-10 text-center">
          <p className="font-display text-5xl tracking-wide text-[var(--accent-text)]">Sprint is live</p>
          <p className="mt-2 text-xs text-[var(--text-muted)]">{dateLabel}</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 divide-x divide-[var(--rule)]">
          <CountdownUnit label="Days" value={days} />
          <CountdownUnit label="Hours" value={hours} />
          <CountdownUnit label="Mins" value={minutes} />
          <CountdownUnit label="Secs" value={seconds} />
        </div>
      )}

      {/* Subtle hairline progress bar toward kickoff */}
      <div className="h-[2px] w-full bg-[var(--rule)]" aria-hidden="true">
        <div
          className="h-full bg-gradient-to-r from-[#ffb020] via-[#ff6a2b] to-[#3fe0d0] transition-[width] duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Footer note */}
      <div className="space-y-1.5 px-5 py-3.5">
        <p className="font-mono text-[11px] text-[var(--text-secondary)]">{dateLabel}</p>
        <p className="text-xs leading-relaxed text-[var(--text-muted)]">{note}</p>
      </div>
    </SpotlightSurface>
  );
}
