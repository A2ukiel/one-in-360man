import { ARCHETYPES } from '../data/archetypes';
import { MACRO_EVENTS } from '../data/macros';
import type {
  ActiveMacro,
  BusinessArchetype,
  CompanyState,
  KeyPerson,
  KeyPersonRole,
  NetworkCompany,
  Quarter,
  StartupOrigin,
  TimelineEntry,
} from '../types/game';

const LAST_NAMES = ['佐藤', '鈴木', '高橋', '田中', '渡辺', '伊藤', '山本', '中村', '小林', '加藤', '吉田', '山田', '佐々木', '山口', '松本', '井上', '木村', '林', '斎藤', '清水'];
const FIRST_NAMES = ['健太', '美咲', '翔太', '陽菜', '大輔', '彩花', '拓海', '真由', '直樹', '結衣', '誠', '智子', '亮', '恵', '悠斗', '梨花'];
const TRAITS = [
  '現場の信頼が厚い',
  '数字とコストに厳しい',
  '独立志向あり',
  '古参・変化に慎重',
  '顧客開拓が得意',
  'DX・仕組み化推進派',
  '粘り強い実務家',
];

const CLIENT_NAMES = [
  '東都商事株式会社',
  '株式会社丸紅系流通パートナーズ',
  '日東インダストリアル株式会社',
  '関東総合開発株式会社',
  '株式会社ネクストリテール',
  '三葉フードサービス株式会社',
  '株式会社セントラルシステムズ',
  '大洋ロジスティクス株式会社',
];

const ACQUIRER_NAMES = [
  '株式会社ジャパンホールディングス',
  '大和グロース・キャピタル',
  '株式会社ミライグループHD',
  '首都圏インベストメント株式会社',
];

