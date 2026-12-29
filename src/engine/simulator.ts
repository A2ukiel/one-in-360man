import {
  ARCHETYPES,
  LOCATIONS,
  STARTUP_ORIGINS,
} from '../data/archetypes';
import { GAME_EVENTS } from '../data/events';
import { MACRO_EVENTS, MACRO_LIST } from '../data/macros';
import type {
  ActiveActionId,
  ActiveMacro,
  ActiveModifier,
  BusinessArchetype,
  ChoiceOutcome,
  CompanyState,
  DebtLevel,
  DelayedEffect,
  EndingResult,
  EndingType,
  GameEvent,
  GenreId,
  LastOutcomeCard,
  Quarter,
  QuarterlyStanceId,
  SourceCitation,
  StatDelta,
  Stats,
  TimelineEntry,
} from '../types/game';
import {
  applyEventCashToFinance,
  computeCashStat,
  computeDebtLevel,
  createInitialFinance,
  executeLoanApplication,
  getTotalDebt,
  nextLoanId,
  runQuarterlyFinance,
  syncLiquidityMetrics,
} from './finance';
import { generateDynamicEvent } from './dynamicEvents';
import {
  createInitialKeymen,
  createInitialNetwork,
  generateKeyPerson,
  simulateNetworkAndKeymenOneQuarter,
} from './network';

const BASE_CALENDAR_YEAR = 2026;

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickWeighted<T extends { weight: number }>(items: T[]): T {
  const total = items.reduce((sum, i) => sum + Math.max(0.01, i.weight), 0);
  let r = Math.random() * total;
  for (const item of items) {
    r -= Math.max(0.01, item.weight);
    if (r <= 0) return item;
  }
  return items[items.length - 1];
}

function pickScaledOutcome(outcomes: ChoiceOutcome[], stats: Stats): ChoiceOutcome {
  if (outcomes.length === 1) return outcomes[0];
  const scaled = outcomes.map((o) => {
    let mult = 1;
    if (o.statScaling) {
      for (const [k, factor] of Object.entries(o.statScaling) as Array<
        [keyof Stats, number | undefined]
      >) {
        if (!factor) continue;
        mult += ((stats[k] - 50) / 50) * factor;
      }
    }
    return {
      ...o,
      weight: Math.max(5, o.weight * Math.max(0.25, mult)),
    };
  });
  return pickWeighted(scaled);
}

let uidCounter = 0;
function uid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

export function formatRevenue(manYen: number): string {
  const neg = manYen < 0;
  const v = Math.abs(Math.round(manYen));
  const prefix = neg ? '-' : '';
  if (v >= 10000) {
    const oku = v / 10000;
    return `${prefix}${oku.toFixed(oku >= 10 ? 1 : 2)}億円`;
  }
  return `${prefix}${v.toLocaleString()}万円`;
}

export function getDebtLabel(debt: DebtLevel): string {
  switch (debt) {
    case 0:
      return '無借金';
    case 1:
      return '適正借入';
    case 2:
      return '過剰債務';
    case 3:
      return '自転車操業';
  }
}

export function calculatePercentile(
  archetype: BusinessArchetype,
  years: number,
  endingType: EndingType
): number {
  let survivalRateAtYear: number;
  if (years <= 1) {
    survivalRateAtYear = 0.92;
  } else if (years <= 3) {
    const t = (years - 1) / 2;
    survivalRateAtYear = archetype.survival1y * (1 - t) + archetype.survival3y * t;
  } else if (years <= 5) {
    const t = (years - 3) / 2;
    survivalRateAtYear = archetype.survival3y * (1 - t) + archetype.survival5y * t;
  } else if (years <= 10) {
    const t = (years - 5) / 5;
    survivalRateAtYear = archetype.survival5y * (1 - t) + archetype.survival10y * t;
  } else {
    survivalRateAtYear = archetype.survival10y * Math.pow(0.92, years - 10);
  }

  let pct = survivalRateAtYear * 100;
  if (endingType === 'ipo_listed' || endingType === 'centennial') {
    pct = Math.min(pct, 0.5);
  } else if (endingType === 'exit_ma_success') {
    pct = Math.min(pct, 3.5);
  } else if (endingType === 'closed_voluntary') {
    pct *= 0.85;
  }
  return Math.max(0.1, Math.min(99, Number(pct.toFixed(pct < 3 ? 1 : 0))));
}

export const ENDING_CATALOG: Record<
  EndingType,
  {
    title: string;
    badge: string;
    tone: EndingResult['tone'];
    defaultSummary: string;
    citation: SourceCitation;
  }
