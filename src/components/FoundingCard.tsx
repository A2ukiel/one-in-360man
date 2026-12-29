import React, { useEffect } from 'react';
import { ArrowRight, Building2, MapPin, Sparkles, Users, Wallet } from 'lucide-react';
import { getTotalDebt } from '../engine/finance';
import { formatRevenue } from '../engine/simulator';
import type { CompanyState } from '../types/game';
import { playStamp } from '../utils/sound';
import { CitationChip } from './CitationChip';
import { HankoStamp } from './HankoStamp';

interface FoundingCardProps {
  company: CompanyState;
  onBegin: () => void;
}

export const FoundingCard: React.FC<FoundingCardProps> = ({ company, onBegin }) => {
  useEffect(() => {
    const timer = setTimeout(() => playStamp(), 180);
    return () => clearTimeout(timer);
  }, [company.name]);

  const statItems = [
    { label: '資金繰り', val: company.stats.cash, color: '#059669' },
    { label: '信用・顧客', val: company.stats.trust, color: '#2563eb' },
    {
      label: company.archetype.isShopStyle ? '店主の体力' : '組織・士気',
      val: company.stats.health,
      color: '#d97706',
    },
    { label: '競争力', val: company.stats.edge, color: '#7c3aed' },
  ];

  const difficultyLabel =
    company.stats.cash <= 26
      ? '超高難度スタート'
      : company.stats.cash >= 58
      ? '恵まれたスタート'
      : '標準スタート';

  const stage1Img = `${import.meta.env.BASE_URL}assets/stage_1.jpg`;

  return (
    <div className="founding-screen">
      <div className="founding-cert">
        <div className="founding-art-header">
          <img src={stage1Img} alt="" aria-hidden="true" className="founding-art-img" />
          <div className="founding-art-scrim" aria-hidden="true" />
          <div className="founding-stamp-slot">
            <HankoStamp text="登記完了" tone="vermilion" size={62} />
          </div>
          <div className="founding-kicker on-art">
            <Sparkles size={13} />
            <span>新規開業・登記完了</span>
            <span className="founding-diff-tag">{difficultyLabel}</span>
          </div>
        </div>

        <h1 className="founding-name">{company.name}</h1>
        <p className="founding-arch">
          {company.archetype.name} — {company.archetype.shortDesc}
        </p>

        <div className="founding-grid">
          <div className="founding-fact">
            <Wallet size={13} />
            <div>
              <div className="founding-fact-label">創業形態</div>
              <div className="founding-fact-val">{company.origin.name}</div>
            </div>
          </div>
          <div className="founding-fact">
            <MapPin size={13} />
            <div>
              <div className="founding-fact-label">立地・拠点</div>
              <div className="founding-fact-val">{company.location.name}</div>
            </div>
          </div>
          <div className="founding-fact">
            <Building2 size={13} />
            <div>
              <div className="founding-fact-label">現預金 / 初年度年商</div>
              <div className="founding-fact-val mono">
                {formatRevenue(company.finance.cashBalance)} / {formatRevenue(company.annualRevenue)}
              </div>
            </div>
          </div>
          <div className="founding-fact">
            <Users size={13} />
            <div>
              <div className="founding-fact-label">代表・借入</div>
              <div className="founding-fact-val mono">
                {company.founderAge}歳(経験{company.founderExperienceYears}年) · 借入{formatRevenue(getTotalDebt(company.finance.loans))}
              </div>
            </div>
          </div>
        </div>

        <div className="founding-stats">
          {statItems.map((s) => (
            <div key={s.label} className="stat-cell">
              <div className="stat-label-row">
                <span>{s.label}</span>
                <span className={`stat-num mono ${s.val <= 25 ? 'danger' : ''}`}>
                  {s.val}
                </span>
              </div>
              <div className="stat-bar-track">
                <div
                  className="stat-bar-fill"
                  style={{
                    width: `${s.val}%`,
                    backgroundColor: s.val <= 25 ? '#dc2626' : s.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="founding-peers">
          <div className="founding-peers-title">周囲の業界ネットワーク（全10社の一部）</div>
          <div className="founding-peers-list">
            {company.network.slice(0, 6).map((p) => (
              <span key={p.id} className="founding-peer-chip">
                {p.name}
              </span>
            ))}
          </div>
        </div>

        {company.archetype.citation && (
          <CitationChip citation={company.archetype.citation} />
        )}
      </div>

      <button type="button" className="primary-btn" onClick={onBegin}>
        <span>この会社で経営を始める</span>
        <ArrowRight size={17} />
      </button>
    </div>
  );
};
