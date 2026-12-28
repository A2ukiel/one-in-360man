import { MACRO_EVENTS } from '../data/macros';
import type {
  ActiveMacro,
  BusinessArchetype,
  CompanyState,
  DebtLevel,
  EntityType,
  FinancialState,
  KeyPerson,
  LoanTranche,
  LocationProfile,
  Quarter,
  QuarterlyPL,
  StartupOrigin,
} from '../types/game';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

let loanUid = 0;
export function nextLoanId(): string {
  loanUid += 1;
  return `loan_${loanUid}_${Math.random().toString(36).slice(2, 5)}`;
}

export function getTotalDebt(loans: LoanTranche[]): number {
  return Math.round(loans.reduce((sum, l) => sum + Math.max(0, l.principal), 0));
}

export function computeDebtLevel(totalDebt: number, annualRevenue: number): DebtLevel {
  if (totalDebt <= 0) return 0;
  const ratio = totalDebt / Math.max(400, annualRevenue);
  if (ratio < 0.45) return 1;
  if (ratio < 0.95) return 2;
  return 3;
}

/** Maps real JPY cashBalance & runwayMonths to a 0-100 liquidity health index for events */
export function computeCashStat(cashBalance: number, runwayMonths: number): number {
  if (cashBalance <= 0) return 0;
  // 0 months -> 5, 3 months -> 45, 6 months -> 75, 10+ months -> 96
  const score = Math.round(clamp(runwayMonths * 12 + 8, 5, 98));
  return score;
}

export function createInitialFinance(
  archetype: BusinessArchetype,
  origin: StartupOrigin,
  location: LocationProfile,
  annualRevenue: number,
  employees: number,
  keymen: KeyPerson[]
): FinancialState {
  // 公庫2026: 個人58.5% / 法人41.5%
  const entityType: EntityType =
    origin.id === 'vc_seed' ||
    origin.id === 'succession' ||
    archetype.genre === 'it_startup' ||
    archetype.genre === 'btob_craft'
      ? 'corporation'
      : 'sole_proprietor';

  const quarterlyRev = Math.round(annualRevenue / 4);
  const rentRate =
    location.id === 'remote'
      ? 0.015
      : location.id === 'tokyo_prime'
      ? 0.095
      : archetype.genre === 'food_service'
      ? 0.06
      : 0.035;
  const baseRentPerQuarter = Math.max(12, Math.round(quarterlyRev * rentRate));

  const avgStaffCostPerQuarter =
    archetype.genre === 'it_startup'
      ? 110
      : archetype.genre === 'btob_craft'
      ? 95
      : archetype.genre === 'food_service'
      ? 68
      : 78;

  const loans: LoanTranche[] = [];
  // Base self-funded cash: 公庫2026自己資金平均277万円をベースに業種規模で調整
  let cashBalance = Math.round(
    Math.max(180, annualRevenue * (0.2 + Math.random() * 0.12))
  );

  if (origin.id === 'jfc_loan') {
    const loanAmt = Math.round(Math.max(500, annualRevenue * 0.45));
    loans.push({
      id: nextLoanId(),
      label: '公庫・新規開業支援資金',
      principal: loanAmt,
      originalPrincipal: loanAmt,
      annualRate: 0.0365, // 2026年12月無担保基準下限
      remainingQuarters: 32, // 8年
      graceQuarters: 4,      // 据置1年
      isVariableRate: false,
    });
    cashBalance += Math.round(loanAmt * 0.55); // 残りは初期設備投資へ
  } else if (origin.id === 'vc_seed') {
    cashBalance += Math.round(Math.max(1400, annualRevenue * 1.1));
  } else if (origin.id === 'succession') {
    const inheritedDebt = Math.round(annualRevenue * 0.35);
    loans.push({
      id: nextLoanId(),
      label: '承継前からの銀行借入',
      principal: inheritedDebt,
      originalPrincipal: inheritedDebt,
      annualRate: 0.0385,
      remainingQuarters: 24,
      graceQuarters: 0,
      isVariableRate: true,
    });
    cashBalance += Math.round(annualRevenue * 0.15);
  }

  const receivables = Math.round((quarterlyRev / 3) * archetype.receivableMonths);
  const staffCount = Math.max(0, employees - 1 - keymen.length);
  const socialOverhead = entityType === 'corporation' ? 1.15 : 1.02;
  const keymanPay = keymen.reduce((s, k) => s + k.salaryPerQuarter, 0);
  const monthlyFixed = Math.max(
    30,
    Math.round(
      (baseRentPerQuarter + (staffCount * avgStaffCostPerQuarter + keymanPay + 65) * socialOverhead) / 3
    )
  );
  const runwayMonths = Number(Math.max(0, cashBalance / monthlyFixed).toFixed(1));

  const emptyPL: QuarterlyPL = {
    revenue: quarterlyRev,
    grossProfit: Math.round(quarterlyRev * archetype.grossMargin),
    rentCost: baseRentPerQuarter,
    payrollCost: Math.round((staffCount * avgStaffCostPerQuarter + keymanPay + 65) * socialOverhead),
    otherFixedCost: Math.round(quarterlyRev * 0.06),
    interestExpense: 0,
    operatingProfit: 0,
    workingCapitalDelta: 0,
    principalRepayment: 0,
    taxPaid: 0,
    netCashFlow: 0,
  };

  return {
    entityType,
    cashBalance,
    receivables,
    grossMargin: archetype.grossMargin,
    receivableMonths: archetype.receivableMonths,
    baseRentPerQuarter,
    avgStaffCostPerQuarter,
    loans,
    safetyKyosai: false,
    safetyKyosaiBalance: 0,
    policyRateShift: 0,
    consecutiveProfitQuarters: 0,
    consecutiveLossQuarters: 0,
    lastPL: emptyPL,
    runwayMonths,
  };
}

