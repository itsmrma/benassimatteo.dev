/**
 * Utility functions for mobile adaptation, responsive scroll handling,
 * and dynamic sector observation across variable and tall section heights.
 */

export interface TelemetryAnimationControllerOptions {
  isMobile?: boolean;
  isCoarsePointer?: boolean;
  prefersReducedMotion?: boolean;
  documentHidden?: boolean;
  scrollSettleTimeoutMs?: number;
  onStart?: () => void;
  onStop?: () => void;
  onRenderStaticFrame?: () => void;
}

export class TelemetryAnimationController {
  private isMobile: boolean;
  private isCoarsePointer: boolean;
  private prefersReducedMotion: boolean;
  private documentHidden: boolean;
  private isScrolling: boolean = false;
  private isRunning: boolean = false;
  private scrollTimer: ReturnType<typeof setTimeout> | null = null;
  private scrollSettleTimeoutMs: number;
  private onStart?: () => void;
  private onStop?: () => void;
  private onRenderStaticFrame?: () => void;

  constructor(options: TelemetryAnimationControllerOptions = {}) {
    this.isMobile = options.isMobile ?? false;
    this.isCoarsePointer = options.isCoarsePointer ?? false;
    this.prefersReducedMotion = options.prefersReducedMotion ?? false;
    this.documentHidden = options.documentHidden ?? false;
    this.scrollSettleTimeoutMs = options.scrollSettleTimeoutMs ?? 150;
    this.onStart = options.onStart;
    this.onStop = options.onStop;
    this.onRenderStaticFrame = options.onRenderStaticFrame;
  }

  /**
   * Evaluates whether the animation loop should actively execute.
   * Returns false if reduced motion is requested, document is hidden,
   * or during active mobile scrolling.
   */
  public shouldAnimate(): boolean {
    if (this.prefersReducedMotion) return false;
    if (this.documentHidden) return false;
    if (this.isMobile && this.isScrolling) return false;
    return true;
  }

  /**
   * Indicates whether mousemove events and cursor tracking should be active.
   * Disabled on coarse-pointer / touch devices to conserve power.
   */
  public shouldTrackCursor(): boolean {
    return !this.isCoarsePointer;
  }

  /**
   * Indicates whether cursor repulsion physics should be applied to nodes.
   * Disabled on coarse-pointer / touch devices and when reduced motion is preferred.
   */
  public shouldApplyRepulsion(): boolean {
    return !this.isCoarsePointer && !this.prefersReducedMotion;
  }

  public getIsScrolling(): boolean {
    return this.isScrolling;
  }

  public getIsRunning(): boolean {
    return this.isRunning;
  }

  public start(): void {
    if (this.prefersReducedMotion) {
      this.isRunning = false;
      this.onRenderStaticFrame?.();
      return;
    }
    if (this.shouldAnimate() && !this.isRunning) {
      this.isRunning = true;
      this.onStart?.();
    }
  }

  public stop(): void {
    if (this.isRunning) {
      this.isRunning = false;
      this.onStop?.();
    }
  }

  /**
   * Called during scroll or touchmove gestures.
   * On mobile devices, throttles/pauses animation during movement to free CPU/GPU
   * for 60fps scrolling, then automatically resumes once scrolling settles.
   * On desktop, leaves loop running smoothly.
   */
  public handleScroll(): void {
    if (!this.isMobile) return;

    this.isScrolling = true;
    if (this.isRunning) {
      this.stop();
    }

    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
    }

