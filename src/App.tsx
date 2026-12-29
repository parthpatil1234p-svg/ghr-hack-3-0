import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { ArrowUpRight, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { SunsetSkyline } from './components/SunsetSkyline';
import { AmbientAudioToggle } from './components/ui/ambient-audio-toggle';
import { CountdownLedger } from './components/ui/countdown-ledger';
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
        {/* Hero — Full-bleed centered display type + stacked mission card + split CTA + bottom countdown dock */}
        <section className="relative flex min-h-[calc(100svh-72px)] flex-col justify-between overflow-hidden border-b rule-hairline bg-[var(--bg-deep)] px-6 pb-24 pt-10 md:pb-8 lg:px-12 lg:pt-12">
          <SunsetSkyline />

          {/* Top editorial rail: stacked mission card (left) + quick jump links & split CTA (right) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_OUT }}
            className="relative z-10 mx-auto flex w-full max-w-[1360px] flex-col items-start justify-between gap-6 md:flex-row md:items-start"
          >
            {/* Stacked layered mission spotlight card (Figma layout cue) */}
            <a
              href="#tracks"
              className="group relative hidden w-[320px] sm:block"
              aria-label="Explore six survival missions"
            >
              {/* Back stacked offset layer */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-full translate-x-3 translate-y-3 rounded-xl border rule-hairline bg-[var(--bg-card)]/60 backdrop-blur-sm transition-transform duration-200 group-hover:translate-x-4 group-hover:translate-y-4"
              />
              {/* Front card */}
              <div className="relative flex items-center gap-4 rounded-xl border rule-hairline bg-[var(--bg-overlay)] p-3.5 backdrop-blur-xl transition-colors group-hover:border-[var(--accent-coral)]">
                <div
                  aria-hidden="true"
                  className="h-16 w-24 shrink-0 rounded-lg border rule-hairline"
                  style={{
                    background:
                      'linear-gradient(135deg, #090b0a 0%, #121614 42%, #1f8a5b 82%, #2ee59d 100%)',
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                    Active Brief
                  </p>
                  <p className="font-display text-3xl leading-none text-[var(--text)]">06</p>
                  <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                    Missions · 30 Problems
                  </p>
                </div>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border rule-hairline bg-[var(--bg-card)] text-[var(--text)] transition-colors group-hover:border-[var(--accent-coral)] group-hover:text-[var(--accent-coral)]">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
                </span>
              </div>
            </a>

            {/* Right vertical quick-nav + split CTA (Figma layout cue) */}
            <div className="flex w-full flex-col items-start gap-4 md:w-auto md:items-end">
              <div className="hidden flex-col items-end gap-2 font-mono text-xs text-[var(--text-secondary)] md:flex">
                <a href="#tracks" className="transition-colors hover:text-[var(--accent-coral)]">
                  Missions
                </a>
                <a href="#schedule" className="transition-colors hover:text-[var(--accent-coral)]">
                  Schedule
                </a>
                <a href="#prizes" className="transition-colors hover:text-[var(--accent-coral)]">
                  Prizes
                </a>
                <a href="#faq" className="transition-colors hover:text-[var(--accent-coral)]">
                  FAQ
                </a>
              </div>

              {/* Split button + detached arrow square */}
              <div className="flex items-stretch gap-2">
                <a
                  href={EVENT_META.unstopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center px-6 py-3 text-sm font-medium"
                >
                  Register on Unstop
                </a>
                <a
                  href={EVENT_META.unstopUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Unstop registration"
                  className="btn-secondary inline-flex h-[44px] w-[44px] items-center justify-center p-0"
                >
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Centerpiece monumental display title spanning full width */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE_OUT }}
            className="relative z-10 mx-auto my-8 flex w-full max-w-[1360px] flex-col items-center text-center sm:my-10"
          >
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--text-secondary)]">
              {EVENT_META.subtitle}
            </p>
            <h1 className="mt-2 font-display text-[clamp(4.4rem,15.5vw,12rem)] leading-[0.86] tracking-[0.02em] text-[var(--text)] drop-shadow-[0_12px_40px_rgba(0,0,0,0.45)]">
              <span className="whitespace-nowrap">GHR Hack </span>
              <span className="whitespace-nowrap sunset-accent-text">3.0</span>
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {EVENT_META.tagline} · {EVENT_META.venueDisplay} · {EVENT_META.prizePoolHeadline} Prize Pool
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 font-mono text-[11px] text-[var(--text-muted)]">
              {EVENT_META.coOrganizers.map((org) => (
                <span key={org}>{org}</span>
              ))}
            </div>
          </motion.div>

          {/* Bottom-center hairline countdown dock (Figma layout cue) */}
          <div className="relative z-10 mx-auto w-full max-w-[600px]">
            <TiltCard maxTilt={3.5}>
              <CountdownLedger
                targetIso={EVENT_META.targetDateIso}
                dateLabel={EVENT_META.dateDisplay}
              />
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
              <p className="font-mono text-xs text-[var(--text-muted)]">01 · About</p>
              <h2 className="mt-2 font-display text-5xl leading-[0.95] text-[var(--text)]">
                How it runs
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                No custom logins or duplicate portals. Every team registers once on Unstop and builds on campus.
              </p>
            </div>

            <div className="divide-y divide-[var(--rule)] border-y rule-hairline lg:col-span-8">
              {FORMAT_POINTS.map((point) => (
                <div key={point.index} className="grid gap-4 py-8 sm:grid-cols-12 sm:items-baseline">
                  <span className="font-mono text-xs tabular-nums text-[var(--accent-coral)] sm:col-span-1">
                    {point.index}
                  </span>
                  <h3 className="text-lg font-medium text-[var(--text)] sm:col-span-4">{point.title}</h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] sm:col-span-7">{point.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Five tracks */}
        <section id="tracks" className="border-t rule-hairline">
          <div className="mx-auto max-w-[1360px] px-6 py-24 lg:px-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)]">02 · Survival missions</p>
                <h2 className="mt-2 font-display text-5xl text-[var(--text)]">
                  Six domains
                </h2>
              </div>
              <p className="max-w-sm text-sm text-[var(--text-muted)]">
                Select any track to view sample problem directions and final deliverables.
              </p>
            </div>

            <div className="mt-12 divide-y divide-[var(--rule)] border-y rule-hairline">
              {TRACKS.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => openTrackModal(track)}
                  className="group relative grid min-h-[72px] w-full cursor-pointer gap-2 py-6 text-left transition-colors duration-150 hover:bg-[var(--bg-card)] active:bg-[var(--bg-card-hover)] sm:grid-cols-12 sm:items-center sm:px-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[2px] origin-center scale-y-0 bg-[var(--accent-coral)] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-y-100"
                  />
                  <span className="font-mono text-xs tabular-nums text-[var(--accent-coral)] sm:col-span-1">
                    {track.code}
                  </span>
                  <span className="font-display text-3xl tracking-wide text-[var(--text)] transition-colors duration-150 group-hover:text-[var(--accent-text)] sm:col-span-4">
                    {track.title}
                  </span>
                  <span className="text-sm text-[var(--text-secondary)] sm:col-span-5">{track.focus}</span>
                  <span className="flex items-center gap-1 text-sm text-[var(--text-muted)] transition-colors duration-150 group-hover:text-[var(--text)] sm:col-span-2 sm:justify-end">
                    Details
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Schedule */}
        <section id="schedule" className="border-t rule-hairline bg-[var(--bg-deep)]">
          <div className="mx-auto max-w-[1360px] px-6 py-24 lg:px-12">
            <div className="flex flex-col justify-between gap-6 border-b rule-hairline pb-6 lg:flex-row lg:items-end">
              <div>
                <p className="font-mono text-xs text-[var(--text-muted)]">03</p>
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
                <div className="divide-y divide-[var(--rule)] border-t rule-hairline">
                  {currentPhase.slots.map((slot) => (
                    <div
                      key={`${currentPhase.id}-${slot.time}`}
                      className="grid gap-2 py-6 sm:grid-cols-12 sm:items-baseline"
                    >
                      <span className="font-mono text-sm tabular-nums text-[var(--accent-coral)] sm:col-span-2">
                        {slot.time}
                      </span>
                      <div className="sm:col-span-8">
                        <h3 className="text-base font-medium text-[var(--text)]">{slot.title}</h3>
                        <p className="mt-1 text-sm text-[var(--text-muted)]">{slot.detail}</p>
                      </div>
                      <span className="text-xs text-[var(--text-muted)] sm:col-span-2 sm:text-right">
                        {slot.type}
                      </span>
                    </div>
                  ))}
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
                <p className="font-mono text-xs text-[var(--text-muted)]">04</p>
                <h2 className="mt-2 font-display text-5xl text-[var(--text)]">
                  Prizes and special awards
                </h2>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                Draft figures pending final HOD and sponsor approval
              </p>
            </div>

            <TiltCard className="mt-12" maxTilt={2.2}>
              <SpotlightSurface className="rounded-xl border rule-hairline bg-[var(--bg-card)]">
                <div className="grid divide-y divide-[var(--rule)] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
                  {PRIZE_TIERS.map((tier) => (
                    <div key={tier.rank} className="p-8">
                      <p className="text-xs text-[var(--text-muted)]">
                        Rank {tier.rank} · {tier.title}
                      </p>
                      <div className="mt-3 font-display text-6xl tabular-nums sunset-accent-text">
                        {tier.amount}
                      </div>
                      <ul className="mt-6 space-y-2 text-sm text-[var(--text-secondary)]">
                        {tier.perks.map((perk) => (
                          <li key={perk}>{perk}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </SpotlightSurface>
            </TiltCard>

            <div className="mt-6 grid divide-y divide-[var(--rule)] rounded-xl border rule-hairline bg-[var(--bg-deep)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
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
              <p className="font-mono text-xs text-[var(--text-muted)]">05</p>
              <h2 className="mt-2 font-display text-5xl leading-[0.95] text-[var(--text)]">
                100-point rubric
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                Shared scoring across faculty and guest jurors. Slide decks carry no weight without a working prototype.
              </p>
            </div>

            <div className="divide-y divide-[var(--rule)] border-y rule-hairline lg:col-span-8">
              {JUDGING_RUBRIC.map((pillar) => (
                <div key={pillar.label} className="py-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-base font-medium text-[var(--text)]">{pillar.label}</h3>
                    <span className="font-mono text-sm tabular-nums text-[var(--accent-coral)]">
                      {pillar.weight}%
                    </span>
                  </div>
                  <div className="mt-3 h-1 w-full bg-[var(--rule)]">
                    <div
                      className="h-full bg-gradient-to-r from-[#2ee59d] via-[#1f8a5b] to-[#27b97a]"
                      style={{ width: `${pillar.weight * 2.5}%`, maxWidth: '100%' }}
                    />
                  </div>
                  <p className="mt-2.5 text-sm text-[var(--text-muted)]">{pillar.summary}</p>
                </div>
              ))}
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
      <footer className="border-t rule-hairline bg-[var(--bg)] py-8">
        <div className="mx-auto flex max-w-[1360px] flex-col items-start justify-between gap-4 px-6 sm:flex-row sm:items-center lg:px-12">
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
