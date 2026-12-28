export type ConcreteGenreId =
  | 'food_service'
  | 'it_startup'
  | 'btob_craft'
  | 'retail_small';

export type GenreId = 'random' | ConcreteGenreId;

export type MacroId =
  | 'pandemic'
  | 'financial_crisis'
  | 'deflation_bust'
  | 'yen_inflation'
  | 'ai_shock'
  | 'labor_shortage'
  | 'inbound_boom'
  | 'regulation_change';

export type StartupOriginId =
  | 'self_funded'
  | 'jfc_loan'
  | 'vc_seed'
  | 'succession'
  | 'side_hustle';

export type LocationId =
  | 'tokyo_prime'
  | 'residential'
  | 'local_station'
  | 'roadside'
  | 'remote';

export type DebtLevel = 0 | 1 | 2 | 3;

export type Quarter = 1 | 2 | 3 | 4;

export interface Stats {
  cash: number;   // 資金繰り (0-100)
  trust: number;  // 信用・顧客 (0-100)
  health: number; // 組織・体力 (0-100)
  edge: number;   // 競争力 (0-100)
}

export type StatDelta = Partial<Stats>;

export type EvidenceLevel = 'primary' | 'calibrated' | 'unknown';

/** Statistical / empirical source attached to events, macros, archetypes, or endings */
export interface SourceCitation {
  source: string;
  fact: string;
  evidenceLevel: EvidenceLevel;
  url?: string;
}

/** Ongoing quarterly buff/debuff lasting several quarters */
export interface ActiveModifier {
  id: string;
  label: string;
  tone: 'positive' | 'negative';
  remainingQuarters: number;
  perQuarterDelta: StatDelta;
  revenueDrift?: number;
}

/**
 * Outcome of a choice or a delayed resolution.
 * Supports dynamic statScaling so high trust/edge/health genuinely improves odds!
 */
export interface ChoiceOutcome {
  weight: number;
  /** Dynamic weight bonus per point above 50 (or penalty below 50) for each stat */
  statScaling?: Partial<Record<keyof Stats, number>>;
  logTitle: string;
  logBody: string;
  statDelta: StatDelta;
  revenueMultiplier?: number;
  employeesDelta?: number;
  debtDelta?: number;
  addFlags?: string[];
  removeFlags?: string[];
  /** Delayed resolution that rolls its outcome N quarters later (NO SPOILER upfront!) */
  delayedEffect?: Omit<DelayedEffect, 'id'>;
  /** Ongoing buff/debuff lasting multiple quarters */
  activeModifier?: Omit<ActiveModifier, 'id'>;
  citation?: SourceCitation;
  triggerEnding?: {
    type: EndingType;
    summary: string;
  };
}

/**
 * Pending delayed effect that resolves N quarters later.
 * Because outcomes are resolved on landing, UI never spoils whether it will succeed or fail!
 */
export interface DelayedEffect {
  id: string;
  label: string;
  remainingQuarters: number;
  /** Possible outcomes evaluated when remainingQuarters hits 0 (using live stats!) */
  outcomes: ChoiceOutcome[];
}

export interface BusinessArchetype {
  id: string;
  name: string;
  genre: ConcreteGenreId;
  shortDesc: string;
  weight: number;
  survival1y: number;
  survival3y: number;
  survival5y: number;
  survival10y: number;
  baseStats: Stats;
  baseRevenue: number;
  edgeDecay: number;
  healthWear: number;
  earlyCashBurn: number;
  allowedOrigins: StartupOriginId[];
  allowedLocations: LocationId[];
  macroSensitivity: Record<MacroId, number>;
  isShopStyle: boolean;
  namePool: string[];
  citation?: SourceCitation;
}

export interface StartupOrigin {
  id: StartupOriginId;
  name: string;
  shortDesc: string;
  statMod: StatDelta;
  initialDebt: DebtLevel;
  revenueMod: number;
  initialEmployees: number;
  initialAgeRange: [number, number];
}

export interface LocationProfile {
  id: LocationId;
  name: string;
  shortDesc: string;
  statMod: StatDelta;
  revenueMod: number;
}

export interface MacroEventDef {
  id: MacroId;
  name: string;
  headline: string;
  description: string;
  quarterlyProb: number;
  durationQuarters: [number, number];
  tone: 'crisis' | 'warning' | 'shift' | 'boom';
  baseQuarterImpact: StatDelta;
  peerRiskMod: number;
  citation?: SourceCitation;
}

