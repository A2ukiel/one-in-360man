import React from 'react';
import { MACRO_EVENTS } from '../data/macros';
import type { CompanyState } from '../types/game';

interface CompanyStageBannerProps {
  company: CompanyState;
}

export function getStageInfo(revenue: number, employees: number): {
  stage: 1 | 2 | 3 | 4 | 5;
  label: string;
  shortName: string;
} {
  if (revenue >= 30000 || employees >= 30) {
    return { stage: 5, label: 'Stage 5 飛躍・老舗期', shortName: '飛躍・老舗期' };
  }
  if (revenue >= 12000 || employees >= 15) {
    return { stage: 4, label: 'Stage 4 中堅企業期', shortName: '中堅企業期' };
  }
  if (revenue >= 5000 || employees >= 8) {
    return { stage: 3, label: 'Stage 3 成長拡大期', shortName: '成長拡大期' };
  }
  if (revenue >= 2000 || employees >= 3) {
    return { stage: 2, label: 'Stage 2 軌道定着期', shortName: '軌道定着期' };
  }
  return { stage: 1, label: 'Stage 1 創業立ち上げ期', shortName: '創業立ち上げ期' };
}

export const CompanyStageBanner: React.FC<CompanyStageBannerProps> = ({ company }) => {
  const { stage, label } = getStageInfo(company.annualRevenue, company.employees);
  const macroTone = company.activeMacro ? MACRO_EVENTS[company.activeMacro.id].tone : null;
  const isDanger = company.finance.runwayMonths < 2.2 || company.finance.cashBalance < 80;

  const imgSrc = `${import.meta.env.BASE_URL}assets/stage_${stage}.jpg`;

  const moodClass = isDanger
    ? 'mood-danger'
    : macroTone === 'crisis'
    ? 'mood-crisis'
    : macroTone === 'boom'
    ? 'mood-boom'
    : macroTone === 'warning'
    ? 'mood-warning'
    : macroTone === 'shift'
    ? 'mood-shift'
    : 'mood-normal';

  return (
    <div className={`stage-banner ${moodClass}`}>
      <img
        key={stage}
        src={imgSrc}
        alt={label}
        className="stage-art-img"
      />
      <div className="stage-art-scrim" aria-hidden="true" />
      {macroTone === 'crisis' && <div className="stage-rain-overlay" aria-hidden="true" />}
      {macroTone === 'boom' && <div className="stage-boom-shimmer" aria-hidden="true" />}
      {isDanger && <div className="stage-danger-vignette" aria-hidden="true" />}

      <div className="stage-overlay-content">
        <div className="stage-dots" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((s) => (
            <span
              key={s}
              className={`stage-dot ${s <= stage ? 'lit' : ''} ${s === stage ? 'current' : ''}`}
            />
          ))}
        </div>
        <div className="stage-overlay-label mono">
          <span>{label}</span>
          <span>
            {company.employees}名 · {company.archetype.name}
          </span>
        </div>
      </div>
    </div>
  );
};