    this.scrollTimer = setTimeout(() => {
      this.settleScroll();
    }, this.scrollSettleTimeoutMs);
  }

  /**
   * Resets scrolling state and resumes animation if conditions are satisfied.
   */
  public settleScroll(): void {
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
      this.scrollTimer = null;
    }
    this.isScrolling = false;
    if (this.shouldAnimate()) {
      this.start();
    }
  }

  /**
   * Handles document visibility changes (tab backgrounded/foregrounded).
   */
  public handleVisibilityChange(hidden: boolean): void {
    this.documentHidden = hidden;
    if (hidden) {
      this.stop();
    } else {
      if (this.shouldAnimate()) {
        this.start();
      }
    }
  }

  /**
   * Updates reduced-motion accessibility preference.
   */
  public setReducedMotion(reduced: boolean): void {
    this.prefersReducedMotion = reduced;
    if (reduced) {
      this.stop();
      this.onRenderStaticFrame?.();
    } else if (this.shouldAnimate()) {
      this.start();
    }
  }

  /**
   * Updates mobile / coarse-pointer device profile.
   */
  public setDeviceProfile(profile: { isMobile?: boolean; isCoarsePointer?: boolean }): void {
    if (profile.isMobile !== undefined) this.isMobile = profile.isMobile;
    if (profile.isCoarsePointer !== undefined) this.isCoarsePointer = profile.isCoarsePointer;
    if (!this.shouldAnimate() && this.isRunning) {
      this.stop();
    } else if (this.shouldAnimate() && !this.isRunning) {
      this.start();
    }
  }

  /**
   * Cleans up timers and halts animation.
   */
  public destroy(): void {
    if (this.scrollTimer) {
      clearTimeout(this.scrollTimer);
      this.scrollTimer = null;
    }
    this.stop();
  }
}

export interface SectorBounds {
  id: string;
  top: number;
  bottom: number;
  height?: number;
}

export interface ActiveSectorOptions {
  focalRatio?: number;
  isAtStart?: boolean;
  isAtEnd?: boolean;
  scrollTop?: number;
  scrollHeight?: number;
}

/**
 * Determines whether mobile adaptation rules apply.
 * Mobile adaptation is active when viewport width is below the breakpoint (defaults to 820px),
 * or when the user is on a touch / coarse-pointer device.
 * Desktop viewports (>= breakpoint) with fine pointer return false.
 */
export function isMobileViewport(
  width?: number,
  isCoarsePointer?: boolean,
  breakpoint: number = 820,
): boolean {
  if (typeof window !== 'undefined') {
    const w = width ?? window.innerWidth;
    const coarse =
      isCoarsePointer ??
      (typeof window.matchMedia === 'function'
        ? window.matchMedia('(pointer: coarse)').matches
        : false);
    return w < breakpoint || coarse;
  }
  const w = width ?? 1024;
  return w < breakpoint || Boolean(isCoarsePointer);
}

/**
 * Calculates current scroll progress as a percentage between 0 and 100.
 * Automatically clamps over-scrolling (e.g. iOS rubber-band bounce).
 */
export function calculateScrollProgress(
  scrollTop: number,
  scrollHeight: number,
  clientHeight: number
): number {
  const maxScroll = scrollHeight - clientHeight;
  if (maxScroll <= 0) return 0;
  const progress = (scrollTop / maxScroll) * 100;
  return Math.min(100, Math.max(0, Math.round(progress * 100) / 100));
}

/**
 * Parses numeric index from a panel ID (e.g., 'panel-1' -> 1, 'panel-03' -> 3).
 * Falls back to 1 on unrecognized format.
 */
export function parseSectorNumber(panelId: string): number {
  const match = panelId.match(/panel-0*(\d+)/);
  if (match) {
    const num = parseInt(match[1], 10);
    return isNaN(num) ? 1 : num;
  }
  return 1;
}

/**
 * Formats a panel ID from a numeric index (e.g., 3 -> 'panel-3').
 */
export function getSectorId(index: number): string {
  return `panel-${index}`;
}

/**
 * Computes the currently active sector ID based on panel bounds relative to viewport.
 * Uses a reading focal line (default at 35% of viewport height from top), which reliably
 * tracks tall panels (panels exceeding viewport height) where traditional IntersectionObserver
 * thresholds (like 0.45 or 0.5) fail because tall panels cannot fill 45% or 50% of their total height
 * in a single viewport.
 */
