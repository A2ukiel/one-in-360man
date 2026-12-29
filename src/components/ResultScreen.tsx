import React, { useEffect, useState } from 'react';
import { Award, Check, Copy, Home, RotateCcw } from 'lucide-react';
import { buildShareText, formatRevenue } from '../engine/simulator';
import type { CompanyState, EndingType } from '../types/game';
import { playEndBad, playStageUp, playStamp } from '../utils/sound';
import { CitationChip } from './CitationChip';
import { getStageInfo } from './CompanyStageBanner';
import { HankoStamp, type HankoTone } from './HankoStamp';

interface ResultScreenProps {
  company: CompanyState;
  onPlayAgain: () => void;
  onBackTitle: () => void;
}

function getEndingSeal(type: EndingType, tone: string): { text: string; tone: HankoTone } {
  switch (type) {
    case 'ipo_listed':
      return { text: '上場承認', tone: 'gold' };
    case 'exit_ma_success':
      return { text: '買収成立', tone: 'indigo' };
    case 'exit_ma_rescue':
      return { text: '救済譲渡', tone: 'sumi' };
    case 'centennial':
      return { text: '老舗認定', tone: 'gold' };
    case 'closed_no_successor':
      return { text: '後継者難', tone: 'sumi' };
    case 'closed_voluntary':
    case 'closed_burnout':
      return { text: '廃業届済', tone: 'sumi' };
    case 'bankrupt_chain':
      return { text: '連鎖倒産', tone: 'vermilion' };
    case 'bankrupt_kuroji':
      return { text: '黒字倒産', tone: 'vermilion' };
    case 'bankrupt_debt':
    case 'bankrupt_cash':
      return { text: '経営破綻', tone: 'vermilion' };
    default:
      return tone === 'bad'
        ? { text: '倒産', tone: 'vermilion' }
        : { text: '社史完了', tone: 'indigo' };
  }
}