/**
 * Computes real quarterly P/L & Cashflow, including:
 * - Gross margin scaled by edge, keymen, and inflation
 * - Payroll & corporate social insurance (14.55-15.36% in 2026)
 * - Working capital gap (Δ売掛金) enabling genuine 黒字倒産!
 * - Loan interest & principal repayment (with grace period & variable rate shifts)
 * - Q4 tax settlement (sole proprietor 3割特例 advantage vs corp tax)
 */
export function runQuarterlyFinance(
  state: CompanyState,
  newAnnualRevenue: number,
  newQuarter: Quarter,
  activeMacro: ActiveMacro | null,
  extraCashDeltaFromEvents = 0
): {
  finance: FinancialState;
  debtLevel: DebtLevel;
  cashStat: number;
} {
  const f = state.finance;
  const quarterlyRev = Math.max(40, Math.round(newAnnualRevenue / 4));

  // Gross margin drifts gently with edge & keymen skill, compressed by yen_inflation
  const keymanSkillBonus =
    state.keymen.length > 0
      ? (state.keymen.reduce((s, k) => s + k.skill, 0) / state.keymen.length - 50) * 0.0008
      : 0;
  const edgeBonus = (state.stats.edge - 50) * 0.0012;
  const inflationPenalty =
    activeMacro?.id === 'yen_inflation' &&
    state.archetype.macroSensitivity.yen_inflation < 0
      ? -0.045
      : 0;
  const effectiveMargin = clamp(
    f.grossMargin + edgeBonus + keymanSkillBonus + inflationPenalty,
    0.22,
    0.86
  );

  const grossProfit = Math.round(quarterlyRev * effectiveMargin);

  // Rent scales modestly as company expands
  const rentCost = Math.round(
    f.baseRentPerQuarter * (1 + Math.max(0, state.employees - 3) * 0.04)
  );

  // Payroll: founder living draw + general staff + keymen, with corp social insurance overhead
  const staffCount = Math.max(0, state.employees - 1 - state.keymen.length);
  const wagePressure = activeMacro?.id === 'labor_shortage' ? 1.08 : 1.0;
  const founderDraw = f.entityType === 'corporation' ? 95 : 70;
  const keymenPay = state.keymen.reduce((s, k) => s + k.salaryPerQuarter, 0);
  const rawPayroll = (founderDraw + staffCount * f.avgStaffCostPerQuarter + keymenPay) * wagePressure;
  const socialInsuranceMult = f.entityType === 'corporation' ? 1.15 : 1.03;
  const payrollCost = Math.round(rawPayroll * socialInsuranceMult);

  // Other fixed costs (utilities, accounting, software, safety kyosai)
  const kyosaiCost = f.safetyKyosai ? 12 : 0;
  const otherFixedCost = Math.round(quarterlyRev * 0.065) + 15 + kyosaiCost;

  // Policy rate shift during inflation/financial crisis
  const policyRateShift =
    activeMacro?.id === 'yen_inflation'
      ? 0.015
      : activeMacro?.id === 'financial_crisis'
      ? 0.01
      : 0;

  // Loan interest & principal repayment
  let interestExpense = 0;
  let principalRepayment = 0;
  const updatedLoans: LoanTranche[] = [];

  for (const loan of f.loans) {
    if (loan.principal <= 0) continue;
    const rate = loan.annualRate + (loan.isVariableRate ? policyRateShift : 0);
    const qInterest = Math.max(1, Math.round((loan.principal * rate) / 4));
    interestExpense += qInterest;

    if (loan.graceQuarters > 0) {
      updatedLoans.push({
        ...loan,
        graceQuarters: loan.graceQuarters - 1,
        remainingQuarters: Math.max(1, loan.remainingQuarters - 1),
      });
    } else {
      const repay = Math.min(
        loan.principal,
        Math.max(1, Math.round(loan.principal / Math.max(1, loan.remainingQuarters)))
      );
      principalRepayment += repay;
      const nextPrincipal = loan.principal - repay;
      if (nextPrincipal > 0) {
        updatedLoans.push({
          ...loan,
          principal: nextPrincipal,
          remainingQuarters: Math.max(1, loan.remainingQuarters - 1),
        });
      }
    }
  }

  const operatingProfit =
    grossProfit - rentCost - payrollCost - otherFixedCost - interestExpense;

  // Working capital gap (Δ売掛金): revenue spike in long-site BtoB/IT consumes cash!
  const targetReceivables = Math.round((quarterlyRev / 3) * f.receivableMonths);
  const workingCapitalDelta = f.receivables - targetReceivables;

  // Tax on Q4 (法人税＋消費税：個人事業主は2027-2028の3割特例でやや軽量)
  let taxPaid = 0;
  if (newQuarter === 4) {
    const estAnnualProfit = Math.max(0, operatingProfit * 4);
    const incomeTax = Math.round(estAnnualProfit * (f.entityType === 'corporation' ? 0.24 : 0.18));
    // Year 3+ VAT (after 2-year exemption)
    const vat =
      state.year >= 3
        ? Math.round(newAnnualRevenue * (f.entityType === 'sole_proprietor' ? 0.022 : 0.032))
        : 0;
    taxPaid = incomeTax + vat;
  }

  // Event-driven cash delta (scaled to company size)
  const scaledEventCash = Math.round(
    extraCashDeltaFromEvents * Math.max(14, newAnnualRevenue * 0.008)
  );

  const netCashFlow =
    operatingProfit + workingCapitalDelta - principalRepayment - taxPaid + scaledEventCash;

  const nextCashBalance = Math.round(f.cashBalance + netCashFlow);
  const monthlyFixed = Math.max(
    30,
    Math.round((rentCost + payrollCost + otherFixedCost + interestExpense + principalRepayment) / 3)
  );
  const runwayMonths = Number(Math.max(0, nextCashBalance / monthlyFixed).toFixed(1));

  const consecutiveProfitQuarters =
    operatingProfit >= 0 ? f.consecutiveProfitQuarters + 1 : 0;
  const consecutiveLossQuarters =
    operatingProfit < 0 ? f.consecutiveLossQuarters + 1 : 0;

  const nextFinance: FinancialState = {
    ...f,
    cashBalance: nextCashBalance,
    receivables: targetReceivables,
    loans: updatedLoans,
    safetyKyosaiBalance: f.safetyKyosai ? f.safetyKyosaiBalance + kyosaiCost : f.safetyKyosaiBalance,
    policyRateShift,
    consecutiveProfitQuarters,
    consecutiveLossQuarters,
    lastPL: {
      revenue: quarterlyRev,
      grossProfit,
      rentCost,
      payrollCost,
      otherFixedCost,
      interestExpense,
      operatingProfit,
      workingCapitalDelta,
      principalRepayment,
      taxPaid,
      netCashFlow,
    },
    runwayMonths,
  };

  const totalDebt = getTotalDebt(updatedLoans);
  const debtLevel = computeDebtLevel(totalDebt, newAnnualRevenue);
  const cashStat = computeCashStat(nextCashBalance, runwayMonths);

  return { finance: nextFinance, debtLevel, cashStat };
}

