import React from 'react';

export type HankoTone = 'vermilion' | 'gold' | 'indigo' | 'sumi';

interface HankoStampProps {
  /** 2 to 4 Japanese characters (rendered in a classic 2x2 or vertical seal grid) */
  text: string;
  tone?: HankoTone;
  size?: number;
  className?: string;
}

const TONE_COLORS: Record<HankoTone, string> = {
  vermilion: '#c81e1e',
  gold: '#b45309',
  indigo: '#1e3a8a',
  sumi: '#52525b',
};

export const HankoStamp: React.FC<HankoStampProps> = ({
  text,
  tone = 'vermilion',
  size = 66,
  className = '',
}) => {
  const color = TONE_COLORS[tone];
  const chars = Array.from(text).slice(0, 4);
  const isFour = chars.length === 4;

  return (
    <div
      className={`hanko-stamp ${className}`}
      style={{ width: size, height: size }}
      aria-label={text}
    >
      <svg viewBox="0 0 80 80" width={size} height={size} role="img">
        {/* Outer rough seal ring */}
        <circle
          cx="40"
          cy="40"
          r="35"
          fill="rgba(255,255,255,0.68)"
          stroke={color}
          strokeWidth="3.2"
          strokeDasharray="18 1.2 26 0.8 22 1.4 30 1"
        />
        <circle
          cx="40"
          cy="40"
          r="29.5"
          fill="none"
          stroke={color}
          strokeWidth="1.2"
          opacity="0.72"
        />

        {isFour ? (
          <g
            fill={color}
            fontFamily="'Noto Sans JP', serif"
            fontWeight="900"
            fontSize="19"
            textAnchor="middle"
            dominantBaseline="central"
          >
            {/* Classic Japanese seal reading order: right column top->bottom, left column top->bottom */}
            <text x="51" y="29">
              {chars[0]}
            </text>
            <text x="51" y="51">
              {chars[1]}
            </text>
            <text x="29" y="29">
              {chars[2]}
            </text>
            <text x="29" y="51">
              {chars[3]}
            </text>
          </g>
        ) : (
          <text
            x="40"
            y="41"
            fill={color}
            fontFamily="'Noto Sans JP', serif"
            fontWeight="900"
            fontSize={chars.length <= 2 ? '23' : '16'}
            textAnchor="middle"
            dominantBaseline="central"
          >
            {text}
          </text>
        )}
      </svg>
    </div>
  );
};