> = {
  bankrupt_cash: {
    title: '資金ショート倒産',
    badge: '破産・倒産',
    tone: 'bad',
    defaultSummary:
      '現預金が底を突き、支払いが不能に。夢と情熱だけでは越えられないキャッシュフローの壁に阻まれ、会社は静かに幕を閉じた。',
    citation: {
      source: '東京商工リサーチ「全国企業倒産状況」（2025年）',
      fact: '2025年の法的倒産は10,300件（負債1億円未満76.7%・不況型84.2%）。設立10年未満では販売不振70.3%・放漫経営11.0%が突出する。',
      evidenceLevel: 'primary',
    },
  },
  bankrupt_kuroji: {
    title: '黒字倒産（運転資金ショート）',
    badge: '黒字倒産',
    tone: 'bad',
    defaultSummary:
      '直近決算は営業黒字だったにもかかわらず、売掛金の回収サイトや借入元本返済・納税のキャッシュアウトが重なり通帳が枯渇。利益と現金は別物であることを痛感する幕切れとなった。',
    citation: {
      source: '日本政策金融公庫「小企業の経営指標調査」（2024・2025年度）※黒字倒産比率は民間参考値',
      fact: 'BtoB・ITの売掛金回収サイト中央値は1.1〜1.3か月。売上急増期ほど運転資本が膨張し、黒字でも現金が尽きる「勘定合って銭足らず」が起きる。',
      evidenceLevel: 'calibrated',
    },
  },
  bankrupt_chain: {
    title: '取引先連鎖倒産',
    badge: '連鎖倒産',
    tone: 'bad',
    defaultSummary:
      '主要取引先の破綻による売掛金の焦げ付きが致命傷となり、黒字基調のまま連鎖倒産。中小企業経営の恐ろしさを体現する結末となった。',
    citation: {
      source: '東京商工リサーチ「設立10年未満の倒産分析」（2025年）',
      fact: '設立10年未満の法人倒産において「他社倒産の余波（連鎖倒産）」は7.3%を占める。特定1社への過度な依存は最大のリスク要因となる。',
      evidenceLevel: 'primary',
    },
  },
  bankrupt_debt: {
    title: '過剰債務による破綻',
    badge: '債務超過',
    tone: 'bad',
    defaultSummary:
      '膨らみ続けた借入金の返済負担に耐えきれず、銀行の支援も打ち切られた。自転車操業の果てに破産手続きへ。',
    citation: {
      source: '帝国データバンク「ゼロゼロ融資後倒産動向調査」（2025年上期）',
      fact: '延命融資の返済開始期クラッシュは2025年上期累計2,272件に到達。政策金利1.5%を想定する企業が約3割にのぼる金利上昇局面では過剰債務が致命傷になりやすい。',
      evidenceLevel: 'primary',
    },
  },
  closed_burnout: {
    title: '過労・組織崩壊による廃業',
    badge: '体力限界',
    tone: 'bad',
    defaultSummary:
      '資金よりも先に経営者と現場の心身が限界に達した。どれだけ仕事があっても、続ける体力が尽きれば暖簾を下ろすしかない。',
    citation: {
      source: '帝国データバンク「人手不足倒産動向調査」（2025年度）※一部ゲーム演出',
      fact: '従業員離職が引き金の「従業員退職型・人手不足倒産」は2025年度118件（過去最多）。ただし代表自身の過労廃業のみの全国単独統計は出典不明。',
      evidenceLevel: 'calibrated',
    },
  },
  closed_voluntary: {
    title: '黒字・自主廃業（休廃業・解散）',
    badge: '休廃業・解散',
    tone: 'neutral',
    defaultSummary:
      '法的倒産に至る前に、自らの判断で暖簾を下ろした。ニュースになる倒産の6.5倍以上の企業が選ぶ、日本経済のリアルな幕引きだった。',
    citation: {
      source: '東京商工リサーチ／帝国データバンク「休廃業・解散企業動向調査」（2025年）',
      fact: '2025年の休廃業・解散は67,210件と法的倒産（10,300件）の約6.53倍。直前期黒字率は52.8%（TDB集計では49.1%と史上初の5割割れ）で、赤字見切り廃業と黒字廃業が半々を占める。',
      evidenceLevel: 'primary',
    },
  },
  closed_no_successor: {
    title: '後継者不在による廃業',
    badge: '承継断念',
    tone: 'neutral',
    defaultSummary:
      '築き上げた信用と技術は本物だったが、次世代へ繋ぐ後継者が見つからず自分の代で幕引き。現代日本を象徴する結末となった。',
    citation: {
      source: '帝国データバンク「全国『後継者不在率』動向調査」（2026年11月）',
      fact: '全国の後継者不在率は49.2%だが、従業員5人以下では62.0%（サービス67.5%・建設67.1%）と依然深刻。一方、親族外の「内部昇格（社内承継）」が35.1%へ台頭している。',
      evidenceLevel: 'primary',
    },
  },
  exit_ma_success: {
    title: 'M&Aイグジット成功',
    badge: '事業売却',
    tone: 'good',
    defaultSummary:
      '事業価値が高く評価され、大手グループへの好条件M&Aが成立。創業者として見事なイグジットを果たした。',
    citation: {
      source: 'レコフデータ（2025年）・INITIAL／経産省スタートアップ調査（2026年）',
      fact: '国内M&Aは過去最多5,115件（うち事業承継M&Aは1,028件）。近年の日本スタートアップEXITの約8割をM&Aが占める構造へ転換している。',
      evidenceLevel: 'primary',
    },
  },
  exit_ma_rescue: {
    title: '救済M&A・吸収合併',
    badge: '救済合併',
    tone: 'neutral',
    defaultSummary:
      '資金難の中で破産を回避し、同業大手への救済M&Aを決断。屋号は消えたが、顧客と従業員の雇用は守られた。',
    citation: {
      source: '中小企業庁（2025年度）※M&A類型別の全国構成比は出典不明',
      fact: '公的窓口の第三者承継成約は2,265件、民間支援機関経由は4,940件と過去最多。ただし「救済M&A vs 成長イグジット vs 承継M&A」の厳密な全国構成比を示す一次統計は未確認。',
      evidenceLevel: 'calibrated',
    },
  },
  ipo_listed: {
    title: 'IPO・株式上場達成',
    badge: '上場企業',
    tone: 'legend',
    defaultSummary:
      '幾多の危機を乗り越え、ついに証券取引所の鐘を鳴らした。日本の全法人から見れば約0.1%の狭き門を突破した伝説的な成功だ。',
    citation: {
      source: '経済産業省「スタートアップエコシステム調査」（2026年3月）',
      fact: '国内法人約400万社に対し上場企業は約4,000社（約0.1%）。外部出資スタートアップ10,364社の中でもIPO済は11.8%で、シリーズAから上場まで標準8〜12年を要する。',
      evidenceLevel: 'primary',
    },
  },
  centennial: {
    title: '創業100年・老舗の殿堂',
    badge: '百年企業',
    tone: 'legend',
    defaultSummary:
      '時代と世代を超え、ついに創業100年を達成。日本が世界に誇る「百年企業」の一角として歴史に名を刻んだ。',
    citation: {
      source: '東京商工リサーチ（2025年）※0年目からの100年到達率統計は出典不明',
      fact: '業歴50年以上の老舗でも環境不適応による倒産が全倒産の11.6%（過去最高）を占める。なお新規開業コーホートを100年追跡した公的統計は存在しない。',
      evidenceLevel: 'calibrated',
    },
  },
};

function buildEndingResult(
  state: CompanyState,
  type: EndingType,
  customSummary?: string
): EndingResult {
  const info = ENDING_CATALOG[type];
  return {
    type,
    title: info.title,
    badge: info.badge,
    tone: info.tone,
    summary: customSummary || info.defaultSummary,
    yearsSurvived: state.year,
    quartersSurvived: state.totalQuarters,
    finalRevenue: state.annualRevenue,
    peakRevenue: state.peakRevenue,
    finalEmployees: state.employees,
    percentileTop: calculatePercentile(state.archetype, state.year, type),
    citation: info.citation,
  };
}

export function createNewCompany(genre: GenreId): CompanyState {
  const pool =
    genre === 'random'
      ? ARCHETYPES
      : ARCHETYPES.filter((a) => a.genre === genre);
  const archetype = pickWeighted(pool);
  const origin = STARTUP_ORIGINS[pickRandom(archetype.allowedOrigins)];
  const location = LOCATIONS[pickRandom(archetype.allowedLocations)];
  const name = pickRandom(archetype.namePool);

  const founderAge = randInt(origin.initialAgeRange[0], origin.initialAgeRange[1]);
  // 公庫2026: 斯業経験あり80.5%・平均15.0年
  const founderExperienceYears =
    Math.random() < 0.8 ? randInt(4, Math.min(22, Math.max(6, founderAge - 22))) : randInt(0, 2);

  const expBonus = founderExperienceYears >= 10 ? 5 : founderExperienceYears <= 2 ? -5 : 0;

  const annualRevenue = Math.round(
    archetype.baseRevenue * origin.revenueMod * location.revenueMod * (0.9 + Math.random() * 0.2)
  );
  const keymen = createInitialKeymen(archetype, origin);
  const employees = Math.max(origin.initialEmployees, 1 + keymen.length);
  const finance = createInitialFinance(
    archetype,
    origin,
    location,
    annualRevenue,
    employees,
    keymen
  );
  const debtLevel = computeDebtLevel(getTotalDebt(finance.loans), annualRevenue);
  const cashStat = computeCashStat(finance.cashBalance, finance.runwayMonths);

  const stats: Stats = {
    cash: cashStat,
    trust: clamp(
      archetype.baseStats.trust +
        (origin.statMod.trust ?? 0) +
        (location.statMod.trust ?? 0) +
        expBonus +
        randInt(-5, 5),
      15,
      90
    ),
    health: clamp(
      archetype.baseStats.health +
        (origin.statMod.health ?? 0) +
        (location.statMod.health ?? 0) +
        randInt(-5, 5),
      40,
      90
    ),
    edge: clamp(
      archetype.baseStats.edge +
        (origin.statMod.edge ?? 0) +
        (location.statMod.edge ?? 0) +
        expBonus +
        randInt(-5, 5),
      20,
      90
    ),
  };

  const network = createInitialNetwork(archetype, name);
  const entityLabel = finance.entityType === 'corporation' ? '法人' : '個人事業主';

  const foundingEntry: TimelineEntry = {
    id: uid('log'),
    year: 1,
    quarter: 1,
    calendarYear: BASE_CALENDAR_YEAR,
    type: 'founding',
    title: `${name}、創業！`,
    body: `${location.name}にて「${archetype.name}」（${entityLabel}）として開業。代表${founderAge}歳（斯業経験${founderExperienceYears}年）、現預金 ${formatRevenue(finance.cashBalance)}・借入 ${formatRevenue(getTotalDebt(finance.loans))}からの船出。`,
    highlight: true,
  };

  return {
    id: uid('comp'),
    name,
    archetype,
    origin,
    location,
    year: 1,
    quarter: 1,
    totalQuarters: 1,
    calendarYear: BASE_CALENDAR_YEAR,
    founderAge,
    founderExperienceYears,
    annualRevenue,
    peakRevenue: annualRevenue,
    revenueHistory: [{ year: 1, quarter: 1, revenue: annualRevenue }],
    employees,
    debtLevel,
    stats,
    lastDeltas: {},
    finance,
    keymen,
    network,
    actionUsedThisQuarter: false,
    lastActionToast: null,
    lastBadDebtHit: 0,
    activeMacro: null,
    delayedEffects: [],
    activeModifiers: [],
    history: [foundingEntry],
    flags: origin.id === 'vc_seed' ? ['vc_backed'] : [],
    seenEvents: [],
    pendingEvent: null,
    awaitingStance: false,
    lastOutcome: null,
    status: 'playing',
    ending: null,
  };
}

