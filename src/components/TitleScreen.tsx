import React from 'react';
import { Archive, BookOpen, Building2, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { GENRE_META } from '../data/archetypes';
import type { ArchivedRun, GenreId } from '../types/game';

interface TitleScreenProps {
  selectedGenre: GenreId;
  onSelectGenre: (genre: GenreId) => void;
  onStart: () => void;
  archive: ArchivedRun[];
  onOpenArchive: () => void;
  onOpenSources: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

const GENRE_ORDER: GenreId[] = [
  'random',
  'food_service',
  'it_startup',
  'btob_craft',
  'retail_small',
];

export const TitleScreen: React.FC<TitleScreenProps> = ({
  selectedGenre,
  onSelectGenre,
  onStart,
  archive,
  onOpenArchive,
  onOpenSources,
  muted,
  onToggleMute,
}) => {
  const totalRuns = archive.length;
  const maxYears = archive.reduce((m, r) => Math.max(m, r.yearsSurvived), 0);
  const survived10y = archive.filter((r) => r.yearsSurvived >= 10).length;
  const rate10y = totalRuns > 0 ? Math.round((survived10y / totalRuns) * 100) : 0;
  const heroImgUrl = `${import.meta.env.BASE_URL}assets/hero_city.jpg`;

  return (
    <div className="title-screen">
      <div className="hero-card has-art">
        <img
          src={heroImgUrl}
          alt=""
          aria-hidden="true"
          className="hero-bg-img"
        />
        <div className="hero-bg-scrim" aria-hidden="true" />

        <div className="hero-content">
          <div className="hero-top-row">
            <div className="hero-kicker">
              <Sparkles size={13} />
              <span>JAPAN BUSINESS SURVIVAL SIM</span>
            </div>
            <button
              type="button"
              className="sound-toggle-btn hero-sound-btn"
              onClick={onToggleMute}
              aria-label={muted ? '効果音をオンにする' : '効果音をミュートする'}
              title={muted ? '効果音OFF' : '効果音ON'}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
            </button>
          </div>

          <h1 className="hero-title">360万分の1</h1>
          <p className="hero-subtitle">
            日本の会社・店舗の10年生存率は、想像以上に低い。
            <br />
            選べない初期条件と予測不能な社会情勢のなかで、あなたの会社は何年歴史を刻めるか。
          </p>

          {totalRuns > 0 && (
            <div className="hero-stat-strip">
              <div>
                挑戦 <strong className="mono">{totalRuns}社</strong>
              </div>
              <div>
                最長生存 <strong className="mono">{maxYears}年</strong>
              </div>
              <div>
                10年突破 <strong className="mono">{rate10y}%</strong>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="section-heading">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <Building2 size={14} />
          創業ジャンルを選択
        </span>
        <span>1プレイ 約3〜15分</span>
      </div>

      <div className="genre-list">
        {GENRE_ORDER.map((id) => {
          const meta = GENRE_META[id];
          const isSelected = selectedGenre === id;
          return (
            <button
              key={id}
              type="button"
              className={`genre-card ${isSelected ? 'selected' : ''}`}
              onClick={() => onSelectGenre(id)}
            >
              <div>
                <div className="genre-title-row">
                  <span className="genre-name">{meta.label}</span>
                  <span className="genre-badge">{meta.badge}</span>
                </div>
                <div className="genre-desc">{meta.subtitle}</div>
              </div>
              <div className="genre-radio">
                {isSelected && <div className="genre-radio-dot" />}
              </div>
            </button>
          );
        })}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 4 }}>
        <button type="button" className="primary-btn" onClick={onStart}>
          <Play size={17} fill="currentColor" />
          この条件で創業する
        </button>

        {totalRuns > 0 && (
          <button type="button" className="secondary-btn" onClick={onOpenArchive}>
            <Archive size={15} />
            過去の社史アーカイブ・図鑑（{totalRuns}社）
          </button>
        )}

        <button type="button" className="secondary-btn" onClick={onOpenSources}>
          <BookOpen size={15} />
          統計・出典とエビデンス方針を見る
        </button>
      </div>
    </div>
  );
};