export function computeActiveSector(
  panels: SectorBounds[],
  viewportHeight: number,
  options?: ActiveSectorOptions
): string | null {
  if (!panels || panels.length === 0) return null;

  if (options?.isAtStart) {
    return panels[0].id;
  }

  if (options?.isAtEnd) {
    return panels[panels.length - 1].id;
  }

  if (options?.scrollTop !== undefined && options?.scrollHeight !== undefined) {
    if (options.scrollTop <= 2) {
      return panels[0].id;
    }
    if (options.scrollTop + viewportHeight >= options.scrollHeight - 4) {
      return panels[panels.length - 1].id;
    }
  }

  const focalRatio = options?.focalRatio ?? 0.35;
  const focalY = viewportHeight * focalRatio;

  // 1. Primary check: Which panel spans across the reading focal line?
  for (const panel of panels) {
    if (panel.top <= focalY && panel.bottom > focalY) {
      return panel.id;
    }
  }

  // 2. Fallback check: Which panel has the greatest visible height in viewport?
  let bestPanel: SectorBounds | null = null;
  let maxVisible = -1;

  for (const panel of panels) {
    const visibleTop = Math.max(panel.top, 0);
    const visibleBottom = Math.min(panel.bottom, viewportHeight);
    const visibleHeight = Math.max(0, visibleBottom - visibleTop);

    if (visibleHeight > maxVisible) {
      maxVisible = visibleHeight;
      bestPanel = panel;
    }
  }

  return bestPanel ? bestPanel.id : panels[0].id;
}

/**
 * Inspects all .livrea-panel elements in the DOM and returns their bounding rects.
 */
export function getPanelBoundsFromDOM(): SectorBounds[] {
  if (typeof document === 'undefined') return [];
  const panelElements = document.querySelectorAll<HTMLElement>('.livrea-panel');
  const bounds: SectorBounds[] = [];
  panelElements.forEach((el) => {
    const rect = el.getBoundingClientRect();
    bounds.push({
      id: el.id,
      top: rect.top,
      bottom: rect.bottom,
      height: rect.height,
    });
  });
  return bounds;
}

/**
 * Computes active sector number directly from DOM state.
 */
export function getActiveSectorFromDOM(
  viewportHeight?: number,
  options?: ActiveSectorOptions
): number {
  if (typeof window === 'undefined') return 1;
  const vh = viewportHeight ?? window.innerHeight;
  const bounds = getPanelBoundsFromDOM();
  if (bounds.length === 0) return 1;
  const activeId = computeActiveSector(bounds, vh, options);
  return activeId ? parseSectorNumber(activeId) : 1;
}

/**
 * Metric representation for hero telemetry readout.
 */
export interface TelemetryMetric {
  id: string;
  label: string;
  shortLabel: string;
  value: string;
  desktopValue?: string;
  detail?: string;
  accent?: boolean;
}

/**
 * Returns formatted telemetry metrics for Sector 01 (Hero).
 * On mobile, these fit within a compact HUD ribbon:
 * "3x Podiums | 27.3/30 avg | 2026/27 Ready"
 */
export function getHeroTelemetryMetrics(): TelemetryMetric[] {
  return [
    {
      id: 'kpi-podiums',
      label: 'Hackathons',
      shortLabel: 'Hackathons',
      value: '3x Podiums',
      desktopValue: '3 podiums',
      detail: '1st Hack4Water 2026 · 2nd SCIoTeM 2026 and 2025',
      accent: true,
    },
    {
      id: 'kpi-academics',
      label: 'Average grade',
      shortLabel: 'Average grade',
      value: '27.3/30 avg',
      desktopValue: '27.3 / 30',
      detail: 'Weighted, B.Sc. at UNIMORE · 100/100 high-school diploma',
      accent: false,
    },
    {
      id: 'kpi-degree',
      label: 'Degree progress',
      shortLabel: 'Degree progress',
      value: '125/180 ECTS',
      desktopValue: '125 / 180 ECTS',
      detail: 'B.Sc. Computer Engineering · expected 2027',
      accent: false,
    },
  ];
}

/**
 * Formats hero metrics into a single-line compact telemetry HUD ribbon string.
 */
export function formatCompactTelemetryRibbon(metrics?: TelemetryMetric[]): string {
  const m = metrics || getHeroTelemetryMetrics();
  return m.map((item) => item.value).join(' | ');
}

/**
 * Podium finish representation for Sector 02.
 */
export interface PodiumFinish {
  position: 'P1' | 'P2' | 'P3';
  rankNum: 1 | 2;
  title: string;
  project: string;
  year: number;
  highlight: boolean;
  summary: string;
  specs: string;
  specsDetail: string;
  githubUrl: string;
}

/**
 * Returns the competitive hackathon podium finishes.
 */
