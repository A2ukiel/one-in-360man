import React from 'react';
import { Building2, Landmark, ShieldCheck, Wallet } from 'lucide-react';
import { getTotalDebt } from '../engine/finance';
import { formatRevenue } from '../engine/simulator';
import type { ActiveActionId, CompanyState } from '../types/game';

interface FinanceTabProps {
  company: CompanyState;
  onAction: (action: ActiveActionId) => void;
}

export const FinanceTab: React.FC<FinanceTabProps> = ({ company, onAction }) => {
  const f = company.finance;
  const pl = f.lastPL;
  const totalDebt = getTotalDebt(f.loans);
  const used = company.actionUsedThisQuarter;

  const fmtSigned = (n: number) => `${n >= 0 ? '+' : ''}${formatRevenue(n)}`;

  return (
    <main className="tab-scroll">
      {company.lastActionToast && (
        <div className={`action-toast ${company.lastActionToast.tone}`}>
          <div className="action-toast-title">{company.lastActionToast.title}</div>
          <div className="action-toast-body">{company.lastActionToast.body}</div>
        </div>
      )}

      <div className="panel-card">
        <div className="panel-card-head">
          <span>
            <Wallet size={13} /> 口座・資金繰り状況
          </span>
          <span className="mono" style={{ fontSize: 11, color: '#71717a' }}>
            {f.entityType === 'corporation' ? '法人（社保負担あり）' : '個人事業主'}
          </span>
        </div>

        <div className="fin-summary-grid">
          <div className="fin-box">
            <div className="fin-box-label">現預金残高</div>
            <div className={`fin-box-val mono ${f.runwayMonths < 2.5 ? 'neg' : ''}`}>
              {formatRevenue(f.cashBalance)}
            </div>
            <div className="fin-box-sub mono">ランウェイ 約{f.runwayMonths}ヶ月</div>
          </div>
          <div className="fin-box">
            <div className="fin-box-label">借入残高合計</div>
            <div className="fin-box-val mono">{formatRevenue(totalDebt)}</div>
            <div className="fin-box-sub mono">
              売掛金 {formatRevenue(f.receivables)}（サイト{f.receivableMonths}ヶ月）
            </div>
          </div>
        </div>

        <div className="runway-bar-wrap">
          <div className="runway-bar-head mono">
            <span>安全ランウェイ目安（6ヶ月）</span>
            <strong className={f.runwayMonths < 2.2 ? 'neg' : 'pos'}>
              残 {f.runwayMonths}ヶ月
            </strong>
          </div>
          <div className="stat-bar-track">
            <div
              className="stat-bar-fill"
              style={{
                width: `${Math.min(100, Math.round((f.runwayMonths / 6) * 100))}%`,
                backgroundColor:
                  f.runwayMonths < 2.2 ? '#dc2626' : f.runwayMonths < 4 ? '#d97706' : '#059669',
              }}
            />
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card-head">
          <span>直近四半期 PL / キャッシュフロー</span>
          <span className="mono" style={{ fontSize: 10.5, color: '#71717a' }}>
            粗利率 {Math.round(f.grossMargin * 100)}%
          </span>
        </div>

        <div className="pl-table mono">
          <div className="pl-row">
            <span>四半期売上</span>
            <strong>{formatRevenue(pl.revenue)}</strong>
          </div>
          <div className="pl-row">
            <span>売上総利益（粗利）</span>
            <span>{formatRevenue(pl.grossProfit)}</span>
          </div>
          <div className="pl-row muted">
            <span>家賃・人件費・諸経費</span>
            <span>
              -{formatRevenue(pl.rentCost + pl.payrollCost + pl.otherFixedCost)}
            </span>
          </div>
          {pl.interestExpense > 0 && (
            <div className="pl-row muted">
              <span>支払利息</span>
              <span>-{formatRevenue(pl.interestExpense)}</span>
            </div>
          )}
          <div className="pl-row divider">
            <strong>営業利益</strong>
            <strong className={pl.operatingProfit >= 0 ? 'pos' : 'neg'}>
              {fmtSigned(pl.operatingProfit)}
            </strong>
          </div>
          <div className="pl-row muted">
            <span>売掛金増減（運転資本）</span>
            <span className={pl.workingCapitalDelta < 0 ? 'neg' : ''}>
              {fmtSigned(pl.workingCapitalDelta)}
            </span>
          </div>
          {pl.principalRepayment > 0 && (
            <div className="pl-row muted">
              <span>借入元本返済</span>
              <span className="neg">-{formatRevenue(pl.principalRepayment)}</span>
            </div>
          )}
          {pl.taxPaid > 0 && (
            <div className="pl-row muted">
              <span>納税（法人税・消費税等）</span>
              <span className="neg">-{formatRevenue(pl.taxPaid)}</span>
            </div>
          )}
          <div className="pl-row divider">
            <strong>最終 現金増減</strong>
            <strong className={pl.netCashFlow >= 0 ? 'pos' : 'neg'}>
              {fmtSigned(pl.netCashFlow)}
            </strong>
          </div>
        </div>
      </div>

      <div className="panel-card">
        <div className="panel-card-head">
          <span>
            <Landmark size={13} /> 借入一覧（{f.loans.length}件）
          </span>
          {f.policyRateShift > 0 && (
            <span className="meta-chip debt-warn">
              利上げ局面 +{(f.policyRateShift * 100).toFixed(1)}%
            </span>
          )}
        </div>
        {f.loans.length === 0 ? (
          <div style={{ fontSize: 12, color: '#71717a' }}>現在、無借金経営です。</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {f.loans.map((l) => (
              <div key={l.id} className="loan-row">
                <div>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>{l.label}</div>
                  <div className="mono" style={{ fontSize: 10.5, color: '#71717a' }}>
                    年利 {((l.annualRate + (l.isVariableRate ? f.policyRateShift : 0)) * 100).toFixed(2)}%
                    {l.isVariableRate ? ' (変動)' : ' (固定)'} · 残{l.remainingQuarters}Q
                    {l.graceQuarters > 0 ? ` · 据置残${l.graceQuarters}Q` : ''}
                  </div>
                </div>
                <strong className="mono" style={{ fontSize: 13 }}>
                  {formatRevenue(l.principal)}
                </strong>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="panel-card">
        <div className="panel-card-head">
          <span>今期の財務アクション</span>
          <span style={{ fontSize: 10.5, color: used ? '#dc2626' : '#059669', fontWeight: 700 }}>
            {used ? '今期実行済み' : '今期あと1回実行可'}
          </span>
        </div>

        <div className="action-btn-grid">
          <button
            type="button"
            className="act-btn"
            disabled={used}
            onClick={() => onAction('apply_loan')}
          >
            <div className="act-btn-title">
              <Landmark size={13} /> 銀行・公庫へ融資申請
            </div>
            <div className="act-btn-sub">信用・黒字実績で審査判定</div>
          </button>

          <button
            type="button"
            className="act-btn"
            disabled={used || f.loans.length === 0 || f.cashBalance < 150}
            onClick={() => onAction('prepay_loan')}
          >
            <div className="act-btn-title">借入の繰上返済</div>
            <div className="act-btn-sub">高金利枠を優先圧縮・信用+4</div>
          </button>

          {f.entityType === 'sole_proprietor' && (
            <button
              type="button"
              className="act-btn"
              disabled={used || f.cashBalance < 60}
              onClick={() => onAction('incorporate')}
            >
              <div className="act-btn-title">
                <Building2 size={13} /> 法人成り（30万円）
              </div>
              <div className="act-btn-sub">信用+8・融資枠拡大（社保15%増）</div>
            </button>
          )}

          <button
            type="button"
            className="act-btn"
            disabled={used}
            onClick={() => onAction('toggle_kyosai')}
          >
            <div className="act-btn-title">
              <ShieldCheck size={13} />{' '}
              {f.safetyKyosai ? 'セーフティ共済を解約' : '経営セーフティ共済に加入'}
            </div>
            <div className="act-btn-sub">
              {f.safetyKyosai
                ? `積立済 ${formatRevenue(f.safetyKyosaiBalance)}（連鎖倒産防止中）`
                : '12万/Q積立・取引先倒産時に無利子貸付'}
            </div>
          </button>
        </div>
      </div>
    </main>
  );
};
