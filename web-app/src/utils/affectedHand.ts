import type { AffectedHand } from './appSettings';
import type { GameType } from '../types/session';
import { t } from './i18n';

/** Plain-language instruction telling the player which hand to use. */
export function handInstruction(hand: AffectedHand, game: GameType, onlyThisHand = false, lang = 'en'): string | null {
  if (hand === 'unsure') return null;
  const tracked = onlyThisHand ? ` ${t(lang, 'hand.tracked')}` : '';
  if (game === 'mirror') return t(lang, `hand.mirror.${hand}`) + (hand === 'both' ? '' : tracked);
  return t(lang, `hand.use.${hand}`) + (hand === 'both' ? '' : tracked);
}

/** English label used in exported reports. */
export function handLabel(hand: AffectedHand | undefined): string {
  switch (hand) {
    case 'left': return 'Left';
    case 'right': return 'Right';
    case 'both': return 'Both';
    default: return 'Not recorded';
  }
}