export function getPodiumFinishes(): PodiumFinish[] {
  return [
    {
      position: 'P1',
      rankNum: 1,
      title: 'Hack4Water 2026',
      project: 'Garda Chiese Alert',
      year: 2026,
      highlight: true,
      summary:
        'Citizen incident reporting platform for a 76,645-hectare water basin across 33 municipalities, built in 72 hours.',
      specs: 'Django REST · PostGIS GIST · React · Gemini AI',
      specsDetail:
        'Sub-millisecond PostGIS polygon checks & automated Gemini multimodal voice triage.',
      githubUrl: 'https://github.com/cavallinilorenzo/alert-app-garda-chiese',
    },
    {
      position: 'P2',
      rankNum: 2,
      title: 'SCIoTeM 2026',
      project: 'Smart Beam',
      year: 2026,
      highlight: false,
      summary:
        'Predictive maintenance engine for municipal streetlights, shifting repairs from reactive to scheduled proactive intervention.',
      specs: 'Python · scikit-learn · Cox Proportional Hazards · XGBoost',
      specsDetail:
        'Survival analysis computing failure hazard curves for luminaire fleets with automated technician dispatch.',
      githubUrl:
        'https://github.com/cavallinilorenzo/street-lighting-predictive-maintenance',
    },
    {
      position: 'P2', // Represented as P2 finisher (3rd podium result)
      rankNum: 2,
      title: 'SCIoTeM 2025',
      project: 'P7M AI Summarizer',
      year: 2025,
      highlight: false,
      summary:
        'Legal tech ingestion pipeline unwrapping cryptographically signed PKCS#7 envelopes and synthesizing legal digests.',
      specs: 'Python · PKCS#7 Cryptography · Google Gemini LLM',
      specsDetail:
        'Automated digital envelope verification, embedded content extraction, and structured Italian legal summary.',
      githubUrl: 'https://github.com/itsmrma/hackathon-p7m-ai-summarizer',
    },
  ];
}

/**
 * Categorizes podium finishes into a prominent P1 lead and streamlined summary finishes
 * to eliminate >800px of vertical scrolling on mobile.
 */
export function getPodiumHierarchy(finishes?: PodiumFinish[]): {
  p1Lead: PodiumFinish;
  summaryFinishes: PodiumFinish[];
} {
  const all = finishes || getPodiumFinishes();
  const p1Lead = all.find((f) => f.position === 'P1') || all[0];
  const summaryFinishes = all.filter((f) => f !== p1Lead);
  return { p1Lead, summaryFinishes };
}

/**
 * Starting Grid continuous chronological timeline milestone for Sector 08.
 */
export interface TimelineMilestone {
  nodeId: string;
  position: string;
  period: string;
  title: string;
  institution: string;
  summary: string;
  gradeHighlight?: string;
  isCurrent?: boolean;
}

/**
 * Returns chronological timeline milestones for Sector 08 (Starting Grid).
 */
export function getStartingGridTimeline(): TimelineMilestone[] {
  return [
    {
      nodeId: 'grid-unimore',
      position: 'P01',
      period: '2024 – PRESENT',
      title: 'B.Sc. Computer Engineering — UNIMORE (Mantova Campus)',
      institution: 'UNIMORE (Mantova Campus)',
      summary:
        'Weighted academic average: 27.3 / 30 · 125 / 180 ECTS completed · Expected graduation: 2027.',
      gradeHighlight: '27.3 / 30',
      isCurrent: true,
    },
    {
      nodeId: 'grid-novellini',
      position: 'P02',
      period: '2023',
      title: 'IT Systems Internship — Novellini S.p.A.',
      institution: 'Novellini S.p.A.',
      summary:
        'Corporate enterprise network infrastructure diagnostics, hardware maintenance, and workstation support.',
    },
    {
      nodeId: 'grid-fermi',
      position: 'P03',
      period: '2019 – 2024',
      title: 'Diploma in Computer Science — ITIS "E. Fermi" Mantova',
      institution: 'ITIS "E. Fermi" Mantova',
      summary:
        'Graduated with top marks: 100 / 100. Foundational C programming, network protocols, algorithms.',
      gradeHighlight: '100 / 100',
    },
    {
      nodeId: 'grid-certifications',
      position: 'P04',
      period: 'CERTIFICATIONS',
      title: 'Cambridge B2 First & Language Competencies',
      institution: 'Cambridge Assessment English',
      summary:
        'Professional working proficiency in English · Native Italian speaker.',
    },
  ];
}

