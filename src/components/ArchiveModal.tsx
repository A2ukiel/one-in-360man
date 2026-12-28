import React, { useState } from 'react';
import { Award, History, Lock, Trash2, X } from 'lucide-react';
import { ENDING_CATALOG, formatRevenue } from '../engine/simulator';
import type { ArchivedRun, EndingType } from '../types/game';
import { CitationChip } from './CitationChip';

interface ArchiveModalProps {
  archive: ArchivedRun[];
  onClose: () => void;
  onClear: () => void;
}

const ALL_ENDING_TYPES = Object.keys(ENDING_CATALOG) as EndingType[];

export const ArchiveModal: React.FC<ArchiveModalProps> = ({
  archive,
  onClose,
  onClear,
}) => {
  const [tab, setTab] = useState<'history' | 'endings'>('history');

  const endingCounts = archive.reduce<Partial<Record<EndingType, number>>>((acc, r) => {
    acc[r.endingType] = (acc[r.endingType] ?? 0) + 1;
    return acc;
  }, {});
  const unlockedCount = ALL_ENDING_TYPES.filter((t) => (endingCounts[t] ?? 0) > 0).length;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>社史アーカイブ・図鑑</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="閉じる">
            <X size={18} />
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`modal-tab ${tab === 'history' ? 'active' : ''}`}
            onClick={() => setTab('history')}
          >
            <History size={13} />
            過去の社史（{archive.length}）
          </button>
          <button
            type="button"
            className={`modal-tab ${tab === 'endings' ? 'active' : ''}`}
            onClick={() => setTab('endings')}
          >
            <Award size={13} />
            エンディング図鑑（{unlockedCount}/{ALL_ENDING_TYPES.length}）
          </button>
        </div>

        <div className="modal-body">
          {tab === 'history' ? (
            archive.length === 0 ? (
              <p style={{ fontSize: 13, color: '#71717a', textAlign: 'center', marginTop: 24 }}>
                まだ記録された社史がありません。
              </p>
            ) : (
              <>
                {archive.map((run) => (
                  <div key={run.id} className="archive-card">
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 800,
                          color: '#18181b',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {run.companyName}
                      </div>
                      <div style={{ fontSize: 11, color: '#71717a', marginTop: 2 }}>
                        {run.archetypeName} / {run.endingTitle}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div className="mono" style={{ fontSize: 14, fontWeight: 900 }}>
                        {run.yearsSurvived}年
                      </div>
                      <div className="mono" style={{ fontSize: 10, color: '#71717a' }}>
                        最高 {formatRevenue(run.peakRevenue)}
                      </div>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  className="secondary-btn"
                  style={{ marginTop: 8, color: '#dc2626' }}
                  onClick={onClear}
                >
                  <Trash2 size={14} />
                  履歴をすべてリセット
                </button>
              </>
            )
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {ALL_ENDING_TYPES.map((type) => {
                const info = ENDING_CATALOG[type];
                const count = endingCounts[type] ?? 0;
                const unlocked = count > 0;
                return (
                  <div
                    key={type}
                    className={`ending-dex-card ${unlocked ? 'unlocked' : 'locked'}`}
                  >
                    <div className="ending-dex-top">
                      <span className="ending-dex-title">
                        {unlocked ? info.title : '？？？'}
                      </span>
                      <span className={`ending-dex-badge mono ${unlocked ? info.tone : ''}`}>
                        {unlocked ? `${count}回達成` : <Lock size={11} />}
                      </span>
                    </div>
                    {unlocked ? (
                      <>
                        <p className="ending-dex-desc">{info.defaultSummary}</p>
                        <CitationChip citation={info.citation} />
                      </>
                    ) : (
                      <p className="ending-dex-desc">
                        未解放（カテゴリ：{info.badge}）
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
