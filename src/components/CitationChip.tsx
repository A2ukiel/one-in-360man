import React, { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import type { SourceCitation } from '../types/game';

interface CitationChipProps {
  citation?: SourceCitation;
  defaultOpen?: boolean;
}

export const CitationChip: React.FC<CitationChipProps> = ({
  citation,
  defaultOpen = false,
}) => {
  const [open, setOpen] = useState(defaultOpen);
  if (!citation) return null;

  return (
    <div className="citation-wrap">
      <button
        type="button"
        className="citation-toggle"
        onClick={() => setOpen((o) => !o)}
      >
        <span className="citation-toggle-left">
          <BookOpen size={11} />
          <span className="citation-source-text">出典：{citation.source}</span>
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
