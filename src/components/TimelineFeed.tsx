import React, { useEffect, useRef } from 'react';
import type { StatDelta, TimelineEntry } from '../types/game';
import { CitationChip } from './CitationChip';

interface TimelineFeedProps {
  history: TimelineEntry[];
  isShopStyle: boolean;
}

const STAT_LABELS: Record<keyof StatDelta, string> = {
  cash: '資金',
  trust: '信用',
  health: '組織',
  edge: '競争力',
};

export const TimelineFeed: React.FC<TimelineFeedProps> = ({ history, isShopStyle }) => {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history.length]);

  return (
    <main className="timeline-feed">
      {history.map((entry) => {
        const cardClass = [
          'log-card',
          entry.type === 'macro'
            ? 'macro'
            : entry.type === 'delayed'
            ? 'delayed'
            : entry.type === 'milestone'
            ? 'milestone'
            : entry.type === 'ending'
            ? 'ending'
            : entry.highlight
            ? 'highlight'
            : '',
        ]
          .filter(Boolean)
          .join(' ');

        const deltaItems = entry.deltas
          ? (Object.entries(entry.deltas) as Array<[keyof StatDelta, number | undefined]>).filter(
              ([, v]) => v !== undefined && v !== 0
            )
          : [];

        return (
          <article key={entry.id} className={cardClass}>
            <div className="log-head">
              <h3 className="log-title">{entry.title}</h3>
              <span className="log-year mono">
                {entry.year}年目 Q{entry.quarter} ({entry.calendarYear})
              </span>
            </div>

            {entry.choiceLabel && (
              <div className="log-choice-pill">選択：{entry.choiceLabel}</div>
            )}

            <p className="log-body">{entry.body}</p>

            {deltaItems.length > 0 && (
              <div className="log-deltas">
                {deltaItems.map(([key, val]) => {
                  const v = val ?? 0;
                  const label = key === 'health' && isShopStyle ? '体力' : STAT_LABELS[key];
                  return (
                    <span key={key} className={`delta-chip mono ${v > 0 ? 'pos' : 'neg'}`}>
                      {label} {v > 0 ? `+${v}` : v}
                    </span>
                  );
                })}
              </div>
            )}

            {entry.citation && <CitationChip citation={entry.citation} />}
          </article>
        );
      })}
      <div ref={bottomRef} />
    </main>
  );
};
