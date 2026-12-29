import { GAME_EVENTS } from '../src/data/events';
import {
  advanceQuarter,
  applyQuarterlyStance,
  careForKeyman,
  createNewCompany,
  designateSuccessor,
  formatRevenue,
  performActiveAction,
  resolveChoice,
} from '../src/engine/simulator';
import type {
  CompanyState,
  EndingType,
  EventChoice,
  GenreId,
  QuarterlyStanceId,
} from '../src/types/game';

type AgentStrategy = 'balanced' | 'aggressive' | 'conservative';

function chooseAction(state: CompanyState, strategy: AgentStrategy): string {
  const ev = state.pendingEvent!;
  const choices = ev.choices;

  if (strategy === 'aggressive') {
    const score = (c: EventChoice) => {
      if (c.riskTag === '勝負') return 5;
      if (c.riskTag === 'ハイリスク') return 4;
      if (c.riskTag === '投資' || c.riskTag === '転換') return 3;
      if (c.riskTag === '撤退') return -2;
      return 1;
    };
    return [...choices].sort((a, b) => score(b) - score(a))[0].id;
  }

  if (strategy === 'conservative') {
    const score = (c: EventChoice) => {
      if (c.riskTag === '安全') return 5;
      if (c.riskTag === '堅実') return 4;
      if (c.riskTag === '撤退') return 3;
      if (c.riskTag === '投資') return 1;
      return 0;
    };
    return [...choices].sort((a, b) => score(b) - score(a))[0].id;
  }

  // Balanced realistic business owner heuristic
  const { cash, health } = state.stats;

  // Special ending-offer events: probabilistic realistic decisions
  if (ev.id === 'ma_offer_good') {
    return Math.random() < 0.4 ? 'accept_ma' : 'reject_ma';
  }
  if (ev.id === 'dyn_named_ma') {
    return Math.random() < 0.35 ? 'accept_named_ma' : 'decline_named_ma';
  }
  if (ev.id === 'ma_offer_rescue') {
    return cash <= 18 && Math.random() < 0.55 ? 'accept_rescue' : 'refuse_rescue';
  }
  if (ev.id === 'voluntary_closure_option') {
    return state.year >= 12 && Math.random() < 0.35 ? 'close_cleanly' : 'keep_going';
  }
  if (ev.id === 'early_voluntary_exit') {
    return cash <= 22 && Math.random() < 0.5 ? 'early_close_now' : 'keep_fighting';
  }
  if (ev.id === 'succession_crisis') {
    return Math.random() < 0.55 ? 'train_successor' : 'close_no_successor';
  }
  if (ev.id === 'it_ipo_chance') {
    return Math.random() < 0.8 ? 'go_ipo' : 'stay_private';
  }

  // Health emergency -> prioritize recovery
  if (health <= 38) {
    const rest = choices.find(
      (c) => c.id === 'take_rest' || c.id === 'invest_people' || c.riskTag === '安全'
    );
    if (rest) return rest.id;
  }

  // Cash emergency -> avoid heavy short-term cash drain
  if (cash <= 32) {
    const cashHelp = choices.find(
      (c) =>
        c.id === 'take_loan' ||
        c.id === 'clearance_sale' ||
        c.id === 'grind_current' ||
        c.horizonTag === '短期↑ 長期↓' ||
        c.riskTag === '安全'
    );
    if (cashHelp) return cashHelp.id;
  }

  // Healthy cash -> favor long-term investments (~65% of the time)
  if (cash >= 50 && Math.random() < 0.65) {
    const invest = choices.find(
      (c) => c.horizonTag === '短期↓ 長期↑' || c.riskTag === '投資' || c.riskTag === '転換'
    );
    if (invest) return invest.id;
  }

  // Otherwise pick among non-extreme choices with slight randomness
  const pool = choices.filter((c) => c.riskTag !== '撤退');
  const target = pool.length > 0 ? pool : choices;
  return target[Math.floor(Math.random() * target.length)].id;
}

function chooseStance(state: CompanyState, strategy: AgentStrategy): QuarterlyStanceId {
  if (strategy === 'aggressive') return 'invest';
  if (strategy === 'conservative') {
    if (state.stats.health <= 45) return 'rest';
    if (state.debtLevel > 0 && state.stats.cash >= 42) return 'repay_or_save';
    return 'tighten';
  }
  // Balanced
  if (state.stats.health <= 42) return 'rest';
  if (state.stats.cash <= 35) return 'tighten';
  if (state.debtLevel >= 2 && state.stats.cash >= 45) return 'repay_or_save';
  if (state.stats.cash >= 55 && state.stats.edge < 68) return 'invest';
  return 'repay_or_save';
}

function runSingleSimulation(
  genre: GenreId,
  strategy: AgentStrategy,
  maxQuarters = 400
): CompanyState {
  let state = createNewCompany(genre);
  let steps = 0;
  while (state.status === 'playing' && steps < maxQuarters) {
    // Realistic active management actions for balanced agent (1 per quarter max)
    if (strategy === 'balanced' && !state.actionUsedThisQuarter && !state.pendingEvent) {
      if (state.finance.runwayMonths < 2.2) {
        state = performActiveAction(state, 'apply_loan');
      } else if (
        state.year >= 2 &&
        !state.finance.safetyKyosai &&
        state.finance.cashBalance > 350 &&
        (state.archetype.genre === 'btob_craft' || state.archetype.genre === 'it_startup')
      ) {
        state = performActiveAction(state, 'toggle_kyosai');
      } else if (state.keymen.some((k) => k.loyalty <= 35 || k.burnout >= 72) && state.finance.cashBalance > 120) {
        const needy = state.keymen.find((k) => k.loyalty <= 35 || k.burnout >= 72);
        if (needy) state = careForKeyman(state, needy.id);
      } else if (state.founderAge >= 58 && state.keymen.some((k) => !k.isDesignatedSuccessor && k.tenureQuarters >= 4)) {
        const cand = state.keymen.find((k) => !k.isDesignatedSuccessor && k.tenureQuarters >= 4);
        if (cand) state = designateSuccessor(state, cand.id);
      }
    }

    if (state.pendingEvent) {
      const choiceId = chooseAction(state, strategy);
      state = resolveChoice(state, choiceId);
    } else if (state.awaitingStance) {
      const stance = chooseStance(state, strategy);
      state = applyQuarterlyStance(state, stance);
    } else {
      state = advanceQuarter(state);
    }
    steps += 1;
  }
  return state;
}

