import React from 'react';
import { MACRO_EVENTS } from '../data/macros';
import type { CompanyState } from '../types/game';

interface CompanyStageBannerProps {
  company: CompanyState;
}

function getStageInfo(revenue: number, employees: number): {
  stage: 1 | 2 | 3 | 4 | 5;
  label: string;
} {
  if (revenue >= 30000 || employees >= 30) return { stage: 5, label: 'Stage 5 飛躍・老舗期' };
  if (revenue >= 12000 || employees >= 15) return { stage: 4, label: 'Stage 4 中堅企業期' };
  if (revenue >= 5000 || employees >= 8) return { stage: 3, label: 'Stage 3 成長拡大期' };
  if (revenue >= 2000 || employees >= 3) return { stage: 2, label: 'Stage 2 軌道定着期' };
  return { stage: 1, label: 'Stage 1 創業立ち上げ期' };
}

export const CompanyStageBanner: React.FC<CompanyStageBannerProps> = ({ company }) => {
  const { stage, label } = getStageInfo(company.annualRevenue, company.employees);
  const macroTone = company.activeMacro ? MACRO_EVENTS[company.activeMacro.id].tone : null;
  const isDanger = company.finance.runwayMonths < 2.2 || company.finance.cashBalance < 80;

  const skyTop =
    isDanger
      ? '#450a0a'
      : macroTone === 'crisis'
      ? '#1e293b'
      : macroTone === 'boom'
      ? '#1e3a8a'
      : '#18181b';
  const skyBot =
    isDanger
      ? '#7f1d1d'
      : macroTone === 'crisis'
      ? '#334155'
      : macroTone === 'boom'
      ? '#2563eb'
      : '#27272a';

  const windowColor = isDanger ? '#fca5a5' : macroTone === 'boom' ? '#fde047' : '#fbbf24';
  const litCount = Math.min(18, Math.max(1, company.employees));

  return (
    <div className="stage-banner">
      <svg viewBox="0 0 380 48" className="stage-svg" role="img" aria-label={label}>
        <defs>
          <linearGradient id="stageSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={skyTop} />
            <stop offset="100%" stopColor={skyBot} />
          </linearGradient>
        </defs>
        <rect width="380" height="48" fill="url(#stageSky)" />

        {/* Subtle background skyline */}
        <rect x="8" y="28" width="24" height="20" fill="rgba(255,255,255,0.06)" />
        <rect x="38" y="22" width="18" height="26" fill="rgba(255,255,255,0.05)" />
        <rect x="320" y="24" width="22" height="24" fill="rgba(255,255,255,0.06)" />
        <rect x="348" y="18" width="24" height="30" fill="rgba(255,255,255,0.05)" />

        {/* Crisis rain lines */}
        {macroTone === 'crisis' && (
          <g stroke="rgba(255,255,255,0.22)" strokeWidth="1">
            <line x1="70" y1="4" x2="64" y2="16" />
            <line x1="120" y1="8" x2="114" y2="20" />
            <line x1="250" y1="5" x2="244" y2="17" />
            <line x1="305" y1="9" x2="299" y2="21" />
          </g>
        )}

        {/* Evolving Company Building */}
        {stage === 1 && (
          <g>
            <rect x="165" y="26" width="50" height="22" rx="2" fill="#e4e1d8" />
            <rect x="163" y="24" width="54" height="4" fill="#991b1b" />
            <rect x="174" y="32" width="12" height="9" fill={windowColor} />
            <rect x="194" y="34" width="12" height="14" fill="#52525b" />
          </g>
        )}

        {stage === 2 && (
          <g>
            <rect x="155" y="18" width="70" height="30" rx="2" fill="#e4e1d8" />
            <rect x="153" y="16" width="74" height="4" fill="#1e3a8a" />
            {[0, 1, 2, 3].map((i) => (
              <rect
                key={i}
                x={163 + i * 15}
                y={24}
                width="9"
                height="7"
                fill={i < litCount ? windowColor : '#52525b'}
              />
            ))}
            <rect x="183" y="36" width="14" height="12" fill="#3f3f46" />
          </g>
        )}

        {stage === 3 && (
          <g>
            <rect x="148" y="10" width="84" height="38" rx="2" fill="#e4e1d8" />
            <rect x="146" y="8" width="88" height="4" fill="#1e3a8a" />
            {[0, 1, 2].map((row) =>
              [0, 1, 2, 3, 4].map((col) => {
                const idx = row * 5 + col;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={156 + col * 14}
                    y={16 + row * 9}
                    width="9"
                    height="5"
                    fill={idx < litCount ? windowColor : '#52525b'}
                  />
                );
              })
            )}
          </g>
        )}

        {stage >= 4 && (
          <g>
            {/* Side wings */}
            <rect x="122" y="20" width="32" height="28" fill="#d4d4d8" />
            <rect x="226" y="20" width="32" height="28" fill="#d4d4d8" />
            {/* Main HQ Tower */}
            <rect x="156" y={stage === 5 ? 4 : 8} width="68" height={stage === 5 ? 44 : 40} rx="2" fill="#f4f4f5" />
            {stage === 5 && <rect x="188" y="0" width="4" height="5" fill="#fbbf24" />}
            {[0, 1, 2, 3].map((row) =>
              [0, 1, 2, 3].map((col) => {
                const idx = row * 4 + col;
                return (
                  <rect
                    key={`${row}-${col}`}
                    x={164 + col * 14}
                    y={(stage === 5 ? 10 : 14) + row * 8}
                    width="9"
                    height="5"
                    fill={idx < litCount ? windowColor : '#52525b'}
                  />
                );
              })
            )}
          </g>
        )}
      </svg>
      <div className="stage-overlay-label mono">
        <span>{label}</span>
        <span>
          {company.employees}名 · {company.archetype.name}
        </span>
      </div>
    </div>
  );
};
