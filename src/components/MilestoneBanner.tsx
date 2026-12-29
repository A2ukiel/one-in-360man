import React from 'react';
import { AlertTriangle, Award, Sparkles, TrendingUp } from 'lucide-react';

export interface ToastNotice {
  id: number;
  kind: 'stage' | 'milestone' | 'macro' | 'good';
  kicker: string;
  title: string;
  subtitle?: string;
}

interface MilestoneBannerProps {
  notice: ToastNotice | null;
}

export const MilestoneBanner: React.FC<MilestoneBannerProps> = ({ notice }) => {
  if (!notice) return null;

  const icon =
    notice.kind === 'stage' ? (
      <TrendingUp size={16} />
    ) : notice.kind === 'milestone' ? (
      <Award size={16} />
    ) : notice.kind === 'macro' ? (
      <AlertTriangle size={16} />
    ) : (
      <Sparkles size={16} />
    );

  return (
    <div key={notice.id} className={`milestone-toast ${notice.kind}`} role="status">
      <div className="milestone-toast-icon">{icon}</div>
      <div className="milestone-toast-copy">
        <div className="milestone-toast-kicker">{notice.kicker}</div>
        <div className="milestone-toast-title">{notice.title}</div>
        {notice.subtitle && <div className="milestone-toast-sub">{notice.subtitle}</div>}
      </div>
    </div>
  );
};
