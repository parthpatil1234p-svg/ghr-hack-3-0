export interface TrackItem {
  id: string;
  code: string;
  title: string;
  focus: string;
  description: string;
  sampleChallenges: string[];
  deliverables: string[];
}

export interface ScheduleSlot {
  time: string;
  title: string;
  detail: string;
  type: 'Ceremony' | 'Sprint' | 'Review' | 'Mentorship' | 'Finale';
}

export interface SchedulePhase {
  id: string;
  label: string;
  dayTitle: string;
  slots: ScheduleSlot[];
}

export interface PrizeTier {
  rank: string;
  title: string;
  amount: string;
  perks: string[];
}

export interface RubricPillar {
  label: string;
  weight: number;
  summary: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TeamRole {
  group: string;
  name: string;
  role: string;
  department: string;
}

/**
 * PR TEAM CONFIGURATION — Single source of truth.
 * Paste live Unstop URL, rulebook PDF link, confirmed dates,
 * coordinator names, and prize figures here after HOD sign-off.
 */
export const EVENT_META = {
  name: 'GHR Hack 3.0',
  subtitle: 'Last Light · A National-Level Hackathon',
  tagline: 'Hold the signal. Build what lasts.',
  lead: 'A 36-hour national-level in-person hackathon at GH Raisoni College of Engineering & Management, Jalgaon. Student teams tackle 30 curated problem statements across 6 domains with live jury demos.',
  hostOrg: 'GDG On Campus · GHRCEM, Jalgaon',
  coOrganizers: [
    'GH Raisoni College of Engineering & Management, Jalgaon',
    'GDG On Campus · GHRCEM, Jalgaon',
    "IIC · Institution's Innovation Council",
  ],
  departmentLine: 'GH Raisoni College of Engineering & Management, Jalgaon',
  targetDateIso: '2027-02-27T09:00:00+05:30',
  dateDisplay: '27 Feb – 1 Mar 2027',
  venueDisplay: 'GH Raisoni, Jalgaon · National Level',
  teamSizeDisplay: '2–4 members',
  entryFeeDisplay: 'Free for shortlisted teams',
  prizePoolHeadline: '₹2,00,000+',
  contactEmail: 'ghrhack@campus.example.edu',
  // Replace with your live published Unstop listing URL once approved by PR.
  unstopUrl: 'https://unstop.com/',
  // Replace with your hosted PDF brochure / rulebook link (Google Drive / CDN / public/).
  rulebookUrl: '',
  // Replace with Discord / WhatsApp announcements invite link.
  communityUrl: 'mailto:ghrhack@campus.example.edu',
  unstopStatusNote: 'Team registrations and round submissions run on Unstop. Check-in details and participation certificates are shared with shortlisted teams.',
};

export const KEY_FACTS = [
  { value: '36h', label: 'Hours Hackathon' },
  { value: '₹2L+', label: 'Prize Pool' },
  { value: '06', label: 'Domains' },
  { value: '30', label: 'Problem Statements' },
];

export const FORMAT_POINTS = [
  {
    index: '01',
    title: 'Registration on Unstop',
    body: 'Zero duplicate accounts. Teams register, submit their initial concept deck, and receive shortlist alerts directly through Unstop.',
  },
  {
    index: '02',
    title: 'Three Graded Checkpoints',
    body: 'Faculty and alumni engineers review scope, architecture, and working progress before final staging lock—no last-hour black boxes.',
  },
  {
    index: '03',
    title: 'Live Stage Demos Only',
    body: 'No slide-only pitches. Finalists run working prototypes live in front of the jury panel for five minutes, followed by three minutes of Q&A.',
  },
];

export const TRACKS: TrackItem[] = [
  {
    id: 'ai-systems',
    code: '01',
    title: 'Field AI & Recon Systems',
    focus: 'Low-connectivity intelligence, triage, and recovery copilots',
    description:
      'Mission: keep critical decisions grounded when bandwidth and time are scarce. Build verified assistants for emergency triage, local-language guidance, or automated field diagnostics.',
    sampleChallenges: [
      'Offline-ready local-language guidance and triage assistant',
      'Automated citation and incident-report verification tool',
      'Low-latency edge vision for campus safety and accessibility',
    ],
    deliverables: ['Working demo or live URL', 'Basic evaluation snapshot', 'Public Git repository'],
  },
  {
    id: 'cloud-devtools',
    code: '02',
    title: 'Grid Continuity & DevTools',
    focus: 'Resilient infrastructure, uptime recovery, and offline sandboxes',
    description:
      'Mission: keep essential services running under pressure. Build tools for CI failure recovery, outage diagnostics, cost telemetry, or low-bandwidth local engineering workflows.',
    sampleChallenges: [
      'Outage & spend anomaly monitor for student cloud deployments',
      'Automated architecture diff reviewer for pull requests',
      'Offline-first API mock sandbox for low-bandwidth labs',
    ],
    deliverables: ['Runnable CLI or web app', 'README setup under 3 minutes', 'System architecture sketch'],
  },
  {
    id: 'cybersecurity',
    code: '03',
    title: 'Signal Defense & Trust',
    focus: 'Hardening endpoints, zero-trust workflows, and threat containment',
    description:
      'Mission: protect shared infrastructure and identity from compromise. Reduce real attack surfaces across student repos, campus portals, and everyday messaging.',
    sampleChallenges: [
      'Secret and dependency leak scanner for Git repositories',
      'Phishing URL and QR payload inspector',
      'Privacy-preserving digital credential verifier',
    ],
    deliverables: ['Short threat model', 'Live defense demo', 'Fix checklist'],
  },
  {
    id: 'fintech-dpg',
    code: '04',
    title: 'Resource Ledger & Public Goods',
    focus: 'Transparent aid distribution, inclusive finance, and civic resilience',
    description:
      'Mission: make scarce funding and civic services traceable and accessible. Improve scholarship access, club treasury audits, or emergency micro-budgeting workflows.',
    sampleChallenges: [
      'Scholarship eligibility and document readiness tracker',
      'Auditable student club budget and supply ledger',
      'Voice-first micro-budgeting tool for first-time earners',
    ],
    deliverables: ['Interactive end-to-end flow', 'Privacy note', 'Adoption estimate'],
  },
  {
    id: 'iot-sustainability',
    code: '05',
    title: 'Biosphere & Energy Survival',
    focus: 'Power rationing, environmental telemetry, and climate adaptation',
    description:
      'Mission: turn sensor data into measurable conservation. Track classroom power waste, hyperlocal heat/air alerts, transit timing, or resource recovery.',
    sampleChallenges: [
      'Occupancy-aware classroom power optimization dashboard',
      'Hyperlocal heatwave and air-quality alert node',
      'Waste-segregation tracking for hostel blocks',
    ],
    deliverables: ['Live telemetry or digital twin', 'Wiring schematic (if hardware)', 'Estimated savings'],
  },
  {
    id: 'open-innovation',
    code: '06',
    title: 'Open Relay',
    focus: 'Self-defined survival-tech and cross-domain engineering missions',
    description:
      'Mission: solve a critical bottleneck outside the five core domains. Bring a verifiable problem statement and ship a working prototype evaluated against the same 100-point rubric.',
    sampleChallenges: [
      'Cross-domain automation solving a measurable campus bottleneck',
      'Local-language productivity tool for students or small businesses',
      'Accessibility-first utility bridging mobile and web workflows',
    ],
    deliverables: ['Working prototype & live demo', 'Problem validation note', 'Public Git repository'],
  },
];

export const SCHEDULE_PHASES: SchedulePhase[] = [
  {
    id: 'day1',
    label: 'Day 01',
    dayTitle: 'Kickoff & Scope Review',
    slots: [
      {
        time: '08:00',
        title: 'Check-In & Lab Allocation',
        detail: 'Team verification, badges, Wi-Fi access, and desk assignment.',
        type: 'Ceremony',
      },
      {
        time: '09:30',
        title: 'Opening Address & Track Briefing',
        detail: 'HOD remarks, judging rubric walkthrough, and code-of-conduct confirmation.',
        type: 'Ceremony',
      },
      {
        time: '11:00',
        title: 'Sprint Clock Starts',
        detail: 'Fresh repositories created and track selection locked.',
        type: 'Sprint',
      },
      {
        time: '16:00',
        title: 'Checkpoint 01 · Architecture',
        detail: 'Mentors verify feasibility, API limits, and core demo milestone.',
        type: 'Review',
      },
      {
        time: '20:30',
        title: 'Dinner & Technical Clinics',
        detail: 'Short working sessions on deployment reliability and UI hygiene.',
        type: 'Mentorship',
      },
    ],
  },
  {
    id: 'overnight',
    label: 'Overnight',
    dayTitle: 'Night Build Window',
    slots: [
      {
        time: '23:30',
        title: 'Midnight Mentor Desk',
        detail: '1:1 debugging support for backend, AI inference, security, and hardware.',
        type: 'Mentorship',
      },
      {
        time: '02:00',
        title: 'Refreshment Break',
        detail: 'Hot beverages, snacks, and quiet rest-zone rotation.',
        type: 'Sprint',
      },
      {
        time: '06:30',
        title: 'Checkpoint 02 · Freeze Prep',
        detail: 'Staging link check, fallback recording, and commit cleanup.',
        type: 'Review',
      },
    ],
  },
  {
    id: 'day2',
    label: 'Day 02',
    dayTitle: 'Evaluations & Finale',
    slots: [
      {
        time: '09:00',
        title: 'Final Unstop Submission Lock',
        detail: 'Repository link, live demo URL, and brief summary uploaded on Unstop.',
        type: 'Review',
      },
      {
        time: '10:30',
        title: 'Track Jury Rounds',
        detail: 'Parallel evaluations across five tracks to select finalists.',
        type: 'Finale',
      },
      {
        time: '14:00',
        title: 'Main Stage Live Demos',
        detail: '5-minute working demo plus 3-minute jury Q&A before HODs and guests.',
        type: 'Finale',
      },
      {
        time: '16:30',
        title: 'Awards & Closing Note',
        detail: 'Prize announcements, participation certificate timeline, and closing photograph.',
        type: 'Ceremony',
      },
    ],
  },
];

export const PRIZE_TIERS: PrizeTier[] = [
  {
    rank: '01',
    title: 'Grand Champion',
    amount: '₹1,00,000*',
    perks: ['Championship Trophy & Merit Certificates', 'Pre-Incubation & Alumni Mentor Hours', 'Campus Spotlight Feature'],
  },
  {
    rank: '02',
    title: 'First Runner-Up',
    amount: '₹60,000*',
    perks: ['Runner-Up Trophy & Certificates', 'Cloud & API Credits', 'Incubation Review Session'],
  },
  {
    rank: '03',
    title: 'Second Runner-Up',
    amount: '₹40,000*',
    perks: ['Second Runner-Up Trophy', 'Developer Tooling Swag', 'Merit Certificates'],
  },
];

export const SPECIAL_AWARDS = [
  { title: 'Best First-Year Team', value: '₹15,000*' },
  { title: 'Best Product Craft', value: '₹12,500*' },
  { title: 'Best All-Women Team', value: '₹12,500*' },
  { title: 'Best Social Impact', value: '₹10,000*' },
];

export const JUDGING_RUBRIC: RubricPillar[] = [
  {
    label: 'Technical Execution',
    weight: 30,
    summary: 'Working code, clean architecture, live stability, and engineering substance.',
  },
  {
    label: 'Problem Fit & Originality',
    weight: 25,
    summary: 'Clear user bottleneck, thoughtful differentiation, and grounded assumptions.',
  },
  {
    label: 'Interface & Demo Clarity',
    weight: 25,
    summary: 'Readable layout, intuitive user flow, and concise live demonstration.',
  },
  {
    label: 'Feasibility & Impact',
    weight: 20,
    summary: 'Realistic rollout path, privacy awareness, and post-event usefulness.',
  },
];

export const LEADERSHIP_ROLES: TeamRole[] = [
  {
    group: 'Faculty',
    name: '[HOD Name — TBD]',
    role: 'Chief Patron',
    department: 'Computer Science & Engineering',
  },
  {
    group: 'Faculty',
    name: '[Faculty Coordinator — TBD]',
    role: 'Convener & Jury Lead',
    department: 'Innovation Cell',
  },
  {
    group: 'Core Team',
    name: '[Tech Lead — TBD]',
    role: 'Platform & Track Lead',
    department: 'GDG on Campus',
  },
  {
    group: 'Core Team',
    name: '[PR & Design Lead — TBD]',
    role: 'Unstop, Outreach & Sponsors',
    department: 'GDG on Campus',
  },
];

export const SPONSOR_TIERS = [
  { tier: 'Title Partner (Stretch)', slots: '₹1L* · 1 slot' },
  { tier: 'Gold Partner', slots: '₹50k* · 2 slots' },
  { tier: 'Track / Silver Partner', slots: '₹10k–25k* · 5 slots' },
  { tier: 'In-Kind & Community', slots: 'Credits / Swag · 6 slots' },
];

export const FAQS: FaqItem[] = [
  {
    question: 'Where do teams register and submit ideas?',
    answer:
      'Team registrations and round submissions run on Unstop. Check-in instructions and participation certificates will be shared with shortlisted teams around the event. This website serves as the information and rulebook hub.',
  },
  {
    question: 'Who is eligible to participate?',
    answer:
      'Undergraduate and postgraduate students from recognized institutions may apply in teams of 2 to 4 members. Inter-department and inter-college teams are allowed.',
  },
  {
    question: 'Is there an entry fee?',
    answer:
      'Idea registration on Unstop is free. Shortlisted teams invited to the offline campus sprint attend at zero entry fee, pending final confirmation in the PR circular.',
  },
  {
    question: 'What originality and IP rules apply?',
    answer:
      'Core code and designs must be produced during the 36-hour sprint. Open-source packages and public APIs are permitted with attribution. Submissions may not use copyrighted brand logos or unlicensed media.',
  },
  {
    question: 'How does the PR team update links and details?',
    answer:
      'Every event field—including unstopUrl, rulebookUrl, dates, prize values, coordinator names, and tracks—lives inside src/data/eventData.ts.',
  },
];
