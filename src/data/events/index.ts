import type { GameEvent, SourceCitation } from '../../types/game';
import { GENRE_EVENTS } from './genres';
import { MACRO_SPECIFIC_EVENTS } from './macro';
import { UNIVERSAL_EVENTS } from './universal';

const UNKNOWN_EVENT_CITATION: SourceCitation = {
  source: '出典不明（公的統計の直接裏付けなし／ゲーム演出・経験則）',
  fact: 'このイベントの発生確率および選択肢の成否は、公的統計の直接データが確認できていないため、ゲーム設計上の経験則・フィクションとして設定しています。',
  evidenceLevel: 'unknown',
};

/**
 * Every single event is guaranteed to carry an explicit citation — either verified
 * primary/calibrated statistics OR an explicit "出典不明" (unknown) disclosure.
 */
export const GAME_EVENTS: GameEvent[] = [
  ...UNIVERSAL_EVENTS,
  ...MACRO_SPECIFIC_EVENTS,
  ...GENRE_EVENTS,
].map((ev) => ({
  ...ev,
  citation: ev.citation ?? UNKNOWN_EVENT_CITATION,
}));