function selectEventForQuarter(state: CompanyState): GameEvent | null {
  const hasDeadPeer = state.network.some(
    (p) => (p.role === 'peer' || p.role === 'competitor') && (p.status === 'bankrupt' || p.status === 'closed')
  );
  const hasAlivePeer = state.network.some(
    (p) => p.role === 'peer' && (p.status === 'active' || p.status === 'growing')
  );

  const eligible = GAME_EVENTS.filter((ev) => {
    if (
      ev.category !== 'universal' &&
      ev.category !== 'macro' &&
      ev.category !== state.archetype.genre
    ) {
      return false;
    }
    if (ev.minYear && state.year < ev.minYear) return false;
    if (ev.maxYear && state.year > ev.maxYear) return false;
    if (ev.minFounderAge && state.founderAge < ev.minFounderAge) return false;
    if (ev.requiresFlag && !state.flags.includes(ev.requiresFlag)) return false;
    if (ev.excludesFlag && state.flags.includes(ev.excludesFlag)) return false;
    if (ev.requiresMacro && (!state.activeMacro || !ev.requiresMacro.includes(state.activeMacro.id))) {
      return false;
    }
    if (ev.requiresDeadPeer && !hasDeadPeer) return false;
    if (ev.requiresAlivePeer && !hasAlivePeer) return false;
    if (ev.minCash !== undefined && state.stats.cash < ev.minCash) return false;
    if (ev.maxCash !== undefined && state.stats.cash > ev.maxCash) return false;
    if (ev.minTrust !== undefined && state.stats.trust < ev.minTrust) return false;
    if (ev.minEdge !== undefined && state.stats.edge < ev.minEdge) return false;
    if (ev.maxHealth !== undefined && state.stats.health > ev.maxHealth) return false;
    if (ev.minRevenue !== undefined && state.annualRevenue < ev.minRevenue) return false;
    if (ev.unique && state.seenEvents.includes(ev.id)) return false;
    const recent = state.seenEvents.slice(-6);
    if (recent.includes(ev.id)) return false;
    return true;
  });

  if (eligible.length === 0) return null;
  const weighted = eligible.map((ev) => ({
    ...ev,
    weight:
      ev.category === 'macro'
        ? ev.weight * 1.45
        : ev.category === state.archetype.genre
        ? ev.weight * 1.35
        : ev.weight,
  }));
  return pickWeighted(weighted);
}

function checkNaturalEndings(state: CompanyState): CompanyState {
  if (state.status === 'ended') return state;

  if (state.finance.cashBalance < 0) {
    // True 連鎖倒産 & 黒字倒産 detection!
    const isChain = state.lastBadDebtHit < 0;
    const isKuroji = state.finance.lastPL.operatingProfit > 0;
    const type: EndingType = isChain
      ? 'bankrupt_chain'
      : isKuroji
      ? 'bankrupt_kuroji'
      : state.debtLevel >= 2
      ? 'bankrupt_debt'
      : 'bankrupt_cash';
    const ending = buildEndingResult(state, type);
    return {
      ...state,
      status: 'ended',
      pendingEvent: null,
      awaitingStance: false,
      lastOutcome: null,
      ending,
      history: [
        ...state.history,
        {
          id: uid('log'),
          year: state.year,
          quarter: state.quarter,
          calendarYear: state.calendarYear,
          type: 'ending',
          title: ending.title,
          body: ending.summary,
          highlight: true,
          citation: ending.citation,
        },
      ],
    };
  }

  if (state.stats.health <= 0) {
    const ending = buildEndingResult(state, 'closed_burnout');
    return {
      ...state,
      status: 'ended',
      pendingEvent: null,
      awaitingStance: false,
      lastOutcome: null,
      ending,
      history: [
        ...state.history,
        {
          id: uid('log'),
          year: state.year,
          quarter: state.quarter,
          calendarYear: state.calendarYear,
          type: 'ending',
          title: ending.title,
          body: ending.summary,
          highlight: true,
          citation: ending.citation,
        },
      ],
    };
  }

  if (state.year >= 100) {
    const ending = buildEndingResult(state, 'centennial');
    return {
      ...state,
      status: 'ended',
      pendingEvent: null,
      awaitingStance: false,
      lastOutcome: null,
      ending,
      history: [
        ...state.history,
        {
          id: uid('log'),
          year: state.year,
          quarter: state.quarter,
          calendarYear: state.calendarYear,
          type: 'ending',
          title: ending.title,
          body: ending.summary,
          highlight: true,
          citation: ending.citation,
        },
      ],
    };
  }

  return state;
}

