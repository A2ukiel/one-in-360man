import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { EvidenceLevel, SourceCitation } from '../types/game';

interface CitationChipProps {
  citation?: SourceCitation;
  defaultOpen?: boolean;
}

const LEVEL_META: Record<EvidenceLevel, { label: string; cls: string }> = {
  primary: { label: '一次統計', cls: 'ev-primary' },
  calibrated: { label: '統合推計', cls: 'ev-calibrated' },
  unknown: { label: '出典不明', cls: 'ev-unknown' },
};

export const CitationChip: React.FC<CitationChipProps> = ({
  citation,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  if (!citation) return null;

  const badge = LEVEL_META[citation.evidenceLevel];

  return (
    <div className="citation-wrap">
      <button
        type="button"
        className="citation-toggle"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="citation-toggle-left">
          <span className={`ev-badge ${badge.cls}`}>{badge.label}</span>
          <BookOpen size={11} style={{ flexShrink: 0 }} />
          <span className="citation-source-text">{citation.source}</span>
        </span>
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
      </button>

      {open && (
        <div className="citation-body">
          <p>{citation.fact}</p>
          {citation.url && (
            <a
              href={citation.url}
              target="_blank"
              rel="noreferrer"
              className="citation-link"
            >
              一次資料を開く →
            </a>
          )}
        </div>
      )}
    </div>
  );
};
