import {
  ARCHETYPES,
  LOCATIONS,
  STARTUP_ORIGINS,
} from '../data/archetypes';
import { GAME_EVENTS } from '../data/events';
import { MACRO_EVENTS, MACRO_LIST } from '../data/macros';
import type {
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
  PeerCompany,
  Quarter,
  QuarterlyStanceId,
  SourceCitation,
  StatDelta,
  Stats,
  TimelineEntry,
} from '../types/game';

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

/**
 * Dynamically scales outcome weights based on current company stats!
 * Example: statScaling: { trust: 0.8 } with trust=80 adds +48% relative weight.
 */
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
  const v = Math.max(0, Math.round(manYen));
  if (v >= 10000) {
    const oku = v / 10000;
    return `${oku.toFixed(oku >= 10 ? 1 : 2)}億円`;
  }
  return `${v.toLocaleString()}万円`;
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
      '運転資金が底を突き、支払いが不能に。夢と情熱だけでは越えられないキャッシュフローの壁に阻まれ、会社は静かに幕を閉じた。',
    citation: {
      source: '東京商工リサーチ「全国企業倒産状況」（2025年）',
      fact: '2025年の法的倒産は10,300件（負債1億円未満76.7%・不況型84.2%）。設立10年未満では販売不振70.3%・放漫経営11.0%。（※なお「黒字倒産35.7%」は民間解説参考値であり公的統計直接値ではない）',
      evidenceLevel: 'primary',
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
      source: '東京商工リサーチ「休廃業・解散企業動向調査」（2025年）',
      fact: '休廃業企業の代表者平均年齢は74.9歳（60代以上が90.6%）。中小企業全体の後継者不在率も50.8〜53%と過半数が未定の状態にある。',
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

function generatePeers(excludeName: string): PeerCompany[] {
  const usedNames = new Set<string>([excludeName]);
  const peers: PeerCompany[] = [];
  for (let i = 0; i < 4; i++) {
    const arch = pickWeighted(ARCHETYPES);
    let name = pickRandom(arch.namePool);
    if (usedNames.has(name)) {
      name = `${name} 2号`;
    }
    usedNames.add(name);
    peers.push({
      id: uid('peer'),
      name,
      archetypeName: arch.name,
      genre: arch.genre,
      status: 'active',
    });
  }
  return peers;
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

  const stats: Stats = {
    cash: clamp(
      archetype.baseStats.cash + (origin.statMod.cash ?? 0) + (location.statMod.cash ?? 0) + randInt(-14, 8),
      10,
      88
    ),
    trust: clamp(
      archetype.baseStats.trust + (origin.statMod.trust ?? 0) + (location.statMod.trust ?? 0) + randInt(-6, 6),
      15,
      90
    ),
    health: clamp(
      archetype.baseStats.health + (origin.statMod.health ?? 0) + (location.statMod.health ?? 0) + randInt(-5, 5),
      38,
      90
    ),
    edge: clamp(
      archetype.baseStats.edge + (origin.statMod.edge ?? 0) + (location.statMod.edge ?? 0) + randInt(-6, 6),
      20,
      90
    ),
  };

  const founderAge = randInt(origin.initialAgeRange[0], origin.initialAgeRange[1]);
  const annualRevenue = Math.round(
    archetype.baseRevenue * origin.revenueMod * location.revenueMod * (0.9 + Math.random() * 0.2)
  );
  const peers = generatePeers(name);

  const foundingEntry: TimelineEntry = {
    id: uid('log'),
    year: 1,
    quarter: 1,
    calendarYear: BASE_CALENDAR_YEAR,
    type: 'founding',
    title: `${name}、創業！`,
    body: `${location.name}にて「${archetype.name}」として開業（${origin.name}・代表${founderAge}歳）。四半期ごとに経営判断を重ね、まずは創業3年・10年の壁を越えられるか。`,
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
    annualRevenue,
    peakRevenue: annualRevenue,
    revenueHistory: [{ year: 1, quarter: 1, revenue: annualRevenue }],
    employees: origin.initialEmployees,
    debtLevel: origin.initialDebt,
    stats,
    lastDeltas: {},
    activeMacro: null,
    delayedEffects: [],
    activeModifiers: [],
    peers,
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

function simulatePeersOneQuarter(
  peers: PeerCompany[],
  newYear: number,
  newQuarter: Quarter,
  activeMacro: ActiveMacro | null
): PeerCompany[] {
  const macroRisk = activeMacro ? MACRO_EVENTS[activeMacro.id].peerRiskMod : 1.0;

  return peers.map((peer) => {
    if (peer.status !== 'active' && peer.status !== 'growing') {
      return peer;
    }

    // Calibrated quarterly hazard rates aligned with Deep Research 0-year cohort curves
    let baseHazard = 0.014;
    if (newYear <= 2) baseHazard = 0.028;
    else if (newYear <= 5) baseHazard = 0.019;
    else if (newYear <= 10) baseHazard = 0.013;

    if (peer.genre === 'food_service') baseHazard *= 1.55;
    if (peer.genre === 'btob_craft') baseHazard *= 0.55;
    if (peer.status === 'growing') baseHazard *= 0.65;

    const failProb = Math.min(0.14, baseHazard * macroRisk);
    const r = Math.random();

    if (r < failProb) {
      // TSR 2025: 休廃業・解散 (86.7%) vs 法的倒産 (13.3%) — in early years slightly higher bankruptcy share
      const voluntaryChance = newYear >= 6 ? 0.82 : 0.62;
      if (Math.random() < voluntaryChance) {
        const volReasons =
          newYear >= 12
            ? ['後継者不在で廃業', '黒字・自主廃業', '高齢化により解散']
            : ['赤字見切り廃業', '体力限界・自主廃業', '黒字・自主廃業'];
        return {
          ...peer,
          status: 'closed_voluntary',
          endYear: newYear,
          endQuarter: newQuarter,
          endReason: pickRandom(volReasons),
        };
      }
      const reasons = [
        '資金ショート倒産',
        '黒字倒産（資金枯渇）',
        '人手不足倒産',
        '債務超過で破産',
      ];
      return {
        ...peer,
        status: 'closed_bankrupt',
        endYear: newYear,
        endQuarter: newQuarter,
        endReason: pickRandom(reasons),
      };
    }

    if (newYear >= 4 && r > 0.991) {
      if (peer.genre === 'it_startup' && newYear >= 6 && Math.random() < 0.35) {
        return {
          ...peer,
          status: 'ipo',
          endYear: newYear,
          endQuarter: newQuarter,
          endReason: 'IPO上場達成',
        };
      }
      return {
        ...peer,
        status: 'exited_ma',
        endYear: newYear,
        endQuarter: newQuarter,
        endReason: '大手へM&A売却',
      };
    }

    if (peer.status === 'active' && newYear >= 3 && Math.random() < 0.03) {
      return { ...peer, status: 'growing' };
    }

    return peer;
  });
}

function selectEventForQuarter(state: CompanyState): GameEvent | null {
  const hasDeadPeer = state.peers.some(
    (p) => p.status === 'closed_bankrupt' || p.status === 'closed_voluntary'
  );
  const hasAlivePeer = state.peers.some(
    (p) => p.status === 'active' || p.status === 'growing'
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

  if (state.stats.cash <= 0) {
    const type: EndingType = state.debtLevel >= 2 ? 'bankrupt_debt' : 'bankrupt_cash';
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

  // Succession handoff on new year when founder hits 66+
  if (isNewYear && newFlags.includes('successor_ready') && newFounderAge >= 66) {
    newFounderAge = randInt(34, 42);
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

  // 2. Process active modifiers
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

  // 3. Process delayed effects (ROLL ON LANDING using live stats — ZERO SPOILERS!)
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

  // 4. Quarterly organic drift (distinct trust vs edge roles + employee scale exposure)
  const arch = prevState.archetype;
  const s = prevState.stats;
  const delta: StatDelta = { cash: 0, trust: 0, health: 0, edge: 0 };

  const businessStrength = (s.trust * 0.45 + s.edge * 0.55 - 45) / 11;
  let phaseCashDrift = 0;
  if (newYear <= 2) {
    phaseCashDrift = -arch.earlyCashBurn * 1.5;
  } else if (newYear === 3) {
    phaseCashDrift = -arch.earlyCashBurn * 0.55;
  } else {
    phaseCashDrift =
      arch.genre === 'btob_craft'
        ? 1.1
        : arch.genre === 'food_service'
        ? -0.35
        : arch.genre === 'it_startup'
        ? 0.1
        : 0.35;
  }

  // Single clean debt drag (no duplicate loan modifier!)
  const debtDrag = prevState.debtLevel * -1.25;
  delta.cash = Math.round(
    businessStrength + phaseCashDrift + debtDrag + (Math.random() * 4 - 2)
  );

  // Trust drifts gently with edge
  delta.trust =
    s.edge >= 52 ? (Math.random() < 0.65 ? 1 : 0) : s.edge < 32 ? -1 : 0;

  // Health wear
  const ageWear = newFounderAge >= 60 ? 0.6 : 0;
  const naturalRest = s.cash >= 52 && Math.random() < 0.55 ? 1 : 0;
  delta.health =
    -Math.round(arch.healthWear * 0.75 + ageWear + (Math.random() < 0.25 ? 1 : 0)) + naturalRest;

  // Edge decays slower once established
  const decayScale = newYear >= 4 ? (arch.genre === 'it_startup' ? 0.7 : 0.5) : 0.75;
  delta.edge = Math.random() < arch.edgeDecay * decayScale * 0.55 ? -1 : 0;

  // Macro shock impact (high Trust cushions negative macro hits; large payroll increases crisis exposure)
  if (activeMacro) {
    const mDef = MACRO_EVENTS[activeMacro.id];
    const sens = arch.macroSensitivity[activeMacro.id];
    if (sens !== 0) {
      const sign = sens > 0 ? 1 : -1;
      const mag = Math.abs(sens) === 2 ? 1.35 : 0.75;
      let cashHit = Math.round((mDef.baseQuarterImpact.cash ?? 0) * sign * mag);
      if (cashHit < 0) {
        if (s.trust >= 65) cashHit += 1; // Trust buffers recession!
        if (prevState.employees >= 8 && mDef.tone === 'crisis') cashHit -= 1; // Scale fixed-cost exposure!
      }
      delta.cash = (delta.cash ?? 0) + cashHit;
      delta.trust = (delta.trust ?? 0) + Math.round((mDef.baseQuarterImpact.trust ?? 0) * sign * mag);
      delta.edge = (delta.edge ?? 0) + Math.round((mDef.baseQuarterImpact.edge ?? 0) * sign * mag);
      if (mDef.baseQuarterImpact.health) {
        delta.health =
          (delta.health ?? 0) +
          (mDef.id === 'labor_shortage'
            ? Math.round(mDef.baseQuarterImpact.health * sign * mag)
            : Math.round(mDef.baseQuarterImpact.health));
      }
    }
  }

  const totalDelta: StatDelta = {
    cash: (delta.cash ?? 0) + (modDelta.cash ?? 0) + (delayedDelta.cash ?? 0),
    trust: (delta.trust ?? 0) + (modDelta.trust ?? 0) + (delayedDelta.trust ?? 0),
    health: (delta.health ?? 0) + (modDelta.health ?? 0) + (delayedDelta.health ?? 0),
    edge: (delta.edge ?? 0) + (modDelta.edge ?? 0) + (delayedDelta.edge ?? 0),
  };

  const nextStats: Stats = {
    cash: clamp(s.cash + (totalDelta.cash ?? 0), 0, 100),
    trust: clamp(s.trust + (totalDelta.trust ?? 0), 0, 100),
    health: clamp(s.health + (totalDelta.health ?? 0), 0, 100),
    edge: clamp(s.edge + (totalDelta.edge ?? 0), 0, 100),
  };

  // Edge primarily drives revenue growth rate!
  const revGrowth =
    1 +
    (nextStats.edge - 48) / 700 +
    (nextStats.trust - 50) / 1600 +
    (activeMacro ? arch.macroSensitivity[activeMacro.id] * 0.02 : 0) +
    modRevenueDrift +
    (Math.random() * 0.03 - 0.015);
  const nextRevenue = Math.max(
    150,
    Math.round(prevState.annualRevenue * revGrowth * delayedRevMult)
  );
  const nextPeak = Math.max(prevState.peakRevenue, nextRevenue);

  let nextEmployees = Math.max(1, prevState.employees + delayedEmpDelta);
  if (isNewYear) {
    if (nextRevenue > prevState.annualRevenue * 1.08 && nextStats.cash > 52 && Math.random() < 0.4) {
      nextEmployees += 1;
    } else if (nextStats.cash < 25 && nextEmployees > 1 && Math.random() < 0.35) {
      nextEmployees -= 1;
    }
  }

  let nextDebt = clamp(prevState.debtLevel + delayedDebtDelta, 0, 3) as DebtLevel;
  if (isNewYear && nextDebt > 0 && nextStats.cash >= 62 && Math.random() < 0.5) {
    nextDebt = (nextDebt - 1) as DebtLevel;
  }

  const nextPeers = simulatePeersOneQuarter(prevState.peers, newYear, newQuarter, activeMacro);

  // 5. Annual milestones on Q1
  if (isNewYear) {
    const milestoneMap: Record<number, string> = {
      3: '創業3年の壁を突破！日本の新規開業の多くが消える最初の関門を越えた。',
      5: '創業5年達成。事業モデルが定着し、業界で確かな存在感を放ち始めている。',
      10: '創業10年突破！日本の10年生存率の壁をくぐり抜けた、選ばれし生存企業だ。',
      20: '創業20年。浮き沈みの激しい時代を生き抜き、確かな歴史を刻んでいる。',
      30: '創業30年・老舗の仲間入り！日本の企業のわずか数%しか辿り着けない領域だ。',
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
    debtLevel: nextDebt,
    stats: nextStats,
    lastDeltas: totalDelta,
    activeMacro,
    delayedEffects: remainingDelayed,
    activeModifiers: remainingModifiers,
    peers: nextPeers,
    history: newHistory,
    flags: newFlags,
    lastOutcome: delayedOutcomeCard,
  };

  nextState = checkNaturalEndings(nextState);
  if (nextState.status === 'ended') {
    return nextState;
  }

  // 6. Roll event (~65% of quarters, ~92% if critical). Otherwise offer Quarterly Management Stance!
  const isCritical = nextStats.cash <= 24 || nextStats.health <= 32 || newFounderAge >= 62;
  const shouldTriggerEvent = isCritical ? Math.random() < 0.92 : Math.random() < 0.65;

  if (shouldTriggerEvent) {
    const ev = selectEventForQuarter(nextState);
    if (ev) {
      return {
        ...nextState,
        pendingEvent: ev,
        awaitingStance: false,
        seenEvents: [...nextState.seenEvents, ev.id],
      };
    }
  }

  // No dead turns! Let player pick their Quarterly Management Stance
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
    delta = { cash: -5, edge: 3, trust: 2 };
    revMult = 1.02;
  } else if (stance === 'tighten') {
    title = '経営方針：財務・コスト引き締め';
    body = '無駄な経費を徹底的に見直し、手元のキャッシュフローを改善した。';
    delta = { cash: 3, health: -2 };
  } else if (stance === 'rest') {
    title = '経営方針：現場の休養・体制整備';
    body = '無理な稼働を控え、休暇取得と業務整理を優先。心身と組織のコンディションが回復した。';
    delta = { cash: -4, health: 5 };
  } else {
    if (prevState.debtLevel > 0 && prevState.stats.cash >= 40) {
      title = '経営方針：借入の繰上返済';
      body = '手元資金の一部を借入の繰上返済に充当！毎期の返済圧力が軽くなり、銀行からの信用も向上した。';
      delta = { cash: -14, trust: 3 };
      debtDelta = -1;
    } else {
      title = '経営方針：内部留保・堅実運転';
      body = '大きな波風を立てず堅実に本業を回し、小さくキャッシュと余力を積み上げた。';
      delta = { cash: 1, health: 1 };
    }
  }

  const nextStats: Stats = {
    cash: clamp(prevState.stats.cash + (delta.cash ?? 0), 0, 100),
    trust: clamp(prevState.stats.trust + (delta.trust ?? 0), 0, 100),
    health: clamp(prevState.stats.health + (delta.health ?? 0), 0, 100),
    edge: clamp(prevState.stats.edge + (delta.edge ?? 0), 0, 100),
  };

  const nextRevenue = Math.max(150, Math.round(prevState.annualRevenue * revMult));
  const nextPeak = Math.max(prevState.peakRevenue, nextRevenue);
  const nextDebt = clamp(prevState.debtLevel + debtDelta, 0, 3) as DebtLevel;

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
    debtLevel: nextDebt,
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

/**
 * Fast-forward up to N quarters (for Year 6+ pacing acceleration).
 * Automatically handles quiet stances and pauses immediately on any event, delayed reveal, or ending.
 */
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

  const nextStats: Stats = {
    cash: clamp(prevState.stats.cash + (outcome.statDelta.cash ?? 0), 0, 100),
    trust: clamp(prevState.stats.trust + (outcome.statDelta.trust ?? 0), 0, 100),
    health: clamp(prevState.stats.health + (outcome.statDelta.health ?? 0), 0, 100),
    edge: clamp(prevState.stats.edge + (outcome.statDelta.edge ?? 0), 0, 100),
  };

  const nextRevenue = outcome.revenueMultiplier
    ? Math.max(150, Math.round(prevState.annualRevenue * outcome.revenueMultiplier))
    : prevState.annualRevenue;
  const nextPeak = Math.max(prevState.peakRevenue, nextRevenue);
  const nextEmployees = Math.max(1, prevState.employees + (outcome.employeesDelta ?? 0));
  const nextDebt = clamp(prevState.debtLevel + (outcome.debtDelta ?? 0), 0, 3) as DebtLevel;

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
    debtLevel: nextDebt,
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
  const alivePeers = state.peers.filter(
    (p) => p.status === 'active' || p.status === 'growing'
  ).length;
  return [
    `【360万分の1 〜日本の会社生存シミュレーター〜】`,
    `社名：${state.name}（${state.archetype.name} / ${state.origin.name}）`,
    `結末：${e.title}（生存 ${e.yearsSurvived}年 / 同業種内 上位${e.percentileTop}%）`,
    `最終年商：${formatRevenue(e.finalRevenue)}（最高 ${formatRevenue(e.peakRevenue)}）`,
    `同期4社のうち同時点での生存：${alivePeers}社`,
    `#360万分の1 #会社生存シミュレーター`,
  ].join('\n');
}