export function advanceQuarter(prevState: CompanyState): CompanyState {
  if (prevState.status === 'ended' || prevState.pendingEvent || prevState.awaitingStance) {
    return prevState;
  }

  const nextTotalQ = prevState.totalQuarters + 1;
  const isNewYear = prevState.quarter === 4;
  const newQuarter: Quarter = isNewYear ? 1 : ((prevState.quarter + 1) as Quarter);
  const newYear = isNewYear ? prevState.year + 1 : prevState.year;
  const newCalendarYear = isNewYear ? prevState.calendarYear + 1 : prevState.calendarYear;
  let newFounderAge = isNewYear ? prevState.founderAge + 1 : prevState.founderAge;

  const newHistory = [...prevState.history];
  const newFlags = [...prevState.flags];
  let currentKeymen = [...prevState.keymen];

  // Internal succession handoff if a designated Keyman or successor_ready exists at age 66+
  const designated = currentKeymen.find((k) => k.isDesignatedSuccessor);
  if (isNewYear && newFounderAge >= 66 && (designated || newFlags.includes('successor_ready'))) {
    if (designated) {
      newFounderAge = designated.age;
      currentKeymen = currentKeymen.filter((k) => k.id !== designated.id);
      newHistory.push({
        id: uid('log'),
        year: newYear,
        quarter: newQuarter,
        calendarYear: newCalendarYear,
        type: 'milestone',
        title: `社内承継・二代目代表「${designated.name}」就任！`,
        body: `長年会社を支えた${designated.roleLabel}「${designated.name}」（${designated.age}歳）へ正式に代表のバトンを渡した。社史は次世代へ続く。`,
        highlight: true,
        citation: {
          source: '帝国データバンク「全国『後継者不在率』動向調査」（2026年11月）',
          fact: '親族外の役員・従業員への「内部昇格（社内承継）」は35.1%に達し、同族承継（35.8%）と完全に並ぶ水準となっている。',
          evidenceLevel: 'primary',
        },
      });
    } else {
      newFounderAge = randInt(36, 44);
      const idx = newFlags.indexOf('successor_ready');
      if (idx >= 0) newFlags.splice(idx, 1);
      newHistory.push({
        id: uid('log'),
        year: newYear,
        quarter: newQuarter,
        calendarYear: newCalendarYear,
        type: 'milestone',
        title: '世代交代・新代表就任',
        body: `次世代の新代表（${newFounderAge}歳）へ完全にバトンが渡された。会社の歴史は新たな章へ。`,
        highlight: true,
      });
    }
  }

  // 1. Macro shock update / roll
  let activeMacro: ActiveMacro | null = prevState.activeMacro
    ? {
        ...prevState.activeMacro,
        remainingQuarters: prevState.activeMacro.remainingQuarters - 1,
      }
    : null;

  if (activeMacro && activeMacro.remainingQuarters <= 0) {
    const endedDef = MACRO_EVENTS[activeMacro.id];
    newHistory.push({
      id: uid('log'),
      year: newYear,
      quarter: newQuarter,
      calendarYear: newCalendarYear,
      type: 'macro',
      title: `【情勢収束】${endedDef.name}が落ち着きを見せる`,
      body: '荒れ狂った外部環境はようやく平常へと戻りつつある。',
    });
    activeMacro = null;
  }

  if (!activeMacro && nextTotalQ >= 3) {
    const shuffled = [...MACRO_LIST].sort(() => Math.random() - 0.5);
    for (const m of shuffled) {
      if (Math.random() < m.quarterlyProb) {
        const dur = randInt(m.durationQuarters[0], m.durationQuarters[1]);
        activeMacro = { id: m.id, remainingQuarters: dur, startedQuarter: nextTotalQ };
        newHistory.push({
          id: uid('log'),
          year: newYear,
          quarter: newQuarter,
          calendarYear: newCalendarYear,
          type: 'macro',
          title: `【社会情勢】${m.name}が発生！`,
          body: `${m.headline}。${m.description}`,
          highlight: true,
          citation: m.citation,
        });
        break;
      }
    }
  }

  // 2. Active modifiers
  const modDelta: StatDelta = { cash: 0, trust: 0, health: 0, edge: 0 };
  let modRevenueDrift = 0;
  const remainingModifiers: ActiveModifier[] = [];
  for (const mod of prevState.activeModifiers) {
    modDelta.cash = (modDelta.cash ?? 0) + (mod.perQuarterDelta.cash ?? 0);
    modDelta.trust = (modDelta.trust ?? 0) + (mod.perQuarterDelta.trust ?? 0);
    modDelta.health = (modDelta.health ?? 0) + (mod.perQuarterDelta.health ?? 0);
    modDelta.edge = (modDelta.edge ?? 0) + (mod.perQuarterDelta.edge ?? 0);
    if (mod.revenueDrift) modRevenueDrift += mod.revenueDrift;
    if (mod.remainingQuarters > 1) {
      remainingModifiers.push({ ...mod, remainingQuarters: mod.remainingQuarters - 1 });
    }
  }

  // 3. Delayed effects (ROLL ON LANDING — ZERO SPOILERS)
  const remainingDelayed: DelayedEffect[] = [];
  let delayedDelta: StatDelta = { cash: 0, trust: 0, health: 0, edge: 0 };
  let delayedRevMult = 1;
  let delayedEmpDelta = 0;
  let delayedDebtDelta = 0;
  let delayedOutcomeCard: LastOutcomeCard | null = null;

  for (const eff of prevState.delayedEffects) {
    if (eff.remainingQuarters <= 1) {
      const outcome = pickScaledOutcome(eff.outcomes, prevState.stats);
      delayedDelta = {
        cash: (delayedDelta.cash ?? 0) + (outcome.statDelta.cash ?? 0),
        trust: (delayedDelta.trust ?? 0) + (outcome.statDelta.trust ?? 0),
        health: (delayedDelta.health ?? 0) + (outcome.statDelta.health ?? 0),
        edge: (delayedDelta.edge ?? 0) + (outcome.statDelta.edge ?? 0),
      };
      if (outcome.revenueMultiplier) delayedRevMult *= outcome.revenueMultiplier;
      if (outcome.employeesDelta) delayedEmpDelta += outcome.employeesDelta;
      if (outcome.debtDelta) delayedDebtDelta += outcome.debtDelta;
      if (outcome.addFlags) {
        outcome.addFlags.forEach((f) => {
          if (!newFlags.includes(f)) newFlags.push(f);
        });
      }
      if (outcome.activeModifier) {
        remainingModifiers.push({ ...outcome.activeModifier, id: uid('mod') });
      }
      newHistory.push({
        id: uid('log'),
        year: newYear,
        quarter: newQuarter,
        calendarYear: newCalendarYear,
        type: 'delayed',
        title: `【時間差の結果】${outcome.logTitle}`,
        body: outcome.logBody,
        deltas: outcome.statDelta,
        highlight: true,
        citation: outcome.citation,
      });
      delayedOutcomeCard = {
        title: `【時間差の結果】${outcome.logTitle}`,
        body: outcome.logBody,
        deltas: outcome.statDelta,
        citation: outcome.citation,
        isDelayedReveal: true,
      };
    } else {
      remainingDelayed.push({ ...eff, remainingQuarters: eff.remainingQuarters - 1 });
    }
  }

  // 4. Simulate 10-company industry network & keymen
  const netTick = simulateNetworkAndKeymenOneQuarter(
    { ...prevState, keymen: currentKeymen },
    newYear,
    newQuarter,
    newCalendarYear,
    activeMacro
  );
  newHistory.push(...netTick.extraLogs);

  // 5. Non-financial stat organic drift
  const arch = prevState.archetype;
  const s = prevState.stats;
  const drift: StatDelta = { trust: 0, health: 0, edge: 0 };

  drift.trust = s.edge >= 52 ? (Math.random() < 0.65 ? 1 : 0) : s.edge < 32 ? -1 : 0;
  const ageWear = newFounderAge >= 60 ? 0.6 : 0;
  const keymanRelief = netTick.keymen.length > 0 ? 1 : 0;
  const trustedTeamBonus = netTick.keymen.some((k) => k.trait === '現場の信頼が厚い') ? 1 : 0;
  drift.health =
    -Math.round(arch.healthWear * 0.75 + ageWear + (Math.random() < 0.25 ? 1 : 0)) +
    keymanRelief +
    trustedTeamBonus;
  const decayScale = newYear >= 4 ? (arch.genre === 'it_startup' ? 0.7 : 0.5) : 0.75;
  drift.edge = Math.random() < arch.edgeDecay * decayScale * 0.55 ? -1 : 0;

  if (activeMacro) {
    const mDef = MACRO_EVENTS[activeMacro.id];
    const sens = arch.macroSensitivity[activeMacro.id];
    if (sens !== 0) {
      const sign = sens > 0 ? 1 : -1;
      const mag = Math.abs(sens) === 2 ? 1.35 : 0.75;
      drift.trust = (drift.trust ?? 0) + Math.round((mDef.baseQuarterImpact.trust ?? 0) * sign * mag);
      drift.edge = (drift.edge ?? 0) + Math.round((mDef.baseQuarterImpact.edge ?? 0) * sign * mag);
      if (mDef.baseQuarterImpact.health) {
        drift.health =
          (drift.health ?? 0) +
          (mDef.id === 'labor_shortage'
            ? Math.round(mDef.baseQuarterImpact.health * sign * mag)
            : Math.round(mDef.baseQuarterImpact.health));
      }
    }
  }

  const nextTrust = clamp(s.trust + (drift.trust ?? 0) + (modDelta.trust ?? 0) + (delayedDelta.trust ?? 0), 0, 100);
  const nextHealth = clamp(s.health + (drift.health ?? 0) + (modDelta.health ?? 0) + (delayedDelta.health ?? 0), 0, 100);
  const nextEdge = clamp(s.edge + (drift.edge ?? 0) + (modDelta.edge ?? 0) + (delayedDelta.edge ?? 0), 0, 100);

  // 6. Revenue update (driven by edge, trust, macro, network shocks, and early ramp)
  const earlyRamp = newYear === 1 ? 0.92 : newYear === 2 ? 0.98 : 1.01;
  const salesAceBonus = netTick.keymen.some((k) => k.trait === '顧客開拓が得意') ? 0.015 : 0;
  const macroRevMod = activeMacro ? arch.macroSensitivity[activeMacro.id] * 0.035 : 0;
  const revGrowth =
    earlyRamp +
    salesAceBonus +
    (nextEdge - 48) / 550 +
    (nextTrust - 50) / 1400 +
    macroRevMod +
    modRevenueDrift +
    (Math.random() * 0.04 - 0.02);

  const nextRevenue = Math.max(
    180,
    Math.round(prevState.annualRevenue * clamp(revGrowth * 100, 72, 130) / 100 * delayedRevMult * netTick.revenueShockMult)
  );
  const nextPeak = Math.max(prevState.peakRevenue, nextRevenue);

  let nextEmployees = Math.max(
    1 + netTick.keymen.length,
    prevState.employees + delayedEmpDelta + netTick.employeesDelta
  );
  if (isNewYear && nextRevenue > prevState.annualRevenue * 1.1 && prevState.finance.cashBalance > 300 && Math.random() < 0.35) {
    nextEmployees += 1;
  }

  // 7. REAL PL & CASHFLOW CALCULATION!
  const abstractCashImpulse = (modDelta.cash ?? 0) + (delayedDelta.cash ?? 0);
  const finStep = runQuarterlyFinance(
    {
      ...prevState,
      year: newYear,
      employees: nextEmployees,
      keymen: netTick.keymen,
      stats: { ...prevState.stats, trust: nextTrust, health: nextHealth, edge: nextEdge },
    },
    nextRevenue,
    newQuarter,
    activeMacro,
    abstractCashImpulse
  );

  // Apply real bad debt loss & safety kyosai emergency loan + delayed debt
  let finalFinance = {
    ...finStep.finance,
    cashBalance: Math.round(finStep.finance.cashBalance + netTick.badDebtCashHit + netTick.kyosaiEmergencyLoan),
  };
  if (netTick.kyosaiEmergencyLoan > 0) {
    finalFinance = {
      ...finalFinance,
      loans: [
        ...finalFinance.loans,
        {
          id: nextLoanId(),
          label: '経営セーフティ共済（無利子貸付）',
          principal: netTick.kyosaiEmergencyLoan,
          originalPrincipal: netTick.kyosaiEmergencyLoan,
          annualRate: 0,
          remainingQuarters: 20,
          graceQuarters: 2,
          isVariableRate: false,
        },
      ],
    };
  }
  if (delayedDebtDelta !== 0) {
    const adjusted = applyEventCashToFinance(finalFinance, nextRevenue, 0, delayedDebtDelta);
    finalFinance = adjusted.finance;
  }

  const syncedFinal = syncLiquidityMetrics(finalFinance, nextRevenue);
  finalFinance = syncedFinal.finance;
  const finalDebtLevel = syncedFinal.debtLevel;
  const finalCashStat = syncedFinal.cashStat;
  const totalDelta: StatDelta = {
    cash: finalCashStat - prevState.stats.cash,
    trust: nextTrust - prevState.stats.trust,
    health: nextHealth - prevState.stats.health,
    edge: nextEdge - prevState.stats.edge,
  };

  // 8. Annual Q4 settlement summary log & Q1 milestones
  if (newQuarter === 4) {
    const pl = finalFinance.lastPL;
    newHistory.push({
      id: uid('log'),
      year: newYear,
      quarter: 4,
      calendarYear: newCalendarYear,
      type: 'finance',
      title: `${newYear}期目 本決算サマリー`,
      body: `年換算売上 ${formatRevenue(nextRevenue)} / Q4営業利益 ${formatRevenue(pl.operatingProfit)} / 納税 ${formatRevenue(pl.taxPaid)} / 現預金 ${formatRevenue(finalFinance.cashBalance)}（ランウェイ${finalFinance.runwayMonths}ヶ月）`,
    });
  }

  if (isNewYear) {
    const milestoneMap: Record<number, string> = {
      3: '創業3年の壁を突破！日本の新規開業の多くが苦戦する最初の関門を越えた。',
      5: '創業5年達成。事業モデルが定着し、業界で確かな存在感を放ち始めている。',
      10: '創業10年突破！浮き沈みを乗り越え、揺るぎない歴史を刻み始めた。',
      20: '創業20年。時代の荒波を生き抜き、確かな老舗の風格を帯びている。',
      30: '創業30年達成！日本の企業のわずかひと握りしか辿り着けない領域だ。',
      50: '創業半世紀（50年）達成。世代を超えて愛される名門企業となった。',
    };
    if (milestoneMap[newYear]) {
      newHistory.push({
        id: uid('log'),
        year: newYear,
        quarter: newQuarter,
        calendarYear: newCalendarYear,
        type: 'milestone',
        title: `創業${newYear}周年`,
        body: milestoneMap[newYear],
        highlight: true,
      });
    }
  }

  let nextState: CompanyState = {
    ...prevState,
    year: newYear,
    quarter: newQuarter,
    totalQuarters: nextTotalQ,
    calendarYear: newCalendarYear,
    founderAge: newFounderAge,
    annualRevenue: nextRevenue,
    peakRevenue: nextPeak,
    revenueHistory: [
      ...prevState.revenueHistory,
      { year: newYear, quarter: newQuarter, revenue: nextRevenue },
    ],
    employees: nextEmployees,
    debtLevel: finalDebtLevel,
    stats: {
      cash: finalCashStat,
      trust: nextTrust,
      health: nextHealth,
      edge: nextEdge,
    },
    lastDeltas: totalDelta,
    finance: finalFinance,
    keymen: netTick.keymen,
    network: netTick.network,
    actionUsedThisQuarter: false,
    lastActionToast: null,
    lastBadDebtHit: netTick.badDebtCashHit + netTick.kyosaiEmergencyLoan,
    activeMacro,
    delayedEffects: remainingDelayed,
    activeModifiers: remainingModifiers,
    history: newHistory,
    flags: newFlags,
    lastOutcome: delayedOutcomeCard,
  };

  nextState = checkNaturalEndings(nextState);
  if (nextState.status === 'ended') {
    return nextState;
  }

  // 9. Roll event (~68% of quarters, ~92% if critical). Otherwise offer Quarterly Stance!
  const isCritical = finalCashStat <= 24 || nextHealth <= 32 || newFounderAge >= 62;
  const shouldTriggerEvent = isCritical ? Math.random() < 0.92 : Math.random() < 0.68;

  if (shouldTriggerEvent) {
    // 32% chance to fire a live dynamic named Keyman / 10-Company Network event!
    const dynEv = Math.random() < 0.34 ? generateDynamicEvent(nextState) : null;
    const ev = dynEv ?? selectEventForQuarter(nextState);
    if (ev) {
      return {
        ...nextState,
        pendingEvent: ev,
        awaitingStance: false,
        seenEvents: [...nextState.seenEvents, ev.id],
      };
    }
  }

  return {
    ...nextState,
    awaitingStance: true,
  };
}