/** Helper to convert abstract statDelta.cash into real JPY change when resolving events/stances */
export function applyEventCashToFinance(
  finance: FinancialState,
  annualRevenue: number,
  abstractCashDelta: number,
  debtDelta = 0
): { finance: FinancialState; debtLevel: DebtLevel; cashStat: number } {
  const unit = Math.max(12, Math.round(annualRevenue * 0.0085));
  let nextCash = finance.cashBalance + Math.round(abstractCashDelta * unit);
  const nextLoans = [...finance.loans];

  if (debtDelta > 0) {
    const addedPrincipal = Math.max(250, Math.round(annualRevenue * 0.25));
    nextLoans.push({
      id: nextLoanId(),
      label: '運転資金・設備融資',
      principal: addedPrincipal,
      originalPrincipal: addedPrincipal,
      annualRate: 0.0385 + finance.policyRateShift,
      remainingQuarters: 24,
      graceQuarters: 2,
      isVariableRate: true,
    });
  } else if (debtDelta < 0 && nextLoans.length > 0) {
    // Reduce largest loan principal
    nextLoans.sort((a, b) => b.principal - a.principal);
    const pay = Math.round(nextLoans[0].principal * 0.5);
    nextLoans[0] = { ...nextLoans[0], principal: Math.max(0, nextLoans[0].principal - pay) };
  }

  const filteredLoans = nextLoans.filter((l) => l.principal > 0);
  const monthlyFixed = Math.max(
    30,
    Math.round(
      (finance.lastPL.rentCost +
        finance.lastPL.payrollCost +
        finance.lastPL.otherFixedCost +
        finance.lastPL.principalRepayment) /
        3
    )
  );
  const runwayMonths = Number(Math.max(0, nextCash / monthlyFixed).toFixed(1));
  const totalDebt = getTotalDebt(filteredLoans);
  const debtLevel = computeDebtLevel(totalDebt, annualRevenue);
  const cashStat = computeCashStat(nextCash, runwayMonths);

  return {
    finance: {
      ...finance,
      cashBalance: Math.round(nextCash),
      loans: filteredLoans,
      runwayMonths,
    },
    debtLevel,
    cashStat,
  };
}

