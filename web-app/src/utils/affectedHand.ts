import type { AffectedHand } from './appSettings';
import type { GameType } from '../types/session';

/** Plain-language instruction telling the player which hand to use. */
export function handInstruction(hand: AffectedHand, game: GameType, onlyThisHand = false): string | null {
  if (hand === 'unsure') return null;
  if (game === 'mirror') {
    if (hand === 'both') return 'Use whichever hand moves more easily today. Its reflection trains the other.';
    const stronger = hand === 'left' ? 'right' : 'left';
    return `Move your ${stronger} hand. Its reflection stands in for your ${hand} hand, the one affected by your stroke.${onlyThisHand ? ` Only your ${stronger} hand is tracked.` : ''}`;
  }
  if (hand === 'both') return 'Use one hand at a time and switch hands between sessions.';
  return `Use your ${hand} hand, the one affected by your stroke.${onlyThisHand ? ' Only this hand is tracked.' : ''}`;
}

export function handLabel(hand: AffectedHand | undefined): string {
  switch (hand) {
    case 'left': return 'Left';
    case 'right': return 'Right';
    case 'both': return 'Both';
    default: return 'Not recorded';
  }
}