export function applyQuarterlyStance(
  prevState: CompanyState,
  stance: QuarterlyStanceId
): CompanyState {
  if (!prevState.awaitingStance || prevState.status === 'ended') {
    return prevState;
  }

  let title = '';
  let body = '';
  let delta: StatDelta = {};
  let debtDelta = 0;
  let revMult = 1;

  if (stance === 'invest') {
    title = '経営方針：販促・商品磨き';
    body = '余剰資金を商品力と集客の磨き込みに投下。じわじわと競争力と信用が積み上がった。';
    delta = { cash: -4, edge: 3, trust: 2 };
    revMult = 1.03;
  } else if (stance === 'tighten') {
    title = '経営方針：財務・コスト引き締め';
    body = '無駄な経費を徹底的に見直し、手元のキャッシュフローを改善した。';
    delta = { cash: 4, health: -2 };
  } else if (stance === 'rest') {
    title = '経営方針：現場の休養・体制整備';
    body = '無理な稼働を控え、休暇取得と業務整理を優先。心身と組織のコンディションが回復した。';
    delta = { cash: -3, health: 6 };
  } else {
    if (prevState.finance.loans.length > 0 && prevState.finance.cashBalance >= 250) {
      title = '経営方針：借入の一部繰上返済';
      body = '手元資金の約3割を借入元本返済に充当！返済圧力が軽くなり、銀行からの信用も向上した。';
      delta = { trust: 3 };
      debtDelta = -1;
    } else {
      title = '経営方針：内部留保・堅実運転';
      body = '大きな波風を立てず堅実に本業を回し、小さくキャッシュと余力を積み上げた。';
      delta = { cash: 2, health: 1 };
    }
  }

  const nextRevenue = Math.max(180, Math.round(prevState.annualRevenue * revMult));
  const finUp = applyEventCashToFinance(
    prevState.finance,
    nextRevenue,
    delta.cash ?? 0,
    debtDelta
  );

  const nextStats: Stats = {
    cash: finUp.cashStat,
    trust: clamp(prevState.stats.trust + (delta.trust ?? 0), 0, 100),
    health: clamp(prevState.stats.health + (delta.health ?? 0), 0, 100),
    edge: clamp(prevState.stats.edge + (delta.edge ?? 0), 0, 100),
  };

  const nextPeak = Math.max(prevState.peakRevenue, nextRevenue);
  const updatedRevHistory =
    prevState.revenueHistory.length > 0
      ? [
          ...prevState.revenueHistory.slice(0, -1),
          { year: prevState.year, quarter: prevState.quarter, revenue: nextRevenue },
        ]
      : [{ year: prevState.year, quarter: prevState.quarter, revenue: nextRevenue }];

  const nextState: CompanyState = {
    ...prevState,
    annualRevenue: nextRevenue,
    peakRevenue: nextPeak,
    revenueHistory: updatedRevHistory,
    debtLevel: finUp.debtLevel,
    finance: finUp.finance,
    stats: nextStats,
    lastDeltas: delta,
    awaitingStance: false,
    lastOutcome: {
      title,
      body,
      deltas: delta,
    },
    history: [
      ...prevState.history,
      {
        id: uid('log'),
        year: prevState.year,
        quarter: prevState.quarter,
        calendarYear: prevState.calendarYear,
        type: 'stance',
        title,
        body,
        deltas: delta,
      },
    ],
  };

  return checkNaturalEndings(nextState);
}

