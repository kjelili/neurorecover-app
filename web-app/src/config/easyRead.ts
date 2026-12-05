/** Easy-read check-in choices. Labels come from i18n keys easy.pain.* and easy.tired.* */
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