/** Active Player Action: Apply for bank/JFC loan with real underwriting */
export function executeLoanApplication(state: CompanyState): {
  approved: 'full' | 'partial' | 'rejected';
  amount: number;
  rate: number;
  finance: FinancialState;
  debtLevel: DebtLevel;
  cashStat: number;
  logTitle: string;
  logBody: string;
} {
  const f = state.finance;
  const totalDebt = getTotalDebt(f.loans);
  const maxDebtCap = Math.max(600, Math.round(state.annualRevenue * (f.entityType === 'corporation' ? 1.15 : 0.75)));
  const requested = Math.max(300, Math.round(state.annualRevenue * 0.35));

  // Underwriting score
  const isCrisis = state.activeMacro?.id === 'financial_crisis';
  const score =
    state.stats.trust +
    f.consecutiveProfitQuarters * 6 -
    f.consecutiveLossQuarters * 10 -
    (totalDebt / Math.max(400, state.annualRevenue)) * 35 -
    (isCrisis ? 20 : 0);

  const baseRate = (state.year <= 2 ? 0.0365 : 0.0385) + f.policyRateShift;

  if (totalDebt >= maxDebtCap || score < 24) {
    return {
      approved: 'rejected',
      amount: 0,
      rate: baseRate,
      finance: f,
      debtLevel: state.debtLevel,
      cashStat: state.stats.cash,
      logTitle: '銀行・公庫の融資審査は「謝絶」',
      logBody: isCrisis
        ? '金融危機下の貸し渋りと財務状況の悪化が重なり、新規融資は断られてしまった。'
        : '借入比率と収益性を理由に融資見送り。まずはコスト見直しと信用回復が必要だ。',
    };
  }

  const isFull = score >= 48;
  const amount = isFull ? requested : Math.round(requested * 0.55);
  const rate = isFull ? baseRate : baseRate + 0.008;

  const newLoan: LoanTranche = {
    id: nextLoanId(),
    label: state.year <= 2 ? '公庫・追加運転資金' : '地銀・プロパー運転融資',
    principal: amount,
    originalPrincipal: amount,
    annualRate: rate,
    remainingQuarters: 24,
    graceQuarters: isFull ? 2 : 0,
    isVariableRate: state.year > 2,
  };

  const nextLoans = [...f.loans, newLoan];
  const nextCash = f.cashBalance + amount;
  const monthlyFixed = Math.max(
    30,
    Math.round((f.lastPL.rentCost + f.lastPL.payrollCost + f.lastPL.otherFixedCost) / 3)
  );
  const runwayMonths = Number(Math.max(0, nextCash / monthlyFixed).toFixed(1));
  const debtLevel = computeDebtLevel(getTotalDebt(nextLoans), state.annualRevenue);
  const cashStat = computeCashStat(nextCash, runwayMonths);

  return {
    approved: isFull ? 'full' : 'partial',
    amount,
    rate,
    finance: {
      ...f,
      cashBalance: nextCash,
      loans: nextLoans,
      runwayMonths,
    },
    debtLevel,
    cashStat,
    logTitle: isFull
      ? `融資 ${amount.toLocaleString()}万円が満額実行！`
      : `減額承認：融資 ${amount.toLocaleString()}万円を実行`,
    logBody: `年利 ${(rate * 100).toFixed(2)}%・6年返済で調達。当面の運転資金を確保した。`,
  };
}

export function getMacroHeadlineImpact(macro: ActiveMacro | null): string {
  if (!macro) return '';
  return MACRO_EVENTS[macro.id].name;
}