/** Active Player Actions from Finance / Org & Network Tabs (1 per quarter) */
export function performActiveAction(
  prevState: CompanyState,
  action: ActiveActionId
): CompanyState {
  if (prevState.status === 'ended' || prevState.actionUsedThisQuarter) {
    return prevState;
  }

  let next = { ...prevState, actionUsedThisQuarter: true, lastBadDebtHit: 0 };
  let logTitle = '';
  let logBody = '';
  let logType: TimelineEntry['type'] = 'finance';
  let toastTone: 'good' | 'warn' | 'neutral' = 'neutral';
  let citation: SourceCitation | undefined;

  if (action === 'apply_loan') {
    const res = executeLoanApplication(prevState);
    next = {
      ...next,
      finance: res.finance,
      debtLevel: res.debtLevel,
      stats: { ...next.stats, cash: res.cashStat },
    };
    logTitle = res.logTitle;
    logBody = res.logBody;
    toastTone = res.approved === 'rejected' ? 'warn' : 'good';
    citation = {
      source: '日本政策金融公庫（2026年12月金利）・2026年度新規開業実態調査',
      fact: '無担保基準利率は3.65〜5.45%帯へ上昇。融資審査では信用力・黒字実績・債務比率が問われる。',
      evidenceLevel: 'primary',
    };
  } else if (action === 'prepay_loan') {
    if (prevState.finance.loans.length === 0 || prevState.finance.cashBalance < 150) {
      return prevState;
    }
    const sorted = [...prevState.finance.loans].sort((a, b) => b.annualRate - a.annualRate);
    const payAmt = Math.min(sorted[0].principal, Math.round(prevState.finance.cashBalance * 0.35));
    sorted[0] = { ...sorted[0], principal: sorted[0].principal - payAmt };
    const remaining = sorted.filter((l) => l.principal > 0);
    const synced = syncLiquidityMetrics(
      { ...prevState.finance, cashBalance: prevState.finance.cashBalance - payAmt, loans: remaining },
      prevState.annualRevenue
    );
    next = {
      ...next,
      finance: synced.finance,
      debtLevel: synced.debtLevel,
      stats: { ...next.stats, cash: synced.cashStat, trust: clamp(next.stats.trust + 4, 0, 100) },
    };
    logTitle = `借入 ${payAmt.toLocaleString()}万円を繰上返済`;
    logBody = '金利の高い融資枠を優先的に圧縮し、将来の利払い負担を軽減した。';
    toastTone = 'good';
  } else if (action === 'incorporate') {
    if (prevState.finance.entityType === 'corporation' || prevState.finance.cashBalance < 60) {
      return prevState;
    }
    const synced = syncLiquidityMetrics(
      {
        ...prevState.finance,
        entityType: 'corporation' as const,
        cashBalance: prevState.finance.cashBalance - 30,
      },
      prevState.annualRevenue
    );
    next = {
      ...next,
      finance: synced.finance,
      debtLevel: synced.debtLevel,
      stats: { ...next.stats, cash: synced.cashStat, trust: clamp(next.stats.trust + 8, 0, 100) },
    };
    logTitle = '法人成り（株式会社化）を完了！';
    logBody =
      '設立費用30万円を投じて法人化。社会的信用と融資枠・M&A対応力が向上したが、社会保険料の会社負担（約15%）が毎月発生する。';
    toastTone = 'good';
    citation = {
      source: '協会けんぽ（令和8年4月改定）・国税庁「令和8年度税制改正」',
      fact: '法人化すると赤字でも役員報酬・給与に対し約14.55〜15.36%の社会保険料会社負担が発生し、2027〜2028年の個人限定インボイス3割特例も対象外となる。',
      evidenceLevel: 'primary',
    };
  } else if (action === 'toggle_kyosai') {
    const enroll = !prevState.finance.safetyKyosai;
    const refund = !enroll ? Math.round(prevState.finance.safetyKyosaiBalance * 0.85) : 0;
    const synced = syncLiquidityMetrics(
      {
        ...prevState.finance,
        safetyKyosai: enroll,
        safetyKyosaiBalance: enroll ? prevState.finance.safetyKyosaiBalance : 0,
        cashBalance: prevState.finance.cashBalance + refund,
      },
      prevState.annualRevenue
    );
    next = {
      ...next,
      finance: synced.finance,
      debtLevel: synced.debtLevel,
      stats: { ...next.stats, cash: synced.cashStat },
    };
    logTitle = enroll
      ? '経営セーフティ共済へ加入！'
      : `経営セーフティ共済を解約（解約手当金 +${refund}万円）`;
    logBody = enroll
      ? '毎四半期12万円を積立開始。取引先倒産時に積立額の10倍まで無利子緊急貸付を受けられる。'
      : '掛金の支出を停止し積立の一部を受け取った。連鎖倒産時の無利子貸付は無効になる。';
    toastTone = enroll ? 'good' : 'neutral';
    citation = {
      source: '中小機構（2026年3月末）・令和6年度税制改正',
      fact: '約67万社が加入する連鎖倒産防止制度。2024年10月以降は解約後2年以内の再加入掛金が損金不算入となり、継続保有が重視される。',
      evidenceLevel: 'primary',
    };
  } else if (action === 'hire_keyman') {
    if (prevState.keymen.length >= 3 || prevState.finance.cashBalance < 80) {
      return prevState;
    }
    const cost = 60;
    const newKp = generateKeyPerson(prevState.archetype);
    const synced = syncLiquidityMetrics(
      { ...prevState.finance, cashBalance: prevState.finance.cashBalance - cost },
      prevState.annualRevenue
    );
    next = {
      ...next,
      finance: synced.finance,
      debtLevel: synced.debtLevel,
      keymen: [...prevState.keymen, newKp],
      employees: prevState.employees + 1,
      stats: { ...next.stats, cash: synced.cashStat, edge: clamp(next.stats.edge + 4, 0, 100) },
    };
    logType = 'org';
    logTitle = `キーマン採用：${newKp.roleLabel}「${newKp.name}」が入社！`;
    logBody = `採用費 ${cost}万円で即戦力（スキル${newKp.skill}・${newKp.trait}）を迎え入れた。四半期報酬は ${newKp.salaryPerQuarter}万円。`;
    toastTone = 'good';
    citation = {
      source: 'マイナビ「中途採用状況調査2026年版（2025年実績）」',
      fact: '従業員3〜50人企業の年間中途採用費平均は103.9万円、求人広告単価は25〜39万円、人材紹介は理論年収の30〜35%が相場。',
      evidenceLevel: 'primary',
    };
  } else if (action === 'credit_check') {
    if (prevState.finance.cashBalance < 20) return prevState;
    const cost = 15;
    const warnedNames: string[] = [];
    const updatedNet = prevState.network.map((c) => {
      if (c.role === 'client' && c.status !== 'bankrupt' && c.status !== 'closed') {
        const risky = c.financialHealth <= 40;
        if (risky) {
          warnedNames.push(c.name);
          return {
            ...c,
            insolvencySuspected: true,
            revenueShare: Math.max(0.08, Number((c.revenueShare * 0.7).toFixed(2))),
          };
        }
      }
      return c;
    });
    const synced = syncLiquidityMetrics(
      { ...prevState.finance, cashBalance: prevState.finance.cashBalance - cost },
      prevState.annualRevenue
    );
    next = {
      ...next,
      finance: synced.finance,
      debtLevel: synced.debtLevel,
      stats: { ...next.stats, cash: synced.cashStat },
      network: updatedNet,
    };
    logType = 'org';
    logTitle =
      warnedNames.length > 0
        ? `与信調査で警戒信号！${warnedNames.join('・')}の与信枠を縮小`
        : '主要取引先の与信調査を実施（異常なし）';
    logBody =
      warnedNames.length > 0
        ? '債務超過の兆候を早期察知し、取引依存度と売掛金リスクを先手で引き下げた！'
        : '調査費15万円で主要取引先の財務状況を確認。現時点で危険な兆候は見られなかった。';
    toastTone = warnedNames.length > 0 ? 'warn' : 'good';
    citation = {
      source: '東京商工リサーチ「倒産企業の財務データ分析」（2025年）',
      fact: '2025年倒産企業の71.1%は倒産直前の最新決算期ですでに債務超過に陥っていた。定期的な与信確認が連鎖倒産を防ぐ。',
      evidenceLevel: 'primary',
    };
  } else if (action === 'diversify_clients') {
    if (prevState.finance.cashBalance < 40) return prevState;
    const cost = 30;
    const updatedNet = prevState.network.map((c) =>
      c.role === 'client' && c.revenueShare > 0.25
        ? { ...c, revenueShare: Number(Math.max(0.18, c.revenueShare - 0.08).toFixed(2)) }
        : c
    );
    const nextRev = Math.round(prevState.annualRevenue * 1.05);
    const synced = syncLiquidityMetrics(
      { ...prevState.finance, cashBalance: prevState.finance.cashBalance - cost },
      nextRev
    );
    next = {
      ...next,
      annualRevenue: nextRev,
      peakRevenue: Math.max(prevState.peakRevenue, nextRev),
      finance: synced.finance,
      debtLevel: synced.debtLevel,
      network: updatedNet,
      stats: {
        ...next.stats,
        cash: synced.cashStat,
        health: clamp(next.stats.health - 3, 0, 100),
        trust: clamp(next.stats.trust + 3, 0, 100),
      },
    };
    logType = 'org';
    logTitle = '新規販路開拓を実施！1社依存度を低減';
    logBody =
      '営業費30万円を投じて新規顧客を開拓。売上が5%伸び、最大取引先への依存リスクが軽減された。';
    toastTone = 'good';
    citation = {
      source: '2020年版中小企業白書（25,249社分析）',
      fact: '最大取引先依存度を30〜50%に抑えつつ販売先数を増やすハイブリッド戦略が、10年間の売上成長率で最も高い成果を示している。',
      evidenceLevel: 'primary',
    };
  }

  return checkNaturalEndings({
    ...next,
    lastActionToast: { title: logTitle, body: logBody, tone: toastTone },
    history: [
      ...next.history,
      {
        id: uid('log'),
        year: next.year,
        quarter: next.quarter,
        calendarYear: next.calendarYear,
        type: logType,
        title: logTitle,
        body: logBody,
        citation,
      },
    ],
  });
}

