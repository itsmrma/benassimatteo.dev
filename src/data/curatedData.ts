export interface FeaturedProject {
  id: string;
  title: string;
  year: string;
  tagline: string;
  description: string;
  stack: string;
  href: string;
  website?: string;
  badge?: string;
  highlight?: boolean;
}

export interface OtherProject {
  id: string;
  name: string;
  desc: string;
  award?: string;
  href?: string;
  isLive?: boolean;
}

export interface PathItem {
  period: string;
  title: string;
  institution: string;
  detail?: string;
}

export interface RecognitionItem {
  placement: string;
  event: string;
  project: string;
  year: string;
}

export interface MilestoneItem {
  id: string;
  year: string;
  title: string;
  subtitle: string;
  description: string;
  stack?: string;
  href?: string;
  isMajor?: boolean;
  isLargest?: boolean;
  isInProgress?: boolean;
  isFinish?: boolean;
}

export const IDENTITY = {
  name: 'Matteo Benassi',
  role: 'Computer Engineering student',
  location: 'Mantova, Italy',
  manifesto:
    'Learning by building things close to the metal — mostly systems software, embedded firmware, and tools I actually use.',
  bio:
    "I study Computer Engineering at the University of Modena and Reggio Emilia, Mantova campus. I co-founded Oxide with Lorenzo Cavallini, write small open-source tools in Rust and C, and I'd like to work on motorsport software one day.",
  cofounder: { name: 'Lorenzo Cavallini', url: 'https://cavallinilorenzo.com' },
  lastUpdated: 'November 2026',
};

export const METRICS = [
  { value: '1st place', label: 'Hack4Water 2026' },
  { value: '2nd place', label: 'SCIoTeM 2026 & 2025' },
  { value: '27.3/30', label: 'average · 125/180 ECTS' },
  { value: '100/100', label: 'high-school diploma' },
];

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'oxide',
    title: 'Oxide',
    year: '2026 · now',
    tagline: 'Co-founder · v1.0 · Open Source',
    description:
      'Open-source desktop terminal app that knows your GitHub Projects: open a Project, run as many plain shells as you like in its folder, and keep files, Issues and pull requests at hand.',
    stack: 'Rust · Tauri 2 · React',
    href: 'https://github.com/getoxide/oxide',
    website: 'https://getoxide.dev',
    badge: 'v1.0 · MIT',
    highlight: true,
  },
  {
    id: 'syncforge',
    title: 'SyncForge',
    year: '2026',
    tagline: 'Audio & subtitle synchronization',
    description:
      'Desktop app and CLI that aligns audio and subtitle tracks with FFT cross-correlation and remuxes MKV files losslessly. Ships with an MCP server.',
    stack: 'Rust · Tauri 2 · FFmpeg',
    href: 'https://github.com/itsmrma/SyncForge',
  },
  {
    id: 'garda-chiese',
    title: 'Garda Chiese Alert',
    year: '2026',
    tagline: '1st place, Hack4Water 2026',
    description:
      'Citizen reporting platform for a 76,645-hectare water basin: GPS, photos and voice reports triaged with PostGIS and Gemini. Built in 72 hours.',
    stack: 'Django · PostGIS · React',
    href: 'https://github.com/cavallinilorenzo/alert-app-garda-chiese',
    badge: '1st place, Hack4Water 2026',
  },
  {
    id: 'stm32',
    title: 'STM32 Smart Garden',
    year: '2026',
    tagline: 'Bare-metal C firmware',
    description:
      'Bare-metal C irrigation firmware for an ARM Cortex-M4: no OS, under 16 KB of SRAM, checks the rain forecast over Wi-Fi before opening the valves.',
    stack: 'C · STM32 · TCP/IP',
    href: 'https://github.com/itsmrma/STM32CentralinaGettiniWiFI',
  },
  {
    id: 'scrobbl',
    title: 'scrobbl.rs',
    year: '2026',
    tagline: 'Self-hosted listening archive & daemon · v1.0',
    description:
      'Single-owner, self-hosted music listening archive and analytics daemon. Collects Spotify listens, imports Spotify & ListenBrainz archives, and lets a local Qwen3.5 2B model answer questions via sandboxed SQL.',
    stack: 'Rust · SQLite WAL · React · Axum',
    href: 'https://github.com/itsmrma/scrobbl-rs',
    website: 'https://scrobblrs.benassimatteo.dev',
    badge: 'v1.0 · GPL-3.0',
  },
];