const SUPPLIER_NAMES = [
  '株式会社中央卸売市場商事',
  '東京マテリアル供給株式会社',
  '株式会社クラウドインフラ日本',
  '協同資材センター株式会社',
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

let netUid = 0;
function uid(prefix: string): string {
  netUid += 1;
  return `${prefix}_${netUid}_${Math.random().toString(36).slice(2, 5)}`;
}

export function generateKeyPerson(
  archetype: BusinessArchetype,
  roleOverride?: KeyPersonRole
): KeyPerson {
  const roleMap: Record<KeyPersonRole, string> = {
    right_hand: '右腕・番頭',
    tech_lead: archetype.genre === 'it_startup' ? 'CTO・技術責任者' : '熟練職人・技術長',
    store_manager: '店長・現場リーダー',
    sales_head: '営業・開拓責任者',
    successor: '次世代幹部候補',
  };

  const defaultRoles: KeyPersonRole[] =
    archetype.genre === 'food_service'
      ? ['store_manager', 'right_hand']
      : archetype.genre === 'it_startup'
      ? ['tech_lead', 'sales_head', 'right_hand']
      : archetype.genre === 'btob_craft'
      ? ['tech_lead', 'sales_head', 'right_hand']
      : ['sales_head', 'right_hand', 'store_manager'];

  const role = roleOverride ?? pickRandom(defaultRoles);
  const skill = randInt(48, 76);
  const salaryPerQuarter =
    archetype.genre === 'it_startup'
      ? randInt(125, 165)
      : archetype.genre === 'food_service'
      ? randInt(85, 115)
      : randInt(100, 140);

  return {
    id: uid('kp'),
    name: `${pickRandom(LAST_NAMES)} ${pickRandom(FIRST_NAMES)}`,
    role,
    roleLabel: roleMap[role],
    age: randInt(26, 46),
    tenureQuarters: 1,
    salaryPerQuarter,
    skill,
    loyalty: randInt(58, 78),
    burnout: randInt(15, 32),
    trait: pickRandom(TRAITS),
    successorAptitude: randInt(40, 88),
  };
}

export function createInitialKeymen(
  archetype: BusinessArchetype,
  origin: StartupOrigin
): KeyPerson[] {
  if (origin.id === 'vc_seed' || origin.id === 'succession') {
    return [generateKeyPerson(archetype, 'right_hand')];
  }
  if (origin.id === 'jfc_loan' && Math.random() < 0.65) {
    return [generateKeyPerson(archetype)];
  }
  return [];
}

/**
 * Creates a live 10-company industry ecosystem around the player:
 * - 2-3 clients (with realistic revenueShare; BtoB starts with higher 1-client dependency!)
 * - 3 competitors (same genre, varying CEO age)
 * - 1 supplier
 * - 2 acquirers (major buyers / funds)
 * - 2 peers (founded the same year)
 */
export function createInitialNetwork(
  archetype: BusinessArchetype,
  excludeName: string
): NetworkCompany[] {
  const used = new Set<string>([excludeName]);
  const list: NetworkCompany[] = [];

  const pickUnique = (pool: string[], fallbackSuffix = '株式会社') => {
    const avail = pool.filter((n) => !used.has(n));
    const name = avail.length > 0 ? pickRandom(avail) : `${pickRandom(LAST_NAMES)}商事${fallbackSuffix}`;
    used.add(name);
    return name;
  };

  // 1. Clients (2 for B2C/shop, 3 for BtoB/IT)
  const isBtoB = archetype.genre === 'btob_craft' || archetype.genre === 'it_startup';
  const clientCount = isBtoB ? 3 : 2;
  // BtoB manufacturing often starts with 40-55% anchor dependency (中小企業白書2025/2026)
  const shares = isBtoB ? [0.46, 0.22, 0.14] : [0.22, 0.14];

  for (let i = 0; i < clientCount; i++) {
    list.push({
      id: uid('net'),
      name: pickUnique(CLIENT_NAMES),
      archetypeName: isBtoB ? '主要取引先・元請け' : '大口法人顧客',
      genre: archetype.genre,
      role: 'client',
      status: 'active',
      financialHealth: randInt(52, 84),
      relation: randInt(45, 72),
      revenueShare: shares[i],
      ceoAge: randInt(46, 68),
      insolvencySuspected: false,
    });
  }

  // 2. Competitors (3 in same genre)
  const sameGenreArchs = ARCHETYPES.filter((a) => a.genre === archetype.genre);
  for (let i = 0; i < 3; i++) {
    const a = pickRandom(sameGenreArchs);
    list.push({
      id: uid('net'),
      name: pickUnique(a.namePool),
      archetypeName: a.name,
      genre: a.genre,
      role: 'competitor',
      status: 'active',
      financialHealth: randInt(42, 78),
      relation: randInt(-25, 15),
      revenueShare: 0,
      ceoAge: randInt(38, 69),
      insolvencySuspected: false,
    });
  }

  // 3. Supplier (1)
  list.push({
    id: uid('net'),
    name: pickUnique(SUPPLIER_NAMES),
    archetypeName: '主要仕入先・協力会社',
    genre: 'btob_craft',
    role: 'supplier',
    status: 'active',
    financialHealth: randInt(55, 85),
    relation: randInt(40, 68),
    revenueShare: 0,
    ceoAge: randInt(50, 70),
    insolvencySuspected: false,
  });

  // 4. Acquirers (2)
  for (let i = 0; i < 2; i++) {
    list.push({
      id: uid('net'),
      name: pickUnique(ACQUIRER_NAMES),
      archetypeName: i === 0 ? '同業大手グループ' : '事業承継・成長ファンド',
      genre: archetype.genre,
      role: 'acquirer',
      status: 'active',
      financialHealth: randInt(75, 95),
      relation: randInt(10, 35),
      revenueShare: 0,
      ceoAge: randInt(45, 62),
      insolvencySuspected: false,
    });
  }

  // 5. Peers founded the same year (2)
  for (let i = 0; i < 2; i++) {
    const a = pickRandom(ARCHETYPES);
    list.push({
      id: uid('net'),
      name: pickUnique(a.namePool),
      archetypeName: a.name,
      genre: a.genre,
      role: 'peer',
      status: 'active',
      financialHealth: randInt(45, 72),
      relation: randInt(30, 60),
      revenueShare: 0,
      ceoAge: randInt(30, 52),
      insolvencySuspected: false,
    });
  }

  return list;
}

export interface NetworkTickResult {
  network: NetworkCompany[];
  keymen: KeyPerson[];
  extraLogs: TimelineEntry[];
  badDebtCashHit: number;      // negative if client went bankrupt
  revenueShockMult: number;    // e.g. 0.72 if major client died, 1.05 if competitor closed
  employeesDelta: number;
  kyosaiEmergencyLoan: number; // positive if safety kyosai cushioned a bad debt
}

export function simulateNetworkAndKeymenOneQuarter(
  state: CompanyState,
  newYear: number,
  newQuarter: Quarter,
  newCalendarYear: number,
  activeMacro: ActiveMacro | null
): NetworkTickResult {
  const isNewYear = newQuarter === 1;
  const macroRisk = activeMacro ? MACRO_EVENTS[activeMacro.id].peerRiskMod : 1.0;
  const extraLogs: TimelineEntry[] = [];
  let badDebtCashHit = 0;
  let revenueShockMult = 1;
  let employeesDelta = 0;
  let kyosaiEmergencyLoan = 0;

  // 1. Simulate 10-company network
  const nextNetwork = state.network.map((comp) => {
    if (
      comp.status === 'bankrupt' ||
      comp.status === 'closed' ||
      comp.status === 'exited_ma' ||
      comp.status === 'ipo'
    ) {
      return comp;
    }

    const nextAge = isNewYear ? comp.ceoAge + 1 : comp.ceoAge;
    const macroHit =
      activeMacro && activeMacro.id !== 'inbound_boom'
        ? -Math.round((macroRisk - 0.85) * 6)
        : activeMacro?.id === 'inbound_boom'
        ? 3
        : 0;
    const nextHealth = Math.max(
      0,
      Math.min(100, comp.financialHealth + randInt(-5, 5) + macroHit)
    );

    // Acquirers rarely fail
    if (comp.role === 'acquirer') {
      return { ...comp, ceoAge: nextAge, financialHealth: Math.max(55, nextHealth) };
    }

    // Aging voluntary closure (TSR 2025: 60代以上が休廃業の90.6%)
    const agingClosureProb = nextAge >= 74 ? 0.055 : nextAge >= 68 ? 0.022 : 0;
    if (Math.random() < agingClosureProb) {
      if (comp.role === 'competitor') {
        revenueShockMult *= 1.05;
        extraLogs.push({
          id: uid('log'),
          year: newYear,
          quarter: newQuarter,
          calendarYear: newCalendarYear,
          type: 'org',
          title: `【業界動向】競合「${comp.name}」が高齢化・後継者不在で廃業`,
          body: `代表（${nextAge}歳）の引退に伴い暖簾を下ろした。残存者利益として自社への問い合わせが微増している。`,
        });
      } else if (comp.role === 'client') {
        revenueShockMult *= Math.max(0.65, 1 - comp.revenueShare * 0.65);
        extraLogs.push({
          id: uid('log'),
          year: newYear,
          quarter: newQuarter,
          calendarYear: newCalendarYear,
          type: 'org',
          title: `【取引先廃業】「${comp.name}」が後継者不在で自主廃業`,
          body: `売掛金の回収は完了したが、同社向け売上（シェア${Math.round(comp.revenueShare * 100)}%）が翌期から失われる。`,
          highlight: true,
        });
      }
      return {
        ...comp,
        ceoAge: nextAge,
        financialHealth: nextHealth,
        status: 'closed' as const,
        endYear: newYear,
        endQuarter: newQuarter,
        endReason: '高齢化・後継者不在で廃業',
      };
    }

    // Financial distress -> bankruptcy or voluntary closure
    if (nextHealth <= 12 || (nextHealth <= 24 && Math.random() < 0.07 * macroRisk)) {
      const isBankrupt = Math.random() < 0.35; // 休廃業の方が倒産より多い
      if (comp.role === 'client' && isBankrupt) {
        // REAL BAD DEBT LOSS proportional to revenueShare!
        const badDebt = Math.max(
          40,
          Math.round(state.finance.receivables * Math.min(0.85, comp.revenueShare * 1.4))
        );
        badDebtCashHit -= badDebt;
        revenueShockMult *= Math.max(0.55, 1 - comp.revenueShare * 0.85);

        if (state.finance.safetyKyosai && state.finance.safetyKyosaiBalance > 0) {
          // Real rule: cap interest-free loan at 10x accumulated balance (up to 8,000万円)
          const maxCover = Math.min(8000, state.finance.safetyKyosaiBalance * 10);
          const covered = Math.min(badDebt, maxCover);
          kyosaiEmergencyLoan += covered;
          extraLogs.push({
            id: uid('log'),
            year: newYear,
            quarter: newQuarter,
            calendarYear: newCalendarYear,
            type: 'finance',
            title: `【取引先倒産】「${comp.name}」が破綻！セーフティ共済で ${covered.toLocaleString()}万円をカバー`,
            body:
              covered >= badDebt
                ? `売掛金 ${badDebt.toLocaleString()}万円が焦げ付いたが、経営セーフティ共済の無利子貸付（積立${state.finance.safetyKyosaiBalance}万円×10倍枠）で全額穴埋めし連鎖倒産を回避した！`
                : `売掛金 ${badDebt.toLocaleString()}万円が焦げ付き。共済枠上限 ${covered.toLocaleString()}万円を借り入れたが、差額 ${(badDebt - covered).toLocaleString()}万円は手元資金を直撃した。`,
            highlight: true,
            citation: {
              source: '独立行政法人中小企業基盤整備機構（2026年3月末実績）',
              fact: '経営セーフティ共済は全国約67万社が加入。取引先倒産時に無担保・無利子で緊急貸付を受けられる（貸付枠は積立残高に連動・上限8,000万円）。',
              evidenceLevel: 'primary',
            },
          });
        } else {
          extraLogs.push({
            id: uid('log'),
            year: newYear,
            quarter: newQuarter,
            calendarYear: newCalendarYear,
            type: 'finance',
            title: `【取引先倒産】「${comp.name}」が破綻！売掛金 ${badDebt.toLocaleString()}万円が焦げ付き`,
            body: `売上シェア${Math.round(comp.revenueShare * 100)}%の取引先が倒産。未回収の売掛金が一撃で貸倒損失となり、現金残高を直撃した！`,
            highlight: true,
            citation: {
              source: '東京商工リサーチ「倒産企業の財務データ分析」（2025年）',
              fact: '2025年倒産企業の71.1%は倒産直前決算で債務超過だった。事前の与信調査や1社依存度30%未満への分散が連鎖倒産を防ぐ鍵となる。',
              evidenceLevel: 'primary',
            },
          });
        }
      } else if (comp.role === 'competitor') {
        revenueShockMult *= 1.04;
      }

      return {
        ...comp,
        ceoAge: nextAge,
        financialHealth: 0,
        status: isBankrupt ? ('bankrupt' as const) : ('closed' as const),
        endYear: newYear,
        endQuarter: newQuarter,
        endReason: isBankrupt ? '資金ショート倒産' : '赤字見切り廃業',
      };
    }

    // Small chance for peers to M&A or IPO
    if (comp.role === 'peer' && newYear >= 4 && Math.random() < 0.008) {
      const isIpo = comp.genre === 'it_startup' && newYear >= 6 && Math.random() < 0.3;
      return {
        ...comp,
        ceoAge: nextAge,
        financialHealth: 90,
        status: isIpo ? ('ipo' as const) : ('exited_ma' as const),
        endYear: newYear,
        endQuarter: newQuarter,
        endReason: isIpo ? 'IPO上場達成' : '大手へM&A売却',
      };
    }

    const nextStatus =
      nextHealth <= 30
        ? ('struggling' as const)
        : nextHealth >= 76
        ? ('growing' as const)
        : ('active' as const);

    return {
      ...comp,
      ceoAge: nextAge,
      financialHealth: nextHealth,
      status: nextStatus,
    };
  });

  // 2. Simulate Keymen (age, tenure, loyalty, burnout, attrition)
  const nextKeymen: KeyPerson[] = [];
  for (const kp of state.keymen) {
    const nextAge = isNewYear ? kp.age + 1 : kp.age;
    const nextTenure = kp.tenureQuarters + 1;

    const healthStress = state.stats.health < 40 ? 6 : state.stats.health > 65 ? -3 : 1;
    const laborStress = activeMacro?.id === 'labor_shortage' ? 4 : 0;
    const nextBurnout = Math.max(0, Math.min(100, kp.burnout + healthStress + laborStress + randInt(-2, 3)));

    const lossPenalty = state.finance.consecutiveLossQuarters >= 2 ? -4 : 1;
    const traitPenalty = kp.trait === '独立志向あり' ? -2 : 0;
    const nextLoyalty = Math.max(
      0,
      Math.min(100, kp.loyalty + lossPenalty + traitPenalty - (nextBurnout >= 70 ? 5 : 0) + randInt(-2, 2))
    );

    // Check keyman attrition (departure)
    const quitProb =
      nextLoyalty <= 20 || nextBurnout >= 88
        ? 0.38
        : nextLoyalty <= 35 || nextBurnout >= 75
        ? 0.12
        : 0.01;

    if (Math.random() < quitProb) {
      employeesDelta -= 1;
      extraLogs.push({
        id: uid('log'),
        year: newYear,
        quarter: newQuarter,
        calendarYear: newCalendarYear,
        type: 'org',
        title: `【キーマン離職】${kp.roleLabel}「${kp.name}」が退職！`,
        body:
          nextBurnout >= 75
            ? `過重な負荷（疲弊度${nextBurnout}）に耐えきれず退職届を提出。現場の戦力が大きく低下した。`
            : `将来性や待遇への不満（忠誠度${nextLoyalty}）から他社へ転職・独立してしまった。`,
        highlight: true,
        citation: {
          source: '厚生労働省「新規学卒就職者の離職状況」（2026年10月公表）',
          fact: '従業員30人未満の小規模企業では3年以内離職率が50.6〜61.3%に達する。キーマン離職は「従業員退職型・人手不足倒産」の引き金となる。',
          evidenceLevel: 'primary',
        },
      });
      continue;
    }

    nextKeymen.push({
      ...kp,
      age: nextAge,
      tenureQuarters: nextTenure,
      burnout: nextBurnout,
      loyalty: nextLoyalty,
      skill: Math.min(99, kp.skill + (isNewYear ? 2 : 0)),
    });
  }

  return {
    network: nextNetwork,
    keymen: nextKeymen,
    extraLogs,
    badDebtCashHit,
    revenueShockMult,
    employeesDelta,
    kyosaiEmergencyLoan,
  };
}
