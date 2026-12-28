import React from 'react';
import {
  Activity,
  AlertTriangle,
  Building2,
  HeartHandshake,
  LayoutList,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';
import { MACRO_EVENTS } from '../data/macros';
import { formatRevenue } from '../engine/simulator';
import type { ActiveModifier, CompanyState, StatDelta } from '../types/game';

export type PlayTab = 'manage' | 'finance' | 'org';

interface CompanyDashboardProps {
  company: CompanyState;
  activeTab: PlayTab;
  onSelectTab: (tab: PlayTab) => void;
}

const STAT_CONFIG: Array<{
  key: 'trust' | 'health' | 'edge';
  label: string;
  shopLabel?: string;
  color: string;
  icon: React.ReactNode;
}> = [
  { key: 'trust', label: '信用', color: '#2563eb', icon: <HeartHandshake size={11} /> },
  {
    key: 'health',
    label: '組織',
    shopLabel: '体力',
    color: '#d97706',
    icon: <Activity size={11} />,
  },
  { key: 'edge', label: '競争力', color: '#7c3aed', icon: <Zap size={11} /> },
];

function renderDelta(deltas: StatDelta, key: keyof StatDelta) {
  const v = deltas[key];
  if (!v) return null;
  return (
    <span className={`stat-delta mono ${v > 0 ? 'pos' : 'neg'}`}>
      {v > 0 ? `+${v}` : v}
    </span>
  );
}

function formatModSummary(m: ActiveModifier, isShop: boolean): string {
  const parts: string[] = [];
  if (m.perQuarterDelta.cash) {
    parts.push(`資金${m.perQuarterDelta.cash > 0 ? '+' : ''}${m.perQuarterDelta.cash}`);
  }
  if (m.perQuarterDelta.health) {
    parts.push(
      `${isShop ? '体力' : '組織'}${m.perQuarterDelta.health > 0 ? '+' : ''}${m.perQuarterDelta.health}`
    );
  }
  if (m.perQuarterDelta.trust) {
    parts.push(`信用${m.perQuarterDelta.trust > 0 ? '+' : ''}${m.perQuarterDelta.trust}`);
  }
  return parts.length > 0 ? ` ${parts.join('/')}` : '';
}

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({
  company,
  activeTab,
  onSelectTab,
}) => {
  const f = company.finance;
  const pl = f.lastPL;
  const activeMacroDef = company.activeMacro
    ? MACRO_EVENTS[company.activeMacro.id]
    : null;
  const macroSensitivity = company.activeMacro
    ? company.archetype.macroSensitivity[company.activeMacro.id]
    : 0;

  const macroImpactLabel =
    macroSensitivity <= -2
      ? '大逆風'
      : macroSensitivity === -1
      ? '逆風'
      : macroSensitivity === 1
      ? '追い風'
      : macroSensitivity >= 2
      ? '特需'
      : '影響小';

  const isDangerCash = f.runwayMonths < 2.2 || f.cashBalance < 80;
  const isDangerHealth = company.stats.health <= 22;

  const financeAlert = isDangerCash || pl.operatingProfit < 0;
  const orgAlert =
    company.keymen.some((k) => k.loyalty <= 35 || k.burnout >= 70) ||
    company.network.some((c) => c.role === 'client' && c.status === 'struggling');

  const fmtSignedShort = (n: number) => `${n >= 0 ? '+' : ''}${n.toLocaleString()}万`;

  return (
    <header
      className={`play-top ${isDangerCash || isDangerHealth ? 'danger-alert' : ''}`}
    >
      <div className="company-row">
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <h1 className="company-name">{company.name}</h1>
            <span className="entity-tag">
              {f.entityType === 'corporation' ? '法人' : '個人'}
            </span>
          </div>
          <div className="kpi-inline">
            <span className="kpi-item">
              現預金{' '}
              <strong className={`mono ${isDangerCash ? 'neg' : ''}`}>
                {formatRevenue(f.cashBalance)}
              </strong>
              <span className="mono" style={{ fontSize: 10 }}>
                (残{f.runwayMonths}M)
              </span>
            </span>
            <span className="kpi-sep">·</span>
            <span className="kpi-item mono" style={{ fontSize: 10.5 }}>
              利益
              <strong className={pl.operatingProfit >= 0 ? 'pos' : 'neg'}>
                {fmtSignedShort(pl.operatingProfit)}
              </strong>
              /現金
              <strong className={pl.netCashFlow >= 0 ? 'pos' : 'neg'}>
                {fmtSignedShort(pl.netCashFlow)}
              </strong>
            </span>
          </div>
        </div>
        <div className="year-pill mono">
          <div className="year-pill-main">
            {company.year}年目 Q{company.quarter}
          </div>
          <div className="year-pill-sub">
            {company.calendarYear} / {company.founderAge}歳
          </div>
        </div>
      </div>

      {activeMacroDef && company.activeMacro && (
        <div className={`macro-banner ${activeMacroDef.tone}`}>
          <div className="macro-left">
            {activeMacroDef.tone === 'boom' ? (
              <Sparkles size={13} style={{ flexShrink: 0 }} />
            ) : (
              <AlertTriangle size={13} style={{ flexShrink: 0 }} />
            )}
            <span className="macro-title">
              {activeMacroDef.name}（残{company.activeMacro.remainingQuarters}Q）
            </span>
          </div>
          <span className="macro-impact-tag">{macroImpactLabel}</span>
        </div>
      )}

      <div className="stats-grid-3">
        {STAT_CONFIG.map((cfg) => {
          const val = company.stats[cfg.key];
          const isDanger = val <= 22;
          const label =
            company.archetype.isShopStyle && cfg.shopLabel ? cfg.shopLabel : cfg.label;
          return (
            <div key={cfg.key} className="stat-cell">
              <div className="stat-label-row">
                <span className="stat-label-left">
                  {cfg.icon}
                  {label}
                </span>
                <span className="stat-val-group">
                  {renderDelta(company.lastDeltas, cfg.key)}
                  <span className={`stat-num mono ${isDanger ? 'danger' : ''}`}>
                    {val}
                  </span>
                </span>
              </div>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill"
                  style={{
                    width: `${val}%`,
                    backgroundColor: isDanger ? '#dc2626' : cfg.color,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {(company.delayedEffects.length > 0 || company.activeModifiers.length > 0) && (
        <div className="effects-strip">
          {company.delayedEffects.map((d) => (
            <span key={d.id} className="effect-pill delayed-neutral">
              ⏳ {d.label} (残{d.remainingQuarters}Q)
            </span>
          ))}
          {company.activeModifiers.map((m) => (
            <span key={m.id} className={`effect-pill mod ${m.tone}`}>
              {m.tone === 'positive' ? '▲' : '▼'} {m.label}
              {formatModSummary(m, company.archetype.isShopStyle)} (残{m.remainingQuarters}Q)
            </span>
          ))}
        </div>
      )}

      <nav className="play-tabs" aria-label="画面切替">
        <button
          type="button"
          className={`play-tab ${activeTab === 'manage' ? 'active' : ''}`}
          onClick={() => onSelectTab('manage')}
        >
          <LayoutList size={13} />
          経営
        </button>
        <button
          type="button"
          className={`play-tab ${activeTab === 'finance' ? 'active' : ''}`}
          onClick={() => onSelectTab('finance')}
        >
          <Wallet size={13} />
          財務
          {financeAlert && <span className="tab-dot" />}
        </button>
        <button
          type="button"
          className={`play-tab ${activeTab === 'org' ? 'active' : ''}`}
          onClick={() => onSelectTab('org')}
        >
          <Building2 size={13} />
          組織・業界
          {orgAlert && <span className="tab-dot" />}
        </button>
      </nav>
    </header>
  );
};