/** Care for a specific named keyman (1-on-1 & bonus) */
export function careForKeyman(prevState: CompanyState, keymanId: string): CompanyState {
  if (prevState.status === 'ended' || prevState.actionUsedThisQuarter || prevState.finance.cashBalance < 30) {
    return prevState;
  }
  const kp = prevState.keymen.find((k) => k.id === keymanId);
  if (!kp) return prevState;

  const cost = 25;
  const synced = syncLiquidityMetrics(
    { ...prevState.finance, cashBalance: prevState.finance.cashBalance - cost },
    prevState.annualRevenue
  );
  const nextKeymen = prevState.keymen.map((k) =>
    k.id === keymanId
      ? {
          ...k,
          loyalty: clamp(k.loyalty + 18, 0, 100),
          burnout: clamp(k.burnout - 20, 0, 100),
        }
      : k
  );

  return {
    ...prevState,
    actionUsedThisQuarter: true,
    lastActionToast: {
      title: `1on1・特別賞与：「${kp.name}」をフォロー`,
      body: '忠誠度 +18・疲弊 -20（特別賞与25万円）',
      tone: 'good',
    },
    finance: synced.finance,
    debtLevel: synced.debtLevel,
    stats: { ...prevState.stats, cash: synced.cashStat },
    keymen: nextKeymen,
    history: [
      ...prevState.history,
      {
        id: uid('log'),
        year: prevState.year,
        quarter: prevState.quarter,
        calendarYear: prevState.calendarYear,
        type: 'org',
        title: `1on1・特別賞与：「${kp.name}」のモチベーション回復`,
        body: `特別賞与25万円と面談を実施。忠誠度が大きく上がり、疲弊も軽減された。`,
      },
    ],
  };
}