const RevenueSparkline: React.FC<{
  data: CompanyState['revenueHistory'];
}> = ({ data }) => {
  if (data.length < 2) return null;
  const W = 320;
  const H = 84;
  const padX = 8;
  const padY = 10;
  const vals = data.map((d) => d.revenue);
  const minV = Math.min(...vals) * 0.85;
  const maxV = Math.max(...vals) * 1.08;
  const range = Math.max(1, maxV - minV);

  const pts = data.map((d, i) => {
    const x = padX + (i / (data.length - 1)) * (W - padX * 2);
    const y = H - padY - ((d.revenue - minV) / range) * (H - padY * 2);
    return { x, y, ...d };
  });

  const linePath = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${H - padY} L ${pts[0].x.toFixed(1)} ${H - padY} Z`;

  const peakPt = pts.reduce((best, p) => (p.revenue > best.revenue ? p : best), pts[0]);

  return (
    <div className="sparkline-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="sparkline-svg" role="img" aria-label="年商推移グラフ">
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.01" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill="url(#revGrad)" />
        <path d={linePath} fill="none" stroke="#1e3a8a" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx={peakPt.x} cy={peakPt.y} r="3.5" fill="#059669" />
        <circle
          cx={pts[pts.length - 1].x}
          cy={pts[pts.length - 1].y}
          r="3.5"
          fill="#1e3a8a"
        />
      </svg>
      <div className="sparkline-labels mono">
        <span>創業時 {formatRevenue(data[0].revenue)}</span>
        <span>最高 {formatRevenue(peakPt.revenue)} (Y{peakPt.year})</span>
        <span>最終 {formatRevenue(data[data.length - 1].revenue)}</span>
      </div>
    </div>
  );
};

export const ResultScreen: React.FC<ResultScreenProps> = ({
  company,
  onPlayAgain,
  onBackTitle,
}) => {
  const [copied, setCopied] = useState(false);
  const ending = company.ending;

  useEffect(() => {
    if (!ending) return;
    const t1 = setTimeout(() => playStamp(), 160);
    const t2 = setTimeout(() => {
      if (ending.tone === 'legend' || ending.tone === 'good') {
        playStageUp();
      } else if (ending.tone === 'bad') {
        playEndBad();
      }
    }, 340);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [ending]);

  if (!ending) return null;

  const seal = getEndingSeal(ending.type, ending.tone);
  const peakStage = getStageInfo(ending.peakRevenue, ending.finalEmployees).stage;
  const stageImg = `${import.meta.env.BASE_URL}assets/stage_${peakStage}.jpg`;
  const isCelebratory = ending.tone === 'legend' || ending.tone === 'good';

  const highlights = company.history.filter(
    (h) =>
      h.highlight ||
      h.type === 'macro' ||
      h.type === 'delayed' ||
      h.type === 'milestone' ||
      h.type === 'ending'
  );

  const handleCopy = async () => {
    const text = buildShareText(company);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // fallback
    }
  };

  return (
    <div className="result-screen">
      <div className={`report-card tone-${ending.tone}`}>
        <div className="report-art-strip">
          <img
            src={stageImg}
            alt=""
            aria-hidden="true"
            className={`report-art-img ${ending.tone === 'bad' ? 'desaturated' : ''}`}
          />
          <div className="report-art-scrim" aria-hidden="true" />
          {isCelebratory && <div className="report-gold-shimmer" aria-hidden="true" />}
          <div className={`stamp-badge on-art ${ending.tone}`}>
            <Award size={13} />
            <span>{ending.badge}</span>
          </div>
        </div>

        <div className="report-hanko-slot">
          <HankoStamp text={seal.text} tone={seal.tone} size={68} />
        </div>

        <h1 className="result-company">{company.name}</h1>
        <p className="result-ending-title">
          {ending.title}（{company.archetype.name} / {company.origin.name}）
        </p>

        <div className="result-big-stats">
          <div className="big-stat-box">
            <div className="big-stat-label">生存年数</div>
            <div className="big-stat-value mono">{ending.yearsSurvived}年</div>
            <div className="big-stat-sub">
              同業種内 <strong className="mono">上位 {ending.percentileTop}%</strong>
            </div>
          </div>
          <div className="big-stat-box">
            <div className="big-stat-label">最終年商</div>
            <div className="big-stat-value mono">{formatRevenue(ending.finalRevenue)}</div>
            <div className="big-stat-sub">
              最高 {formatRevenue(ending.peakRevenue)} / {ending.finalEmployees}名
            </div>
          </div>
        </div>

        <p className="result-summary">{ending.summary}</p>
        {ending.citation && <CitationChip citation={ending.citation} defaultOpen />}
        {company.archetype.citation && (
          <CitationChip citation={company.archetype.citation} />
        )}
      </div>

      {company.revenueHistory.length >= 2 && (
        <div className="result-section">
          <h3>年商推移グラフ（四半期ごと）</h3>
          <RevenueSparkline data={company.revenueHistory} />
        </div>
      )}

      <div className="result-section">
        <h3>業界ネットワークのその後（{ending.yearsSurvived}年目時点）</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {company.network.slice(0, 6).map((p) => {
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
                : p.status === 'struggling'
                ? '業績悪化'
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
      </div>

      <div className="result-section">
        <h3>社史ハイライト</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {highlights.slice(0, 14).map((h) => (
            <div key={h.id} style={{ fontSize: 12, lineHeight: 1.45 }}>
              <span className="mono" style={{ fontWeight: 700, color: '#71717a', marginRight: 6 }}>
                Y{h.year}Q{h.quarter}
              </span>
              <strong style={{ color: '#18181b' }}>{h.title}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="result-actions">
        <button type="button" className="primary-btn" onClick={onPlayAgain}>
          <RotateCcw size={16} />
          同じジャンルでもう一社、創業する
        </button>

        <button type="button" className="secondary-btn" onClick={handleCopy}>
          {copied ? <Check size={15} color="#059669" /> : <Copy size={15} />}
          {copied ? '結果をコピーしました！' : '結果をテキストコピー（シェア用）'}
        </button>

        <button type="button" className="secondary-btn" onClick={onBackTitle}>
          <Home size={15} />
          ジャンル選択へ戻る
        </button>
      </div>
    </div>
  );
};
