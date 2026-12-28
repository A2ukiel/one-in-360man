import type { GameEvent } from '../../types/game';
import { GENRE_EVENTS } from './genres';
import { MACRO_SPECIFIC_EVENTS } from './macro';
import { UNIVERSAL_EVENTS } from './universal';

export const GAME_EVENTS: GameEvent[] = [
  ...UNIVERSAL_EVENTS,
  ...MACRO_SPECIFIC_EVENTS,
  ...GENRE_EVENTS,
];