function summarizeBatch(
  label: string,
  genre: GenreId,
  strategy: AgentStrategy,
  count: number
) {
  const results: CompanyState[] = [];
  for (let i = 0; i < count; i++) {
    results.push(runSingleSimulation(genre, strategy));
  }

  const pct = (n: number) => `${((n / count) * 100).toFixed(1)}%`;

  // "Survived N years" = reached year >= N+1 (or exited positively after N years)
  const s1 = results.filter((r) => r.year >= 2).length;
  const s3 = results.filter((r) => r.year >= 4).length;
  const s5 = results.filter((r) => r.year >= 6).length;
  const s10 = results.filter((r) => r.year >= 11).length;
  const s20 = results.filter((r) => r.year >= 21).length;

  const years = results.map((r) => r.year).sort((a, b) => a - b);
  const median = years[Math.floor(years.length / 2)];
  const avg = (years.reduce((a, b) => a + b, 0) / count).toFixed(1);

  const endings: Partial<Record<EndingType, number>> = {};
  for (const r of results) {
    const t = r.ending?.type ?? 'centennial';
    endings[t] = (endings[t] ?? 0) + 1;
  }

  console.log(`\n=== ${label} (N=${count}, strategy=${strategy}) ===`);
  console.log(
    `生存率: 1年=${pct(s1)} | 3年=${pct(s3)} | 5年=${pct(s5)} | 10年=${pct(s10)} | 20年=${pct(s20)}  (中央値 ${median}年 / 平均 ${avg}年)`
  );
  const sortedEndings = Object.entries(endings).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0));
  console.log(
    '結末内訳: ' +
      sortedEndings.map(([k, v]) => `${k}:${pct(v ?? 0)}`).join(' / ')
  );

  // Category rollup: Bankrupt vs Voluntary Closure vs Exit (for easy comparison with TSR/TDB stats)
  const bankruptSum =
    (endings.bankrupt_cash ?? 0) +
    (endings.bankrupt_kuroji ?? 0) +
    (endings.bankrupt_debt ?? 0) +
    (endings.bankrupt_chain ?? 0);
  const closureSum =
    (endings.closed_voluntary ?? 0) +
    (endings.closed_no_successor ?? 0) +
    (endings.closed_burnout ?? 0);
  const exitSum =
    (endings.exit_ma_success ?? 0) +
    (endings.exit_ma_rescue ?? 0) +
    (endings.ipo_listed ?? 0);
  console.log(
    `大分類比: 倒産系=${pct(bankruptSum)} | 休廃業・自主廃業系=${pct(closureSum)} | M&A・IPO=${pct(exitSum)}`
  );

  return results;
}

console.log('==========================================================');
console.log(` 360万分の1 バランス検証（収録イベント数: ${GAME_EVENTS.length}本）`);
console.log(' Deep Research キャリブレーション基準値（0年目コーホート推計）:');
console.log('   飲食・店舗: 1年85% / 3年67% / 5年57% / 10年41% / 20年23%');
console.log('   一般IT/VC : 1年92-95% / 3年73-80% / 5年55-72% / 10年36-56%');
console.log('   BtoB製造  : 1年95% / 3年87% / 5年81% / 10年70% / 20年52%');
console.log('   小売・EC  : 1年89% / 3年75% / 5年65% / 10年49% / 20年30%');
console.log('   退出大分類: 休廃業・解散 86.7% vs 法的倒産 13.3% (M&A/IPO数%)');
console.log('==========================================================');

const mainRuns = summarizeBatch('全業種ランダム（標準経営者）', 'random', 'balanced', 2000);
summarizeBatch('飲食・店舗系', 'food_service', 'balanced', 600);
summarizeBatch('IT・スタートアップ', 'it_startup', 'balanced', 600);
summarizeBatch('BtoB・ものづくり', 'btob_craft', 'balanced', 600);
summarizeBatch('小売・スモールビジネス', 'retail_small', 'balanced', 600);

console.log('\n--- 戦略別の違い（全業種ランダム） ---');
summarizeBatch('攻め重視（aggressive）', 'random', 'aggressive', 600);
summarizeBatch('守り重視（conservative）', 'random', 'conservative', 600);

console.log('\n--- サンプルプレイログ（2社分・時間差効果の確認） ---');
const samples = mainRuns.filter((r) => r.year >= 3 && r.year <= 12).slice(0, 2);
for (const s of samples) {
  console.log(
    `\n[${s.name}] ${s.archetype.name} / ${s.origin.name} / ${s.location.name} -> ${s.ending?.title} (${s.year}年, 最高年商 ${formatRevenue(s.peakRevenue)})`
  );
  for (const h of s.history) {
    if (h.type === 'quarterly') continue;
    const ch = h.choiceLabel ? ` [選択: ${h.choiceLabel}]` : '';
    console.log(`  Y${h.year}Q${h.quarter} (${h.type}): ${h.title}${ch}`);
  }
}
