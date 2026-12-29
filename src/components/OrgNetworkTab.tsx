import React from 'react';
import {
  AlertTriangle,
  Award,
  Building2,
  Heart,
  Search,
  Share2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { ActiveActionId, CompanyState, NetworkRole } from '../types/game';

interface OrgNetworkTabProps {
  company: CompanyState;
  onAction: (action: ActiveActionId) => void;
  onCareKeyman: (keymanId: string) => void;
  onDesignateSuccessor: (keymanId: string) => void;
}

const ROLE_LABELS: Record<NetworkRole, string> = {
  client: '主要取引先',
  competitor: '同業ライバル',
  supplier: '仕入・協力先',
  acquirer: '大手・買い手',
  peer: '同期創業',
};

export const OrgNetworkTab: React.FC<OrgNetworkTabProps> = ({
  company,
  onAction,
  onCareKeyman,
  onDesignateSuccessor,
}) => {
  const used = company.actionUsedThisQuarter;
  const generalStaff = Math.max(0, company.employees - 1 - company.keymen.length);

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
            <Users size={13} /> 組織・キーマン（{company.keymen.length}/3名）
          </span>
          <span className="mono" style={{ fontSize: 10.5, color: '#71717a' }}>
            代表{company.founderAge}歳(経験{company.founderExperienceYears}年) · 一般{generalStaff}名
          </span>
        </div>

        {company.keymen.length === 0 ? (
          <div style={{ fontSize: 12, color: '#71717a', marginBottom: 8 }}>
            現在、名前付きキーマンは不在です。採用すると粗利・競争力向上や社内承継が可能になります。
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 8 }}>
            {company.keymen.map((kp) => {
              const isAlert = kp.loyalty <= 35 || kp.burnout >= 70;
              return (
                <div key={kp.id} className={`keyman-card ${isAlert ? 'alert' : ''}`}>
                  <div className="keyman-top">
                    <div>
                      <span className="keyman-name">{kp.name}</span>
                      <span className="keyman-role">{kp.roleLabel}</span>
                      {kp.isDesignatedSuccessor && (
                        <span className="successor-badge">後継者指名済</span>
                      )}
                    </div>
                    <span className="mono" style={{ fontSize: 10.5, color: '#71717a' }}>
                      {kp.age}歳 / {kp.salaryPerQuarter}万/Q
                    </span>
                  </div>
                  <div className="keyman-meta">
                    <span>特性：{kp.trait}</span>
                    <span className="mono">
                      スキル{kp.skill} · 忠誠{kp.loyalty} · 疲弊{kp.burnout}
                    </span>
                  </div>
                  <div className="keyman-actions">
                    <button
                      type="button"
                      className="mini-btn"
                      disabled={used || company.finance.cashBalance < 30}
                      onClick={() => onCareKeyman(kp.id)}
                    >
                      <Heart size={11} /> 1on1・賞与 (25万)
                    </button>
                    {!kp.isDesignatedSuccessor && kp.tenureQuarters >= 4 && (
                      <button
                        type="button"
                        className="mini-btn accent"
                        onClick={() => onDesignateSuccessor(kp.id)}
                      >
                        <Award size={11} /> 後継者に指名
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <button
          type="button"
          className="act-btn"
          style={{ width: '100%' }}
          disabled={used || company.keymen.length >= 3 || company.finance.cashBalance < 80}
          onClick={() => onAction('hire_keyman')}
        >
          <div className="act-btn-title">
            <UserPlus size={13} /> 即戦力キーマンを採用（採用費 60万円）
          </div>
          <div className="act-btn-sub">競争力+4・固定人件費増（上限3名）</div>
        </button>
      </div>

      <div className="panel-card">
        <div className="panel-card-head">
          <span>
            <Building2 size={13} /> 業界10社ネットワーク
          </span>
          <span style={{ fontSize: 10.5, color: used ? '#dc2626' : '#059669', fontWeight: 700 }}>
            {used ? '今期アクション済' : '今期あと1回可'}
          </span>
        </div>

        <div className="action-btn-grid" style={{ marginBottom: 10 }}>
          <button
            type="button"
            className="act-btn"
            disabled={used || company.finance.cashBalance < 20}
            onClick={() => onAction('credit_check')}
          >
            <div className="act-btn-title">
              <Search size={12} /> 取引先与信調査 (15万)
            </div>
            <div className="act-btn-sub">債務超過兆候を察知・与信縮小</div>
          </button>
          <button
            type="button"
            className="act-btn"
            disabled={used || company.finance.cashBalance < 40}
            onClick={() => onAction('diversify_clients')}
          >
            <div className="act-btn-title">
              <Share2 size={12} /> 新規販路開拓 (30万)
            </div>
            <div className="act-btn-sub">1社依存度を低減・売上+5%</div>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {company.network.map((c) => {
            const isDead = c.status === 'bankrupt' || c.status === 'closed';
            const isExit = c.status === 'exited_ma' || c.status === 'ipo';
            const isWarn = c.status === 'struggling' || c.insolvencySuspected;
            const statusText = isDead
              ? `Y${c.endYear}・${c.endReason}`
              : isExit
              ? `Y${c.endYear}・${c.endReason}`
              : c.status === 'struggling'
              ? '業績悪化'
              : c.status === 'growing'
              ? '好調'
              : '営業中';

            return (
              <div key={c.id} className={`net-row ${isDead ? 'dead' : ''}`}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span className={`net-role-tag ${c.role}`}>{ROLE_LABELS[c.role]}</span>
                    <span className="peer-name">{c.name}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 10, color: '#71717a', marginTop: 2 }}>
                    {c.archetypeName} · 代表{c.ceoAge}歳
                    {c.role === 'client' && !isDead
                      ? ` · 売上依存 ${Math.round(c.revenueShare * 100)}%`
                      : ''}
                    {c.insolvencySuspected && !isDead ? ' · ⚠債務超過兆候' : ''}
                  </div>
                </div>
                <span
                  className={`peer-status-tag ${
                    isDead ? 'dead' : isExit ? 'exit' : isWarn ? 'warn' : 'alive'
                  }`}
                >
                  {isWarn && !isDead && <AlertTriangle size={10} style={{ marginRight: 2 }} />}
                  {statusText}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
};