export const OTHER_PROJECTS: OtherProject[] = [
  {
    id: 'smart-beam',
    name: 'Smart Beam',
    desc: 'predictive maintenance for street lighting',
    award: '2nd, SCIoTeM 2026',
    href: 'https://github.com/cavallinilorenzo/street-lighting-predictive-maintenance',
  },
  {
    id: 'p7m-summarizer',
    name: 'P7M AI Summarizer',
    desc: 'unwraps signed .p7m files, summarizes them',
    award: '2nd, SCIoTeM 2025',
    href: 'https://github.com/itsmrma/hackathon-p7m-ai-summarizer',
  },
  {
    id: 'music-analyzer',
    name: 'Music History Analyzer',
    desc: 'Spotify history explorer',
    href: 'https://spotify-history-analyzer.benassimatteo.dev',
    isLive: true,
  },
  {
    id: 'amd-fan',
    name: 'AMD Fan Control',
    desc: 'GPU fan curves for Windows & Linux',
    href: 'https://github.com/itsmrma/amd-fan-control',
  },
  {
    id: 'viessmann',
    name: 'Viessmann Dashboard',
    desc: 'Home Assistant add-on for a heat pump',
    href: 'https://github.com/itsmrma/viesmann-dashboard-hass',
  },
  {
    id: 'truenas',
    name: 'TrueNAS home lab',
    desc: 'ZFS storage and self-hosted services',
  },
];

export const RECOGNITION: RecognitionItem[] = [
  {
    placement: '1st place',
    event: 'Hack4Water 2026',
    project: 'Garda Chiese Alert',
    year: '2026',
  },
  {
    placement: '2nd place',
    event: 'SCIoTeM 2026',
    project: 'Smart Beam',
    year: '2026',
  },
  {
    placement: '2nd place',
    event: 'SCIoTeM 2025',
    project: 'P7M AI Summarizer',
    year: '2025',
  },
];

export const PATH_ITEMS: PathItem[] = [
  {
    period: '2024 – now',
    title: 'B.Sc. Computer Engineering',
    institution: 'UNIMORE (Mantova campus)',
    detail: '27.3/30 weighted average · 125/180 ECTS · expected graduation 2027',
  },
  {
    period: '2023',
    title: 'IT systems internship',
    institution: 'Novellini S.p.A.',
    detail: 'Enterprise network diagnostics, workstation deployment and systems maintenance',
  },
  {
    period: '2019 – 2024',
    title: 'Diploma in Computer Science',
    institution: 'ITIS "E. Fermi" Mantova',
    detail: 'Final grade: 100/100',
  },
  {
    period: 'Languages',
    title: 'Cambridge B2 First',
    institution: 'English (professional working proficiency) · Italian (native)',
  },
];

export const CONTACTS = {
  email: 'info@benassimatteo.dev',
  privacyEmail: 'privacy@benassimatteo.dev',
  github: 'https://github.com/itsmrma',
  githubUsername: 'itsmrma',
  linkedin: 'https://www.linkedin.com/in/matteo-benassi-bb47b02b0/',
  cvEn: '/cv/CV_Matteo_Benassi_EN.pdf',
  cvIt: '/cv/CV_Matteo_Benassi_IT.pdf',
};