/**
 * Determines whether a panel should display its bottom telemetry strip.
 * On mobile, repetitive intermediate panels (02 to 08) consolidate/streamline their strips
 * to eliminate vertical visual noise, while panel-1 (hero links) and panel-9 (finish lap) retain them.
 * On desktop, all panels display their bottom strip.
 */
export function shouldShowBottomStrip(panelId: string, isMobile: boolean): boolean {
  if (!isMobile) return true;
  // On mobile continuous vertical scroll, only the final Pit Wall (panel-9) shows the finish strip.
  // panel-1 hero strip is hidden on mobile to avoid an awkward mid-page footer.
  return panelId === 'panel-9';
}

export interface SectorWaypoint {
  id: string;
  num: string;
  index: number;
  title: string;
  label: string;
}

export const SECTOR_WAYPOINTS: readonly SectorWaypoint[] = [
  { id: 'panel-1', num: '01', index: 1, title: 'About', label: 'Profile, highlights and links' },
  { id: 'panel-2', num: '02', index: 2, title: 'Hackathons', label: 'Team projects, 2025–2026' },
  { id: 'panel-3', num: '03', index: 3, title: 'Oxide', label: 'Desktop terminal for GitHub Projects' },
  { id: 'panel-4', num: '04', index: 4, title: 'scrobbl.rs', label: 'Self-hosted listening archive' },
  { id: 'panel-5', num: '05', index: 5, title: 'SyncForge', label: 'Audio and subtitle sync in Rust' },
  { id: 'panel-6', num: '06', index: 6, title: 'Embedded & GIS', label: 'STM32 firmware and PostGIS platform' },
  { id: 'panel-7', num: '07', index: 7, title: 'More projects', label: 'Tools, home lab and side projects' },
  { id: 'panel-8', num: '08', index: 8, title: 'Education', label: 'UNIMORE, internship, diploma' },
  { id: 'panel-9', num: '09', index: 9, title: 'Contact', label: 'Email, GitHub, LinkedIn and CV' },
] as const;

export function getSectorWaypoint(sectorOrId: number | string): SectorWaypoint {
  if (typeof sectorOrId === 'number') {
    const found = SECTOR_WAYPOINTS.find((s) => s.index === sectorOrId);
    return found ?? SECTOR_WAYPOINTS[0];
  }
  const parsedNum = parseSectorNumber(sectorOrId);
  const found = SECTOR_WAYPOINTS.find((s) => s.id === sectorOrId || s.index === parsedNum);
  return found ?? SECTOR_WAYPOINTS[0];
}

export function formatSectorTelemetryKicker(
  sectorOrId: number | string,
  isOpen: boolean = false
): string {
  const waypoint = getSectorWaypoint(sectorOrId);
  return `${waypoint.num} ${waypoint.title}, ${isOpen ? 'close' : 'open'} section menu`;
}

export function getContactSectorId(): string {
  return 'panel-9';
}

export function resolveWaypointScrollTarget(
  sectorOrId: number | string,
  _isMobile: boolean = true
): { targetId: string; isTop: boolean; elementId: string } {
  let targetId = 'panel-1';
  if (typeof sectorOrId === 'number') {
    targetId = getSectorId(sectorOrId);
  } else if (typeof sectorOrId === 'string') {
    if (sectorOrId.startsWith('panel-')) {
      targetId = sectorOrId;
    } else {
      const num = parseInt(sectorOrId, 10);
      targetId = !isNaN(num) ? getSectorId(num) : 'panel-1';
    }
  }
  const isTop = targetId === 'panel-1';
  return {
    targetId,
    isTop,
    elementId: targetId,
  };
}

/**
 * Handles jumping to a specific waypoint sector:
 * closes the mobile waypoint menu and triggers smooth scrolling to the target.
 */
export function handleWaypointJump(
  target: number | string,
  scrollToPanel: (targetId: string) => void,
  onCloseMenu?: () => void
): void {
  const { targetId } = resolveWaypointScrollTarget(target, true);
  if (onCloseMenu) {
    onCloseMenu();
  }
  scrollToPanel(targetId);
}