export interface ActiveMacro {
  id: MacroId;
  remainingQuarters: number;
  startedQuarter: number;
}

export type PeerStatus =
  | 'active'
  | 'growing'
  | 'exited_ma'
  | 'ipo'
  | 'closed_bankrupt'
  | 'closed_voluntary';

export interface PeerCompany {
  id: string;
  name: string;
  archetypeName: string;
  genre: ConcreteGenreId;
  status: PeerStatus;
  endYear?: number;
  endQuarter?: Quarter;
  endReason?: string;
}

export type EndingType =
  | 'bankrupt_cash'
  | 'bankrupt_chain'
  | 'bankrupt_debt'
  | 'closed_burnout'
  | 'closed_voluntary'
  | 'closed_no_successor'
  | 'exit_ma_success'
  | 'exit_ma_rescue'
  | 'ipo_listed'
  | 'centennial';

export interface EndingResult {
  type: EndingType;
  title: string;
  badge: string;
  tone: 'bad' | 'neutral' | 'good' | 'legend';
  summary: string;
  yearsSurvived: number;
  quartersSurvived: number;
  finalRevenue: number;
  peakRevenue: number;
  finalEmployees: number;
  percentileTop: number;
  citation?: SourceCitation;
}

export interface TimelineEntry {
  id: string;
  year: number;
  quarter: Quarter;
  calendarYear: number;
  type: 'founding' | 'event' | 'delayed' | 'macro' | 'milestone' | 'quarterly' | 'stance' | 'ending';
  title: string;
  body: string;
  choiceLabel?: string;
  deltas?: StatDelta;
  highlight?: boolean;
  citation?: SourceCitation;
}

export interface EventChoice {
  id: string;
  label: string;
  hint: string;
  riskTag?: '安全' | '堅実' | '投資' | '勝負' | 'ハイリスク' | '撤退' | '転換';
  horizonTag?: string;
  outcomes: ChoiceOutcome[];
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  category: 'universal' | 'macro' | ConcreteGenreId;
  minYear?: number;
  maxYear?: number;
  minFounderAge?: number;
  requiresFlag?: string;
  excludesFlag?: string;
  requiresMacro?: MacroId[];
  /** Requires at least one dead peer company */
  requiresDeadPeer?: boolean;
  /** Requires at least one alive peer company */
  requiresAlivePeer?: boolean;
  minCash?: number;
  maxCash?: number;
  minTrust?: number;
  minEdge?: number;
  maxHealth?: number;
  minRevenue?: number;
  unique?: boolean;
  weight: number;
  citation?: SourceCitation;
  choices: EventChoice[];
}

export type QuarterlyStanceId = 'invest' | 'tighten' | 'rest' | 'repay_or_save';

export interface LastOutcomeCard {
  title: string;
  body: string;
  choiceLabel?: string;
  deltas: StatDelta;
  citation?: SourceCitation;
  isDelayedReveal?: boolean;
}

export interface CompanyState {
  id: string;
  name: string;
  archetype: BusinessArchetype;
  origin: StartupOrigin;
  location: LocationProfile;
  year: number;
  quarter: Quarter;
  totalQuarters: number;
  calendarYear: number;
  founderAge: number;
  annualRevenue: number;
  peakRevenue: number;
  revenueHistory: Array<{ year: number; quarter: Quarter; revenue: number }>;
  employees: number;
  debtLevel: DebtLevel;
  stats: Stats;
  lastDeltas: StatDelta;
  activeMacro: ActiveMacro | null;
  delayedEffects: DelayedEffect[];
  activeModifiers: ActiveModifier[];
  peers: PeerCompany[];
  history: TimelineEntry[];
  flags: string[];
  seenEvents: string[];
  pendingEvent: GameEvent | null;
  /** When true, player picks a 1-tap quarterly management stance instead of an empty tap */
  awaitingStance: boolean;
  /** Shown inline in bottom panel right after a choice so eyes don't ping-pong */
  lastOutcome: LastOutcomeCard | null;
  status: 'playing' | 'ended';
  ending: EndingResult | null;
}

export interface ArchivedRun {
  id: string;
  playedAt: string;
  companyName: string;
  archetypeName: string;
  genre: ConcreteGenreId;
  originName: string;
  yearsSurvived: number;
  quartersSurvived: number;
  finalRevenue: number;
  peakRevenue: number;
  endingType: EndingType;
  endingTitle: string;
  endingTone: 'bad' | 'neutral' | 'good' | 'legend';
  percentileTop: number;
}
