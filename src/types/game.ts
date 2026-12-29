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

export type EntityType = 'sole_proprietor' | 'corporation';

export type DebtLevel = 0 | 1 | 2 | 3;

export type Quarter = 1 | 2 | 3 | 4;

export interface Stats {
  cash: number;   // 資金繰り健全度 (0-100: synced from real cashBalance & runway)
  trust: number;  // 信用・顧客 (0-100)
  health: number; // 組織・士気 / 店主の体力 (0-100)
  edge: number;   // 競争力 (0-100)
}

export type StatDelta = Partial<Stats>;

export type EvidenceLevel = 'primary' | 'calibrated' | 'unknown';

export interface SourceCitation {
  source: string;
  fact: string;
  evidenceLevel: EvidenceLevel;
  url?: string;
}

export interface ActiveModifier {
  id: string;
  label: string;
  tone: 'positive' | 'negative';
  remainingQuarters: number;
  perQuarterDelta: StatDelta;
  revenueDrift?: number;
}

export interface ChoiceOutcome {
  weight: number;
  statScaling?: Partial<Record<keyof Stats, number>>;
  logTitle: string;
  logBody: string;
  statDelta: StatDelta;
  revenueMultiplier?: number;
  employeesDelta?: number;
  debtDelta?: number;
  addFlags?: string[];
  removeFlags?: string[];
  delayedEffect?: Omit<DelayedEffect, 'id'>;
  activeModifier?: Omit<ActiveModifier, 'id'>;
  citation?: SourceCitation;
  triggerEnding?: {
    type: EndingType;
    summary: string;
  };
}

export interface DelayedEffect {
  id: string;
  label: string;
  remainingQuarters: number;
  outcomes: ChoiceOutcome[];
}

/** Individual loan tranche (公庫・地銀・緊急融資など) */
export interface LoanTranche {
  id: string;
  label: string;
  principal: number;        // 残元本（万円）
  originalPrincipal: number;// 当初元本（万円）
  annualRate: number;       // 年利 (例: 0.0365 = 3.65%)
  remainingQuarters: number;// 残返済四半期数
  graceQuarters: number;    // 残据置四半期数（利息のみ払い）
  isVariableRate: boolean;  // 変動金利（利上げショックで上昇）
}

/** Quarterly P/L & Cashflow snapshot (all in 万円) */
export interface QuarterlyPL {
  revenue: number;
  grossProfit: number;
  rentCost: number;
  payrollCost: number;
  otherFixedCost: number;
  interestExpense: number;
  operatingProfit: number;     // 営業利益（税引前近似）
  workingCapitalDelta: number; // 売掛金増加による現金流出（マイナス＝流出）
  principalRepayment: number;  // 借入元本返済（キャッシュアウト）
  taxPaid: number;             // 法人税・消費税（主にQ4）
  netCashFlow: number;         // 最終現預金増減
}

export interface FinancialState {
  entityType: EntityType;
  cashBalance: number;         // 現預金残高（万円）
  receivables: number;         // 売掛金残高（万円）
  grossMargin: number;         // 粗利率 (0.25 - 0.85)
  receivableMonths: number;    // 売掛金回収サイト（か月：公庫中央値0.2〜1.3）
  baseRentPerQuarter: number;  // 四半期家賃（万円）
  avgStaffCostPerQuarter: number; // 一般スタッフ1名あたり四半期人件費（万円）
  loans: LoanTranche[];
  safetyKyosai: boolean;       // 経営セーフティ共済加入
  safetyKyosaiBalance: number; // 積立残高（万円）
  policyRateShift: number;     // 政策金利シフト（利上げ局面で+0.015など）
  ytdOperatingProfit: number;  // 当期累計営業利益（Q1〜Q4合算で正確なQ4納税額を計算）
  estimatedQ4Tax: number;      // Q3時点で予告するQ4納税見込額（万円）
  consecutiveProfitQuarters: number;
  consecutiveLossQuarters: number;
  lastPL: QuarterlyPL;
  runwayMonths: number;        // 現預金 ÷ 月間固定費目安
}

export type KeyPersonRole =
  | 'right_hand'
  | 'tech_lead'
  | 'store_manager'
  | 'sales_head'
  | 'successor';

export interface KeyPerson {
  id: string;
  name: string;
  role: KeyPersonRole;
  roleLabel: string;
  age: number;
  tenureQuarters: number;
  salaryPerQuarter: number; // 万円
  skill: number;            // 1-100
  loyalty: number;          // 0-100
  burnout: number;          // 0-100
  trait: string;
  successorAptitude: number;// 0-100
  isDesignatedSuccessor?: boolean;
}

export type NetworkRole = 'client' | 'competitor' | 'supplier' | 'acquirer' | 'peer';

export type NetworkStatus =
  | 'active'
  | 'growing'
  | 'struggling'
  | 'bankrupt'
  | 'closed'
  | 'exited_ma'
  | 'ipo';

export interface NetworkCompany {
  id: string;
  name: string;
  archetypeName: string;
  genre: ConcreteGenreId;
  role: NetworkRole;
  status: NetworkStatus;
  financialHealth: number;    // 0-100
  relation: number;           // -100 to +100
  revenueShare: number;       // 0.0 to 0.7 (only for 'client')
  ceoAge: number;
  insolvencySuspected: boolean; // True when credit check detects distress
  endYear?: number;
  endQuarter?: Quarter;
  endReason?: string;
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
  /** Primary stat-based gross margin (公庫小企業の経営指標調査) */
  grossMargin: number;
  /** Median accounts receivable months (公庫小企業の経営指標調査: 0.2 - 1.3) */
  receivableMonths: number;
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

export type EndingType =
  | 'bankrupt_cash'
  | 'bankrupt_kuroji'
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
  type:
    | 'founding'
    | 'event'
    | 'delayed'
    | 'macro'
    | 'milestone'
    | 'quarterly'
    | 'stance'
    | 'finance'
    | 'org'
    | 'ending';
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
  requiresDeadPeer?: boolean;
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

export type ActiveActionId =
  | 'apply_loan'
  | 'prepay_loan'
  | 'incorporate'
  | 'toggle_kyosai'
  | 'hire_keyman'
  | 'credit_check'
  | 'diversify_clients';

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
  founderExperienceYears: number; // 斯業経験年数（公庫2026平均15年）
  annualRevenue: number;          // 年換算売上（万円）
  peakRevenue: number;
  revenueHistory: Array<{ year: number; quarter: Quarter; revenue: number }>;
  employees: number;              // 合計人数（代表＋キーマン＋一般スタッフ）
  debtLevel: DebtLevel;
  stats: Stats;
  lastDeltas: StatDelta;
  finance: FinancialState;
  keymen: KeyPerson[];
  network: NetworkCompany[];      // 業界10社ネットワーク（取引先・競合・仕入先・大手・同期）
  actionUsedThisQuarter: boolean; // 1四半期1手の能動アクション制限
  lastActionToast: { title: string; body: string; tone: 'good' | 'warn' | 'neutral' } | null;
  lastBadDebtHit: number;         // 直近の取引先倒産貸倒額（bankrupt_chain判定用）
  activeMacro: ActiveMacro | null;
  delayedEffects: DelayedEffect[];
  activeModifiers: ActiveModifier[];
  history: TimelineEntry[];
  flags: string[];
  seenEvents: string[];
  pendingEvent: GameEvent | null;
  awaitingStance: boolean;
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
