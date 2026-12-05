import type { GameType } from '../types/session';

/**
 * Easy-read instructions: three short steps per game, each shown with a picture
 * and read aloud. Written for people with aphasia: one idea per line, common words.
 */
export const EASY_STEPS: Record<GameType, [string, string, string]> = {
  piano: ['Hold your hand up to the camera.', 'Bend one finger at a time.', 'Each finger plays a note.'],
  bubbles: ['Hold your hand up to the camera.', 'Touch your thumb and finger together.', 'Pop the bubbles.'],
  'grab-cup': ['Hold your hand up to the camera.', 'Close your hand to grab the cup.', 'Hold it. Then open your hand.'],
  pour: ['Hold your hand up to the camera.', 'Turn your hand slowly.', 'Fill each cup.'],
  mirror: ['Hold up your stronger hand.', 'Move it to the target.', 'The other hand copies you.'],
};

export const PAIN_CHOICES: Array<{ value: number; label: string; face: 'calm' | 'meh' | 'sad' }> = [
  { value: 0, label: 'No pain', face: 'calm' },
  { value: 4, label: 'Some pain', face: 'meh' },
  { value: 8, label: 'A lot of pain', face: 'sad' },
];

export const FATIGUE_CHOICES: Array<{ value: number; label: string; face: 'calm' | 'meh' | 'sad' }> = [
  { value: 0, label: 'Not tired', face: 'calm' },
  { value: 4, label: 'A bit tired', face: 'meh' },
  { value: 8, label: 'Very tired', face: 'sad' },
];