export const CHRONOLOGICAL_MILESTONES: MilestoneItem[] = [
  {
    id: 'm-2019',
    year: '2019',
    title: 'ITIS "E. Fermi"',
    subtitle: 'High School Diploma in Computer Science',
    description: 'Began systems programming journey, C and computer networking fundamentals in Mantova.',
  },
  {
    id: 'm-2023',
    year: '2023',
    title: 'Novellini S.p.A.',
    subtitle: 'IT Systems Internship',
    description: 'Enterprise IT infrastructure, systems support and production hardware diagnosis.',
  },
  {
    id: 'm-2024',
    year: '2024',
    title: 'UNIMORE',
    subtitle: '100/100 Diploma → B.Sc. Computer Engineering',
    description: 'Enrolled at the University of Modena and Reggio Emilia (Mantova campus). 27.3/30 average.',
  },
  {
    id: 'm-2025',
    year: '2025',
    title: 'P7M AI Summarizer',
    subtitle: '2nd place · SCIoTeM 2025',
    description: 'Unwraps legally signed PKCS#7 (.p7m) digital envelopes and summarizes contents with LLMs.',
    href: 'https://github.com/itsmrma',
  },
  {
    id: 'm-stm32',
    year: '2026',
    title: 'STM32 Smart Garden',
    subtitle: 'Bare-Metal Irrigation Controller',
    description: 'Bare-metal C firmware on ARM Cortex-M4: zero OS overhead, <16 KB SRAM, live Wi-Fi forecast polling.',
    stack: 'C · STM32 · TCP/IP',
    href: 'https://github.com/itsmrma/STM32CentralinaGettiniWiFI',
  },
  {
    id: 'm-syncforge',
    year: '2026',
    title: 'SyncForge',
    subtitle: 'Desktop App & CLI & MCP Server',
    description: 'Lossless audio/subtitle alignment using FFT cross-correlation in Rust, with FFmpeg remuxing.',
    stack: 'Rust · Tauri 2 · FFmpeg',
    href: 'https://github.com/itsmrma/SyncForge',
  },
  {
    id: 'm-scrobbl',
    year: '2026',
    title: 'scrobbl.rs',
    subtitle: 'Self-Hosted Listening Archive · v1.0',
    description: 'Single-binary Rust daemon collecting Spotify plays, importing Spotify/ListenBrainz archives, and querying a sandboxed SQLite projection with local AI.',
    stack: 'Rust · React · SQLite',
    href: 'https://github.com/itsmrma/scrobbl-rs',
  },
  {
    id: 'm-smartbeam',
    year: '2026',
    title: 'Smart Beam',
    subtitle: '2nd place · SCIoTeM 2026',
    description: 'Predictive maintenance engine for municipal streetlights combining survival analysis & gradient boosting.',
    href: 'https://github.com/itsmrma',
  },
  {
    id: 'm-garda',
    year: '2026',
    title: 'Garda Chiese Alert',
    subtitle: '1st place · Hack4Water 2026',
    description: 'Citizen incident platform for 76,645-hectare basin. Sub-millisecond PostGIS boundary checks & Gemini triage.',
    stack: 'Django · PostGIS · React',
    href: 'https://github.com/cavallinilorenzo/alert-app-garda-chiese',
    isMajor: true,
  },
  {
    id: 'm-oxide',
    year: '2026 · now',
    title: 'Oxide',
    subtitle: 'Co-founder · v1.0 · Open Source',
    description: 'Desktop terminal app for GitHub Projects with plain shells, Command blocks, a split Monaco Code workspace, and Issues & pull request Surfaces. Conceived and co-founded with Lorenzo Cavallini.',
    stack: 'Rust · Tauri 2 · React',
    href: 'https://github.com/getoxide/oxide',
    isLargest: true,
    isInProgress: true,
  },
  {
    id: 'm-next',
    year: '2027 →',
    title: 'Next: Software for Motorsport',
    subtitle: 'The Finish Line',
    description: 'Interested in software for motorsport and high-performance systems.',
    isFinish: true,
  },
];
