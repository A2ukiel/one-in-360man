import React from 'react';
import {
  ArrowRight,
  Compass,
  FastForward,
  Flag,
  Scale,
  Sparkles,
} from 'lucide-react';
import type { CompanyState, QuarterlyStanceId, StatDelta } from '../types/game';
import { CitationChip } from './CitationChip';

interface ActionPanelProps {
  company: CompanyState;
  onAdvanceQuarter: () => void;
  onFastForward: () => void;
  onChoose: (choiceId: string) => void;
  onSelectStance: (stance: QuarterlyStanceId) => void;
  onShowResult: () => void;
}

const STAT_LABELS: Record<keyof StatDelta, string> = {
  cash: '資金',
  trust: '信用',
  health: '組織',
  edge: '競争力',
};

export const ActionPanel: React.FC<ActionPanelProps> = ({
  company,
  onAdvanceQuarter,
  onFastForward,
  onChoose,
  onSelectStance,
  onShowResult,
}) => {
  if (company.status === 'ended') {
    return (
      <div className="action-panel">
        <button type="button" className="primary-btn" onClick={onShowResult}>
          <Flag size={16} />
          社史レポートを確認する
        </button>
      </div>
    );
  }

  // 1. Active decision event
  if (company.pendingEvent) {
    const ev = company.pendingEvent;
    return (
      <div className="action-panel">
        <div className="event-sheet">
          <div className="event-kicker">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Scale size={13} />
              {company.year}年目 Q{company.quarter} の経営判断
            </span>
            <span className="mono">{company.calendarYear}</span>
          </div>
          <h2 className="event-title">{ev.title}</h2>
          <p className="event-desc">{ev.description}</p>

          <div className="choices-stack">
            {ev.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className="choice-btn"
                onClick={() => onChoose(ch.id)}
              >
                <div className="choice-top">
                  <span className="choice-label">{ch.label}</span>
                  <span style={{ display: 'inline-flex', gap: 4, flexShrink: 0 }}>
                    {ch.horizonTag && (
                      <span className="horizon-tag">{ch.horizonTag}</span>
                    )}
                    {ch.riskTag && (
                      <span className={`risk-tag ${ch.riskTag}`}>{ch.riskTag}</span>
                    )}
                  </span>
                </div>
                <div className="choice-hint">{ch.hint}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Quiet quarter -> Player-driven Quarterly Management Stance (NO DEAD TURNS!)
  if (company.awaitingStance) {
    const canRepay = company.finance.loans.length > 0 && company.finance.cashBalance >= 250;
    const isShop = company.archetype.isShopStyle;

    return (
      <div className="action-panel">
        <div className="event-sheet">
          <div className="event-kicker">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              <Compass size={13} />
              {company.year}年目 Q{company.quarter} 今期の経営方針
            </span>
            <span style={{ fontSize: 10, color: '#71717a' }}>1タップで実行</span>
          </div>

          {company.lastOutcome?.isDelayedReveal && (
            <div className="inline-reveal-mini">
              <Sparkles size={12} style={{ flexShrink: 0 }} />
              <span>{company.lastOutcome.title}</span>
            </div>
          )}

          <div className="stance-grid">
            <button
              type="button"
              className="stance-btn"
              onClick={() => onSelectStance('invest')}
            >
              <div className="stance-title">販促・商品磨き</div>
              <div className="stance-sub">資金-5 / 競争力+3 信用+2</div>
            </button>
            <button
              type="button"
              className="stance-btn"
              onClick={() => onSelectStance('tighten')}
            >
              <div className="stance-title">コスト引き締め</div>
              <div className="stance-sub">資金+3 / {isShop ? '体力' : '組織'}-2</div>
            </button>
            <button
              type="button"
              className="stance-btn"
              onClick={() => onSelectStance('rest')}
            >
              <div className="stance-title">休養・体制整備</div>
              <div className="stance-sub">資金-4 / {isShop ? '体力' : '組織'}+5</div>
            </button>
            <button
              type="button"
              className="stance-btn"
              onClick={() => onSelectStance('repay_or_save')}
            >
              <div className="stance-title">
                {canRepay ? '借入の繰上返済' : '内部留保・堅実運転'}
              </div>
              <div className="stance-sub">
                {canRepay ? '現預金の約3割を元本返済・信用+3' : `資金+2 / ${isShop ? '体力' : '組織'}+1`}
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Inline Outcome Card + Next Quarter / Fast-Forward CTA (Zero eye ping-pong!)
  const nextYear = company.quarter === 4 ? company.year + 1 : company.year;
  const nextQ = company.quarter === 4 ? 1 : company.quarter + 1;
  const canFastForward = company.year >= 6;
  const outcome = company.lastOutcome;

  const deltaItems = outcome
    ? (Object.entries(outcome.deltas) as Array<[keyof StatDelta, number | undefined]>).filter(
        ([, v]) => v !== undefined && v !== 0
      )
    : [];

  return (
    <div className="action-panel">
      {outcome && (
        <div className={`inline-outcome ${outcome.isDelayedReveal ? 'delayed' : ''}`}>
          <div className="inline-outcome-title">{outcome.title}</div>
          <p className="inline-outcome-body">{outcome.body}</p>
          {deltaItems.length > 0 && (
            <div className="log-deltas" style={{ marginTop: 6 }}>
              {deltaItems.map(([key, val]) => {
                const v = val ?? 0;
                const label =
                  key === 'health' && company.archetype.isShopStyle
                    ? '体力'
                    : STAT_LABELS[key];
                return (
                  <span key={key} className={`delta-chip mono ${v > 0 ? 'pos' : 'neg'}`}>
                    {label} {v > 0 ? `+${v}` : v}
                  </span>
                );
              })}
            </div>
          )}
          {outcome.citation && <CitationChip citation={outcome.citation} />}
        </div>
      )}

      <div className="cta-row">
        <button type="button" className="primary-btn" onClick={onAdvanceQuarter}>
          <span>
            次へ（{nextYear}年目 Q{nextQ}）
          </span>
          <ArrowRight size={17} />
        </button>

        {canFastForward && (
          <button
            type="button"
            className="ff-btn"
            onClick={onFastForward}
            title="イベントや危機が起きるまで最大1年（4四半期）まとめて進めます"
          >
            <FastForward size={15} />
            <span>1年早送り</span>
          </button>
        )}
      </div>
    </div>
  );
};