/** Designate a keyman as official internal successor */
export function designateSuccessor(prevState: CompanyState, keymanId: string): CompanyState {
  const kp = prevState.keymen.find((k) => k.id === keymanId);
  if (!kp || kp.tenureQuarters < 4) return prevState;

  const nextKeymen = prevState.keymen.map((k) => ({
    ...k,
    isDesignatedSuccessor: k.id === keymanId,
  }));
  const flags = prevState.flags.includes('successor_ready')
    ? prevState.flags
    : [...prevState.flags, 'successor_ready'];

  return {
    ...prevState,
    lastActionToast: {
      title: `後継者指名：「${kp.name}」`,
      body: '社内承継の育成体制が整いました。',
      tone: 'good',
    },
    keymen: nextKeymen,
    flags,
    history: [
      ...prevState.history,
      {
        id: uid('log'),
        year: prevState.year,
        quarter: prevState.quarter,
        calendarYear: prevState.calendarYear,
        type: 'org',
        title: `社内承継の後継者に「${kp.name}」を指名！`,
        body: `${kp.roleLabel}「${kp.name}」を次期代表候補として育成開始。代表が引退年齢を迎えた際、スムーズにバトンを渡せる。`,
        highlight: true,
      },
    ],
  };
}

export function advanceFastForward(prevState: CompanyState, maxSteps = 4): CompanyState {
  let current = prevState;
  for (let i = 0; i < maxSteps; i++) {
    if (current.status === 'ended' || current.pendingEvent) break;
    if (current.awaitingStance) {
      const autoStance: QuarterlyStanceId =
        current.stats.health <= 45
          ? 'rest'
          : current.stats.cash <= 35
          ? 'tighten'
          : 'repay_or_save';
      current = applyQuarterlyStance(current, autoStance);
      if (current.status === 'ended') break;
    }
    current = advanceQuarter(current);
    if (current.status === 'ended' || current.pendingEvent || current.lastOutcome?.isDelayedReveal) {
      break;
    }
  }
  return current;
}

export function resolveChoice(prevState: CompanyState, choiceId: string): CompanyState {
  if (!prevState.pendingEvent || prevState.status === 'ended') {
    return prevState;
  }

  const event = prevState.pendingEvent;
  const choice = event.choices.find((c) => c.id === choiceId);
  if (!choice) return prevState;

  const outcome = pickScaledOutcome(choice.outcomes, prevState.stats);

  const nextRevenue = outcome.revenueMultiplier
    ? Math.max(180, Math.round(prevState.annualRevenue * outcome.revenueMultiplier))
    : prevState.annualRevenue;
  const nextPeak = Math.max(prevState.peakRevenue, nextRevenue);
  const nextEmployees = Math.max(
    1 + prevState.keymen.length,
    prevState.employees + (outcome.employeesDelta ?? 0)
  );

  // Convert event's cash & debt deltas into real JPY finance!
  const finUp = applyEventCashToFinance(
    prevState.finance,
    nextRevenue,
    outcome.statDelta.cash ?? 0,
    outcome.debtDelta ?? 0
  );

  const nextStats: Stats = {
    cash: finUp.cashStat,
    trust: clamp(prevState.stats.trust + (outcome.statDelta.trust ?? 0), 0, 100),
    health: clamp(prevState.stats.health + (outcome.statDelta.health ?? 0), 0, 100),
    edge: clamp(prevState.stats.edge + (outcome.statDelta.edge ?? 0), 0, 100),
  };

  const flagSet = new Set(prevState.flags);
  outcome.addFlags?.forEach((f) => flagSet.add(f));
  outcome.removeFlags?.forEach((f) => flagSet.delete(f));

  const nextDelayed = outcome.delayedEffect
    ? [...prevState.delayedEffects, { ...outcome.delayedEffect, id: uid('del') }]
    : prevState.delayedEffects;

  const nextModifiers = outcome.activeModifier
    ? [...prevState.activeModifiers, { ...outcome.activeModifier, id: uid('mod') }]
    : prevState.activeModifiers;

  const citation = outcome.citation ?? event.citation;

  const logEntry: TimelineEntry = {
    id: uid('log'),
    year: prevState.year,
    quarter: prevState.quarter,
    calendarYear: prevState.calendarYear,
    type: 'event',
    title: outcome.logTitle,
    body: outcome.logBody,
    choiceLabel: choice.label,
    deltas: outcome.statDelta,
    citation,
  };

  const updatedRevHistory =
    prevState.revenueHistory.length > 0
      ? [
          ...prevState.revenueHistory.slice(0, -1),
          { year: prevState.year, quarter: prevState.quarter, revenue: nextRevenue },
        ]
      : [{ year: prevState.year, quarter: prevState.quarter, revenue: nextRevenue }];

  let nextState: CompanyState = {
    ...prevState,
    annualRevenue: nextRevenue,
    peakRevenue: nextPeak,
    revenueHistory: updatedRevHistory,
    employees: nextEmployees,
    debtLevel: finUp.debtLevel,
    finance: finUp.finance,
    stats: nextStats,
    lastDeltas: outcome.statDelta,
    delayedEffects: nextDelayed,
    activeModifiers: nextModifiers,
    flags: Array.from(flagSet),
    pendingEvent: null,
    awaitingStance: false,
    lastOutcome: {
      title: outcome.logTitle,
      body: outcome.logBody,
      choiceLabel: choice.label,
      deltas: outcome.statDelta,
      citation,
    },
    history: [...prevState.history, logEntry],
  };

  if (outcome.triggerEnding) {
    const ending = buildEndingResult(
      nextState,
      outcome.triggerEnding.type,
      outcome.triggerEnding.summary
    );
    return {
      ...nextState,
      status: 'ended',
      lastOutcome: null,
      ending,
      history: [
        ...nextState.history,
        {
          id: uid('log'),
          year: nextState.year,
          quarter: nextState.quarter,
          calendarYear: nextState.calendarYear,
          type: 'ending',
          title: ending.title,
          body: ending.summary,
          highlight: true,
          citation: ending.citation,
        },
      ],
    };
  }

  return checkNaturalEndings(nextState);
}

export function buildShareText(state: CompanyState): string {
  if (!state.ending) return '';
  const e = state.ending;
  const alivePeers = state.network.filter(
    (p) => p.role === 'peer' && (p.status === 'active' || p.status === 'growing')
  ).length;
  return [
    `【360万分の1 〜日本の会社生存シミュレーター〜】`,
    `社名：${state.name}（${state.archetype.name} / ${state.origin.name}）`,
    `結末：${e.title}（生存 ${e.yearsSurvived}年 / 同業種内 上位${e.percentileTop}%）`,
    `最終年商：${formatRevenue(e.finalRevenue)}（最高 ${formatRevenue(e.peakRevenue)} / 現預金 ${formatRevenue(state.finance.cashBalance)}）`,
    `同期の生存：${alivePeers}社 / キーマン：${state.keymen.length}名`,
    `#360万分の1 #会社生存シミュレーター`,
  ].join('\n');
}
