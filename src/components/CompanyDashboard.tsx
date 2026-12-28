import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Coins,
  HeartHandshake,
  Sparkles,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { MACRO_EVENTS } from '../data/macros';
import { formatRevenue, getDebtLabel } from '../engine/simulator';
import type { ActiveModifier, CompanyState, StatDelta } from '../types/game';

interface CompanyDashboardProps {
  company: CompanyState;
}

const STAT_CONFIG: Array<{
  key: keyof CompanyState['stats'];
  label: string;
  shopLabel?: string;
  color: string;
  icon: React.ReactNode;
}> = [
  { key: 'cash', label: '資金繰り', color: '#059669', icon: <Coins size={11} /> },
  { key: 'trust', label: '信用・顧客', color: '#2563eb', icon: <HeartHandshake size={11} /> },
  {
    key: 'health',
    label: '組織・士気',
    shopLabel: '店主の体力',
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

export const CompanyDashboard: React.FC<CompanyDashboardProps> = ({ company }) => {
  const [peersOpen, setPeersOpen] = useState(false);

  const alivePeers = company.peers.filter(
    (p) => p.status === 'active' || p.status === 'growing'
  ).length;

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

  const isDangerCash = company.stats.cash <= 22;
  const isDangerHealth = company.stats.health <= 22;

  return (
    <header
      className={`play-top ${isDangerCash || isDangerHealth ? 'danger-alert' : ''}`}
    >
      <div className="company-row">
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <h1 className="company-name">{company.name}</h1>
            <span className="company-sub-inline">{company.archetype.name}</span>
          </div>
          <div className="kpi-inline">
            <span className="kpi-item">
              <TrendingUp size={11} />
              <strong className="mono">{formatRevenue(company.annualRevenue)}</strong>
            </span>
            <span className="kpi-sep">·</span>
            <span className="kpi-item">
              <Users size={11} />
              <strong className="mono">{company.employees}名</strong>
            </span>
            <span className="kpi-sep">·</span>
            <span className={`kpi-debt ${company.debtLevel >= 2 ? 'warn' : ''}`}>
              {getDebtLabel(company.debtLevel)}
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

      <div className="stats-grid">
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

      <div className="peers-strip">
        <button
          type="button"
          className="peers-toggle"
          onClick={() => setPeersOpen((o) => !o)}
        >
          <span>
            同期4社：生存 <span className="mono">{alivePeers}/4</span>
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="peers-dots">
              {company.peers.map((p) => (
                <span key={p.id} className={`peer-dot ${p.status}`} title={p.name} />
              ))}
            </span>
            {peersOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </span>
        </button>

        {peersOpen && (
          <div className="peers-drawer">
            {company.peers.map((p) => {
              const tagClass =
                p.status === 'active' || p.status === 'growing'
                  ? 'alive'
                  : p.status === 'exited_ma' || p.status === 'ipo'
                  ? 'exit'
                  : 'dead';
              const statusText =
                p.status === 'active'
                  ? '営業中'
                  : p.status === 'growing'
                  ? '急成長中'
                  : `${p.endYear}年目・${p.endReason}`;
              return (
                <div key={p.id} className="peer-row">
                  <span className="peer-name">
                    {p.name}
                    <span className="peer-arch">({p.archetypeName})</span>
                  </span>
                  <span className={`peer-status-tag ${tagClass}`}>{statusText}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