export interface DesktopWindowConfig {
  hideTrafficLights: boolean;
  hideResizeHandles: boolean;
  aspectRatio: string | null;
  position: 'relative' | 'absolute';
  transform: string;
  minHeight: number;
}

/**
 * Returns desktop window configuration based on viewport and touch mode.
 * On mobile/touch, traffic lights and 8 resize handles are suppressed,
 * and an explicit 16:10 intrinsic aspect ratio is enforced.
 */
export function getDesktopWindowConfig(
  isMobile: boolean,
  customAspectRatio?: string
): DesktopWindowConfig {
  if (isMobile) {
    return {
      hideTrafficLights: true,
      hideResizeHandles: true,
      aspectRatio: customAspectRatio ?? '16 / 10',
      position: 'relative',
      transform: 'none',
      minHeight: 240,
    };
  }

  return {
    hideTrafficLights: false,
    hideResizeHandles: false,
    aspectRatio: null,
    position: 'absolute',
    transform: 'translate3d',
    minHeight: 240,
  };
}

export interface WindowDimensionsResult {
  width: number;
  height: number;
  aspectRatio: string | null;
}

/**
 * Calculates window dimensions for mobile vs desktop, enforcing non-zero
 * aspect-ratio height on mobile to prevent layout shifts.
 */
export function calculateWindowDimensions(
  width: number,
  isMobile: boolean,
  aspectRatio = '16 / 10',
  minH = 240
): WindowDimensionsResult {
  if (!isMobile) {
    return {
      width,
      height: minH,
      aspectRatio: null,
    };
  }

  // Parse ratio (e.g. '16 / 10' or '16:10')
  const parts = aspectRatio.split(/[/:]/).map((s) => parseFloat(s.trim()));
  const ratio = parts.length === 2 && parts[1] !== 0 ? parts[0] / parts[1] : 1.6;
  const computedHeight = Math.round(width / ratio);
  const height = Math.max(minH, computedHeight);

  return {
    width,
    height,
    aspectRatio,
  };
}

export interface ArchitecturePillar {
  key: string;
  num: string;
  title: string;
  subtitle: string;
  description: string;
  spec: string;
}

export const OXIDE_SHOWCASE_PILLARS: ArchitecturePillar[] = [
  {
    key: 'projects',
    num: '01',
    title: 'Projects & Terminals',
    subtitle: 'Plain Shells with Command Blocks',
    description:
      'Opens local or cloned GitHub Projects with multiple plain shells, Warp-like Command blocks, and Session restore.',
    spec: 'oxide-core PTY · command blocks · session restore',
  },
  {
    key: 'github',
    num: '02',
    title: 'GitHub & Code Workspace',
    subtitle: 'Issues, Pull Requests & Editor',
    description:
      'Issues and Pull request Surfaces in the right dock via gh alongside a native GPUI Code editor with tree-sitter highlighting and on-demand language servers.',
    spec: 'gh CLI · checks & auto-merge · LSP on demand',
  },
  {
    key: 'gpui',
    num: '03',
    title: 'Native GPUI & Rust Core',
    subtitle: 'GPU-Accelerated Desktop App',
    description:
      'oxide-app renders a custom GPU-accelerated vt100 terminal grid in GPUI, while oxide-core owns files, SQLite state, and shells with signed in-app and APT/DNF updates.',
    spec: 'GPUI · oxide-core · signed updates',
  },
];

export interface AppPreviewModeOptions {
  isMobile: boolean;
  isModalOpen?: boolean;
}

export interface AppPreviewModeResult {
  allowInlineIframe: boolean;
  hasScrollTrappingRisk: boolean;
  showcaseActive: boolean;
  supportsFullscreenModal: boolean;
  pillars: ArchitecturePillar[];
  isModalActive: boolean;
  hasExitControl: boolean;
  trapsPageScroll: boolean;
}

/**
 * Contracts for touch-safe preview mode. Suppresses microscopic inline iframe on mobile,
 * replaces it with a crisp architecture showcase, and manages fullscreen modal isolation.
 */
