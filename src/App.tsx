import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { SunsetSkyline } from './components/SunsetSkyline';
import { AmbientAudioToggle } from './components/ui/ambient-audio-toggle';
import { CountdownLedger } from './components/ui/countdown-ledger';
import NeonLogo from './components/ui/NeonLogo';
import { SpotlightSurface } from './components/ui/spotlight-surface';
import { TiltCard } from './components/ui/tilt-card';
import { EASE_OUT, SPRING_SNAP, SPRING_UI } from './lib/motion';
import {
  EVENT_META,
  FAQS,
  FORMAT_POINTS,
  JUDGING_RUBRIC,
  KEY_FACTS,
  LEADERSHIP_ROLES,
  PRIZE_TIERS,
  SCHEDULE_PHASES,
  SPECIAL_AWARDS,
  SPONSOR_TIERS,
  TRACKS,
  type TrackItem,
} from './data/eventData';

export function App() {
  const [activePhaseId, setActivePhaseId] = useState(SCHEDULE_PHASES[0].id);
  const [activeTrack, setActiveTrack] = useState<TrackItem | null>(null);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const modalRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const currentPhase = SCHEDULE_PHASES.find((p) => p.id === activePhaseId) ?? SCHEDULE_PHASES[0];

  function openTrackModal(track: TrackItem) {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    setActiveTrack(track);
  }

  function closeTrackModal() {
    setActiveTrack(null);
    window.requestAnimationFrame(() => lastTriggerRef.current?.focus());
  }

  useEffect(() => {
    if (!activeTrack) return;
    const modal = modalRef.current;
    if (!modal) return;

    const focusables = () =>
      Array.from(
        modal.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

    focusables()[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveTrack(null);
        window.requestAnimationFrame(() => lastTriggerRef.current?.focus());
        return;
      }
      if (e.key === 'Tab') {
        const els = focusables();
        if (els.length === 0) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTrack]);

  return (
    <MotionConfig reducedMotion="user">
    <div id="top" className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <Navbar />

      <main>
        {/* Hero — Clean centered theatrical poster lockup + GLSL orb + bottom countdown dock */}
        <section className="relative flex min-h-[calc(100svh-72px)] flex-col justify-center overflow-hidden border-b rule-hairline bg-[var(--bg-deep)] px-6 pb-24 pt-14 md:pb-10 lg:px-12 lg:pt-16">
          <SunsetSkyline />

          {/* Centerpiece monumental display title spanning full width */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="relative z-10 mx-auto my-auto flex w-full max-w-[1360px] flex-col items-center py-8 text-center"
          >
            <div className="mb-3 inline-flex max-w-full items-center gap-2 rounded-sm border rule-hairline bg-[var(--bg-overlay)] px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--text-secondary)] sm:px-3.5 sm:text-[10px] sm:tracking-[0.18em]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-coral)]" aria-hidden="true" />
              <span className="truncate">{EVENT_META.subtitle}</span>
            </div>
            <h1 className="sr-only">GHR HACK 3.0</h1>
            <div className="relative mt-2 h-[clamp(8.5rem,23vw,17.5rem)] w-full max-w-[980px] cursor-pointer">
              <NeonLogo
                text="GHR HACK 3.0"
                rows={[
                  {
                    align: 'center',
                    segments: [
                      {
                        text: 'G',
                        fontFamily: "'Neo', sans-serif",
                        fontUrl: './fonts/neo.ttf',
                        fontWeight: 400,
                        scale: 1.5,
                        gapAfter: 18,
                      },
                      {
                        text: 'HR',
                        fontFamily: "'Monday', sans-serif",
                        fontUrl: './fonts/monday.ttf',
                        fontWeight: 400,
                        scale: 1.15,
                      },
                    ],
                  },
                  {
                    align: 'right',
                    gapTop: 22,
                    underline: true,
                    segments: [
                      {
                        text: 'HACK',
                        fontFamily: "'Monday', sans-serif",
                        fontUrl: './fonts/monday.ttf',
                        fontWeight: 400,
                        scale: 0.62,
                        gapAfter: 14,
                      },
                      {
                        text: '3.0',
                        fontFamily: "'Poppins Black Italic', sans-serif",
                        fontUrl: './fonts/poppins-black-italic.ttf',
                        fontWeight: 900,
                        fontStyle: 'italic',
                        scale: 0.56,
                      },
                    ],
                  },
                ]}
                scale={0.92}
                baseColor="#eef2ef"
                colors={[
                  '#e8fff5',
                  '#7efac7',
                  '#2ee59d',
                  '#27b97a',
                  '#178a5b',
                  '#0e5438',
                  '#083222',
                  '#04140e',
                ]}
                heat={0.42}
                radius={1.5}
                softness={0.06}
                swell={0.03}
                idle="drift"
                speed={2}
                igniteOnClick={true}
              />
            </div>
            <p className="mt-4 max-w-3xl rounded-sm bg-[var(--bg-overlay)]/75 px-4 py-1.5 text-sm leading-relaxed text-[var(--text-secondary)] backdrop-blur-sm sm:text-base">
              {EVENT_META.tagline} · {EVENT_META.venueDisplay} · {EVENT_META.prizePoolHeadline} Prize Pool
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <a
                href={EVENT_META.unstopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary chamfer-sm inline-flex items-center gap-2 rounded-none px-6 py-3 text-sm font-medium shadow-[0_0_24px_rgba(46,229,157,0.28)]"
              >
                Register on Unstop
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
              <a
                href="#tracks"
                className="btn-secondary chamfer-sm inline-flex items-center gap-2 rounded-none px-6 py-3 text-sm font-medium"
              >
                View domains
              </a>
            </div>
            <div className="mt-5 inline-flex max-w-full flex-wrap items-center justify-center gap-x-5 gap-y-1 rounded-sm border rule-hairline bg-[var(--bg-overlay)]/88 px-4 py-1.5 font-mono text-[11px] text-[var(--text-secondary)] backdrop-blur-sm">
              {EVENT_META.coOrganizers.map((org) => (
                <span key={org}>{org}</span>
              ))}
            </div>
          </motion.div>

          {/* Bottom-center hairline countdown dock */}
          <div className="relative z-10 mx-auto mt-6 w-full max-w-[600px]">
            <TiltCard maxTilt={3.5}>
              <div className="hud-frame">
                <CountdownLedger
                  targetIso={EVENT_META.targetDateIso}
                  dateLabel={EVENT_META.dateDisplay}
                />
              </div>
            </TiltCard>
          </div>
        </section>

        {/* Facts bar */}
        <section className="border-b rule-hairline bg-[var(--bg)]">
          <div className="mx-auto grid max-w-[1360px] grid-cols-2 divide-x divide-y divide-[var(--rule)] md:grid-cols-4 md:divide-y-0">
            {KEY_FACTS.map((item) => (
              <div key={item.label} className="px-6 py-8 lg:px-10">
                <div className="font-display text-5xl tabular-nums text-[var(--text)] sm:text-6xl">
                  {item.value}
                </div>
                <div className="mt-1 text-sm text-[var(--text-muted)]">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* About */}
        <section id="format" className="mx-auto max-w-[1360px] px-6 py-24 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tracking-[0.08em] text-[var(--accent-coral)]">ACT I · STABILIZATION</p>
              <h2 className="mt-2 font-display text-5xl leading-[0.95] text-[var(--text)]">
                How it runs
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                No custom logins or duplicate portals. Every team registers once on Unstop and builds on campus.
              </p>
            </div>

            <div className="grid gap-4 lg:col-span-8">
              {FORMAT_POINTS.map((point) => (
                <div
                  key={point.index}
                  className="chamfer-card group relative border rule-hairline bg-[var(--bg-card)] p-6 transition-colors duration-150 hover:bg-[var(--bg-card-hover)] sm:grid sm:grid-cols-12 sm:items-baseline sm:gap-4"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[2px] bg-[var(--accent-coral)] opacity-50 transition-opacity duration-150 group-hover:opacity-100"
                  />
                  <span className="font-mono text-xs tabular-nums tracking-[0.08em] text-[var(--accent-coral)] sm:col-span-2">
                    [ P-{point.index} ]
                  </span>
                  <h3 className="mt-2 text-lg font-medium text-[var(--text)] sm:col-span-4 sm:mt-0">{point.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-6 sm:mt-0">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Six domains */}
        <section id="tracks" className="border-t rule-hairline">
          <div className="mx-auto max-w-[1360px] px-6 py-24 lg:px-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.08em] text-[var(--accent-coral)]">ACT II · PATCHWORK REALMS</p>
                <h2 className="mt-2 font-display text-5xl text-[var(--text)]">
                  Six domains
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[var(--text-muted)]">
                Select any track to view sample problem directions and final deliverables.
              </p>
            </div>

            <div className="mt-12 grid gap-px border rule-hairline bg-[var(--rule)] md:grid-cols-2 lg:grid-cols-12">
              {TRACKS.map((track, idx) => {
                // Interlocking asymmetric patchwork-territory spans across 12 columns
                const spanClasses = [
                  'lg:col-span-7',
                  'lg:col-span-5',
                  'lg:col-span-4',
                  'lg:col-span-8',
                  'lg:col-span-6',
                  'lg:col-span-6',
                ];
                const sectorCoords = [
                  '21.01N · 75.56E',
                  '21.02N · 75.58E',
                  '20.99N · 75.55E',
                  '21.00N · 75.59E',
                  '20.98N · 75.57E',
                  '21.03N · 75.54E',
                ];
                const realmPatterns = [
                  'sector-pattern-1',
                  'sector-pattern-2',
                  'sector-pattern-3',
                  'sector-pattern-4',
                  'sector-pattern-5',
                  'sector-pattern-6',
                ];
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => openTrackModal(track)}
                    className={`hud-frame group relative flex min-h-[190px] w-full cursor-pointer flex-col justify-between bg-[var(--bg)] p-6 text-left transition-colors duration-150 hover:bg-[var(--bg-card)] active:bg-[var(--bg-card-hover)] sm:p-8 ${realmPatterns[idx] ?? ''} ${spanClasses[idx] ?? 'lg:col-span-6'}`}
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 border border-transparent transition-colors duration-150 group-hover:border-[var(--accent-coral)]/50"
                    />
                    <div className="flex items-start justify-between gap-4">
                      <span className="font-mono text-xs tabular-nums tracking-[0.08em] text-[var(--accent-coral)]">
                        [ SEC-{track.code} ]
                      </span>
                      <span className="font-mono text-[10px] tabular-nums tracking-[0.08em] text-[var(--text-muted)]">
                        {sectorCoords[idx] ?? '21.00N · 75.56E'}
                      </span>
                    </div>

                    <div className="mt-6">
                      <h3 className="font-display text-3xl leading-[0.95] tracking-wide text-[var(--text)] transition-colors duration-150 group-hover:text-[var(--accent-text)] sm:text-4xl">
                        {track.title}
                      </h3>
                      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                        {track.focus}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t rule-hairline pt-4">
                      <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--text-muted)]">
                        Open brief
                      </span>
                      <ArrowUpRight
                        className="h-4 w-4 text-[var(--text-muted)] transition-all duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--accent-coral)]"
                        strokeWidth={1.5}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section id="schedule" className="border-t rule-hairline bg-[var(--bg-deep)]">
          <div className="mx-auto max-w-[1360px] px-6 py-24 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b rule-hairline pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.08em] text-[var(--accent-coral)]">ACT III · TIME RUNS OUT</p>
                <h2 className="mt-2 font-display text-5xl text-[var(--text)]">
                  36-hour schedule
                </h2>
              </div>

              <div className="flex gap-8" role="tablist" aria-label="Schedule phases">
                {SCHEDULE_PHASES.map((phase) => {
                  const selected = phase.id === activePhaseId;
                  return (
                    <button
                      key={phase.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActivePhaseId(phase.id)}
                      className={`relative cursor-pointer pb-2.5 text-sm transition-colors duration-150 ${
                        selected ? 'text-[var(--text)]' : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                      }`}
                    >
                      {phase.label}
                      {selected && (
                        <motion.span
                          layoutId="schedule-tab-indicator"
                          transition={SPRING_SNAP}
                          className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--accent-coral)]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={currentPhase.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="mt-2"
              >
                <p className="py-4 text-sm text-[var(--text-secondary)]">{currentPhase.dayTitle}</p>
                <div className="relative border-t rule-hairline pt-4">
                  {/* Vertical temporal fracture spine */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-[11px] top-6 w-px bg-gradient-to-b from-[var(--accent-coral)] via-[var(--rule)] to-transparent sm:left-[103px]"
                  />
                  <div className="space-y-3">
                    {currentPhase.slots.map((slot) => {
                      const isAnchor = slot.type === 'Review' || slot.type === 'Finale';
                      return (
                        <div
                          key={`${currentPhase.id}-${slot.time}`}
                          className="chamfer-sm relative grid gap-2 border rule-hairline bg-[var(--bg-card)]/65 py-5 pl-9 pr-5 sm:grid-cols-12 sm:items-baseline sm:pl-5"
                        >
                          <span
                            aria-hidden="true"
                            className={`absolute left-[7px] top-7 h-2.5 w-2.5 rotate-45 border sm:left-[99px] ${
                              isAnchor
                                ? 'border-[var(--accent-coral)] bg-[var(--accent-coral)] shadow-[0_0_10px_rgba(46,229,157,0.55)]'
                                : 'border-[var(--text-muted)] bg-[var(--bg-deep)]'
                            }`}
                          />
                          <span className="font-mono text-sm tabular-nums text-[var(--accent-coral)] sm:col-span-2">
                            {slot.time}
                          </span>
                          <div className="sm:col-span-8 sm:pl-4">
                            <h3 className="text-base font-medium text-[var(--text)]">{slot.title}</h3>
                            <p className="mt-1 text-sm text-[var(--text-muted)]">{slot.detail}</p>
                          </div>
                          <span
                            className={`font-mono text-[11px] uppercase tracking-[0.06em] sm:col-span-2 sm:text-right ${
                              isAnchor ? 'text-[var(--accent-coral)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {slot.type}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* Prizes */}
        <section id="prizes" className="border-t rule-hairline bg-[var(--bg)] py-24">
          <div className="mx-auto max-w-[1360px] px-6 lg:px-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs tracking-[0.08em] text-[var(--accent-coral)]">ACT IV · THE CITADEL</p>
                <h2 className="mt-2 font-display text-5xl text-[var(--text)]">
                  Prizes and special awards
                </h2>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Draft figures pending final HOD and sponsor approval
              </p>
            </div>

            {/* Monolithic stepped podium slabs */}
            <div className="mt-12 grid items-end gap-4 lg:grid-cols-3">
              {PRIZE_TIERS.map((tier, idx) => {
                const heightClass =
                  idx === 0 ? 'lg:min-h-[300px]' : idx === 1 ? 'lg:min-h-[256px]' : 'lg:min-h-[224px]';
                const orderClass = idx === 0 ? 'lg:order-2' : idx === 1 ? 'lg:order-1' : 'lg:order-3';
                return (
                  <TiltCard key={tier.rank} className={orderClass} maxTilt={2.2}>
                    <SpotlightSurface
                      className={`chamfer-card relative flex flex-col justify-between border rule-hairline bg-[var(--bg-card)] p-8 ${heightClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`rift-top-beam absolute inset-x-0 top-0 h-[2px] ${
                          idx === 0 ? 'opacity-100' : 'opacity-45'
                        }`}
                      />
                      <div>
                        <p className="font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-muted)]">
                          Rank {tier.rank} · {tier.title}
                        </p>
                        <div className="mt-3 font-display text-6xl tabular-nums sunset-accent-text">
                          {tier.amount}
                        </div>
                      </div>
                      <ul className="mt-6 space-y-2 border-t rule-hairline pt-4 text-sm text-[var(--text-secondary)]">
                        {tier.perks.map((perk) => (
                          <li key={perk}>{perk}</li>
                        ))}
                      </ul>
                    </SpotlightSurface>
                  </TiltCard>
                );
              })}
            </div>

            <div className="mt-6 grid divide-y divide-[var(--rule)] rounded-none border rule-hairline bg-[var(--bg-deep)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
              {SPECIAL_AWARDS.map((award) => (
                <div key={award.title} className="p-6">
                  <p className="text-sm text-[var(--text)]">{award.title}</p>
                  <p className="mt-2 font-mono text-sm tabular-nums text-[var(--text-secondary)]">
                    {award.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Rubric */}
        <section className="border-t rule-hairline">
          <div className="mx-auto grid max-w-[1360px] gap-12 px-6 py-24 lg:grid-cols-12 lg:px-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs tracking-[0.08em] text-[var(--accent-coral)]">ACT IV · EVALUATION</p>
              <h2 className="mt-2 font-display text-5xl leading-[0.95] text-[var(--text)]">
                100-point rubric
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Shared scoring across faculty and guest jurors. Slide decks carry no weight without a working prototype.
              </p>
            </div>

            <div className="divide-y divide-[var(--rule)] border-y rule-hairline lg:col-span-8">
              {JUDGING_RUBRIC.map((pillar) => {
                const totalSegments = 20;
                const litSegments = Math.round((pillar.weight / 100) * totalSegments);
                return (
                  <div key={pillar.label} className="py-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-medium text-[var(--text)]">{pillar.label}</h3>
                      <span className="font-mono text-sm tabular-nums text-[var(--accent-coral)]">
                        {pillar.weight}%
                      </span>
                    </div>
                    {/* Segmented 5%-per-cell energy output meter */}
                    <div
                      className="mt-3 grid grid-cols-20 gap-1"
                      role="img"
                      aria-label={`${pillar.label}: ${pillar.weight} percent`}
                    >
                      {Array.from({ length: totalSegments }).map((_, segIdx) => {
                        const active = segIdx < litSegments;
                        return (
                          <motion.span
                            key={segIdx}
                            initial={active ? { opacity: 0.15, scaleY: 0.5 } : undefined}
                            whileInView={active ? { opacity: 1, scaleY: 1 } : undefined}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{ duration: 0.25, delay: segIdx * 0.02, ease: EASE_OUT }}
                            className={`h-2.5 w-full ${
                              active
                                ? 'bg-[var(--accent-coral)]'
                                : 'bg-[var(--rule)]'
                            }`}
                          />
                        );
                      })}
                    </div>
                    <p className="mt-2.5 text-sm text-[var(--text-muted)]">{pillar.summary}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Governance & partners */}
        <section className="border-t rule-hairline bg-[var(--bg-deep)]">
          <div className="mx-auto grid max-w-[1360px] gap-16 px-6 py-24 lg:grid-cols-2 lg:px-12">
            <div>
              <p className="font-mono text-xs text-[var(--text-muted)]">06</p>
              <h2 className="mt-2 font-display text-4xl text-[var(--text)]">
                Organizing leads
              </h2>
              <div className="mt-6 divide-y divide-[var(--rule)] border-y rule-hairline">
                {LEADERSHIP_ROLES.map((person) => (
                  <div key={person.role} className="flex flex-col justify-between gap-1 py-4 sm:flex-row sm:items-baseline">
                    <div>
                      <p className="text-sm font-medium text-[var(--text)]">{person.name}</p>
                      <p className="text-xs text-[var(--text-muted)]">{person.department}</p>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{person.role}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="font-mono text-xs text-[var(--text-muted)]">07</p>
              <h2 className="mt-2 font-display text-4xl text-[var(--text)]">
                Sponsorship slots
              </h2>
              <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                *Draft asking ranges pending PR and finance approval
              </p>
              <div className="mt-6 divide-y divide-[var(--rule)] border-y rule-hairline">
                {SPONSOR_TIERS.map((tier) => (
                  <div key={tier.tier} className="flex items-center justify-between py-4">
                    <p className="text-sm font-medium text-[var(--text)]">{tier.tier}</p>
                    <span className="font-mono text-xs text-[var(--text-muted)]">{tier.slots}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="border-t rule-hairline">
          <div className="mx-auto max-w-4xl px-6 py-24">
            <p className="font-mono text-xs text-[var(--text-muted)]">08</p>
            <h2 className="mt-2 font-display text-5xl text-[var(--text)]">
              Common questions
            </h2>

            <div className="mt-10 divide-y divide-[var(--rule)] border-y rule-hairline">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={faq.question}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left"
                    >
                      <span className="text-base font-medium text-[var(--text)]">{faq.question}</span>
                      <Plus
                        className={`h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform duration-150 ${
                          isOpen ? 'rotate-45 text-[var(--accent-coral)]' : ''
                        }`}
                        strokeWidth={1.5}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.14 }}
                        >
                          <p className="pb-5 pr-8 text-sm leading-relaxed text-[var(--text-secondary)]">
                            {faq.answer}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Closing CTA */}
        <section className="border-t rule-hairline bg-[var(--bg-deep)] py-20">
          <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-8 px-6 lg:flex-row lg:items-end lg:px-12">
            <div>
              <p className="text-sm text-[var(--text-muted)]">{EVENT_META.dateDisplay}</p>
              <h2 className="mt-2 font-display text-6xl text-[var(--text)]">
                Ready to build at GHR Campus?
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={EVENT_META.unstopUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary inline-flex items-center gap-2 px-6 py-3 text-sm font-medium"
              >
                Register on Unstop
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
              <a
                href="#tracks"
                className="btn-secondary inline-flex items-center gap-2 px-6 py-3 text-sm font-medium"
              >
                View tracks
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t rule-hairline bg-[var(--bg)] pb-20 pt-8 sm:py-8">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center sm:pr-20 lg:px-12 lg:pr-24">
          <div>
            <span className="font-display text-2xl tracking-wide text-[var(--text)]">
              {EVENT_META.name}
            </span>
            <span className="ml-3 text-xs text-[var(--text-muted)]">
              {EVENT_META.departmentLine} · Registrations on Unstop
            </span>
          </div>

          <a
            href={`mailto:${EVENT_META.contactEmail}`}
            className="font-mono text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--text)]"
          >
            {EVENT_META.contactEmail}
          </a>
        </div>
      </footer>

      {/* Track detail modal */}
      <AnimatePresence>
        {activeTrack && (
          <div
            className="fixed inset-0 z-[70] flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="track-detail-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={closeTrackModal}
              className="absolute inset-0 bg-black/80"
            />
            <motion.div
              ref={modalRef}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              transition={SPRING_UI}
              className="relative z-10 w-full max-w-xl rounded-xl border rule-hairline bg-[var(--bg-overlay)] p-6 shadow-2xl backdrop-blur-xl sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b rule-hairline pb-4">
                <div>
                  <span className="font-mono text-xs tabular-nums text-[var(--accent-coral)]">
                    Track {activeTrack.code}
                  </span>
                  <h2 id="track-detail-title" className="mt-1 font-display text-4xl text-[var(--text)]">
                    {activeTrack.title}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close track details"
                  onClick={closeTrackModal}
                  className="cursor-pointer rounded-md border rule-hairline p-2 text-[var(--text-secondary)] hover:border-[var(--accent-coral)] hover:text-[var(--text)]"
                >
                  <X className="h-4 w-4" strokeWidth={1.5} />
                </button>
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">{activeTrack.description}</p>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div>
                  <h3 className="text-xs font-medium text-[var(--text)]">Sample directions</h3>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {activeTrack.sampleChallenges.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-medium text-[var(--text)]">Deliverables</h3>
                  <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-[var(--text-muted)]">
                    {activeTrack.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-end gap-3 border-t rule-hairline pt-5">
                <button
                  type="button"
                  onClick={closeTrackModal}
                  className="btn-secondary cursor-pointer px-4 py-2 text-sm font-medium"
                >
                  Close
                </button>
                <a
                  href={EVENT_META.unstopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-1.5 px-5 py-2 text-sm font-medium"
                >
                  Apply on Unstop
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AmbientAudioToggle />
    </div>
    </MotionConfig>
  );
}

export default App;