export function getAppPreviewMode(options: AppPreviewModeOptions): AppPreviewModeResult {
  const isMobile = Boolean(options.isMobile);
  const isModalOpen = Boolean(options.isModalOpen);

  return {
    allowInlineIframe: !isMobile,
    hasScrollTrappingRisk: false,
    showcaseActive: isMobile,
    supportsFullscreenModal: isMobile,
    pillars: OXIDE_SHOWCASE_PILLARS,
    isModalActive: isMobile && isModalOpen,
    hasExitControl: true,
    trapsPageScroll: false,
  };
}

/**
 * WCAG 2.5.5 / 2.5.8 minimum target sizing constants.
 * Standard interactive elements on mobile require at least 44x44px.
 * Thumb-friendly direct mobile actions (contact deck) require at least 48px height.
 */
export const MIN_TOUCH_TARGET_SIZE = 44;
export const CONTACT_ACTION_MIN_HEIGHT = 48;

export type TouchTargetRole = 'button' | 'link' | 'shortcut' | 'contact-action';

export interface TouchTargetConfig {
  minHeight: number;
  minWidth: number;
  touchSafe: boolean;
}

/**
 * Returns touch target sizing contracts for mobile vs desktop interactive elements.
 */
export function getTouchTargetConfig(
  role: TouchTargetRole,
  isMobile: boolean
): TouchTargetConfig {
  if (isMobile) {
    const minSize = role === 'contact-action' ? CONTACT_ACTION_MIN_HEIGHT : MIN_TOUCH_TARGET_SIZE;
    return {
      minHeight: minSize,
      minWidth: minSize,
      touchSafe: true,
    };
  }
  return {
    minHeight: 32,
    minWidth: 32,
    touchSafe: true,
  };
}

export interface MachineryProject {
  id: string;
  title: string;
  tech: string;
  category: string;
  description: string;
  githubUrl?: string;
  liveUrl?: string;
  statusNote?: string;
}

/**
 * Curated list of the 6 auxiliary machinery and lab projects for Sector 07.
 */
export function getAuxiliaryMachineryProjects(): MachineryProject[] {
  return [
    {
      id: 'amd-fan-control',
      title: 'AMD Fan Control',
      tech: 'Rust · Tauri',
      category: 'SYSTEMS UTILITY',
      description:
        'Lightweight AMD GPU fan curve utility for Windows (ADL Overdrive8) and Linux (amdgpu sysfs/hwmon) with Zero RPM controls and safe restore.',
      githubUrl: 'https://github.com/itsmrma/amd-fan-control',
    },
    {
      id: 'truenas-homelab',
      title: 'TrueNAS Home Lab',
      tech: 'ZFS / Linux',
      category: 'INFRASTRUCTURE',
      description:
        'Dedicated home lab with ZFS RAIDZ storage pools, automated snapshot replication, Docker microservices, and network monitoring.',
      statusNote: 'Private on-prem infrastructure',
    },
    {
      id: 'viessmann-dashboard',
      title: 'Viessmann Dashboard',
      tech: 'Home Assistant',
      category: 'ENERGY TELEMETRY',
      description:
        'Read-only Home Assistant add-on combining ViCare entities with direct polling of a Viessmann 2701 controller.',
      githubUrl: 'https://github.com/itsmrma/viesmann-dashboard-hass',
    },
    {
      id: 'uni-musiclib',
      title: 'UNIMORE Music Library',
      tech: 'Python / uv',
      category: 'CATALOG SERVICE',
      description:
        'Academic music archive catalog service built with Python, Django, uv dependency management, and MusicBrainz API integration.',
      githubUrl: 'https://github.com/itsmrma/uni-musiclib-project',
    },
    {
      id: 'music-history-analyzer',
      title: 'Music History Analyzer',
      tech: 'Live app',
      category: 'ANALYTICS ENGINE',
      description:
        'Client-side streaming history explorer for Spotify exports, ListenBrainz, Last.fm, and private scrobbl.rs archives.',
      liveUrl: 'https://spotify-history-analyzer.benassimatteo.dev',
      githubUrl: 'https://github.com/itsmrma/spotify-history-analyzer',
    },
    {
      id: 'language-credentials',
      title: 'Cambridge B2 First',
      tech: 'Proficiency',
      category: 'COMMUNICATION',
      description:
        'Professional working English proficiency · Native Italian speaker. Technical documentation & international team communication.',
      statusNote: 'Technical specifications & teams',
    },
  ];
}

export interface MachineryGridConfig {
  columns: number;
  isCompact: boolean;
  hasTouchActionLinks: boolean;
  minTouchTarget?: number;
}

/**
 * Returns machinery card grid layout settings.
 * On mobile, uses compact high-density layout with touch-friendly actions to avoid vertical bloat.
 * On desktop, maintains 2-column precision layout.
 */
export function getMachineryGridConfig(isMobile: boolean): MachineryGridConfig {
  if (isMobile) {
    return {
      columns: 1,
      isCompact: true,
      hasTouchActionLinks: true,
      minTouchTarget: MIN_TOUCH_TARGET_SIZE,
    };
  }
  return {
    columns: 2,
    isCompact: false,
    hasTouchActionLinks: false,
  };
}

/**
 * Contact endpoints, mirrored from CONTACTS in data/curatedData.ts so this
 * module stays import-free for the node test runner.
 */
export const CONTACT_LINKS = {
  email: 'info@benassimatteo.dev',
  github: 'https://github.com/itsmrma',
  linkedin: 'https://www.linkedin.com/in/matteo-benassi-bb47b02b0/',
  cvEn: '/cv/CV_Matteo_Benassi_EN.pdf',
  cvIt: '/cv/CV_Matteo_Benassi_IT.pdf',
} as const;

export interface ContactDeckAction {
  id: 'email' | 'github' | 'linkedin' | 'cv';
  action: 'email' | 'github' | 'linkedin' | 'cv';
  channelLabel: string;
  label: string;
  subtitle: string;
  iconType: string;
  minHeight: number;
  href?: string;
  instantFeedback?: boolean;
  variant: 'primary' | 'secondary';
}

/**
 * Returns direct mobile contact action deck buttons (>= 48px height) for thumb ergonomics.
 * Provides instant feedback when email is copied.
 */
export function getContactDeckActions(isCopied: boolean = false): ContactDeckAction[] {
  return [
    {
      id: 'email',
      action: 'email',
      channelLabel: 'Email',
      label: isCopied ? 'Email copied' : 'Copy email address',
      subtitle: isCopied ? 'Copied to clipboard' : CONTACT_LINKS.email,
      iconType: 'email',
      minHeight: CONTACT_ACTION_MIN_HEIGHT,
      instantFeedback: true,
      variant: 'primary',
    },
    {
      id: 'github',
      action: 'github',
      channelLabel: 'GitHub',
      label: 'GitHub',
      subtitle: '@itsmrma · repositories and Oxide',
      iconType: 'github',
      minHeight: CONTACT_ACTION_MIN_HEIGHT,
      href: CONTACT_LINKS.github,
      variant: 'secondary',
    },
    {
      id: 'linkedin',
      action: 'linkedin',
      channelLabel: 'LinkedIn',
      label: 'LinkedIn',
      subtitle: 'Matteo Benassi',
      iconType: 'linkedin',
      minHeight: CONTACT_ACTION_MIN_HEIGHT,
      href: CONTACT_LINKS.linkedin,
      variant: 'secondary',
    },
    {
      id: 'cv',
      action: 'cv',
      channelLabel: 'CV',
      label: 'CV',
      subtitle: 'PDF in English and Italian',
      iconType: 'cv',
      minHeight: CONTACT_ACTION_MIN_HEIGHT,
      href: CONTACT_LINKS.cvEn,
      variant: 'secondary',
    },
  ];
}

export interface TelemetryKickerConfig {
  wrap: boolean;
  allowEllipsis: boolean;
  maxLines: number;
  overflow: 'visible' | 'hidden';
}

/**
 * Returns typography wrapping configuration for telemetry kickers.
 * Telemetry headers must maintain a clean single-line layout without line wrapping,
 * using ellipsis on narrow mobile viewports (<640px) to prevent pushing right-hand badges.
 */
export function getTelemetryKickerConfig(viewportWidth: number): TelemetryKickerConfig {
  if (viewportWidth < 640) {
    return {
      wrap: false,
      allowEllipsis: true,
      maxLines: 1,
      overflow: 'hidden',
    };
  }
  return {
    wrap: false,
    allowEllipsis: false,
    maxLines: 1,
    overflow: 'visible',
  };
}
